import React, { createContext, useContext, useEffect, useMemo, useReducer } from 'react';
import { BackHandler } from 'react-native';
import {
  INITIAL_NAVIGATION_STATE,
  hardwareBackAction,
  navigationReducer,
  type AppTabKey,
  type NavigationState,
  type Route,
} from './navigation-state';

export interface NavigationValue {
  state: NavigationState;
  activeTab: AppTabKey;
  /** Tapping the active tab returns to its root. */
  switchTab: (tab: AppTabKey) => void;
  push: (route: Route) => void;
  openInTab: (tab: AppTabKey, route: Route) => void;
  pop: () => void;
  popToRoot: () => void;
}

const NavigationContext = createContext<NavigationValue | null>(null);

export function NavigationProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(navigationReducer, INITIAL_NAVIGATION_STATE);

  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      const action = hardwareBackAction(state);
      if (!action) return false;
      dispatch(action);
      return true;
    });
    return () => subscription.remove();
  }, [state]);

  const actions = useMemo(
    () => ({
      switchTab: (tab: AppTabKey) => dispatch({ type: 'switchTab', tab }),
      push: (route: Route) => dispatch({ type: 'push', route }),
      openInTab: (tab: AppTabKey, route: Route) => dispatch({ type: 'openInTab', tab, route }),
      pop: () => dispatch({ type: 'pop' }),
      popToRoot: () => dispatch({ type: 'popToRoot' }),
    }),
    [],
  );

  const value = useMemo(
    () => ({ state, activeTab: state.activeTab, ...actions }),
    [state, actions],
  );

  return <NavigationContext.Provider value={value}>{children}</NavigationContext.Provider>;
}

export function useNavigation(): NavigationValue {
  const ctx = useContext(NavigationContext);
  if (!ctx) throw new Error('useNavigation must be used inside NavigationProvider');
  return ctx;
}
