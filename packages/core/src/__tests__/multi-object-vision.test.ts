import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  computeFillCenterViewport,
  MultiObjectSpatialTracker,
  proposeObjectRegions,
  type CatalogEntry,
  type ScanResponse,
} from '../index';

function makeCanvas(w: number, h: number, bg: [number, number, number]): Uint8Array {
  const buf = new Uint8Array(w * h * 4);
  for (let i = 0; i < w * h; i++) {
    buf[i * 4] = bg[0];
    buf[i * 4 + 1] = bg[1];
    buf[i * 4 + 2] = bg[2];
    buf[i * 4 + 3] = 255;
  }
  return buf;
}

function paintRect(
  buf: Uint8Array,
  w: number,
  h: number,
  x0: number,
  y0: number,
  rw: number,
  rh: number,
  rgb: [number, number, number],
): void {
  for (let y = Math.max(0, y0); y < Math.min(h, y0 + rh); y++) {
    for (let x = Math.max(0, x0); x < Math.min(w, x0 + rw); x++) {
      const i = (y * w + x) * 4;
      buf[i] = rgb[0];
      buf[i + 1] = rgb[1];
      buf[i + 2] = rgb[2];
      buf[i + 3] = 255;
    }
  }
}

function makeResp(overrides: Partial<ScanResponse>): ScanResponse {
  return {
    requestId: 'req_1',
    imageSha256: '0'.repeat(64),
    resolution: 'matched',
    confidence: 0.9,
    candidates: [],
    foodSpiceAllowed: false,
    requiresFoodChecklist: false,
    requiresManualPartStateSelection: true,
    warningsVi: [],
    disclaimerVi: 'disclaimer',
    emergencyNumber: '112',
    cacheHit: false,
    provider: 'local_model_harness',
    analyzedAt: '2026-12-20T00:00:00Z',
    ...overrides,
  };
}

const WHITELIST_ENTRY: CatalogEntry = {
  id: 'allium_odorum',
  entryType: 'plant',
  scientificName: 'Allium odorum',
  commonNameVi: 'Hẹ',
  aliasesVi: [],
  safetyLabel: 'safe_whitelist',
  edibleWhitelist: true,
  isProtected: false,
  descriptionVi: 'Hẹ',
  identificationTraits: {},
  lookalikeWarnings: [],
  regionCodes: ['dong_nam_bo'],
  media: [],
  status: 'approved',
  reviewLevel: 'peer_reviewed',
  reviewedBy: 'team',
  reviewedAt: '2026-12-20T00:00:00Z',
  sources: [],
  licenseTag: 'self-authored',
  isQuarantined: false,
  createdAt: '2026-12-20T00:00:00Z',
  updatedAt: '2026-12-20T00:00:00Z',
};

const TOXIC_ENTRY: CatalogEntry = {
  ...WHITELIST_ENTRY,
  id: 'gelsemium_elegans',
  commonNameVi: 'Lá ngón',
  safetyLabel: 'toxic',
  edibleWhitelist: false,
};

