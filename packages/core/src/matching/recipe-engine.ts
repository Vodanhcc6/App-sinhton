/**
 * Deterministic Recipe Matching & Recommendation Engine (SPEC-04).
 *
 * Pure TypeScript module: zero LLM calls, zero I/O, zero React Native/Supabase dependencies.
 * Strictly enforces Immutable Safety Rules 1–7.
 */

import type {
  CatalogEntry,
  EntryPartStateTag,
  EntryRegionAvailability,
  FoundMaterialRecord,
  MatchTier,
  MaterialState,
  PartType,
  Recipe,
  RecipeMatchResult,
  RecipeRequiredGear,
  RecipeRequiredTag,
  RiskLevel,
  SeasonCode,
} from '../index';

/**
 * Matching thresholds and weights — kept identical to `SAFETY_THRESHOLDS` and
 * `RANKING_WEIGHTS` in `packages/core/src/index.ts` (avoiding top-level circular
 * runtime imports in ESM). Unit tests assert exact parity.
 */
export const MATCHING_CONSTANTS = {
  CRAFT_MIN_CONFIDENCE: 0.65,
  FOOD_MIN_CONFIDENCE: 0.85,
  NEAR_MATCH_MIN_MISSING: 1,
  NEAR_MATCH_MAX_MISSING: 2,
  MIN_NEAR_MATCH_AVAILABILITY: 0.4,
  DEMO_MIN_SOURCES: 2,
  FOOD_SPICE_CHECKLIST_MIN_STEPS: 3,
  WEIGHT_READINESS: 0.6,
  WEIGHT_AVAILABILITY: 0.3,
  WEIGHT_EASE: 0.1,
  MAX_SUGGESTION_CANDIDATES: 3,
} as const;

const RISK_ORDER: Record<RiskLevel, number> = {
  low: 0,
  medium: 1,
  high: 2,
};

const PART_LABEL_VI: Record<PartType, string> = {
  leaf: 'lá',
  stem: 'thân',
  bark: 'vỏ',
  wood_culm: 'gỗ/ống',
  resin_sap: 'nhựa',
  fiber_husk: 'xơ/bẹ',
  rhizome_root: 'củ/rễ',
  fruit_seed: 'quả/hạt',
  flower: 'hoa',
  whole_material: 'vật liệu nguyên khối',
};

const STATE_LABEL_VI: Record<MaterialState, string> = {
  fresh: 'tươi',
  dry: 'khô',
  aged: 'già/lâu năm',
  raw: 'thô/tự nhiên',
  any: 'mọi trạng thái',
};

const round4 = (value: number): number => Math.round(value * 10000) / 10000;

/** Optional additive fields proposed in migration 0002_recipe_engine_extensions.sql. */
export interface RecipeRequiredGearExtended extends RecipeRequiredGear {
  altGroup?: string | null;
  isOptional?: boolean;
}

export interface RecipeRequiredTagExtended extends RecipeRequiredTag {
  preferredState?: MaterialState;
  isOptional?: boolean;
  requiresEdibleWhitelist?: boolean;
}

export interface RecipeEngineRecord extends Omit<Recipe, 'requiredGear' | 'requiredTags'> {
  requiredGear: RecipeRequiredGearExtended[];
  requiredTags: RecipeRequiredTagExtended[];
  yieldVi?: string;
  leaveNoTraceNoteVi?: string;
  seasonHint?: SeasonCode[];
  weatherConditionTags?: string[];
}

export interface EngineFoundMaterialInput extends FoundMaterialRecord {
  /** Vision confidence in [0, 1] when source === 'scanner'; null when 'manual'. */
  confidence: number | null;
  /** Rule 4: must be true before scanned items can contribute active tags. */
  userConfirmedTraits: boolean;
  lifecycleStatus: 'active' | 'consumed' | 'discarded';
}

export type PartStateTagInput = EntryPartStateTag & {
  displayPhraseVi?: string;
};

export type ExclusionReason =
  | 'UNAPPROVED_RECIPE'
  | 'QUARANTINED_RECIPE'
  | 'INVALID_REVIEW_METADATA'
  | 'MISSING_REQUIRED_GEAR'
  | 'TOO_MANY_MISSING_TAGS'
  | 'MISSING_SAFETY_CRITICAL_GEAR'
  | 'MISSING_SAFETY_CRITICAL_TAG'
  | 'LOW_REGIONAL_AVAILABILITY';

