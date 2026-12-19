import {
  ASCII_SNAKE_CASE_REGEX,
  CANONICAL_GEAR_IDS,
  CANONICAL_MATERIAL_TAGS,
  SAFETY_THRESHOLDS,
  type CatalogEntry,
  type EntryPartStateTag,
  type EntryRegionAvailability,
  type GearItem,
  type LicenseTag,
  type MaterialTag,
  type MaterialTagI18n,
  type Recipe,
  type SurvivalKnowledgeGuide,
} from '../index';

const VALID_LICENSE_TAGS = new Set<LicenseTag>([
  'self-authored',
  'CC0',
  'CC-BY',
  'CC-BY-SA',
  'CC-BY-NC',
  'MIT',
  'Apache-2.0',
  'academic-only',
]);

export interface SeedAuditInput {
  catalogEntries: readonly CatalogEntry[];
  entryPartStateTags: readonly EntryPartStateTag[];
  materialTags: readonly MaterialTag[];
  materialTagsI18n: readonly MaterialTagI18n[];
  gearItems: readonly GearItem[];
  recipes?: readonly Recipe[];
  regionAvailability?: readonly EntryRegionAvailability[];
  survivalGuides?: readonly SurvivalKnowledgeGuide[];
  /** Enforces 75%-85% bushcraft_utility / 15%-25% food_spice ratio when approved recipes >= 10 by default. */
  enforceCategoryRatio?: boolean;
}

export interface SeedAuditViolation {
  code: string;
  target: string;
  message: string;
}

export interface SeedAuditResult {
  ok: boolean;
  summary: {
    totalEntries: number;
    approvedEntries: number;
    draftEntries: number;
    fungiEntries: number;
    protectedEntries: number;
    toxicEntries: number;
    safeWhitelistEntries: number;
    naturalMaterialEntries: number;
    activePartStateTags: number;
    materialTags: number;
    gearItems: number;
    totalRecipes: number;
    approvedRecipes: number;
    bushcraftRecipes: number;
    culinaryRecipes: number;
    regionAvailabilityRows: number;
    survivalGuides: number;
  };
  violations: SeedAuditViolation[];
}

/**
 * Validates dictionary, recipe, availability, and survival guide seed data against
 * all schema, provenance, and safety invariants (Rules 1–7).
 */
