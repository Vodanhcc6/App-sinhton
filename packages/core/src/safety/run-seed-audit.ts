import {
  ALL_CURATED_RECIPES,
  CURATED_CATALOG_ENTRIES,
  CURATED_ENTRY_PART_STATE_TAGS,
  CURATED_REGION_AVAILABILITY,
  GEAR_ITEMS_SEED,
  MATERIAL_TAG_I18N_SEED,
  MATERIAL_TAGS_SEED,
  SURVIVAL_KNOWLEDGE_GUIDES,
} from '../data/index';
import { validateCatalogDataset } from './seed-validator';

const result = validateCatalogDataset({
  catalogEntries: CURATED_CATALOG_ENTRIES,
  entryPartStateTags: CURATED_ENTRY_PART_STATE_TAGS,
  materialTags: MATERIAL_TAGS_SEED,
  materialTagsI18n: MATERIAL_TAG_I18N_SEED,
  gearItems: GEAR_ITEMS_SEED,
  recipes: ALL_CURATED_RECIPES,
  regionAvailability: CURATED_REGION_AVAILABILITY,
  survivalGuides: SURVIVAL_KNOWLEDGE_GUIDES,
});

console.log('[seed:audit] Summary:', JSON.stringify(result.summary));

if (!result.ok) {
  console.error(`[seed:audit] FAILED with ${result.violations.length} violation(s):`);
  for (const v of result.violations) {
    console.error(`  - [${v.code}] ${v.target}: ${v.message}`);
  }
  process.exit(1);
}

console.log('[seed:audit] PASSED — 0 violations.');
