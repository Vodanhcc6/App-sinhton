import assert from 'node:assert/strict';
import test from 'node:test';
import { ALL_CURATED_RECIPES } from '@app-sinhton/core';
import { recipeStatus } from '../../screens/recipes/recipe-status';

test('missing items use gear and material names, with critical reasons first', () => {
  const recipe = ALL_CURATED_RECIPES.find((r) => r.requiredTags.some((t) => t.isSafetyCritical))!;
  const critical = recipe.requiredTags.find((t) => t.isSafetyCritical)!;
  const tags = new Map([[critical.tagId, 'Mẫu A'], ['other', 'Mẫu B']]);
  const match = { recipe, missingGearIds: ['cua_gap'], missingTagIds: [critical.tagId, 'other'] };
  assert.equal(recipeStatus({
    ...match, exclusionReasons: ['MISSING_REQUIRED_GEAR', 'MISSING_SAFETY_CRITICAL_TAG'],
  }, tags), 'Thiếu nguyên liệu an toàn thiết yếu: Mẫu A · Thiếu dụng cụ: Cưa gấp · Thiếu nguyên liệu: Mẫu B');
  assert.equal(recipeStatus({
    ...match, missingGearIds: [], exclusionReasons: [],
  }, tags), 'Thiếu nguyên liệu: Mẫu A, Mẫu B');
});
