import { createHash, randomUUID } from 'node:crypto';
import { spawn, type ChildProcessWithoutNullStreams } from 'node:child_process';
import { existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import readline from 'node:readline';
import { fileURLToPath } from 'node:url';
import {
  assertExifStripped,
  decodeBase64ToBytes,
  evaluateScanSafetyGates,
  type CanonicalGearId,
  type CatalogEntry,
  type GearItem,
  type RawScanCandidate,
  type ScanProvider,
  type ScanRequest,
  type ScanResponse,
  type VisionRecognitionPort,
} from '@app-sinhton/core';

const MODULE_DIR = dirname(fileURLToPath(import.meta.url));
export const DEFAULT_BIOCLIP_URL = 'http://127.0.0.1:8765';
export const DEFAULT_PYTHON_BIN = '/home/antigravity/.venvs/bioclip/bin/python';
export const DEFAULT_DAEMON_SCRIPT = resolve(MODULE_DIR, '..', 'python', 'bioclip_daemon.py');
export const DEFAULT_TAXONOMY_CACHE_PATH = resolve(
  MODULE_DIR,
  '..',
  'data',
  'gbif-taxonomy-cache.json',
);
export const DEFAULT_PROTOTYPE_MANIFEST_PATH = resolve(
  MODULE_DIR,
  '..',
  'data',
  'prototype-manifest.json',
);

interface DaemonCandidate {
  entryId?: string;
  matchedGearId?: CanonicalGearId;
  materialCategorySlug?: string;
  confidence: number;
  rawCosine?: number;
  entryType?: CatalogEntry['entryType'];
  safetyLabel?: CatalogEntry['safetyLabel'];
  isProtected?: boolean;
  edibleWhitelist?: boolean;
  provider?: ScanProvider;
}

interface DaemonClassifyResponse {
  ok: boolean;
  error?: string;
  mode?: 'species' | 'whole_material' | 'gear_tool';
  provider?: ScanProvider;
  detectedFungi?: boolean;
  isOodNonPlant?: boolean;
  matchedGearId?: CanonicalGearId | null;
  gearConfidence?: number;
  materialCategorySlug?: string;
  materialConfidence?: number;
  candidates?: DaemonCandidate[];
}

interface DaemonHealthResponse {
  ok: boolean;
  modelId?: string;
  openClipModelId?: string;
  backbones?: string[];
  loadedEntries?: number;
  loadedBioEntries?: number;
  loadedMaterialEntries?: number;
  loadedGearItems?: number;
  entriesDigest?: string;
  ready?: boolean;
}

export interface BioClipAdapterOptions {
  entries?: readonly CatalogEntry[];
  /** Alias for `entries` used by @app-sinhton/vision-eval. */
  catalogEntries?: readonly CatalogEntry[];
  gearItems?: readonly GearItem[];
  baseUrl?: string;
  pythonBin?: string;
  daemonScriptPath?: string;
  taxonomyCachePath?: string;
  prototypeManifestPath?: string;
  requestTimeoutMs?: number;
  autoSpawnStdio?: boolean;
  cacheEnabled?: boolean;
}

export interface ReloadDaemonOptions {
  entries: readonly CatalogEntry[];
  gearItems?: readonly GearItem[];
  baseUrl?: string;
  taxonomyCachePath?: string;
  prototypeManifestPath?: string;
  calibration?: Record<string, number>;
  timeoutMs?: number;
}

export async function reloadBioClipDaemon(
  options: ReloadDaemonOptions,
): Promise<DaemonHealthResponse> {
  const baseUrl = (options.baseUrl ?? DEFAULT_BIOCLIP_URL).replace(/\/+$/, '');
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), options.timeoutMs ?? 90_000);
  try {
    const res = await fetch(`${baseUrl}/reload`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        entries: options.entries,
        gearItems: options.gearItems,
        taxonomyCachePath: options.taxonomyCachePath ?? DEFAULT_TAXONOMY_CACHE_PATH,
        prototypeManifestPath: options.prototypeManifestPath ?? DEFAULT_PROTOTYPE_MANIFEST_PATH,
        calibration: options.calibration,
      }),
      signal: controller.signal,
    });
    if (!res.ok) {
      const text = await res.text();
      throw new Error(`Dual-vision daemon /reload failed (${res.status}): ${text}`);
    }
    return (await res.json()) as DaemonHealthResponse;
  } finally {
    clearTimeout(timer);
  }
}

