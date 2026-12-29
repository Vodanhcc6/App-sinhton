/**
 * Multi-object spatial centroid tracker for frameless wide-field camera scanning.
 *
 * Tracks simultaneous objects across frames by nearest-centroid association with EMA
 * smoothing, drives each object's circular loading ring (`loading` -> `locked_match` /
 * `locked_unidentified` / `hazard_alert`), and enforces Safety Rules 2–5:
 * - Immediate 0-latency `hazard_alert` override on ANY `blocked_fungi` or `toxic` frame.
 * - Consensus lock (default 2 of last 3 frames) before showing a final species match.
 * - Re-evaluates `foodSpiceAllowed` against averaged confidence >= 0.85 on lock-on.
 * - Suppresses empty-scene fallback `unidentified` frames so blank desks show 0 rings.
 */

import {
  SAFETY_THRESHOLDS,
  type CatalogEntry,
  type ScanResponse,
} from '../index';
import { mergeTier1AndTier2Responses } from '../safety/scan-safety-gates';
import type { ProposedObjectRegion } from './multi-object-region-proposer';

export type TrackedObjectStatus =
  | 'loading'
  | 'locked_match'
  | 'locked_unidentified'
  | 'hazard_alert';

export interface MultiObjectFrameDetection {
  region: ProposedObjectRegion;
  response: ScanResponse;
}

export interface TrackedObjectState {
  trackId: string;
  centroidNormX: number;
  centroidNormY: number;
  bboxNorm: ProposedObjectRegion['bboxNorm'];
  cropX: number;
  cropY: number;
  cropSide: number;
  status: TrackedObjectStatus;
  /** Circular ring completion in [0, 1]. */
  progress: number;
  isLoaded: boolean;
  isFallbackFullScene: boolean;
  saliencyScore: number;
  targetKey?: string;
  agreementCount: number;
  smoothedConfidence: number;
  response: ScanResponse;
  source: 'tier1' | 'tier2';
  missedFrames: number;
  triggerHaptic: 'error' | 'success' | null;
}

export interface MultiObjectTrackerOptions {
  windowSize?: number;
  consensusMinCount?: number;
  maxMatchDistance?: number;
  sameTargetMergeDistance?: number;
  sameTargetMergeIou?: number;
  emaAlpha?: number;
  maxMissedFrames?: number;
  maxActiveTracks?: number;
  entriesById?: ReadonlyMap<string, CatalogEntry> | Readonly<Record<string, CatalogEntry>>;
}

interface InternalTrack {
  trackId: string;
  centroidNormX: number;
  centroidNormY: number;
  bboxNorm: ProposedObjectRegion['bboxNorm'];
  cropX: number;
  cropY: number;
  cropSide: number;
  isFallbackFullScene: boolean;
  saliencyScore: number;
  buffer: ScanResponse[];
  missedFrames: number;
  lastStatus: TrackedObjectStatus;
  lastTargetKey?: string;
  lastProgress: number;
  unidStreak: number;
  source: 'tier1' | 'tier2';
  state?: TrackedObjectState;
}

const DEFAULT_SAME_TARGET_MERGE_DISTANCE = 0.34;
const DEFAULT_SAME_TARGET_MERGE_IOU = 0.12;
const BLOCKED_FUNGI_MERGE_DISTANCE = 0.42;
const SPATIAL_DEDUP_DISTANCE = 0.18;
const SPATIAL_DEDUP_IOU = 0.35;
const DEFAULT_MAX_ACTIVE_TRACKS = 3;

function computeBboxIou(
  a: ProposedObjectRegion['bboxNorm'],
  b: ProposedObjectRegion['bboxNorm'],
): number {
  const ix1 = Math.max(a.x, b.x);
  const iy1 = Math.max(a.y, b.y);
  const ix2 = Math.min(a.x + a.width, b.x + b.width);
  const iy2 = Math.min(a.y + a.height, b.y + b.height);
  if (ix2 <= ix1 || iy2 <= iy1) return 0;
  const inter = (ix2 - ix1) * (iy2 - iy1);
  const union = a.width * a.height + b.width * b.height - inter;
  return union > 0 ? inter / union : 0;
}