export interface MissingTagSuggestion {
  tagId: string;
  labelVi: string;
  maxAvailabilityScore: number;
  candidates: Array<{
    entryId: string;
    commonNameVi: string;
    part: PartType;
    state: MaterialState;
    displayPhraseVi: string;
    availabilityScore: number;
    hasLookalikeWarning: boolean;
  }>;
  hintVi: string;
}

export interface EvaluatedRecipe extends RecipeMatchResult {
  tier: MatchTier;
  exclusionReasons: ExclusionReason[];
  matchedGearSlots: string[];
  missingGearSlots: string[];
  matchedTagIds: string[];
  missingCriticalItems: string[];
  missingSuggestions: MissingTagSuggestion[];
  summaryHintVi: string;
}

export interface RecommendationOutput {
  readyNow: EvaluatedRecipe[];
  nearMatch: EvaluatedRecipe[];
  excluded: EvaluatedRecipe[];
}

export interface MatchContext {
  recipes: readonly RecipeEngineRecord[];
  heldGearIds: ReadonlySet<string>;
  foundMaterials: readonly EngineFoundMaterialInput[];
  entriesById: ReadonlyMap<string, CatalogEntry>;
  partStateTags: readonly PartStateTagInput[];
  tagLabelsById: ReadonlyMap<string, string>;
  /** Optional explicit set of edible whitelist tag IDs; defaults to canonical 3 edible tags. */
  edibleTagIds?: ReadonlySet<string>;
  availability: readonly EntryRegionAvailability[];
  regionCode: string;
  season: Exclude<SeasonCode, 'all'>;
}

interface GearSlot {
  slotKey: string;
  gearIds: string[];
  isSafetyCritical: boolean;
}

function formatDefaultDisplayPhrase(
  entry: CatalogEntry,
  mapping: PartStateTagInput,
): string {
  if (mapping.displayPhraseVi && mapping.displayPhraseVi.trim().length > 0) {
    return mapping.displayPhraseVi.trim();
  }
  if (mapping.part === 'whole_material') {
    return `${entry.commonNameVi} (${STATE_LABEL_VI[mapping.state]})`;
  }
  return `${entry.commonNameVi} — ${PART_LABEL_VI[mapping.part]} (${STATE_LABEL_VI[mapping.state]})`;
}

/**
 * Rule 1 & Rule 7 defense-in-depth validation on recipes before matching.
 */
export function isRecipeGovernanceValid(recipe: RecipeEngineRecord): {
  valid: boolean;
  reason?: ExclusionReason;
} {
  if (recipe.status !== 'approved') {
    return { valid: false, reason: 'UNAPPROVED_RECIPE' };
  }
  if (recipe.isQuarantined) {
    return { valid: false, reason: 'QUARANTINED_RECIPE' };
  }
  const hasValidReviewLevel =
    recipe.reviewLevel === 'peer_reviewed' ||
    recipe.reviewLevel === 'expert_verified';
  const hasReviewer = Boolean(recipe.reviewedBy?.trim() && recipe.reviewedAt?.trim());
  const hasEnoughSources =
    Array.isArray(recipe.sources) && recipe.sources.length >= MATCHING_CONSTANTS.DEMO_MIN_SOURCES;
  const hasSteps = Array.isArray(recipe.stepsVi) && recipe.stepsVi.length >= 1;
  const hasChecklistIfNeeded =
    (recipe.category !== 'food_spice' && recipe.riskLevel !== 'high') ||
    (Array.isArray(recipe.safetyChecklistVi) &&
      recipe.safetyChecklistVi.length >= MATCHING_CONSTANTS.FOOD_SPICE_CHECKLIST_MIN_STEPS);

  if (
    !hasValidReviewLevel ||
    !hasReviewer ||
    !recipe.licenseTag ||
    !hasEnoughSources ||
    !hasSteps ||
    !hasChecklistIfNeeded
  ) {
    return { valid: false, reason: 'INVALID_REVIEW_METADATA' };
  }
  return { valid: true };
}