export function validateCatalogDataset(input: SeedAuditInput): SeedAuditResult {
  const canonicalTagSet = new Set<string>(CANONICAL_MATERIAL_TAGS);
  const canonicalGearSet = new Set<string>(CANONICAL_GEAR_IDS);
  const violations: SeedAuditViolation[] = [];
  const add = (code: string, target: string, message: string): void => {
    violations.push({ code, target, message });
  };

  // 1. Material tags & i18n
  const tagMap = new Map<string, MaterialTag>();
  for (const tag of input.materialTags) {
    if (!ASCII_SNAKE_CASE_REGEX.test(tag.id)) {
      add('TAG_ID_FORMAT', tag.id, `Material tag ID must be ASCII snake_case: ${tag.id}`);
    }
    if (tagMap.has(tag.id)) {
      add('TAG_ID_DUPLICATE', tag.id, `Duplicate material tag ID: ${tag.id}`);
    }
    tagMap.set(tag.id, tag);
  }

  const viLabels = new Set<string>();
  for (const i18n of input.materialTagsI18n) {
    if (!tagMap.has(i18n.tagId)) {
      add('TAG_I18N_ORPHAN', i18n.tagId, `i18n row references unknown tagId: ${i18n.tagId}`);
    }
    if (i18n.locale === 'vi' && i18n.label.trim().length > 0) {
      viLabels.add(i18n.tagId);
    }
  }
  for (const tag of input.materialTags) {
    if (!viLabels.has(tag.id)) {
      add('TAG_I18N_MISSING_VI', tag.id, `Material tag is missing non-empty Vietnamese label: ${tag.id}`);
    }
  }

  // 2. Gear items
  const gearIds = new Set<string>();
  for (const gear of input.gearItems) {
    if (!ASCII_SNAKE_CASE_REGEX.test(gear.id)) {
      add('GEAR_ID_FORMAT', gear.id, `Gear ID must be ASCII snake_case: ${gear.id}`);
    }
    if (gearIds.has(gear.id)) {
      add('GEAR_ID_DUPLICATE', gear.id, `Duplicate gear ID: ${gear.id}`);
    }
    if (!gear.nameVi || gear.nameVi.trim().length === 0) {
      add('GEAR_NAME_MISSING', gear.id, `Gear item missing Vietnamese name: ${gear.id}`);
    }
    gearIds.add(gear.id);
  }

  // 3. Catalog entries
  const entryMap = new Map<string, CatalogEntry>();
  let approvedEntries = 0;
  let draftEntries = 0;
  let fungiEntries = 0;
  let protectedEntries = 0;
  let toxicEntries = 0;
  let safeWhitelistEntries = 0;
  let naturalMaterialEntries = 0;

  for (const entry of input.catalogEntries) {
    if (!ASCII_SNAKE_CASE_REGEX.test(entry.id)) {
      add('ENTRY_ID_FORMAT', entry.id, `Entry ID must be ASCII snake_case: ${entry.id}`);
    }
    if (entryMap.has(entry.id)) {
      add('ENTRY_ID_DUPLICATE', entry.id, `Duplicate entry ID: ${entry.id}`);
    }
    entryMap.set(entry.id, entry);

    if (!VALID_LICENSE_TAGS.has(entry.licenseTag)) {
      add('ENTRY_LICENSE_INVALID', entry.id, `Invalid licenseTag: ${String(entry.licenseTag)}`);
    }

    if (entry.status === 'approved') approvedEntries++;
    if (entry.status === 'draft') draftEntries++;
    if (entry.entryType === 'fungi' || entry.safetyLabel === 'prohibited_fungi') fungiEntries++;
    if (entry.entryType === 'natural_material') naturalMaterialEntries++;
    if (entry.isProtected) protectedEntries++;
    if (entry.safetyLabel === 'toxic') toxicEntries++;
    if (entry.safetyLabel === 'safe_whitelist') safeWhitelistEntries++;

    // Rule 3: strict edible whitelist & fungi prohibition
    if (
      (entry.entryType === 'fungi' || entry.safetyLabel === 'prohibited_fungi') &&
      entry.edibleWhitelist
    ) {
      add('FUNGI_WHITELIST_FORBIDDEN', entry.id, `Fungi entry must never have edibleWhitelist=true`);
    }
    if (
      entry.edibleWhitelist &&
      (entry.entryType !== 'plant' || entry.safetyLabel !== 'safe_whitelist')
    ) {
      add(
        'EDIBLE_WHITELIST_VIOLATION',
        entry.id,
        `edibleWhitelist=true is only allowed for entryType='plant' and safetyLabel='safe_whitelist'`,
      );
    }

    // Rule 5: protected entries must warn "Không thu hái"
    if (entry.isProtected) {
      if (!entry.protectedNoteVi || !entry.protectedNoteVi.includes('Không thu hái')) {
        add(
          'PROTECTED_NOTE_MISSING',
          entry.id,
          `Protected entry must contain 'Không thu hái' in protectedNoteVi`,
        );
      }
    }

    // Rule 7: approved entries require >= 2 sources and peer_reviewed/expert_verified metadata
    if (entry.status === 'approved') {
      if (entry.reviewLevel !== 'peer_reviewed' && entry.reviewLevel !== 'expert_verified') {
        add(
          'APPROVED_REVIEW_LEVEL',
          entry.id,
          `Approved entry must have reviewLevel peer_reviewed or expert_verified (got ${entry.reviewLevel})`,
        );
      }
      if (!entry.reviewedBy || entry.reviewedBy.trim().length === 0) {
        add('APPROVED_REVIEWER_MISSING', entry.id, `Approved entry missing reviewedBy`);
      }
      if (!entry.reviewedAt || entry.reviewedAt.trim().length === 0) {
        add('APPROVED_REVIEWED_AT_MISSING', entry.id, `Approved entry missing reviewedAt`);
      }
      if (!Array.isArray(entry.sources) || entry.sources.length < SAFETY_THRESHOLDS.DEMO_MIN_SOURCES) {
        add(
          'APPROVED_MIN_SOURCES',
          entry.id,
          `Approved entry must cite at least ${SAFETY_THRESHOLDS.DEMO_MIN_SOURCES} sources (got ${entry.sources?.length ?? 0})`,
        );
      } else {
        for (const src of entry.sources) {
          if (!src.title || src.title.trim().length === 0) {
            add('SOURCE_TITLE_MISSING', entry.id, `Source citation missing title`);
          }
          if (!VALID_LICENSE_TAGS.has(src.licenseTag)) {
            add('SOURCE_LICENSE_INVALID', entry.id, `Source citation has invalid licenseTag: ${String(src.licenseTag)}`);
          }
        }
      }

      const requiresLookalike =
        entry.safetyLabel === 'caution_lookalike' ||
        entry.safetyLabel === 'toxic' ||
        entry.safetyLabel === 'safe_whitelist' ||
        entry.safetyLabel === 'prohibited_fungi' ||
        entry.entryType === 'fungi';

      if (requiresLookalike && entry.lookalikeWarnings.length === 0) {
        add(
          'LOOKALIKE_WARNING_MISSING',
          entry.id,
          `Approved ${entry.safetyLabel} entry must include at least one lookalikeWarning`,
        );
      }
    }
  }

  // 4. EntryPartStateTags invariants
  for (const mapping of input.entryPartStateTags) {
    const entry = entryMap.get(mapping.entryId);
    if (!entry) {
      add(
        'PART_TAG_ORPHAN_ENTRY',
        `${mapping.entryId}:${mapping.tagId}`,
        `Part-state tag references unknown entryId: ${mapping.entryId}`,
      );
      continue;
    }

    if (!canonicalTagSet.has(mapping.tagId)) {
      add(
        'PART_TAG_NOT_CANONICAL',
        `${mapping.entryId}:${mapping.tagId}`,
        `tagId '${mapping.tagId}' is not in CANONICAL_MATERIAL_TAGS`,
      );
    }

    const tagDef = tagMap.get(mapping.tagId);
    if (!tagDef) {
      add(
        'PART_TAG_MISSING_SEED',
        `${mapping.entryId}:${mapping.tagId}`,
        `tagId '${mapping.tagId}' is missing from materialTags seed`,
      );
    }

    if (
      entry.entryType === 'fungi' ||
      entry.safetyLabel === 'prohibited_fungi' ||
      entry.safetyLabel === 'toxic' ||
      entry.isProtected
    ) {
      add(
        'FORBIDDEN_ACTIVE_TAG',
        `${mapping.entryId}:${mapping.tagId}`,
        `Toxic, fungi, or protected entry must not have active EntryPartStateTag mappings`,
      );
    }

    if (
      tagDef?.isEdibleTag &&
      (!entry.edibleWhitelist || entry.entryType !== 'plant' || entry.safetyLabel !== 'safe_whitelist')
    ) {
      add(
        'EDIBLE_TAG_ON_NON_WHITELIST',
        `${mapping.entryId}:${mapping.tagId}`,
        `Edible material tag '${mapping.tagId}' cannot be attached to non-whitelist entry '${entry.id}'`,
      );
    }
  }

  // 5. Recipes invariants (SPEC-04 + Rules 1–7)
  const recipes = input.recipes ?? [];
  const recipeIds = new Set<string>();
  let approvedRecipes = 0;
  let bushcraftRecipes = 0;
  let culinaryRecipes = 0;

  for (const recipe of recipes) {
    if (!ASCII_SNAKE_CASE_REGEX.test(recipe.id)) {
      add('RECIPE_ID_FORMAT', recipe.id, `Recipe ID must be ASCII snake_case: ${recipe.id}`);
    }
    if (recipeIds.has(recipe.id)) {
      add('RECIPE_ID_DUPLICATE', recipe.id, `Duplicate recipe ID: ${recipe.id}`);
    }
    recipeIds.add(recipe.id);

    if (!VALID_LICENSE_TAGS.has(recipe.licenseTag)) {
      add('RECIPE_LICENSE_INVALID', recipe.id, `Invalid recipe licenseTag: ${String(recipe.licenseTag)}`);
    }

    if (!recipe.titleVi || recipe.titleVi.trim().length === 0) {
      add('RECIPE_TITLE_MISSING', recipe.id, `Recipe missing Vietnamese title`);
    }

    if (recipe.difficulty !== 1 && recipe.difficulty !== 2 && recipe.difficulty !== 3) {
      add('RECIPE_DIFFICULTY_INVALID', recipe.id, `Recipe difficulty must be 1, 2, or 3`);
    }
    if (!Number.isFinite(recipe.estimatedMinutes) || recipe.estimatedMinutes <= 0) {
      add('RECIPE_DURATION_INVALID', recipe.id, `Recipe estimatedMinutes must be > 0`);
    }

    if (
      (recipe.category === 'food_spice' || recipe.riskLevel === 'high') &&
      (!Array.isArray(recipe.safetyChecklistVi) ||
        recipe.safetyChecklistVi.length < SAFETY_THRESHOLDS.FOOD_SPICE_CHECKLIST_MIN_STEPS)
    ) {
      add(
        'RECIPE_CHECKLIST_MIN',
        recipe.id,
        `food_spice and high-risk recipes require at least ${SAFETY_THRESHOLDS.FOOD_SPICE_CHECKLIST_MIN_STEPS} safetyChecklistVi items`,
      );
    }

    if (recipe.status === 'approved') {
      approvedRecipes++;
      if (recipe.category === 'bushcraft_utility') bushcraftRecipes++;
      if (recipe.category === 'food_spice') culinaryRecipes++;

      if (recipe.reviewLevel !== 'peer_reviewed' && recipe.reviewLevel !== 'expert_verified') {
        add(
          'RECIPE_REVIEW_LEVEL',
          recipe.id,
          `Approved recipe must have reviewLevel peer_reviewed or expert_verified (got ${recipe.reviewLevel})`,
        );
      }
      if (!recipe.reviewedBy || recipe.reviewedBy.trim().length === 0) {
        add('RECIPE_REVIEWER_MISSING', recipe.id, `Approved recipe missing reviewedBy`);
      }
      if (!recipe.reviewedAt || recipe.reviewedAt.trim().length === 0) {
        add('RECIPE_REVIEWED_AT_MISSING', recipe.id, `Approved recipe missing reviewedAt`);
      }
      if (!Array.isArray(recipe.sources) || recipe.sources.length < SAFETY_THRESHOLDS.DEMO_MIN_SOURCES) {
        add(
          'RECIPE_MIN_SOURCES',
          recipe.id,
          `Approved recipe must cite at least ${SAFETY_THRESHOLDS.DEMO_MIN_SOURCES} sources (got ${recipe.sources?.length ?? 0})`,
        );
      } else {
        for (const src of recipe.sources) {
          if (!src.title || src.title.trim().length === 0) {
            add('RECIPE_SOURCE_TITLE_MISSING', recipe.id, `Recipe source citation missing title`);
          }
          if (!VALID_LICENSE_TAGS.has(src.licenseTag)) {
            add('RECIPE_SOURCE_LICENSE_INVALID', recipe.id, `Recipe source has invalid licenseTag: ${String(src.licenseTag)}`);
          }
        }
      }
      if (!Array.isArray(recipe.stepsVi) || recipe.stepsVi.length === 0) {
        add('RECIPE_STEPS_MISSING', recipe.id, `Approved recipe must contain at least 1 step`);
      }
    }

    for (const gearReq of recipe.requiredGear) {
      if (gearReq.recipeId !== recipe.id) {
        add(
          'RECIPE_GEAR_ID_MISMATCH',
          `${recipe.id}:${gearReq.gearId}`,
          `requiredGear.recipeId '${gearReq.recipeId}' does not match '${recipe.id}'`,
        );
      }
      if (!canonicalGearSet.has(gearReq.gearId) || !gearIds.has(gearReq.gearId)) {
        add(
          'RECIPE_GEAR_NOT_CANONICAL',
          `${recipe.id}:${gearReq.gearId}`,
          `gearId '${gearReq.gearId}' is not a canonical gear item`,
        );
      }
    }

    for (const tagReq of recipe.requiredTags) {
      if (tagReq.recipeId !== recipe.id) {
        add(
          'RECIPE_TAG_RECIPE_MISMATCH',
          `${recipe.id}:${tagReq.tagId}`,
          `requiredTags.recipeId '${tagReq.recipeId}' does not match '${recipe.id}'`,
        );
      }
      if (!canonicalTagSet.has(tagReq.tagId) || !tagMap.has(tagReq.tagId)) {
        add(
          'RECIPE_TAG_NOT_CANONICAL',
          `${recipe.id}:${tagReq.tagId}`,
          `tagId '${tagReq.tagId}' is not in CANONICAL_MATERIAL_TAGS`,
        );
      }
      const tagDef = tagMap.get(tagReq.tagId);
      if (recipe.category === 'food_spice' && tagDef?.isEdibleTag && !tagReq.isSafetyCritical) {
        add(
          'RECIPE_FOOD_TAG_MUST_BE_CRITICAL',
          `${recipe.id}:${tagReq.tagId}`,
          `Edible whitelist tag '${tagReq.tagId}' in food_spice recipe '${recipe.id}' must set isSafetyCritical=true`,
        );
      }
    }
  }

  const shouldCheckRatio =
    input.enforceCategoryRatio === true ||
    (input.enforceCategoryRatio === undefined && approvedRecipes >= 10);
  if (shouldCheckRatio && approvedRecipes > 0) {
    const bushcraftRatio = bushcraftRecipes / approvedRecipes;
    const culinaryRatio = culinaryRecipes / approvedRecipes;
    if (bushcraftRatio < 0.75 || bushcraftRatio > 0.85 || culinaryRatio < 0.15 || culinaryRatio > 0.25) {
      add(
        'RECIPE_CATEGORY_RATIO',
        'recipes',
        `Approved recipe ratio out of 75%-85% / 15%-25% band: bushcraft=${(bushcraftRatio * 100).toFixed(1)}%, food_spice=${(culinaryRatio * 100).toFixed(1)}%`,
      );
    }
  }

  // 6. Regional availability invariants (Rules 3 & 5)
  const regionAvailability = input.regionAvailability ?? [];
  for (const row of regionAvailability) {
    const entry = entryMap.get(row.entryId);
    if (!entry) {
      add(
        'AVAILABILITY_ORPHAN_ENTRY',
        `${row.entryId}:${row.regionCode}`,
        `Region availability references unknown entryId: ${row.entryId}`,
      );
      continue;
    }
    if (
      entry.entryType === 'fungi' ||
      entry.safetyLabel === 'prohibited_fungi' ||
      entry.safetyLabel === 'toxic' ||
      entry.isProtected
    ) {
      add(
        'AVAILABILITY_FORBIDDEN_ENTRY',
        `${row.entryId}:${row.regionCode}`,
        `Protected, toxic, or fungi entry '${row.entryId}' must not appear in regionAvailability`,
      );
    }
    if (!Number.isFinite(row.availabilityScore) || row.availabilityScore < 0 || row.availabilityScore > 1) {
      add(
        'AVAILABILITY_SCORE_RANGE',
        `${row.entryId}:${row.regionCode}`,
        `availabilityScore must be in [0, 1] (got ${row.availabilityScore})`,
      );
    }
  }

  // 7. Survival knowledge guides invariants
  const survivalGuides = input.survivalGuides ?? [];
  const guideIds = new Set<string>();
  for (const guide of survivalGuides) {
    if (!ASCII_SNAKE_CASE_REGEX.test(guide.id)) {
      add('GUIDE_ID_FORMAT', guide.id, `Survival guide ID must be ASCII snake_case: ${guide.id}`);
    }
    if (guideIds.has(guide.id)) {
      add('GUIDE_ID_DUPLICATE', guide.id, `Duplicate survival guide ID: ${guide.id}`);
    }
    guideIds.add(guide.id);

    if (!VALID_LICENSE_TAGS.has(guide.licenseTag)) {
      add('GUIDE_LICENSE_INVALID', guide.id, `Invalid survival guide licenseTag: ${String(guide.licenseTag)}`);
    }
    if (!Array.isArray(guide.sources) || guide.sources.length < SAFETY_THRESHOLDS.DEMO_MIN_SOURCES) {
      add(
        'GUIDE_MIN_SOURCES',
        guide.id,
        `Survival guide must cite at least ${SAFETY_THRESHOLDS.DEMO_MIN_SOURCES} sources (got ${guide.sources?.length ?? 0})`,
      );
    } else {
      for (const src of guide.sources) {
        if (!VALID_LICENSE_TAGS.has(src.licenseTag)) {
          add('GUIDE_SOURCE_LICENSE_INVALID', guide.id, `Guide source has invalid licenseTag: ${String(src.licenseTag)}`);
        }
      }
    }
    for (const tagId of guide.relatedTagIds) {
      if (!canonicalTagSet.has(tagId)) {
        add('GUIDE_TAG_NOT_CANONICAL', `${guide.id}:${tagId}`, `Guide references non-canonical tagId: ${tagId}`);
      }
    }
    if (recipes.length > 0) {
      for (const rid of guide.relatedRecipeIds) {
        if (!recipeIds.has(rid)) {
          add('GUIDE_RECIPE_NOT_FOUND', `${guide.id}:${rid}`, `Guide references unknown recipeId: ${rid}`);
        }
      }
    }
  }

  return {
    ok: violations.length === 0,
    summary: {
      totalEntries: input.catalogEntries.length,
      approvedEntries,
      draftEntries,
      fungiEntries,
      protectedEntries,
      toxicEntries,
      safeWhitelistEntries,
      naturalMaterialEntries,
      activePartStateTags: input.entryPartStateTags.length,
      materialTags: input.materialTags.length,
      gearItems: input.gearItems.length,
      totalRecipes: recipes.length,
      approvedRecipes,
      bushcraftRecipes,
      culinaryRecipes,
      regionAvailabilityRows: regionAvailability.length,
      survivalGuides: survivalGuides.length,
    },
    violations,
  };
}