function unionBboxNorm(
  a: ProposedObjectRegion['bboxNorm'],
  b: ProposedObjectRegion['bboxNorm'],
): ProposedObjectRegion['bboxNorm'] {
  const x1 = Math.min(a.x, b.x);
  const y1 = Math.min(a.y, b.y);
  const x2 = Math.max(a.x + a.width, b.x + b.width);
  const y2 = Math.max(a.y + a.height, b.y + b.height);
  return {
    x: Number(x1.toFixed(4)),
    y: Number(y1.toFixed(4)),
    width: Number((x2 - x1).toFixed(4)),
    height: Number((y2 - y1).toFixed(4)),
  };
}

function lookupEntry(
  entriesById: MultiObjectTrackerOptions['entriesById'],
  entryId: string | undefined,
): CatalogEntry | undefined {
  if (!entriesById || !entryId) return undefined;
  if (entriesById instanceof Map) return entriesById.get(entryId);
  return (entriesById as Readonly<Record<string, CatalogEntry>>)[entryId];
}

function extractTargetKey(response: ScanResponse): string | undefined {
  if (response.resolution === 'blocked_fungi' || response.resolution === 'unidentified') {
    return undefined;
  }
  if (response.matchedGearId) return `gear:${response.matchedGearId}`;
  if (response.matchedEntryId) return `entry:${response.matchedEntryId}`;
  const top = response.candidates[0];
  if (top?.matchedGearId) return `gear:${top.matchedGearId}`;
  if (top?.entryId) return `entry:${top.entryId}`;
  return undefined;
}

function checkHazard(
  response: ScanResponse,
  entriesById: MultiObjectTrackerOptions['entriesById'],
): { isHazard: boolean; reasonKey?: string } {
  if (response.resolution === 'blocked_fungi') {
    return { isHazard: true, reasonKey: 'hazard:blocked_fungi' };
  }
  if (response.confidence >= SAFETY_THRESHOLDS.CRAFT_MATCH_MIN) {
    const matched = lookupEntry(entriesById, response.matchedEntryId);
    if (matched?.safetyLabel === 'toxic') {
      return { isHazard: true, reasonKey: `hazard:toxic:${matched.id}` };
    }
    const top = response.candidates[0];
    if (
      top &&
      top.confidence >= SAFETY_THRESHOLDS.CRAFT_MATCH_MIN &&
      top.safetyLabel === 'toxic'
    ) {
      return { isHazard: true, reasonKey: `hazard:toxic:${top.entryId ?? 'unknown'}` };
    }
  }
  return { isHazard: false };
}

function resolveMergeTargetKey(
  response: ScanResponse,
  entriesById: MultiObjectTrackerOptions['entriesById'],
): { key?: string; isHazard: boolean } {
  const hazard = checkHazard(response, entriesById);
  if (hazard.isHazard) {
    return { key: hazard.reasonKey, isHazard: true };
  }
  return { key: extractTargetKey(response), isHazard: false };
}

export class MultiObjectSpatialTracker {
  private readonly windowSize: number;
  private readonly consensusMinCount: number;
  private readonly maxMatchDistance: number;
  private readonly sameTargetMergeDistance: number;
  private readonly sameTargetMergeIou: number;
  private readonly emaAlpha: number;
  private readonly maxMissedFrames: number;
  private readonly maxActiveTracks: number;
  private entriesById: MultiObjectTrackerOptions['entriesById'];
  private tracks: InternalTrack[] = [];
  private nextId = 1;

  constructor(options: MultiObjectTrackerOptions = {}) {
    this.windowSize = Math.max(1, options.windowSize ?? 3);
    this.consensusMinCount = Math.max(1, Math.min(this.windowSize, options.consensusMinCount ?? 2));
    this.maxMatchDistance = options.maxMatchDistance ?? 0.22;
    this.sameTargetMergeDistance = options.sameTargetMergeDistance ?? DEFAULT_SAME_TARGET_MERGE_DISTANCE;
    this.sameTargetMergeIou = options.sameTargetMergeIou ?? DEFAULT_SAME_TARGET_MERGE_IOU;
    this.emaAlpha = options.emaAlpha ?? 0.60;
    this.maxMissedFrames = options.maxMissedFrames ?? 2;
    this.maxActiveTracks = Math.max(1, options.maxActiveTracks ?? DEFAULT_MAX_ACTIVE_TRACKS);
    this.entriesById = options.entriesById;
  }

