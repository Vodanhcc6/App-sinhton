/**
 * Deterministic SQL seed generator for Supabase (`npm run seed:sql`).
 *
 * Reads the canonical TypeScript seed datasets from `@app-sinhton/core` and writes:
 *   - `supabase/seed/0001_curated_dictionary.sql`
 *   - `supabase/seed/0002_curated_recipes_and_availability.sql`
 *
 * Every INSERT uses `ON CONFLICT ... DO UPDATE` so seeds are safely re-runnable
 * and match `supabase/migrations/0001_initial_schema_and_rls.sql` 100%.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  ALL_CURATED_RECIPES,
  CURATED_CATALOG_ENTRIES,
  CURATED_ENTRY_PART_STATE_TAGS,
  CURATED_REGION_AVAILABILITY,
  GEAR_ITEMS_SEED,
  MATERIAL_TAG_I18N_SEED,
  MATERIAL_TAGS_SEED,
  SURVIVAL_KNOWLEDGE_GUIDES,
} from '../../packages/core/src/data/index';
import { validateCatalogDataset } from '../../packages/core/src/safety/seed-validator';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const SEED_DIR = path.resolve(__dirname, '../seed');

function sqlStr(value: string | null | undefined): string {
  if (value === null || value === undefined) {
    return 'NULL';
  }
  return `'${value.replace(/'/g, "''")}'`;
}

function sqlTextArray(values: readonly string[] | undefined): string {
  if (!values || values.length === 0) {
    return "'{}'::text[]";
  }
  return `ARRAY[${values.map((v) => sqlStr(v)).join(', ')}]::text[]`;
}

function sqlJsonb(value: unknown): string {
  return `${sqlStr(JSON.stringify(value))}::jsonb`;
}

function sqlBool(value: boolean): string {
  return value ? 'true' : 'false';
}

function generateDictionarySql(): string {
  const totalEntries = CURATED_CATALOG_ENTRIES.length;
  const approvedEntries = CURATED_CATALOG_ENTRIES.filter((e) => e.status === 'approved').length;
  const draftEntries = CURATED_CATALOG_ENTRIES.filter((e) => e.status === 'draft').length;
  const archivedEntries = CURATED_CATALOG_ENTRIES.filter((e) => e.status === 'archived').length;
  const countBreakdown =
    archivedEntries > 0
      ? `${approvedEntries} approved, ${draftEntries} draft, ${archivedEntries} archived`
      : `${approvedEntries} approved, ${draftEntries} draft`;

  const lines: string[] = [
    '-- =============================================================================',
    `-- App-sinhton Curated Dictionary Seed (${totalEntries} entries: ${countBreakdown})`,
    '-- Generated directly from packages/core/src/data/*.ts (exact SPEC-00 DDL alignment)',
    '-- Safe to re-run: uses INSERT ... ON CONFLICT DO UPDATE throughout.',
    '-- Note: entry_region_availability and recipes live in 0002_curated_recipes_and_availability.sql.',
    '-- =============================================================================',
    '',
    'BEGIN;',
    '',
    `-- 1. material_tags (${MATERIAL_TAGS_SEED.length} canonical IDs)`,
  ];

  for (const tag of MATERIAL_TAGS_SEED) {
    lines.push(
      'INSERT INTO material_tags (id, category, is_edible_tag, created_at)',
      `VALUES (${sqlStr(tag.id)}, ${sqlStr(tag.category)}, ${sqlBool(tag.isEdibleTag)}, ${sqlStr(tag.createdAt)})`,
      'ON CONFLICT (id) DO UPDATE SET',
      '  category = EXCLUDED.category,',
      '  is_edible_tag = EXCLUDED.is_edible_tag;',
    );
  }

  lines.push('', '-- 2. material_tag_i18n (vi)');
  for (const row of MATERIAL_TAG_I18N_SEED) {
    lines.push(
      'INSERT INTO material_tag_i18n (tag_id, locale, label, description)',
      `VALUES (${sqlStr(row.tagId)}, ${sqlStr(row.locale)}, ${sqlStr(row.label)}, ${sqlStr(row.description)})`,
      'ON CONFLICT (tag_id, locale) DO UPDATE SET',
      '  label = EXCLUDED.label,',
      '  description = EXCLUDED.description;',
    );
  }

  lines.push('', `-- 3. gear_items (${GEAR_ITEMS_SEED.length} canonical IDs)`);
  for (const gear of GEAR_ITEMS_SEED) {
    lines.push(
      'INSERT INTO gear_items (id, name_vi, category, description_vi, is_default_preset)',
      `VALUES (${sqlStr(gear.id)}, ${sqlStr(gear.nameVi)}, ${sqlStr(gear.category)}, ${sqlStr(gear.descriptionVi)}, ${sqlBool(gear.isDefaultPreset)})`,
      'ON CONFLICT (id) DO UPDATE SET',
      '  name_vi = EXCLUDED.name_vi,',
      '  category = EXCLUDED.category,',
      '  description_vi = EXCLUDED.description_vi,',
      '  is_default_preset = EXCLUDED.is_default_preset;',
    );
  }

  lines.push('', `-- 4. catalog_entries (${totalEntries} curated entries)`);
  for (const entry of CURATED_CATALOG_ENTRIES) {
    lines.push(
      'INSERT INTO catalog_entries (',
      '  id, entry_type, scientific_name, common_name_vi, aliases_vi,',
      '  safety_label, edible_whitelist, is_protected, protected_note_vi,',
      '  description_vi, identification_traits, lookalike_warnings,',
      '  region_codes, media, status, review_level, reviewed_by, reviewed_at,',
      '  sources, license_tag, is_quarantined, created_at, updated_at',
      ') VALUES (',
      `  ${sqlStr(entry.id)}, ${sqlStr(entry.entryType)}, ${sqlStr(entry.scientificName)}, ${sqlStr(entry.commonNameVi)}, ${sqlTextArray(entry.aliasesVi)},`,
      `  ${sqlStr(entry.safetyLabel)}, ${sqlBool(entry.edibleWhitelist)}, ${sqlBool(entry.isProtected)}, ${sqlStr(entry.protectedNoteVi)},`,
      `  ${sqlStr(entry.descriptionVi)}, ${sqlJsonb(entry.identificationTraits)}, ${sqlJsonb(entry.lookalikeWarnings)},`,
      `  ${sqlTextArray(entry.regionCodes)}, ${sqlJsonb(entry.media)}, ${sqlStr(entry.status)}, ${sqlStr(entry.reviewLevel)}, ${sqlStr(entry.reviewedBy)}, ${sqlStr(entry.reviewedAt)},`,
      `  ${sqlJsonb(entry.sources)}, ${sqlStr(entry.licenseTag)}, ${sqlBool(entry.isQuarantined)}, ${sqlStr(entry.createdAt)}, ${sqlStr(entry.updatedAt)}`,
      ')',
      'ON CONFLICT (id) DO UPDATE SET',
      '  entry_type = EXCLUDED.entry_type,',
      '  scientific_name = EXCLUDED.scientific_name,',
      '  common_name_vi = EXCLUDED.common_name_vi,',
      '  aliases_vi = EXCLUDED.aliases_vi,',
      '  safety_label = EXCLUDED.safety_label,',
      '  edible_whitelist = EXCLUDED.edible_whitelist,',
      '  is_protected = EXCLUDED.is_protected,',
      '  protected_note_vi = EXCLUDED.protected_note_vi,',
      '  description_vi = EXCLUDED.description_vi,',
      '  identification_traits = EXCLUDED.identification_traits,',
      '  lookalike_warnings = EXCLUDED.lookalike_warnings,',
      '  region_codes = EXCLUDED.region_codes,',
      '  media = EXCLUDED.media,',
      '  status = EXCLUDED.status,',
      '  review_level = EXCLUDED.review_level,',
      '  reviewed_by = EXCLUDED.reviewed_by,',
      '  reviewed_at = EXCLUDED.reviewed_at,',
      '  sources = EXCLUDED.sources,',
      '  license_tag = EXCLUDED.license_tag,',
      '  is_quarantined = EXCLUDED.is_quarantined,',
      '  updated_at = EXCLUDED.updated_at;',
    );
  }

  lines.push('', `-- 5. entry_part_state_tags (${CURATED_ENTRY_PART_STATE_TAGS.length} active mappings)`);
  for (const mapping of CURATED_ENTRY_PART_STATE_TAGS) {
    lines.push(
      'INSERT INTO entry_part_state_tags (entry_id, part, state, tag_id, notes_vi)',
      `VALUES (${sqlStr(mapping.entryId)}, ${sqlStr(mapping.part)}, ${sqlStr(mapping.state)}, ${sqlStr(mapping.tagId)}, ${sqlStr(mapping.notesVi)})`,
      'ON CONFLICT (entry_id, part, state, tag_id) DO UPDATE SET',
      '  notes_vi = EXCLUDED.notes_vi;',
    );
  }

  lines.push('', 'COMMIT;', '');
  return lines.join('\n');
}

function generateRecipesAndAvailabilitySql(): string {
  const bushcraftCount = ALL_CURATED_RECIPES.filter((r) => r.category === 'bushcraft_utility').length;
  const culinaryCount = ALL_CURATED_RECIPES.filter((r) => r.category === 'food_spice').length;

  const lines: string[] = [
    '-- =============================================================================',
    '-- App-sinhton Curated Recipes & Regional Availability Seed',
    `-- Generated from packages/core/src/data/*.ts (${ALL_CURATED_RECIPES.length} recipes: ${bushcraftCount} bushcraft + ${culinaryCount} culinary, ${CURATED_REGION_AVAILABILITY.length} availability rows)`,
    '-- Safe to re-run: uses INSERT ... ON CONFLICT DO UPDATE throughout.',
    '-- Exact alignment with SPEC-00 DDL (0001_initial_schema_and_rls.sql).',
    '-- =============================================================================',
    '',
    'BEGIN;',
    '',
    `-- 1. recipes (${ALL_CURATED_RECIPES.length} curated rows)`,
  ];

  for (const recipe of ALL_CURATED_RECIPES) {
    lines.push(
      'INSERT INTO recipes (id, title_vi, category, risk_level, difficulty, estimated_minutes, summary_vi, steps_vi, safety_checklist_vi, safety_warnings_vi, status, review_level, reviewed_by, reviewed_at, sources, license_tag, is_quarantined, created_at, updated_at)',
      `VALUES (${sqlStr(recipe.id)}, ${sqlStr(recipe.titleVi)}, ${sqlStr(recipe.category)}, ${sqlStr(recipe.riskLevel)}, ${recipe.difficulty}, ${recipe.estimatedMinutes}, ${sqlStr(recipe.summaryVi)}, ${sqlJsonb(recipe.stepsVi)}, ${sqlJsonb(recipe.safetyChecklistVi)}, ${sqlJsonb(recipe.safetyWarningsVi)}, ${sqlStr(recipe.status)}, ${sqlStr(recipe.reviewLevel)}, ${sqlStr(recipe.reviewedBy)}, ${sqlStr(recipe.reviewedAt)}, ${sqlJsonb(recipe.sources)}, ${sqlStr(recipe.licenseTag)}, ${sqlBool(recipe.isQuarantined)}, ${sqlStr(recipe.createdAt)}, ${sqlStr(recipe.updatedAt)})`,
      'ON CONFLICT (id) DO UPDATE SET',
      '  title_vi = EXCLUDED.title_vi,',
      '  category = EXCLUDED.category,',
      '  risk_level = EXCLUDED.risk_level,',
      '  difficulty = EXCLUDED.difficulty,',
      '  estimated_minutes = EXCLUDED.estimated_minutes,',
      '  summary_vi = EXCLUDED.summary_vi,',
      '  steps_vi = EXCLUDED.steps_vi,',
      '  safety_checklist_vi = EXCLUDED.safety_checklist_vi,',
      '  safety_warnings_vi = EXCLUDED.safety_warnings_vi,',
      '  status = EXCLUDED.status,',
      '  review_level = EXCLUDED.review_level,',
      '  reviewed_by = EXCLUDED.reviewed_by,',
      '  reviewed_at = EXCLUDED.reviewed_at,',
      '  sources = EXCLUDED.sources,',
      '  license_tag = EXCLUDED.license_tag,',
      '  is_quarantined = EXCLUDED.is_quarantined,',
      '  updated_at = EXCLUDED.updated_at;',
    );
  }

  lines.push('', '-- 2. recipe_required_gear');
  for (const recipe of ALL_CURATED_RECIPES) {
    for (const gear of recipe.requiredGear) {
      lines.push(
        'INSERT INTO recipe_required_gear (recipe_id, gear_id, is_safety_critical, note_vi)',
        `VALUES (${sqlStr(gear.recipeId)}, ${sqlStr(gear.gearId)}, ${sqlBool(gear.isSafetyCritical)}, ${sqlStr(gear.noteVi)})`,
        'ON CONFLICT (recipe_id, gear_id) DO UPDATE SET',
        '  is_safety_critical = EXCLUDED.is_safety_critical,',
        '  note_vi = EXCLUDED.note_vi;',
      );
    }
  }

  lines.push('', '-- 3. recipe_required_tags');
  for (const recipe of ALL_CURATED_RECIPES) {
    for (const tag of recipe.requiredTags) {
      lines.push(
        'INSERT INTO recipe_required_tags (recipe_id, tag_id, quantity_hint_vi, is_safety_critical, substitute_hint_vi)',
        `VALUES (${sqlStr(tag.recipeId)}, ${sqlStr(tag.tagId)}, ${sqlStr(tag.quantityHintVi)}, ${sqlBool(tag.isSafetyCritical)}, ${sqlStr(tag.substituteHintVi)})`,
        'ON CONFLICT (recipe_id, tag_id) DO UPDATE SET',
        '  quantity_hint_vi = EXCLUDED.quantity_hint_vi,',
        '  is_safety_critical = EXCLUDED.is_safety_critical,',
        '  substitute_hint_vi = EXCLUDED.substitute_hint_vi;',
      );
    }
  }

  lines.push('', `-- 4. entry_region_availability (${CURATED_REGION_AVAILABILITY.length} curated baseline rows)`);
  for (const row of CURATED_REGION_AVAILABILITY) {
    lines.push(
      'INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)',
      `VALUES (${sqlStr(row.entryId)}, ${sqlStr(row.regionCode)}, ${sqlStr(row.gridCellId)}, ${sqlStr(row.biome)}, ${sqlStr(row.season)}, ${row.availabilityScore.toFixed(3)}, ${row.observationCount}, ${sqlStr(row.sourceType)}, ${sqlStr(row.updatedAt)})`,
      'ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET',
      '  region_code = EXCLUDED.region_code,',
      '  biome = EXCLUDED.biome,',
      '  availability_score = EXCLUDED.availability_score,',
      '  observation_count = EXCLUDED.observation_count,',
      '  source_type = EXCLUDED.source_type,',
      '  updated_at = EXCLUDED.updated_at;',
    );
  }

  lines.push('', 'COMMIT;', '');
  return lines.join('\n');
}

function main(): void {
  const audit = validateCatalogDataset({
    catalogEntries: CURATED_CATALOG_ENTRIES,
    entryPartStateTags: CURATED_ENTRY_PART_STATE_TAGS,
    materialTags: MATERIAL_TAGS_SEED,
    materialTagsI18n: MATERIAL_TAG_I18N_SEED,
    gearItems: GEAR_ITEMS_SEED,
    recipes: ALL_CURATED_RECIPES,
    regionAvailability: CURATED_REGION_AVAILABILITY,
    survivalGuides: SURVIVAL_KNOWLEDGE_GUIDES,
  });

  if (!audit.ok) {
    console.error(`[seed:sql] Aborted — seed validation failed with ${audit.violations.length} violation(s):`);
    for (const v of audit.violations) {
      console.error(`  - [${v.code}] ${v.target}: ${v.message}`);
    }
    process.exit(1);
  }

  const seenAvailabilityKeys = new Set<string>();
  for (const row of CURATED_REGION_AVAILABILITY) {
    const key = `${row.entryId}|${row.gridCellId}|${row.season}`;
    if (seenAvailabilityKeys.has(key)) {
      console.error(`[seed:sql] Duplicate entry_region_availability primary key: ${key}`);
      process.exit(1);
    }
    seenAvailabilityKeys.add(key);
  }

  fs.mkdirSync(SEED_DIR, { recursive: true });

  const dictPath = path.join(SEED_DIR, '0001_curated_dictionary.sql');
  const recipesPath = path.join(SEED_DIR, '0002_curated_recipes_and_availability.sql');

  const dictSql = generateDictionarySql();
  const recipesSql = generateRecipesAndAvailabilitySql();

  fs.writeFileSync(dictPath, dictSql, 'utf8');
  fs.writeFileSync(recipesPath, recipesSql, 'utf8');

  console.log(
    `[seed:sql] Generated ${path.relative(process.cwd(), dictPath)} (${dictSql.split('\n').length} lines) and ${path.relative(process.cwd(), recipesPath)} (${recipesSql.split('\n').length} lines).`,
  );
  console.log('[seed:sql] Summary:', JSON.stringify(audit.summary));
}

main();
