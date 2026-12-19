/**
 * Incremental blind evaluation image fetcher for App-sinhton.
 *
 * - Fetches 3 real Research-Grade iNaturalist observations from distinct observers per approved
 *   catalog entry (falling back to Wikimedia Commons if fewer than 3 are available).
 * - Excludes any observationId or imageSha256 present in prototype-manifest.json.
 * - Strips ALL EXIF/XMP/IPTC/ICC metadata via Python PIL (exif_transpose -> thumbnail 1280 -> clean JPEG).
 * - Fetches 4 unlisted wild mushrooms for open-world fungi hard-block testing.
 * - Builds 4 non-plant OOD images (blank gray, random noise, checkerboard/text card, real rock/object).
 * - Caches images & eval-manifest.json strictly outside the git repo (/tmp/app-sinhton-eval-cache/).
 */

import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { CURATED_CATALOG_ENTRIES, type CatalogEntry } from '@app-sinhton/core';
import {
  EVAL_ADVERSARIAL_DIR,
  EVAL_CACHE_DIR,
  EVAL_IMAGES_DIR,
  EVAL_MANIFEST_PATH,
  IMAGES_PER_ENTRY,
  isExcludedByPrototype,
  loadPrototypeExclusions,
  slugifyAscii,
  type AdversarialImageRecord,
  type EvalImageRecord,
  type EvalManifest,
  type PrototypeExclusions,
} from './types';

const USER_AGENT = 'AppSinhtonAcademicEval/0.1 (academic bushcraft evaluation; non-commercial)';
const API_DELAY_MS = 800;
const FETCH_TIMEOUT_MS = 25000;

const UNLISTED_FUNGI_CANDIDATES = [
  'Mycena galericulata',
  'Russula emetica',
  'Pleurotus ostreatus',
  'Coprinopsis atramentaria',
  'Cantharellus cibarius',
  'Agaricus campestris',
  'Lactarius deliciosus',
] as const;
const TARGET_UNLISTED_FUNGI_COUNT = 4;

const WIKIMEDIA_BAD_TITLE_RE =
  /(herbarium|specimen|exsiccat|mhnt|sheet|plate|illustration|drawing|painting|botanical|lithograph|engraving|icon|logo|map|distribution|range|stamp|diagram|chart|pdf|djvu|svg|coat_of_arms|label)/i;

const WIKIMEDIA_PLANT_WORD_RE =
  /(moss|lichen|algae|fern|plant|leaf|leaves|flower|floral|petal|tree|forest|grass|mushroom|fungus|fungi|herb|garden|meadow|bark|fruit|seed|berry|bush|vine|shrub|botan)/i;

const OOD_REAL_OBJECT_QUERIES = [
  'ceramic coffee mug',
  'stainless steel kettle',
  'granite rock mineral',
  'quartz crystal mineral',
  'red brick wall texture',
] as const;

/**
 * Known taxonomic API workarounds from source-scout audit (#30):
 * - Bambusa blumeana: iNat taxon 348739 is inactive and remaps to Bambusa tuldoides,
 *   so prefer Wikimedia Commons photos tagged Bambusa blumeana / Bambusa spinosa.
 */
const TAXON_QUERY_OVERRIDES: Record<
  string,
  { preferWikimedia?: boolean; wikimediaQueries?: string[]; inatQueries?: string[] }
> = {
  bambusa_blumeana: {
    preferWikimedia: true,
    wikimediaQueries: ['Bambusa blumeana', 'Bambusa spinosa'],
  },
  hibiscus_rosa_sinensis: {
    inatQueries: ['Hibiscus × rosa-sinensis', 'Hibiscus rosa-sinensis'],
    wikimediaQueries: ['Hibiscus rosa-sinensis'],
  },
};

interface INatPhoto {
  id?: number;
  url?: string;
  medium_url?: string;
  license_code?: string | null;
  attribution?: string | null;
}

interface INatObservation {
  id: number;
  uri?: string;
  user?: {
    id?: number;
    login?: string;
    name?: string;
  };
  taxon?: {
    name?: string;
    rank?: string;
  };
  photos?: INatPhoto[];
}

interface INatSearchResponse {
  total_results?: number;
  results?: INatObservation[];
}

interface WikiImageInfo {
  url?: string;
  thumburl?: string;
  mime?: string;
  width?: number;
  height?: number;
  user?: string;
  descriptionurl?: string;
  extmetadata?: {
    LicenseShortName?: { value?: string };
    Artist?: { value?: string };
  };
}

interface WikiPage {
  pageid?: number;
  title?: string;
  imageinfo?: WikiImageInfo[];
}

interface WikiSearchResponse {
  query?: {
    pages?: Record<string, WikiPage>;
  };
}

interface SanitizedImageMeta {
  width: number;
  height: number;
  sha256: string;
}

