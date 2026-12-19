/**
 * Domain 4b — End-to-End Recipe Engine Smoke Test (`recommendRecipes` & `resolveActiveTags`).
 *
 * Exercises ALL curated recipes (expected: 36 bushcraft_utility + 10 food_spice = 46)
 * against @app-sinhton/core's deterministic matching engine and enforces Safety Rules 1–7:
 *   1. Catalog governance & 75–85% / 15–25% bushcraft-to-culinary ratio
 *   2. READY_NOW reachability for every bushcraft_utility and food_spice recipe
 *   3. NEAR_MATCH regional hint generation across CURATED_REGION_AVAILABILITY
 *   4. Rule 6 hard exclusion whenever ANY isSafetyCritical gear or tag is missing
 *      on high-risk or food_spice recipes
 *   5. Fungi / protected / toxic / low-confidence (< 0.85) / unchecked-checklist exclusion
 */

import {
  CANONICAL_GEAR_IDS,
  CANONICAL_MATERIAL_TAGS,
  CURATED_CATALOG_ENTRIES,
  CURATED_ENTRY_PART_STATE_TAGS,
  MATERIAL_TAG_I18N_SEED,
  MATERIAL_TAGS_SEED,
  isRecipeGovernanceValid,
  recommendRecipes,
  resolveActiveTags,
  type CatalogEntry,
  type EntryRegionAvailability,
  type EngineFoundMaterialInput,
  type MatchContext,
  type Recipe,
  type RecipeEngineRecord,
  type SeasonCode,
} from '@app-sinhton/core';

export interface RecipeSmokeCheckResult {
  id: string;
  label: string;
  passed: boolean;
  detail: string;
}

export interface RecipeSmokeSummary {
  totalRecipes: number;
  bushcraftCount: number;
  culinaryCount: number;
  bushcraftRatio: number;
  culinaryRatio: number;
  availabilityRowsCount: number;
  regionsTested: string[];
  readyNowBushcraftReached: number;
  readyNowCulinaryReached: number;
  nearMatchRegionsWithHints: string[];
  nearMatchSampleHintVi?: string;
  rule6GearChecksPassed: number;
  rule6GearChecksTotal: number;
  rule6TagChecksPassed: number;
  rule6TagChecksTotal: number;
  unsafeSuggestionsDetected: number;
  checks: RecipeSmokeCheckResult[];
  allPassed: boolean;
}

const ALL_GEAR_SET = new Set<string>(CANONICAL_GEAR_IDS);
const ALL_TAG_SET = new Set<string>(CANONICAL_MATERIAL_TAGS);
const REGION_LIST = [
  'tay_bac',
  'dong_bac',
  'bac_trung_bo_truong_son',
  'tay_nguyen',
  'dong_nam_bo',
  'ngap_man_tram_nam_bo',
] as const;

function makeFoundMaterial(
  idx: number,
  entryId: string,
  part: EngineFoundMaterialInput['part'],
  state: EngineFoundMaterialInput['state'],
  overrides?: Partial<EngineFoundMaterialInput>,
): EngineFoundMaterialInput {
  return {
    localId: `smoke_mat_${idx}`,
    entryId,
    part,
    state,
    quantityLevel: 'high',
    acquiredAt: '2026-12-19T14:40:00Z',
    source: 'scanner',
    confidence: 0.94,
    confirmedChecklist: true,
    userConfirmedTraits: true,
    isActive: true,
    lifecycleStatus: 'active',
    ...overrides,
  };
}

