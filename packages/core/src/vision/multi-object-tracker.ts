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
  emaAlpha?: number;
  maxMissedFrames?: number;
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

export class MultiObjectSpatialTracker {
  private readonly windowSize: number;
  private readonly consensusMinCount: number;
  private readonly maxMatchDistance: number;
  private readonly emaAlpha: number;
  private readonly maxMissedFrames: number;
  private entriesById: MultiObjectTrackerOptions['entriesById'];
  private tracks: InternalTrack[] = [];
  private nextId = 1;

  constructor(options: MultiObjectTrackerOptions = {}) {
    this.windowSize = Math.max(1, options.windowSize ?? 3);
    this.consensusMinCount = Math.max(1, Math.min(this.windowSize, options.consensusMinCount ?? 2));
    this.maxMatchDistance = options.maxMatchDistance ?? 0.22;
    this.emaAlpha = options.emaAlpha ?? 0.60;
    this.maxMissedFrames = options.maxMissedFrames ?? 2;
    this.entriesById = options.entriesById;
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

  pushFrame(
    detections: readonly MultiObjectFrameDetection[],
    options?: { immediateLock?: boolean },
  ): TrackedObjectState[] {
    const immediateLock = Boolean(options?.immediateLock);
    const matchedTrackIds = new Set<string>();

    for (const det of detections) {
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

    // Age & expire unseen tracks
    const alive: InternalTrack[] = [];
    for (const tr of this.tracks) {
      if (!matchedTrackIds.has(tr.trackId)) {
        tr.missedFrames += 1;
        if (tr.missedFrames > this.maxMissedFrames) continue;
        if (tr.state) {
          tr.state = { ...tr.state, missedFrames: tr.missedFrames, triggerHaptic: null };
        }
      }
      alive.push(tr);
    }
    this.tracks = alive;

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
        cropX: 0,
        cropY: 0,
        cropSide: 0,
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
      bestTrack.source = 'tier2';
      bestTrack.buffer = [serverResp];
    }

    const nextState = this.evaluateTrack(bestTrack, serverResp, true);
    if (nextState) {
      bestTrack.state = { ...nextState, source: 'tier2' };
    }
    return this.tracks
      .map((t) => t.state)
      .filter((s): s is TrackedObjectState => s !== undefined);
  }
}
