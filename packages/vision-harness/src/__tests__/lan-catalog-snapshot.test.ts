import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { buildLanCatalogSnapshot, serializeLanCatalogSnapshot } from '../lan-catalog-snapshot';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SNAPSHOT_PATH = path.resolve(__dirname, '..', '..', 'data', 'lan-catalog-snapshot.json');

test('committed LAN catalog snapshot is in sync with @app-sinhton/core (run `npm run vision:lan-snapshot`)', () => {
  const expected = serializeLanCatalogSnapshot(buildLanCatalogSnapshot());
  const actual = fs.readFileSync(SNAPSHOT_PATH, 'utf-8');
  assert.equal(actual, expected);
});

test('LAN snapshot only ships approved, non-quarantined entries', () => {
  const snapshot = JSON.parse(fs.readFileSync(SNAPSHOT_PATH, 'utf-8'));
  assert.ok(Array.isArray(snapshot.entries) && snapshot.entries.length > 0);
  assert.ok(Array.isArray(snapshot.gear) && snapshot.gear.length > 0);
  for (const entry of snapshot.entries) {
    assert.equal(entry.status, 'approved', `${entry.id} must be approved`);
    assert.notEqual(entry.isQuarantined, true, `${entry.id} must not be quarantined`);
  }
});
