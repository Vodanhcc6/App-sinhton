/**
 * Supabase Edge Function proxy: POST /functions/v1/scan-identify (SPEC-01 + Multi-Domain).
 *
 * Deno-compatible pure TypeScript handler with zero hardcoded secrets.
 * Routing:
 *   - Plant / Fungi flow (default or plant organHint):
 *       Pl@ntNet v2 -> Plant.id v3 -> optional Mushroom.id v1 fungi double-check -> BIOCLIP_HARNESS_URL
 *   - Natural material flow (organHint === 'whole_material'):
 *       Gemini Vision closed enum -> HuggingFace Inference Router -> BIOCLIP_HARNESS_URL (OpenCLIP)
 *   - Outdoor gear / tool flow (organHint === 'gear_tool'):
 *       Gemini Vision closed gear enum -> HuggingFace Inference Router -> BIOCLIP_HARNESS_URL (OpenCLIP)
 *
 * All raw candidates MUST pass `evaluateScanSafetyGates` from @app-sinhton/core.
 */

import {
  assertExifStripped,
  CANONICAL_GEAR_IDS,
  decodeBase64ToBytes,
  evaluateScanSafetyGates,
  ExifNotStrippedError,
  SAFETY_THRESHOLDS,
  type CanonicalGearId,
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
const GEAR_ID_SET = new Set<string>(CANONICAL_GEAR_IDS);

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
const MODEL_PROMPT_VERSION = 'v2.0';

export interface ScanCacheRecord {
  imageSha256: string;
  provider: ScanProvider;
  resolution: ScanResponse['resolution'];
  matchedEntryId?: string;
  matchedGearId?: CanonicalGearId;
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
  checkRateLimit: (
    clientId: string,
    ipHash: string,
  ) => Promise<{ allowed: boolean; retryAfterSeconds?: number }>;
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

function jsonResponse(
  body: unknown,
  status: number,
  extraHeaders?: Record<string, string>,
): Response {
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
): Promise<{
  candidates: Array<{ scientificName: string; confidence: number }>;
  detectedFungi: boolean;
}> {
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
): Promise<{
  candidates: Array<{ scientificName: string; confidence: number }>;
  detectedFungi: boolean;
}> {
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
            details?: {
              taxonomy?: { kingdom?: string; phylum?: string; class?: string; order?: string };
            };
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

/**
 * Kindwise Mushroom.id v1 safety sentinel (Rule 3): used strictly to detect/block
 * wild fungi via `result.is_mushroom` — NEVER reads/exposes `details.edibility`
 * or `description_gpt` and NEVER unlocks `food_spice`.
 */
async function callMushroomIdSafetyCheck(
  deps: ScanEdgeDeps,
  apiKey: string,
  imageBase64: string,
): Promise<{ detectedFungi: boolean; topProbability: number }> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 7_000);
  try {
    const res = await deps.fetchImpl('https://mushroom.kindwise.com/api/v1/identification', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Api-Key': apiKey },
      body: JSON.stringify({ images: [imageBase64], similar_images: false }),
      signal: controller.signal,
    });
    if (!res.ok) throw new Error(`MUSHROOM_ID_HTTP_${res.status}`);
    const data = (await res.json()) as {
      result?: {
        is_mushroom?: { binary?: boolean; probability?: number };
      };
    };
    const isMushroom = data.result?.is_mushroom;
    const prob = typeof isMushroom?.probability === 'number' ? isMushroom.probability : 0;
    return {
      detectedFungi: isMushroom?.binary === true || prob >= 0.65,
      topProbability: prob,
    };
  } finally {
    clearTimeout(timer);
  }
}

