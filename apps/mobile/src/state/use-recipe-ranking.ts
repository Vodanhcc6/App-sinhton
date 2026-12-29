import { useMemo } from 'react';
import {
  ALL_CURATED_RECIPES,
  CURATED_ENTRY_PART_STATE_TAGS,
  CURATED_REGION_AVAILABILITY,
  MATERIAL_TAGS_SEED,
  recommendRecipes,
  type EvaluatedRecipe,
  type RecommendationOutput,
} from '@app-sinhton/core';
import { useAppStore } from './app-store';

const EDIBLE_TAG_IDS: ReadonlySet<string> = new Set(
  MATERIAL_TAGS_SEED.filter((t) => t.isEdibleTag).map((t) => t.id),
);

/** Ranks every curated recipe against the current gear, materials, region and season. */
export function useRecipeRanking(): RecommendationOutput {
  const { heldGearIds, foundMaterials, entriesById, tagLabelsById, regionCode, season } =
    useAppStore();
  return useMemo(
    () =>
      recommendRecipes({
        recipes: ALL_CURATED_RECIPES,
        heldGearIds: new Set(heldGearIds),
        foundMaterials,
        entriesById,
        partStateTags: CURATED_ENTRY_PART_STATE_TAGS.map((m) => ({
          ...m,
          displayPhraseVi: `${entriesById.get(m.entryId)?.commonNameVi ?? m.entryId} (${m.state})`,
        })),
        tagLabelsById,
        edibleTagIds: EDIBLE_TAG_IDS,
        availability: CURATED_REGION_AVAILABILITY,
        regionCode,
        season,
      }),
    [heldGearIds, foundMaterials, entriesById, tagLabelsById, regionCode, season],
  );
}

export function useEvaluatedRecipe(recipeId: string): EvaluatedRecipe | undefined {
  const ranking = useRecipeRanking();
  return useMemo(
    () =>
      [...ranking.readyNow, ...ranking.nearMatch, ...ranking.excluded].find(
        (m) => m.recipe.id === recipeId,
      ),
    [ranking, recipeId],
  );
}
