import assert from 'node:assert/strict';
import test from 'node:test';
import { computeContainedImageRect, dedupeHazardGroups } from '../scan-layout';

const EPS = 1e-6;

function assertClose(actual: number, expected: number, label: string) {
  assert.ok(
    Math.abs(actual - expected) < EPS,
    `${label}: expected ${expected}, got ${actual}`,
  );
}

test('computeContainedImageRect centers portrait 960x1280 inside 380x272 stage', () => {
  const rect = computeContainedImageRect(960, 1280, 380, 272);
  // scale = min(380/960, 272/1280) = 0.2125
  assertClose(rect.width, 204, 'width');
  assertClose(rect.height, 272, 'height');
  assertClose(rect.left, 88, 'left');
  assertClose(rect.top, 0, 'top');
  assertClose(rect.width / rect.height, 960 / 1280, 'aspect ratio');
  assertClose(rect.left, 380 - (rect.left + rect.width), 'symmetric horizontal margin');
});

test('computeContainedImageRect centers landscape 1280x960 inside 380x272 stage', () => {
  const rect = computeContainedImageRect(1280, 960, 380, 272);
  // scale = min(380/1280, 272/960) = 272/960
  const expectedWidth = 1280 * (272 / 960);
  assertClose(rect.width, expectedWidth, 'width');
  assertClose(rect.height, 272, 'height');
  assertClose(rect.left, (380 - expectedWidth) / 2, 'left');
  assertClose(rect.top, 0, 'top');
  assertClose(rect.width / rect.height, 1280 / 960, 'aspect ratio');
});

test('computeContainedImageRect centers square 1000x1000 inside 380x272 stage', () => {
  const rect = computeContainedImageRect(1000, 1000, 380, 272);
  assertClose(rect.width, 272, 'width');
  assertClose(rect.height, 272, 'height');
  assertClose(rect.left, 54, 'left');
  assertClose(rect.top, 0, 'top');
});

test('computeContainedImageRect letterboxes ultra-wide image vertically', () => {
  const rect = computeContainedImageRect(1600, 400, 380, 272);
  assertClose(rect.width, 380, 'width');
  assertClose(rect.height, 95, 'height');
  assertClose(rect.left, 0, 'left');
  assertClose(rect.top, 88.5, 'top');
});

test('computeContainedImageRect returns zeros for invalid dimensions', () => {
  assert.deepEqual(computeContainedImageRect(0, 1280, 380, 272), { left: 0, top: 0, width: 0, height: 0 });
  assert.deepEqual(computeContainedImageRect(960, 1280, 0, 272), { left: 0, top: 0, width: 0, height: 0 });
  assert.deepEqual(computeContainedImageRect(960, -1, 380, 272), { left: 0, top: 0, width: 0, height: 0 });
  assert.deepEqual(computeContainedImageRect(Number.NaN, 1280, 380, 272), { left: 0, top: 0, width: 0, height: 0 });
});

test('dedupeHazardGroups collapses 3 generic fungi alerts to 1 while keeping toxic and specific fungi distinct', () => {
  const items = [
    { id: 't1', kind: 'fungi', entryId: undefined },
    { id: 't2', kind: 'toxic', entryId: 'dieffenbachia_seguine' },
    { id: 't3', kind: 'fungi', entryId: undefined },
    { id: 't4', kind: 'fungi', entryId: 'amanita_phalloides' },
    { id: 't5', kind: 'fungi', entryId: undefined },
    { id: 't6', kind: 'toxic', entryId: 'dieffenbachia_seguine' },
  ];

  const grouped = dedupeHazardGroups(items, (item) => `${item.kind}:${item.entryId ?? 'generic'}`);
  assert.equal(grouped.length, 3);
  assert.deepEqual(
    grouped.map((g) => ({ primaryId: g.primary.id, kind: g.primary.kind, entryId: g.primary.entryId, count: g.count })),
    [
      { primaryId: 't1', kind: 'fungi', entryId: undefined, count: 3 },
      { primaryId: 't2', kind: 'toxic', entryId: 'dieffenbachia_seguine', count: 2 },
      { primaryId: 't4', kind: 'fungi', entryId: 'amanita_phalloides', count: 1 },
    ],
  );
});

test('dedupeHazardGroups handles empty list', () => {
  assert.deepEqual(dedupeHazardGroups([], (x: string) => x), []);
});
