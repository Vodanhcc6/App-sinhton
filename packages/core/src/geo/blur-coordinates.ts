import {
  ASCII_SNAKE_CASE_REGEX,
  SAFETY_THRESHOLDS,
  type BlurredCoordinateGrid,
} from '../index';

export const MIN_PRIVACY_GRID_SIZE_DEGREES = 0.25;

const normalizeZero = (value: number): number => (value === 0 ? 0 : value);

function formatGridAxisToken(value: number, integerWidth: number): string {
  const prefix = value < 0 ? 'm' : '';
  const fixed = Math.abs(value).toFixed(2);
  const [intPart = '0', fracPart = '00'] = fixed.split('.');
  return `${prefix}${intPart.padStart(integerWidth, '0')}p${fracPart}`;
}

/**
 * Quantizes exact foreground GPS coordinates into a coarse spatial cell on-device (SPEC-02).
 * Enforces a hard privacy floor (gridSizeDegrees >= 0.25 deg, ~25-28 km in Vietnam).
 */
export function blurCoordinatesToGrid(
  lat: number,
  lon: number,
  gridSizeDegrees: number = SAFETY_THRESHOLDS.GPS_BLUR_GRID_DEGREES,
): BlurredCoordinateGrid {
  if (!Number.isFinite(lat) || lat < -90 || lat > 90) {
    throw new RangeError('Latitude must be a finite number within [-90, 90].');
  }
  if (!Number.isFinite(lon) || lon < -180 || lon > 180) {
    throw new RangeError('Longitude must be a finite number within [-180, 180].');
  }
  if (
    !Number.isFinite(gridSizeDegrees) ||
    gridSizeDegrees < MIN_PRIVACY_GRID_SIZE_DEGREES ||
    gridSizeDegrees > 10
  ) {
    throw new RangeError('gridSizeDegrees must be a finite number within [0.25, 10].');
  }

  const clampedLat = lat === 90 ? 90 - 1e-9 : lat;
  const normalizedLon = lon === 180 ? -180 : lon;

  const gridLat = normalizeZero(
    Number((Math.floor(clampedLat / gridSizeDegrees) * gridSizeDegrees).toFixed(6)),
  );
  const gridLon = normalizeZero(
    Number((Math.floor(normalizedLon / gridSizeDegrees) * gridSizeDegrees).toFixed(6)),
  );

  const gridCellId = `grid_${formatGridAxisToken(gridLat, 2)}_${formatGridAxisToken(gridLon, 3)}`;
  if (!ASCII_SNAKE_CASE_REGEX.test(gridCellId)) {
    throw new Error(`Generated invalid gridCellId: ${gridCellId}`);
  }

  return {
    gridLat,
    gridLon,
    gridSizeDegrees,
    gridCellId,
  };
}
