import { SAFETY_BADGE_VI } from '../../theme/outdoor-theme';

/** Text/glyph fallbacks when MaterialCommunityIcons has not loaded or fails to load. */
export const ICON_FALLBACK: Readonly<Record<string, string>> = {
  'arrow-left': '←',
  'chevron-down': '⌄',
  'chevron-up': '⌃',
  'chevron-right': '›',
  'filter-variant': 'Lọc',
  'tune-variant': '⚙',
  'cog-outline': '⚙',
  magnify: 'Tìm',
  close: '×',
  'information-outline': 'ⓘ',
  check: '✓',
  alert: '▲',
  help: '?',
  'timer-sand': '…',
  'book-open-variant': '☰',
  'clock-outline': '◷',
  signal: '▂▄',
  'map-marker-radius': '⌖',
  'server-network': '⇄',
  flashlight: '☀',
  'flashlight-off': '○',
  play: '▶',
  pause: '❚❚',
  'image-multiple-outline': '▦',
  'line-scan': '⊞',
  'hammer-wrench': '⚒',
  'bag-personal': '□',
  'close-octagon': SAFETY_BADGE_VI.toxic.symbol,
  cancel: SAFETY_BADGE_VI.prohibited_fungi.symbol,
  leaf: SAFETY_BADGE_VI.protected.symbol,
  'shield-check': SAFETY_BADGE_VI.safe_whitelist.symbol,
  wrench: SAFETY_BADGE_VI.craft_only.symbol,
};

export function iconFallbackText(name: string): string {
  return ICON_FALLBACK[name] ?? '•';
}
