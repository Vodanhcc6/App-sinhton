/**
 * Supabase Edge Function proxy: POST /functions/v1/scan-identify (SPEC-01).
 *
 * Deno-compatible pure TypeScript handler with zero hardcoded secrets.
 * Routing:
 *   - Plant flow (organHint !== 'whole_material'):
 *       Pl@ntNet v2 -> Plant.id v3 fallback (or optional BIOCLIP_HARNESS_URL)
 *   - Natural material flow (organHint === 'whole_material'):
 *       Gemini Vision strict JSON enum (zero free-text survival/recipe advice)
 *
 * All raw candidates MUST pass `evaluateScanSafetyGates` from @app-sinhton/core.
 */

import {
  assertExifStripped,
  decodeBase64ToBytes,
  evaluateScanSafetyGates,
  ExifNotStrippedError,
  SAFETY_THRESHOLDS,
  type CatalogEntry,
  type RawScanCandidate,
  type ScanOrganHint,
  type ScanProvider,
  type ScanRequest,
  type ScanResponse,
} from '../../../packages/core/src/index.ts';

export const MATERIAL_CATEGORY_SLUGS = [
  'dry_tinder_fiber',
  'dry_wood_kindling',
  'bamboo_culm',
  'plant_resin_sap',
  'hard_sparking_stone',
  'raw_clay_soil',
  'sand_gravel_filter',
  'charcoal_ash',
  'natural_cordage_fiber',
  'suspected_fungi',
  'suspected_plant',
  'unknown_material',
] as const;

export type MaterialCategorySlug = (typeof MATERIAL_CATEGORY_SLUGS)[number];
const MATERIAL_SLUG_SET = new Set<string>(MATERIAL_CATEGORY_SLUGS);

const FUNGI_TAXON_KEYWORDS = [
  'fungi',
  'mushroom',
  'basidiomycota',
  'ascomycota',
  'agaricales',
  'boletales',
  'polyporales',
  'amanita',
  'mycena',
  'russula',
  'pleurotus',
  'coprinopsis',
  'chlorophyllum',
  'ganoderma',
  'schizophyllum',
];

const MAX_BODY_BYTES = 5_242_880; // 5 MB
const MAX_IMAGE_BYTES = 1_572_864; // 1.5 MB
const MODEL_PROMPT_VERSION = 'v1.0';

export interface ScanCacheRecord {
  imageSha256: string;
  provider: ScanProvider;
  resolution: ScanResponse['resolution'];
  matchedEntryId?: string;
  materialCategorySlug?: string;
  confidence: number;
  candidates: RawScanCandidate[];
  detectedFungi?: boolean;
  expiresAt: string;
}

export interface ScanEdgeDeps {
  getEnv: (key: string) => string | undefined;
  fetchImpl: typeof fetch;
  getApprovedEntries: () => Promise<CatalogEntry[]>;
  getCache: (cacheKey: string) => Promise<ScanCacheRecord | null>;
  setCache: (record: ScanCacheRecord) => Promise<void>;
  checkRateLimit: (clientId: string, ipHash: string) => Promise<{ allowed: boolean; retryAfterSeconds?: number }>;
  now?: () => Date;
  randomId?: () => string;
}

export interface ScanErrorBody {
  requestId: string;
  errorCode:
    | 'INVALID_REQUEST'
    | 'EXIF_NOT_STRIPPED'
    | 'PAYLOAD_TOO_LARGE'
    | 'UNAUTHORIZED'
    | 'RATE_LIMITED'
    | 'QUOTA_EXHAUSTED'
    | 'PROVIDER_UNAVAILABLE'
    | 'INTERNAL_ERROR';
  messageVi: string;
  retryAfterSeconds?: number;
}

function normalizeScientificName(name: string): string {
  const parts = name.trim().toLowerCase().split(/\s+/);
  return parts.length >= 2 ? `${parts[0]} ${parts[1]}` : (parts[0] ?? '');
}

