import type { Recipe, RecipeStep } from '@app-sinhton/core';
import { checklistComplete, recipeNeedsGate } from '../../safety/ui-gates';

export interface CookState {
  page: number;
  checks: readonly boolean[];
}

type CookAction = 'next' | 'previous' | 'restart' | { toggle: number };

type CookPage =
  | { kind: 'before'; locked: boolean; gated: boolean }
  | { kind: 'step'; step: RecipeStep; last: boolean }
  | { kind: 'done' };

export function startCook(recipe: Recipe): CookState {
  return { page: 0, checks: recipe.safetyChecklistVi.map(() => false) };
}

// Only an unlocked step page exposes instruction text to the view.
export function cookPage(recipe: Recipe, state: CookState): CookPage {
  const gated = recipeNeedsGate(recipe);
  const locked = gated && !checklistComplete(state.checks, recipe.safetyChecklistVi.length);
  if (locked || state.page === 0) return { kind: 'before', gated, locked };
  const step = recipe.stepsVi[state.page - 1];
  return step ? { kind: 'step', step, last: state.page === recipe.stepsVi.length } : { kind: 'done' };
}

export function updateCook(recipe: Recipe, state: CookState, action: CookAction): CookState {
  if (action === 'restart') return startCook(recipe);
  const page = cookPage(recipe, state);
  if (typeof action === 'object') {
    return {
      page: 0,
      checks: state.checks.map((checked, i) => i === action.toggle ? !checked : checked),
    };
  }
  if (action === 'previous') {
    return page.kind === 'step' ? { ...state, page: state.page - 1 } : state;
  }
  if (page.kind === 'done' || (page.kind === 'before' && page.locked)) return state;
  return { ...state, page: state.page + 1 };
}

export function remainingSeconds(endMs: number, nowMs: number): number {
  return Math.max(0, Math.ceil((endMs - nowMs) / 1000));
}