  private getSameTargetMergeDistance(key: string | undefined): number {
    if (key === 'hazard:blocked_fungi') {
      return Math.max(this.sameTargetMergeDistance, BLOCKED_FUNGI_MERGE_DISTANCE);
    }
    return this.sameTargetMergeDistance;
  }

  setEntriesById(entriesById: MultiObjectTrackerOptions['entriesById']): void {
    this.entriesById = entriesById;
  }

  reset(): void {
    this.tracks = [];
  }

  private evaluateTrack(
    track: InternalTrack,
    latest: ScanResponse,
    immediateLock: boolean,
  ): TrackedObjectState | null {
    // 1. Immediate 0-latency hazard override (fungi / toxic)
    const hazard = checkHazard(latest, this.entriesById);
    if (hazard.isHazard) {
      const transitioned =
        track.lastStatus !== 'hazard_alert' || track.lastTargetKey !== hazard.reasonKey;
      track.lastStatus = 'hazard_alert';
      track.lastTargetKey = hazard.reasonKey;
      track.lastProgress = 1;
      const safeResp: ScanResponse = {
        ...latest,
        foodSpiceAllowed: false,
        requiresFoodChecklist: false,
        requiresManualPartStateSelection: true,
      };
      return {
        trackId: track.trackId,
        centroidNormX: track.centroidNormX,
        centroidNormY: track.centroidNormY,
        bboxNorm: track.bboxNorm,
        cropX: track.cropX,
        cropY: track.cropY,
        cropSide: track.cropSide,
        status: 'hazard_alert',
        progress: 1,
        isLoaded: true,
        isFallbackFullScene: track.isFallbackFullScene,
        saliencyScore: track.saliencyScore,
        targetKey: hazard.reasonKey,
        agreementCount: 1,
        smoothedConfidence: latest.confidence,
        response: safeResp,
        source: track.source,
        missedFrames: track.missedFrames,
        triggerHaptic: transitioned ? 'error' : null,
      };
    }

    // 2. Group recent frames by targetKey for consensus lock
    const groups = new Map<string, ScanResponse[]>();
    for (const f of track.buffer) {
      const key = extractTargetKey(f);
      if (!key) continue;
      const arr = groups.get(key);
      if (arr) arr.push(f);
      else groups.set(key, [f]);
    }
    let bestKey: string | undefined;
    let bestFrames: ScanResponse[] = [];
    let bestAvg = -1;
    for (const [k, frames] of groups.entries()) {
      const avg = frames.reduce((s, f) => s + f.confidence, 0) / frames.length;
      if (frames.length > bestFrames.length || (frames.length === bestFrames.length && avg > bestAvg)) {
        bestKey = k;
        bestFrames = frames;
        bestAvg = avg;
      }
    }

    const requiredFrames = immediateLock ? 1 : this.consensusMinCount;
    if (
      bestKey &&
      bestFrames.length >= requiredFrames &&
      bestAvg >= SAFETY_THRESHOLDS.CRAFT_MATCH_MIN
    ) {
      const newest = bestFrames[bestFrames.length - 1]!;
      const roundedAvg = Number(bestAvg.toFixed(4));
      const matchedEntry = lookupEntry(this.entriesById, newest.matchedEntryId);
      const isGear = Boolean(newest.matchedGearId);

      // Rule 2/3/5: re-verify edible whitelist eligibility on averaged confidence >= 0.85
      const canAllowFood =
        !isGear &&
        roundedAvg >= SAFETY_THRESHOLDS.FOOD_SPICE_MATCH_MIN &&
        newest.foodSpiceAllowed &&
        (!matchedEntry ||
          (matchedEntry.entryType === 'plant' &&
            matchedEntry.safetyLabel === 'safe_whitelist' &&
            matchedEntry.edibleWhitelist &&
            !matchedEntry.isProtected &&
            !matchedEntry.isQuarantined));

      const stabilized: ScanResponse = {
        ...newest,
        resolution: 'matched',
        confidence: roundedAvg,
        foodSpiceAllowed: canAllowFood,
        requiresFoodChecklist: canAllowFood,
        requiresManualPartStateSelection: true,
      };
      const transitioned =
        track.lastStatus !== 'locked_match' || track.lastTargetKey !== bestKey;
      track.lastStatus = 'locked_match';
      track.lastTargetKey = bestKey;
      track.lastProgress = 1;
      track.unidStreak = 0;

      return {
        trackId: track.trackId,
        centroidNormX: track.centroidNormX,
        centroidNormY: track.centroidNormY,
        bboxNorm: track.bboxNorm,
        cropX: track.cropX,
        cropY: track.cropY,
        cropSide: track.cropSide,
        status: 'locked_match',
        progress: 1,
        isLoaded: true,
        isFallbackFullScene: track.isFallbackFullScene,
        saliencyScore: track.saliencyScore,
        targetKey: bestKey,
        agreementCount: bestFrames.length,
        smoothedConfidence: roundedAvg,
        response: stabilized,
        source: track.source,
        missedFrames: track.missedFrames,
        triggerHaptic: transitioned ? 'success' : null,
      };
    }

    // 3. Salient out-of-dictionary object handling vs blank-desk suppression
    if (latest.resolution === 'unidentified') {
      if (track.isFallbackFullScene || track.saliencyScore < 0.30) {
        return null; // Empty desk / uniform wall -> show 0 rings
      }
      track.unidStreak += 1;
      if (immediateLock || track.unidStreak >= 2) {
        track.lastStatus = 'locked_unidentified';
        track.lastTargetKey = undefined;
        track.lastProgress = 1;
        return {
          trackId: track.trackId,
          centroidNormX: track.centroidNormX,
          centroidNormY: track.centroidNormY,
          bboxNorm: track.bboxNorm,
          cropX: track.cropX,
          cropY: track.cropY,
          cropSide: track.cropSide,
          status: 'locked_unidentified',
          progress: 1,
          isLoaded: true,
          isFallbackFullScene: false,
          saliencyScore: track.saliencyScore,
          agreementCount: track.unidStreak,
          smoothedConfidence: latest.confidence,
          response: {
            ...latest,
            foodSpiceAllowed: false,
            requiresFoodChecklist: false,
            requiresManualPartStateSelection: true,
          },
          source: track.source,
          missedFrames: track.missedFrames,
          triggerHaptic: null,
        };
      }
      track.lastStatus = 'loading';
      track.lastProgress = 0.42;
      return {
        trackId: track.trackId,
        centroidNormX: track.centroidNormX,
        centroidNormY: track.centroidNormY,
        bboxNorm: track.bboxNorm,
        cropX: track.cropX,
        cropY: track.cropY,
        cropSide: track.cropSide,
        status: 'loading',
        progress: 0.42,
        isLoaded: false,
        isFallbackFullScene: false,
        saliencyScore: track.saliencyScore,
        agreementCount: 1,
        smoothedConfidence: latest.confidence,
        response: latest,
        source: track.source,
        missedFrames: track.missedFrames,
        triggerHaptic: null,
      };
    }

    // 4. In-progress loading state (`matched` waiting for 2nd agreeing frame, or `low_confidence`)
    track.unidStreak = 0;
    const progress = latest.resolution === 'matched' ? 0.52 : 0.38;
    track.lastStatus = 'loading';
    track.lastTargetKey = bestKey;
    track.lastProgress = progress;

    return {
      trackId: track.trackId,
      centroidNormX: track.centroidNormX,
      centroidNormY: track.centroidNormY,
      bboxNorm: track.bboxNorm,
      cropX: track.cropX,
      cropY: track.cropY,
      cropSide: track.cropSide,
      status: 'loading',
      progress,
      isLoaded: false,
      isFallbackFullScene: track.isFallbackFullScene,
      saliencyScore: track.saliencyScore,
      targetKey: bestKey,
      agreementCount: bestFrames.length,
      smoothedConfidence: bestAvg > 0 ? Number(bestAvg.toFixed(4)) : latest.confidence,
      response: {
        ...latest,
        foodSpiceAllowed: false,
        requiresFoodChecklist: false,
        requiresManualPartStateSelection: true,
      },
      source: track.source,
      missedFrames: track.missedFrames,
      triggerHaptic: null,
    };
  }

