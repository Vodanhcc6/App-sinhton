import { createHash } from 'node:crypto';
import { CURATED_CATALOG_ENTRIES, GEAR_ITEMS_SEED, type CatalogEntry, type GearItem } from '@app-sinhton/core';

/**
 * Committed, Node-free catalog snapshot consumed by `python/start_lan_server.py`
 * so the optional Tier-2 LAN server runs on a Windows PC with only Python installed.
 *
 * Only `status === 'approved'` and non-quarantined entries are exported (AGENTS.md safety rule #1).
 */
export interface LanCatalogSnapshot {
  schemaVersion: 1;
  description: string;
  /** SHA-256 over `JSON.stringify({ entries, gear })`, used by the launcher log + staleness tests. */
  contentSha256: string;
  entries: CatalogEntry[];
  gear: GearItem[];
}

export const LAN_SNAPSHOT_DESCRIPTION =
  'Ảnh chụp catalog đã duyệt (status=approved, không quarantine) + gear seed cho máy chủ LAN Tier-2 chạy chỉ bằng Python (Windows không cần Node/npm/WSL). Sinh tự động bằng `npm run vision:lan-snapshot` — KHÔNG sửa tay.';

export function selectLanApprovedEntries(entries: readonly CatalogEntry[] = CURATED_CATALOG_ENTRIES): CatalogEntry[] {
  return entries.filter((e) => e.status === 'approved' && !e.isQuarantined);
}

export function buildLanCatalogSnapshot(
  entries: readonly CatalogEntry[] = CURATED_CATALOG_ENTRIES,
  gear: readonly GearItem[] = GEAR_ITEMS_SEED,
): LanCatalogSnapshot {
  const approved = selectLanApprovedEntries(entries);
  const gearCopy = [...gear];
  const contentSha256 = createHash('sha256')
    .update(JSON.stringify({ entries: approved, gear: gearCopy }))
    .digest('hex');
  return {
    schemaVersion: 1,
    description: LAN_SNAPSHOT_DESCRIPTION,
    contentSha256,
    entries: approved,
    gear: gearCopy,
  };
}

export function serializeLanCatalogSnapshot(snapshot: LanCatalogSnapshot): string {
  return `${JSON.stringify(snapshot, null, 1)}\n`;
}
