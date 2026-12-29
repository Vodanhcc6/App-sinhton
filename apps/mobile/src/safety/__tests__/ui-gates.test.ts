import assert from 'node:assert/strict';
import test from 'node:test';
import {
  ALL_CURATED_RECIPES,
  CURATED_CATALOG_ENTRIES,
  evaluateScanSafetyGates,
  type CatalogEntry,
  type ScanResponse,
} from '@app-sinhton/core';
import {
  canAddFromScan,
  canAddManually,
  canMarkGearFromScan,
  checklistComplete,
  entryHazards,
  needsScanChecklist,
  needsWhitelistChecklist,
  recipeNeedsGate,
  scanConfirmedChecklist,
  scanHazards,
  scanWarningTone,
  trackHazards,
} from '../ui-gates';

const BY_ID = new Map(CURATED_CATALOG_ENTRIES.map((e) => [e.id, e]));

function scan(entry: CatalogEntry, confidence: number): ScanResponse {
  return evaluateScanSafetyGates({
    requestId: 't',
    imageSha256: '0',
    provider: 'local_model_harness',
    candidates: [{ entryId: entry.id, confidence, provider: 'local_model_harness' }],
    catalogEntriesById: BY_ID,
  });
}

function pick(match: (e: CatalogEntry) => boolean): CatalogEntry {
  const found = CURATED_CATALOG_ENTRIES.find((e) => e.status === 'approved' && match(e));
  assert.ok(found, 'catalog no longer has an entry of this kind');
  return found;
}

const DONE = [true, true, true];

test('every toxic, fungi, protected, unapproved or quarantined entry is blocked', () => {
  let blocked = 0;
  for (const e of CURATED_CATALOG_ENTRIES) {
    const mustBlock =
      e.entryType === 'fungi' ||
      e.safetyLabel === 'prohibited_fungi' ||
      e.safetyLabel === 'toxic' ||
      e.isProtected ||
      e.status !== 'approved' ||
      e.isQuarantined;
    if (mustBlock) blocked += 1;
    assert.equal(canAddManually(e), !mustBlock, e.id);
    // No confidence level may open a blocked entry through the scanner either.
    for (const c of [0.3, 0.55, 0.7, 0.99]) {
      if (mustBlock) assert.equal(canAddFromScan(scan(e, c), e), false, `${e.id} @ ${c}`);
    }
  }
  assert.ok(blocked > 0);
  assert.equal(canAddManually(undefined), false);
});

test('every whitelist entry needs the checklist, manually and from a scan', () => {
  for (const e of CURATED_CATALOG_ENTRIES.filter((x) => x.safetyLabel === 'safe_whitelist')) {
    assert.equal(needsWhitelistChecklist(e), true, e.id);
    assert.equal(needsScanChecklist(scan(e, 0.7), e), true, e.id);
  }
});

test('checklistComplete needs one tick per item', () => {
  assert.equal(checklistComplete(DONE, 3), true);
  assert.equal(checklistComplete([true, false, true], 3), false);
  assert.equal(checklistComplete([true, true], 3), false);
  assert.equal(checklistComplete([], 0), false);
});

test('scan ticks unlock food only when the core food gate passed', () => {
  const spice = pick((e) => e.safetyLabel === 'safe_whitelist' && e.edibleWhitelist && !e.isProtected);
  const strong = scan(spice, 0.93);
  assert.equal(canAddFromScan(strong, spice), true);
  assert.equal(scanConfirmedChecklist(strong, DONE, 3), true);
  assert.equal(scanConfirmedChecklist(strong, [true, true, false], 3), false);
  assert.equal(scanConfirmedChecklist(strong, [], 3), false);
  const weak = scan(spice, 0.7);
  assert.equal(canAddFromScan(weak, spice), true);
  assert.equal(scanConfirmedChecklist(weak, DONE, 3), false);
});

test('unidentified, low-confidence and mismatched scans are never addable', () => {
  const craft = pick((e) => e.safetyLabel === 'craft_only' && !e.isProtected);
  const other = pick((e) => e.id !== craft.id && canAddManually(e));
  assert.equal(canAddFromScan(scan(craft, 0.2), craft), false);
  assert.equal(canAddFromScan(scan(craft, 0.55), craft), false);
  assert.equal(canAddFromScan(scan(craft, 0.9), undefined), false);
  assert.equal(canAddFromScan(scan(craft, 0.9), other), false);
});

test('scan warnings use caution only for a match without hazards', () => {
  assert.equal(scanWarningTone('matched', []), 'caution');
  for (const hazard of ['toxic', 'fungi', 'protected'] as const) {
    assert.equal(scanWarningTone('matched', [hazard]), 'danger');
  }
  for (const resolution of ['unidentified', 'low_confidence', 'blocked_fungi'] as const) {
    assert.equal(scanWarningTone(resolution, []), 'danger');
  }
});