  private mergeFrameDetections(
    detections: readonly MultiObjectFrameDetection[],
  ): MultiObjectFrameDetection[] {
    if (detections.length <= 1) return [...detections];

    const annotated = detections.map((det) => {
      const meta = resolveMergeTargetKey(det.response, this.entriesById);
      return { det, key: meta.key, isHazard: meta.isHazard };
    });

    // Anchor clusters on hazard alerts first, then keyed matches, then highest confidence / saliency.
    annotated.sort((a, b) => {
      if (a.isHazard !== b.isHazard) return a.isHazard ? -1 : 1;
      const aHasKey = Boolean(a.key);
      const bHasKey = Boolean(b.key);
      if (aHasKey !== bHasKey) return aHasKey ? -1 : 1;
      if (a.det.response.confidence !== b.det.response.confidence) {
        return b.det.response.confidence - a.det.response.confidence;
      }
      return b.det.region.saliencyScore - a.det.region.saliencyScore;
    });

    interface Cluster {
      anchor: MultiObjectFrameDetection;
      key?: string;
      isHazard: boolean;
      bboxNorm: ProposedObjectRegion['bboxNorm'];
      weightSum: number;
      wxSum: number;
      wySum: number;
      saliencyScore: number;
      areaRatio: number;
      mergedShifted: boolean;
    }

    const clusters: Cluster[] = [];
    for (const item of annotated) {
      const { det, key, isHazard } = item;
      const r = det.region;
      const w = key
        ? Math.max(0.01, det.response.confidence)
        : Math.max(0.01, det.region.saliencyScore);

      let target: Cluster | undefined;
      let mergeReason: 'same_key' | 'spatial_dedup' | null = null;
      for (const c of clusters) {
        const cx = c.wxSum / c.weightSum;
        const cy = c.wySum / c.weightSum;
        const dist = Math.hypot(r.centroidNormX - cx, r.centroidNormY - cy);
        const iou = computeBboxIou(r.bboxNorm, c.bboxNorm);
        if (key && c.key === key) {
          if (dist <= this.getSameTargetMergeDistance(key) || iou >= this.sameTargetMergeIou) {
            target = c;
            mergeReason = 'same_key';
            break;
          }
        } else if (!key || !c.key) {
          if (dist <= SPATIAL_DEDUP_DISTANCE || iou >= SPATIAL_DEDUP_IOU) {
            target = c;
            mergeReason = 'spatial_dedup';
            break;
          }
        }
      }

      if (target) {
        if (mergeReason === 'same_key' || (!key && !target.key)) {
          target.bboxNorm = unionBboxNorm(target.bboxNorm, r.bboxNorm);
          target.weightSum += w;
          target.wxSum += r.centroidNormX * w;
          target.wySum += r.centroidNormY * w;
          target.saliencyScore = Math.max(target.saliencyScore, r.saliencyScore);
          target.areaRatio = Math.max(target.areaRatio, r.areaRatio);
          target.mergedShifted = true;
        }
        // Never let a non-hazard overwrite a hazard anchor (defensive invariant).
        if (isHazard && !target.isHazard) {
          target.anchor = det;
          target.key = key;
          target.isHazard = true;
          target.mergedShifted = true;
        }
      } else {
        clusters.push({
          anchor: det,
          key,
          isHazard,
          bboxNorm: r.bboxNorm,
          weightSum: w,
          wxSum: r.centroidNormX * w,
          wySum: r.centroidNormY * w,
          saliencyScore: r.saliencyScore,
          areaRatio: r.areaRatio,
          mergedShifted: false,
        });
      }
    }

    return clusters.map((c) => {
      if (!c.mergedShifted) {
        return c.anchor;
      }
      return {
        region: {
          ...c.anchor.region,
          centroidNormX: Number((c.wxSum / c.weightSum).toFixed(4)),
          centroidNormY: Number((c.wySum / c.weightSum).toFixed(4)),
          bboxNorm: c.bboxNorm,
          saliencyScore: c.saliencyScore,
          areaRatio: c.areaRatio,
        },
        response: c.anchor.response,
      };
    });
  }

