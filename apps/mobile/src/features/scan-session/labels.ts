import type { CatalogEntry, ScanResponse } from '@app-sinhton/core';
import { STATIC_CATALOG_REFS } from '../../state/app-store';

export function gearOf(response: ScanResponse) {
  return response.matchedGearId
    ? STATIC_CATALOG_REFS.gearItems.find((g) => g.id === response.matchedGearId)
    : undefined;
}

export function entryOf(
  response: ScanResponse,
  entriesById: ReadonlyMap<string, CatalogEntry>,
): CatalogEntry | undefined {
  return response.matchedEntryId ? entriesById.get(response.matchedEntryId) : undefined;
}

export function scanTitleVi(
  response: ScanResponse,
  entriesById: ReadonlyMap<string, CatalogEntry>,
): string {
  if (response.resolution === 'blocked_fungi') return 'Nấm hoang dã';
  return (
    gearOf(response)?.nameVi ??
    entryOf(response, entriesById)?.commonNameVi ??
    (response.resolution === 'low_confidence' ? 'Chưa chắc chắn' : 'Không nhận ra')
  );
}
export { suspectedEntryOf } from './tier2-report';