class StdioBioClipWorker {
  private proc: ChildProcessWithoutNullStreams | null = null;
  private rl: readline.Interface | null = null;
  private pending: Array<{
    resolve: (val: Record<string, unknown>) => void;
    reject: (err: Error) => void;
  }> = [];
  private chain: Promise<unknown> = Promise.resolve();
  private reloadedDigest = '';

  constructor(
    private readonly pythonBin: string,
    private readonly scriptPath: string,
  ) {}

  private ensureStarted(): void {
    if (this.proc && !this.proc.killed) {
      return;
    }
    this.proc = spawn(this.pythonBin, [this.scriptPath, '--stdio'], {
      stdio: ['pipe', 'pipe', 'pipe'],
    });
    this.rl = readline.createInterface({ input: this.proc.stdout });
    this.rl.on('line', (line) => {
      const waiter = this.pending.shift();
      if (!waiter) return;
      try {
        waiter.resolve(JSON.parse(line) as Record<string, unknown>);
      } catch (err) {
        waiter.reject(err instanceof Error ? err : new Error(String(err)));
      }
    });
    this.proc.on('exit', (code) => {
      const err = new Error(`Dual-vision stdio worker exited unexpectedly (code=${code ?? 'null'})`);
      while (this.pending.length > 0) {
        this.pending.shift()?.reject(err);
      }
      this.proc = null;
      this.rl = null;
      this.reloadedDigest = '';
    });
  }

  send(payload: Record<string, unknown>): Promise<Record<string, unknown>> {
    const task = this.chain.then(
      () =>
        new Promise<Record<string, unknown>>((resolvePromise, rejectPromise) => {
          this.ensureStarted();
          this.pending.push({ resolve: resolvePromise, reject: rejectPromise });
          this.proc!.stdin.write(`${JSON.stringify(payload)}\n`);
        }),
    );
    this.chain = task.catch(() => undefined);
    return task;
  }

  async ensureLoaded(
    entries: readonly CatalogEntry[],
    gearItems: readonly GearItem[] | undefined,
    digest: string,
    taxonomyCachePath: string,
    prototypeManifestPath: string,
  ): Promise<void> {
    if (this.reloadedDigest === digest) return;
    const res = await this.send({
      cmd: 'reload',
      entries,
      gearItems,
      taxonomyCachePath,
      prototypeManifestPath,
    });
    if (!res.ok) {
      throw new Error(`Dual-vision stdio reload failed: ${String(res.error ?? 'unknown')}`);
    }
    this.reloadedDigest = digest;
  }

  dispose(): void {
    this.rl?.close();
    this.proc?.kill();
    this.proc = null;
    this.rl = null;
    this.reloadedDigest = '';
  }
}

function computeIndexDigest(
  entries: readonly CatalogEntry[],
  gearItems?: readonly GearItem[],
): string {
  const approvedIds = entries
    .filter((e) => e.status === 'approved' && !e.isQuarantined)
    .map((e) => e.id);
  const gearIds = (gearItems ?? []).map((g) => g.id);
  return createHash('sha256')
    .update(JSON.stringify({ entries: approvedIds, gear: gearIds }))
    .digest('hex')
    .slice(0, 16);
}

/**
 * Dual-backbone local vision adapter (BioCLIP + OpenCLIP ViT-B-32) implementing
 * VisionRecognitionPort across plants/fungi, natural materials, and outdoor gear.
 */