  private rankTrackStatus(state: TrackedObjectState | undefined): number {
    if (!state) return -1;
    if (state.status === 'hazard_alert') return 30;
    if (state.status === 'locked_match') return 20;
    if (state.status === 'loading') return 10;
    return 5;
  }

  private compareTrackPriority(a: InternalTrack, b: InternalTrack): number {
    const ra = this.rankTrackStatus(a.state);
    const rb = this.rankTrackStatus(b.state);
    if (ra !== rb) return rb - ra;
    if (a.missedFrames !== b.missedFrames) return a.missedFrames - b.missedFrames;
    const aHasKey = Boolean(a.state?.targetKey);
    const bHasKey = Boolean(b.state?.targetKey);
    if (aHasKey !== bHasKey) return aHasKey ? -1 : 1;
    const ca = a.state?.smoothedConfidence ?? 0;
    const cb = b.state?.smoothedConfidence ?? 0;
    if (aHasKey && ca !== cb) return cb - ca;
    if (a.saliencyScore !== b.saliencyScore) return b.saliencyScore - a.saliencyScore;
    return cb - ca;
  }

  private mergeDuplicateActiveTracks(): void {
    if (this.tracks.length <= 1) return;

    const ordered = [...this.tracks].sort((a, b) => this.compareTrackPriority(a, b));

    interface TrackCluster {
      primary: InternalTrack;
      key?: string;
      weightSum: number;
      wxSum: number;
      wySum: number;
    }

    const kept: TrackCluster[] = [];
    for (const tr of ordered) {
      const st = tr.state;
      const key = st?.targetKey;
      const w = key
        ? Math.max(0.01, st?.smoothedConfidence ?? 0.01)
        : Math.max(0.01, tr.saliencyScore);

      let match: TrackCluster | undefined;
      let mergeReason: 'same_key' | 'spatial_dedup' | null = null;
      if (st) {
        for (const c of kept) {
          const cState = c.primary.state;
          if (!cState) continue;
          const cx = c.wxSum / c.weightSum;
          const cy = c.wySum / c.weightSum;
          const dist = Math.hypot(tr.centroidNormX - cx, tr.centroidNormY - cy);
          const iou = computeBboxIou(tr.bboxNorm, c.primary.bboxNorm);
          if (key && c.key === key) {
            if (dist <= this.getSameTargetMergeDistance(key) || iou >= this.sameTargetMergeIou) {
              match = c;
              mergeReason = 'same_key';
              break;
            }
          } else {
            const atLeastOneUnkeyed = !key || !c.key;
            const loadingOverlapsLocked =
              st.status === 'loading' &&
              (cState.status === 'locked_match' || cState.status === 'hazard_alert');
            if (
              (atLeastOneUnkeyed || loadingOverlapsLocked) &&
              (dist <= SPATIAL_DEDUP_DISTANCE || iou >= SPATIAL_DEDUP_IOU)
            ) {
              match = c;
              mergeReason = 'spatial_dedup';
              break;
            }
          }
        }
      }

      if (match && match.primary.state && st) {
        const p = match.primary;
        const pState = match.primary.state;
        const haptic =
          pState.triggerHaptic === 'error' || st.triggerHaptic === 'error'
            ? 'error'
            : pState.triggerHaptic;
        if (mergeReason === 'same_key' || (!key && !match.key)) {
          p.bboxNorm = unionBboxNorm(p.bboxNorm, tr.bboxNorm);
          p.saliencyScore = Math.max(p.saliencyScore, tr.saliencyScore);
          p.missedFrames = Math.min(p.missedFrames, tr.missedFrames);
          match.weightSum += w;
          match.wxSum += tr.centroidNormX * w;
          match.wySum += tr.centroidNormY * w;
          const mergedCx = Number((match.wxSum / match.weightSum).toFixed(4));
          const mergedCy = Number((match.wySum / match.weightSum).toFixed(4));
          p.centroidNormX = mergedCx;
          p.centroidNormY = mergedCy;
          p.state = {
            ...pState,
            centroidNormX: mergedCx,
            centroidNormY: mergedCy,
            bboxNorm: p.bboxNorm,
            saliencyScore: p.saliencyScore,
            missedFrames: p.missedFrames,
            triggerHaptic: haptic,
          };
        } else if (haptic !== pState.triggerHaptic) {
          p.state = {
            ...pState,
            triggerHaptic: haptic,
          };
        }
      } else {
        kept.push({
          primary: tr,
          key,
          weightSum: w,
          wxSum: tr.centroidNormX * w,
          wySum: tr.centroidNormY * w,
        });
      }
    }

    const keptIds = new Set(kept.map((c) => c.primary.trackId));
    this.tracks = this.tracks.filter((tr) => keptIds.has(tr.trackId));
  }

