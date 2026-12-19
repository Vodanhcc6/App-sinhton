import type { ScanRequest } from '../index';

export interface ExifGpsDetectionResult {
  hasExifApp1: boolean;
  hasGpsIfd: boolean;
  gpsTagOffset?: number;
}

export class ExifNotStrippedError extends Error {
  readonly code = 'EXIF_NOT_STRIPPED' as const;

  constructor(messageVi: string) {
    super(`EXIF_NOT_STRIPPED: ${messageVi}`);
    this.name = 'ExifNotStrippedError';
  }
}

const BASE64_ALPHABET =
  'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

const BASE64_LOOKUP = new Uint8Array(256).fill(255);
for (let i = 0; i < BASE64_ALPHABET.length; i++) {
  BASE64_LOOKUP[BASE64_ALPHABET.charCodeAt(i)] = i;
}

/**
 * Pure TypeScript base64 decoder compatible with Node, Deno, and React Native.
 */
export function decodeBase64ToBytes(input: string): Uint8Array {
  const commaIdx = input.indexOf(',');
  const raw = (
    input.startsWith('data:') && commaIdx !== -1 ? input.slice(commaIdx + 1) : input
  ).replace(/[\s\r\n]+/g, '');

  if (raw.length === 0) {
    return new Uint8Array(0);
  }

  let padding = 0;
  if (raw.endsWith('==')) {
    padding = 2;
  } else if (raw.endsWith('=')) {
    padding = 1;
  }

  const cleanLen = raw.length;
  const outputLen = Math.floor((cleanLen * 3) / 4) - padding;
  if (outputLen < 0) {
    return new Uint8Array(0);
  }

  const out = new Uint8Array(outputLen);
  let outIdx = 0;
  let i = 0;

  while (i < cleanLen) {
    const c0 = BASE64_LOOKUP[raw.charCodeAt(i++) & 0xff] ?? 255;
    const c1 = BASE64_LOOKUP[raw.charCodeAt(i++) & 0xff] ?? 255;
    const ch2 = raw.charCodeAt(i++);
    const ch3 = raw.charCodeAt(i++);
    const c2 = ch2 === 61 ? 0 : (BASE64_LOOKUP[ch2 & 0xff] ?? 255); // '=' === 61
    const c3 = ch3 === 61 ? 0 : (BASE64_LOOKUP[ch3 & 0xff] ?? 255);

    if (c0 === 255 || c1 === 255 || c2 === 255 || c3 === 255) {
      throw new Error('Invalid base64 character sequence.');
    }

    const triple = (c0 << 18) | (c1 << 12) | (c2 << 6) | c3;
    if (outIdx < outputLen) out[outIdx++] = (triple >> 16) & 0xff;
    if (outIdx < outputLen) out[outIdx++] = (triple >> 8) & 0xff;
    if (outIdx < outputLen) out[outIdx++] = triple & 0xff;
  }

  return out;
}

function readU16(bytes: Uint8Array, offset: number, littleEndian: boolean): number {
  const b0 = bytes[offset] ?? 0;
  const b1 = bytes[offset + 1] ?? 0;
  return littleEndian ? b0 | (b1 << 8) : (b0 << 8) | b1;
}

function readU32(bytes: Uint8Array, offset: number, littleEndian: boolean): number {
  const b0 = bytes[offset] ?? 0;
  const b1 = bytes[offset + 1] ?? 0;
  const b2 = bytes[offset + 2] ?? 0;
  const b3 = bytes[offset + 3] ?? 0;
  if (littleEndian) {
    return (b0 | (b1 << 8) | (b2 << 16) | (b3 << 24)) >>> 0;
  }
  return ((b0 << 24) | (b1 << 16) | (b2 << 8) | b3) >>> 0;
}

