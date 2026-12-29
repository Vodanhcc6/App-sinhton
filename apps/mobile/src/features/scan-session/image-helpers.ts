/** Prefer a 4:3 size near 1280 px on the long side: sharp enough to classify, quick to process. */
export function pickOptimalPictureSize(sizes: string[]): string | undefined {
  const parsed = sizes
    .map((raw) => {
      const m = /^(\d+)x(\d+)$/.exec(raw.trim());
      if (!m) return null;
      const w = Number(m[1]);
      const h = Number(m[2]);
      if (!Number.isFinite(w) || !Number.isFinite(h) || w <= 0 || h <= 0) return null;
      const longSide = Math.max(w, h);
      const shortSide = Math.min(w, h);
      return { raw, longSide, shortSide, ratio: longSide / shortSide };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  if (parsed.length === 0) return undefined;

  const target43 = parsed.filter((s) => Math.abs(s.ratio - 4 / 3) <= 0.12);
  const pool = target43.length > 0 ? target43 : parsed;
  const sweetSpot = pool.filter((s) => s.shortSide >= 720 && s.shortSide <= 1200);
  const candidates = sweetSpot.length > 0 ? sweetSpot : pool;

  candidates.sort((a, b) => Math.abs(a.longSide - 1280) - Math.abs(b.longSide - 1280));
  return candidates[0]?.raw;
}

export function clampCropToBounds(
  x: number,
  y: number,
  side: number,
  imgW: number,
  imgH: number,
): { originX: number; originY: number; width: number; height: number } {
  const safeSide = Math.max(1, Math.min(Math.round(side), imgW, imgH));
  const originX = Math.max(0, Math.min(imgW - safeSide, Math.round(x)));
  const originY = Math.max(0, Math.min(imgH - safeSide, Math.round(y)));
  return { originX, originY, width: safeSide, height: safeSide };
}
