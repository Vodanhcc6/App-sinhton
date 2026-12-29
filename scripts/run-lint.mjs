/**
 * Lightweight zero-dependency repository linter (`npm run lint`).
 *
 * Enforces:
 *   a) No committed `.env` files (other than `.env.example`) and no hardcoded API keys/secrets
 *      or server-only secret names leaked under `EXPO_PUBLIC_*`.
 *   b) Regression guard preventing `autoFocus="on"` inside `apps/mobile/src/`.
 *   c) Strict ASCII `snake_case` (`^[a-z0-9]+(_[a-z0-9]+)*$`) on all IDs in
 *      `material-tags-seed.ts` and `gear-items-seed.ts` (with duplicate checks).
 *   d) Presence of `supabase/migrations/0001_initial_schema_and_rls.sql` with
 *      `ENABLE ROW LEVEL SECURITY` on all 11 canonical tables and strict approval RLS,
 *      plus exact ID parity between `CURATED_CATALOG_ENTRIES` in TypeScript and
 *      `supabase/seed/0001_curated_dictionary.sql`.
 */

import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const SNAKE_CASE_RE = /^[a-z0-9]+(_[a-z0-9]+)*$/;

const BINARY_EXTS = new Set([
  '.png',
  '.jpg',
  '.jpeg',
  '.webp',
  '.gif',
  '.ico',
  '.pdf',
  '.zip',
  '.gz',
  '.tar',
  '.onnx',
  '.bin',
  '.pt',
  '.pth',
  '.apk',
  '.aab',
  '.keystore',
  '.jks',
  '.woff',
  '.woff2',
  '.ttf',
  '.otf',
  '.mp4',
  '.mp3',
]);

const CANONICAL_TABLES = [
  'material_tags',
  'material_tag_i18n',
  'catalog_entries',
  'entry_part_state_tags',
  'entry_region_availability',
  'gear_items',
  'recipes',
  'recipe_required_gear',
  'recipe_required_tags',
  'scan_cache',
  'misidentification_reports',
];

const SECRET_PATTERNS = [
  { label: 'Google/Gemini API key', regex: /\bAIza[0-9A-Za-z_-]{35}\b/g },
  { label: 'OpenAI/Anthropic-style sk- token', regex: /\bsk-(?:proj-|ant-)?[A-Za-z0-9_-]{24,}\b/g },
  { label: 'Hugging Face token', regex: /\bhf_[A-Za-z0-9]{24,}\b/g },
  { label: 'GitHub classic PAT', regex: /\bghp_[A-Za-z0-9]{30,}\b/g },
  { label: 'GitHub fine-grained PAT', regex: /\bgithub_pat_[A-Za-z0-9_]{30,}\b/g },
  { label: 'Supabase access token', regex: /\bsbp_[A-Za-z0-9]{30,}\b/g },
  { label: 'AWS access key ID', regex: /\bAKIA[0-9A-Z]{16}\b/g },
  {
    label: 'Private key block',
    regex: /-----BEGIN (?:RSA |EC |DSA |OPENSSH )?PRIVATE KEY-----/g,
  },
  {
    label: 'Hardcoded server API key assignment',
    regex:
      /\b(?:PLANTNET_API_KEY|PLANT_ID_API_KEY|MUSHROOM_ID_API_KEY|GEMINI_API_KEY|HF_TOKEN|SUPABASE_SERVICE_ROLE_KEY)\s*[:=]\s*['"]?(?!your_|placeholder|example|dummy|test_|mock_|replace[-_]|<|\$|\.\.\.)[A-Za-z0-9._-]{20,}/g,
  },
  {
    label: 'Server-only secret exposed via EXPO_PUBLIC_',
    regex: /\bEXPO_PUBLIC_(?:PLANTNET|PLANT_ID|MUSHROOM_ID|GEMINI|HF_TOKEN|SERVICE_ROLE)[A-Z0-9_]*\b/g,
  },
];

const errors = [];
function fail(code, message) {
  errors.push(`[${code}] ${message}`);
}

function listTrackedFiles() {
  try {
    const out = execFileSync('git', ['ls-files', '-z'], {
      cwd: ROOT,
      encoding: 'utf8',
      maxBuffer: 16 * 1024 * 1024,
    });
    return out.split('\0').filter(Boolean);
  } catch (err) {
    fail('GIT_LS_FILES', `Unable to enumerate tracked files: ${err.message}`);
    return [];
  }
}

function walkFiles(dir) {
  if (!fs.existsSync(dir)) return [];
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(full));
    } else if (entry.isFile()) {
      results.push(full);
    }
  }
  return results;
}