/**
 * Resolves confirmed user materials into separated craft vs edible whitelist tag pools.
 * Strictly blocks fungi (Rule 3), protected (Rule 5), toxic, quarantined, draft (Rule 1),
 * and scanner records below confidence thresholds (Rule 2: 0.65 craft, 0.85 food_spice).
 */
export function resolveActiveTags(
  foundMaterials: readonly EngineFoundMaterialInput[],
  entriesById: ReadonlyMap<string, CatalogEntry>,
  partStateTags: readonly PartStateTagInput[],
): { activeCraftTags: Set<string>; activeEdibleTags: Set<string> } {
  const activeCraftTags = new Set<string>();
  const activeEdibleTags = new Set<string>();

  for (const mat of foundMaterials) {
    // Rule 4: must be active, non-consumed/non-discarded, and traits confirmed by user
    if (!mat.isActive || mat.lifecycleStatus !== 'active' || !mat.userConfirmedTraits) {
      continue;
    }

    const entry = entriesById.get(mat.entryId);
    if (!entry) continue;

    // Rule 1 (approved & non-quarantined), Rule 3 (fungi hard-block), Rule 5 (protected exclusion)
    if (entry.status !== 'approved' || entry.isQuarantined) continue;
    if (entry.entryType === 'fungi') continue;
    if (entry.isProtected) continue;
    if (entry.safetyLabel === 'toxic' || entry.safetyLabel === 'prohibited_fungi') {
      continue;
    }

    // Rule 2: vision confidence gate for scanner-originated records
    const passesCraftConfidence =
      mat.source === 'manual' ||
      (mat.confidence !== null &&
        Number.isFinite(mat.confidence) &&
        mat.confidence >= MATCHING_CONSTANTS.CRAFT_MIN_CONFIDENCE);
    if (!passesCraftConfidence) continue;

    const passesEdibleGate =
      entry.entryType === 'plant' &&
      entry.edibleWhitelist === true &&
      entry.safetyLabel === 'safe_whitelist' &&
      mat.confirmedChecklist === true &&
      (mat.source === 'manual' ||
        (mat.confidence !== null &&
          Number.isFinite(mat.confidence) &&
          mat.confidence >= MATCHING_CONSTANTS.FOOD_MIN_CONFIDENCE));

    for (const mapping of partStateTags) {
      if (mapping.entryId !== mat.entryId || mapping.part !== mat.part) continue;
      if (mapping.state !== mat.state && mapping.state !== 'any') continue;

      activeCraftTags.add(mapping.tagId);
      if (passesEdibleGate) {
        activeEdibleTags.add(mapping.tagId);
      }
    }
  }

  return { activeCraftTags, activeEdibleTags };
}

function buildRequiredGearSlots(requiredGear: readonly RecipeRequiredGearExtended[]): GearSlot[] {
  const slots = new Map<string, GearSlot>();

  for (const item of requiredGear) {
    if (item.isOptional) continue;
    const slotKey = item.altGroup ? `group:${item.altGroup}` : `gear:${item.gearId}`;
    const existing = slots.get(slotKey);
    if (existing) {
      existing.gearIds.push(item.gearId);
      existing.isSafetyCritical = existing.isSafetyCritical || item.isSafetyCritical;
    } else {
      slots.set(slotKey, {
        slotKey,
        gearIds: [item.gearId],
        isSafetyCritical: item.isSafetyCritical,
      });
    }
  }

  return Array.from(slots.values());
}

const DEFAULT_EDIBLE_TAG_IDS = new Set<string>([
  'gia_vi_thom_an_toan',
  'la_goi_nuong_an_toan',
  'vi_chua_tu_nhien_an_toan',
]);

function requiresEdiblePool(
  reqTag: RecipeRequiredTagExtended,
  edibleTagIds: ReadonlySet<string>,
): boolean {
  return Boolean(reqTag.requiresEdibleWhitelist) || edibleTagIds.has(reqTag.tagId);
}

