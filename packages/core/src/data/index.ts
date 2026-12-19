/**
 * Curated dictionary, availability, recipe, and survival guide seed exports for `@app-sinhton/core`.
 *
 * Pure TypeScript constants synced with:
 * - `supabase/seed/0001_curated_dictionary.sql`
 * - `supabase/seed/0002_curated_recipes_and_availability.sql`
 */

import type { Recipe } from '../index.js';
import { BUSHCRAFT_RECIPES_SEED } from './bushcraft-recipes-seed.js';
import { CULINARY_RECIPES_SEED } from './culinary-recipes-seed.js';

export { MATERIAL_TAGS_SEED, MATERIAL_TAG_I18N_SEED } from './material-tags-seed.js';
export { GEAR_ITEMS_SEED } from './gear-items-seed.js';
export {
  CURATED_CATALOG_ENTRIES,
  CURATED_ENTRY_PART_STATE_TAGS,
} from './catalog-entries.js';
export { CURATED_REGION_AVAILABILITY } from './region-availability-seed.js';
export { BUSHCRAFT_RECIPES_SEED } from './bushcraft-recipes-seed.js';
export { CULINARY_RECIPES_SEED } from './culinary-recipes-seed.js';
export { SURVIVAL_KNOWLEDGE_GUIDES } from './survival-guides-seed.js';

export const ALL_CURATED_RECIPES: Recipe[] = [
  ...BUSHCRAFT_RECIPES_SEED,
  ...CULINARY_RECIPES_SEED,
];
