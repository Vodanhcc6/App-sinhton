import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  ACADEMIC_SCAN_DISCLAIMER_VI,
  CURATED_CATALOG_ENTRIES,
  RealtimeHudSmoother,
  type ScanResponse,
} from '../index';

const ENTRIES_MAP = new Map(CURATED_CATALOG_ENTRIES.map((e) => [e.id, e]));

function makeScanResponse(overrides: Partial<ScanResponse>): ScanResponse {
  return {
    requestId: 'req-1',
    imageSha256: 'abc123',
    resolution: 'unidentified',
    confidence: 0.2,
    candidates: [],
    foodSpiceAllowed: false,
    requiresFoodChecklist: false,
    requiresManualPartStateSelection: true,
    warningsVi: [],
    disclaimerVi: ACADEMIC_SCAN_DISCLAIMER_VI,
    emergencyNumber: '112',
    cacheHit: false,
    provider: 'local_model_harness',
    analyzedAt: '2026-12-19T16:40:00Z',
    ...overrides,
  };
}

describe('RealtimeHudSmoother', () => {
  it('triggers immediate 0-latency hazard_alert on blocked_fungi and only buzzes on transition', () => {
    const smoother = new RealtimeHudSmoother({ entriesById: ENTRIES_MAP });
    const fungiFrame = makeScanResponse({
      resolution: 'blocked_fungi',
      confidence: 0.72,
      foodSpiceAllowed: true, // smoother must clamp back to false defensively
      warningsVi: ['CẢNH BÁO NẤM HOANG DÃ'],
    });

    const first = smoother.pushFrame(fungiFrame);
    assert.equal(first.hudStatus, 'hazard_alert');
    assert.equal(first.isLockedOn, true);
    assert.equal(first.triggerHaptic, 'error');
    assert.equal(first.activeResponse?.foodSpiceAllowed, false);

    // Consecutive identical hazard frame must not re-fire haptic vibration
    const second = smoother.pushFrame(fungiFrame);
    assert.equal(second.hudStatus, 'hazard_alert');
    assert.equal(second.triggerHaptic, null);
  });

  it('triggers immediate hazard_alert on a single toxic plant match >= 0.65', () => {
    const smoother = new RealtimeHudSmoother({ entriesById: ENTRIES_MAP });
    const toxicFrame = makeScanResponse({
      resolution: 'matched',
      confidence: 0.81,
      matchedEntryId: 'gelsemium_elegans',
      candidates: [
        {
          entryId: 'gelsemium_elegans',
          confidence: 0.81,
          provider: 'local_model_harness',
          entryType: 'plant',
          safetyLabel: 'toxic',
        },
      ],
    });

    const state = smoother.pushFrame(toxicFrame);
    assert.equal(state.hudStatus, 'hazard_alert');
    assert.equal(state.isLockedOn, true);
    assert.equal(state.triggerHaptic, 'error');
    assert.equal(state.activeResponse?.foodSpiceAllowed, false);
  });

  it('suppresses single-frame flicker and locks on at 2-of-3 frame consensus', () => {
    const smoother = new RealtimeHudSmoother({ entriesById: ENTRIES_MAP });
    const lemongrass1 = makeScanResponse({
      resolution: 'matched',
      confidence: 0.78,
      matchedEntryId: 'cymbopogon_citratus',
      foodSpiceAllowed: false,
    });
    const flicker = makeScanResponse({
      resolution: 'matched',
      confidence: 0.66,
      matchedEntryId: 'imperata_cylindrica',
    });
    const lemongrass2 = makeScanResponse({
      resolution: 'matched',
      confidence: 0.94,
      matchedEntryId: 'cymbopogon_citratus',
      foodSpiceAllowed: true,
      requiresFoodChecklist: true,
    });

    // Frame 1: only 1/3 -> focusing_low_confidence (not locked yet)
    const s1 = smoother.pushFrame(lemongrass1);
    assert.equal(s1.hudStatus, 'focusing_low_confidence');
    assert.equal(s1.isLockedOn, false);
    assert.equal(s1.triggerHaptic, null);

    // Frame 2: conflicting species -> still not locked
    const s2 = smoother.pushFrame(flicker);
    assert.equal(s2.hudStatus, 'focusing_low_confidence');
    assert.equal(s2.isLockedOn, false);

    // Frame 3: 2/3 agree on cymbopogon_citratus with avg = (0.78 + 0.94)/2 = 0.86 >= 0.85
    const s3 = smoother.pushFrame(lemongrass2);
    assert.equal(s3.hudStatus, 'locked_match');
    assert.equal(s3.isLockedOn, true);
    assert.equal(s3.smoothedConfidence, 0.86);
    assert.equal(s3.agreementCount, 2);
    assert.equal(s3.activeResponse?.matchedEntryId, 'cymbopogon_citratus');
    assert.equal(s3.activeResponse?.foodSpiceAllowed, true);
    assert.equal(s3.activeResponse?.requiresFoodChecklist, true);
    assert.equal(s3.triggerHaptic, 'success');
  });

  it('denies foodSpiceAllowed when averaged confidence falls below 0.85 even if latest frame >= 0.85', () => {
    const smoother = new RealtimeHudSmoother({ entriesById: ENTRIES_MAP });
    smoother.pushFrame(
      makeScanResponse({
        resolution: 'matched',
        confidence: 0.72,
        matchedEntryId: 'cymbopogon_citratus',
        foodSpiceAllowed: false,
      }),
    );
    const s2 = smoother.pushFrame(
      makeScanResponse({
        resolution: 'matched',
        confidence: 0.88,
        matchedEntryId: 'cymbopogon_citratus',
        foodSpiceAllowed: true,
        requiresFoodChecklist: true,
      }),
    );
    // avg = 0.80 -> locked for craft/reference, NOT unlocked for food_spice!
    assert.equal(s2.hudStatus, 'locked_match');
    assert.equal(s2.smoothedConfidence, 0.8);
    assert.equal(s2.activeResponse?.foodSpiceAllowed, false);
    assert.equal(s2.activeResponse?.requiresFoodChecklist, false);
  });

  it('clears buffer cleanly on reset()', () => {
    const smoother = new RealtimeHudSmoother({ entriesById: ENTRIES_MAP });
    smoother.pushFrame(
      makeScanResponse({
        resolution: 'matched',
        confidence: 0.9,
        matchedGearId: 'dao_gam',
      }),
    );
    smoother.reset();
    const afterReset = smoother.pushFrame(
      makeScanResponse({
        resolution: 'unidentified',
        confidence: 0.12,
      }),
    );
    assert.equal(afterReset.hudStatus, 'scanning');
    assert.equal(afterReset.windowCount, 1);
    assert.equal(afterReset.activeResponse, null);
  });

  it('clears immediately back to scanning on an unidentified OOD desk frame after a single hazard frame', () => {
    const smoother = new RealtimeHudSmoother({ entriesById: ENTRIES_MAP });
    const h1 = smoother.pushFrame(
      makeScanResponse({
        resolution: 'blocked_fungi',
        confidence: 0.84,
        warningsVi: ['CẢNH BÁO NẤM HOANG DÃ'],
      }),
    );
    assert.equal(h1.hudStatus, 'hazard_alert');

    const nextDesk = smoother.pushFrame(
      makeScanResponse({
        resolution: 'unidentified',
        confidence: 0.08,
        candidates: [],
      }),
    );
    assert.equal(nextDesk.hudStatus, 'scanning');
    assert.equal(nextDesk.activeResponse, null);
    assert.equal(nextDesk.isLockedOn, false);
  });
});
