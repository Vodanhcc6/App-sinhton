import assert from 'node:assert/strict';
import test from 'node:test';
import { ALL_CURATED_RECIPES } from '@app-sinhton/core';
import { cookPage, remainingSeconds, startCook, updateCook } from '../../screens/recipes/cook-flow';
import { recipeNeedsGate } from '../ui-gates';

test('every gated recipe stays locked with any one tick missing and relocks on untick', () => {
  const gated = ALL_CURATED_RECIPES.filter(recipeNeedsGate);
  assert.ok(gated.length > 0);
  for (const recipe of gated) {
    const initial = startCook(recipe);
    const locked = { kind: 'before', gated: true, locked: true };
    assert.deepEqual(cookPage(recipe, initial), locked, recipe.id);
    for (let missing = 0; missing < initial.checks.length; missing++) {
      const partial = { page: 0, checks: initial.checks.map((_, i) => i !== missing) };
      assert.deepEqual(cookPage(recipe, updateCook(recipe, partial, 'next')), locked, recipe.id);
      assert.deepEqual(cookPage(recipe, { ...partial, page: 1 }), locked, recipe.id);
      const complete = updateCook(recipe, partial, { toggle: missing });
      const first = updateCook(recipe, complete, 'next');
      assert.equal(cookPage(recipe, first).kind, 'step', recipe.id);
      const back = updateCook(recipe, first, 'previous');
      assert.deepEqual(back, complete);
      assert.deepEqual(cookPage(recipe, updateCook(recipe, back, { toggle: missing })), locked);
    }
  }
});

test('all recipes start on preparation, advance one step at a time and restart with empty ticks', () => {
  for (const recipe of ALL_CURATED_RECIPES) {
    let state = startCook(recipe);
    assert.equal(cookPage(recipe, state).kind, 'before');
    if (recipeNeedsGate(recipe)) {
      recipe.safetyChecklistVi.forEach((_, toggle) => {
        state = updateCook(recipe, state, { toggle });
      });
    }
    for (const [i, step] of recipe.stepsVi.entries()) {
      state = updateCook(recipe, state, 'next');
      assert.deepEqual(cookPage(recipe, state), {
        kind: 'step', step, last: i === recipe.stepsVi.length - 1,
      }, recipe.id);
    }
    state = updateCook(recipe, state, 'next');
    assert.deepEqual(cookPage(recipe, state), { kind: 'done' });
    const restart = updateCook(recipe, state, 'restart');
    assert.equal(restart.page, 0);
    assert.ok(restart.checks.every((v) => !v));
    assert.deepEqual(restart, startCook(recipe));
  }
});

test('timer catches up after delayed ticks and never goes negative', () => {
  assert.equal(remainingSeconds(60000, 0), 60);
  assert.equal(remainingSeconds(60000, 49750), 11);
  assert.equal(remainingSeconds(60000, 60000), 0);
  assert.equal(remainingSeconds(60000, 94000), 0);
});