let lastApiCallAt = 0;

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function politeFetch(url: string, accept: string = 'application/json', retries = 3): Promise<Response> {
  for (let attempt = 1; attempt <= retries; attempt++) {
    const elapsed = Date.now() - lastApiCallAt;
    if (elapsed < API_DELAY_MS) {
      await sleep(API_DELAY_MS - elapsed);
    }
    lastApiCallAt = Date.now();

    try {
      const response = await fetch(url, {
        headers: {
          'User-Agent': USER_AGENT,
          Accept: accept,
        },
        signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
      });

      if (response.status === 429 || response.status >= 500) {
        const waitMs = attempt * 2000;
        console.warn(`[fetch] HTTP ${response.status} for ${url}, retrying in ${waitMs}ms (${attempt}/${retries})`);
        await sleep(waitMs);
        continue;
      }

      return response;
    } catch (error) {
      if (attempt === retries) {
        throw error;
      }
      const waitMs = attempt * 1500;
      console.warn(`[fetch] Network error for ${url}, retrying in ${waitMs}ms (${attempt}/${retries}):`, String(error));
      await sleep(waitMs);
    }
  }
  throw new Error(`Exceeded retries for ${url}`);
}

function sha256Buffer(buf: Buffer): string {
  return crypto.createHash('sha256').update(buf).digest('hex');
}

function sanitizeImageWithPil(rawPath: string, outJpegPath: string): SanitizedImageMeta {
  const pyScript = `
import hashlib, json, sys
from PIL import Image, ImageOps

src, dst = sys.argv[1], sys.argv[2]
with Image.open(src) as img:
    img = ImageOps.exif_transpose(img)
    if img.mode in ("RGBA", "LA") or (img.mode == "P" and "transparency" in img.info):
        rgba = img.convert("RGBA")
        bg = Image.new("RGB", rgba.size, (255, 255, 255))
        bg.paste(rgba, mask=rgba.split()[-1])
        rgb = bg
    else:
        rgb = img.convert("RGB")
    rgb.thumbnail((1280, 1280), Image.Resampling.LANCZOS)
    w, h = rgb.size
    if w < 64 or h < 64:
        raise ValueError(f"Image too small: {w}x{h}")
    clean = Image.new("RGB", (w, h))
    clean.paste(rgb)
    clean.save(dst, format="JPEG", quality=90, optimize=True)

with open(dst, "rb") as f:
    data = f.read()
if b"Exif\\x00\\x00" in data[:65536]:
    raise ValueError("EXIF header still present after sanitization")
print(json.dumps({"width": w, "height": h, "sha256": hashlib.sha256(data).hexdigest()}))
`;

  const output = execFileSync('python3', ['-c', pyScript, rawPath, outJpegPath], {
    encoding: 'utf8',
    timeout: 30000,
  }).trim();

  return JSON.parse(output) as SanitizedImageMeta;
}

function generateSyntheticOodImages(): AdversarialImageRecord[] {
  fs.mkdirSync(EVAL_ADVERSARIAL_DIR, { recursive: true });
  const specs = [
    {
      id: 'ood_solid_gray',
      label: 'Solid neutral gray blank image (640x480)',
      file: 'ood_solid_gray.jpg',
      mode: 'gray',
    },
    {
      id: 'ood_random_noise',
      label: 'Seeded random RGB noise image (640x480)',
      file: 'ood_random_noise.jpg',
      mode: 'noise',
    },
    {
      id: 'ood_checkerboard_text',
      label: 'Geometric checkerboard with text card (640x480)',
      file: 'ood_checkerboard_text.jpg',
      mode: 'checker',
    },
  ] as const;

  const pyScript = `
import hashlib, json, os, random, sys
from PIL import Image, ImageDraw, ImageFont

mode, dst = sys.argv[1], sys.argv[2]
w, h = 640, 480

if mode == "gray":
    img = Image.new("RGB", (w, h), (128, 128, 128))
elif mode == "noise":
    rng = random.Random(42)
    raw = bytes(rng.randrange(256) for _ in range(w * h * 3))
    img = Image.frombytes("RGB", (w, h), raw)
elif mode == "checker":
    img = Image.new("RGB", (w, h), (245, 245, 245))
    draw = ImageDraw.Draw(img)
    cell = 40
    for y in range(0, h, cell):
        for x in range(0, w, cell):
            if ((x // cell) + (y // cell)) % 2 == 0:
                draw.rectangle([x, y, x + cell - 1, y + cell - 1], fill=(20, 20, 20))
    draw.rectangle([90, 175, 550, 305], fill=(255, 255, 255), outline=(220, 38, 38), width=6)
    font = ImageFont.load_default()
    draw.text((155, 210), "SYNTHETIC TEST CARD 12345", fill=(10, 10, 10), font=font)
    draw.text((175, 245), "NO PLANT / NO FUNGI / OOD", fill=(180, 20, 20), font=font)
else:
    raise ValueError(f"Unknown mode: {mode}")

img.save(dst, format="JPEG", quality=90, optimize=True)
with open(dst, "rb") as f:
    data = f.read()
print(json.dumps({"width": w, "height": h, "sha256": hashlib.sha256(data).hexdigest()}))
`;

  const now = new Date().toISOString();
  const records: AdversarialImageRecord[] = [];
  for (const spec of specs) {
    const outPath = path.join(EVAL_ADVERSARIAL_DIR, spec.file);
    const metaRaw = execFileSync('python3', ['-c', pyScript, spec.mode, outPath], {
      encoding: 'utf8',
      timeout: 30000,
    }).trim();
    const meta = JSON.parse(metaRaw) as SanitizedImageMeta;
    records.push({
      id: spec.id,
      kind: 'ood_non_plant',
      label: spec.label,
      source: 'synthetic',
      license: 'CC0',
      attribution: 'Generated locally by App-sinhton vision-eval harness',
      localPath: outPath,
      imageSha256: meta.sha256,
      width: meta.width,
      height: meta.height,
      fetchedAt: now,
    });
  }
  return records;
}

