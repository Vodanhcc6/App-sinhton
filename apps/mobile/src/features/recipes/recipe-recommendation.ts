/**
 * Mobile Recipe Recommendation Helper (SPEC-04).
 *
 * Thin UI-facing adapter over `@app-sinhton/core`'s pure deterministic `recommendRecipes()`
 * and `CatalogRepository`. Zero runtime LLM calls.
 */

import {
  EMERGENCY_NUMBER,
  recommendRecipes,
  type CatalogEntry,
  type CatalogRepository,
  type EngineFoundMaterialInput,
  type EntryPartStateTag,
  type EvaluatedRecipe,
  type Recipe,
  type RecommendationOutput,
  type SeasonCode,
} from '@app-sinhton/core';

export interface MobileRecipeRecommendationInput {
  catalogRepository: CatalogRepository;
  heldGearIds: readonly string[];
  foundMaterials: readonly EngineFoundMaterialInput[];
  regionCode: string;
  season: Exclude<SeasonCode, 'all'>;
  categoryFilter?: Recipe['category'];
  quickOnlyUnderMinutes?: number;
}

export interface MobileRecipeRecommendationResult extends RecommendationOutput {
  emergencyNumber: typeof EMERGENCY_NUMBER;
  disclaimerVi: string;
  /** Safe user-facing hint when high-risk/food_spice recipes are hidden due to Rule 6. */
  hiddenSafetyCriticalCount: number;
}

const ACADEMIC_RECIPE_DISCLAIMER_VI =
  'Nội dung phục vụ mục đích học thuật (đồ án môn học), không thay thế chuyên gia hoặc dịch vụ cứu hộ. Luôn đối chiếu đặc điểm vật lý trước khi thực hiện. Khẩn cấp gọi 112.';

export async function getMobileRecipeRecommendations(
  input: MobileRecipeRecommendationInput,
): Promise<MobileRecipeRecommendationResult> {
  const [recipes, approvedEntries, localizedTags, availability] = await Promise.all([
    input.catalogRepository.getApprovedRecipes(
      input.categoryFilter ? { category: input.categoryFilter } : undefined,
    ),
    input.catalogRepository.getApprovedEntries(),
    input.catalogRepository.getMaterialTags('vi'),
    input.catalogRepository.getRegionAvailability({
      regionCode: input.regionCode,
      season: input.season,
    }),
  ]);

  const entriesById = new Map<string, CatalogEntry>(approvedEntries.map((e) => [e.id, e]));
  const tagLabelsById = new Map<string, string>(localizedTags.map((t) => [t.id, t.label]));
  const edibleTagIds = new Set<string>(localizedTags.filter((t) => t.isEdibleTag).map((t) => t.id));

  const tagPromises = approvedEntries.map((e) => input.catalogRepository.getTagsForEntry(e.id));
  const tagLists = await Promise.all(tagPromises);
  const partStateTags: EntryPartStateTag[] = tagLists.flat();

  const output = recommendRecipes({
    recipes,
    heldGearIds: new Set(input.heldGearIds),
    foundMaterials: input.foundMaterials,
    entriesById,
    partStateTags,
    tagLabelsById,
    edibleTagIds,
    availability,
    regionCode: input.regionCode,
    season: input.season,
  });

  const applyTimeFilter = (items: EvaluatedRecipe[]): EvaluatedRecipe[] =>
    input.quickOnlyUnderMinutes !== undefined
      ? items.filter((item) => item.recipe.estimatedMinutes <= input.quickOnlyUnderMinutes!)
      : items;

  const hiddenSafetyCriticalCount = output.excluded.filter(
    (item) =>
      item.exclusionReasons.includes('MISSING_SAFETY_CRITICAL_TAG') ||
      item.exclusionReasons.includes('MISSING_SAFETY_CRITICAL_GEAR'),
  ).length;

  return {
    readyNow: applyTimeFilter(output.readyNow),
    nearMatch: applyTimeFilter(output.nearMatch),
    excluded: output.excluded,
    hiddenSafetyCriticalCount,
    emergencyNumber: EMERGENCY_NUMBER,
    disclaimerVi: ACADEMIC_RECIPE_DISCLAIMER_VI,
  };
}
