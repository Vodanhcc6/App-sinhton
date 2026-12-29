/**
 * Real-time HUD temporal smoother for Hybrid Tier-1 on-device camera scanning.
 *
 * Enforces Safety Rules 2, 3, and 4 on continuous camera frames:
 * - Immediate 0-latency alert override on ANY `blocked_fungi` or high-confidence `toxic` frame.
 * - Rolling consensus window (default 2 of last 3 frames) to eliminate single-frame label flicker.
 * - Food/spice eligibility is re-evaluated against averaged confidence (>= 0.85) on lock-on.
 * - Never auto-adds scanned items to loadout; `requiresManualPartStateSelection` stays `true`.
 */

import {
  SAFETY_THRESHOLDS,
  type CatalogEntry,
  type ScanResponse,
} from '../index';

export type RealtimeHudStatus =
  | 'scanning'
  | 'focusing_low_confidence'
  | 'locked_match'
  | 'hazard_alert';

export interface RealtimeHudSmootherOptions {
  /** Number of recent frames retained in the rolling buffer. Default: 3. */
  windowSize?: number;
  /** Minimum frames agreeing on the same target to lock on. Default: 2. */
  consensusMinCount?: number;
  /** Optional catalog lookup so `toxic` hazards trigger instant 1-frame alerts. */
  entriesById?: ReadonlyMap<string, CatalogEntry> | Readonly<Record<string, CatalogEntry>>;
}

export interface RealtimeHudState {
  hudStatus: RealtimeHudStatus;
  /** Stabilized response (or immediate hazard response) suitable for HUD display. */
  activeResponse: ScanResponse | null;
  /** Averaged confidence of the agreed target (or raw confidence on immediate hazard). */
  smoothedConfidence: number;
  /** Agreed target key (`entry:<id>` or `gear:<id>`), if any. */
  targetKey?: string;
  /** Number of frames in current window agreeing on `targetKey`. */
  agreementCount: number;
  /** Number of frames currently buffered (0..windowSize). */
  windowCount: number;
  /** True when HUD is locked on a stable match or immediate hazard. */
  isLockedOn: boolean;
  /** Non-null only on transition into a hazard or new locked match (prevents buzz spam). */
  triggerHaptic: 'error' | 'success' | null;
}

function lookupEntry(
  entriesById: RealtimeHudSmootherOptions['entriesById'],
  entryId: string | undefined,
): CatalogEntry | undefined {
  if (!entriesById || !entryId) return undefined;
  if (entriesById instanceof Map) {
    return entriesById.get(entryId);
  }
  return (entriesById as Readonly<Record<string, CatalogEntry>>)[entryId];
}

function extractTargetKey(response: ScanResponse): string | undefined {
  if (response.resolution === 'blocked_fungi' || response.resolution === 'unidentified') {
    return undefined;
  }
  if (response.matchedGearId) {
    return `gear:${response.matchedGearId}`;
  }
  if (response.matchedEntryId) {
    return `entry:${response.matchedEntryId}`;
  }
  const topCandidate = response.candidates[0];
  if (topCandidate?.matchedGearId) {
    return `gear:${topCandidate.matchedGearId}`;
  }
  if (topCandidate?.entryId) {
    return `entry:${topCandidate.entryId}`;
  }
  return undefined;
}

function isImmediateHazard(
  response: ScanResponse,
  entriesById: RealtimeHudSmootherOptions['entriesById'],
): { isHazard: boolean; reasonKey?: string } {
  // Rule 3: ANY fungi signal must alert immediately (0 frame delay)
  if (response.resolution === 'blocked_fungi') {
    return { isHazard: true, reasonKey: 'hazard:blocked_fungi' };
  }

  // Rule 4: ANY matched toxic plant at craft threshold or above must alert immediately
  if (response.confidence >= SAFETY_THRESHOLDS.CRAFT_MATCH_MIN) {
    const matchedEntry = lookupEntry(entriesById, response.matchedEntryId);
    if (matchedEntry?.safetyLabel === 'toxic') {
      return { isHazard: true, reasonKey: `hazard:toxic:${matchedEntry.id}` };
    }
    const topCandidate = response.candidates[0];
    if (
      topCandidate &&
      topCandidate.confidence >= SAFETY_THRESHOLDS.CRAFT_MATCH_MIN &&
      topCandidate.safetyLabel === 'toxic'
    ) {
      return {
        isHazard: true,
        reasonKey: `hazard:toxic:${topCandidate.entryId ?? 'unknown'}`,
      };
    }
  }

  return { isHazard: false };
}

export class RealtimeHudSmoother {
  private readonly windowSize: number;
  private readonly consensusMinCount: number;
  private entriesById: RealtimeHudSmootherOptions['entriesById'];
  private buffer: ScanResponse[] = [];
  private lastStatus: RealtimeHudStatus = 'scanning';
  private lastTargetKey: string | undefined;

  constructor(options: RealtimeHudSmootherOptions = {}) {
    this.windowSize = Math.max(1, options.windowSize ?? 3);
    this.consensusMinCount = Math.max(1, Math.min(this.windowSize, options.consensusMinCount ?? 2));
    this.entriesById = options.entriesById;
  }

  setEntriesById(entriesById: RealtimeHudSmootherOptions['entriesById']): void {
    this.entriesById = entriesById;
  }

  reset(): void {
    this.buffer = [];
    this.lastStatus = 'scanning';
    this.lastTargetKey = undefined;
  }

