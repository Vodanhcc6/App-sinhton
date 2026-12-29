/**
 * Pure RN-free layout and grouping helpers for the scanner and scan result screens.
 */

export interface ContainedImageRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface HazardGroup<T> {
  primary: T;
  count: number;
}

/**
 * Computes the centered `contain` rectangle for an image of size (imgW, imgH)
 * inside a container stage of size (boxW, boxH). Returns zeros for invalid sizes.
 */
export function computeContainedImageRect(
  imgW: number,
  imgH: number,
  boxW: number,
  boxH: number,
): ContainedImageRect {
  if (
    !Number.isFinite(imgW) ||
    !Number.isFinite(imgH) ||
    !Number.isFinite(boxW) ||
    !Number.isFinite(boxH) ||
    imgW <= 0 ||
    imgH <= 0 ||
    boxW <= 0 ||
    boxH <= 0
  ) {
    return { left: 0, top: 0, width: 0, height: 0 };
  }
  const scale = Math.min(boxW / imgW, boxH / imgH);
  const width = imgW * scale;
  const height = imgH * scale;
  const left = (boxW - width) / 2;
  const top = (boxH - height) / 2;
  return { left, top, width, height };
}

/**
 * Collapses duplicate hazard items sharing the same key while preserving
 * first-seen order and tracking how many items fell into each group.
 */
export function dedupeHazardGroups<T>(
  items: readonly T[],
  getKey: (item: T) => string,
): HazardGroup<T>[] {
  const groups: HazardGroup<T>[] = [];
  const indexByKey = new Map<string, number>();
  for (const item of items) {
    const key = getKey(item);
    const existingIndex = indexByKey.get(key);
    if (existingIndex !== undefined) {
      groups[existingIndex]!.count += 1;
    } else {
      indexByKey.set(key, groups.length);
      groups.push({ primary: item, count: 1 });
    }
  }
  return groups;
}