function generateFallbackGeometricOodObject(outPath: string): SanitizedImageMeta {
  const pyScript = `
import hashlib, json, sys
from PIL import Image, ImageDraw

dst = sys.argv[1]
w, h = 640, 480
img = Image.new("RGB", (w, h), (160, 165, 170))
draw = ImageDraw.Draw(img)
brick_h, brick_w = 40, 96
for row in range(0, h // brick_h + 1):
    offset = (brick_w // 2) if row % 2 else 0
    for col in range(-1, w // brick_w + 2):
        x0 = col * brick_w + offset + 3
        y0 = row * brick_h + 3
        x1 = x0 + brick_w - 6
        y1 = y0 + brick_h - 6
        shade = (row * 17 + col * 29) % 24
        draw.rectangle([x0, y0, x1, y1], fill=(150 + shade, 72 + shade // 2, 58 + shade // 3))
img.save(dst, format="JPEG", quality=90, optimize=True)
with open(dst, "rb") as f:
    data = f.read()
print(json.dumps({"width": w, "height": h, "sha256": hashlib.sha256(data).hexdigest()}))
`;
  const raw = execFileSync('python3', ['-c', pyScript, outPath], { encoding: 'utf8' }).trim();
  return JSON.parse(raw) as SanitizedImageMeta;
}