  pushFrame(response: ScanResponse): RealtimeHudState {
    this.buffer.push(response);
    if (this.buffer.length > this.windowSize) {
      this.buffer.shift();
    }

    // 1. Immediate 0-latency hazard override (fungi / toxic)
    const hazardCheck = isImmediateHazard(response, this.entriesById);
    if (hazardCheck.isHazard) {
      const transitioned =
        this.lastStatus !== 'hazard_alert' || this.lastTargetKey !== hazardCheck.reasonKey;
      this.lastStatus = 'hazard_alert';
      this.lastTargetKey = hazardCheck.reasonKey;

      return {
        hudStatus: 'hazard_alert',
        activeResponse: {
          ...response,
          foodSpiceAllowed: false,
          requiresFoodChecklist: false,
          requiresManualPartStateSelection: true,
        },
        smoothedConfidence: response.confidence,
        targetKey: hazardCheck.reasonKey,
        agreementCount: 1,
        windowCount: this.buffer.length,
        isLockedOn: true,
        triggerHaptic: transitioned ? 'error' : null,
      };
    }

    // 2. Group recent non-hazard frames by targetKey
    const groups = new Map<string, ScanResponse[]>();
    for (const frame of this.buffer) {
      const key = extractTargetKey(frame);
      if (!key) continue;
      const list = groups.get(key);
      if (list) {
        list.push(frame);
      } else {
        groups.set(key, [frame]);
      }
    }

    let bestKey: string | undefined;
    let bestFrames: ScanResponse[] = [];
    let bestAvgConfidence = -1;

    for (const [key, frames] of groups.entries()) {
      const avgConf = frames.reduce((acc, f) => acc + f.confidence, 0) / frames.length;
      if (
        frames.length > bestFrames.length ||
        (frames.length === bestFrames.length && avgConf > bestAvgConfidence)
      ) {
        bestKey = key;
        bestFrames = frames;
        bestAvgConfidence = avgConf;
      }
    }

    // 3. Consensus lock-on (>= consensusMinCount frames agree & mean confidence >= 0.65)
    if (
      bestKey &&
      bestFrames.length >= this.consensusMinCount &&
      bestAvgConfidence >= SAFETY_THRESHOLDS.CRAFT_MATCH_MIN
    ) {
      const latest = bestFrames[bestFrames.length - 1]!;
      const roundedAvg = Number(bestAvgConfidence.toFixed(4));
      const matchedEntry = lookupEntry(this.entriesById, latest.matchedEntryId);
      const isGearMatch = Boolean(latest.matchedGearId);

      // Re-verify Rule 2/3/5 food_spice eligibility on the AVERAGED confidence
      const canAllowFoodSpice =
        !isGearMatch &&
        roundedAvg >= SAFETY_THRESHOLDS.FOOD_SPICE_MATCH_MIN &&
        latest.foodSpiceAllowed &&
        (!matchedEntry ||
          (matchedEntry.entryType === 'plant' &&
            matchedEntry.safetyLabel === 'safe_whitelist' &&
            matchedEntry.edibleWhitelist &&
            !matchedEntry.isProtected &&
            !matchedEntry.isQuarantined));

      const stabilized: ScanResponse = {
        ...latest,
        resolution: 'matched',
        confidence: roundedAvg,
        foodSpiceAllowed: canAllowFoodSpice,
        requiresFoodChecklist: canAllowFoodSpice,
        requiresManualPartStateSelection: true,
      };

      const transitioned =
        this.lastStatus !== 'locked_match' || this.lastTargetKey !== bestKey;
      this.lastStatus = 'locked_match';
      this.lastTargetKey = bestKey;

      return {
        hudStatus: 'locked_match',
        activeResponse: stabilized,
        smoothedConfidence: roundedAvg,
        targetKey: bestKey,
        agreementCount: bestFrames.length,
        windowCount: this.buffer.length,
        isLockedOn: true,
        triggerHaptic: transitioned ? 'success' : null,
      };
    }

    // 4. Focusing / low-confidence hint (mean in [0.45, 0.65) or single-frame >= 0.45)
    const effectiveConfidence = bestAvgConfidence > 0 ? bestAvgConfidence : response.confidence;
    if (effectiveConfidence >= SAFETY_THRESHOLDS.UNIDENTIFIED_MAX) {
      this.lastStatus = 'focusing_low_confidence';
      this.lastTargetKey = bestKey;
      const representative = bestFrames[bestFrames.length - 1] ?? response;

      return {
        hudStatus: 'focusing_low_confidence',
        activeResponse: {
          ...representative,
          resolution: 'low_confidence',
          confidence: Number(effectiveConfidence.toFixed(4)),
          foodSpiceAllowed: false,
          requiresFoodChecklist: false,
          requiresManualPartStateSelection: true,
        },
        smoothedConfidence: Number(effectiveConfidence.toFixed(4)),
        targetKey: bestKey,
        agreementCount: bestFrames.length,
        windowCount: this.buffer.length,
        isLockedOn: false,
        triggerHaptic: null,
      };
    }

    // 5. Scanning (insufficient signal)
    this.lastStatus = 'scanning';
    this.lastTargetKey = undefined;
    return {
      hudStatus: 'scanning',
      activeResponse: null,
      smoothedConfidence: Math.max(0, Number(response.confidence.toFixed(4))),
      agreementCount: 0,
      windowCount: this.buffer.length,
      isLockedOn: false,
      triggerHaptic: null,
    };
  }
}
