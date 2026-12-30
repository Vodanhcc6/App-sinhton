import assert from 'node:assert/strict';
import test from 'node:test';
import {
  CURATED_CATALOG_ENTRIES,
  evaluateScanSafetyGates,
  mergeTier1AndTier2Responses,
  type ScanResponse,
} from '@app-sinhton/core';
import {
  buildTier2ErrorReport,
  buildTier2VerificationReport,
  computeVerificationCropRect,
  suspectedEntryOf,
} from '../tier2-report';

const ENTRIES_BY_ID = new Map(CURATED_CATALOG_ENTRIES.map((e) => [e.id, e]));

function makeScan(entryId: string, confidence: number): ScanResponse {
  return evaluateScanSafetyGates({
    requestId: `req_${entryId}`,
    imageSha256: '0000000000000000000000000000000000000000000000000000000000000001',
    provider: 'local_model_harness',
    candidates: [{ entryId, confidence, provider: 'local_model_harness' }],
    catalogEntriesById: ENTRIES_BY_ID,
  });
}

function makeUnidentified(confidence = 0): ScanResponse {
  return evaluateScanSafetyGates({
    requestId: 'req_unid',
    imageSha256: '0000000000000000000000000000000000000000000000000000000000000002',
    provider: 'local_model_harness',
    candidates: [],
    catalogEntriesById: ENTRIES_BY_ID,
  });
}

test('suspectedEntryOf returns top candidate only for low_confidence without matchedEntryId', () => {
  const lowConf = makeScan('cymbopogon_citratus', 0.59);
  assert.equal(lowConf.resolution, 'low_confidence');
  assert.equal(lowConf.matchedEntryId, undefined);
  assert.equal(suspectedEntryOf(lowConf, ENTRIES_BY_ID)?.id, 'cymbopogon_citratus');

  const matched = makeScan('cymbopogon_citratus', 0.88);
  assert.equal(matched.resolution, 'matched');
  assert.equal(suspectedEntryOf(matched, ENTRIES_BY_ID), undefined);

  const lowWithMatchedId: ScanResponse = { ...lowConf, matchedEntryId: 'cymbopogon_citratus' };
  assert.equal(suspectedEntryOf(lowWithMatchedId, ENTRIES_BY_ID), undefined);

  const unid = makeUnidentified();
  assert.equal(suspectedEntryOf(unid, ENTRIES_BY_ID), undefined);

  const fungi = makeScan('amanita_phalloides', 0.9);
  assert.equal(fungi.resolution, 'blocked_fungi');
  assert.equal(suspectedEntryOf(fungi, ENTRIES_BY_ID), undefined);
});

test('computeVerificationCropRect scales matching frames and enforces 40% minimum side', () => {
  const large = computeVerificationCropRect(
    {
      centroidNormX: 0.5,
      centroidNormY: 0.5,
      cropX: 100,
      cropY: 160,
      cropSide: 250,
      cropFrameWidth: 480,
      cropFrameHeight: 640,
    },
    960,
    1280,
  );
  assert.deepEqual(large, { originX: 200, originY: 320, width: 500, height: 500 });

  // Tiny 40px crop on 480x640 -> 80px on 960x1280, boosted to >= 0.40 * 960 = 384px centered on midpoint (240, 240)
  const tiny = computeVerificationCropRect(
    {
      centroidNormX: 0.25,
      centroidNormY: 0.1875,
      cropX: 100,
      cropY: 100,
      cropSide: 40,
      cropFrameWidth: 480,
      cropFrameHeight: 640,
    },
    960,
    1280,
  );
  assert.equal(tiny.width, 384);
  assert.equal(tiny.height, 384);
  assert.equal(tiny.originX, 48);
  assert.equal(tiny.originY, 48);

  // Near-edge tiny crop clamps cleanly inside preview bounds
  const edge = computeVerificationCropRect(
    {
      centroidNormX: 0.05,
      centroidNormY: 0.05,
      cropX: 0,
      cropY: 0,
      cropSide: 30,
      cropFrameWidth: 480,
      cropFrameHeight: 640,
    },
    960,
    1280,
  );
  assert.deepEqual(edge, { originX: 0, originY: 0, width: 384, height: 384 });
});