function isFungiTaxonName(name: string): boolean {
  const lower = name.toLowerCase();
  return FUNGI_TAXON_KEYWORDS.some((kw) => lower.includes(kw));
}

function mapPlantNetOrgan(hint?: ScanOrganHint): string {
  if (hint === 'leaf' || hint === 'flower' || hint === 'fruit' || hint === 'bark') {
    return hint;
  }
  return 'auto';
}

function hasValidMagicBytes(bytes: Uint8Array, mimeType: ScanRequest['mimeType']): boolean {
  if (mimeType === 'image/jpeg') {
    return bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  }
  return (
    bytes.length >= 4 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47
  );
}

async function sha256Hex(input: Uint8Array | string): Promise<string> {
  const data = typeof input === 'string' ? new TextEncoder().encode(input) : input;
  const buf = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function jsonResponse(body: unknown, status: number, extraHeaders?: Record<string, string>): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': 'authorization, content-type, x-client-install-id',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      ...extraHeaders,
    },
  });
}

function buildError(
  requestId: string,
  status: number,
  errorCode: ScanErrorBody['errorCode'],
  messageVi: string,
  retryAfterSeconds?: number,
): Response {
  const body: ScanErrorBody = {
    requestId,
    errorCode,
    messageVi,
    ...(retryAfterSeconds !== undefined ? { retryAfterSeconds } : {}),
  };
  return jsonResponse(
    body,
    status,
    retryAfterSeconds !== undefined ? { 'Retry-After': String(retryAfterSeconds) } : undefined,
  );
}

async function callPlantNet(
  deps: ScanEdgeDeps,
  apiKey: string,
  bytes: Uint8Array,
  mimeType: ScanRequest['mimeType'],
  organHint?: ScanOrganHint,
): Promise<{ candidates: Array<{ scientificName: string; confidence: number }>; detectedFungi: boolean }> {
  const project = deps.getEnv('PLANTNET_PROJECT') ?? 'all';
  const url = `https://my-api.plantnet.org/v2/identify/${encodeURIComponent(project)}?api-key=${encodeURIComponent(apiKey)}&lang=vi&nb-results=5`;

  const form = new FormData();
  form.append('images', new Blob([bytes], { type: mimeType }), 'scan.jpg');
  form.append('organs', mapPlantNetOrgan(organHint));

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 7_000);
  try {
    const res = await deps.fetchImpl(url, { method: 'POST', body: form, signal: controller.signal });
    if (!res.ok) throw new Error(`PLANTNET_HTTP_${res.status}`);
    const data = (await res.json()) as {
      results?: Array<{ score?: number; species?: { scientificNameWithoutAuthor?: string } }>;
    };
    const results = data.results ?? [];
    const candidates = results
      .filter((r) => typeof r.species?.scientificNameWithoutAuthor === 'string')
      .map((r) => ({
        scientificName: r.species!.scientificNameWithoutAuthor!,
        confidence: typeof r.score === 'number' ? r.score : 0,
      }));
    const detectedFungi = candidates.some(
      (c, idx) => isFungiTaxonName(c.scientificName) && (idx === 0 || c.confidence >= 0.25),
    );
    return { candidates, detectedFungi };
  } finally {
    clearTimeout(timer);
  }
}

