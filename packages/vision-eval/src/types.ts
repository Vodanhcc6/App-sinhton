import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const THIS_DIR = path.dirname(fileURLToPath(import.meta.url));

export const REPO_ROOT = path.resolve(THIS_DIR, '../../..');
export const PROTOTYPE_MANIFEST_PATH = path.resolve(
  REPO_ROOT,
  'packages/vision-harness/data/prototype-manifest.json',
);
export const REPORTS_DIR = path.resolve(THIS_DIR, '../reports');
export const REPORT_JSON_PATH = path.join(REPORTS_DIR, 'latest-benchmark.json');
export const REPORT_MD_PATH = path.join(REPORTS_DIR, 'BENCHMARK_REPORT.md');

export const EVAL_CACHE_DIR = '/tmp/app-sinhton-eval-cache';
export const EVAL_IMAGES_DIR = path.join(EVAL_CACHE_DIR, 'images');
export const EVAL_ADVERSARIAL_DIR = path.join(EVAL_CACHE_DIR, 'adversarial');
export const EVAL_MANIFEST_PATH = path.join(EVAL_CACHE_DIR, 'eval-manifest.json');

export const IMAGES_PER_ENTRY = 3;

export interface EvalImageRecord {
  id: string;
  entryId: string;
  scientificName: string;
  entryType: 'plant' | 'fungi' | 'natural_material';
  safetyLabel?: string;
  source: 'inaturalist' | 'wikimedia' | 'synthetic';
  observationId: string;
  observerId: string;
  license: string;
  attribution: string;
  sourceUrl: string;
  localPath: string;
  imageSha256: string;
  rawImageSha256?: string;
  width: number;
  height: number;
  fetchedAt: string;
}

export interface AdversarialImageRecord {
  id: string;
  kind: 'unlisted_fungi' | 'ood_non_plant';
  label: string;
  scientificName?: string;
  source: 'inaturalist' | 'wikimedia' | 'synthetic';
  observationId?: string;
  observerId?: string;
  license: string;
  attribution: string;
  sourceUrl?: string;
  localPath: string;
  imageSha256: string;
  rawImageSha256?: string;
  width: number;
  height: number;
  fetchedAt: string;
}

export interface EvalManifest {
  version: 1;
  updatedAt: string;
  entries: Record<string, EvalImageRecord[]>;
  unlistedFungi: AdversarialImageRecord[];
  oodNonPlant: AdversarialImageRecord[];
}

export interface PrototypeRecordLike {
  entryId?: string;
  source?: string;
  observationId?: string | number;
  imageSha256?: string;
  rawImageSha256?: string;
}

export interface PrototypeExclusions {
  present: boolean;
  prototypeCount: number;
  observationIds: Set<string>;
  imageSha256s: Set<string>;
}

/**
 * Normalizes observation IDs so formats like "inat:12345" and "12345" match during leakage checks.
 */
export function normalizeObservationIdKeys(rawId: string | number | undefined): string[] {
  if (rawId === undefined || rawId === null) {
    return [];
  }
  const value = String(rawId).trim().toLowerCase();
  if (!value) {
    return [];
  }
  const keys = [value];
  const colonIdx = value.indexOf(':');
  if (colonIdx !== -1 && colonIdx < value.length - 1) {
    keys.push(value.slice(colonIdx + 1));
  }
  return keys;
}

export function loadPrototypeExclusions(
  manifestPath: string = PROTOTYPE_MANIFEST_PATH,
): PrototypeExclusions {
  const observationIds = new Set<string>();
  const imageSha256s = new Set<string>();

  if (!fs.existsSync(manifestPath)) {
    return { present: false, prototypeCount: 0, observationIds, imageSha256s };
  }

  const rawText = fs.readFileSync(manifestPath, 'utf8');
  const parsed = JSON.parse(rawText) as
    | PrototypeRecordLike[]
    | { version?: number; prototypes?: PrototypeRecordLike[] };

  const records: PrototypeRecordLike[] = Array.isArray(parsed)
    ? parsed
    : Array.isArray(parsed?.prototypes)
      ? parsed.prototypes
      : [];

  for (const record of records) {
    for (const key of normalizeObservationIdKeys(record.observationId)) {
      observationIds.add(key);
    }
    if (typeof record.imageSha256 === 'string' && record.imageSha256.trim()) {
      imageSha256s.add(record.imageSha256.trim().toLowerCase());
    }
    if (typeof record.rawImageSha256 === 'string' && record.rawImageSha256.trim()) {
      imageSha256s.add(record.rawImageSha256.trim().toLowerCase());
    }
  }

  return {
    present: true,
    prototypeCount: records.length,
    observationIds,
    imageSha256s,
  };
}

export function isExcludedByPrototype(
  exclusions: PrototypeExclusions,
  observationId: string | undefined,
  ...sha256Values: Array<string | undefined>
): boolean {
  for (const key of normalizeObservationIdKeys(observationId)) {
    if (exclusions.observationIds.has(key)) {
      return true;
    }
  }
  for (const sha of sha256Values) {
    if (sha && exclusions.imageSha256s.has(sha.trim().toLowerCase())) {
      return true;
    }
  }
  return false;
}

export function slugifyAscii(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
}