test('computeVerificationCropRect falls back to 55% centroid square when cropSide <= 0 or aspect ratio differs > 10%', () => {
  const zeroSide = computeVerificationCropRect(
    {
      centroidNormX: 0.5,
      centroidNormY: 0.5,
      cropX: 0,
      cropY: 0,
      cropSide: 0,
    },
    960,
    1280,
  );
  // 0.55 * 960 = 528, centered at (480, 640)
  assert.deepEqual(zeroSide, { originX: 216, originY: 376, width: 528, height: 528 });

  // 4:3 crop frame vs 3:4 preview (> 10% aspect ratio mismatch)
  const mismatch = computeVerificationCropRect(
    {
      centroidNormX: 0.25,
      centroidNormY: 0.75,
      cropX: 10,
      cropY: 10,
      cropSide: 200,
      cropFrameWidth: 480,
      cropFrameHeight: 360,
    },
    960,
    1280,
  );
  // Midpoint = (240, 960), side = 528 -> originX clamped to 0, originY = 960 - 264 = 696
  assert.deepEqual(mismatch, { originX: 0, originY: 696, width: 528, height: 528 });
});

test('buildTier2VerificationReport covers all 6 Tier2Outcome values accurately', () => {
  // 1. confirmed
  const localSa = makeScan('cymbopogon_citratus', 0.91);
  const serverSa = makeScan('cymbopogon_citratus', 0.94);
  const confirmedMerge = mergeTier1AndTier2Responses(localSa, serverSa, ENTRIES_BY_ID);
  const confirmed = buildTier2VerificationReport({
    localResponse: localSa,
    serverResponse: serverSa,
    merged: confirmedMerge,
    entriesById: ENTRIES_BY_ID,
    latencyMs: 312.4,
    serverInferenceMs: 145.2,
    isOodNonPlant: false,
    checkedAt: 1000,
  });
  assert.equal(confirmed.outcome, 'confirmed');
  assert.equal(confirmed.latencyMs, 312);
  assert.equal(confirmed.serverInferenceMs, 145);
  assert.equal(confirmed.isOodNonPlant, false);
  assert.equal(confirmed.topCandidates.length, 1);
  assert.equal(confirmed.topCandidates[0]?.labelVi, ENTRIES_BY_ID.get('cymbopogon_citratus')?.commonNameVi);
  assert.equal(confirmed.topCandidates[0]?.scientificName, 'Cymbopogon citratus');
  assert.equal(confirmed.topCandidates[0]?.isHazardous, false);
  assert.match(confirmed.summaryVi, /xác nhận/i);

  // 2. updated (low_confidence -> matched on same species, or unidentified -> matched)
  const localLow = makeScan('melaleuca_cajuputi', 0.56);
  const serverTram = makeScan('melaleuca_cajuputi', 0.82);
  const updatedMerge = mergeTier1AndTier2Responses(localLow, serverTram, ENTRIES_BY_ID);
  const updated = buildTier2VerificationReport({
    localResponse: localLow,
    serverResponse: serverTram,
    merged: updatedMerge,
    entriesById: ENTRIES_BY_ID,
    latencyMs: 280,
    isOodNonPlant: false,
  });
  assert.equal(updated.outcome, 'updated');
  assert.match(updated.summaryVi, /cập nhật/i);

  // 3. unidentified_ood (OOD non-plant from LAN Dual-Backbone)
  const serverOod = makeUnidentified();
  const oodMerge = mergeTier1AndTier2Responses(localLow, serverOod, ENTRIES_BY_ID);
  const ood = buildTier2VerificationReport({
    localResponse: localLow,
    serverResponse: serverOod,
    merged: oodMerge,
    entriesById: ENTRIES_BY_ID,
    latencyMs: 210,
    isOodNonPlant: true,
  });
  assert.equal(ood.outcome, 'unidentified_ood');
  assert.equal(ood.isOodNonPlant, true);
  assert.equal(ood.serverResolution, 'unidentified');
  assert.match(ood.summaryVi, /79 loài/);

  // 3b. unidentified_ood (low score, not explicitly flagged OOD)
  const unidNotOod = buildTier2VerificationReport({
    localResponse: localLow,
    serverResponse: serverOod,
    merged: oodMerge,
    entriesById: ENTRIES_BY_ID,
    latencyMs: 195,
    isOodNonPlant: false,
  });
  assert.equal(unidNotOod.outcome, 'unidentified_ood');
  assert.equal(unidNotOod.isOodNonPlant, false);
  assert.match(unidNotOod.summaryVi, /45%/);

  // 4. disagreement_locked (two different species)
  const localTram = makeScan('melaleuca_cajuputi', 0.8);
  const disagreeMerge = mergeTier1AndTier2Responses(localSa, localTram, ENTRIES_BY_ID);
  assert.equal(disagreeMerge.speciesDisagreement, true);
  const disagree = buildTier2VerificationReport({
    localResponse: localSa,
    serverResponse: localTram,
    merged: disagreeMerge,
    entriesById: ENTRIES_BY_ID,
    latencyMs: 400,
    isOodNonPlant: false,
  });
  assert.equal(disagree.outcome, 'disagreement_locked');
  assert.match(disagree.summaryVi, /khoá/i);

  // 5. preserved_local_hazard (local fungi blocked, server says OOD/safe)
  const localFungi = makeScan('amanita_phalloides', 0.92);
  const hazardMerge = mergeTier1AndTier2Responses(localFungi, serverOod, ENTRIES_BY_ID);
  assert.equal(hazardMerge.preservedLocalHazard, true);
  const preserved = buildTier2VerificationReport({
    localResponse: localFungi,
    serverResponse: serverOod,
    merged: hazardMerge,
    entriesById: ENTRIES_BY_ID,
    latencyMs: 250,
    isOodNonPlant: true,
  });
  assert.equal(preserved.outcome, 'preserved_local_hazard');
  assert.equal(preserved.isOodNonPlant, true);
  assert.match(preserved.summaryVi, /nguy hiểm/i);

  // 6. error report
  const errReport = buildTier2ErrorReport({
    errorMessageVi: 'Máy chủ phản hồi quá lâu (timeout).',
    latencyMs: 15000,
    checkedAt: 2000,
  });
  assert.equal(errReport.outcome, 'error');
  assert.equal(errReport.serverResolution, 'unidentified');
  assert.equal(errReport.latencyMs, 15000);
  assert.deepEqual(errReport.topCandidates, []);
  assert.match(errReport.summaryVi, /timeout/i);
  assert.match(errReport.summaryVi, /trên máy/i);
});

