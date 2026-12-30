/**
 * Pure TypeScript wide-field multi-object region proposer for frameless live scanning.
 *
 * Estimates foreground saliency on a lightweight isotropic grid inside the visible
 * camera viewport (inverse of Android CameraX `PreviewView.ScaleType.FILL_CENTER`),
 * separates touching differently-colored objects via color-coherent connected components
 * + 2-peak Voronoi splitting, and outputs saliency-weighted centroids plus aspect-preserving
 * 1:1 square pixel crops ready for batched BioCLIP ONNX inference.
 */

export interface VisibleViewportRect {
  x0: number;
  y0: number;
  width: number;
  height: number;
}

export interface ProposedObjectRegion {
  id: string;
  /** Saliency-weighted object center of mass in visible viewport coords [0, 1]. */
  centroidNormX: number;
  centroidNormY: number;
  /** Axis-aligned bounding box in visible viewport coords [0, 1]. */
  bboxNorm: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
  /** 1:1 square pixel crop coordinates inside source RGBA buffer (no aspect squashing). */
  cropX: number;
  cropY: number;
  cropSide: number;
  /** Mean foreground saliency score in [0, 1]. */
  saliencyScore: number;
  /** Fraction of sampled viewport grid covered by this region. */
  areaRatio: number;
  /** True when no distinct foreground blob cleared the threshold (scene fallback). */
  isFallbackFullScene: boolean;
}

export interface ProposeRegionsOptions {
  /** Maximum number of regions to return (default: 3). */
  maxRegions?: number;
  /** Visible viewport rectangle inside source image; defaults to full image. */
  viewport?: VisibleViewportRect;
}

function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}

function median(values: number[]): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = sorted.length >> 1;
  return (sorted.length & 1) === 1
    ? sorted[mid]!
    : 0.5 * (sorted[mid - 1]! + sorted[mid]!);
}

/**
 * Inverse mapping of Android CameraX `PreviewView.ScaleType.FILL_CENTER`.
 * Computes the sub-rectangle of the captured image visible inside the preview layout.
 */
export function computeFillCenterViewport(
  srcW: number,
  srcH: number,
  viewW: number,
  viewH: number,
): VisibleViewportRect {
  if (srcW <= 0 || srcH <= 0 || viewW <= 0 || viewH <= 0) {
    return { x0: 0, y0: 0, width: Math.max(0, srcW), height: Math.max(0, srcH) };
  }
  const scale = Math.max(viewW / srcW, viewH / srcH);
  const visW = Math.min(srcW, viewW / scale);
  const visH = Math.min(srcH, viewH / scale);
  return {
    x0: Math.max(0, (srcW - visW) * 0.5),
    y0: Math.max(0, (srcH - visH) * 0.5),
    width: visW,
    height: visH,
  };
}

function rgbDist(
  r1: number,
  g1: number,
  b1: number,
  r2: number,
  g2: number,
  b2: number,
): number {
  const dr = r1 - r2;
  const dg = g1 - g2;
  const db = b1 - b2;
  return Math.sqrt(dr * dr + dg * dg + db * db);
}

function makeSquareCrop(
  cxPx: number,
  cyPx: number,
  desiredSide: number,
  srcW: number,
  srcH: number,
): { cropX: number; cropY: number; cropSide: number } {
  const minDim = Math.max(1, Math.min(srcW, srcH));
  const minSide = Math.min(minDim, Math.round(0.24 * minDim));
  const maxSide = Math.max(minSide, Math.round(0.92 * minDim));
  const side = Math.max(1, Math.min(minDim, Math.round(clamp(desiredSide, minSide, maxSide))));
  const cropX = Math.round(clamp(cxPx - side * 0.5, 0, Math.max(0, srcW - side)));
  const cropY = Math.round(clamp(cyPx - side * 0.5, 0, Math.max(0, srcH - side)));
  return { cropX, cropY, cropSide: side };
}

interface BlobStats {
  cells: number[];
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  weightSum: number;
  wxSum: number;
  wySum: number;
}