describe('multi-object-region-proposer', () => {
  it('computes inverse FILL_CENTER viewport for 4:3 image inside tall phone screen', () => {
    const vp = computeFillCenterViewport(1200, 900, 400, 800);
    assert.equal(vp.height, 900);
    assert.equal(Math.round(vp.width), 450);
    assert.equal(Math.round(vp.x0), 375);
    assert.equal(vp.y0, 0);
  });

  it('detects 3 separated colored objects and returns square crops', () => {
    const w = 320;
    const h = 240;
    const buf = makeCanvas(w, h, [215, 210, 200]);
    paintRect(buf, w, h, 24, 50, 68, 84, [30, 155, 45]); // green object left
    paintRect(buf, w, h, 128, 110, 72, 72, [210, 40, 35]); // red object center-bottom
    paintRect(buf, w, h, 226, 48, 66, 80, [22, 85, 195]); // blue object right

    const regions = proposeObjectRegions(buf, w, h, { maxRegions: 4 });
    assert.equal(regions.length, 3);
    for (const r of regions) {
      assert.equal(r.isFallbackFullScene, false);
      assert.ok(r.cropX >= 0 && r.cropY >= 0);
      assert.ok(r.cropX + r.cropSide <= w);
      assert.ok(r.cropY + r.cropSide <= h);
    }
    const xs = regions.map((r) => r.centroidNormX).sort((a, b) => a - b);
    assert.ok(xs[0]! < 0.30);
    assert.ok(xs[1]! > 0.38 && xs[1]! < 0.62);
    assert.ok(xs[2]! > 0.70);
  });

  it('separates touching red and green objects via color-coherent region growing', () => {
    const w = 320;
    const h = 240;
    const buf = makeCanvas(w, h, [220, 220, 220]);
    paintRect(buf, w, h, 80, 70, 76, 90, [25, 165, 40]);
    paintRect(buf, w, h, 156, 70, 76, 90, [215, 35, 35]);

    const regions = proposeObjectRegions(buf, w, h, { maxRegions: 3 });
    assert.equal(regions.length, 2);
    assert.ok(Math.abs(regions[0]!.centroidNormX - regions[1]!.centroidNormX) > 0.20);
  });

  it('returns 1 fallback full-scene region on uniform empty background', () => {
    const buf = makeCanvas(160, 120, [140, 120, 100]);
    const regions = proposeObjectRegions(buf, 160, 120, { maxRegions: 3 });
    assert.equal(regions.length, 1);
    assert.equal(regions[0]!.isFallbackFullScene, true);
  });

  it('keeps a single elongated shaded object (> 50% span) as 1 region without splitting', () => {
    const w = 320;
    const h = 240;
    const buf = makeCanvas(w, h, [215, 210, 200]);
    // Paint a shaded cucumber spanning ~68% width with a gentle shadow band in the middle
    const x0 = 52;
    const x1 = 268;
    const y0 = 96;
    const y1 = 148;
    for (let y = y0; y < y1; y++) {
      for (let x = x0; x < x1; x++) {
        const nx = (x - x0) / (x1 - x0); // [0, 1]
        // Slight dip in brightness/contrast near center (simulating shading, no true valley or hue jump)
        const shade = 1 - 0.18 * Math.exp(-(((nx - 0.5) / 0.16) ** 2));
        const r = Math.round(52 * shade);
        const g = Math.round(142 * shade);
        const b = Math.round(54 * shade);
        const i = (y * w + x) * 4;
        buf[i] = r;
        buf[i + 1] = g;
        buf[i + 2] = b;
        buf[i + 3] = 255;
      }
    }

    const regions = proposeObjectRegions(buf, w, h, { maxRegions: 3 });
    assert.equal(regions.length, 1);
    assert.equal(regions[0]!.isFallbackFullScene, false);
    assert.ok(regions[0]!.bboxNorm.width > 0.50);
  });

  it('suppresses patterned high-contrast ceramic tile checkerboard background to fallback (0 tracker rings)', () => {
    const w = 320;
    const h = 240;
    const buf = new Uint8Array(w * h * 4);
    const tile = 32;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const isDark = ((Math.floor(x / tile) + Math.floor(y / tile)) & 1) === 1;
        const c = isDark ? 68 : 228;
        const i = (y * w + x) * 4;
        buf[i] = c;
        buf[i + 1] = c;
        buf[i + 2] = isDark ? 72 : 224;
        buf[i + 3] = 255;
      }
    }

    const regions = proposeObjectRegions(buf, w, h, { maxRegions: 3 });
    assert.equal(regions.length, 1);
    assert.equal(regions[0]!.isFallbackFullScene, true);

    const tracker = new MultiObjectSpatialTracker();
    const out = tracker.pushFrame([
      {
        region: regions[0]!,
        response: makeResp({ resolution: 'unidentified', confidence: 0 }),
      },
    ]);
    assert.equal(out.length, 0);
  });
});