function scanTiffForGpsIfd(
  bytes: Uint8Array,
  tiffStart: number,
  tiffEnd: number,
): number | undefined {
  if (tiffStart + 8 > tiffEnd) {
    return undefined;
  }

  const byte0 = bytes[tiffStart];
  const byte1 = bytes[tiffStart + 1];
  let littleEndian: boolean;
  if (byte0 === 0x49 && byte1 === 0x49) {
    littleEndian = true; // 'II'
  } else if (byte0 === 0x4d && byte1 === 0x4d) {
    littleEndian = false; // 'MM'
  } else {
    return undefined;
  }

  const magic = readU16(bytes, tiffStart + 2, littleEndian);
  if (magic !== 0x002a) {
    return undefined;
  }

  const firstIfdOffset = readU32(bytes, tiffStart + 4, littleEndian);
  const visited = new Set<number>();
  let currentOffset = firstIfdOffset;

  for (let depth = 0; depth < 16 && currentOffset !== 0; depth++) {
    if (visited.has(currentOffset)) {
      break;
    }
    visited.add(currentOffset);

    const ifdPos = tiffStart + currentOffset;
    if (ifdPos + 2 > tiffEnd) {
      break;
    }

    const entryCount = readU16(bytes, ifdPos, littleEndian);
    const entriesStart = ifdPos + 2;
    const entriesEnd = entriesStart + entryCount * 12;

    for (let i = 0; i < entryCount; i++) {
      const entryOffset = entriesStart + i * 12;
      if (entryOffset + 12 > tiffEnd) {
        return undefined;
      }
      const tag = readU16(bytes, entryOffset, littleEndian);
      if (tag === 0x8825) {
        return entryOffset;
      }
      // Also check Exif SubIFD pointer (0x8769) conservatively if nested
      if (tag === 0x8769) {
        const subOffset = readU32(bytes, entryOffset + 8, littleEndian);
        const subPos = tiffStart + subOffset;
        if (subOffset !== 0 && !visited.has(subOffset) && subPos + 2 <= tiffEnd) {
          const subCount = readU16(bytes, subPos, littleEndian);
          for (let j = 0; j < subCount; j++) {
            const subEntryOffset = subPos + 2 + j * 12;
            if (subEntryOffset + 12 > tiffEnd) break;
            if (readU16(bytes, subEntryOffset, littleEndian) === 0x8825) {
              return subEntryOffset;
            }
          }
        }
      }
    }

    if (entriesEnd + 4 > tiffEnd) {
      break;
    }
    currentOffset = readU32(bytes, entriesEnd, littleEndian);
  }

  return undefined;
}

/**
 * Inspects JPEG APP1 (0xFFE1) `Exif\0\0` TIFF IFD entries to detect GPS IFD pointer tag `0x8825`.
 */
export function detectJpegExifGps(base64OrBytes: string | Uint8Array): ExifGpsDetectionResult {
  const bytes =
    typeof base64OrBytes === 'string' ? decodeBase64ToBytes(base64OrBytes) : base64OrBytes;

  if (bytes.length < 4 || bytes[0] !== 0xff || bytes[1] !== 0xd8) {
    return { hasExifApp1: false, hasGpsIfd: false };
  }

  let hasExifApp1 = false;
  let pos = 2;

  while (pos < bytes.length) {
    // Advance to marker prefix 0xFF
    if (bytes[pos] !== 0xff) {
      break;
    }
    while (pos < bytes.length && bytes[pos] === 0xff) {
      pos++;
    }
    if (pos >= bytes.length) {
      break;
    }

    const marker = bytes[pos++] ?? 0;

    // Start of Scan (0xDA) or End of Image (0xD9): metadata segments finished
    if (marker === 0xda || marker === 0xd9) {
      break;
    }
    // Standalone markers without length field (TEM or RST0-RST7)
    if (marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) {
      continue;
    }

    if (pos + 2 > bytes.length) {
      break;
    }
    const segLength = ((bytes[pos] ?? 0) << 8) | (bytes[pos + 1] ?? 0);
    if (segLength < 2 || pos + segLength > bytes.length) {
      break;
    }

    const payloadStart = pos + 2;
    const payloadEnd = pos + segLength;

    // APP1 marker (0xFFE1)
    if (marker === 0xe1 && payloadEnd - payloadStart >= 6) {
      const isExifHeader =
        bytes[payloadStart] === 0x45 && // 'E'
        bytes[payloadStart + 1] === 0x78 && // 'x'
        bytes[payloadStart + 2] === 0x69 && // 'i'
        bytes[payloadStart + 3] === 0x66 && // 'f'
        bytes[payloadStart + 4] === 0x00 &&
        bytes[payloadStart + 5] === 0x00;

      if (isExifHeader) {
        hasExifApp1 = true;
        const gpsTagOffset = scanTiffForGpsIfd(bytes, payloadStart + 6, payloadEnd);
        if (gpsTagOffset !== undefined) {
          return { hasExifApp1: true, hasGpsIfd: true, gpsTagOffset };
        }
      }
    }

    pos = payloadEnd;
  }

  return { hasExifApp1, hasGpsIfd: false };
}

/**
 * Enforces privacy invariant: client must claim `exifStripped === true` AND raw JPEG bytes
 * must not contain EXIF GPS IFD pointer tag `0x8825`.
 */
export function assertExifStripped(request: ScanRequest): void {
  if ((request as { exifStripped?: boolean }).exifStripped !== true) {
    throw new ExifNotStrippedError('Yêu cầu quét chưa được xác nhận xoá dữ liệu EXIF/GPS.');
  }

  if (request.mimeType === 'image/jpeg') {
    let detection: ExifGpsDetectionResult;
    try {
      detection = detectJpegExifGps(request.imageBase64);
    } catch {
      throw new ExifNotStrippedError('Không thể giải mã dữ liệu ảnh JPEG để kiểm tra EXIF.');
    }
    if (detection.hasGpsIfd) {
      throw new ExifNotStrippedError(
        'Phát hiện thẻ GPS IFD (0x8825) còn sót trong ảnh JPEG. Vui lòng xoá EXIF trước khi gửi.',
      );
    }
  }
}