// ---------------------------------------------------------------------------
// Check (a): Committed .env files & hardcoded API keys/secrets
// ---------------------------------------------------------------------------
function checkSecretsAndEnv(trackedFiles) {
  let scanned = 0;
  for (const relPath of trackedFiles) {
    const base = path.posix.basename(relPath);
    const isEnvFile =
      (base === '.env' || base.startsWith('.env.')) &&
      base !== '.env.example' &&
      !base.endsWith('.example') &&
      base !== '.env.sample';

    if (isEnvFile) {
      fail('COMMITTED_ENV', `Tracked .env file is forbidden: ${relPath}`);
      continue;
    }

    if (relPath === 'scripts/run-lint.mjs') continue;

    const ext = path.posix.extname(relPath).toLowerCase();
    if (BINARY_EXTS.has(ext)) continue;

    const absPath = path.join(ROOT, relPath);
    if (!fs.existsSync(absPath)) continue;

    const stat = fs.statSync(absPath);
    if (stat.size > 4 * 1024 * 1024) continue;

    const content = fs.readFileSync(absPath, 'utf8');
    if (content.includes('\0')) continue;
    scanned++;

    for (const rule of SECRET_PATTERNS) {
      rule.regex.lastIndex = 0;
      const match = rule.regex.exec(content);
      if (match) {
        fail('SECRET_DETECTED', `${relPath}: ${rule.label}`);
      }
    }
  }
  return scanned;
}

