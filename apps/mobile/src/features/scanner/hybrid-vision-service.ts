/**
 * Hybrid 2-Tier Real-Time Vision Service:
 * - Tier 1: On-Device quantized BioCLIP ONNX (`OnDeviceBioClipVisionAdapter`) + `RealtimeHudSmoother`.
 * - Tier 2: Optional Cloud Edge Function proxy (`POST /functions/v1/scan-identify`)
 *           or LAN Dual-Backbone server (`POST http://<host>:8765/classify`) triggered on Freeze.
 * - Includes 6 curated indoor demo samples so every safety state can be tested without going outdoors.
 */

import {
  CURATED_CATALOG_ENTRIES,
  evaluateScanSafetyGates,
  normalizeTier2ServerUrl,
  type CatalogEntry,
  type ScanOrganHint,
  type ScanResponse,
} from '@app-sinhton/core';
import { OnDeviceBioClipVisionAdapter } from './on-device-bioclip-adapter';

const ENTRIES_BY_ID = new Map<string, CatalogEntry>(
  CURATED_CATALOG_ENTRIES.map((e) => [e.id, e]),
);

export interface DemoSampleScenario {
  id: string;
  labelVi: string;
  organHint?: ScanOrganHint;
  buildResponse: () => ScanResponse;
}

export const DEMO_SAMPLE_SCENARIOS: DemoSampleScenario[] = [
  {
    id: 'demo_sa',
    labelVi: 'Sả (Whitelist)',
    buildResponse: () =>
      evaluateScanSafetyGates({
        requestId: 'demo-sa',
        imageSha256: '0000000000000000000000000000000000000000000000000000000000000001',
        provider: 'local_model_harness',
        candidates: [
          {
            entryId: 'cymbopogon_citratus',
            confidence: 0.93,
            provider: 'local_model_harness',
            entryType: 'plant',
            safetyLabel: 'safe_whitelist',
            edibleWhitelist: true,
          },
        ],
        catalogEntriesById: ENTRIES_BY_ID,
      }),
  },
  {
    id: 'demo_tram',
    labelVi: 'Tràm gió (Chế tạo)',
    buildResponse: () =>
      evaluateScanSafetyGates({
        requestId: 'demo-tram',
        imageSha256: '0000000000000000000000000000000000000000000000000000000000000002',
        provider: 'local_model_harness',
        candidates: [
          {
            entryId: 'melaleuca_cajuputi',
            confidence: 0.82,
            provider: 'local_model_harness',
            entryType: 'plant',
            safetyLabel: 'craft_only',
          },
        ],
        catalogEntriesById: ENTRIES_BY_ID,
      }),
  },
  {
    id: 'demo_la_ngon',
    labelVi: 'Lá ngón (ĐỘC)',
    buildResponse: () =>
      evaluateScanSafetyGates({
        requestId: 'demo-la-ngon',
        imageSha256: '0000000000000000000000000000000000000000000000000000000000000003',
        provider: 'local_model_harness',
        candidates: [
          {
            entryId: 'gelsemium_elegans',
            confidence: 0.91,
            provider: 'local_model_harness',
            entryType: 'plant',
            safetyLabel: 'toxic',
          },
        ],
        catalogEntriesById: ENTRIES_BY_ID,
      }),
  },
  {
    id: 'demo_nam_doc',
    labelVi: 'Nấm tán xanh (CHẶN)',
    buildResponse: () =>
      evaluateScanSafetyGates({
        requestId: 'demo-nam-doc',
        imageSha256: '0000000000000000000000000000000000000000000000000000000000000004',
        provider: 'local_model_harness',
        detectedFungi: true,
        candidates: [
          {
            entryId: 'amanita_phalloides',
            confidence: 0.95,
            provider: 'local_model_harness',
            entryType: 'fungi',
            safetyLabel: 'prohibited_fungi',
          },
        ],
        catalogEntriesById: ENTRIES_BY_ID,
      }),
  },
  {
    id: 'demo_do_bau',
    labelVi: 'Dó bầu (Sách Đỏ)',
    buildResponse: () =>
      evaluateScanSafetyGates({
        requestId: 'demo-do-bau',
        imageSha256: '0000000000000000000000000000000000000000000000000000000000000005',
        provider: 'local_model_harness',
        candidates: [
          {
            entryId: 'aquilaria_crassna',
            confidence: 0.87,
            provider: 'local_model_harness',
            entryType: 'plant',
            safetyLabel: 'craft_only',
            isProtected: true,
          },
        ],
        catalogEntriesById: ENTRIES_BY_ID,
      }),
  },
  {
    id: 'demo_da_lua',
    labelVi: 'Đá lửa (Đồ dùng)',
    organHint: 'gear_tool',
    buildResponse: () =>
      evaluateScanSafetyGates({
        requestId: 'demo-da-lua',
        imageSha256: '0000000000000000000000000000000000000000000000000000000000000006',
        provider: 'local_model_harness',
        organHint: 'gear_tool',
        matchedGearId: 'da_lua',
        gearConfidence: 0.88,
        candidates: [
          {
            matchedGearId: 'da_lua',
            confidence: 0.88,
            provider: 'local_model_harness',
          },
        ],
        catalogEntriesById: ENTRIES_BY_ID,
      }),
  },
];