describe('MultiObjectSpatialTracker', () => {
  const entries = new Map<string, CatalogEntry>([
    [WHITELIST_ENTRY.id, WHITELIST_ENTRY],
    [TOXIC_ENTRY.id, TOXIC_ENTRY],
  ]);

  it('suppresses empty-desk fallback unidentified frames (0 rings)', () => {
    const tracker = new MultiObjectSpatialTracker({ entriesById: entries });
    const out = tracker.pushFrame([
      {
        region: {
          id: 'r_0',
          centroidNormX: 0.5,
          centroidNormY: 0.5,
          bboxNorm: { x: 0.1, y: 0.1, width: 0.8, height: 0.8 },
          cropX: 20,
          cropY: 10,
          cropSide: 100,
          saliencyScore: 0.05,
          areaRatio: 1,
          isFallbackFullScene: true,
        },
        response: makeResp({ resolution: 'unidentified', confidence: 0 }),
      },
    ]);
    assert.equal(out.length, 0);
  });

  it('progresses ring from 0.52 loading to 1.0 locked_match and re-verifies foodSpiceAllowed >= 0.85', () => {
    const tracker = new MultiObjectSpatialTracker({ entriesById: entries });
    const region = {
      id: 'r_0',
      centroidNormX: 0.3,
      centroidNormY: 0.4,
      bboxNorm: { x: 0.15, y: 0.25, width: 0.3, height: 0.3 },
      cropX: 10,
      cropY: 10,
      cropSide: 120,
      saliencyScore: 0.7,
      areaRatio: 0.12,
      isFallbackFullScene: false,
    };

    // Frame 1: loading at 0.52
    const f1 = tracker.pushFrame([
      {
        region,
        response: makeResp({
          resolution: 'matched',
          matchedEntryId: 'allium_odorum',
          confidence: 0.88,
          foodSpiceAllowed: true,
          requiresFoodChecklist: true,
        }),
      },
    ]);
    assert.equal(f1.length, 1);
    assert.equal(f1[0]!.status, 'loading');
    assert.equal(f1[0]!.progress, 0.52);
    assert.equal(f1[0]!.isLoaded, false);
    assert.equal(f1[0]!.response.foodSpiceAllowed, false);

    // Frame 2: averaged confidence = 0.84 (< 0.85) -> locked_match, but foodSpiceAllowed MUST be false
    const f2 = tracker.pushFrame([
      {
        region: { ...region, centroidNormX: 0.31, centroidNormY: 0.41 },
        response: makeResp({
          resolution: 'matched',
          matchedEntryId: 'allium_odorum',
          confidence: 0.80,
          foodSpiceAllowed: true,
          requiresFoodChecklist: true,
        }),
      },
    ]);
    assert.equal(f2.length, 1);
    assert.equal(f2[0]!.status, 'locked_match');
    assert.equal(f2[0]!.progress, 1);
    assert.equal(f2[0]!.isLoaded, true);
    assert.equal(f2[0]!.triggerHaptic, 'success');
    assert.equal(f2[0]!.response.foodSpiceAllowed, false);

    // Frame 3: high confidence pushes average >= 0.85 -> foodSpiceAllowed true + checklist required
    const f3 = tracker.pushFrame([
      {
        region,
        response: makeResp({
          resolution: 'matched',
          matchedEntryId: 'allium_odorum',
          confidence: 0.96,
          foodSpiceAllowed: true,
          requiresFoodChecklist: true,
        }),
      },
    ]);
    assert.equal(f3[0]!.response.foodSpiceAllowed, true);
    assert.equal(f3[0]!.response.requiresFoodChecklist, true);
  });

  it('triggers 0-latency hazard_alert on fungi or toxic frame and supports Tier-2 merge', () => {
    const tracker = new MultiObjectSpatialTracker({ entriesById: entries });
    const region = {
      id: 'r_0',
      centroidNormX: 0.7,
      centroidNormY: 0.6,
      bboxNorm: { x: 0.55, y: 0.45, width: 0.3, height: 0.3 },
      cropX: 100,
      cropY: 80,
      cropSide: 120,
      saliencyScore: 0.65,
      areaRatio: 0.1,
      isFallbackFullScene: false,
    };

    const f1 = tracker.pushFrame([
      {
        region,
        response: makeResp({
          resolution: 'blocked_fungi',
          confidence: 0.91,
          foodSpiceAllowed: true,
        }),
      },
    ]);
    assert.equal(f1[0]!.status, 'hazard_alert');
    assert.equal(f1[0]!.progress, 1);
    assert.equal(f1[0]!.isLoaded, true);
    assert.equal(f1[0]!.triggerHaptic, 'error');
    assert.equal(f1[0]!.response.foodSpiceAllowed, false);

    const merged = tracker.mergeServerVerification(
      0.2,
      0.3,
      makeResp({
        resolution: 'matched',
        matchedEntryId: 'gelsemium_elegans',
        confidence: 0.79,
      }),
    );
    const toxicTrack = merged.find((t) => Math.abs(t.centroidNormX - 0.2) < 0.05);
    assert.ok(toxicTrack);
    assert.equal(toxicTrack.status, 'hazard_alert');
    assert.equal(toxicTrack.source, 'tier2');
  });

  it('merges adjacent duplicate citrullus_lanatus peaks into 1 union-bbox track while keeping distant objects separate', () => {
    const watermelon: CatalogEntry = {
      ...WHITELIST_ENTRY,
      id: 'citrullus_lanatus',
      scientificName: 'Citrullus lanatus',
      commonNameVi: 'Dưa hấu',
    };
    const lime: CatalogEntry = {
      ...WHITELIST_ENTRY,
      id: 'citrus_aurantiifolia',
      scientificName: 'Citrus aurantiifolia',
      commonNameVi: 'Chanh ta',
    };
    const tracker = new MultiObjectSpatialTracker({
      entriesById: new Map<string, CatalogEntry>([
        [watermelon.id, watermelon],
        [lime.id, lime],
      ]),
    });

    const peak1 = {
      id: 'r_0',
      centroidNormX: 0.6644,
      centroidNormY: 0.4755,
      bboxNorm: { x: 0.375, y: 0.3125, width: 0.5469, height: 0.5208 },
      cropX: 336,
      cropY: 40,
      cropSide: 604,
      saliencyScore: 0.8472,
      areaRatio: 0.14,
      isFallbackFullScene: false,
    };
    const peak2 = {
      id: 'r_1',
      centroidNormX: 0.6901,
      centroidNormY: 0.2425,
      bboxNorm: { x: 0.4375, y: 0.1458, width: 0.4844, height: 0.2083 },
      cropX: 395,
      cropY: 0,
      cropSide: 535,
      saliencyScore: 0.8496,
      areaRatio: 0.0892,
      isFallbackFullScene: false,
    };
    const chili = {
      id: 'r_2',
      centroidNormX: 0.2763,
      centroidNormY: 0.713,
      bboxNorm: { x: 0.1406, y: 0.5625, width: 0.2969, height: 0.2917 },
      cropX: 101,
      cropY: 349,
      cropSide: 328,
      saliencyScore: 0.7873,
      areaRatio: 0.0651,
      isFallbackFullScene: false,
    };

    // Frame 1: 2 adjacent watermelon peaks (dist=0.234 <= 0.34) collapse into 1 loading track
    const f1 = tracker.pushFrame([
      {
        region: peak2,
        response: makeResp({ resolution: 'matched', matchedEntryId: 'citrullus_lanatus', confidence: 0.88 }),
      },
      {
        region: peak1,
        response: makeResp({ resolution: 'matched', matchedEntryId: 'citrullus_lanatus', confidence: 0.99 }),
      },
      {
        region: chili,
        response: makeResp({ resolution: 'matched', matchedEntryId: 'citrus_aurantiifolia', confidence: 0.82 }),
      },
    ]);
    assert.equal(f1.length, 2);
    const wm1 = f1.find((t) => t.targetKey === 'entry:citrullus_lanatus')!;
    assert.ok(wm1);
    assert.equal(wm1.status, 'loading');
    assert.equal(wm1.cropX, peak1.cropX);
    assert.equal(wm1.cropY, peak1.cropY);
    assert.equal(wm1.cropSide, peak1.cropSide);
    assert.equal(wm1.bboxNorm.x, 0.375);
    assert.equal(wm1.bboxNorm.y, 0.1458);
    assert.ok(Math.abs(wm1.bboxNorm.height - (0.3125 + 0.5208 - 0.1458)) < 0.002);
    // Weighted centroid lies between peak1 and peak2, closer to higher-confidence peak1
    assert.ok(wm1.centroidNormY > 0.34 && wm1.centroidNormY < 0.41);

    // Frame 2: single consensus lock confirms 1 merged watermelon track
    const f2 = tracker.pushFrame([
      {
        region: peak1,
        response: makeResp({ resolution: 'matched', matchedEntryId: 'citrullus_lanatus', confidence: 0.97 }),
      },
      {
        region: peak2,
        response: makeResp({ resolution: 'matched', matchedEntryId: 'citrullus_lanatus', confidence: 0.91 }),
      },
    ]);
    assert.equal(f2.filter((t) => t.targetKey === 'entry:citrullus_lanatus').length, 1);
    assert.equal(f2.find((t) => t.targetKey === 'entry:citrullus_lanatus')!.status, 'locked_match');

    // Distant same-species objects (two limes at opposite corners: dist=0.92 > 0.34, IoU=0 < 0.12) stay separate
    const distantTracker = new MultiObjectSpatialTracker({
      entriesById: new Map<string, CatalogEntry>([[lime.id, lime]]),
    });
    const out = distantTracker.pushFrame(
      [
        {
          region: {
            id: 'l_0',
            centroidNormX: 0.15,
            centroidNormY: 0.2,
            bboxNorm: { x: 0.05, y: 0.1, width: 0.2, height: 0.2 },
            cropX: 10,
            cropY: 10,
            cropSide: 120,
            saliencyScore: 0.7,
            areaRatio: 0.05,
            isFallbackFullScene: false,
          },
          response: makeResp({ resolution: 'matched', matchedEntryId: 'citrus_aurantiifolia', confidence: 0.92 }),
        },
        {
          region: {
            id: 'l_1',
            centroidNormX: 0.85,
            centroidNormY: 0.8,
            bboxNorm: { x: 0.75, y: 0.7, width: 0.2, height: 0.2 },
            cropX: 280,
            cropY: 220,
            cropSide: 120,
            saliencyScore: 0.72,
            areaRatio: 0.05,
            isFallbackFullScene: false,
          },
          response: makeResp({ resolution: 'matched', matchedEntryId: 'citrus_aurantiifolia', confidence: 0.9 }),
        },
      ],
      { immediateLock: true },
    );
    assert.equal(out.length, 2);
    assert.equal(out[0]!.targetKey, 'entry:citrus_aurantiifolia');
    assert.equal(out[1]!.targetKey, 'entry:citrus_aurantiifolia');
  });

  it('merges same-target detections by bbox IoU >= 0.12 and merges drifting active tracks while preserving 0-latency hazard alerts', () => {
    const tracker = new MultiObjectSpatialTracker({
      entriesById: entries,
      sameTargetMergeDistance: 0.05, // force IoU-based merge path
      sameTargetMergeIou: 0.12,
    });
    const iouMerged = tracker.pushFrame([
      {
        region: {
          id: 'a',
          centroidNormX: 0.3,
          centroidNormY: 0.4,
          bboxNorm: { x: 0.1, y: 0.2, width: 0.4, height: 0.4 },
          cropX: 20,
          cropY: 20,
          cropSide: 160,
          saliencyScore: 0.7,
          areaRatio: 0.16,
          isFallbackFullScene: false,
        },
        response: makeResp({ resolution: 'matched', matchedEntryId: 'allium_odorum', confidence: 0.91 }),
      },
      {
        region: {
          id: 'b',
          centroidNormX: 0.45,
          centroidNormY: 0.4,
          bboxNorm: { x: 0.25, y: 0.2, width: 0.4, height: 0.4 },
          cropX: 60,
          cropY: 20,
          cropSide: 160,
          saliencyScore: 0.65,
          areaRatio: 0.16,
          isFallbackFullScene: false,
        },
        response: makeResp({ resolution: 'matched', matchedEntryId: 'allium_odorum', confidence: 0.78 }),
      },
    ]);
    assert.equal(iouMerged.length, 1);
    assert.equal(iouMerged[0]!.cropX, 20);
    assert.equal(iouMerged[0]!.bboxNorm.x, 0.1);
    assert.ok(Math.abs(iouMerged[0]!.bboxNorm.width - 0.55) < 0.002);

    // Hazard priority: adjacent fungi peaks collapse to 1 hazard_alert with 0 latency and never get suppressed
    const hazardTracker = new MultiObjectSpatialTracker({ entriesById: entries });
    const hOut = hazardTracker.pushFrame([
      {
        region: {
          id: 'h_0',
          centroidNormX: 0.5,
          centroidNormY: 0.5,
          bboxNorm: { x: 0.35, y: 0.35, width: 0.3, height: 0.3 },
          cropX: 80,
          cropY: 60,
          cropSide: 150,
          saliencyScore: 0.8,
          areaRatio: 0.09,
          isFallbackFullScene: false,
        },
        response: makeResp({
          resolution: 'blocked_fungi',
          confidence: 0.93,
          foodSpiceAllowed: true,
        }),
      },
      {
        region: {
          id: 'h_1',
          centroidNormX: 0.58,
          centroidNormY: 0.44,
          bboxNorm: { x: 0.42, y: 0.3, width: 0.28, height: 0.28 },
          cropX: 100,
          cropY: 50,
          cropSide: 140,
          saliencyScore: 0.72,
          areaRatio: 0.08,
          isFallbackFullScene: false,
        },
        response: makeResp({
          resolution: 'blocked_fungi',
          confidence: 0.82,
          foodSpiceAllowed: true,
        }),
      },
      // Non-hazard nearby plant frame must NEVER suppress the hazard alert
      {
        region: {
          id: 'p_0',
          centroidNormX: 0.52,
          centroidNormY: 0.48,
          bboxNorm: { x: 0.36, y: 0.34, width: 0.3, height: 0.3 },
          cropX: 85,
          cropY: 60,
          cropSide: 150,
          saliencyScore: 0.75,
          areaRatio: 0.09,
          isFallbackFullScene: false,
        },
        response: makeResp({
          resolution: 'matched',
          matchedEntryId: 'allium_odorum',
          confidence: 0.99,
          foodSpiceAllowed: true,
        }),
      },
    ]);
    const hazards = hOut.filter((t) => t.status === 'hazard_alert');
    assert.equal(hazards.length, 1);
    assert.equal(hazards[0]!.triggerHaptic, 'error');
    assert.equal(hazards[0]!.progress, 1);
    assert.equal(hazards[0]!.response.foodSpiceAllowed, false);
    assert.equal(hazards[0]!.cropX, 80);

    // Active-track dedup across frames when two separate tracks resolve to the same targetKey within 0.34
    const crossFrame = new MultiObjectSpatialTracker({ entriesById: entries, maxMatchDistance: 0.10 });
    crossFrame.pushFrame(
      [
        {
          region: {
            id: 'cf_1',
            centroidNormX: 0.35,
            centroidNormY: 0.5,
            bboxNorm: { x: 0.25, y: 0.4, width: 0.2, height: 0.2 },
            cropX: 40,
            cropY: 60,
            cropSide: 100,
            saliencyScore: 0.7,
            areaRatio: 0.04,
            isFallbackFullScene: false,
          },
          response: makeResp({ resolution: 'matched', matchedEntryId: 'allium_odorum', confidence: 0.92 }),
        },
      ],
      { immediateLock: true },
    );
    const mergedAcross = crossFrame.pushFrame(
      [
        {
          region: {
            id: 'cf_2',
            centroidNormX: 0.55,
            centroidNormY: 0.5,
            bboxNorm: { x: 0.45, y: 0.4, width: 0.2, height: 0.2 },
            cropX: 110,
            cropY: 60,
            cropSide: 100,
            saliencyScore: 0.75,
            areaRatio: 0.04,
            isFallbackFullScene: false,
          },
          response: makeResp({ resolution: 'matched', matchedEntryId: 'allium_odorum', confidence: 0.86 }),
        },
      ],
      { immediateLock: true },
    );
    assert.equal(mergedAcross.length, 1);
    assert.equal(mergedAcross[0]!.bboxNorm.x, 0.25);
    assert.ok(Math.abs(mergedAcross[0]!.bboxNorm.width - 0.4) < 0.002);
  });

  it('caps active tracks at maxActiveTracks across 10 panning frames and fast-expires ghost loading rings', () => {
    const tracker = new MultiObjectSpatialTracker({
      entriesById: entries,
      maxActiveTracks: 3,
      maxMatchDistance: 0.12,
    });

    for (let f = 0; f < 10; f++) {
      const shift = (f % 3) * 0.25;
      const out = tracker.pushFrame([
        {
          region: {
            id: `p_${f}_a`,
            centroidNormX: 0.1 + shift,
            centroidNormY: 0.2 + (f % 2) * 0.5,
            bboxNorm: { x: Math.max(0, shift), y: 0.1, width: 0.18, height: 0.18 },
            cropX: 10 + f * 5,
            cropY: 10,
            cropSide: 100,
            saliencyScore: 0.6 + (f % 3) * 0.1,
            areaRatio: 0.05,
            isFallbackFullScene: false,
          },
          response: makeResp({ resolution: 'unidentified', confidence: 0 }),
        },
        {
          region: {
            id: `p_${f}_b`,
            centroidNormX: 0.28 + shift * 0.5,
            centroidNormY: 0.78 - (f % 2) * 0.5,
            bboxNorm: { x: 0.18, y: 0.6, width: 0.18, height: 0.18 },
            cropX: 60 + f * 5,
            cropY: 80,
            cropSide: 100,
            saliencyScore: 0.55,
            areaRatio: 0.05,
            isFallbackFullScene: false,
          },
          response: makeResp({ resolution: 'matched', matchedEntryId: 'allium_odorum', confidence: 0.85 }),
        },
      ]);
      assert.ok(out.length <= 3, `frame ${f} exceeded maxActiveTracks: ${out.length}`);
    }

    // One empty frame expires all transient buffer.length === 1 loading ghost rings immediately
    const afterEmpty = tracker.pushFrame([]);
    assert.equal(afterEmpty.length, 0);

    // Priority pruning keeps hazard_alert > locked_match > loading > locked_unidentified
    const capTracker = new MultiObjectSpatialTracker({ entriesById: entries, maxActiveTracks: 3 });
    const seeded = capTracker.pushFrame([
      {
        region: {
          id: 'u1',
          centroidNormX: 0.1,
          centroidNormY: 0.1,
          bboxNorm: { x: 0.02, y: 0.02, width: 0.16, height: 0.16 },
          cropX: 0, cropY: 0, cropSide: 80, saliencyScore: 0.9, areaRatio: 0.04, isFallbackFullScene: false,
        },
        response: makeResp({ resolution: 'unidentified', confidence: 0 }),
      },
      {
        region: {
          id: 'm1',
          centroidNormX: 0.4,
          centroidNormY: 0.15,
          bboxNorm: { x: 0.32, y: 0.05, width: 0.16, height: 0.16 },
          cropX: 50, cropY: 0, cropSide: 80, saliencyScore: 0.7, areaRatio: 0.04, isFallbackFullScene: false,
        },
        response: makeResp({ resolution: 'matched', matchedEntryId: 'allium_odorum', confidence: 0.88 }),
      },
      {
        region: {
          id: 'm2',
          centroidNormX: 0.85,
          centroidNormY: 0.2,
          bboxNorm: { x: 0.77, y: 0.12, width: 0.16, height: 0.16 },
          cropX: 150, cropY: 10, cropSide: 80, saliencyScore: 0.65, areaRatio: 0.04, isFallbackFullScene: false,
        },
        response: makeResp({ resolution: 'matched', matchedEntryId: 'allium_odorum', confidence: 0.86 }),
      },
    ]);
    assert.equal(seeded.length, 3);
    // Adding a hazard_alert via Tier-2 far away must prune the lowest-priority unidentified loading ring
    const afterHazard = capTracker.mergeServerVerification(
      0.85,
      0.85,
      makeResp({ resolution: 'blocked_fungi', confidence: 0.92 }),
      { cropX: 200, cropY: 180, cropSide: 120 },
    );
    assert.equal(afterHazard.length, 3);
    const hazard = afterHazard.find((t) => t.status === 'hazard_alert');
    assert.ok(hazard);
    assert.equal(hazard.cropX, 200);
    assert.equal(hazard.cropY, 180);
    assert.equal(hazard.cropSide, 120);
    assert.equal(afterHazard.filter((t) => t.response.resolution === 'unidentified').length, 0);
  });

  it('collapses overlapping loading/unidentified dots into locked_match and deduplicates nearby unidentified dots', () => {
    const tracker = new MultiObjectSpatialTracker({
      entriesById: entries,
      maxMatchDistance: 0.08, // ensure separate active tracks are formed if not deduped
    });

    // Establish a locked_match at (0.50, 0.50)
    const locked = tracker.pushFrame(
      [
        {
          region: {
            id: 'lm',
            centroidNormX: 0.5,
            centroidNormY: 0.5,
            bboxNorm: { x: 0.35, y: 0.35, width: 0.3, height: 0.3 },
            cropX: 90, cropY: 70, cropSide: 140, saliencyScore: 0.78, areaRatio: 0.09, isFallbackFullScene: false,
          },
          response: makeResp({ resolution: 'matched', matchedEntryId: 'allium_odorum', confidence: 0.92 }),
        },
      ],
      { immediateLock: true },
    );
    assert.equal(locked.length, 1);
    assert.equal(locked[0]!.status, 'locked_match');

    // Feed an overlapping unidentified (0.62, 0.50, dist=0.12 <= 0.18) AND a competing loading dot (0.50, 0.64, dist=0.14 <= 0.18)
    const out = tracker.pushFrame([
      {
        region: {
          id: 'unid_dup',
          centroidNormX: 0.62,
          centroidNormY: 0.5,
          bboxNorm: { x: 0.48, y: 0.36, width: 0.28, height: 0.28 },
          cropX: 120, cropY: 72, cropSide: 130, saliencyScore: 0.85, areaRatio: 0.08, isFallbackFullScene: false,
        },
        response: makeResp({ resolution: 'unidentified', confidence: 0 }),
      },
      {
        region: {
          id: 'loading_dup',
          centroidNormX: 0.5,
          centroidNormY: 0.64,
          bboxNorm: { x: 0.38, y: 0.5, width: 0.24, height: 0.28 },
          cropX: 90, cropY: 110, cropSide: 120, saliencyScore: 0.7, areaRatio: 0.07, isFallbackFullScene: false,
        },
        response: makeResp({ resolution: 'matched', matchedEntryId: 'gelsemium_elegans', confidence: 0.55 }),
      },
    ]);
    assert.equal(out.length, 1);
    assert.equal(out[0]!.status, 'locked_match');
    assert.equal(out[0]!.targetKey, 'entry:allium_odorum');
    assert.equal(out[0]!.cropX, 90);

    // Two nearby unidentified detections collapse to the higher-saliency one
    const unidTracker = new MultiObjectSpatialTracker({ entriesById: entries });
    const uOut = unidTracker.pushFrame([
      {
        region: {
          id: 'u_low',
          centroidNormX: 0.25,
          centroidNormY: 0.4,
          bboxNorm: { x: 0.15, y: 0.3, width: 0.2, height: 0.2 },
          cropX: 40, cropY: 60, cropSide: 100, saliencyScore: 0.55, areaRatio: 0.04, isFallbackFullScene: false,
        },
        response: makeResp({ resolution: 'unidentified', confidence: 0 }),
      },
      {
        region: {
          id: 'u_high',
          centroidNormX: 0.38,
          centroidNormY: 0.4,
          bboxNorm: { x: 0.28, y: 0.3, width: 0.2, height: 0.2 },
          cropX: 80, cropY: 60, cropSide: 100, saliencyScore: 0.88, areaRatio: 0.04, isFallbackFullScene: false,
        },
        response: makeResp({ resolution: 'unidentified', confidence: 0 }),
      },
    ]);
    assert.equal(uOut.length, 1);
    assert.equal(uOut[0]!.cropX, 80);
  });

  it('merges nearby hazard:blocked_fungi tracks within 0.42 radius into 1 hazard_alert', () => {
    const tracker = new MultiObjectSpatialTracker({ entriesById: entries, maxMatchDistance: 0.10 });
    const out = tracker.pushFrame([
      {
        region: {
          id: 'f_1',
          centroidNormX: 0.25,
          centroidNormY: 0.5,
          bboxNorm: { x: 0.15, y: 0.4, width: 0.2, height: 0.2 },
          cropX: 40, cropY: 80, cropSide: 100, saliencyScore: 0.8, areaRatio: 0.04, isFallbackFullScene: false,
        },
        response: makeResp({ resolution: 'blocked_fungi', confidence: 0.9 }),
      },
      {
        region: {
          id: 'f_2',
          centroidNormX: 0.63, // dist = 0.38 (between 0.34 and 0.42)
          centroidNormY: 0.5,
          bboxNorm: { x: 0.53, y: 0.4, width: 0.2, height: 0.2 },
          cropX: 160, cropY: 80, cropSide: 100, saliencyScore: 0.72, areaRatio: 0.04, isFallbackFullScene: false,
        },
        response: makeResp({ resolution: 'blocked_fungi', confidence: 0.78 }),
      },
    ]);
    assert.equal(out.length, 1);
    assert.equal(out[0]!.status, 'hazard_alert');
    assert.equal(out[0]!.targetKey, 'hazard:blocked_fungi');
    assert.equal(out[0]!.triggerHaptic, 'error');
    assert.equal(out[0]!.cropX, 40);
  });
});
