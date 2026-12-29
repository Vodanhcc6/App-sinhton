/**
 * Exports the curated approved catalog + gear seed into a committed JSON snapshot
 * (`packages/vision-harness/data/lan-catalog-snapshot.json`) so the Tier-2 LAN server
 * can be started on a PC that only has Python (no Node / npm / bash / WSL), e.g. Windows.
 *
 * Usage:
 *   npm run vision:lan-snapshot          # regenerate the snapshot
 *   npm run vision:lan-snapshot -- --check   # exit 1 if the snapshot is stale
 *
 * The snapshot is deterministic (no timestamps) so `--check` can be used in CI/tests.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildLanCatalogSnapshot, serializeLanCatalogSnapshot } from '../src/lan-catalog-snapshot';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const LAN_SNAPSHOT_PATH = path.resolve(__dirname, '..', 'data', 'lan-catalog-snapshot.json');

function main(): void {
  const checkOnly = process.argv.includes('--check');
  const snapshot = buildLanCatalogSnapshot();
  const serialized = serializeLanCatalogSnapshot(snapshot);

  if (checkOnly) {
    const current = fs.existsSync(LAN_SNAPSHOT_PATH) ? fs.readFileSync(LAN_SNAPSHOT_PATH, 'utf-8') : '';
    if (current !== serialized) {
      console.error(
        `[lan-snapshot] STALE: ${path.relative(process.cwd(), LAN_SNAPSHOT_PATH)} không khớp catalog hiện tại. ` +
          'Chạy `npm run vision:lan-snapshot` rồi commit lại.',
      );
      process.exit(1);
    }
    console.log(`[lan-snapshot] OK (${snapshot.entries.length} entries + ${snapshot.gear.length} gear, sha=${snapshot.contentSha256.slice(0, 12)})`);
    return;
  }

  fs.writeFileSync(LAN_SNAPSHOT_PATH, serialized, 'utf-8');
  console.log(
    `[lan-snapshot] Wrote ${path.relative(process.cwd(), LAN_SNAPSHOT_PATH)} ` +
      `(${snapshot.entries.length} approved entries + ${snapshot.gear.length} gear, ` +
      `${(Buffer.byteLength(serialized) / 1024).toFixed(1)} KiB, sha=${snapshot.contentSha256.slice(0, 12)})`,
  );
}

main();
