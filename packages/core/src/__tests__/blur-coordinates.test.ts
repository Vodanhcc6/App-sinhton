import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { blurCoordinatesToGrid } from '../geo/blur-coordinates';

describe('blurCoordinatesToGrid', () => {
  it('snaps Vietnam coordinates to canonical SW-corner 0.25-degree cells', () => {
    const dalat = blurCoordinatesToGrid(11.9404, 108.4583);
    assert.deepEqual(dalat, {
      gridLat: 11.75,
      gridLon: 108.25,
      gridSizeDegrees: 0.25,
      gridCellId: 'grid_11p75_108p25',
    });

    const hanoi = blurCoordinatesToGrid(21.0285, 105.8542);
    assert.equal(hanoi.gridCellId, 'grid_21p00_105p75');

    const camau = blurCoordinatesToGrid(9.1768, 105.1524);
    assert.equal(camau.gridCellId, 'grid_09p00_105p00');
  });

  it('handles negative coordinates and antimeridian cleanly as ASCII snake_case', () => {
    const sw = blurCoordinatesToGrid(-0.1, -0.1);
    assert.equal(sw.gridLat, -0.25);
    assert.equal(sw.gridLon, -0.25);
    assert.equal(sw.gridCellId, 'grid_m00p25_m000p25');

    const anti = blurCoordinatesToGrid(90, 180);
    assert.equal(anti.gridLon, -180);
    assert.equal(anti.gridLat, 89.75);
  });

  it('enforces privacy floor >= 0.25 degrees and coordinate bounds', () => {
    assert.throws(() => blurCoordinatesToGrid(11.9, 108.4, 0.1), RangeError);
    assert.throws(() => blurCoordinatesToGrid(91, 108.4), RangeError);
    assert.throws(() => blurCoordinatesToGrid(11.9, -181), RangeError);
    assert.throws(() => blurCoordinatesToGrid(Number.NaN, 108.4), RangeError);
  });
});