  private pruneExcessTracks(): void {
    if (this.tracks.length <= this.maxActiveTracks) return;
    const ranked = [...this.tracks].sort((a, b) => this.compareTrackPriority(a, b));
    const keptIds = new Set(ranked.slice(0, this.maxActiveTracks).map((tr) => tr.trackId));
    this.tracks = this.tracks.filter((tr) => keptIds.has(tr.trackId));
  }

  pushFrame(
    detections: readonly MultiObjectFrameDetection[],
    options?: { immediateLock?: boolean },
  ): TrackedObjectState[] {
    const immediateLock = Boolean(options?.immediateLock);
    const mergedDetections = this.mergeFrameDetections(detections);
    const matchedTrackIds = new Set<string>();

    for (const det of mergedDetections) {
      const r = det.region;
      // Find nearest unmatched track within `maxMatchDistance`
      let bestTrack: InternalTrack | null = null;
      let bestDist = this.maxMatchDistance;
      for (const tr of this.tracks) {
        if (matchedTrackIds.has(tr.trackId)) continue;
        const d = Math.hypot(
          r.centroidNormX - tr.centroidNormX,
          r.centroidNormY - tr.centroidNormY,
        );
        if (d <= bestDist) {
          bestDist = d;
          bestTrack = tr;
        }
      }

      if (bestTrack) {
        matchedTrackIds.add(bestTrack.trackId);
        bestTrack.centroidNormX = Number(
          (this.emaAlpha * r.centroidNormX + (1 - this.emaAlpha) * bestTrack.centroidNormX).toFixed(4),
        );
        bestTrack.centroidNormY = Number(
          (this.emaAlpha * r.centroidNormY + (1 - this.emaAlpha) * bestTrack.centroidNormY).toFixed(4),
        );
        bestTrack.bboxNorm = r.bboxNorm;
        bestTrack.cropX = r.cropX;
        bestTrack.cropY = r.cropY;
        bestTrack.cropSide = r.cropSide;
        bestTrack.isFallbackFullScene = r.isFallbackFullScene;
        bestTrack.saliencyScore = r.saliencyScore;
        bestTrack.missedFrames = 0;
        bestTrack.source = 'tier1';
        bestTrack.buffer.push(det.response);
        if (bestTrack.buffer.length > this.windowSize) bestTrack.buffer.shift();
      } else {
        const newTrack: InternalTrack = {
          trackId: `obj_${this.nextId++}`,
          centroidNormX: r.centroidNormX,
          centroidNormY: r.centroidNormY,
          bboxNorm: r.bboxNorm,
          cropX: r.cropX,
          cropY: r.cropY,
          cropSide: r.cropSide,
          isFallbackFullScene: r.isFallbackFullScene,
          saliencyScore: r.saliencyScore,
          buffer: [det.response],
          missedFrames: 0,
          lastStatus: 'loading',
          lastProgress: 0,
          unidStreak: 0,
          source: 'tier1',
        };
        matchedTrackIds.add(newTrack.trackId);
        this.tracks.push(newTrack);
        bestTrack = newTrack;
      }

      const nextState = this.evaluateTrack(bestTrack, det.response, immediateLock);
      bestTrack.state = nextState ?? undefined;
    }

    // Age & expire unseen tracks (fast-expire transient loading / unidentified tracks)
    const alive: InternalTrack[] = [];
    for (const tr of this.tracks) {
      if (!matchedTrackIds.has(tr.trackId)) {
        tr.missedFrames += 1;
        const status = tr.state?.status ?? tr.lastStatus;
        const isLoading = status === 'loading';
        const isUnidentified = status === 'locked_unidentified';
        if (isLoading && tr.buffer.length === 1 && tr.missedFrames >= 1) continue;
        if ((isLoading || isUnidentified) && tr.missedFrames > 1) continue;
        if (tr.missedFrames > this.maxMissedFrames) continue;
        if (tr.state) {
          tr.state = { ...tr.state, missedFrames: tr.missedFrames, triggerHaptic: null };
        }
      }
      alive.push(tr);
    }
    this.tracks = alive;

    // Deduplicate active tracks and enforce maxActiveTracks cap
    this.mergeDuplicateActiveTracks();
    this.pruneExcessTracks();

    return this.tracks
      .map((t) => t.state)
      .filter((s): s is TrackedObjectState => s !== undefined);
  }

