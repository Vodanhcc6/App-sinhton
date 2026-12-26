import { useAppStore } from '../state/app-store';
import { getPalette } from './outdoor-theme';

export function usePalette() {
  return getPalette(useAppStore().themeMode);
}