export const sharedOnDeviceAdapter = new OnDeviceBioClipVisionAdapter();

/** Error with a user-facing Vietnamese explanation (`messageVi`). */
export class Tier2Error extends Error {
  constructor(
    public readonly code: 'not_configured' | 'unreachable' | 'timeout' | 'bad_path' | 'rejected' | 'server_error',
    public readonly messageVi: string,
  ) {
    super(messageVi);
    this.name = 'Tier2Error';
  }
}

function mapFetchError(err: unknown, timedOut: boolean): Tier2Error {
  if (err instanceof Tier2Error) return err;
  if (timedOut || (err instanceof Error && /abort/i.test(err.name + err.message))) {
    return new Tier2Error('timeout', 'Máy chủ phản hồi quá lâu (timeout). Kiểm tra máy tính còn bật cửa sổ máy chủ.');
  }
  return new Tier2Error(
    'unreachable',
    'Không kết nối được máy chủ: kiểm tra điện thoại & máy tính cùng Wi-Fi, cửa sổ máy chủ còn mở, đúng IP, tường lửa (mo-tuong-lua.bat).',
  );
}

export interface Tier2HealthResult {
  ok: boolean;
  kind: 'lan' | 'edge' | 'none';
  baseUrl?: string;
  latencyMs?: number;
  loadedEntries?: number;
  loadedGearItems?: number;
  messageVi: string;
}

/** Lightweight GET /health probe for the LAN server (Edge Functions are not probed). */
export async function checkTier2Health(serverUrl: string, timeoutMs = 4_000): Promise<Tier2HealthResult> {
  const n = normalizeTier2ServerUrl(serverUrl);
  if (!n) return { ok: false, kind: 'none', messageVi: 'Chưa nhập địa chỉ máy chủ.' };
  if (n.kind === 'edge' || !n.healthUrl) {
    return { ok: true, kind: 'edge', baseUrl: n.baseUrl, messageVi: 'Edge Function (không kiểm tra trước).' };
  }
  const controller = new AbortController();
  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);
  const t0 = Date.now();
  try {
    const resp = await fetch(n.healthUrl, { method: 'GET', signal: controller.signal });
    const json = (await resp.json().catch(() => ({}))) as Record<string, unknown>;
    if (!resp.ok || json.ok !== true) {
      return {
        ok: false,
        kind: 'lan',
        baseUrl: n.baseUrl,
        messageVi: `Có phản hồi nhưng không phải máy chủ App-sinhton (HTTP ${resp.status}).`,
      };
    }
    return {
      ok: true,
      kind: 'lan',
      baseUrl: n.baseUrl,
      latencyMs: Date.now() - t0,
      loadedEntries: typeof json.loadedEntries === 'number' ? json.loadedEntries : undefined,
      loadedGearItems: typeof json.loadedGearItems === 'number' ? json.loadedGearItems : undefined,
      messageVi: 'Đã kết nối máy chủ.',
    };
  } catch (err) {
    return { ok: false, kind: 'lan', baseUrl: n.baseUrl, messageVi: mapFetchError(err, timedOut).messageVi };
  } finally {
    clearTimeout(timer);
  }
}

export interface Tier2DetailedResult {
  response: ScanResponse;
  latencyMs: number;
  serverInferenceMs?: number;
  isOodNonPlant: boolean;
  detectedFungi: boolean;
  rawTopCosine?: number;
  mode?: string;
}

function finiteNumber(value: unknown): number | undefined {
  return typeof value === 'number' && Number.isFinite(value) ? value : undefined;
}

/**
 * Tier-2 deep cross-verification returning both the safety-gated `ScanResponse`
 * and structured LAN/Edge diagnostic metadata (`latencyMs`, `serverInferenceMs`,
 * `isOodNonPlant`, `detectedFungi`, `rawTopCosine`, `mode`).
 */
