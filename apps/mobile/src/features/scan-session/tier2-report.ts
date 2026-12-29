import {
  GEAR_ITEMS_SEED,
  type CatalogEntry,
  type ScanCandidate,
  type ScanResponse,
  type TierMergeResult,
} from '@app-sinhton/core';
import { clampCropToBounds } from './image-helpers';
import type {
  CapturedItem,
  Tier2CandidateSummary,
  Tier2Outcome,
  Tier2VerificationReport,
} from './types';

const GEAR_NAME_BY_ID = new Map(GEAR_ITEMS_SEED.map((g) => [g.id, g.nameVi]));

const MATERIAL_SLUG_LABELS_VI: Readonly<Record<string, string>> = {
  hard_sparking_stone: 'Đá cứng đánh lửa',
  charcoal_ash: 'Than củi / tro',
  sand_gravel_filter: 'Cát sỏi lọc nước',
  raw_clay_soil: 'Đất sét tự nhiên',
  plant_resin_sap: 'Nhựa cây',
  dry_tinder_fiber: 'Xơ khô / bùi nhùi',
  dry_wood_kindling: 'Củi khô nhỏ',
  bamboo_culm: 'Ống tre khô',
  suspected_fungi: 'Nghi nấm hoang dã',
  suspected_plant: 'Thực vật tươi',
  unknown_material: 'Vật liệu chưa xác định',
};

const ASPECT_MISMATCH_TOLERANCE = 0.1;
const MIN_CROP_SIDE_RATIO = 0.4;
const FALLBACK_CROP_SIDE_RATIO = 0.55;

function clampUnit(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(1, value));
}

function toPercent(confidence: number): number {
  return Math.round(clampUnit(confidence) * 100);
}

/**
 * Pure helper returning the closest catalog entry for a `low_confidence` scan
 * when no confirmed `matchedEntryId` was granted.
 */
export function suspectedEntryOf(
  response: ScanResponse,
  entriesById: ReadonlyMap<string, CatalogEntry>,
): CatalogEntry | undefined {
  if (response.resolution !== 'low_confidence' || response.matchedEntryId) {
    return undefined;
  }
  const topEntryId = response.candidates[0]?.entryId;
  return topEntryId ? entriesById.get(topEntryId) : undefined;
}

/**
 * Computes a safe square crop rectangle in preview pixel coordinates for Tier-2 verification.
 * - Uses the item's tracked crop box when `cropSide > 0` and frame aspect ratio matches preview
 *   within 10%, enforcing a minimum side >= 40% of the preview's short side.
 * - Falls back to a centered 55% square around `(centroidNormX, centroidNormY)` when `cropSide <= 0`
 *   or frame/preview aspect ratios diverge by more than 10%.
 */
export function computeVerificationCropRect(
  item: Pick<
    CapturedItem,
    | 'centroidNormX'
    | 'centroidNormY'
    | 'cropX'
    | 'cropY'
    | 'cropSide'
    | 'cropFrameWidth'
    | 'cropFrameHeight'
  >,
  previewWidth: number,
  previewHeight: number,
): { originX: number; originY: number; width: number; height: number } {
  const safeW = Math.max(1, Math.round(previewWidth));
  const safeH = Math.max(1, Math.round(previewHeight));
  const shortSide = Math.min(safeW, safeH);

  const hasFrameW =
    typeof item.cropFrameWidth === 'number' &&
    Number.isFinite(item.cropFrameWidth) &&
    item.cropFrameWidth > 0;
  const hasFrameH =
    typeof item.cropFrameHeight === 'number' &&
    Number.isFinite(item.cropFrameHeight) &&
    item.cropFrameHeight > 0;

  let aspectMismatch = false;
  if (hasFrameW && hasFrameH && previewWidth > 0 && previewHeight > 0) {
    const frameRatio = item.cropFrameWidth! / item.cropFrameHeight!;
    const previewRatio = previewWidth / previewHeight;
    aspectMismatch = Math.abs(frameRatio - previewRatio) / previewRatio > ASPECT_MISMATCH_TOLERANCE;
  }

  if (item.cropSide > 0 && !aspectMismatch) {
    const scaleX = hasFrameW ? previewWidth / item.cropFrameWidth! : 1;
    const scaleY = hasFrameH ? previewHeight / item.cropFrameHeight! : scaleX;
    const avgScale = (scaleX + scaleY) / 2;
    const midX = (item.cropX + item.cropSide / 2) * scaleX;
    const midY = (item.cropY + item.cropSide / 2) * scaleY;
    const side = Math.max(item.cropSide * avgScale, MIN_CROP_SIDE_RATIO * shortSide);
    return clampCropToBounds(midX - side / 2, midY - side / 2, side, safeW, safeH);
  }

  const normX = clampUnit(Number.isFinite(item.centroidNormX) ? item.centroidNormX : 0.5);
  const normY = clampUnit(Number.isFinite(item.centroidNormY) ? item.centroidNormY : 0.5);
  const side = FALLBACK_CROP_SIDE_RATIO * shortSide;
  const midX = normX * previewWidth;
  const midY = normY * previewHeight;
  return clampCropToBounds(midX - side / 2, midY - side / 2, side, safeW, safeH);
}