export class BioClipVisionAdapter implements VisionRecognitionPort {
  readonly adapterId = 'dual-bioclip-openclip-harness';
  readonly mode = 'offline_model_harness' as const;

  private readonly entries: readonly CatalogEntry[];
  private readonly gearItems?: readonly GearItem[];
  private readonly entriesById: Map<string, CatalogEntry>;
  private readonly approvedDigest: string;
  private readonly baseUrl: string;
  private readonly pythonBin: string;
  private readonly daemonScriptPath: string;
  private readonly taxonomyCachePath: string;
  private readonly prototypeManifestPath: string;
  private readonly requestTimeoutMs: number;
  private readonly autoSpawnStdio: boolean;
  private readonly cacheEnabled: boolean;
  private readonly rawCache = new Map<string, DaemonClassifyResponse>();
  private stdioWorker: StdioBioClipWorker | null = null;
  private httpSyncedForDigest = '';

  constructor(options: BioClipAdapterOptions) {
    const resolvedEntries = options.entries ?? options.catalogEntries;
    if (!resolvedEntries) {
      throw new Error('BioClipVisionAdapter requires `entries` (or `catalogEntries`).');
    }
    this.entries = [...resolvedEntries];
    this.gearItems = options.gearItems ? [...options.gearItems] : undefined;
    this.entriesById = new Map(this.entries.map((e) => [e.id, e]));
    this.approvedDigest = computeIndexDigest(this.entries, this.gearItems);
    this.baseUrl = (options.baseUrl ?? DEFAULT_BIOCLIP_URL).replace(/\/+$/, '');
    this.pythonBin = options.pythonBin ?? DEFAULT_PYTHON_BIN;
    this.daemonScriptPath = options.daemonScriptPath ?? DEFAULT_DAEMON_SCRIPT;
    this.taxonomyCachePath = options.taxonomyCachePath ?? DEFAULT_TAXONOMY_CACHE_PATH;
    this.prototypeManifestPath = options.prototypeManifestPath ?? DEFAULT_PROTOTYPE_MANIFEST_PATH;
    this.requestTimeoutMs = options.requestTimeoutMs ?? 30_000;
    this.autoSpawnStdio = options.autoSpawnStdio ?? true;
    this.cacheEnabled = options.cacheEnabled ?? true;
  }