async function callPlantId(
  deps: ScanEdgeDeps,
  apiKey: string,
  imageBase64: string,
): Promise<{ candidates: Array<{ scientificName: string; confidence: number }>; detectedFungi: boolean }> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8_000);
  try {
    const res = await deps.fetchImpl('https://api.plant.id/v3/identification', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Api-Key': apiKey },
      body: JSON.stringify({ images: [imageBase64], similar_images: false }),
      signal: controller.signal,
    });
    if (!res.ok) throw new Error(`PLANT_ID_HTTP_${res.status}`);
    const data = (await res.json()) as {
      result?: {
        classification?: {
          suggestions?: Array<{
            name?: string;
            probability?: number;
            details?: { taxonomy?: { kingdom?: string; phylum?: string; class?: string; order?: string } };
          }>;
        };
      };
    };
    const suggestions = data.result?.classification?.suggestions ?? [];
    let detectedFungi = false;
    const candidates = suggestions.slice(0, 5).map((s, idx) => {
      const name = s.name ?? '';
      const confidence = typeof s.probability === 'number' ? s.probability : 0;
      const tax = s.details?.taxonomy;
      const taxJoined = [name, tax?.kingdom, tax?.phylum, tax?.class, tax?.order]
        .filter(Boolean)
        .join(' ');
      if (isFungiTaxonName(taxJoined) && (idx === 0 || confidence >= 0.25)) {
        detectedFungi = true;
      }
      return { scientificName: name, confidence };
    });
    return { candidates, detectedFungi };
  } finally {
    clearTimeout(timer);
  }
}

