export interface DisplayOptions {
  scanLabels: boolean;
  scanTechInfo: boolean;
  listDetails: boolean;
  expandDetails: boolean;
  tabCounts: boolean;
}

export const DEFAULT_DISPLAY_OPTIONS: DisplayOptions = {
  scanLabels: false,
  scanTechInfo: false,
  listDetails: false,
  expandDetails: false,
  tabCounts: true,
};

/** Old saves have no display field. Ignore unknown keys and malformed preferences. */
export function mergeDisplayOptions(saved: unknown): DisplayOptions {
  const display = { ...DEFAULT_DISPLAY_OPTIONS };
  if (!saved || typeof saved !== 'object' || Array.isArray(saved)) return display;

  for (const key of Object.keys(display) as (keyof DisplayOptions)[]) {
    if (!Object.prototype.hasOwnProperty.call(saved, key)) continue;
    const value = (saved as Record<string, unknown>)[key];
    if (typeof value === 'boolean') display[key] = value;
  }
  return display;
}