  private async fetchHealth(): Promise<DaemonHealthResponse | null> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3_000);
    try {
      const res = await fetch(`${this.baseUrl}/health`, { signal: controller.signal });
      if (!res.ok) return null;
      return (await res.json()) as DaemonHealthResponse;
    } catch {
      return null;
    } finally {
      clearTimeout(timer);
    }
  }

  async isAvailable(): Promise<boolean> {
    const health = await this.fetchHealth();
    if (health?.ok) return true;
    return this.autoSpawnStdio && existsSync(this.pythonBin) && existsSync(this.daemonScriptPath);
  }

  private async classifyViaHttp(
    imageBase64: string,
    organHint?: ScanRequest['organHint'],
  ): Promise<DaemonClassifyResponse | null> {
    const health = await this.fetchHealth();
    if (!health?.ok) {
      return null;
    }

    const expectedCount = this.entries.filter(
      (e) => e.status === 'approved' && !e.isQuarantined,
    ).length;

    if (
      !health.ready ||
      health.loadedEntries !== expectedCount ||
      this.httpSyncedForDigest !== this.approvedDigest
    ) {
      await reloadBioClipDaemon({
        entries: this.entries,
        gearItems: this.gearItems,
        baseUrl: this.baseUrl,
        taxonomyCachePath: this.taxonomyCachePath,
        prototypeManifestPath: this.prototypeManifestPath,
        timeoutMs: 90_000,
      });
      this.httpSyncedForDigest = this.approvedDigest;
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.requestTimeoutMs);
    try {
      const res = await fetch(`${this.baseUrl}/classify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageBase64, organHint }),
        signal: controller.signal,
      });
      const json = (await res.json()) as DaemonClassifyResponse;
      if (!res.ok || !json.ok) {
        throw new Error(`Dual-vision HTTP /classify error (${res.status}): ${json.error ?? 'unknown'}`);
      }
      return json;
    } finally {
      clearTimeout(timer);
    }
  }

  private async classifyViaStdio(
    imageBase64: string,
    organHint?: ScanRequest['organHint'],
  ): Promise<DaemonClassifyResponse> {
    if (!this.stdioWorker) {
      this.stdioWorker = new StdioBioClipWorker(this.pythonBin, this.daemonScriptPath);
    }
    await this.stdioWorker.ensureLoaded(
      this.entries,
      this.gearItems,
      this.approvedDigest,
      this.taxonomyCachePath,
      this.prototypeManifestPath,
    );
    const res = (await this.stdioWorker.send({
      cmd: 'classify',
      imageBase64,
      organHint,
    })) as unknown as DaemonClassifyResponse;
    if (!res.ok) {
      throw new Error(`Dual-vision stdio classify failed: ${res.error ?? 'unknown'}`);
    }
    return res;
  }

  async identify(request: ScanRequest): Promise<ScanResponse> {
    // Privacy guard MUST execute before caching or calling inference backend.
    assertExifStripped(request);

    const bytes = decodeBase64ToBytes(request.imageBase64);
    const imageSha256 = createHash('sha256').update(bytes).digest('hex');
    const cacheKey = `${request.organHint ?? 'auto'}:${imageSha256}`;

    let rawResult = this.cacheEnabled ? this.rawCache.get(cacheKey) : undefined;
    let cacheHit = rawResult !== undefined;

    if (!rawResult) {
      const httpRes = await this.classifyViaHttp(request.imageBase64, request.organHint);
      if (httpRes) {
        rawResult = httpRes;
      } else if (this.autoSpawnStdio) {
        rawResult = await this.classifyViaStdio(request.imageBase64, request.organHint);
      } else {
        throw new Error(
          `Dual-vision daemon unreachable at ${this.baseUrl} and stdio fallback disabled.`,
        );
      }
      if (this.cacheEnabled) {
        this.rawCache.set(cacheKey, rawResult);
      }
      cacheHit = false;
    }

    const defaultProvider: ScanProvider =
      rawResult.provider ??
      (request.organHint === 'gear_tool' || request.organHint === 'whole_material'
        ? 'openclip_vision'
        : 'local_model_harness');

    const mappedCandidates: RawScanCandidate[] = (rawResult.candidates ?? []).map((c) => ({
      entryId: c.entryId,
      matchedGearId: c.matchedGearId,
      materialCategorySlug: c.materialCategorySlug,
      confidence: c.confidence,
      provider: c.provider ?? defaultProvider,
      entryType: c.entryType,
      safetyLabel: c.safetyLabel,
      isProtected: c.isProtected,
      edibleWhitelist: c.edibleWhitelist,
    }));

    return evaluateScanSafetyGates({
      requestId: randomUUID(),
      imageSha256,
      provider: defaultProvider,
      organHint: request.organHint,
      candidates: mappedCandidates,
      catalogEntriesById: this.entriesById,
      detectedFungi: rawResult.detectedFungi === true,
      matchedGearId: rawResult.matchedGearId ?? undefined,
      gearConfidence: rawResult.gearConfidence,
      materialCategorySlug: rawResult.materialCategorySlug,
      materialConfidence: rawResult.materialConfidence,
      cacheHit,
    });
  }

  dispose(): void {
    this.stdioWorker?.dispose();
    this.stdioWorker = null;
  }
}

export function createBioClipAdapter(options: BioClipAdapterOptions): BioClipVisionAdapter {
  return new BioClipVisionAdapter(options);
}