function isCandidateHazardous(candidate: ScanCandidate, entry?: CatalogEntry): boolean {
  return (
    candidate.materialCategorySlug === 'suspected_fungi' ||
    candidate.entryType === 'fungi' ||
    candidate.safetyLabel === 'prohibited_fungi' ||
    candidate.safetyLabel === 'toxic' ||
    candidate.isProtected === true ||
    entry?.entryType === 'fungi' ||
    entry?.safetyLabel === 'prohibited_fungi' ||
    entry?.safetyLabel === 'toxic' ||
    entry?.isProtected === true
  );
}

function summarizeCandidate(
  candidate: ScanCandidate,
  entriesById: ReadonlyMap<string, CatalogEntry>,
): Tier2CandidateSummary {
  const confidence = clampUnit(candidate.confidence);
  if (candidate.matchedGearId) {
    return {
      labelVi: GEAR_NAME_BY_ID.get(candidate.matchedGearId) ?? candidate.matchedGearId,
      confidence,
      isHazardous: false,
    };
  }
  if (candidate.entryId) {
    const entry = entriesById.get(candidate.entryId);
    return {
      labelVi: entry?.commonNameVi ?? candidate.entryId,
      scientificName: entry?.scientificName,
      confidence,
      isHazardous: isCandidateHazardous(candidate, entry),
    };
  }
  if (candidate.materialCategorySlug) {
    return {
      labelVi:
        MATERIAL_SLUG_LABELS_VI[candidate.materialCategorySlug] ?? candidate.materialCategorySlug,
      confidence,
      isHazardous: isCandidateHazardous(candidate),
    };
  }
  return {
    labelVi: 'Chưa xác định',
    confidence,
    isHazardous: isCandidateHazardous(candidate),
  };
}

function extractIdentityKey(response: ScanResponse): string | undefined {
  if (response.resolution === 'blocked_fungi') return 'blocked_fungi';
  if (response.matchedGearId) return `gear:${response.matchedGearId}`;
  if (response.matchedEntryId) return `entry:${response.matchedEntryId}`;
  if (response.resolution === 'matched' && response.materialCategorySlug) {
    return `material:${response.materialCategorySlug}`;
  }
  if (response.resolution === 'low_confidence') {
    const top = response.candidates[0];
    if (top?.matchedGearId) return `low_gear:${top.matchedGearId}`;
    if (top?.entryId) return `low_entry:${top.entryId}`;
    if (top?.materialCategorySlug) return `low_material:${top.materialCategorySlug}`;
  }
  return undefined;
}

function resolveServerTitleVi(
  response: ScanResponse,
  entriesById: ReadonlyMap<string, CatalogEntry>,
  isOodNonPlant: boolean,
): string {
  if (response.resolution === 'blocked_fungi') return 'Nấm hoang dã';
  if (response.resolution === 'unidentified') {
    return isOodNonPlant ? 'Ngoài danh mục sinh tồn' : 'Không nhận ra';
  }
  if (response.matchedGearId) {
    return GEAR_NAME_BY_ID.get(response.matchedGearId) ?? response.matchedGearId;
  }
  if (response.matchedEntryId) {
    return entriesById.get(response.matchedEntryId)?.commonNameVi ?? response.matchedEntryId;
  }
  if (response.resolution === 'low_confidence') {
    const suspected = suspectedEntryOf(response, entriesById);
    if (suspected) return `Chưa chắc chắn (${suspected.commonNameVi})`;
    const topGearId = response.candidates[0]?.matchedGearId;
    if (topGearId) {
      return `Chưa chắc chắn (${GEAR_NAME_BY_ID.get(topGearId) ?? topGearId})`;
    }
    return 'Chưa chắc chắn';
  }
  if (response.materialCategorySlug) {
    return MATERIAL_SLUG_LABELS_VI[response.materialCategorySlug] ?? response.materialCategorySlug;
  }
  return 'Không nhận ra';
}

export interface BuildTier2ReportInput {
  localResponse: ScanResponse;
  serverResponse: ScanResponse;
  merged: TierMergeResult;
  entriesById: ReadonlyMap<string, CatalogEntry>;
  latencyMs: number;
  serverInferenceMs?: number;
  isOodNonPlant?: boolean;
  checkedAt?: number;
}