function findMissingTagSuggestion(
  reqTag: RecipeRequiredTagExtended,
  edibleTagIds: ReadonlySet<string>,
  ctx: MatchContext,
): MissingTagSuggestion {
  const requiresEdible = requiresEdiblePool(reqTag, edibleTagIds);
  const preferredState: MaterialState = reqTag.preferredState ?? 'any';
  const labelVi = ctx.tagLabelsById.get(reqTag.tagId) ?? reqTag.tagId;

  const availByEntry = new Map<string, number>();
  for (const row of ctx.availability) {
    if (row.regionCode !== ctx.regionCode) continue;
    if (row.season !== ctx.season && row.season !== 'all') continue;
    const prev = availByEntry.get(row.entryId) ?? -1;
    if (row.availabilityScore > prev) {
      availByEntry.set(row.entryId, row.availabilityScore);
    }
  }

  const bestCandidateByEntry = new Map<
    string,
    MissingTagSuggestion['candidates'][number]
  >();

  for (const mapping of ctx.partStateTags) {
    if (mapping.tagId !== reqTag.tagId) continue;
    if (
      preferredState !== 'any' &&
      mapping.state !== preferredState &&
      mapping.state !== 'any'
    ) {
      continue;
    }

    const entry = ctx.entriesById.get(mapping.entryId);
    if (!entry) continue;
    if (entry.status !== 'approved' || entry.isQuarantined) continue; // Rule 1
    if (entry.entryType === 'fungi') continue; // Rule 3
    if (entry.isProtected) continue; // Rule 5
    if (entry.safetyLabel === 'toxic' || entry.safetyLabel === 'prohibited_fungi') {
      continue;
    }
    if (
      requiresEdible &&
      (entry.entryType !== 'plant' ||
        !entry.edibleWhitelist ||
        entry.safetyLabel !== 'safe_whitelist')
    ) {
      continue;
    }

    const score = availByEntry.get(entry.id);
    if (score === undefined) continue;

    const current = bestCandidateByEntry.get(entry.id);
    if (!current || score > current.availabilityScore) {
      bestCandidateByEntry.set(entry.id, {
        entryId: entry.id,
        commonNameVi: entry.commonNameVi,
        part: mapping.part,
        state: mapping.state,
        displayPhraseVi: formatDefaultDisplayPhrase(entry, mapping),
        availabilityScore: score,
        hasLookalikeWarning: entry.lookalikeWarnings.length > 0,
      });
    }
  }

  const sortedCandidates = Array.from(bestCandidateByEntry.values()).sort((a, b) => {
    if (b.availabilityScore !== a.availabilityScore) {
      return b.availabilityScore - a.availabilityScore;
    }
    return a.entryId.localeCompare(b.entryId);
  });

  const topCandidates = sortedCandidates.slice(
    0,
    MATCHING_CONSTANTS.MAX_SUGGESTION_CANDIDATES,
  );
  const maxScore = topCandidates.length > 0 ? topCandidates[0]!.availabilityScore : 0;
  const candidateNames = topCandidates.map((c) => c.displayPhraseVi).join(', ');
  const hintVi =
    topCandidates.length > 0
      ? `Bạn chỉ cần tìm thêm [${labelVi}] — gợi ý: ${candidateNames}`
      : `Chưa có nguồn [${labelVi}] phù hợp tại khu vực này`;

  return {
    tagId: reqTag.tagId,
    labelVi,
    maxAvailabilityScore: maxScore,
    candidates: topCandidates,
    hintVi,
  };
}

function buildCombinedHintVi(suggestions: readonly MissingTagSuggestion[]): string {
  if (suggestions.length === 0) {
    return 'Đủ nguyên liệu và dụng cụ — sẵn sàng thực hiện.';
  }
  if (suggestions.length === 1) {
    return suggestions[0]!.hintVi;
  }
  const labels = suggestions.map((s) => `[${s.labelVi}]`).join(' và ');
  const details = suggestions
    .map(
      (s) => `[${s.labelVi}]: ${s.candidates.map((c) => c.displayPhraseVi).join(', ')}`,
    )
    .join('; ');
  return `Bạn chỉ cần tìm thêm ${labels} — gợi ý: ${details}`;
}

function compareEvaluated(a: EvaluatedRecipe, b: EvaluatedRecipe): number {
  if (b.finalScore !== a.finalScore) {
    return b.finalScore - a.finalScore;
  }
  const riskDiff = RISK_ORDER[a.recipe.riskLevel] - RISK_ORDER[b.recipe.riskLevel];
  if (riskDiff !== 0) {
    return riskDiff;
  }
  if (a.recipe.estimatedMinutes !== b.recipe.estimatedMinutes) {
    return a.recipe.estimatedMinutes - b.recipe.estimatedMinutes;
  }
  return a.recipe.id.localeCompare(b.recipe.id);
}

