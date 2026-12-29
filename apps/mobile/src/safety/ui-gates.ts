/**
 * Pure UI safety gates. Screens must take every "may the user do this?" decision from here
 * (no react-native imports, so the rules are unit-tested against the real curated catalog).
 */

import type { CatalogEntry, Recipe, ScanResponse, TrackedObjectState } from '@app-sinhton/core';

export type HazardKind = 'fungi' | 'toxic' | 'protected';

/** Hard-block reasons for an entry, most severe first. Empty when nothing blocks it. */
export function entryHazards(entry: CatalogEntry | undefined): HazardKind[] {
  if (!entry) return [];
  const kinds: HazardKind[] = [];
  if (entry.entryType === 'fungi' || entry.safetyLabel === 'prohibited_fungi') kinds.push('fungi');
  if (entry.safetyLabel === 'toxic') kinds.push('toxic');
  if (entry.isProtected) kinds.push('protected');
  return kinds;
}

/** Manual add: approved entries that are not toxic, fungi, protected or quarantined. */
export function canAddManually(entry: CatalogEntry | undefined): entry is CatalogEntry {
  return (
    entry !== undefined &&
    entry.status === 'approved' &&
    !entry.isQuarantined &&
    entryHazards(entry).length === 0
  );
}

export function needsWhitelistChecklist(entry: CatalogEntry | undefined): boolean {
  return entry?.safetyLabel === 'safe_whitelist';
}

/** Rule 4: food, high-risk, or recipes with three or more checks keep their steps locked. */
export function recipeNeedsGate(recipe: Recipe): boolean {
  return (
    recipe.category === 'food_spice' ||
    recipe.riskLevel === 'high' ||
    recipe.safetyChecklistVi.length >= 3
  );
}

/** True only when there is a tick for every expected item (an empty list never passes). */
export function checklistComplete(checks: readonly boolean[], expected: number): boolean {
  return expected > 0 && checks.length === expected && checks.every(Boolean);
}

/** Hazards to announce for a scan, including a low-confidence hit on a dangerous species. */
export function scanHazards(
  response: ScanResponse,
  entriesById: ReadonlyMap<string, CatalogEntry>,
): { kinds: HazardKind[]; entry?: CatalogEntry; isCertain: boolean } {
  const matched = response.matchedEntryId ? entriesById.get(response.matchedEntryId) : undefined;
  const isCertain = response.resolution !== 'low_confidence';
  const candidateId = response.candidates[0]?.entryId;
  const entry =
    matched ??
    (candidateId && (response.resolution === 'blocked_fungi' || !isCertain)
      ? entriesById.get(candidateId)
      : undefined);
  const kinds = entryHazards(entry);
  if (response.resolution === 'blocked_fungi' && !kinds.includes('fungi')) {
    // The top candidate is not the fungus here, so do not name it in the warning.
    return { kinds: ['fungi'], isCertain: true };
  }
  return { kinds, entry, isCertain };
}

export function scanWarningTone(
  resolution: ScanResponse['resolution'],
  hazards: readonly HazardKind[],
): 'caution' | 'danger' {
  return resolution === 'matched' && hazards.length === 0 ? 'caution' : 'danger';
}

/** A tracker alert remains dangerous even if its catalog entry cannot be resolved. */
export function trackHazards(
  track: Pick<TrackedObjectState, 'status' | 'response'>,
  entriesById: ReadonlyMap<string, CatalogEntry>,
): ReturnType<typeof scanHazards> {
  if (track.status !== 'hazard_alert' && track.status !== 'locked_match') {
    return { kinds: [], isCertain: false };
  }
  const hazards = scanHazards(track.response, entriesById);
  if (
    track.status === 'hazard_alert' &&
    !hazards.kinds.includes('fungi') &&
    !hazards.kinds.includes('toxic')
  ) {
    return { ...hazards, kinds: ['toxic', ...hazards.kinds] };
  }
  return hazards;
}

export function canAddFromScan(
  response: ScanResponse,
  entry: CatalogEntry | undefined,
): entry is CatalogEntry {
  return (
    response.resolution === 'matched' &&
    entry !== undefined &&
    entry.id === response.matchedEntryId &&
    canAddManually(entry)
  );
}

export function canMarkGearFromScan(response: ScanResponse): boolean {
  return response.resolution === 'matched' && response.matchedGearId !== undefined;
}

export function needsScanChecklist(
  response: ScanResponse,
  entry: CatalogEntry | undefined,
): boolean {
  return response.requiresFoodChecklist || needsWhitelistChecklist(entry);
}

/**
 * Value stored as `confirmedChecklist`, which unlocks food recipes. Only scans that passed the
 * core food gate can earn it; ticking boxes on any other scan never does.
 */
export function scanConfirmedChecklist(
  response: ScanResponse,
  checks: readonly boolean[],
  expected: number,
): boolean {
  return response.requiresFoodChecklist ? checklistComplete(checks, expected) : false;
}
