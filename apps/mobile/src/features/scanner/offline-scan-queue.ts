import { assertExifStripped, type ScanRequest } from '@app-sinhton/core';

export const DEFAULT_MAX_OFFLINE_QUEUE = 10;

export interface QueuedScanItem {
  queueId: string;
  request: ScanRequest;
  queuedAt: string;
  retryCount: number;
}

/**
 * In-memory / pluggable local queue for EXIF-stripped scans captured while offline (SPEC-01 §2.4).
 * Capped at maxItems (default 10) to bound storage on field devices.
 */
export class OfflineScanQueue {
  private readonly items: QueuedScanItem[] = [];
  private readonly maxItems: number;
  private counter = 0;

  constructor(maxItems: number = DEFAULT_MAX_OFFLINE_QUEUE) {
    this.maxItems = Math.max(1, maxItems);
  }

  enqueue(request: ScanRequest, nowIso: string = new Date().toISOString()): QueuedScanItem {
    // Only EXIF-stripped clean images may enter offline storage.
    assertExifStripped(request);

    while (this.items.length >= this.maxItems) {
      this.items.shift();
    }

    const item: QueuedScanItem = {
      queueId: `scan_q_${++this.counter}`,
      request,
      queuedAt: nowIso,
      retryCount: 0,
    };
    this.items.push(item);
    return item;
  }

  list(): QueuedScanItem[] {
    return [...this.items];
  }

  remove(queueId: string): boolean {
    const idx = this.items.findIndex((item) => item.queueId === queueId);
    if (idx === -1) return false;
    this.items.splice(idx, 1);
    return true;
  }

  clear(): void {
    this.items.length = 0;
  }

  get size(): number {
    return this.items.length;
  }
}
