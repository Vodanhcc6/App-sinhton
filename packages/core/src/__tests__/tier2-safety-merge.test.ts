import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import {
  CURATED_CATALOG_ENTRIES,
  MultiObjectSpatialTracker,
  evaluateScanSafetyGates,
  mergeTier1AndTier2Responses,
  type CatalogEntry,
  type ScanResponse,
} from '../index';

const BY_ID = new Map(CURATED_CATALOG_ENTRIES.map((e) => [e.id, e]));

function pickEntry(predicate: (e: CatalogEntry) => boolean): CatalogEntry {
  const found = CURATED_CATALOG_ENTRIES.find((e) => e.status === 'approved' && predicate(e));
  assert.ok(found, 'Missing required approved fixture entry in curated catalog');
  return found;
}

function makeScan(
  entry: CatalogEntry,
  confidence: number,
  provider: 'local_model_harness' | 'openclip_vision' = 'local_model_harness',
): ScanResponse {
  return evaluateScanSafetyGates({
    requestId: `req_${entry.id}_${confidence}_${provider}`,
    imageSha256: 'abc123',
    provider,
    candidates: [{ entryId: entry.id, confidence, provider }],
    catalogEntriesById: BY_ID,
  });
}

function makeUnidentified(provider: 'local_model_harness' | 'openclip_vision' = 'openclip_vision'): ScanResponse {
  return evaluateScanSafetyGates({
    requestId: `req_unid_${provider}`,
    imageSha256: 'abc123',
    provider,
    candidates: [],
    catalogEntriesById: BY_ID,
  });
}

const FUNGUS = pickEntry((e) => e.entryType === 'fungi');
const TOXIC = pickEntry((e) => e.safetyLabel === 'toxic' && !e.isProtected);
const PROTECTED = pickEntry((e) => e.isProtected && e.safetyLabel !== 'toxic');
const WHITELIST_ENTRIES = CURATED_CATALOG_ENTRIES.filter(
  (e) =>
    e.status === 'approved' &&
    e.entryType === 'plant' &&
    e.safetyLabel === 'safe_whitelist' &&
    e.edibleWhitelist &&
    !e.isProtected &&
    !e.isQuarantined,
);
const SPICE_A = WHITELIST_ENTRIES[0]!;
const SPICE_B = WHITELIST_ENTRIES[1]!;

