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
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), params.timeoutMs ?? 15_000);
  const rawUrl = params.serverUrl.trim().replace(/\/+$/, '');
  const isEdgeFunction = rawUrl.includes('scan-identify') || rawUrl.includes('.supabase.co');
  const isLanDaemon = !isEdgeFunction;
  const targetUrl =
    isLanDaemon && !rawUrl.endsWith('/classify') ? `${rawUrl}/classify` : rawUrl;

  try {
    const resp = await fetch(targetUrl, {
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

    if (!resp.ok) {
      throw new Error(`HTTP ${resp.status}`);
    }

    const json = (await resp.json()) as Record<string, unknown>;

    // If Edge Function returned a full ScanResponse, pass through directly
    if (typeof json.resolution === 'string' && Array.isArray(json.candidates)) {
      return json as unknown as ScanResponse;
    }

    // Otherwise normalize raw LAN Dual-Backbone `/classify` payload via core safety gates
    const candidates = Array.isArray(json.candidates) ? (json.candidates as ScanResponse['candidates']) : [];
    return evaluateScanSafetyGates({
      requestId: `tier2_${Date.now()}`,
      imageSha256: String(json.imageSha256 ?? '0000000000000000000000000000000000000000000000000000000000000000'),
      provider: params.organHint === 'gear_tool' ? 'openclip_vision' : 'local_model_harness',
      organHint: params.organHint,
      candidates,
      catalogEntriesById: ENTRIES_BY_ID,
      detectedFungi: Boolean(json.detectedFungi),
      matchedGearId: typeof json.matchedGearId === 'string' ? (json.matchedGearId as ScanResponse['matchedGearId']) : undefined,
      gearConfidence: typeof json.gearConfidence === 'number' ? json.gearConfidence : undefined,
      materialCategorySlug:
        typeof json.materialCategorySlug === 'string' ? json.materialCategorySlug : undefined,
      materialConfidence:
        typeof json.materialConfidence === 'number' ? json.materialConfidence : undefined,
    });
  } finally {
    clearTimeout(timeout);
  }
}