async function callGeminiMaterialEnum(
  deps: ScanEdgeDeps,
  apiKey: string,
  imageBase64: string,
  mimeType: ScanRequest['mimeType'],
): Promise<{
  materialCategorySlug: MaterialCategorySlug;
  confidence: number;
  detectedFungi: boolean;
}> {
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

    const allowedKeys = new Set(['materialCategorySlug', 'confidence', 'detectedDomain']);
    if (Object.keys(parsed).some((k) => !allowedKeys.has(k))) {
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

async function callGeminiGearEnum(
  deps: ScanEdgeDeps,
  apiKey: string,
  imageBase64: string,
  mimeType: ScanRequest['mimeType'],
): Promise<{
  matchedGearId?: CanonicalGearId;
  confidence: number;
  detectedFungi: boolean;
}> {
  const model = deps.getEnv('GEMINI_VISION_MODEL') ?? 'gemini-2.0-flash';
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const gearEnum = [...CANONICAL_GEAR_IDS, 'unknown_gear'] as const;
  const payload = {
    systemInstruction: {
      parts: [
        {
          text: 'Identify the outdoor camping/bushcraft gear item strictly into the closed JSON enum schema. Never generate survival advice, recipes, or free-text explanations. If wild fungi/mushrooms appear, set detectedFungi=true and gearId="unknown_gear". If unclear or not listed, set gearId="unknown_gear" with confidence < 0.45.',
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
        required: ['gearId', 'confidence', 'detectedFungi'],
        properties: {
          gearId: { type: 'STRING', enum: [...gearEnum] },
          confidence: { type: 'NUMBER' },
          detectedFungi: { type: 'BOOLEAN' },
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
      return { confidence: 0, detectedFungi: false };
    }

    const allowedKeys = new Set(['gearId', 'confidence', 'detectedFungi']);
    if (Object.keys(parsed).some((k) => !allowedKeys.has(k))) {
      return { confidence: 0, detectedFungi: false };
    }

    const gearId = parsed.gearId;
    const confidence = parsed.confidence;
    const detectedFungi = parsed.detectedFungi === true;
    if (
      typeof gearId !== 'string' ||
      typeof confidence !== 'number' ||
      !Number.isFinite(confidence) ||
      confidence < 0 ||
      confidence > 1
    ) {
      return { confidence: 0, detectedFungi };
    }

    return {
      matchedGearId:
        !detectedFungi && GEAR_ID_SET.has(gearId) ? (gearId as CanonicalGearId) : undefined,
      confidence,
      detectedFungi,
    };
  } finally {
    clearTimeout(timer);
  }
}

async function callHuggingFaceVlmEnum<T extends string>(
  deps: ScanEdgeDeps,
  token: string,
  imageBase64: string,
  mimeType: ScanRequest['mimeType'],
  fieldName: 'materialCategorySlug' | 'gearId',
  allowedValues: readonly T[],
): Promise<{ value?: T; confidence: number; detectedFungi: boolean }> {
  const model = deps.getEnv('HF_VISION_MODEL') ?? 'Qwen/Qwen3-VL-8B-Instruct';
  const url = 'https://router.huggingface.co/v1/chat/completions';
  const enumList = allowedValues.join(', ');
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12_000);
  try {
    const res = await deps.fetchImpl(url, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model,
        temperature: 0,
        max_tokens: 128,
        response_format: { type: 'json_object' },
        messages: [
          {
            role: 'system',
            content: `Return ONLY valid JSON with exact keys {"${fieldName}": one of [${enumList}], "confidence": number 0..1, "detectedFungi": boolean}. Never include explanations, recipes, or edibility advice.`,
          },
          {
            role: 'user',
            content: [
              { type: 'text', text: 'Classify strictly into the allowed JSON enum.' },
              {
                type: 'image_url',
                image_url: { url: `data:${mimeType};base64,${imageBase64}` },
              },
            ],
          },
        ],
      }),
      signal: controller.signal,
    });
    if (!res.ok) throw new Error(`HF_ROUTER_HTTP_${res.status}`);
    const data = (await res.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const rawText = data.choices?.[0]?.message?.content ?? '';
    let parsed: Record<string, unknown>;
    try {
      parsed = JSON.parse(rawText) as Record<string, unknown>;
    } catch {
      return { confidence: 0, detectedFungi: false };
    }
    const allowedKeys = new Set([fieldName, 'confidence', 'detectedFungi']);
    if (Object.keys(parsed).some((k) => !allowedKeys.has(k))) {
      return { confidence: 0, detectedFungi: false };
    }
    const val = parsed[fieldName];
    const conf = parsed.confidence;
    const detectedFungi = parsed.detectedFungi === true || val === 'suspected_fungi';
    if (
      typeof val !== 'string' ||
      !allowedValues.includes(val as T) ||
      typeof conf !== 'number' ||
      !Number.isFinite(conf) ||
      conf < 0 ||
      conf > 1
    ) {
      return { confidence: 0, detectedFungi };
    }
    return { value: val as T, confidence: conf, detectedFungi };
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
  provider: ScanProvider;
  candidates: RawScanCandidate[];
  detectedFungi: boolean;
  matchedGearId?: CanonicalGearId;
  gearConfidence?: number;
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
      provider?: ScanProvider;
      detectedFungi?: boolean;
      matchedGearId?: CanonicalGearId | null;
      gearConfidence?: number;
      materialCategorySlug?: string;
      materialConfidence?: number;
      candidates?: Array<{
        entryId?: string;
        matchedGearId?: CanonicalGearId;
        materialCategorySlug?: string;
        confidence?: number;
        provider?: ScanProvider;
      }>;
    };
    if (!data.ok) throw new Error('BIOCLIP_HARNESS_ERROR');
    const provider: ScanProvider =
      data.provider ??
      (organHint === 'gear_tool' || organHint === 'whole_material'
        ? 'openclip_vision'
        : 'local_model_harness');
    return {
      provider,
      candidates: (data.candidates ?? []).map((c) => ({
        entryId: c.entryId,
        matchedGearId: c.matchedGearId,
        materialCategorySlug: c.materialCategorySlug,
        confidence: typeof c.confidence === 'number' ? c.confidence : 0,
        provider: c.provider ?? provider,
      })),
      detectedFungi: data.detectedFungi === true,
      matchedGearId: data.matchedGearId ?? undefined,
      gearConfidence: data.gearConfidence,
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

export async function handleScanIdentifyRequest(
  req: Request,
  deps: ScanEdgeDeps,
): Promise<Response> {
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
    return buildError(
      requestId,
      413,
      'PAYLOAD_TOO_LARGE',
      'Dung lượng ảnh vượt quá giới hạn 1.5 MB.',
    );
  }
  if (!hasValidMagicBytes(bytes, body.mimeType)) {
    return buildError(
      requestId,
      400,
      'INVALID_REQUEST',
      'Tệp ảnh không khớp định dạng khai báo.',
    );
  }

  const routingMode =
    body.organHint === 'gear_tool'
      ? 'gear'
      : body.organHint === 'whole_material'
        ? 'material'
        : 'plant';
  const imgHash = await sha256Hex(bytes);
  const cacheKey = await sha256Hex(
    `v2|${routingMode}|${MODEL_PROMPT_VERSION}|${body.organHint ?? 'auto'}:${imgHash}`,
  );

  // Always load approved catalog entries and re-evaluate safety gates even on cache hit
  const approvedEntries = await deps.getApprovedEntries();
  const entriesById = new Map(approvedEntries.map((e) => [e.id, e]));
  const entriesBySci = new Map<string, CatalogEntry>();
  for (const e of approvedEntries) {
    if (e.scientificName) {
      entriesBySci.set(normalizeScientificName(e.scientificName), e);
    }
  }

  const cached = await deps.getCache(cacheKey);
  if (cached && new Date(cached.expiresAt).getTime() > now.getTime()) {
    const safeResp = evaluateScanSafetyGates({
      requestId,
      imageSha256: cacheKey,
      provider: cached.provider,
      organHint: body.organHint,
      candidates: cached.candidates,
      catalogEntriesById: entriesById,
      detectedFungi: cached.detectedFungi,
      matchedGearId: cached.matchedGearId,
      gearConfidence: cached.matchedGearId ? cached.confidence : undefined,
      materialCategorySlug: cached.materialCategorySlug,
      materialConfidence: cached.materialCategorySlug ? cached.confidence : undefined,
      cacheHit: true,
      analyzedAt: now.toISOString(),
    });
    return jsonResponse(safeResp, 200);
  }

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
  let matchedGearId: CanonicalGearId | undefined;
  let gearConfidence: number | undefined;
  let materialCategorySlug: string | undefined;
  let materialConfidence: number | undefined;

  const harnessUrl = deps.getEnv('BIOCLIP_HARNESS_URL');
  const plantNetKey = deps.getEnv('PLANTNET_API_KEY');
  const plantIdKey = deps.getEnv('PLANT_ID_API_KEY');
  const mushroomIdKey = deps.getEnv('MUSHROOM_ID_API_KEY');
  const geminiKey = deps.getEnv('GEMINI_API_KEY');
  const hfToken = deps.getEnv('HF_API_TOKEN');
  const enableLowConfFallback = deps.getEnv('ENABLE_LOW_CONF_FALLBACK') === 'true';

  try {
    if (routingMode === 'gear') {
      if (geminiKey) {
        provider = 'gemini_vision';
        const gem = await callGeminiGearEnum(deps, geminiKey, body.imageBase64, body.mimeType);
        matchedGearId = gem.matchedGearId;
        gearConfidence = gem.confidence;
        detectedFungi = gem.detectedFungi;
      } else if (hfToken) {
        provider = 'huggingface_router';
        const gearEnum = [...CANONICAL_GEAR_IDS, 'unknown_gear'] as const;
        const pred = await callHuggingFaceVlmEnum(
          deps,
          hfToken,
          body.imageBase64,
          body.mimeType,
          'gearId',
          gearEnum,
        );
        detectedFungi = pred.detectedFungi;
        gearConfidence = pred.confidence;
        if (!detectedFungi && pred.value && GEAR_ID_SET.has(pred.value)) {
          matchedGearId = pred.value as CanonicalGearId;
          candidates = [
            {
              matchedGearId,
              confidence: pred.confidence,
              provider: 'huggingface_router',
            },
          ];
        }
      } else if (harnessUrl) {
        const local = await callOptionalBioClipHarness(deps, harnessUrl, body.imageBase64, 'gear_tool');
        provider = local.provider;
        matchedGearId = local.matchedGearId;
        gearConfidence = local.gearConfidence;
        candidates = local.candidates;
        detectedFungi = local.detectedFungi;
      } else {
        return buildError(
          requestId,
          503,
          'PROVIDER_UNAVAILABLE',
          'Dịch vụ nhận diện dụng cụ chưa được cấu hình.',
        );
      }
    } else if (routingMode === 'material') {
      if (geminiKey) {
        provider = 'gemini_vision';
        const gem = await callGeminiMaterialEnum(deps, geminiKey, body.imageBase64, body.mimeType);
        materialCategorySlug = gem.materialCategorySlug;
        materialConfidence = gem.confidence;
        detectedFungi = gem.detectedFungi;
      } else if (hfToken) {
        provider = 'huggingface_router';
        const pred = await callHuggingFaceVlmEnum(
          deps,
          hfToken,
          body.imageBase64,
          body.mimeType,
          'materialCategorySlug',
          MATERIAL_CATEGORY_SLUGS,
        );
        detectedFungi = pred.detectedFungi;
        materialCategorySlug = pred.detectedFungi ? 'suspected_fungi' : (pred.value ?? 'unknown_material');
        materialConfidence = pred.confidence;
      } else if (harnessUrl) {
        const local = await callOptionalBioClipHarness(
          deps,
          harnessUrl,
          body.imageBase64,
          'whole_material',
        );
        provider = local.provider;
        materialCategorySlug = local.materialCategorySlug;
        materialConfidence = local.materialConfidence;
        candidates = local.candidates;
        detectedFungi = local.detectedFungi;
      } else {
        return buildError(
          requestId,
          503,
          'PROVIDER_UNAVAILABLE',
          'Dịch vụ phân loại vật liệu chưa được cấu hình.',
        );
      }
    } else {
      // Biological species flow (plant / fungi)
      let resolved = false;
      if (plantNetKey) {
        try {
          provider = 'plantnet';
          const pn = await callPlantNet(deps, plantNetKey, bytes, body.mimeType, body.organHint);
          detectedFungi = pn.detectedFungi;
          candidates = mapSciCandidatesToEntries(pn.candidates, entriesBySci, 'plantnet');
          const topScore = pn.candidates[0]?.confidence ?? 0;
          if (
            !detectedFungi &&
            enableLowConfFallback &&
            plantIdKey &&
            topScore < SAFETY_THRESHOLDS.UNIDENTIFIED_MAX
          ) {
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

      // Dedicated Mushroom.id v1 safety double-check when configured (Rule 3)
      if (!detectedFungi && mushroomIdKey && (resolved || candidates.length === 0)) {
        try {
          const mush = await callMushroomIdSafetyCheck(deps, mushroomIdKey, body.imageBase64);
          if (mush.detectedFungi) {
            detectedFungi = true;
            provider = 'mushroom_id';
            resolved = true;
          }
        } catch {
          // Non-fatal fallback; downstream BioCLIP sentinel still guards fungi
        }
      }

      if (!resolved && harnessUrl) {
        const local = await callOptionalBioClipHarness(
          deps,
          harnessUrl,
          body.imageBase64,
          body.organHint,
        );
        provider = local.provider;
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
    organHint: body.organHint,
    candidates,
    catalogEntriesById: entriesById,
    detectedFungi,
    matchedGearId,
    gearConfidence,
    materialCategorySlug,
    materialConfidence,
    cacheHit: false,
    analyzedAt: now.toISOString(),
  });

  const ttlSeconds =
    routingMode === 'material' || routingMode === 'gear'
      ? 1_209_600
      : safeResponse.confidence >= SAFETY_THRESHOLDS.UNIDENTIFIED_MAX
        ? 2_592_000
        : 86_400;

  await deps.setCache({
    imageSha256: cacheKey,
    provider,
    resolution: safeResponse.resolution,
    matchedEntryId: safeResponse.matchedEntryId,
    matchedGearId: safeResponse.matchedGearId,
    materialCategorySlug: safeResponse.materialCategorySlug,
    confidence: safeResponse.confidence,
    candidates,
    detectedFungi,
    expiresAt: new Date(now.getTime() + ttlSeconds * 1000).toISOString(),
  });

  return jsonResponse(safeResponse, 200);
}