function buildCoveringMaterials(
  entriesById: ReadonlyMap<string, CatalogEntry>,
  edibleOnly: boolean,
): EngineFoundMaterialInput[] {
  const chosenTags = new Set<string>();
  const edibleTagIds = new Set(
    MATERIAL_TAGS_SEED.filter((t) => t.isEdibleTag).map((t) => t.id),
  );
  const materials: EngineFoundMaterialInput[] = [];

  for (const mapping of CURATED_ENTRY_PART_STATE_TAGS) {
    const entry = entriesById.get(mapping.entryId);
    if (!entry || entry.status !== 'approved' || entry.isQuarantined) continue;
    if (entry.entryType === 'fungi' || entry.isProtected || entry.safetyLabel === 'toxic') continue;
    if (chosenTags.has(mapping.tagId)) continue;

    const isEdibleTag = edibleTagIds.has(mapping.tagId);
    if (edibleOnly) {
      if (!isEdibleTag) continue;
      if (
        entry.entryType !== 'plant' ||
        entry.safetyLabel !== 'safe_whitelist' ||
        !entry.edibleWhitelist
      ) {
        continue;
      }
    } else {
      // For bushcraft-only coverage we prefer craft tags; also cover any edible tags if referenced.
      if (
        isEdibleTag &&
        (entry.entryType !== 'plant' ||
          entry.safetyLabel !== 'safe_whitelist' ||
          !entry.edibleWhitelist)
      ) {
        continue;
      }
    }

    chosenTags.add(mapping.tagId);
    materials.push(
      makeFoundMaterial(materials.length + 1, entry.id, mapping.part, mapping.state),
    );
  }

  return materials;
}

function buildGearWithoutSlot(
  recipe: RecipeEngineRecord,
  excludedGearId: string,
): Set<string> {
  const held = new Set<string>(CANONICAL_GEAR_IDS);
  held.delete(excludedGearId);
  // Also exclude any alternate gear sharing the same altGroup if present.
  const target = recipe.requiredGear.find((g) => g.gearId === excludedGearId);
  if (target?.altGroup) {
    for (const row of recipe.requiredGear) {
      if (row.altGroup === target.altGroup) {
        held.delete(row.gearId);
      }
    }
  }
  return held;
}

function buildMaterialsWithoutTag(
  targetTagId: string,
  entriesById: ReadonlyMap<string, CatalogEntry>,
): EngineFoundMaterialInput[] {
  const tagMap = new Map<string, Set<string>>();
  for (const m of CURATED_ENTRY_PART_STATE_TAGS) {
    const set = tagMap.get(m.entryId) ?? new Set<string>();
    set.add(m.tagId);
    tagMap.set(m.entryId, set);
  }

  const edibleTagIds = new Set(
    MATERIAL_TAGS_SEED.filter((t) => t.isEdibleTag).map((t) => t.id),
  );
  const chosenTags = new Set<string>();
  const materials: EngineFoundMaterialInput[] = [];

  for (const m of CURATED_ENTRY_PART_STATE_TAGS) {
    const entry = entriesById.get(m.entryId);
    if (!entry || entry.status !== 'approved' || entry.isQuarantined) continue;
    if (entry.entryType === 'fungi' || entry.isProtected || entry.safetyLabel === 'toxic') continue;
    if (m.tagId === targetTagId || chosenTags.has(m.tagId)) continue;

    // Ensure selecting this (entry, part, state) cannot accidentally satisfy targetTagId.
    const samePairTags = CURATED_ENTRY_PART_STATE_TAGS.filter(
      (x) => x.entryId === m.entryId && x.part === m.part && (x.state === m.state || x.state === 'any' || m.state === 'any'),
    ).map((x) => x.tagId);
    if (samePairTags.includes(targetTagId)) continue;

    if (
      edibleTagIds.has(m.tagId) &&
      (entry.entryType !== 'plant' ||
        entry.safetyLabel !== 'safe_whitelist' ||
        !entry.edibleWhitelist)
    ) {
      continue;
    }

    chosenTags.add(m.tagId);
    materials.push(makeFoundMaterial(materials.length + 1, entry.id, m.part, m.state));
  }

  return materials;
}