test('buildTier2VerificationReport flags hazardous candidates in topCandidates (max 3)', () => {
  const localUnid = makeUnidentified();
  const serverMixed = evaluateScanSafetyGates({
    requestId: 'req_mixed',
    imageSha256: '0000000000000000000000000000000000000000000000000000000000000003',
    provider: 'local_model_harness',
    candidates: [
      { entryId: 'gelsemium_elegans', confidence: 0.75, provider: 'local_model_harness' },
      { entryId: 'cymbopogon_citratus', confidence: 0.12, provider: 'local_model_harness' },
      { entryId: 'aquilaria_crassna', confidence: 0.08, provider: 'local_model_harness' },
      { entryId: 'melaleuca_cajuputi', confidence: 0.05, provider: 'local_model_harness' },
    ],
    catalogEntriesById: ENTRIES_BY_ID,
  });
  const merged = mergeTier1AndTier2Responses(localUnid, serverMixed, ENTRIES_BY_ID);
  const report = buildTier2VerificationReport({
    localResponse: localUnid,
    serverResponse: serverMixed,
    merged,
    entriesById: ENTRIES_BY_ID,
    latencyMs: 220,
  });
  assert.equal(report.topCandidates.length, 3);
  assert.equal(report.topCandidates[0]?.isHazardous, true); // toxic
  assert.equal(report.topCandidates[1]?.isHazardous, false); // safe_whitelist
  assert.equal(report.topCandidates[2]?.isHazardous, true); // protected
});