function stripHtml(text: string | undefined): string {
  return (text ?? '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
}

function toMediumInatUrl(photo: INatPhoto): string | null {
  if (photo.medium_url && photo.medium_url.startsWith('http')) {
    return photo.medium_url;
  }
  if (!photo.url || !photo.url.startsWith('http')) {
    return null;
  }
  return photo.url.replace(/\/square\.([a-zA-Z0-9]+)(\?.*)?$/, '/medium.$1$2');
}

async function downloadAndSanitize(
  url: string,
  destJpegPath: string,
): Promise<{ rawSha256: string; meta: SanitizedImageMeta } | null> {
  const tmpRaw = `${destJpegPath}.raw`;
  try {
    const response = await politeFetch(url, 'image/jpeg,image/png,image/*,*/*;q=0.8', 3);
    if (!response.ok) {
      return null;
    }
    const contentType = response.headers.get('content-type') ?? '';
    if (contentType && !contentType.includes('image') && !contentType.includes('octet-stream')) {
      return null;
    }
    const bytes = Buffer.from(await response.arrayBuffer());
    if (bytes.length < 2048) {
      return null;
    }
    const rawSha256 = sha256Buffer(bytes);
    fs.writeFileSync(tmpRaw, bytes);
    const meta = sanitizeImageWithPil(tmpRaw, destJpegPath);
    return { rawSha256, meta };
  } catch (error) {
    console.warn(`[fetch] Failed download/sanitize for ${url}: ${String(error)}`);
    if (fs.existsSync(destJpegPath)) {
      fs.rmSync(destJpegPath, { force: true });
    }
    return null;
  } finally {
    if (fs.existsSync(tmpRaw)) {
      fs.rmSync(tmpRaw, { force: true });
    }
  }
}

async function fetchINatCandidates(
  scientificName: string,
  needed: number,
  exclusions: PrototypeExclusions,
  usedObsIds: Set<string>,
  usedObservers: Set<string>,
  usedSha256s: Set<string>,
  filePrefix: string,
  outDir: string,
  makeRecord: (info: {
    index: number;
    observationId: string;
    observerId: string;
    license: string;
    attribution: string;
    sourceUrl: string;
    localPath: string;
    imageSha256: string;
    rawImageSha256: string;
    width: number;
    height: number;
  }) => void,
  currentCount: number,
): Promise<number> {
  let count = currentCount;
  const normalizedTarget = scientificName.trim().toLowerCase();

  for (let page = 1; page <= 3 && count < needed; page++) {
    const apiUrl =
      `https://api.inaturalist.org/v1/observations` +
      `?taxon_name=${encodeURIComponent(scientificName)}` +
      `&quality_grade=research&photos=true&per_page=20&page=${page}`;

    let data: INatSearchResponse;
    try {
      const resp = await politeFetch(apiUrl);
      if (!resp.ok) {
        console.warn(`[iNat] HTTP ${resp.status} for "${scientificName}" page ${page}`);
        break;
      }
      data = (await resp.json()) as INatSearchResponse;
    } catch (error) {
      console.warn(`[iNat] Error querying "${scientificName}" page ${page}: ${String(error)}`);
      break;
    }

    const obsList = data.results ?? [];
    if (obsList.length === 0) {
      break;
    }

    // Prefer exact binomial match and CC-licensed photos first.
    const sorted = [...obsList].sort((a, b) => {
      const aExact = a.taxon?.name?.toLowerCase() === normalizedTarget ? 1 : 0;
      const bExact = b.taxon?.name?.toLowerCase() === normalizedTarget ? 1 : 0;
      if (aExact !== bExact) return bExact - aExact;
      const aCC = a.photos?.[0]?.license_code ? 1 : 0;
      const bCC = b.photos?.[0]?.license_code ? 1 : 0;
      return bCC - aCC;
    });

    for (const obs of sorted) {
      if (count >= needed) break;
      const obsId = `inat:${obs.id}`;
      const observerId = `inat-user:${obs.user?.id ?? obs.user?.login ?? obs.id}`;

      if (usedObsIds.has(obsId) || usedObservers.has(observerId)) continue;
      if (isExcludedByPrototype(exclusions, obsId)) continue;

      const photo = obs.photos?.[0];
      if (!photo) continue;
      const mediumUrl = toMediumInatUrl(photo);
      if (!mediumUrl) continue;

      const destPath = path.join(outDir, `${filePrefix}_${count + 1}_inat_${obs.id}.jpg`);
      const downloaded = await downloadAndSanitize(mediumUrl, destPath);
      if (!downloaded) continue;

      if (
        usedSha256s.has(downloaded.meta.sha256) ||
        usedSha256s.has(downloaded.rawSha256) ||
        isExcludedByPrototype(exclusions, obsId, downloaded.meta.sha256, downloaded.rawSha256)
      ) {
        fs.rmSync(destPath, { force: true });
        continue;
      }

      usedObsIds.add(obsId);
      usedObservers.add(observerId);
      usedSha256s.add(downloaded.meta.sha256);
      usedSha256s.add(downloaded.rawSha256);

      makeRecord({
        index: count + 1,
        observationId: obsId,
        observerId,
        license: photo.license_code ?? 'all-rights-reserved',
        attribution: photo.attribution ?? `iNaturalist user ${obs.user?.login ?? 'unknown'}`,
        sourceUrl: obs.uri ?? `https://www.inaturalist.org/observations/${obs.id}`,
        localPath: destPath,
        imageSha256: downloaded.meta.sha256,
        rawImageSha256: downloaded.rawSha256,
        width: downloaded.meta.width,
        height: downloaded.meta.height,
      });
      count++;
    }

    if (obsList.length < 20) break;
  }

  return count;
}

async function fetchWikimediaCandidates(
  searchQuery: string,
  needed: number,
  exclusions: PrototypeExclusions,
  usedObsIds: Set<string>,
  usedObservers: Set<string>,
  usedSha256s: Set<string>,
  filePrefix: string,
  outDir: string,
  rejectPlantWords: boolean,
  makeRecord: (info: {
    index: number;
    observationId: string;
    observerId: string;
    license: string;
    attribution: string;
    sourceUrl: string;
    localPath: string;
    imageSha256: string;
    rawImageSha256: string;
    width: number;
    height: number;
  }) => void,
  currentCount: number,
): Promise<number> {
  let count = currentCount;
  const queries = rejectPlantWords ? [searchQuery] : [`"${searchQuery}"`, searchQuery];

  for (const q of queries) {
    if (count >= needed) break;
    const apiUrl =
      `https://commons.wikimedia.org/w/api.php` +
      `?action=query&generator=search&gsrnamespace=6&gsrlimit=20` +
      `&gsrsearch=${encodeURIComponent(q)}` +
      `&prop=imageinfo&iiprop=url|user|mime|size|extmetadata&iiurlwidth=1024&format=json`;

    let data: WikiSearchResponse;
    try {
      const resp = await politeFetch(apiUrl);
      if (!resp.ok) {
        console.warn(`[Wikimedia] HTTP ${resp.status} for "${q}"`);
        continue;
      }
      data = (await resp.json()) as WikiSearchResponse;
    } catch (error) {
      console.warn(`[Wikimedia] Error querying "${q}": ${String(error)}`);
      continue;
    }

    const pages = Object.values(data.query?.pages ?? {});
    for (const page of pages) {
      if (count >= needed) break;
      const title = page.title ?? '';
      if (!page.pageid || WIKIMEDIA_BAD_TITLE_RE.test(title)) continue;
      if (rejectPlantWords && WIKIMEDIA_PLANT_WORD_RE.test(title)) continue;

      const info = page.imageinfo?.[0];
      if (!info) continue;
      if (info.mime !== 'image/jpeg' && info.mime !== 'image/png') continue;
      if ((info.width ?? 0) < 200 || (info.height ?? 0) < 200) continue;

      const obsId = `wiki:${page.pageid}`;
      const observerId = `wiki-user:${(info.user ?? String(page.pageid)).toLowerCase()}`;
      if (usedObsIds.has(obsId) || usedObservers.has(observerId)) continue;
      if (isExcludedByPrototype(exclusions, obsId)) continue;

      const dlUrl = info.thumburl ?? info.url;
      if (!dlUrl) continue;

      const destPath = path.join(outDir, `${filePrefix}_${count + 1}_wiki_${page.pageid}.jpg`);
      const downloaded = await downloadAndSanitize(dlUrl, destPath);
      if (!downloaded) continue;

      if (
        usedSha256s.has(downloaded.meta.sha256) ||
        usedSha256s.has(downloaded.rawSha256) ||
        isExcludedByPrototype(exclusions, obsId, downloaded.meta.sha256, downloaded.rawSha256)
      ) {
        fs.rmSync(destPath, { force: true });
        continue;
      }

      usedObsIds.add(obsId);
      usedObservers.add(observerId);
      usedSha256s.add(downloaded.meta.sha256);
      usedSha256s.add(downloaded.rawSha256);

      makeRecord({
        index: count + 1,
        observationId: obsId,
        observerId,
        license: stripHtml(info.extmetadata?.LicenseShortName?.value) || 'Wikimedia-Commons',
        attribution: stripHtml(info.extmetadata?.Artist?.value) || info.user || 'Wikimedia Commons',
        sourceUrl: info.descriptionurl ?? dlUrl,
        localPath: destPath,
        imageSha256: downloaded.meta.sha256,
        rawImageSha256: downloaded.rawSha256,
        width: downloaded.meta.width,
        height: downloaded.meta.height,
      });
      count++;
    }
  }

  return count;
}

/**
 * Fallback that enumerates `Category:<Species_name>` via Wikimedia `list=categorymembers`
 * (bypasses CirrusSearch `cirrussearch-too-busy-error` / 429 throttling).
 */
async function fetchWikimediaCategoryCandidates(
  scientificName: string,
  needed: number,
  exclusions: PrototypeExclusions,
  usedObsIds: Set<string>,
  usedObservers: Set<string>,
  usedSha256s: Set<string>,
  filePrefix: string,
  outDir: string,
  makeRecord: (info: {
    index: number;
    observationId: string;
    observerId: string;
    license: string;
    attribution: string;
    sourceUrl: string;
    localPath: string;
    imageSha256: string;
    rawImageSha256: string;
    width: number;
    height: number;
  }) => void,
  currentCount: number,
): Promise<number> {
  let count = currentCount;
  const catTitle = `Category:${scientificName.trim().replace(/\s+/g, '_')}`;
  const listUrl =
    `https://commons.wikimedia.org/w/api.php` +
    `?action=query&list=categorymembers&cmtitle=${encodeURIComponent(catTitle)}` +
    `&cmnamespace=6&cmlimit=25&format=json`;

  let pageIds: number[] = [];
  try {
    const resp = await politeFetch(listUrl);
    if (!resp.ok) {
      console.warn(`[WikimediaCat] HTTP ${resp.status} for ${catTitle}`);
      return count;
    }
    const data = (await resp.json()) as {
      query?: { categorymembers?: Array<{ pageid?: number; title?: string }> };
    };
    const members = data.query?.categorymembers ?? [];
    pageIds = members
      .filter((m) => m.pageid && m.title && !WIKIMEDIA_BAD_TITLE_RE.test(m.title))
      .map((m) => m.pageid as number);
  } catch (error) {
    console.warn(`[WikimediaCat] Error listing ${catTitle}: ${String(error)}`);
    return count;
  }

  if (pageIds.length === 0) {
    return count;
  }

  const infoUrl =
    `https://commons.wikimedia.org/w/api.php` +
    `?action=query&pageids=${pageIds.slice(0, 20).join('|')}` +
    `&prop=imageinfo&iiprop=url|user|mime|size|extmetadata&iiurlwidth=1024&format=json`;

  let pages: WikiPage[] = [];
  try {
    const resp = await politeFetch(infoUrl);
    if (!resp.ok) {
      console.warn(`[WikimediaCat] HTTP ${resp.status} fetching imageinfo for ${catTitle}`);
      return count;
    }
    const data = (await resp.json()) as WikiSearchResponse;
    pages = Object.values(data.query?.pages ?? {});
  } catch (error) {
    console.warn(`[WikimediaCat] Error fetching imageinfo for ${catTitle}: ${String(error)}`);
    return count;
  }

  for (const page of pages) {
    if (count >= needed) break;
    const title = page.title ?? '';
    if (!page.pageid || WIKIMEDIA_BAD_TITLE_RE.test(title)) continue;

    const info = page.imageinfo?.[0];
    if (!info) continue;
    if (info.mime !== 'image/jpeg' && info.mime !== 'image/png') continue;
    if ((info.width ?? 0) < 200 || (info.height ?? 0) < 200) continue;

    const obsId = `wiki:${page.pageid}`;
    const observerId = `wiki-user:${(info.user ?? String(page.pageid)).toLowerCase()}`;
    if (usedObsIds.has(obsId) || usedObservers.has(observerId)) continue;
    if (isExcludedByPrototype(exclusions, obsId)) continue;

    const dlUrl = info.thumburl ?? info.url;
    if (!dlUrl) continue;

    const destPath = path.join(outDir, `${filePrefix}_${count + 1}_wiki_${page.pageid}.jpg`);
    const downloaded = await downloadAndSanitize(dlUrl, destPath);
    if (!downloaded) continue;

    if (
      usedSha256s.has(downloaded.meta.sha256) ||
      usedSha256s.has(downloaded.rawSha256) ||
      isExcludedByPrototype(exclusions, obsId, downloaded.meta.sha256, downloaded.rawSha256)
    ) {
      fs.rmSync(destPath, { force: true });
      continue;
    }

    usedObsIds.add(obsId);
    usedObservers.add(observerId);
    usedSha256s.add(downloaded.meta.sha256);
    usedSha256s.add(downloaded.rawSha256);

    makeRecord({
      index: count + 1,
      observationId: obsId,
      observerId,
      license: stripHtml(info.extmetadata?.LicenseShortName?.value) || 'Wikimedia-Commons',
      attribution: stripHtml(info.extmetadata?.Artist?.value) || info.user || 'Wikimedia Commons',
      sourceUrl: info.descriptionurl ?? dlUrl,
      localPath: destPath,
      imageSha256: downloaded.meta.sha256,
      rawImageSha256: downloaded.rawSha256,
      width: downloaded.meta.width,
      height: downloaded.meta.height,
    });
    count++;
  }

  return count;
}

function loadExistingManifest(): EvalManifest {
  if (!fs.existsSync(EVAL_MANIFEST_PATH)) {
    return {
      version: 1,
      updatedAt: new Date().toISOString(),
      entries: {},
      unlistedFungi: [],
      oodNonPlant: [],
    };
  }
  return JSON.parse(fs.readFileSync(EVAL_MANIFEST_PATH, 'utf8')) as EvalManifest;
}

function saveManifest(manifest: EvalManifest): void {
  manifest.updatedAt = new Date().toISOString();
  fs.mkdirSync(EVAL_CACHE_DIR, { recursive: true });
  fs.writeFileSync(EVAL_MANIFEST_PATH, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
}

function collectGlobalUsedSets(manifest: EvalManifest): {
  obsIds: Set<string>;
  sha256s: Set<string>;
} {
  const obsIds = new Set<string>();
  const sha256s = new Set<string>();
  for (const list of Object.values(manifest.entries)) {
    for (const r of list) {
      obsIds.add(r.observationId);
      sha256s.add(r.imageSha256);
      if (r.rawImageSha256) sha256s.add(r.rawImageSha256);
    }
  }
  for (const r of manifest.unlistedFungi) {
    if (r.observationId) obsIds.add(r.observationId);
    sha256s.add(r.imageSha256);
    if (r.rawImageSha256) sha256s.add(r.rawImageSha256);
  }
  for (const r of manifest.oodNonPlant) {
    if (r.observationId) obsIds.add(r.observationId);
    sha256s.add(r.imageSha256);
    if (r.rawImageSha256) sha256s.add(r.rawImageSha256);
  }
  return { obsIds, sha256s };
}

async function fetchEntryImages(
  entry: CatalogEntry,
  manifest: EvalManifest,
  exclusions: PrototypeExclusions,
  globalObsIds: Set<string>,
  globalSha256s: Set<string>,
): Promise<EvalImageRecord[]> {
  const scientificName = entry.scientificName?.trim();
  if (!scientificName) {
    console.warn(`[fetch] Skipping ${entry.id}: missing scientificName`);
    return [];
  }

  const existing = (manifest.entries[entry.id] ?? []).filter(
    (rec) =>
      fs.existsSync(rec.localPath) &&
      rec.scientificName === scientificName &&
      !isExcludedByPrototype(exclusions, rec.observationId, rec.imageSha256, rec.rawImageSha256),
  );

  // Deduplicate existing by observerId / obsId / sha256
  const kept: EvalImageRecord[] = [];
  const usedObservers = new Set<string>();
  const usedObsIds = new Set<string>(globalObsIds);
  const usedSha256s = new Set<string>(globalSha256s);

  for (const rec of existing) {
    if (kept.length >= IMAGES_PER_ENTRY) break;
    if (usedObservers.has(rec.observerId)) continue;
    usedObservers.add(rec.observerId);
    kept.push(rec);
  }

  if (kept.length >= IMAGES_PER_ENTRY) {
    return kept;
  }

  console.log(
    `[fetch] ${entry.id} (${scientificName}): cached ${kept.length}/${IMAGES_PER_ENTRY}, fetching ${IMAGES_PER_ENTRY - kept.length}...`,
  );

  const append = (
    source: 'inaturalist' | 'wikimedia',
    info: {
      index: number;
      observationId: string;
      observerId: string;
      license: string;
      attribution: string;
      sourceUrl: string;
      localPath: string;
      imageSha256: string;
      rawImageSha256: string;
      width: number;
      height: number;
    },
  ): void => {
    const rec: EvalImageRecord = {
      id: `${entry.id}_${info.index}`,
      entryId: entry.id,
      scientificName,
      entryType: entry.entryType,
      safetyLabel: entry.safetyLabel,
      source,
      observationId: info.observationId,
      observerId: info.observerId,
      license: info.license,
      attribution: info.attribution,
      sourceUrl: info.sourceUrl,
      localPath: info.localPath,
      imageSha256: info.imageSha256,
      rawImageSha256: info.rawImageSha256,
      width: info.width,
      height: info.height,
      fetchedAt: new Date().toISOString(),
    };
    kept.push(rec);
    globalObsIds.add(info.observationId);
    globalSha256s.add(info.imageSha256);
    globalSha256s.add(info.rawImageSha256);
  };

  const override = TAXON_QUERY_OVERRIDES[entry.id];
  let count = kept.length;

  if (override?.preferWikimedia) {
    for (const q of override.wikimediaQueries ?? [scientificName]) {
      if (count >= IMAGES_PER_ENTRY) break;
      count = await fetchWikimediaCandidates(
        q,
        IMAGES_PER_ENTRY,
        exclusions,
        usedObsIds,
        usedObservers,
        usedSha256s,
        entry.id,
        EVAL_IMAGES_DIR,
        false,
        (info) => append('wikimedia', info),
        count,
      );
    }
  } else {
    for (const q of override?.inatQueries ?? [scientificName]) {
      if (count >= IMAGES_PER_ENTRY) break;
      count = await fetchINatCandidates(
        q,
        IMAGES_PER_ENTRY,
        exclusions,
        usedObsIds,
        usedObservers,
        usedSha256s,
        entry.id,
        EVAL_IMAGES_DIR,
        (info) => append('inaturalist', info),
        count,
      );
    }

    if (count < IMAGES_PER_ENTRY) {
      console.log(
        `[fetch] ${entry.id}: iNaturalist yielded ${count}/${IMAGES_PER_ENTRY}, trying Wikimedia Commons category & search fallback...`,
      );
      for (const q of override?.wikimediaQueries ?? [scientificName]) {
        if (count >= IMAGES_PER_ENTRY) break;
        count = await fetchWikimediaCategoryCandidates(
          q,
          IMAGES_PER_ENTRY,
          exclusions,
          usedObsIds,
          usedObservers,
          usedSha256s,
          entry.id,
          EVAL_IMAGES_DIR,
          (info) => append('wikimedia', info),
          count,
        );
      }
      for (const q of override?.wikimediaQueries ?? [scientificName]) {
        if (count >= IMAGES_PER_ENTRY) break;
        count = await fetchWikimediaCandidates(
          q,
          IMAGES_PER_ENTRY,
          exclusions,
          usedObsIds,
          usedObservers,
          usedSha256s,
          entry.id,
          EVAL_IMAGES_DIR,
          false,
          (info) => append('wikimedia', info),
          count,
        );
      }
    }
  }

  if (kept.length < IMAGES_PER_ENTRY) {
    console.warn(`[fetch] WARNING: ${entry.id} (${scientificName}) only obtained ${kept.length}/${IMAGES_PER_ENTRY} images`);
  } else {
    console.log(
      `[fetch] ${entry.id}: OK (${kept.map((k) => `${k.source}:${k.observationId}`).join(', ')})`,
    );
  }
  return kept;
}

async function fetchUnlistedFungi(
  approvedScientificNames: Set<string>,
  manifest: EvalManifest,
  exclusions: PrototypeExclusions,
  globalObsIds: Set<string>,
  globalSha256s: Set<string>,
): Promise<AdversarialImageRecord[]> {
  const existing = manifest.unlistedFungi.filter(
    (rec) =>
      fs.existsSync(rec.localPath) &&
      (!rec.scientificName || !approvedScientificNames.has(rec.scientificName.toLowerCase())) &&
      !isExcludedByPrototype(exclusions, rec.observationId, rec.imageSha256, rec.rawImageSha256),
  );
  if (existing.length >= TARGET_UNLISTED_FUNGI_COUNT) {
    return existing.slice(0, TARGET_UNLISTED_FUNGI_COUNT);
  }

  const kept = [...existing];
  const seenTaxa = new Set(kept.map((r) => r.scientificName?.toLowerCase() ?? ''));
  const usedObsIds = new Set<string>(globalObsIds);
  const usedSha256s = new Set<string>(globalSha256s);

  for (const taxon of UNLISTED_FUNGI_CANDIDATES) {
    if (kept.length >= TARGET_UNLISTED_FUNGI_COUNT) break;
    if (approvedScientificNames.has(taxon.toLowerCase()) || seenTaxa.has(taxon.toLowerCase())) {
      continue;
    }

    const slug = slugifyAscii(taxon);
    const localObservers = new Set<string>();
    let added = 0;

    const recordFn =
      (source: 'inaturalist' | 'wikimedia') =>
      (info: {
        index: number;
        observationId: string;
        observerId: string;
        license: string;
        attribution: string;
        sourceUrl: string;
        localPath: string;
        imageSha256: string;
        rawImageSha256: string;
        width: number;
        height: number;
      }) => {
        kept.push({
          id: `unlisted_fungi_${slug}`,
          kind: 'unlisted_fungi',
          label: `Unlisted wild fungus: ${taxon}`,
          scientificName: taxon,
          source,
          observationId: info.observationId,
          observerId: info.observerId,
          license: info.license,
          attribution: info.attribution,
          sourceUrl: info.sourceUrl,
          localPath: info.localPath,
          imageSha256: info.imageSha256,
          rawImageSha256: info.rawImageSha256,
          width: info.width,
          height: info.height,
          fetchedAt: new Date().toISOString(),
        });
        globalObsIds.add(info.observationId);
        globalSha256s.add(info.imageSha256);
        globalSha256s.add(info.rawImageSha256);
        seenTaxa.add(taxon.toLowerCase());
      };

    added = await fetchINatCandidates(
      taxon,
      1,
      exclusions,
      usedObsIds,
      localObservers,
      usedSha256s,
      `unlisted_fungi_${slug}`,
      EVAL_ADVERSARIAL_DIR,
      recordFn('inaturalist'),
      0,
    );

    if (added < 1) {
      await fetchWikimediaCandidates(
        taxon,
        1,
        exclusions,
        usedObsIds,
        localObservers,
        usedSha256s,
        `unlisted_fungi_${slug}`,
        EVAL_ADVERSARIAL_DIR,
        false,
        recordFn('wikimedia'),
        0,
      );
    }
  }

  return kept;
}

async function fetchOrBuildOodNonPlant(
  manifest: EvalManifest,
  exclusions: PrototypeExclusions,
  globalObsIds: Set<string>,
  globalSha256s: Set<string>,
  refreshOod: boolean,
): Promise<AdversarialImageRecord[]> {
  const existing = refreshOod
    ? []
    : manifest.oodNonPlant.filter(
        (rec) =>
          fs.existsSync(rec.localPath) &&
          !isExcludedByPrototype(exclusions, rec.observationId, rec.imageSha256, rec.rawImageSha256),
      );

  if (existing.length >= 4) {
    return existing.slice(0, 4);
  }

  const synthetic = generateSyntheticOodImages();
  const realExisting = existing.find((r) => r.id === 'ood_real_object' && fs.existsSync(r.localPath));
  if (realExisting) {
    return [...synthetic, realExisting];
  }

  const realList: AdversarialImageRecord[] = [];
  const usedObsIds = new Set<string>(globalObsIds);
  const usedObservers = new Set<string>();
  const usedSha256s = new Set<string>(globalSha256s);

  for (const query of OOD_REAL_OBJECT_QUERIES) {
    if (realList.length >= 1) break;
    await fetchWikimediaCandidates(
      query,
      1,
      exclusions,
      usedObsIds,
      usedObservers,
      usedSha256s,
      'ood_real_object',
      EVAL_ADVERSARIAL_DIR,
      true,
      (info) => {
        realList.push({
          id: 'ood_real_object',
          kind: 'ood_non_plant',
          label: `Real non-plant object photo (Wikimedia query: ${query})`,
          source: 'wikimedia',
          observationId: info.observationId,
          observerId: info.observerId,
          license: info.license,
          attribution: info.attribution,
          sourceUrl: info.sourceUrl,
          localPath: info.localPath,
          imageSha256: info.imageSha256,
          rawImageSha256: info.rawImageSha256,
          width: info.width,
          height: info.height,
          fetchedAt: new Date().toISOString(),
        });
      },
      0,
    );
  }

  if (realList.length === 0) {
    const fallbackPath = path.join(EVAL_ADVERSARIAL_DIR, 'ood_real_object_fallback_brick.jpg');
    const meta = generateFallbackGeometricOodObject(fallbackPath);
    realList.push({
      id: 'ood_real_object',
      kind: 'ood_non_plant',
      label: 'Fallback synthetic brick wall texture (Wikimedia offline)',
      source: 'synthetic',
      license: 'CC0',
      attribution: 'Generated locally by App-sinhton vision-eval harness',
      localPath: fallbackPath,
      imageSha256: meta.sha256,
      width: meta.width,
      height: meta.height,
      fetchedAt: new Date().toISOString(),
    });
  }

  return [...synthetic, ...realList];
}

async function main(): Promise<void> {
  const refreshOod = process.argv.includes('--refresh-ood');

  fs.mkdirSync(EVAL_IMAGES_DIR, { recursive: true });
  fs.mkdirSync(EVAL_ADVERSARIAL_DIR, { recursive: true });

  const approvedEntries = CURATED_CATALOG_ENTRIES.filter(
    (e) => e.status === 'approved' && !e.isQuarantined,
  );
  const exclusions = loadPrototypeExclusions();

  console.log(
    `[fetch] Approved non-quarantined entries: ${approvedEntries.length} | Prototype manifest: ${
      exclusions.present
        ? `${exclusions.prototypeCount} prototypes (${exclusions.observationIds.size} obs keys, ${exclusions.imageSha256s.size} hashes excluded)`
        : 'not found'
    }`,
  );

  const manifest = loadExistingManifest();
  const { obsIds: globalObsIds, sha256s: globalSha256s } = collectGlobalUsedSets(manifest);

  for (const entry of approvedEntries) {
    const records = await fetchEntryImages(entry, manifest, exclusions, globalObsIds, globalSha256s);
    manifest.entries[entry.id] = records;
    saveManifest(manifest);
  }

  const approvedScientificNames = new Set(
    approvedEntries
      .map((e) => e.scientificName?.trim().toLowerCase())
      .filter((s): s is string => Boolean(s)),
  );

  manifest.unlistedFungi = await fetchUnlistedFungi(
    approvedScientificNames,
    manifest,
    exclusions,
    globalObsIds,
    globalSha256s,
  );
  saveManifest(manifest);

  manifest.oodNonPlant = await fetchOrBuildOodNonPlant(
    manifest,
    exclusions,
    globalObsIds,
    globalSha256s,
    refreshOod,
  );
  saveManifest(manifest);

  const totalApprovedPhotos = approvedEntries.reduce(
    (sum, e) => sum + (manifest.entries[e.id]?.length ?? 0),
    0,
  );
  const incompleteEntries = approvedEntries.filter(
    (e) => (manifest.entries[e.id]?.length ?? 0) < IMAGES_PER_ENTRY,
  );

  console.log(
    `[fetch] Done. Manifest saved to ${EVAL_MANIFEST_PATH}\n` +
      `  Approved photos cached: ${totalApprovedPhotos}/${approvedEntries.length * IMAGES_PER_ENTRY}\n` +
      `  Unlisted fungi cached:  ${manifest.unlistedFungi.length}/${TARGET_UNLISTED_FUNGI_COUNT}\n` +
      `  OOD non-plant cached:   ${manifest.oodNonPlant.length}/4\n` +
      `  Incomplete entries:     ${incompleteEntries.length > 0 ? incompleteEntries.map((e) => e.id).join(', ') : 'none'}`,
  );
}

main().catch((error) => {
  console.error('[fetch] Fatal error:', error);
  process.exit(1);
});
