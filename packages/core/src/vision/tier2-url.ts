/**
 * Pure helpers for the optional Tier-2 server URL typed by users on the phone.
 *
 * Users copy URLs from the LAN launcher / browser in many shapes
 * (`192.168.1.5`, `192.168.1.5:8765/health`, `http://192.168.1.5:8765/`, ...).
 * We normalise them to a canonical base URL so the app never calls `/health/classify`.
 */

export type Tier2ServerKind = 'lan' | 'edge';

export interface NormalizedTier2Url {
  /** Canonical base, e.g. `http://192.168.1.5:8765` (LAN) or the full Edge Function URL. */
  baseUrl: string;
  kind: Tier2ServerKind;
  /** POST target for classification. */
  classifyUrl: string;
  /** GET target for health checks (LAN only). */
  healthUrl?: string;
}

export const DEFAULT_LAN_TIER2_PORT = 8765;

const LAN_SUFFIXES = ['/health', '/classify', '/index.html', '/reload'];

export function isEdgeFunctionUrl(url: string): boolean {
  return /scan-identify/i.test(url) || /\.supabase\.co/i.test(url);
}

/**
 * Returns `null` for empty input. Never throws.
 */
export function normalizeTier2ServerUrl(input: string | null | undefined): NormalizedTier2Url | null {
  let s = (input ?? '').trim();
  if (!s) return null;

  // Strip accidental spaces inside, and surrounding quotes / angle brackets from copy-paste.
  s = s.replace(/^[<"'`]+|[>"'`]+$/g, '').replace(/\s+/g, '');
  if (!s) return null;

  if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(s)) {
    s = `http://${s}`;
  }
  // Drop query/hash.
  s = s.replace(/[?#].*$/, '');
  // Collapse duplicated slashes in the path (keep the scheme's //).
  s = s.replace(/^([a-z][a-z0-9+.-]*:\/\/)(.*)$/i, (_m, scheme: string, rest: string) => scheme + rest.replace(/\/{2,}/g, '/'));
  s = s.replace(/\/+$/, '');

  if (isEdgeFunctionUrl(s)) {
    return { baseUrl: s, kind: 'edge', classifyUrl: s };
  }

  let changed = true;
  while (changed) {
    changed = false;
    for (const suffix of LAN_SUFFIXES) {
      if (s.toLowerCase().endsWith(suffix)) {
        s = s.slice(0, -suffix.length).replace(/\/+$/, '');
        changed = true;
      }
    }
  }

  const m = /^([a-z][a-z0-9+.-]*):\/\/([^/:]+)(?::(\d+))?(\/.*)?$/i.exec(s);
  if (!m) {
    return { baseUrl: s, kind: 'lan', classifyUrl: `${s}/classify`, healthUrl: `${s}/health` };
  }
  const scheme = (m[1] ?? 'http').toLowerCase();
  const host = m[2] ?? '';
  const port = m[3] ?? (scheme === 'http' ? String(DEFAULT_LAN_TIER2_PORT) : undefined);
  const path = m[4] ?? '';
  const baseUrl = `${scheme}://${host}${port ? `:${port}` : ''}${path}`;
  return {
    baseUrl,
    kind: 'lan',
    classifyUrl: `${baseUrl}/classify`,
    healthUrl: `${baseUrl}/health`,
  };
}
