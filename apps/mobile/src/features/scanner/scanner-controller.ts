import {
  assertExifStripped,
  blurCoordinatesToGrid,
  evaluateScanSafetyGates,
  SAFETY_THRESHOLDS,
  type CatalogEntry,
  type CatalogRepository,
  type ScanOrganHint,
  type ScanRequest,
  type ScanResponse,
  type VisionRecognitionPort,
} from '@app-sinhton/core';
import { OfflineScanQueue } from './offline-scan-queue';

export interface ScannerControllerOptions {
  visionAdapter: VisionRecognitionPort;
  catalogRepository: CatalogRepository;
  offlineQueue?: OfflineScanQueue;
}

export interface ScanSubmissionInput {
  imageBase64: string;
  mimeType: 'image/jpeg' | 'image/png';
  organHint?: ScanOrganHint;
  exifStripped: true;
  foregroundCoords?: { lat: number; lon: number };
  locationConsent?: boolean;
  clientRegionCode?: string;
}

export type ScanOutcome =
  | { status: 'completed'; response: ScanResponse }
  | { status: 'queued_offline'; queueId: string; messageVi: string };

/**
 * Orchestrates client-side privacy guards, optional GPS blurring, adapter dispatch,
 * and defense-in-depth safety gate re-verification (SPEC-01).
 */
export class ScannerController {
  private readonly visionAdapter: VisionRecognitionPort;
  private readonly catalogRepository: CatalogRepository;
  readonly offlineQueue: OfflineScanQueue;

  constructor(options: ScannerControllerOptions) {
    this.visionAdapter = options.visionAdapter;
    this.catalogRepository = options.catalogRepository;
    this.offlineQueue = options.offlineQueue ?? new OfflineScanQueue();
  }

  async scan(input: ScanSubmissionInput): Promise<ScanOutcome> {
    const request: ScanRequest = {
      imageBase64: input.imageBase64,
      mimeType: input.mimeType,
      organHint: input.organHint,
      exifStripped: input.exifStripped,
      clientRegionCode: input.clientRegionCode,
      // Blur exact foreground GPS to 0.25-deg grid ONLY when user explicitly consented.
      blurredGridCell:
        input.locationConsent && input.foregroundCoords
          ? blurCoordinatesToGrid(
              input.foregroundCoords.lat,
              input.foregroundCoords.lon,
              SAFETY_THRESHOLDS.GPS_BLUR_GRID_DEGREES,
            )
          : undefined,
    };

    assertExifStripped(request);

    const available = await this.visionAdapter.isAvailable();
    if (!available) {
      const queued = this.offlineQueue.enqueue(request);
      return {
        status: 'queued_offline',
        queueId: queued.queueId,
        messageVi: 'Không có kết nối nhận diện — Ảnh sạch đã được lưu vào hàng đợi cục bộ.',
      };
    }

    const rawResponse = await this.visionAdapter.identify(request);

    // Defense-in-depth client re-verification against approved catalog entries
    const approvedEntries = await this.catalogRepository.getApprovedEntries();
    const byId = new Map<string, CatalogEntry>(approvedEntries.map((e) => [e.id, e]));

    const verifiedResponse = evaluateScanSafetyGates({
      requestId: rawResponse.requestId,
      imageSha256: rawResponse.imageSha256,
      provider: rawResponse.provider,
      organHint: input.organHint,
      candidates: rawResponse.candidates,
      catalogEntriesById: byId,
      detectedFungi: rawResponse.resolution === 'blocked_fungi',
      matchedGearId: rawResponse.matchedGearId,
      gearConfidence: rawResponse.matchedGearId ? rawResponse.confidence : undefined,
      materialCategorySlug: rawResponse.materialCategorySlug,
      materialConfidence: rawResponse.materialCategorySlug ? rawResponse.confidence : undefined,
      cacheHit: rawResponse.cacheHit,
      analyzedAt: rawResponse.analyzedAt,
      extraWarningsVi: rawResponse.warningsVi,
    });

    return {
      status: 'completed',
      response: verifiedResponse,
    };
  }
}