function computeBlobStats(
  cells: number[],
  gridW: number,
  salSmooth: Float32Array,
): BlobStats {
  let minX = gridW;
  let maxX = 0;
  let minY = 9999;
  let maxY = 0;
  let weightSum = 0;
  let wxSum = 0;
  let wySum = 0;

  for (const idx of cells) {
    const gx = idx % gridW;
    const gy = (idx - gx) / gridW;
    if (gx < minX) minX = gx;
    if (gx > maxX) maxX = gx;
    if (gy < minY) minY = gy;
    if (gy > maxY) maxY = gy;
    const w = Math.max(0.01, salSmooth[idx]!);
    weightSum += w;
    wxSum += (gx + 0.5) * w;
    wySum += (gy + 0.5) * w;
  }
  return { cells, minX, maxX, minY, maxY, weightSum, wxSum, wySum };
}

function maybeSplitTwoPeaks(
  cells: number[],
  gridW: number,
  gridH: number,
  salSmooth: Float32Array,
  cellR: Float32Array,
  cellG: Float32Array,
  cellB: Float32Array,
): number[][] {
  if (cells.length < 30) return [cells];
  const stats = computeBlobStats(cells, gridW, salSmooth);
  const spanX = (stats.maxX - stats.minX + 1) / gridW;
  const spanY = (stats.maxY - stats.minY + 1) / gridH;
  if (Math.max(spanX, spanY) <= 0.42) {
    return [cells];
  }

  const inComp = new Uint8Array(gridW * gridH);
  for (const idx of cells) inComp[idx] = 1;

  // Collect local maxima inside component
  const peaks: Array<{ idx: number; gx: number; gy: number; s: number }> = [];
  for (const idx of cells) {
    const gx = idx % gridW;
    const gy = (idx - gx) / gridW;
    const s = salSmooth[idx]!;
    if (s < 0.34) continue;
    let isMax = true;
    for (let dy = -2; dy <= 2 && isMax; dy++) {
      const ny = gy + dy;
      if (ny < 0 || ny >= gridH) continue;
      for (let dx = -2; dx <= 2; dx++) {
        if (dx === 0 && dy === 0) continue;
        const nx = gx + dx;
        if (nx < 0 || nx >= gridW) continue;
        const nIdx = ny * gridW + nx;
        if (inComp[nIdx] && salSmooth[nIdx]! > s + 1e-4) {
          isMax = false;
          break;
        }
      }
    }
    if (isMax) peaks.push({ idx, gx, gy, s });
  }

  peaks.sort((a, b) => b.s - a.s);
  if (peaks.length < 2) return [cells];

  const p1 = peaks[0]!;
  let p2: (typeof peaks)[number] | null = null;
  for (let i = 1; i < peaks.length; i++) {
    const cand = peaks[i]!;
    const dx = (cand.gx - p1.gx) / gridW;
    const dy = (cand.gy - p1.gy) / gridH;
    if (Math.hypot(dx, dy) >= 0.22) {
      p2 = cand;
      break;
    }
  }
  if (!p2) return [cells];

  // Sample 9 interior points along p1 -> p2 to avoid splitting a single shaded object.
  const numSamples = 9;
  let minValleySal = Infinity;
  for (let k = 1; k <= numSamples; k++) {
    const t = k / (numSamples + 1);
    const sx = clamp(Math.round(p1.gx + (p2.gx - p1.gx) * t), 0, gridW - 1);
    const sy = clamp(Math.round(p1.gy + (p2.gy - p1.gy) * t), 0, gridH - 1);
    const s = salSmooth[sy * gridW + sx]!;
    if (s < minValleySal) minValleySal = s;
  }

  const minPeakSal = Math.min(p1.s, p2.s);
  const peakRgbDist = rgbDist(
    cellR[p1.idx]!,
    cellG[p1.idx]!,
    cellB[p1.idx]!,
    cellR[p2.idx]!,
    cellG[p2.idx]!,
    cellB[p2.idx]!,
  );
  const hasTrueValley = minValleySal < 0.62 * minPeakSal;
  const hasColorDiscontinuity = peakRgbDist >= 65 && minValleySal < 0.80 * minPeakSal;
  if (!hasTrueValley && !hasColorDiscontinuity) {
    return [cells];
  }

  const g1: number[] = [];
  const g2: number[] = [];
  for (const idx of cells) {
    const gx = idx % gridW;
    const gy = (idx - gx) / gridW;
    const d1 = (gx - p1.gx) ** 2 + (gy - p1.gy) ** 2;
    const d2 = (gx - p2.gx) ** 2 + (gy - p2.gy) ** 2;
    if (d1 <= d2) g1.push(idx);
    else g2.push(idx);
  }
  if (g1.length === 0 || g2.length === 0) return [cells];
  return [g1, g2];
}