// ---------------------------------------------------------------------------
// Check (b): Regression guard for autoFocus="on" in apps/mobile/src/
// ---------------------------------------------------------------------------
function checkMobileAutoFocus() {
  const mobileSrc = path.join(ROOT, 'apps', 'mobile', 'src');
  const files = walkFiles(mobileSrc).filter((f) => /\.(tsx?|jsx?)$/.test(f));
  const badPattern = /\bautoFocus\s*=\s*(?:"on"|'on'|\{\s*['"]on['"]\s*\})/i;

  for (const absPath of files) {
    const content = fs.readFileSync(absPath, 'utf8');
    const lines = content.split('\n');
    for (let i = 0; i < lines.length; i++) {
      if (badPattern.test(lines[i])) {
        const rel = path.relative(ROOT, absPath);
        fail('AUTOFOCUS_REGRESSION', `${rel}:${i + 1}: forbidden autoFocus="on"`);
      }
    }
  }
  return files.length;
}

// ---------------------------------------------------------------------------
// Check (c): ASCII snake_case IDs in material-tags-seed.ts & gear-items-seed.ts
// ---------------------------------------------------------------------------
function extractBlockIds(source, exportName, fieldName) {
  const startIdx = source.indexOf(`export const ${exportName}`);
  if (startIdx === -1) return null;
  const rest = source.slice(startIdx);
  const nextExportIdx = rest.slice(1).indexOf('\nexport const ');
  const block = nextExportIdx === -1 ? rest : rest.slice(0, nextExportIdx + 1);
  const regex = new RegExp(`^\\s+${fieldName}:\\s*'([^']+)'`, 'gm');
  const ids = [];
  let m;
  while ((m = regex.exec(block)) !== null) {
    ids.push(m[1]);
  }
  return ids;
}

function validateIdList(ids, label) {
  if (!ids || ids.length === 0) {
    fail('ID_LIST_EMPTY', `No IDs parsed for ${label}`);
    return;
  }
  const seen = new Set();
  for (const id of ids) {
    if (!SNAKE_CASE_RE.test(id)) {
      fail('SNAKE_CASE_ID', `${label}: '${id}' is not strict ASCII snake_case`);
    }
    if (seen.has(id)) {
      fail('DUPLICATE_ID', `${label}: duplicate ID '${id}'`);
    }
    seen.add(id);
  }
}

function checkControlledVocabularyIds() {
  const tagsPath = path.join(ROOT, 'packages/core/src/data/material-tags-seed.ts');
  const gearPath = path.join(ROOT, 'packages/core/src/data/gear-items-seed.ts');

  if (!fs.existsSync(tagsPath)) {
    fail('MISSING_FILE', 'packages/core/src/data/material-tags-seed.ts not found');
    return { tags: 0, gear: 0 };
  }
  if (!fs.existsSync(gearPath)) {
    fail('MISSING_FILE', 'packages/core/src/data/gear-items-seed.ts not found');
    return { tags: 0, gear: 0 };
  }

  const tagsSrc = fs.readFileSync(tagsPath, 'utf8');
  const tagIds = extractBlockIds(tagsSrc, 'MATERIAL_TAGS_SEED', 'id');
  const i18nTagIds = extractBlockIds(tagsSrc, 'MATERIAL_TAG_I18N_SEED', 'tagId');
  validateIdList(tagIds, 'material-tags-seed.ts:MATERIAL_TAGS_SEED');
  validateIdList(i18nTagIds, 'material-tags-seed.ts:MATERIAL_TAG_I18N_SEED');

  const gearSrc = fs.readFileSync(gearPath, 'utf8');
  const gearIds = extractBlockIds(gearSrc, 'GEAR_ITEMS_SEED', 'id');
  validateIdList(gearIds, 'gear-items-seed.ts:GEAR_ITEMS_SEED');

  return { tags: tagIds?.length ?? 0, gear: gearIds?.length ?? 0 };
}

// ---------------------------------------------------------------------------
// Check (d): Migration RLS + TS/SQL catalog_entries ID parity
// ---------------------------------------------------------------------------
function checkSupabaseMigrationAndSeedParity() {
  const migrationPath = path.join(ROOT, 'supabase/migrations/0001_initial_schema_and_rls.sql');
  const catalogTsPath = path.join(ROOT, 'packages/core/src/data/catalog-entries.ts');
  const dictSqlPath = path.join(ROOT, 'supabase/seed/0001_curated_dictionary.sql');

  if (!fs.existsSync(migrationPath)) {
    fail('MISSING_MIGRATION', 'supabase/migrations/0001_initial_schema_and_rls.sql does not exist');
  } else {
    const sql = fs.readFileSync(migrationPath, 'utf8');
    if (!/ENABLE\s+ROW\s+LEVEL\s+SECURITY/i.test(sql)) {
      fail('MISSING_RLS', '0001_initial_schema_and_rls.sql must contain ENABLE ROW LEVEL SECURITY');
    }
    for (const table of CANONICAL_TABLES) {
      const tableRlsRe = new RegExp(`ALTER\\s+TABLE\\s+${table}\\s+ENABLE\\s+ROW\\s+LEVEL\\s+SECURITY\\s*;`, 'i');
      if (!tableRlsRe.test(sql)) {
        fail('TABLE_RLS_MISSING', `Table '${table}' is missing ENABLE ROW LEVEL SECURITY in 0001_initial_schema_and_rls.sql`);
      }
    }
    for (const guarded of ['catalog_entries', 'recipes']) {
      const policyRe = new RegExp(
        `CREATE\\s+POLICY[\\s\\S]*?ON\\s+${guarded}\\b[\\s\\S]*?USING\\s*\\([^;]*status\\s*=\\s*'approved'[\\s\\S]*?is_quarantined\\s*=\\s*false[^;]*\\)\\s*;`,
        'i',
      );
      if (!policyRe.test(sql)) {
        fail('APPROVAL_RLS_MISSING', `Table '${guarded}' must restrict SELECT to status = 'approved' AND is_quarantined = false`);
      }
    }
  }

  if (!fs.existsSync(catalogTsPath) || !fs.existsSync(dictSqlPath)) {
    fail('MISSING_SEED', 'Missing catalog-entries.ts or supabase/seed/0001_curated_dictionary.sql');
    return { tsEntries: 0, sqlEntries: 0 };
  }

  const catalogTs = fs.readFileSync(catalogTsPath, 'utf8');
  const startIdx = catalogTs.indexOf('export const CURATED_CATALOG_ENTRIES');
  const endIdx = catalogTs.indexOf('export const CURATED_ENTRY_PART_STATE_TAGS');
  if (startIdx === -1 || endIdx === -1 || endIdx <= startIdx) {
    fail('CATALOG_PARSE', 'Could not locate CURATED_CATALOG_ENTRIES slice in catalog-entries.ts');
    return { tsEntries: 0, sqlEntries: 0 };
  }
  const tsSlice = catalogTs.slice(startIdx, endIdx);
  const tsIds = [];
  const tsIdRe = /^    id:\s*'([^']+)'/gm;
  let m;
  while ((m = tsIdRe.exec(tsSlice)) !== null) {
    tsIds.push(m[1]);
  }
  validateIdList(tsIds, 'catalog-entries.ts:CURATED_CATALOG_ENTRIES');

  const dictSql = fs.readFileSync(dictSqlPath, 'utf8');
  const sqlIds = [];
  const sqlInsertRe = /INSERT\s+INTO\s+catalog_entries\b[\s\S]*?VALUES\s*\(\s*'([^']+)'/gi;
  while ((m = sqlInsertRe.exec(dictSql)) !== null) {
    sqlIds.push(m[1]);
  }

  const tsSet = new Set(tsIds);
  const sqlSet = new Set(sqlIds);
  const missingInSql = tsIds.filter((id) => !sqlSet.has(id));
  const extraInSql = sqlIds.filter((id) => !tsSet.has(id));

  if (missingInSql.length > 0) {
    fail(
      'SEED_PARITY_MISSING_IN_SQL',
      `Entries in catalog-entries.ts missing from 0001_curated_dictionary.sql: ${missingInSql.join(', ')}`,
    );
  }
  if (extraInSql.length > 0) {
    fail(
      'SEED_PARITY_EXTRA_IN_SQL',
      `Entries in 0001_curated_dictionary.sql missing from catalog-entries.ts: ${extraInSql.join(', ')}`,
    );
  }

  return { tsEntries: tsIds.length, sqlEntries: sqlIds.length };
}

function main() {
  const trackedFiles = listTrackedFiles();
  const scannedSecrets = checkSecretsAndEnv(trackedFiles);
  const mobileFiles = checkMobileAutoFocus();
  const vocab = checkControlledVocabularyIds();
  const parity = checkSupabaseMigrationAndSeedParity();

  console.log(
    `[lint] Checked ${scannedSecrets} tracked text files, ${mobileFiles} mobile src files, ${vocab.tags} material tags, ${vocab.gear} gear items, and catalog parity (${parity.tsEntries} TS / ${parity.sqlEntries} SQL).`,
  );

  if (errors.length > 0) {
    console.error(`[lint] FAILED with ${errors.length} issue(s):`);
    for (const err of errors) {
      console.error(`  - ${err}`);
    }
    process.exit(1);
  }

  console.log('[lint] PASSED — 0 issues.');
}

main();