export async function verifyWithTier2ServerDetailed(params: {
  serverUrl: string;
  imageBase64: string;
  organHint?: ScanOrganHint;
  timeoutMs?: number;
}): Promise<Tier2DetailedResult> {
  const n = normalizeTier2ServerUrl(params.serverUrl);
  if (!n) {
    throw new Tier2Error('not_configured', 'Chưa nhập địa chỉ máy chủ Tier 2 (Từ điển → Cài đặt).');
  }
  const controller = new AbortController();
  let timedOut = false;
  const timeout = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, params.timeoutMs ?? 15_000);
  const isLanDaemon = n.kind === 'lan';
  const targetUrl = n.classifyUrl;
  const t0 = Date.now();

  try {
    let resp: Response;
    try {
      resp = await fetch(targetUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify(
          isLanDaemon
            ? {
                imageBase64: params.imageBase64,
                mimeType: 'image/jpeg',
                organHint: params.organHint,
              }
            : {
                imageBase64: params.imageBase64,
                mimeType: 'image/jpeg',
                organHint: params.organHint,
                exifStripped: true,
              },
        ),
      });
    } catch (err) {
      throw mapFetchError(err, timedOut);
    }

    if (!resp.ok) {
      const errJson = (await resp.json().catch(() => ({}))) as Record<string, unknown>;
      const detail = typeof errJson.error === 'string' ? `: ${errJson.error}` : '';
      if (resp.status === 404) {
        throw new Tier2Error('bad_path', `Sai đường dẫn máy chủ (HTTP 404). Chỉ nhập dạng http://IP:8765${detail}`);
      }
      if (resp.status === 400) {
        throw new Tier2Error('rejected', `Máy chủ đã nhận ảnh nhưng từ chối (ảnh mờ/tối/nhiễu?)${detail}`);
      }
      throw new Tier2Error('server_error', `Máy chủ lỗi HTTP ${resp.status}${detail}`);
    }

    const json = (await resp.json()) as Record<string, unknown>;
    const latencyMs = Math.max(0, Date.now() - t0);
    const serverInferenceMs = finiteNumber(json.inferenceMs);
    const rawTopCosine = finiteNumber(json.topRawCosine) ?? finiteNumber(json.rawCosine);
    const mode = typeof json.mode === 'string' ? json.mode : undefined;

    // If Edge Function returned a full ScanResponse, pass through directly
    if (typeof json.resolution === 'string' && Array.isArray(json.candidates)) {
      const response = json as unknown as ScanResponse;
      const detectedFungi =
        json.detectedFungi === true || response.resolution === 'blocked_fungi';
      const isOodNonPlant =
        json.isOodNonPlant === true && response.resolution !== 'blocked_fungi';
      return {
        response,
        latencyMs,
        serverInferenceMs,
        isOodNonPlant,
        detectedFungi,
        rawTopCosine,
        mode,
      };
    }

    // Otherwise normalize raw LAN Dual-Backbone `/classify` payload via core safety gates
    const rawCandidates = Array.isArray(json.candidates)
      ? (json.candidates as ScanResponse['candidates'])
      : [];
    const detectedFungiFlag = json.detectedFungi === true;
    const isOodFlag = json.isOodNonPlant === true;
    const hasFungiInCandidates = rawCandidates.some(
      (c) =>
        c.entryType === 'fungi' ||
        c.safetyLabel === 'prohibited_fungi' ||
        c.materialCategorySlug === 'suspected_fungi',
    );
    const treatAsOod = isOodFlag && !detectedFungiFlag && !hasFungiInCandidates;

    const response = evaluateScanSafetyGates({
      requestId: `tier2_${Date.now()}`,
      imageSha256: String(
        json.imageSha256 ?? '0000000000000000000000000000000000000000000000000000000000000000',
      ),
      provider: params.organHint === 'gear_tool' ? 'openclip_vision' : 'local_model_harness',
      organHint: params.organHint,
      candidates: treatAsOod ? [] : rawCandidates,
      catalogEntriesById: ENTRIES_BY_ID,
      detectedFungi: detectedFungiFlag,
      matchedGearId:
        !treatAsOod && typeof json.matchedGearId === 'string'
          ? (json.matchedGearId as ScanResponse['matchedGearId'])
          : undefined,
      gearConfidence: !treatAsOod ? finiteNumber(json.gearConfidence) : undefined,
      materialCategorySlug:
        typeof json.materialCategorySlug === 'string' ? json.materialCategorySlug : undefined,
      materialConfidence: finiteNumber(json.materialConfidence),
      extraWarningsVi: treatAsOod
        ? [
            'Máy chủ đối chiếu đánh giá vật thể nằm ngoài danh mục sinh tồn (không phải thực vật/nấm trong bộ dữ liệu).',
          ]
        : undefined,
    });

    return {
      response,
      latencyMs,
      serverInferenceMs,
      isOodNonPlant: isOodFlag && response.resolution !== 'blocked_fungi',
      detectedFungi: detectedFungiFlag || response.resolution === 'blocked_fungi',
      rawTopCosine,
      mode,
    };
  } finally {
    clearTimeout(timeout);
  }
}

/**
 * Tier-2 deep cross-verification against either:
 * - Supabase Edge Function (`/functions/v1/scan-identify`), OR
 * - LAN Dual-Backbone server (`http://<host>:8765/classify`)
 */
export async function verifyWithTier2Server(params: {
  serverUrl: string;
  imageBase64: string;
  organHint?: ScanOrganHint;
  timeoutMs?: number;
}): Promise<ScanResponse> {
  const detailed = await verifyWithTier2ServerDetailed(params);
  return detailed.response;
}