/**
 * Detect up to `maxRegions` distinct foreground objects inside the viewport and return
 * saliency-weighted centroids with aspect-preserving 1:1 square pixel crops.
 */
export function proposeObjectRegions(
  rgba: Uint8Array,
  srcW: number,
  srcH: number,
  options: ProposeRegionsOptions = {},
): ProposedObjectRegion[] {
  const maxRegions = Math.max(1, options.maxRegions ?? 3);
  const vp: VisibleViewportRect = options.viewport ?? {
    x0: 0,
    y0: 0,
    width: srcW,
    height: srcH,
  };
  if (srcW < 8 || srcH < 8 || vp.width < 8 || vp.height < 8 || rgba.length < srcW * srcH * 4) {
    return [];
  }

  // Use isotropic grid (~48x64 oriented to viewport aspect)
  const isLandscape = vp.width >= vp.height;
  const gridW = isLandscape ? 64 : 48;
  const gridH = isLandscape ? 48 : 64;
  const totalCells = gridW * gridH;

  const cellR = new Float32Array(totalCells);
  const cellG = new Float32Array(totalCells);
  const cellB = new Float32Array(totalCells);
  const cellChroma = new Float32Array(totalCells);

  const stepX = vp.width / gridW;
  const stepY = vp.height / gridH;

  // 1. Sample 2x2 averaged RGB inside each cell
  for (let gy = 0; gy < gridH; gy++) {
    const py0 = clamp(Math.floor(vp.y0 + (gy + 0.25) * stepY), 0, srcH - 1);
    const py1 = clamp(Math.floor(vp.y0 + (gy + 0.75) * stepY), 0, srcH - 1);
    for (let gx = 0; gx < gridW; gx++) {
      const px0 = clamp(Math.floor(vp.x0 + (gx + 0.25) * stepX), 0, srcW - 1);
      const px1 = clamp(Math.floor(vp.x0 + (gx + 0.75) * stepX), 0, srcW - 1);

      const i00 = (py0 * srcW + px0) * 4;
      const i10 = (py0 * srcW + px1) * 4;
      const i01 = (py1 * srcW + px0) * 4;
      const i11 = (py1 * srcW + px1) * 4;

      const r = 0.25 * (rgba[i00]! + rgba[i10]! + rgba[i01]! + rgba[i11]!);
      const g = 0.25 * (rgba[i00 + 1]! + rgba[i10 + 1]! + rgba[i01 + 1]! + rgba[i11 + 1]!);
      const b = 0.25 * (rgba[i00 + 2]! + rgba[i10 + 2]! + rgba[i01 + 2]! + rgba[i11 + 2]!);

      const idx = gy * gridW + gx;
      cellR[idx] = r;
      cellG[idx] = g;
      cellB[idx] = b;
      cellChroma[idx] = Math.max(r, g, b) - Math.min(r, g, b);
    }
  }

  // 2. Estimate background from median of outer 2-cell border ring
  const br: number[] = [];
  const bg: number[] = [];
  const bb: number[] = [];
  const bc: number[] = [];
  for (let gy = 0; gy < gridH; gy++) {
    for (let gx = 0; gx < gridW; gx++) {
      if (gx < 2 || gx >= gridW - 2 || gy < 2 || gy >= gridH - 2) {
        const idx = gy * gridW + gx;
        br.push(cellR[idx]!);
        bg.push(cellG[idx]!);
        bb.push(cellB[idx]!);
        bc.push(cellChroma[idx]!);
      }
    }
  }
  const bgR = median(br);
  const bgG = median(bg);
  const bgB = median(bb);
  const bgChroma = median(bc);

  // 3. Raw saliency + 3x3 box smooth
  const salRaw = new Float32Array(totalCells);
  for (let gy = 0; gy < gridH; gy++) {
    for (let gx = 0; gx < gridW; gx++) {
      const idx = gy * gridW + gx;
      const r = cellR[idx]!;
      const g = cellG[idx]!;
      const b = cellB[idx]!;
      const cDist = rgbDist(r, g, b, bgR, bgG, bgB);
      const chromaExcess = Math.max(0, cellChroma[idx]! - bgChroma);

      let gradSum = 0;
      let gradN = 0;
      if (gx > 0) {
        gradSum += rgbDist(r, g, b, cellR[idx - 1]!, cellG[idx - 1]!, cellB[idx - 1]!);
        gradN++;
      }
      if (gx + 1 < gridW) {
        gradSum += rgbDist(r, g, b, cellR[idx + 1]!, cellG[idx + 1]!, cellB[idx + 1]!);
        gradN++;
      }
      if (gy > 0) {
        gradSum += rgbDist(r, g, b, cellR[idx - gridW]!, cellG[idx - gridW]!, cellB[idx - gridW]!);
        gradN++;
      }
      if (gy + 1 < gridH) {
        gradSum += rgbDist(r, g, b, cellR[idx + gridW]!, cellG[idx + gridW]!, cellB[idx + gridW]!);
        gradN++;
      }
      const grad = gradN > 0 ? gradSum / gradN : 0;

      salRaw[idx] = clamp(
        0.60 * (cDist / 95) + 0.25 * (chromaExcess / 90) + 0.15 * (grad / 48),
        0,
        1,
      );
    }
  }

  const salSmooth = new Float32Array(totalCells);
  let bestSalIdx = (gridH >> 1) * gridW + (gridW >> 1);
  let bestSalVal = -1;
  for (let gy = 0; gy < gridH; gy++) {
    for (let gx = 0; gx < gridW; gx++) {
      let s = 0;
      let n = 0;
      for (let dy = -1; dy <= 1; dy++) {
        const ny = gy + dy;
        if (ny < 0 || ny >= gridH) continue;
        for (let dx = -1; dx <= 1; dx++) {
          const nx = gx + dx;
          if (nx < 0 || nx >= gridW) continue;
          s += salRaw[ny * gridW + nx]!;
          n++;
        }
      }
      const idx = gy * gridW + gx;
      const val = s / n;
      salSmooth[idx] = val;
      if (val > bestSalVal) {
        bestSalVal = val;
        bestSalIdx = idx;
      }
    }
  }

  // Adaptive threshold anchored on border saliency (raise bar on busy/repeating borders)
  const borderSals: number[] = [];
  for (let gy = 0; gy < gridH; gy++) {
    for (let gx = 0; gx < gridW; gx++) {
      if (gx < 2 || gx >= gridW - 2 || gy < 2 || gy >= gridH - 2) {
        borderSals.push(salSmooth[gy * gridW + gx]!);
      }
    }
  }
  borderSals.sort((a, b) => a - b);
  const borderP10 = borderSals[Math.floor(borderSals.length * 0.10)] ?? 0;
  const borderP85 = borderSals[Math.floor(borderSals.length * 0.85)] ?? 0;
  const borderP90 = borderSals[Math.floor(borderSals.length * 0.90)] ?? 0;
  const borderSpread = borderP90 - borderP10;
  const isBusyBorder = borderSpread >= 0.20 || borderP90 >= 0.30;
  const threshold = isBusyBorder
    ? clamp(Math.max(0.36, borderP85 + 0.14), 0.36, 0.58)
    : clamp(Math.max(0.28, borderP85 + 0.12), 0.28, 0.50);
  const minPeakSal = isBusyBorder ? borderP85 + 0.16 : threshold;

  // 4. Color-coherent connected-component growing (RGB distance <= 70 keeps touching colors apart)
  const visited = new Uint8Array(totalCells);
  const rawComponents: number[][] = [];
  const queue = new Int32Array(totalCells);

  for (let idx = 0; idx < totalCells; idx++) {
    if (visited[idx] || salSmooth[idx]! < threshold) continue;
    let qHead = 0;
    let qTail = 0;
    queue[qTail++] = idx;
    visited[idx] = 1;
    const comp: number[] = [];

    while (qHead < qTail) {
      const cur = queue[qHead++]!;
      comp.push(cur);
      const gx = cur % gridW;
      const gy = (cur - gx) / gridW;
      const cr = cellR[cur]!;
      const cg = cellG[cur]!;
      const cb = cellB[cur]!;

      const tryNeighbor = (nIdx: number) => {
        if (visited[nIdx] || salSmooth[nIdx]! < threshold) return;
        if (rgbDist(cr, cg, cb, cellR[nIdx]!, cellG[nIdx]!, cellB[nIdx]!) <= 70) {
          visited[nIdx] = 1;
          queue[qTail++] = nIdx;
        }
      };
      if (gx > 0) tryNeighbor(cur - 1);
      if (gx + 1 < gridW) tryNeighbor(cur + 1);
      if (gy > 0) tryNeighbor(cur - gridW);
      if (gy + 1 < gridH) tryNeighbor(cur + gridW);
    }

    if (comp.length >= 16) {
      const splitParts = maybeSplitTwoPeaks(comp, gridW, gridH, salSmooth, cellR, cellG, cellB);
      for (const part of splitParts) {
        rawComponents.push(part);
      }
    }
  }

  // 5. Filter by minimum area (3.2% of viewport grid) & peak saliency, then compute centroids + square crops
  const minAreaCells = Math.ceil(totalCells * 0.032);
  const candidates: Array<ProposedObjectRegion & { score: number }> = [];

  for (const comp of rawComponents) {
    if (comp.length < minAreaCells) continue;
    let peakSal = 0;
    for (const idx of comp) {
      const s = salSmooth[idx]!;
      if (s > peakSal) peakSal = s;
    }
    if (peakSal < minPeakSal) continue;
    const stats = computeBlobStats(comp, gridW, salSmooth);
    const centroidNormX = clamp(stats.wxSum / stats.weightSum / gridW, 0.05, 0.95);
    const centroidNormY = clamp(stats.wySum / stats.weightSum / gridH, 0.05, 0.95);
    const meanSal = stats.weightSum / comp.length;
    const areaRatio = comp.length / totalCells;

    const bboxX = stats.minX / gridW;
    const bboxY = stats.minY / gridH;
    const bboxW = (stats.maxX - stats.minX + 1) / gridW;
    const bboxH = (stats.maxY - stats.minY + 1) / gridH;

    const blobPxW = bboxW * vp.width;
    const blobPxH = bboxH * vp.height;
    const cxPx = vp.x0 + centroidNormX * vp.width;
    const cyPx = vp.y0 + centroidNormY * vp.height;
    const { cropX, cropY, cropSide } = makeSquareCrop(
      cxPx,
      cyPx,
      1.15 * Math.max(blobPxW, blobPxH),
      srcW,
      srcH,
    );

    candidates.push({
      id: `r_${candidates.length}`,
      centroidNormX: Number(centroidNormX.toFixed(4)),
      centroidNormY: Number(centroidNormY.toFixed(4)),
      bboxNorm: {
        x: Number(bboxX.toFixed(4)),
        y: Number(bboxY.toFixed(4)),
        width: Number(bboxW.toFixed(4)),
        height: Number(bboxH.toFixed(4)),
      },
      cropX,
      cropY,
      cropSide,
      saliencyScore: Number(clamp(meanSal, 0, 1).toFixed(4)),
      areaRatio: Number(areaRatio.toFixed(4)),
      isFallbackFullScene: false,
      score: comp.length * meanSal,
    });
  }

  // Sort by prominence & apply centroid + bbox IoU + nested containment suppression
  candidates.sort((a, b) => b.score - a.score);
  const bboxInterArea = (a: ProposedObjectRegion['bboxNorm'], b: ProposedObjectRegion['bboxNorm']) => {
    const ix1 = Math.max(a.x, b.x);
    const iy1 = Math.max(a.y, b.y);
    const ix2 = Math.min(a.x + a.width, b.x + b.width);
    const iy2 = Math.min(a.y + a.height, b.y + b.height);
    if (ix2 <= ix1 || iy2 <= iy1) return 0;
    return (ix2 - ix1) * (iy2 - iy1);
  };
  const bboxIou = (a: ProposedObjectRegion['bboxNorm'], b: ProposedObjectRegion['bboxNorm']) => {
    const inter = bboxInterArea(a, b);
    if (inter <= 0) return 0;
    const union = a.width * a.height + b.width * b.height - inter;
    return union > 0 ? inter / union : 0;
  };
  const bboxContainment = (a: ProposedObjectRegion['bboxNorm'], b: ProposedObjectRegion['bboxNorm']) => {
    const inter = bboxInterArea(a, b);
    if (inter <= 0) return 0;
    const minArea = Math.min(a.width * a.height, b.width * b.height);
    return minArea > 0 ? inter / minArea : 0;
  };
  const isPointInsideBbox = (x: number, y: number, b: ProposedObjectRegion['bboxNorm']) =>
    x >= b.x && x <= b.x + b.width && y >= b.y && y <= b.y + b.height;
  const selected: ProposedObjectRegion[] = [];
  for (const cand of candidates) {
    const tooClose = selected.some(
      (s) =>
        Math.hypot(cand.centroidNormX - s.centroidNormX, cand.centroidNormY - s.centroidNormY) < 0.22 ||
        bboxIou(cand.bboxNorm, s.bboxNorm) > 0.25 ||
        isPointInsideBbox(cand.centroidNormX, cand.centroidNormY, s.bboxNorm) ||
        bboxContainment(cand.bboxNorm, s.bboxNorm) >= 0.45,
    );
    if (tooClose) continue;
    const { score: _s, ...region } = cand;
    selected.push({ ...region, id: `r_${selected.length}` });
    if (selected.length >= maxRegions) break;
  }

  if (selected.length > 0) {
    return selected;
  }

  // 6. Fallback full-scene region when background is flat/uniform or scene is a single wide close-up
  const hasPeak = bestSalVal >= 0.22;
  const fGx = bestSalIdx % gridW;
  const fGy = (bestSalIdx - fGx) / gridW;
  const normX = hasPeak ? clamp((fGx + 0.5) / gridW, 0.25, 0.75) : 0.5;
  const normY = hasPeak ? clamp((fGy + 0.5) / gridH, 0.25, 0.75) : 0.48;
  const desired = Math.round(0.78 * Math.min(vp.width, vp.height));
  const { cropX, cropY, cropSide } = makeSquareCrop(
    vp.x0 + normX * vp.width,
    vp.y0 + normY * vp.height,
    desired,
    srcW,
    srcH,
  );

  return [
    {
      id: 'r_0',
      centroidNormX: Number(normX.toFixed(4)),
      centroidNormY: Number(normY.toFixed(4)),
      bboxNorm: { x: 0.08, y: 0.08, width: 0.84, height: 0.84 },
      cropX,
      cropY,
      cropSide,
      saliencyScore: Number(clamp(Math.max(0, bestSalVal), 0, 1).toFixed(4)),
      areaRatio: 1,
      isFallbackFullScene: true,
    },
  ];
}