async function callGeminiMaterialEnum(
  deps: ScanEdgeDeps,
  apiKey: string,
  imageBase64: string,
  mimeType: ScanRequest['mimeType'],
): Promise<{ materialCategorySlug: MaterialCategorySlug; confidence: number; detectedFungi: boolean }> {
  const model = deps.getEnv('GEMINI_VISION_MODEL') ?? 'gemini-2.0-flash';
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const payload = {
    systemInstruction: {
      parts: [
        {
          text: 'Classify the image strictly into the closed JSON enum schema. Never generate recipes, edibility advice, toxicity labels, or free-text explanations. If anything resembles wild fungi/mushrooms, choose materialCategorySlug="suspected_fungi" and detectedDomain="fungi". If fresh plant leaf/flower/fruit, choose "suspected_plant" and "plant". If unclear or artificial, choose "unknown_material" with confidence < 0.45.',
        },
      ],
    },
    contents: [
      {
        parts: [
          { inlineData: { mimeType, data: imageBase64 } },
          { text: 'Return only the schema JSON.' },
        ],
      },
    ],
    generationConfig: {
      temperature: 0,
      maxOutputTokens: 128,
      responseMimeType: 'application/json',
      responseSchema: {
        type: 'OBJECT',
        required: ['materialCategorySlug', 'confidence', 'detectedDomain'],
        properties: {
          materialCategorySlug: { type: 'STRING', enum: [...MATERIAL_CATEGORY_SLUGS] },
          confidence: { type: 'NUMBER' },
          detectedDomain: { type: 'STRING', enum: ['natural_material', 'fungi', 'plant', 'unknown'] },
        },
      },
    },
  };

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10_000);
  try {
    const res = await deps.fetchImpl(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    if (!res.ok) throw new Error(`GEMINI_HTTP_${res.status}`);
    const data = (await res.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
    let parsed: Record<string, unknown>;
    try {
      parsed = JSON.parse(rawText) as Record<string, unknown>;
    } catch {
      return { materialCategorySlug: 'unknown_material', confidence: 0, detectedFungi: false };
    }

    // Strict closed-schema enforcement (Rule 1: reject any unexpected free-text keys)
    const allowedKeys = new Set(['materialCategorySlug', 'confidence', 'detectedDomain']);
    const keys = Object.keys(parsed);
    if (keys.some((k) => !allowedKeys.has(k))) {
      return { materialCategorySlug: 'unknown_material', confidence: 0, detectedFungi: false };
    }

    const slug = parsed.materialCategorySlug;
    const confidence = parsed.confidence;
    const domain = parsed.detectedDomain;
    if (
      typeof slug !== 'string' ||
      !MATERIAL_SLUG_SET.has(slug) ||
      typeof confidence !== 'number' ||
      !Number.isFinite(confidence) ||
      confidence < 0 ||
      confidence > 1 ||
      (domain !== 'natural_material' && domain !== 'fungi' && domain !== 'plant' && domain !== 'unknown')
    ) {
      return { materialCategorySlug: 'unknown_material', confidence: 0, detectedFungi: false };
    }

    const detectedFungi = slug === 'suspected_fungi' || domain === 'fungi';
    return {
      materialCategorySlug: detectedFungi ? 'suspected_fungi' : (slug as MaterialCategorySlug),
      confidence,
      detectedFungi,
    };
  } finally {
    clearTimeout(timer);
  }
}

async function callOptionalBioClipHarness(
  deps: ScanEdgeDeps,
  harnessUrl: string,
  imageBase64: string,
  organHint?: ScanOrganHint,
): Promise<{
  candidates: RawScanCandidate[];
  detectedFungi: boolean;
  materialCategorySlug?: string;
  materialConfidence?: number;
}> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15_000);
  try {
    const res = await deps.fetchImpl(`${harnessUrl.replace(/\/+$/, '')}/classify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ imageBase64, organHint }),
      signal: controller.signal,
    });
    if (!res.ok) throw new Error(`BIOCLIP_HARNESS_HTTP_${res.status}`);
    const data = (await res.json()) as {
      ok?: boolean;
      detectedFungi?: boolean;
      materialCategorySlug?: string;
      materialConfidence?: number;
      candidates?: Array<{ entryId?: string; confidence?: number }>;
    };
    if (!data.ok) throw new Error('BIOCLIP_HARNESS_ERROR');
    return {
      candidates: (data.candidates ?? []).map((c) => ({
        entryId: c.entryId,
        confidence: typeof c.confidence === 'number' ? c.confidence : 0,
        provider: 'local_model_harness',
      })),
      detectedFungi: data.detectedFungi === true,
      materialCategorySlug: data.materialCategorySlug,
      materialConfidence: data.materialConfidence,
    };
  } finally {
    clearTimeout(timer);
  }
}

function mapSciCandidatesToEntries(
  raw: Array<{ scientificName: string; confidence: number }>,
  bySciName: Map<string, CatalogEntry>,
  provider: ScanProvider,
): RawScanCandidate[] {
  return raw
    .map((c): RawScanCandidate | null => {
      const entry = bySciName.get(normalizeScientificName(c.scientificName));
      if (!entry) return null;
      return {
        entryId: entry.id,
        confidence: c.confidence,
        provider,
        entryType: entry.entryType,
        safetyLabel: entry.safetyLabel,
        isProtected: entry.isProtected,
        edibleWhitelist: entry.edibleWhitelist,
      };
    })
    .filter((x): x is RawScanCandidate => x !== null);
}

export async function handleScanIdentifyRequest(req: Request, deps: ScanEdgeDeps): Promise<Response> {
  const requestId = deps.randomId ? deps.randomId() : crypto.randomUUID();
  const now = deps.now ? deps.now() : new Date();

  if (req.method === 'OPTIONS') {
    return jsonResponse({}, 204);
  }
  if (req.method !== 'POST') {
    return buildError(requestId, 405, 'INVALID_REQUEST', 'Phương thức HTTP không được hỗ trợ.');
  }

  const contentLen = Number(req.headers.get('content-length') ?? '0');
  if (contentLen > MAX_BODY_BYTES) {
    return buildError(requestId, 413, 'PAYLOAD_TOO_LARGE', 'Dữ liệu ảnh vượt quá giới hạn 5 MB.');
  }

  const authHeader = req.headers.get('authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return buildError(requestId, 401, 'UNAUTHORIZED', 'Thiếu xác thực khi gọi dịch vụ nhận diện.');
  }

  const clientId = req.headers.get('x-client-install-id') ?? 'anon';
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown';
  const daySalt = now.toISOString().slice(0, 10);
  const ipHash = await sha256Hex(`${ip}|${daySalt}`);

  let body: ScanRequest;
  try {
    body = (await req.json()) as ScanRequest;
  } catch {
    return buildError(requestId, 400, 'INVALID_REQUEST', 'Nội dung JSON không hợp lệ.');
  }

  if (!body.imageBase64 || (body.mimeType !== 'image/jpeg' && body.mimeType !== 'image/png')) {
    return buildError(requestId, 400, 'INVALID_REQUEST', 'Thiếu ảnh hoặc định dạng không hỗ trợ.');
  }

  try {
    assertExifStripped(body);
  } catch (err) {
    if (err instanceof ExifNotStrippedError) {
      return buildError(requestId, 400, 'EXIF_NOT_STRIPPED', err.message);
    }
    return buildError(requestId, 400, 'INVALID_REQUEST', 'Lỗi kiểm tra EXIF.');
  }

  let bytes: Uint8Array;
  try {
    bytes = decodeBase64ToBytes(body.imageBase64);
  } catch {
    return buildError(requestId, 400, 'INVALID_REQUEST', 'Dữ liệu base64 không hợp lệ.');
  }

  if (bytes.byteLength === 0 || bytes.byteLength > MAX_IMAGE_BYTES) {
    return buildError(requestId, 413, 'PAYLOAD_TOO_LARGE', 'Dung lượng ảnh vượt quá giới hạn 1.5 MB.');
  }
  if (!hasValidMagicBytes(bytes, body.mimeType)) {
    return buildError(requestId, 400, 'INVALID_REQUEST', 'Tệp ảnh không khớp định dạng khai báo.');
  }

  const routingMode = body.organHint === 'whole_material' ? 'material' : 'plant';
  const imgHash = await sha256Hex(bytes);
  const cacheKey = await sha256Hex(
    `v1|${routingMode}|${MODEL_PROMPT_VERSION}|${body.organHint ?? 'auto'}:${imgHash}`,
  );

  // Load approved catalog entries (always re-evaluated even on cache hit!)
  const approvedEntries = await deps.getApprovedEntries();
  const entriesById = new Map(approvedEntries.map((e) => [e.id, e]));
  const entriesBySci = new Map<string, CatalogEntry>();
  for (const e of approvedEntries) {
    if (e.scientificName) {
      entriesBySci.set(normalizeScientificName(e.scientificName), e);
    }
  }

  // 1. Check scan_cache first (does NOT consume upstream rate limit)
  const cached = await deps.getCache(cacheKey);
  if (cached && new Date(cached.expiresAt).getTime() > now.getTime()) {
    const safeResp = evaluateScanSafetyGates({
      requestId,
      imageSha256: cacheKey,
      provider: cached.provider,
      candidates: cached.candidates,
      catalogEntriesById: entriesById,
      detectedFungi: cached.detectedFungi,
      materialCategorySlug: cached.materialCategorySlug,
      materialConfidence: cached.materialCategorySlug ? cached.confidence : undefined,
      cacheHit: true,
      analyzedAt: now.toISOString(),
    });
    return jsonResponse(safeResp, 200);
  }

  // 2. Enforce persistent rate limit before upstream provider call
  const limit = await deps.checkRateLimit(clientId, ipHash);
  if (!limit.allowed) {
    return buildError(
      requestId,
      429,
      'RATE_LIMITED',
      'Bạn đã hết lượt quét tạm thời. Vui lòng thử lại sau hoặc duyệt danh mục thủ công.',
      limit.retryAfterSeconds ?? 900,
    );
  }

  let provider: ScanProvider = 'local_model_harness';
  let candidates: RawScanCandidate[] = [];
  let detectedFungi = false;
  let materialCategorySlug: string | undefined;
  let materialConfidence: number | undefined;

  const harnessUrl = deps.getEnv('BIOCLIP_HARNESS_URL');
  const plantNetKey = deps.getEnv('PLANTNET_API_KEY');
  const plantIdKey = deps.getEnv('PLANT_ID_API_KEY');
  const geminiKey = deps.getEnv('GEMINI_API_KEY');
  const enableLowConfFallback = deps.getEnv('ENABLE_LOW_CONF_FALLBACK') === 'true';

  try {
    if (routingMode === 'material') {
      if (geminiKey) {
        provider = 'gemini_vision';
        const gem = await callGeminiMaterialEnum(deps, geminiKey, body.imageBase64, body.mimeType);
        materialCategorySlug = gem.materialCategorySlug;
        materialConfidence = gem.confidence;
        detectedFungi = gem.detectedFungi;
      } else if (harnessUrl) {
        provider = 'local_model_harness';
        const local = await callOptionalBioClipHarness(deps, harnessUrl, body.imageBase64, 'whole_material');
        materialCategorySlug = local.materialCategorySlug;
        materialConfidence = local.materialConfidence;
        detectedFungi = local.detectedFungi;
      } else {
        return buildError(requestId, 503, 'PROVIDER_UNAVAILABLE', 'Dịch vụ phân loại vật liệu chưa được cấu hình.');
      }
    } else {
      let resolved = false;
      if (plantNetKey) {
        try {
          provider = 'plantnet';
          const pn = await callPlantNet(deps, plantNetKey, bytes, body.mimeType, body.organHint);
          detectedFungi = pn.detectedFungi;
          candidates = mapSciCandidatesToEntries(pn.candidates, entriesBySci, 'plantnet');
          const topScore = pn.candidates[0]?.confidence ?? 0;
          if (!detectedFungi && enableLowConfFallback && plantIdKey && topScore < SAFETY_THRESHOLDS.UNIDENTIFIED_MAX) {
            resolved = false;
          } else {
            resolved = true;
          }
        } catch {
          resolved = false;
        }
      }

      if (!resolved && plantIdKey) {
        try {
          provider = 'plant_id';
          const pid = await callPlantId(deps, plantIdKey, body.imageBase64);
          detectedFungi = pid.detectedFungi;
          candidates = mapSciCandidatesToEntries(pid.candidates, entriesBySci, 'plant_id');
          resolved = true;
        } catch {
          resolved = false;
        }
      }

      if (!resolved && harnessUrl) {
        provider = 'local_model_harness';
        const local = await callOptionalBioClipHarness(deps, harnessUrl, body.imageBase64, body.organHint);
        detectedFungi = local.detectedFungi;
        candidates = local.candidates;
        resolved = true;
      }

      if (!resolved) {
        return buildError(
          requestId,
          503,
          'PROVIDER_UNAVAILABLE',
          'Dịch vụ nhận diện tạm gián đoạn. Vui lòng thử lại sau.',
        );
      }
    }
  } catch {
    return buildError(
      requestId,
      502,
      'PROVIDER_UNAVAILABLE',
      'Dịch vụ nhận diện tạm gián đoạn. Vui lòng thử lại sau.',
    );
  }

  const safeResponse = evaluateScanSafetyGates({
    requestId,
    imageSha256: cacheKey,
    provider,
    candidates,
    catalogEntriesById: entriesById,
    detectedFungi,
    materialCategorySlug,
    materialConfidence,
    cacheHit: false,
    analyzedAt: now.toISOString(),
  });

  // Cache raw recognition signal with TTL per SPEC-01 §3.3 (no raw image bytes stored)
  const ttlSeconds =
    routingMode === 'material'
      ? 1_209_600
      : safeResponse.confidence >= SAFETY_THRESHOLDS.UNIDENTIFIED_MAX
        ? 2_592_000
        : 86_400;

  await deps.setCache({
    imageSha256: cacheKey,
    provider,
    resolution: safeResponse.resolution,
    matchedEntryId: safeResponse.matchedEntryId,
    materialCategorySlug: safeResponse.materialCategorySlug,
    confidence: safeResponse.confidence,
    candidates,
    detectedFungi,
    expiresAt: new Date(now.getTime() + ttlSeconds * 1000).toISOString(),
  });

  return jsonResponse(safeResponse, 200);
}
