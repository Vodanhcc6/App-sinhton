import assert from 'node:assert/strict';
import test from 'node:test';
import {
  INITIAL_NAVIGATION_STATE,
  hardwareBackAction,
  navigationReducer,
  type NavigationAction,
  type NavigationState,
} from '../navigation-state';

function run(...actions: NavigationAction[]): NavigationState {
  return actions.reduce(navigationReducer, INITIAL_NAVIGATION_STATE);
}

const names = (s: NavigationState) => s.stacks[s.activeTab].map((e) => e.route.name);

test('push and pop work on the active tab only', () => {
  const s = run(
    { type: 'switchTab', tab: 'dict' },
    { type: 'push', route: { name: 'settings' } },
    { type: 'push', route: { name: 'about' } },
  );
  assert.deepEqual(names(s), ['settings', 'about']);
  assert.deepEqual(s.stacks.scan, []);
  assert.deepEqual(names(navigationReducer(s, { type: 'pop' })), ['settings']);
});

test('display preferences open once and return to settings on back', () => {
  const state = run(
    { type: 'switchTab', tab: 'dict' },
    { type: 'push', route: { name: 'settings' } },
    { type: 'push', route: { name: 'displaySettings' } },
    { type: 'push', route: { name: 'displaySettings' } },
  );
  assert.deepEqual(names(state), ['settings', 'displaySettings']);
  assert.deepEqual(names(navigationReducer(state, hardwareBackAction(state)!)), ['settings']);
});

test('a double tap does not push the same route twice, but another entry does push', () => {
  const s = run(
    { type: 'push', route: { name: 'entryDetail', entryId: 'a' } },
    { type: 'push', route: { name: 'entryDetail', entryId: 'a' } },
    { type: 'push', route: { name: 'entryDetail', entryId: 'b' } },
  );
  assert.equal(names(s).length, 2);
});

test('reopening a route gets a new key, so its safety ticks start empty', () => {
  const route = { name: 'recipeCook', recipeId: 'x' } as const;
  const first = run({ type: 'push', route });
  const second = [{ type: 'pop' }, { type: 'push', route }].reduce(
    (s, a) => navigationReducer(s, a as NavigationAction),
    first,
  );
  assert.notEqual(first.stacks.scan[0]!.key, second.stacks.scan[0]!.key);
});

test('pressing the active tab returns to its root; leaving a tab closes its screens', () => {
  const pushed = run({ type: 'push', route: { name: 'scanResult' } });
  assert.deepEqual(names(navigationReducer(pushed, { type: 'switchTab', tab: 'scan' })), []);
  const left = navigationReducer(pushed, { type: 'switchTab', tab: 'recipes' });
  assert.equal(left.activeTab, 'recipes');
  assert.deepEqual(left.stacks.scan, []);
});

test('openInTab switches tab and pushes', () => {
  const s = run(
    { type: 'switchTab', tab: 'dict' },
    { type: 'push', route: { name: 'demo' } },
    { type: 'openInTab', tab: 'scan', route: { name: 'scanResult' } },
  );
  assert.equal(s.activeTab, 'scan');
  assert.deepEqual(names(s), ['scanResult']);
  assert.deepEqual(s.stacks.dict, []);
});

test('hardware back pops, then goes to the scan tab, then leaves the app', () => {
  const pushed = run({ type: 'switchTab', tab: 'dict' }, { type: 'push', route: { name: 'demo' } });
  assert.deepEqual(hardwareBackAction(pushed), { type: 'pop' });
  const root = navigationReducer(pushed, { type: 'pop' });
  assert.deepEqual(hardwareBackAction(root), { type: 'switchTab', tab: 'scan' });
  assert.equal(hardwareBackAction(INITIAL_NAVIGATION_STATE), null);
});

test('loadout details preserve the selected item and pop back to the bag', () => {
  for (const route of [
    { name: 'materialDetail', localId: 'mat_42' },
    { name: 'gearDetail', gearId: 'dao_gam' },
  ] as const) {
    const state = run(
      { type: 'switchTab', tab: 'loadout' },
      { type: 'push', route },
      { type: 'push', route },
    );
    assert.deepEqual(state.stacks.loadout.map((entry) => entry.route), [route]);
    assert.deepEqual(hardwareBackAction(state), { type: 'pop' });
    const back = navigationReducer(state, { type: 'pop' });
    assert.equal(back.activeTab, 'loadout');
    assert.deepEqual(names(back), []);
  }
});
