/**
 * Pure navigation state: five tabs, one stack of pushed screens per tab.
 * No react-native imports so it can be unit-tested with plain node.
 */

export type AppTabKey = 'scan' | 'recipes' | 'loadout' | 'region' | 'dict';

export type Route =
  | { name: 'entryDetail'; entryId: string }
  | { name: 'addMaterial'; entryId: string }
  | { name: 'recipeDetail'; recipeId: string }
  | { name: 'recipeCook'; recipeId: string }
  | { name: 'guides' }
  | { name: 'guideDetail'; guideId: string }
  | { name: 'settings' }
  | { name: 'displaySettings' }
  | { name: 'serverSettings' }
  | { name: 'about' }
  | { name: 'demo' }
  | { name: 'regionPicker' }
  | { name: 'materialTags' }
  | { name: 'materialDetail'; localId: string }
  | { name: 'gearDetail'; gearId: string }
  | { name: 'scanResult' }
  | { name: 'scanAdd' };

export interface StackEntry {
  /** Unique per push, so opening the same route again always mounts a fresh screen. */
  key: number;
  route: Route;
}

export interface NavigationState {
  activeTab: AppTabKey;
  stacks: Record<AppTabKey, StackEntry[]>;
  nextKey: number;
}

export type NavigationAction =
  | { type: 'switchTab'; tab: AppTabKey }
  | { type: 'push'; route: Route }
  | { type: 'openInTab'; tab: AppTabKey; route: Route }
  | { type: 'pop' }
  | { type: 'popToRoot' };

export const INITIAL_NAVIGATION_STATE: NavigationState = {
  activeTab: 'scan',
  stacks: { scan: [], recipes: [], loadout: [], region: [], dict: [] },
  nextKey: 1,
};

function sameRoute(a: Route, b: Route): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

function withStack(state: NavigationState, tab: AppTabKey, stack: StackEntry[]): NavigationState {
  return { ...state, stacks: { ...state.stacks, [tab]: stack } };
}

/** Leaving a tab closes the screens pushed on it, so coming back always lands on its root. */
function activateTab(state: NavigationState, tab: AppTabKey): NavigationState {
  if (tab === state.activeTab) return state;
  return { ...withStack(state, state.activeTab, []), activeTab: tab };
}

export function navigationReducer(
  state: NavigationState,
  action: NavigationAction,
): NavigationState {
  const stack = state.stacks[state.activeTab];
  switch (action.type) {
    case 'switchTab':
      return action.tab === state.activeTab
        ? navigationReducer(state, { type: 'popToRoot' })
        : activateTab(state, action.tab);
    case 'push': {
      const top = stack[stack.length - 1];
      // A fast double tap must not open the same screen twice.
      if (top && sameRoute(top.route, action.route)) return state;
      return {
        ...withStack(state, state.activeTab, [...stack, { key: state.nextKey, route: action.route }]),
        nextKey: state.nextKey + 1,
      };
    }
    case 'openInTab':
      return navigationReducer(activateTab(state, action.tab), {
        type: 'push',
        route: action.route,
      });
    case 'pop':
      return stack.length === 0 ? state : withStack(state, state.activeTab, stack.slice(0, -1));
    case 'popToRoot':
      return stack.length === 0 ? state : withStack(state, state.activeTab, []);
  }
}

/** Android hardware back. Returns null when the OS should handle it (leave the app). */
export function hardwareBackAction(state: NavigationState): NavigationAction | null {
  if (state.stacks[state.activeTab].length > 0) return { type: 'pop' };
  if (state.activeTab !== 'scan') return { type: 'switchTab', tab: 'scan' };
  return null;
}