/**
 * Classifies and ranks all candidate recipes into READY_NOW, NEAR_MATCH, or EXCLUDED.
 * Tier precedence (`READY_NOW` before `NEAR_MATCH`) is always preserved regardless of raw score.
 */
export function recommendRecipes(ctx: MatchContext): RecommendationOutput {
  const edibleTagIds = ctx.edibleTagIds ?? DEFAULT_EDIBLE_TAG_IDS;
  const { activeCraftTags, activeEdibleTags } = resolveActiveTags(
    ctx.foundMaterials,
    ctx.entriesById,
    ctx.partStateTags,
  );

  const readyNow: EvaluatedRecipe[] = [];
  const nearMatch: EvaluatedRecipe[] = [];
  const excluded: EvaluatedRecipe[] = [];

  for (const recipe of ctx.recipes) {
    const governance = isRecipeGovernanceValid(recipe);
    if (!governance.valid && governance.reason) {
      excluded.push({
        recipe,
        tier: 'EXCLUDED',
        exclusionReasons: [governance.reason],
        excludedReason: governance.reason,
        matchedGearSlots: [],
        missingGearSlots: [],
        missingGearIds: [],
        matchedTagIds: [],
        missingTagIds: [],
        missingCriticalItems: [],
        readinessRatio: 0,
        missingAvailabilityAvg: 0,
        easeScore: round4((4 - recipe.difficulty) / 3),
        finalScore: 0,
        missingSuggestions: [],
        summaryHintVi: '',
      });
      continue;
    }

    const gearSlots = buildRequiredGearSlots(recipe.requiredGear);
    const matchedGearSlots: string[] = [];
    const missingGearSlots: GearSlot[] = [];

    for (const slot of gearSlots) {
      if (slot.gearIds.some((id) => ctx.heldGearIds.has(id))) {
        matchedGearSlots.push(slot.slotKey);
      } else {
        missingGearSlots.push(slot);
      }
    }

    const requiredTags = recipe.requiredTags.filter((t) => !t.isOptional);
    const matchedTagIds: string[] = [];
    const missingTags: RecipeRequiredTagExtended[] = [];

    for (const reqTag of requiredTags) {
      const pool = requiresEdiblePool(reqTag, edibleTagIds)
        ? activeEdibleTags
        : activeCraftTags;
      if (pool.has(reqTag.tagId)) {
        matchedTagIds.push(reqTag.tagId);
      } else {
        missingTags.push(reqTag);
      }
    }

    const totalRequired = gearSlots.length + requiredTags.length;
    const totalMatched = matchedGearSlots.length + matchedTagIds.length;
    const readinessRatio = totalRequired === 0 ? 1 : totalMatched / totalRequired;
    const easeScore = (4 - recipe.difficulty) / 3;

    const isRule6Protected =
      recipe.riskLevel === 'high' || recipe.category === 'food_spice';
    const missingCriticalGear = missingGearSlots
      .filter((s) => s.isSafetyCritical)
      .map((s) => s.slotKey);
    const missingCriticalTags = missingTags
      .filter((t) => t.isSafetyCritical)
      .map((t) => t.tagId);
    const missingCriticalItems = [...missingCriticalGear, ...missingCriticalTags];

    const reasons: ExclusionReason[] = [];

    // Step 2: Gear gate
    if (missingGearSlots.length > 0) {
      reasons.push('MISSING_REQUIRED_GEAR');
      if (isRule6Protected && missingCriticalGear.length > 0) {
        reasons.push('MISSING_SAFETY_CRITICAL_GEAR');
      }
    }

    // Step 2: Missing tags limit
    if (missingTags.length > MATCHING_CONSTANTS.NEAR_MATCH_MAX_MISSING) {
      reasons.push('TOO_MANY_MISSING_TAGS');
    }

    // Step 3: Rule 6 hard block on NEAR_MATCH
    if (isRule6Protected && missingCriticalTags.length > 0) {
      reasons.push('MISSING_SAFETY_CRITICAL_TAG');
    }

    if (reasons.length > 0) {
      excluded.push({
        recipe,
        tier: 'EXCLUDED',
        exclusionReasons: reasons,
        excludedReason: reasons[0],
        matchedGearSlots,
        missingGearSlots: missingGearSlots.map((s) => s.slotKey),
        missingGearIds: missingGearSlots.flatMap((s) => s.gearIds),
        matchedTagIds,
        missingTagIds: missingTags.map((t) => t.tagId),
        missingCriticalItems,
        readinessRatio: round4(readinessRatio),
        missingAvailabilityAvg: 0,
        easeScore: round4(easeScore),
        finalScore: 0,
        missingSuggestions: [],
        summaryHintVi: '',
      });
      continue;
    }

    // READY_NOW
    if (missingTags.length === 0) {
      const missingAvailabilityAvg = 1;
      const finalScore = round4(
        MATCHING_CONSTANTS.WEIGHT_READINESS * readinessRatio +
          MATCHING_CONSTANTS.WEIGHT_AVAILABILITY * missingAvailabilityAvg +
          MATCHING_CONSTANTS.WEIGHT_EASE * easeScore,
      );
      const hintVi = buildCombinedHintVi([]);
      readyNow.push({
        recipe,
        tier: 'READY_NOW',
        exclusionReasons: [],
        matchedGearSlots,
        missingGearSlots: [],
        missingGearIds: [],
        matchedTagIds,
        missingTagIds: [],
        missingCriticalItems: [],
        readinessRatio: round4(readinessRatio),
        missingAvailabilityAvg,
        easeScore: round4(easeScore),
        finalScore,
        missingSuggestions: [],
        suggestionVi: hintVi,
        summaryHintVi: hintVi,
      });
      continue;
    }

    // Step 4: Regional availability gate for NEAR_MATCH
    const suggestions = missingTags.map((t) =>
      findMissingTagSuggestion(t, edibleTagIds, ctx),
    );
    const passesAvailability = suggestions.every(
      (s) => s.maxAvailabilityScore >= MATCHING_CONSTANTS.MIN_NEAR_MATCH_AVAILABILITY,
    );

    if (!passesAvailability) {
      excluded.push({
        recipe,
        tier: 'EXCLUDED',
        exclusionReasons: ['LOW_REGIONAL_AVAILABILITY'],
        excludedReason: 'LOW_REGIONAL_AVAILABILITY',
        matchedGearSlots,
        missingGearSlots: [],
        missingGearIds: [],
        matchedTagIds,
        missingTagIds: missingTags.map((t) => t.tagId),
        missingCriticalItems: [],
        readinessRatio: round4(readinessRatio),
        missingAvailabilityAvg: 0,
        easeScore: round4(easeScore),
        finalScore: 0,
        missingSuggestions: suggestions,
        summaryHintVi: '',
      });
      continue;
    }

    // Step 5 & Step 6: Scoring and deterministic Vietnamese hint
    const missingAvailabilityAvg =
      suggestions.reduce((acc, s) => acc + s.maxAvailabilityScore, 0) /
      suggestions.length;
    const finalScore = round4(
      MATCHING_CONSTANTS.WEIGHT_READINESS * readinessRatio +
        MATCHING_CONSTANTS.WEIGHT_AVAILABILITY * missingAvailabilityAvg +
        MATCHING_CONSTANTS.WEIGHT_EASE * easeScore,
    );
    const hintVi = buildCombinedHintVi(suggestions);

    nearMatch.push({
      recipe,
      tier: 'NEAR_MATCH',
      exclusionReasons: [],
      matchedGearSlots,
      missingGearSlots: [],
      missingGearIds: [],
      matchedTagIds,
      missingTagIds: missingTags.map((t) => t.tagId),
      missingCriticalItems: [],
      readinessRatio: round4(readinessRatio),
      missingAvailabilityAvg: round4(missingAvailabilityAvg),
      easeScore: round4(easeScore),
      finalScore,
      missingSuggestions: suggestions,
      suggestionVi: hintVi,
      summaryHintVi: hintVi,
    });
  }

  readyNow.sort(compareEvaluated);
  nearMatch.sort(compareEvaluated);

  return { readyNow, nearMatch, excluded };
}