/**
 * Builds a structured Tier-2 verification report with concrete Vietnamese summary
 * text and top-3 server candidate summaries for UI display.
 */
export function buildTier2VerificationReport(
  input: BuildTier2ReportInput,
): Tier2VerificationReport {
  const { localResponse, serverResponse, merged, entriesById } = input;
  const serverConfidence = clampUnit(serverResponse.confidence);
  const pct = toPercent(serverConfidence);
  const isOodNonPlant =
    Boolean(input.isOodNonPlant) && serverResponse.resolution !== 'blocked_fungi';
  const serverTitleVi = resolveServerTitleVi(serverResponse, entriesById, isOodNonPlant);
  const topCandidates = serverResponse.candidates
    .slice(0, 3)
    .map((candidate) => summarizeCandidate(candidate, entriesById));
  const serverInferenceMs =
    typeof input.serverInferenceMs === 'number' && Number.isFinite(input.serverInferenceMs)
      ? Math.max(0, Math.round(input.serverInferenceMs))
      : undefined;

  let outcome: Tier2Outcome;
  let summaryVi: string;

  if (merged.preservedLocalHazard) {
    outcome = 'preserved_local_hazard';
    summaryVi = `Máy chủ trả kết quả khác (${serverTitleVi}, ${pct}%) — giữ nguyên cảnh báo nguy hiểm đã phát hiện trên máy.`;
  } else if (merged.speciesDisagreement) {
    outcome = 'disagreement_locked';
    summaryVi = `Máy chủ ra kết quả khác với nhận diện trên máy (${serverTitleVi}, ${pct}%) — đã khoá mở khoá ẩm thực/gia vị.`;
  } else if (isOodNonPlant || serverResponse.resolution === 'unidentified') {
    outcome = 'unidentified_ood';
    summaryVi = isOodNonPlant
      ? 'Máy chủ đánh giá vật thể nằm ngoài danh mục 79 loài sinh tồn (không phải thực vật/nấm trong bộ dữ liệu).'
      : `Máy chủ chưa nhận diện được mẫu vật (${pct}%, dưới ngưỡng 45%). Hãy chụp rõ hơn.`;
  } else {
    const localKey = extractIdentityKey(localResponse);
    const serverKey = extractIdentityKey(serverResponse);
    const isConfirmed =
      localResponse.resolution === serverResponse.resolution &&
      localKey !== undefined &&
      localKey === serverKey;

    if (isConfirmed) {
      outcome = 'confirmed';
      summaryVi =
        serverResponse.resolution === 'blocked_fungi'
          ? `Máy chủ xác nhận cảnh báo chặn nấm hoang dã (${pct}%). Tuyệt đối không thu hái hay ăn thử.`
          : `Máy chủ xác nhận trùng khớp: ${serverTitleVi} (${pct}%).`;
    } else {
      outcome = 'updated';
      summaryVi =
        serverResponse.resolution === 'blocked_fungi'
          ? `Máy chủ nâng cảnh báo CHẶN NẤM hoang dã (${pct}%). Tuyệt đối không thu hái hay ăn thử.`
          : serverResponse.resolution === 'low_confidence'
            ? `Máy chủ cập nhật kết quả tham khảo: ${serverTitleVi} (${pct}%, độ tin cậy thấp).`
            : `Máy chủ cập nhật kết quả: ${serverTitleVi} (${pct}%).`;
    }
  }

  return {
    checkedAt: input.checkedAt ?? Date.now(),
    latencyMs: Math.max(0, Math.round(input.latencyMs)),
    serverInferenceMs,
    serverResolution: serverResponse.resolution,
    serverTitleVi,
    serverConfidence,
    isOodNonPlant,
    topCandidates,
    outcome,
    summaryVi,
  };
}

/**
 * Builds a structured `error` report when a Tier-2 network, timeout, HTTP, or crop failure occurs.
 */
export function buildTier2ErrorReport(params: {
  errorMessageVi: string;
  latencyMs?: number;
  checkedAt?: number;
}): Tier2VerificationReport {
  const cleanMessage = params.errorMessageVi.trim() || 'Không gọi được máy chủ.';
  return {
    checkedAt: params.checkedAt ?? Date.now(),
    latencyMs: Math.max(0, Math.round(params.latencyMs ?? 0)),
    serverResolution: 'unidentified',
    serverTitleVi: 'Không đối chiếu được',
    serverConfidence: 0,
    isOodNonPlant: false,
    topCandidates: [],
    outcome: 'error',
    summaryVi: `${cleanMessage} Vẫn giữ kết quả trên máy.`,
  };
}
