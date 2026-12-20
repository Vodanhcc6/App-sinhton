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
});