  /**
   * Merge a Tier-2 LAN server verification result into the matching spatial track.
   * Immediately locks `hazard_alert` on fungi/toxic responses or upgrades a match cleanly.
   */
  mergeServerVerification(
    centroidNormX: number,
    centroidNormY: number,
    serverResp: ScanResponse,
    crop?: { cropX: number; cropY: number; cropSide: number },
  ): TrackedObjectState[] {
    let bestTrack: InternalTrack | null = null;
    let bestDist = this.maxMatchDistance * 1.4;
    for (const tr of this.tracks) {
      const d = Math.hypot(
        centroidNormX - tr.centroidNormX,
        centroidNormY - tr.centroidNormY,
      );
      if (d <= bestDist) {
        bestDist = d;
        bestTrack = tr;
      }
    }

    let preservedLocalHazard = false;
    let effectiveResp = serverResp;

    if (!bestTrack) {
      const hazard = checkHazard(serverResp, this.entriesById);
      if (!hazard.isHazard && serverResp.resolution === 'unidentified') {
        return this.tracks
          .map((t) => t.state)
          .filter((s): s is TrackedObjectState => s !== undefined);
      }
      bestTrack = {
        trackId: `obj_${this.nextId++}`,
        centroidNormX,
        centroidNormY,
        bboxNorm: { x: Math.max(0, centroidNormX - 0.15), y: Math.max(0, centroidNormY - 0.15), width: 0.3, height: 0.3 },
        cropX: crop?.cropX ?? 0,
        cropY: crop?.cropY ?? 0,
        cropSide: crop?.cropSide ?? 0,
        isFallbackFullScene: false,
        saliencyScore: 0.6,
        buffer: [serverResp],
        missedFrames: 0,
        lastStatus: 'loading',
        lastProgress: 0,
        unidStreak: 0,
        source: 'tier2',
      };
      this.tracks.push(bestTrack);
    } else {
      const priorResp = bestTrack.state?.response ?? bestTrack.buffer[bestTrack.buffer.length - 1];
      if (priorResp) {
        const merged = mergeTier1AndTier2Responses(priorResp, serverResp, this.entriesById ?? {});
        effectiveResp = merged.response;
        preservedLocalHazard = merged.preservedLocalHazard;
      }
      if (bestTrack.cropSide === 0 && crop && crop.cropSide > 0) {
        bestTrack.cropX = crop.cropX;
        bestTrack.cropY = crop.cropY;
        bestTrack.cropSide = crop.cropSide;
      }
      bestTrack.source = preservedLocalHazard ? bestTrack.source : 'tier2';
      bestTrack.buffer = [effectiveResp];
    }

    const wasHazardAlert = bestTrack.state?.status === 'hazard_alert';
    const nextState = this.evaluateTrack(bestTrack, effectiveResp, true);
    if (wasHazardAlert && preservedLocalHazard && bestTrack.state) {
      bestTrack.state = {
        ...bestTrack.state,
        status: 'hazard_alert',
        response: {
          ...effectiveResp,
          foodSpiceAllowed: false,
          requiresFoodChecklist: false,
          requiresManualPartStateSelection: true,
        },
        source: bestTrack.source,
      };
      bestTrack.lastStatus = 'hazard_alert';
    } else if (nextState) {
      bestTrack.state = { ...nextState, source: preservedLocalHazard ? bestTrack.source : 'tier2' };
    }
    this.mergeDuplicateActiveTracks();
    this.pruneExcessTracks();
    return this.tracks
      .map((t) => t.state)
      .filter((s): s is TrackedObjectState => s !== undefined);
  }
}
