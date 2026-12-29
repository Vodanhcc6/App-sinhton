/**
 * One-command launcher for the optional PC Wi-Fi LAN Tier-2 Dual-Backbone server
 * (`BioCLIP` + `OpenCLIP ViT-B-32`).
 *
 * Usage on a PC on the same Wi-Fi network as the Android phone:
 *   npm run vision:lan-server
 *
 * Automatically exports the curated approved catalog + gear items to temporary JSON,
 * binds `bioclip_daemon.py` on `0.0.0.0:8765`, and prints the exact `http://<LAN-IP>:8765`
 * URL to paste into the phone app under `Từ điển -> Cài đặt -> Hybrid Tier 2`.
 */

import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { CURATED_CATALOG_ENTRIES, GEAR_ITEMS_SEED } from '@app-sinhton/core';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const HARNESS_ROOT = path.resolve(__dirname, '..');
const DAEMON_PY = path.join(HARNESS_ROOT, 'python', 'bioclip_daemon.py');
const TAXONOMY_JSON = path.join(HARNESS_ROOT, 'data', 'gbif-taxonomy-cache.json');
const PROTOTYPES_JSON = path.join(HARNESS_ROOT, 'data', 'prototype-manifest.json');

function resolvePythonExecutable(): string {
  const candidates = [
    process.env.VISION_PYTHON,
    path.join(os.homedir(), '.venvs', 'bioclip', 'bin', 'python'),
    path.join(os.homedir(), '.venvs', 'bioclip', 'bin', 'python3'),
    'python3',
    'python',
  ].filter((c): c is string => Boolean(c));

  for (const candidate of candidates) {
    if (candidate === 'python3' || candidate === 'python' || fs.existsSync(candidate)) {
      return candidate;
    }
  }
  return 'python3';
}

function getLanIpv4Addresses(): string[] {
  const nets = os.networkInterfaces();
  const ips: string[] = [];
  for (const entries of Object.values(nets)) {
    for (const net of entries ?? []) {
      if (net.family === 'IPv4' && !net.internal) {
        ips.push(net.address);
      }
    }
  }
  return ips;
}

function main(): void {
  const port = Number(process.env.VISION_PORT ?? 8765);
  const host = process.env.VISION_HOST ?? '0.0.0.0';
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'app-sinhton-lan-'));
  const entriesPath = path.join(tmpDir, 'entries.json');
  const gearPath = path.join(tmpDir, 'gear.json');

  const approvedEntries = CURATED_CATALOG_ENTRIES.filter(
    (e) => e.status === 'approved' && !e.isQuarantined,
  );
  fs.writeFileSync(entriesPath, JSON.stringify(approvedEntries), 'utf-8');
  fs.writeFileSync(gearPath, JSON.stringify(GEAR_ITEMS_SEED), 'utf-8');

  const lanIps = getLanIpv4Addresses();
  const pyBin = resolvePythonExecutable();

  console.log('================================================================');
  console.log(' App-sinhton — Hybrid Tier-2 LAN Server (BioCLIP + OpenCLIP)');
  console.log('================================================================');
  console.log(`Loaded catalog: ${approvedEntries.length} approved entries + ${GEAR_ITEMS_SEED.length} gear items`);
  if (lanIps.length > 0) {
    console.log('Nhập 1 trong các URL sau vào điện thoại (Từ điển -> Cài đặt -> Tier 2):');
    for (const ip of lanIps) {
      console.log(`  👉 http://${ip}:${port}`);
    }
  } else {
    console.log(`Server lắng nghe tại: http://${host}:${port}`);
  }
  console.log('================================================================\n');

  const args = [
    DAEMON_PY,
    '--host',
    host,
    '--serve',
    String(port),
    '--entries',
    entriesPath,
    '--gear',
    gearPath,
  ];
  if (fs.existsSync(TAXONOMY_JSON)) {
    args.push('--taxonomy', TAXONOMY_JSON);
  }
  if (fs.existsSync(PROTOTYPES_JSON)) {
    args.push('--prototypes', PROTOTYPES_JSON);
  }

  const child = spawn(pyBin, args, { stdio: 'inherit' });
  const cleanup = () => {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  };
  child.on('exit', (code) => {
    cleanup();
    process.exit(code ?? 0);
  });
  process.on('SIGINT', () => {
    child.kill('SIGINT');
  });
  process.on('SIGTERM', () => {
    child.kill('SIGTERM');
  });
}

main();
