import assert from 'node:assert/strict';
import test from 'node:test';
import { DEFAULT_DISPLAY_OPTIONS, mergeDisplayOptions } from '../../state/display-options';

test('older saves and invalid display fields get independent defaults', () => {
  const defaults = {
    scanLabels: false,
    scanTechInfo: false,
    listDetails: false,
    expandDetails: false,
    tabCounts: true,
  };
  for (const saved of [undefined, null, true, 1, 'false', [], {}]) {
    const display = mergeDisplayOptions(saved);
    assert.deepEqual(display, defaults);
    assert.notEqual(display, DEFAULT_DISPLAY_OPTIONS);
  }
});

test('display round-trips all five boolean preferences, including hidden tab counts', () => {
  const saved = {
    scanLabels: true,
    scanTechInfo: true,
    listDetails: true,
    expandDetails: true,
    tabCounts: false,
  };
  assert.deepEqual(mergeDisplayOptions(JSON.parse(JSON.stringify(saved))), saved);
});

test('partial saves keep only known, own booleans and cannot suppress warnings', () => {
  const saved = Object.assign(Object.create({ scanLabels: true }), {
    scanTechInfo: 1,
    listDetails: true,
    expandDetails: 'true',
    tabCounts: null,
    showWarnings: false,
  });
  assert.deepEqual(mergeDisplayOptions(saved), { ...DEFAULT_DISPLAY_OPTIONS, listDetails: true });
});