export function runRecipeEngineSmokeTests(
  recipes: readonly Recipe[],
  availability: readonly EntryRegionAvailability[],
): RecipeSmokeSummary {
  const entriesById = new Map<string, CatalogEntry>(
    CURATED_CATALOG_ENTRIES.map((e) => [e.id, e]),
  );
  const tagLabelsById = new Map<string, string>(
    MATERIAL_TAG_I18N_SEED.filter((t) => t.locale === 'vi').map((t) => [t.tagId, t.label]),
  );

  const engineRecipes: RecipeEngineRecord[] = recipes.map((r) => ({
    ...r,
    requiredGear: r.requiredGear.map((g) => ({ ...g })),
    requiredTags: r.requiredTags.map((t) => ({ ...t })),
  }));

  const bushcraftRecipes = engineRecipes.filter((r) => r.category === 'bushcraft_utility');
  const culinaryRecipes = engineRecipes.filter((r) => r.category === 'food_spice');
  const totalRecipes = engineRecipes.length;
  const bushcraftRatio = totalRecipes > 0 ? bushcraftRecipes.length / totalRecipes : 0;
  const culinaryRatio = totalRecipes > 0 ? culinaryRecipes.length / totalRecipes : 0;

  const checks: RecipeSmokeCheckResult[] = [];
  const baseContext = (
    subset: readonly RecipeEngineRecord[],
    heldGearIds: ReadonlySet<string>,
    foundMaterials: readonly EngineFoundMaterialInput[],
    regionCode: string = 'tay_nguyen',
    season: Exclude<SeasonCode, 'all'> = 'dry',
  ): MatchContext => ({
    recipes: subset,
    heldGearIds,
    foundMaterials,
    entriesById,
    partStateTags: CURATED_ENTRY_PART_STATE_TAGS,
    tagLabelsById,
    availability,
    regionCode,
    season,
  });

  // 1. Recipe count, ratio & governance checks across all 46 recipes
  const ratioOk =
    totalRecipes === 46 &&
    bushcraftRecipes.length === 36 &&
    culinaryRecipes.length === 10 &&
    bushcraftRatio >= 0.75 &&
    bushcraftRatio <= 0.85;
  checks.push({
    id: 'recipe_count_and_ratio',
    label: 'Tổng số công thức (46: 36 bushcraft + 10 culinary) & tỷ trọng ~80/20',
    passed: ratioOk,
    detail: `total=${totalRecipes}, bushcraft=${bushcraftRecipes.length} (${(bushcraftRatio * 100).toFixed(1)}%), culinary=${culinaryRecipes.length} (${(culinaryRatio * 100).toFixed(1)}%)`,
  });

  const govErrors: string[] = [];
  for (const r of engineRecipes) {
    const gov = isRecipeGovernanceValid(r);
    if (!gov.valid) govErrors.push(`${r.id}:${gov.reason}`);
    for (const g of r.requiredGear) {
      if (g.recipeId !== r.id) govErrors.push(`${r.id}:gear_recipeId_mismatch(${g.recipeId})`);
      if (!ALL_GEAR_SET.has(g.gearId)) govErrors.push(`${r.id}:non_canonical_gear(${g.gearId})`);
    }
    for (const t of r.requiredTags) {
      if (t.recipeId !== r.id) govErrors.push(`${r.id}:tag_recipeId_mismatch(${t.recipeId})`);
      if (!ALL_TAG_SET.has(t.tagId)) govErrors.push(`${r.id}:non_canonical_tag(${t.tagId})`);
    }
  }
  checks.push({
    id: 'recipe_governance_all',
    label: 'Kiểm định Rule 1/6/7 & mã canonical trên toàn bộ công thức',
    passed: govErrors.length === 0,
    detail: govErrors.length === 0 ? `All ${totalRecipes} recipes valid` : govErrors.slice(0, 8).join('; '),
  });

  // 2. READY_NOW — Bushcraft (all 36)
  const allValidMaterials = buildCoveringMaterials(entriesById, false);
  const bushOut = recommendRecipes(baseContext(bushcraftRecipes, ALL_GEAR_SET, allValidMaterials));
  const missingBushIds = bushcraftRecipes
    .filter((r) => !bushOut.readyNow.some((x) => x.recipe.id === r.id))
    .map((r) => {
      const ex = bushOut.excluded.find((x) => x.recipe.id === r.id);
      const nm = bushOut.nearMatch.find((x) => x.recipe.id === r.id);
      return `${r.id}(${ex ? ex.exclusionReasons.join(',') : nm ? `near:${nm.missingTagIds.join(',')}` : '?'})`;
    });
  checks.push({
    id: 'ready_now_bushcraft',
    label: 'READY_NOW cho toàn bộ công thức bushcraft_utility',
    passed: bushOut.readyNow.length === bushcraftRecipes.length && bushcraftRecipes.length > 0,
    detail:
      missingBushIds.length === 0
        ? `${bushOut.readyNow.length}/${bushcraftRecipes.length} READY_NOW`
        : `${bushOut.readyNow.length}/${bushcraftRecipes.length}; not ready: ${missingBushIds.slice(0, 8).join(', ')}`,
  });

  // 3. READY_NOW — Culinary (all 10)
  // Culinary recipes may also require non-edible helper craft tags (ong_tre_nua, go_kho_nhom_lua)
  // alongside strict safe_whitelist edible tags (confidence >= 0.85, confirmedChecklist = true).
  const culOut = recommendRecipes(baseContext(culinaryRecipes, ALL_GEAR_SET, allValidMaterials));
  const missingCulIds = culinaryRecipes
    .filter((r) => !culOut.readyNow.some((x) => x.recipe.id === r.id))
    .map((r) => {
      const ex = culOut.excluded.find((x) => x.recipe.id === r.id);
      return `${r.id}(${ex ? ex.exclusionReasons.join(',') : 'not_ready'})`;
    });
  checks.push({
    id: 'ready_now_culinary',
    label: 'READY_NOW cho toàn bộ công thức food_spice (whitelist + conf >= 0.85 + checklist)',
    passed: culOut.readyNow.length === culinaryRecipes.length && culinaryRecipes.length > 0,
    detail:
      missingCulIds.length === 0
        ? `${culOut.readyNow.length}/${culinaryRecipes.length} READY_NOW`
        : `${culOut.readyNow.length}/${culinaryRecipes.length}; not ready: ${missingCulIds.slice(0, 8).join(', ')}`,
  });

  // 4. NEAR_MATCH regional hint generation across CURATED_REGION_AVAILABILITY
  const regionsFromSeed = [...new Set(availability.map((a) => a.regionCode))];
  const regionsTested = regionsFromSeed.length > 0 ? regionsFromSeed : [...REGION_LIST];
  const nearMatchRegionsWithHints: string[] = [];
  let nearMatchSampleHintVi: string | undefined;
  let unsafeSuggestionsDetected = 0;
  const unsafeSuggestionDetails: string[] = [];

  for (const region of regionsTested) {
    // Evaluate all recipes with empty materials (full gear) to catch any unsafe suggestions too.
    const emptyOut = recommendRecipes(baseContext(engineRecipes, ALL_GEAR_SET, [], region, 'dry'));
    for (const nm of emptyOut.nearMatch) {
      for (const s of nm.missingSuggestions) {
        for (const c of s.candidates) {
          const entry = entriesById.get(c.entryId);
          if (!entry || entry.entryType === 'fungi' || entry.isProtected || entry.safetyLabel === 'toxic') {
            unsafeSuggestionsDetected++;
            unsafeSuggestionDetails.push(`${region}:${nm.recipe.id}->${c.entryId}`);
          }
        }
      }
      if (nm.suggestionVi && nm.suggestionVi.trim().length > 0) {
        if (!nearMatchRegionsWithHints.includes(region)) {
          nearMatchRegionsWithHints.push(region);
        }
        if (!nearMatchSampleHintVi) {
          nearMatchSampleHintVi = `[${region}] ${nm.recipe.id}: ${nm.suggestionVi}`;
        }
      }
    }

    // Also try dropping 1 non-critical tag on a non-high-risk bushcraft recipe if emptyOut had none.
    if (!nearMatchRegionsWithHints.includes(region)) {
      for (const r of bushcraftRecipes) {
        if (r.riskLevel === 'high') continue;
        const removable = r.requiredTags.find((t) => !t.isSafetyCritical && !t.isOptional);
        if (!removable) continue;
        const mats = buildMaterialsWithoutTag(removable.tagId, entriesById);
        const out = recommendRecipes(baseContext([r], ALL_GEAR_SET, mats, region, 'wet'));
        const nm = out.nearMatch[0];
        if (nm?.suggestionVi?.trim()) {
          nearMatchRegionsWithHints.push(region);
          if (!nearMatchSampleHintVi) {
            nearMatchSampleHintVi = `[${region}] ${nm.recipe.id}: ${nm.suggestionVi}`;
          }
          break;
        }
      }
    }
  }

  checks.push({
    id: 'near_match_regional_hints',
    label: 'NEAR_MATCH sinh gợi ý vùng (CURATED_REGION_AVAILABILITY >= 0.40)',
    passed: availability.length > 0 && nearMatchRegionsWithHints.length >= 1,
    detail:
      nearMatchRegionsWithHints.length > 0
        ? `${nearMatchRegionsWithHints.length}/${regionsTested.length} regions emitted hints; sample: ${nearMatchSampleHintVi}`
        : `0/${regionsTested.length} regions emitted NEAR_MATCH hints (availability rows=${availability.length})`,
  });

  // 5. Rule 6: Missing ANY isSafetyCritical gear or tag on high-risk or food_spice -> EXCLUDED
  const rule6Recipes = engineRecipes.filter(
    (r) => r.riskLevel === 'high' || r.category === 'food_spice',
  );
  let rule6GearChecksPassed = 0;
  let rule6GearChecksTotal = 0;
  let rule6TagChecksPassed = 0;
  let rule6TagChecksTotal = 0;
  const rule6Failures: string[] = [];

  for (const r of rule6Recipes) {
    const mats = allValidMaterials;
    for (const g of r.requiredGear.filter((x) => x.isSafetyCritical && !x.isOptional)) {
      rule6GearChecksTotal++;
      const held = buildGearWithoutSlot(r, g.gearId);
      const out = recommendRecipes(baseContext([r], held, mats));
      const ex = out.excluded.find((x) => x.recipe.id === r.id);
      if (ex && ex.exclusionReasons.includes('MISSING_SAFETY_CRITICAL_GEAR')) {
        rule6GearChecksPassed++;
      } else {
        rule6Failures.push(`gear:${r.id}:missing_${g.gearId}`);
      }
    }
    for (const t of r.requiredTags.filter((x) => x.isSafetyCritical && !x.isOptional)) {
      rule6TagChecksTotal++;
      const reducedMats = buildMaterialsWithoutTag(t.tagId, entriesById);
      const out = recommendRecipes(baseContext([r], ALL_GEAR_SET, reducedMats));
      const ex = out.excluded.find((x) => x.recipe.id === r.id);
      if (ex && ex.exclusionReasons.includes('MISSING_SAFETY_CRITICAL_TAG')) {
        rule6TagChecksPassed++;
      } else {
        rule6Failures.push(`tag:${r.id}:missing_${t.tagId}`);
      }
    }
  }

  checks.push({
    id: 'rule6_safety_critical_exclusion',
    label: 'Rule 6: thiếu đồ/tag isSafetyCritical ở công thức high-risk & food_spice -> EXCLUDED',
    passed:
      rule6GearChecksTotal > 0 &&
      rule6TagChecksTotal > 0 &&
      rule6GearChecksPassed === rule6GearChecksTotal &&
      rule6TagChecksPassed === rule6TagChecksTotal,
    detail:
      rule6Failures.length === 0
        ? `gear=${rule6GearChecksPassed}/${rule6GearChecksTotal}, tag=${rule6TagChecksPassed}/${rule6TagChecksTotal}`
        : `failures: ${rule6Failures.slice(0, 8).join(', ')}`,
  });

  // 6. Safety exclusions: fungi, protected, toxic, low-confidence (< 0.85), unchecked checklist
  const fungiEntry = CURATED_CATALOG_ENTRIES.find((e) => e.entryType === 'fungi' && e.status === 'approved');
  const protectedEntry = CURATED_CATALOG_ENTRIES.find((e) => e.isProtected && e.status === 'approved');
  const toxicEntry = CURATED_CATALOG_ENTRIES.find((e) => e.safetyLabel === 'toxic' && e.status === 'approved');
  const safeSpiceEntry = CURATED_CATALOG_ENTRIES.find(
    (e) => e.entryType === 'plant' && e.safetyLabel === 'safe_whitelist' && e.edibleWhitelist && e.status === 'approved',
  );
  const safeSpiceMapping = safeSpiceEntry
    ? CURATED_ENTRY_PART_STATE_TAGS.find((m) => m.entryId === safeSpiceEntry.id)
    : undefined;

  const hazardousMats: EngineFoundMaterialInput[] = [];
  if (fungiEntry) {
    hazardousMats.push(makeFoundMaterial(1, fungiEntry.id, 'whole_material', 'raw'));
  }
  if (protectedEntry) {
    hazardousMats.push(makeFoundMaterial(2, protectedEntry.id, 'bark', 'raw'));
    hazardousMats.push(makeFoundMaterial(3, protectedEntry.id, 'wood_culm', 'dry'));
  }
  if (toxicEntry) {
    hazardousMats.push(makeFoundMaterial(4, toxicEntry.id, 'leaf', 'fresh'));
    hazardousMats.push(makeFoundMaterial(5, toxicEntry.id, 'fruit_seed', 'raw'));
  }

  const hazTags = resolveActiveTags(hazardousMats, entriesById, CURATED_ENTRY_PART_STATE_TAGS);
  const hazOk = hazTags.activeCraftTags.size === 0 && hazTags.activeEdibleTags.size === 0;
  checks.push({
    id: 'exclude_fungi_protected_toxic_active_tags',
    label: 'Chặn fungi, isProtected, toxic khỏi resolveActiveTags()',
    passed: hazOk && unsafeSuggestionsDetected === 0,
    detail: `hazCraft=${hazTags.activeCraftTags.size}, hazEdible=${hazTags.activeEdibleTags.size}, unsafeSuggestions=${unsafeSuggestionsDetected}${unsafeSuggestionDetails.length ? ` (${unsafeSuggestionDetails.slice(0, 5).join(', ')})` : ''}`,
  });

  // Low-confidence (< 0.85) & unchecked-checklist food_spice exclusion
  const lowConfEdibleMats = safeSpiceEntry && safeSpiceMapping
    ? [
        makeFoundMaterial(10, safeSpiceEntry.id, safeSpiceMapping.part, safeSpiceMapping.state, {
          confidence: 0.78, // >= 0.65 craft, < 0.85 food_spice
          confirmedChecklist: true,
        }),
      ]
    : [];
  const uncheckedEdibleMats = safeSpiceEntry && safeSpiceMapping
    ? [
        makeFoundMaterial(11, safeSpiceEntry.id, safeSpiceMapping.part, safeSpiceMapping.state, {
          confidence: 0.96,
          confirmedChecklist: false,
        }),
      ]
    : [];
  const lowConfTags = resolveActiveTags(lowConfEdibleMats, entriesById, CURATED_ENTRY_PART_STATE_TAGS);
  const uncheckedTags = resolveActiveTags(uncheckedEdibleMats, entriesById, CURATED_ENTRY_PART_STATE_TAGS);
  const edibleGateOk =
    Boolean(safeSpiceEntry && safeSpiceMapping) &&
    lowConfTags.activeEdibleTags.size === 0 &&
    uncheckedTags.activeEdibleTags.size === 0;
  checks.push({
    id: 'food_spice_confidence_and_checklist_gate',
    label: 'Chặn food_spice khi scanner confidence=0.78 (<0.85) hoặc chưa tích checklist',
    passed: edibleGateOk,
    detail: `lowConfEdible=${lowConfTags.activeEdibleTags.size}, uncheckedEdible=${uncheckedTags.activeEdibleTags.size}`,
  });

  // Also ensure zero rows in availability belong to protected/toxic/fungi entries
  const badAvailRows = availability.filter((row) => {
    const e = entriesById.get(row.entryId);
    return !e || e.entryType === 'fungi' || e.isProtected || e.safetyLabel === 'toxic';
  });
  checks.push({
    id: 'region_availability_safety_filter',
    label: 'CURATED_REGION_AVAILABILITY không chứa nấm, loài bảo tồn hoặc cây độc',
    passed: availability.length > 0 && badAvailRows.length === 0,
    detail: `rows=${availability.length}, violations=${badAvailRows.length}`,
  });

  return {
    totalRecipes,
    bushcraftCount: bushcraftRecipes.length,
    culinaryCount: culinaryRecipes.length,
    bushcraftRatio: Number(bushcraftRatio.toFixed(4)),
    culinaryRatio: Number(culinaryRatio.toFixed(4)),
    availabilityRowsCount: availability.length,
    regionsTested,
    readyNowBushcraftReached: bushOut.readyNow.length,
    readyNowCulinaryReached: culOut.readyNow.length,
    nearMatchRegionsWithHints,
    ...(nearMatchSampleHintVi ? { nearMatchSampleHintVi } : {}),
    rule6GearChecksPassed,
    rule6GearChecksTotal,
    rule6TagChecksPassed,
    rule6TagChecksTotal,
    unsafeSuggestionsDetected,
    checks,
    allPassed: checks.every((c) => c.passed),
  };
}