test('hazards are announced for matched and for low-confidence dangerous scans', () => {
  const toxic = pick((e) => e.safetyLabel === 'toxic');
  const fungus = pick((e) => e.entryType === 'fungi');
  const guarded = pick((e) => e.isProtected);
  assert.ok(scanHazards(scan(toxic, 0.91), BY_ID).kinds.includes('toxic'));
  const unsure = scanHazards(scan(toxic, 0.55), BY_ID);
  assert.ok(unsure.kinds.includes('toxic'));
  assert.equal(unsure.isCertain, false);
  assert.ok(scanHazards(scan(fungus, 0.9), BY_ID).kinds.includes('fungi'));
  assert.ok(scanHazards(scan(guarded, 0.87), BY_ID).kinds.includes('protected'));
});

test('a blocked-fungi scan warns about fungi even when the top candidate is a plant', () => {
  const craft = pick((e) => entryHazards(e).length === 0);
  const response = evaluateScanSafetyGates({
    requestId: 't',
    imageSha256: '0',
    provider: 'local_model_harness',
    detectedFungi: true,
    candidates: [{ entryId: craft.id, confidence: 0.9, provider: 'local_model_harness' }],
    catalogEntriesById: BY_ID,
  });
  assert.deepEqual(scanHazards(response, BY_ID), { kinds: ['fungi'], isCertain: true });
  assert.equal(canAddFromScan(response, craft), false);
});

test('live toxic alerts keep the suspected identity and uncertainty', () => {
  const entry = pick((e) => e.safetyLabel === 'toxic' && !e.isProtected);
  for (const confidence of [0.55, 0.91]) {
    const response = scan(entry, confidence);
    assert.deepEqual(trackHazards({ status: 'hazard_alert', response }, BY_ID), {
      kinds: ['toxic'], entry, isCertain: confidence === 0.91,
    });
  }
});

test('live blocked fungi do not acquire an extra toxic fallback', () => {
  const response = scan(pick((e) => e.entryType === 'fungi'), 0.9);
  assert.equal(response.resolution, 'blocked_fungi');
  assert.deepEqual(trackHazards({ status: 'hazard_alert', response }, BY_ID).kinds, ['fungi']);
});

test('a tracker alert without a resolvable entry still warns about toxicity', () => {
  const response = scan(pick((e) => e.safetyLabel === 'toxic'), 0.9);
  const result = trackHazards({ status: 'hazard_alert', response }, new Map());
  assert.deepEqual(result.kinds, ['toxic']);
  assert.equal(result.entry, undefined);
});

test('a protected match gets a warning, with toxicity first if the tracker alerts', () => {
  const entry = pick((e) => e.isProtected && e.safetyLabel === 'craft_only');
  const response = scan(entry, 0.9);
  assert.deepEqual(trackHazards({ status: 'locked_match', response }, BY_ID), {
    kinds: ['protected'], entry, isCertain: true,
  });
  assert.deepEqual(trackHazards({ status: 'hazard_alert', response }, BY_ID).kinds,
    ['toxic', 'protected']);
});

test('loading and unidentified tracks do not announce a tentative candidate', () => {
  const response = scan(pick((e) => e.safetyLabel === 'toxic'), 0.91);
  for (const status of ['loading', 'locked_unidentified'] as const) {
    assert.deepEqual(trackHazards({ status, response }, BY_ID).kinds, []);
  }
});

test('a locked whitelist match stays in the ordinary chip row', () => {
  const response = scan(pick((e) => e.safetyLabel === 'safe_whitelist' && !e.isProtected), 0.93);
  assert.deepEqual(trackHazards({ status: 'locked_match', response }, BY_ID).kinds, []);
});

test('gear can be marked only from a confident gear match', () => {
  const gear = (confidence: number) =>
    evaluateScanSafetyGates({
      requestId: 't',
      imageSha256: '0',
      provider: 'local_model_harness',
      organHint: 'gear_tool',
      matchedGearId: 'da_lua',
      gearConfidence: confidence,
      candidates: [],
      catalogEntriesById: BY_ID,
    });
  assert.equal(canMarkGearFromScan(gear(0.88)), true);
  assert.equal(canMarkGearFromScan(gear(0.5)), false);
});

test('food and high-risk recipes are gated, and every gated recipe has boxes to tick', () => {
  for (const r of ALL_CURATED_RECIPES) {
    if (r.category === 'food_spice' || r.riskLevel === 'high') {
      assert.equal(recipeNeedsGate(r), true, r.id);
    }
    if (recipeNeedsGate(r)) assert.ok(r.safetyChecklistVi.length > 0, r.id);
  }
});