describe('mergeTier1AndTier2Responses', () => {
  test('preserves Tier-1 blocked_fungi when Tier-2 returns a benign match', () => {
    const t1 = makeScan(FUNGUS, 0.91, 'local_model_harness');
    const t2 = makeScan(SPICE_A, 0.95, 'openclip_vision');
    const merged = mergeTier1AndTier2Responses(t1, t2, BY_ID);

    assert.equal(merged.preservedLocalHazard, true);
    assert.equal(merged.speciesDisagreement, false);
    assert.equal(merged.response.resolution, 'blocked_fungi');
    assert.equal(merged.response.foodSpiceAllowed, false);
    assert.equal(merged.response.requiresFoodChecklist, false);
    assert.ok(
      merged.response.warningsVi.some((w) => w.includes('CẢNH BÁO BẢO TOÀN AN TOÀN')),
    );
  });

  test('preserves Tier-1 toxic alert (matched and low_confidence) against benign or unidentified Tier-2', () => {
    for (const conf of [0.55, 0.9]) {
      const t1 = makeScan(TOXIC, conf, 'local_model_harness');
      for (const t2 of [makeScan(SPICE_A, 0.95, 'openclip_vision'), makeUnidentified('openclip_vision')]) {
        const merged = mergeTier1AndTier2Responses(t1, t2, BY_ID);
        assert.equal(merged.preservedLocalHazard, true, `conf=${conf}, t2=${t2.resolution}`);
        assert.equal(merged.response.foodSpiceAllowed, false);
        assert.equal(merged.response.requiresFoodChecklist, false);
        assert.ok(
          merged.response.warningsVi.some((w) => w.includes('NGUY HIỂM ĐỘC TÍNH')),
        );
        assert.ok(
          merged.response.warningsVi.some((w) => w.includes('CẢNH BÁO BẢO TOÀN AN TOÀN')),
        );
      }
    }
  });

  test('preserves Tier-1 protected warning when Tier-2 returns a benign match', () => {
    const t1 = makeScan(PROTECTED, 0.88, 'local_model_harness');
    const t2 = makeScan(SPICE_A, 0.94, 'openclip_vision');
    const merged = mergeTier1AndTier2Responses(t1, t2, BY_ID);

    assert.equal(merged.preservedLocalHazard, true);
    assert.equal(merged.response.matchedEntryId, PROTECTED.id);
    assert.equal(merged.response.foodSpiceAllowed, false);
    assert.ok(
      merged.response.warningsVi.some((w) => w.includes('Không thu hái')),
    );
  });

  test('escalates immediately when Tier-1 is benign and Tier-2 detects toxic or fungi', () => {
    const t1 = makeScan(SPICE_A, 0.92, 'local_model_harness');

    const fungiMerge = mergeTier1AndTier2Responses(
      t1,
      makeScan(FUNGUS, 0.86, 'openclip_vision'),
      BY_ID,
    );
    assert.equal(fungiMerge.preservedLocalHazard, false);
    assert.equal(fungiMerge.response.resolution, 'blocked_fungi');
    assert.equal(fungiMerge.response.foodSpiceAllowed, false);

    const toxicMerge = mergeTier1AndTier2Responses(
      t1,
      makeScan(TOXIC, 0.84, 'openclip_vision'),
      BY_ID,
    );
    assert.equal(toxicMerge.preservedLocalHazard, false);
    assert.equal(toxicMerge.response.matchedEntryId, TOXIC.id);
    assert.equal(toxicMerge.response.foodSpiceAllowed, false);
  });

  test('locks foodSpiceAllowed on cross-tier species disagreement', () => {
    assert.notEqual(SPICE_A.id, SPICE_B.id);
    const t1 = makeScan(SPICE_A, 0.93, 'local_model_harness');
    const t2 = makeScan(SPICE_B, 0.93, 'openclip_vision');
    const merged = mergeTier1AndTier2Responses(t1, t2, BY_ID);

    assert.equal(merged.preservedLocalHazard, false);
    assert.equal(merged.speciesDisagreement, true);
    assert.equal(merged.response.foodSpiceAllowed, false);
    assert.equal(merged.response.requiresFoodChecklist, false);
    assert.ok(
      merged.response.warningsVi.some((w) => w.includes('Chưa đồng thuận')),
    );
  });

  test('allows foodSpiceAllowed when both tiers agree on the same safe_whitelist species >= 0.85', () => {
    const t1 = makeScan(SPICE_A, 0.93, 'local_model_harness');
    const t2 = makeScan(SPICE_A, 0.93, 'openclip_vision');
    const merged = mergeTier1AndTier2Responses(t1, t2, BY_ID);

    assert.equal(merged.preservedLocalHazard, false);
    assert.equal(merged.speciesDisagreement, false);
    assert.equal(merged.response.matchedEntryId, SPICE_A.id);
    assert.equal(merged.response.foodSpiceAllowed, true);
    assert.equal(merged.response.requiresFoodChecklist, true);
  });
});

describe('MultiObjectSpatialTracker.mergeServerVerification safety preservation', () => {
  test('never erases an active hazard_alert track when Tier-2 returns benign or unidentified', () => {
    const tracker = new MultiObjectSpatialTracker({ entriesById: BY_ID });
    const region = {
      id: 'r0',
      centroidNormX: 0.5,
      centroidNormY: 0.5,
      bboxNorm: { x: 0.35, y: 0.35, width: 0.3, height: 0.3 },
      cropX: 100,
      cropY: 100,
      cropSide: 120,
      areaRatio: 0.1,
      saliencyScore: 0.85,
      isFallbackFullScene: false,
    };

    const initial = tracker.pushFrame([
      { region, response: makeScan(TOXIC, 0.9, 'local_model_harness') },
    ]);
    assert.equal(initial.length, 1);
    assert.equal(initial[0]!.status, 'hazard_alert');
    assert.equal(initial[0]!.source, 'tier1');

    const afterBenign = tracker.mergeServerVerification(
      0.5,
      0.5,
      makeScan(SPICE_A, 0.96, 'openclip_vision'),
    );
    assert.equal(afterBenign.length, 1);
    assert.equal(afterBenign[0]!.status, 'hazard_alert');
    assert.equal(afterBenign[0]!.source, 'tier1');
    assert.equal(afterBenign[0]!.response.foodSpiceAllowed, false);
    assert.ok(
      afterBenign[0]!.response.warningsVi.some((w) => w.includes('CẢNH BÁO BẢO TOÀN AN TOÀN')),
    );

    const afterUnid = tracker.mergeServerVerification(
      0.5,
      0.5,
      makeUnidentified('openclip_vision'),
    );
    assert.equal(afterUnid.length, 1);
    assert.equal(afterUnid[0]!.status, 'hazard_alert');
    assert.equal(afterUnid[0]!.source, 'tier1');
    assert.equal(afterUnid[0]!.response.foodSpiceAllowed, false);
  });
});
