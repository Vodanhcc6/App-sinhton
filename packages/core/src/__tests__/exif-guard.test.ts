import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  assertExifStripped,
  detectJpegExifGps,
  ExifNotStrippedError,
} from '../vision/exif-guard';
import type { ScanRequest } from '../index';

function buildMinimalCleanJpeg(): Uint8Array {
  // SOI + APP0(JFIF minimal) + SOS + EOI
  return new Uint8Array([
    0xff, 0xd8,
    0xff, 0xe0, 0x00, 0x04, 0x00, 0x00,
    0xff, 0xda, 0x00, 0x02,
    0xff, 0xd9,
  ]);
}

function buildSyntheticJpegWithExifGps(littleEndian: boolean): Uint8Array {
  // TIFF header (8 bytes) + IFD0 (count=1 -> 2 bytes, entry=12 bytes, next=4 bytes) = 26 bytes
  const tiff = new Uint8Array(26);
  const view = new DataView(tiff.buffer);
  if (littleEndian) {
    tiff[0] = 0x49; // 'I'
    tiff[1] = 0x49; // 'I'
  } else {
    tiff[0] = 0x4d; // 'M'
    tiff[1] = 0x4d; // 'M'
  }
  view.setUint16(2, 0x002a, littleEndian);
  view.setUint32(4, 8, littleEndian); // IFD0 offset
  view.setUint16(8, 1, littleEndian); // 1 entry
  view.setUint16(10, 0x8825, littleEndian); // GPSInfo IFD pointer tag
  view.setUint16(12, 4, littleEndian); // LONG
  view.setUint32(14, 1, littleEndian); // count
  view.setUint32(18, 26, littleEndian); // dummy GPS IFD offset
  view.setUint32(22, 0, littleEndian); // next IFD

  const exifHeader = new Uint8Array([0x45, 0x78, 0x69, 0x66, 0x00, 0x00]); // "Exif\0\0"
  const segLen = 2 + exifHeader.length + tiff.length;
  const out = new Uint8Array(2 + 2 + segLen + 2);
  let pos = 0;
  out[pos++] = 0xff;
  out[pos++] = 0xd8; // SOI
  out[pos++] = 0xff;
  out[pos++] = 0xe1; // APP1
  out[pos++] = (segLen >> 8) & 0xff;
  out[pos++] = segLen & 0xff;
  out.set(exifHeader, pos);
  pos += exifHeader.length;
  out.set(tiff, pos);
  pos += tiff.length;
  out[pos++] = 0xff;
  out[pos++] = 0xd9; // EOI
  return out;
}

function buildSyntheticJpegWithExifNoGps(): Uint8Array {
  // TIFF with Orientation tag 0x0112 only
  const tiff = new Uint8Array(26);
  const view = new DataView(tiff.buffer);
  tiff[0] = 0x4d;
  tiff[1] = 0x4d;
  view.setUint16(2, 0x002a, false);
  view.setUint32(4, 8, false);
  view.setUint16(8, 1, false);
  view.setUint16(10, 0x0112, false); // Orientation
  view.setUint16(12, 3, false); // SHORT
  view.setUint32(14, 1, false);
  view.setUint32(18, 1, false);
  view.setUint32(22, 0, false);

  const exifHeader = new Uint8Array([0x45, 0x78, 0x69, 0x66, 0x00, 0x00]);
  const segLen = 2 + exifHeader.length + tiff.length;
  const out = new Uint8Array(2 + 2 + segLen + 2);
  let pos = 0;
  out[pos++] = 0xff;
  out[pos++] = 0xd8;
  out[pos++] = 0xff;
  out[pos++] = 0xe1;
  out[pos++] = (segLen >> 8) & 0xff;
  out[pos++] = segLen & 0xff;
  out.set(exifHeader, pos);
  pos += exifHeader.length;
  out.set(tiff, pos);
  pos += tiff.length;
  out[pos++] = 0xff;
  out[pos++] = 0xd9;
  return out;
}

describe('exif-guard', () => {
  it('detects GPS IFD tag 0x8825 in both little-endian and big-endian TIFF APP1 headers', () => {
    const leJpeg = buildSyntheticJpegWithExifGps(true);
    const beJpeg = buildSyntheticJpegWithExifGps(false);

    const leRes = detectJpegExifGps(leJpeg);
    assert.equal(leRes.hasExifApp1, true);
    assert.equal(leRes.hasGpsIfd, true);

    const beRes = detectJpegExifGps(Buffer.from(beJpeg).toString('base64'));
    assert.equal(beRes.hasExifApp1, true);
    assert.equal(beRes.hasGpsIfd, true);
  });

  it('allows clean JPEG and EXIF without GPS IFD', () => {
    const clean = detectJpegExifGps(buildMinimalCleanJpeg());
    assert.equal(clean.hasExifApp1, false);
    assert.equal(clean.hasGpsIfd, false);

    const noGps = detectJpegExifGps(buildSyntheticJpegWithExifNoGps());
    assert.equal(noGps.hasExifApp1, true);
    assert.equal(noGps.hasGpsIfd, false);

    const req: ScanRequest = {
      imageBase64: Buffer.from(buildMinimalCleanJpeg()).toString('base64'),
      mimeType: 'image/jpeg',
      exifStripped: true,
    };
    assert.doesNotThrow(() => assertExifStripped(req));
  });

  it('throws ExifNotStrippedError when exifStripped is false or GPS IFD 0x8825 is present', () => {
    const gpsReq: ScanRequest = {
      imageBase64: Buffer.from(buildSyntheticJpegWithExifGps(true)).toString('base64'),
      mimeType: 'image/jpeg',
      exifStripped: true,
    };
    assert.throws(() => assertExifStripped(gpsReq), (err: unknown) => {
      return err instanceof ExifNotStrippedError && err.code === 'EXIF_NOT_STRIPPED';
    });

    const unstrippedReq = {
      imageBase64: Buffer.from(buildMinimalCleanJpeg()).toString('base64'),
      mimeType: 'image/jpeg' as const,
      exifStripped: false as unknown as true,
    };
    assert.throws(() => assertExifStripped(unstrippedReq), (err: unknown) => {
      return err instanceof ExifNotStrippedError && err.code === 'EXIF_NOT_STRIPPED';
    });
  });
});
