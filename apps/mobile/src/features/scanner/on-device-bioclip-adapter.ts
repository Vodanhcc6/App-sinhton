/**
 * Tier-1 On-Device BioCLIP ONNX Vision Adapter (`VisionRecognitionPort`).
 *
 * Loads quantized `bioclip_vision_q8.onnx` (MIT license, 224x224 -> 512-dim) natively
 * via `onnxruntime-react-native` (CPU/NEON execution provider for maximum compatibility),
 * matches against precomputed L2-normalized text embeddings (`bioclip-text-embeddings.json`),
 * and routes every raw candidate through `@app-sinhton/core` `evaluateScanSafetyGates`.
 */

import * as FileSystem from 'expo-file-system/legacy';
import { decode as decodeJpeg } from 'jpeg-js';
import { NativeModules } from 'react-native';
import type { InferenceSession, Tensor } from 'onnxruntime-react-native';
import {
  computeFillCenterViewport,
  CURATED_CATALOG_ENTRIES,
  decodeBase64ToBytes,
  evaluateScanSafetyGates,
  proposeObjectRegions,
  type CanonicalGearId,
  type CatalogEntry,
  type MultiObjectFrameDetection,
  type RawScanCandidate,
  type ScanOrganHint,
  type ScanRequest,
  type ScanResponse,
  type VisibleViewportRect,
  type VisionRecognitionPort,
} from '@app-sinhton/core';

type OrtModule = typeof import('onnxruntime-react-native');

let cachedOrtModule: OrtModule | null = null;

function getOrtModule(): OrtModule {
  if (cachedOrtModule) return cachedOrtModule;
  const nativeOrt = (NativeModules as Record<string, unknown>).Onnxruntime;
  if (!nativeOrt) {
    throw new Error(
      'Native module Onnxruntime chưa được đăng ký trong bản build APK này.',
    );
  }
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  cachedOrtModule = require('onnxruntime-react-native') as OrtModule;
  return cachedOrtModule;
}

const MODEL_FILENAME = 'bioclip_vision_q8.onnx';
const MODEL_FALLBACK_URL =
  'https://huggingface.co/TomHarteveld/bioclip-vision-onnx/resolve/main/onnx/vision_model_quantized.onnx';
const MODEL_MIN_BYTES = 80_000_000;

interface EmbeddingBioRecord {
  id: string;
  entryType: 'plant' | 'fungi';
  safetyLabel: string;
  isProtected: boolean;
  edibleWhitelist: boolean;
  vec: number[];
}

interface EmbeddingMaterialRecord {
  id: string;
  materialCategorySlug: string;
  vec: number[];
}

interface EmbeddingGearRecord {
  id: CanonicalGearId;
  vec: number[];
}

interface EmbeddingBundle {
  schemaVersion: number;
  modelId: string;
  onnxFile: string;
  inputName: string;
  outputName: string;
  imageSize: number;
  embedDim: number;
  mean: [number, number, number];
  std: [number, number, number];
  calibration: {
    speciesTemperature: number;
    speciesTaxonomyWeight?: number;
    speciesCosineFullConf?: number;
    speciesCosineFloorConf?: number;
    speciesDampedConfCap?: number;
    fungiAbsFloor: number;
    fungiListedFloor?: number;
    fungiMeanFloor: number;
    fungiMarginOverPlant: number;
    fungiMarginOverOod?: number;
    fungiDistractorProbCeil?: number;
    fungiStrongListedMargin?: number;
    fungiStrongListedMeanFloor?: number;
    fungiLowPlantCeiling?: number;
    fungiLowPlantNonBioCeil?: number;
    fungiLowPlantAbsFloor?: number;
    fungiLowPlantMeanFloor?: number;
    fungiLowPlantMargin?: number;
    fungiTopKMean: number;
    oodPlantCosineFloor: number;
    oodDistractorMargin: number;
    oodDistractorProbFloor?: number;
    oodDistractorProbHard?: number;
    oodFlatStdFloor: number;
    oodNoiseAdjDiffCeil: number;
    oodNoiseStdRatioCeil: number;
    oodNoiseRgbCorrCeil: number;
    materialTemperature: number;
    materialCosineFloor: number;
    materialDistractorMargin: number;
    materialFungiAbsFloor: number;
    materialFungiMeanFloor: number;
    gearTemperature: number;
    gearCosineFloor: number;
    gearDistractorMargin: number;
    gearFungiAbsFloor: number;
    gearFungiMeanFloor: number;
  };
  entries: EmbeddingBioRecord[];
  materials: EmbeddingMaterialRecord[];
  gear: EmbeddingGearRecord[];
  fungiSentinels: number[][];
  oodDistractors: number[][];
}

// Loaded via require() so TypeScript skips inferring giant numeric literal tuples.
// eslint-disable-next-line @typescript-eslint/no-require-imports
const BUNDLE = require('../../assets/bioclip-text-embeddings.json') as EmbeddingBundle;

const ENTRIES_BY_ID = new Map<string, CatalogEntry>(
  CURATED_CATALOG_ENTRIES.map((e) => [e.id, e]),
);

function dotProduct(a: Float32Array, b: readonly number[]): number {
  let sum = 0;
  for (let i = 0; i < a.length; i++) {
    sum += a[i]! * (b[i] ?? 0);
  }
  return sum;
}

function l2Normalize(vec: Float32Array): Float32Array {
  let normSq = 0;
  for (let i = 0; i < vec.length; i++) {
    const v = vec[i]!;
    normSq += v * v;
  }
  const inv = 1 / (Math.sqrt(normSq) + 1e-8);
  const out = new Float32Array(vec.length);
  for (let i = 0; i < vec.length; i++) {
    out[i] = vec[i]! * inv;
  }
  return out;
}

function softmax(logits: number[], temperature: number): number[] {
  const scaled = logits.map((v) => v / temperature);
  const maxVal = Math.max(...scaled);
  const exps = scaled.map((v) => Math.exp(v - maxVal));
  const sum = exps.reduce((a, b) => a + b, 0) || 1;
  return exps.map((v) => v / sum);
}

/**
 * Smoothly damps softmax confidence when raw cosine similarity is weak (< fullCos)
 * so weak out-of-catalog matches cannot clear high safety gates (e.g. 0.85 whitelist).
 */
function dampConfidenceByCosine(
  prob: number,
  rawCosine: number,
  fullCos = 0.26,
  floorCos = 0.16,
  cap = 0.82,
): number {
  const clamped = Math.max(0, Math.min(1, prob));
  if (rawCosine >= fullCos) return clamped;
  if (rawCosine <= floorCos) return 0;
  const scale = (rawCosine - floorCos) / Math.max(fullCos - floorCos, 1e-6);
  return Math.max(0, Math.min(cap, clamped * scale));
}

/**
 * Simple isotropic flat-frame and static white-noise guard matching `bioclip_daemon.py`.
 * Returns true if the frame has no real organic/object visual content.
 */
function isDegenerateFrame(rgba: Uint8Array, width: number, height: number): boolean {
  const cal = BUNDLE.calibration;
  const totalPixels = width * height;
  if (totalPixels === 0) return true;

  let sumR = 0;
  let sumG = 0;
  let sumB = 0;
  let sumR2 = 0;
  let sumG2 = 0;
  let sumB2 = 0;

  for (let i = 0; i < totalPixels; i++) {
    const o = i * 4;
    const r = rgba[o]!;
    const g = rgba[o + 1]!;
    const b = rgba[o + 2]!;
    sumR += r;
    sumG += g;
    sumB += b;
    sumR2 += r * r;
    sumG2 += g * g;
    sumB2 += b * b;
  }

  const meanR = sumR / totalPixels;
  const meanG = sumG / totalPixels;
  const meanB = sumB / totalPixels;
  const stdR = Math.sqrt(Math.max(0, sumR2 / totalPixels - meanR * meanR));
  const stdG = Math.sqrt(Math.max(0, sumG2 / totalPixels - meanG * meanG));
  const stdB = Math.sqrt(Math.max(0, sumB2 / totalPixels - meanB * meanB));
  const maxStd = Math.max(stdR, stdG, stdB);

  if (maxStd < cal.oodFlatStdFloor) {
    return true;
  }

  // Isotropic adjacent-pixel diff check on central region (detects TV static / random noise)
  let adjDx = 0;
  let adjDy = 0;
  let countDx = 0;
  let countDy = 0;
  const step = Math.max(1, Math.floor(Math.min(width, height) / 64));
  for (let y = 0; y < height - step; y += step) {
    for (let x = 0; x < width - step; x += step) {
      const i0 = (y * width + x) * 4;
      const ix = (y * width + x + step) * 4;
      const iy = ((y + step) * width + x) * 4;
      adjDx += Math.abs(rgba[i0]! - rgba[ix]!) + Math.abs(rgba[i0 + 1]! - rgba[ix + 1]!) + Math.abs(rgba[i0 + 2]! - rgba[ix + 2]!);
      adjDy += Math.abs(rgba[i0]! - rgba[iy]!) + Math.abs(rgba[i0 + 1]! - rgba[iy + 1]!) + Math.abs(rgba[i0 + 2]! - rgba[iy + 2]!);
      countDx += 3;
      countDy += 3;
    }
  }
  const meanDx = countDx > 0 ? adjDx / countDx : 0;
  const meanDy = countDy > 0 ? adjDy / countDy : 0;

  if (meanDx > cal.oodNoiseAdjDiffCeil && meanDy > cal.oodNoiseAdjDiffCeil) {
    // Check 8x box-downsampled std collapse (random white noise collapses sharply)
    const block = 8;
    const bw = Math.floor(width / block);
    const bh = Math.floor(height / block);
    if (bw >= 4 && bh >= 4) {
      let dsSum = 0;
      let dsSum2 = 0;
      const nBlocks = bw * bh;
      for (let by = 0; by < bh; by++) {
        for (let bx = 0; bx < bw; bx++) {
          let bSum = 0;
          for (let dy = 0; dy < block; dy++) {
            for (let dx = 0; dx < block; dx++) {
              const p = ((by * block + dy) * width + (bx * block + dx)) * 4;
              bSum += (rgba[p]! + rgba[p + 1]! + rgba[p + 2]!) / 3;
            }
          }
          const avg = bSum / (block * block);
          dsSum += avg;
          dsSum2 += avg * avg;
        }
      }
      const dsMean = dsSum / nBlocks;
      const dsStd = Math.sqrt(Math.max(0, dsSum2 / nBlocks - dsMean * dsMean));
      const origMeanStd = (stdR + stdG + stdB) / 3;
      if (origMeanStd > 1 && dsStd / origMeanStd < cal.oodNoiseStdRatioCeil) {
        return true;
      }
    }
  }

  return false;
}

/**
 * Extract a 1:1 square crop (clamped safely inside source RGBA) and write normalized
 * NCHW Float32 values into `out` starting at `outOffset` (supports batched inference).
 */
function preprocessRgbaCropToNchw(
  rgba: Uint8Array,
  srcW: number,
  srcH: number,
  cropX: number,
  cropY: number,
  cropSide: number,
  out: Float32Array,
  outOffset = 0,
): void {
  const size = BUNDLE.imageSize;
  const side = Math.max(1, Math.min(Math.min(srcW, srcH), Math.round(cropSide)));
  const startX = Math.max(0, Math.min(srcW - side, Math.round(cropX)));
  const startY = Math.max(0, Math.min(srcH - side, Math.round(cropY)));
  const [meanR, meanG, meanB] = BUNDLE.mean;
  const [stdR, stdG, stdB] = BUNDLE.std;
  const plane = size * size;

  for (let y = 0; y < size; y++) {
    const sy = Math.min(srcH - 1, startY + Math.floor(((y + 0.5) * side) / size));
    for (let x = 0; x < size; x++) {
      const sx = Math.min(srcW - 1, startX + Math.floor(((x + 0.5) * side) / size));
      const p = (sy * srcW + sx) * 4;
      const idx = y * size + x;
      out[outOffset + idx] = (rgba[p]! / 255 - meanR) / stdR;
      out[outOffset + plane + idx] = (rgba[p + 1]! / 255 - meanG) / stdG;
      out[outOffset + 2 * plane + idx] = (rgba[p + 2]! / 255 - meanB) / stdB;
    }
  }
}

/**
 * Center-crop & resize RGBA image to 224x224 NCHW Float32Array normalized for BioCLIP.
 */
function preprocessRgbaToNchw(
  rgba: Uint8Array,
  srcW: number,
  srcH: number,
): Float32Array {
  const size = BUNDLE.imageSize;
  const side = Math.min(srcW, srcH);
  const startX = Math.floor((srcW - side) / 2);
  const startY = Math.floor((srcH - side) / 2);
  const out = new Float32Array(3 * size * size);
  preprocessRgbaCropToNchw(rgba, srcW, srcH, startX, startY, side, out, 0);
  return out;
}

function fastPseudoHash(base64: string): string {
  // Deterministic lightweight hash for local real-time frame IDs (no Node crypto dependency on RN).
  let h1 = 0xdeadbeef ^ base64.length;
  let h2 = 0x41c6ce57 ^ base64.length;
  const step = Math.max(1, Math.floor(base64.length / 256));
  for (let i = 0; i < base64.length; i += step) {
    const ch = base64.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  return (
    (h1 >>> 0).toString(16).padStart(8, '0') +
    (h2 >>> 0).toString(16).padStart(8, '0') +
    '000000000000000000000000000000000000000000000000'
  ).slice(0, 64);
}

export class OnDeviceBioClipVisionAdapter implements VisionRecognitionPort {
  readonly adapterId = 'on-device-bioclip-onnx-q8';
  readonly mode = 'offline_model_harness' as const;

  private session: InferenceSession | null = null;
  private initPromise: Promise<void> | null = null;
  private initError: string | null = null;
  private statusListener?: (statusVi: string) => void;

  setStatusListener(listener: (statusVi: string) => void): void {
    this.statusListener = listener;
  }

  getInitError(): string | null {
    return this.initError;
  }

  async ensureInitialized(): Promise<void> {
    if (this.session) return;
    if (this.initPromise) return this.initPromise;

    this.initPromise = (async () => {
      try {
        this.statusListener?.('Đang chuẩn bị mô hình BioCLIP ONNX trên máy...');
        const baseDir = `${FileSystem.documentDirectory ?? ''}models/`;
        await FileSystem.makeDirectoryAsync(baseDir, { intermediates: true });
        const localModelPath = `${baseDir}${MODEL_FILENAME}`;

        const info = await FileSystem.getInfoAsync(localModelPath);
        const existingSize = info.exists && 'size' in info ? (info.size ?? 0) : 0;

        if (!info.exists || existingSize < MODEL_MIN_BYTES) {
          this.statusListener?.('Đang giải nén BioCLIP ONNX (85 MB) lần đầu...');
          try {
            // Fast offline copy from bundled Android APK assets (`assets/models/bioclip_vision_q8.onnx`)
            await FileSystem.copyAsync({
              from: `asset:///models/${MODEL_FILENAME}`,
              to: localModelPath,
            });
          } catch {
            // Fallback for dev/Expo environments without native bundled asset
            this.statusListener?.('Không thấy model trong APK, đang tải về (cần mạng)...');
            await FileSystem.downloadAsync(MODEL_FALLBACK_URL, localModelPath);
          }
        }

        this.statusListener?.('Đang nạp ONNX Runtime (CPU NEON)...');
        const ort = getOrtModule();
        const posixModelPath = localModelPath.replace(/^file:\/\//, '');
        this.session = await ort.InferenceSession.create(posixModelPath, {
          executionProviders: ['cpu'],
          intraOpNumThreads: 4,
        });
        this.initError = null;
        this.statusListener?.('BioCLIP ONNX sẵn sàng (Offline Real-Time)');
      } catch (err) {
        this.initError = err instanceof Error ? err.message : String(err);
        this.statusListener?.(`Lỗi nạp mô hình ONNX: ${this.initError}`);
        this.initPromise = null;
        throw err;
      }
    })();

    return this.initPromise;
  }

  async isAvailable(): Promise<boolean> {
    try {
      await this.ensureInitialized();
      return this.session !== null;
    } catch {
      return false;
    }
  }

  async identify(request: ScanRequest): Promise<ScanResponse> {
    await this.ensureInitialized();
    const session = this.session!;
    const reqId = `rt_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const imageHash = fastPseudoHash(request.imageBase64);

    const rawBytes = decodeBase64ToBytes(request.imageBase64);
    const decoded = decodeJpeg(rawBytes, { useTArray: true, formatAsRGBA: true });

    // OOD flat-frame / static white-noise guard before running ViT
    if (isDegenerateFrame(decoded.data, decoded.width, decoded.height)) {
      return evaluateScanSafetyGates({
        requestId: reqId,
        imageSha256: imageHash,
        provider: 'local_model_harness',
        organHint: request.organHint,
        candidates: [],
        catalogEntriesById: ENTRIES_BY_ID,
        detectedFungi: false,
      });
    }

    const ort = getOrtModule();
    const inputData = preprocessRgbaToNchw(decoded.data, decoded.width, decoded.height);
    const inputTensor = new ort.Tensor('float32', inputData, [
      1,
      3,
      BUNDLE.imageSize,
      BUNDLE.imageSize,
    ]);
    const outputs = await session.run({ [BUNDLE.inputName]: inputTensor });
    const outTensor = outputs[BUNDLE.outputName];
    if (!outTensor) {
      throw new Error(`ONNX output tensor '${BUNDLE.outputName}' missing`);
    }
    const imgEmb = l2Normalize(outTensor.data as Float32Array);
    return this.classifyEmbedding(imgEmb, reqId, imageHash, request.organHint);
  }

  /**
   * Frameless wide-field multi-object inference:
   * 1. Proposes up to `maxRegions` foreground objects inside the visible viewport.
   * 2. Packs all K square crops into one dynamic `[K, 3, 224, 224]` ONNX batch
   *    (falling back cleanly to sequential `[1, 3, 224, 224]` if runtime refuses batch > 1).
   * 3. Routes every crop embedding through domain OOD + `evaluateScanSafetyGates`.
   */
  async identifyMultiObjects(params: {
    imageBase64: string;
    organHint?: ScanOrganHint;
    viewWidth?: number;
    viewHeight?: number;
    maxRegions?: number;
    exifStripped?: boolean;
  }): Promise<{
    frameWidth: number;
    frameHeight: number;
    viewport: VisibleViewportRect;
    detections: MultiObjectFrameDetection[];
  }> {
    await this.ensureInitialized();
    const session = this.session!;
    const reqBase = `rtm_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const imageHash = fastPseudoHash(params.imageBase64);

    const rawBytes = decodeBase64ToBytes(params.imageBase64);
    const decoded = decodeJpeg(rawBytes, { useTArray: true, formatAsRGBA: true });
    const viewport = computeFillCenterViewport(
      decoded.width,
      decoded.height,
      params.viewWidth ?? 0,
      params.viewHeight ?? 0,
    );

    if (isDegenerateFrame(decoded.data, decoded.width, decoded.height)) {
      return {
        frameWidth: decoded.width,
        frameHeight: decoded.height,
        viewport,
        detections: [],
      };
    }

    const regions = proposeObjectRegions(decoded.data, decoded.width, decoded.height, {
      maxRegions: params.maxRegions ?? 3,
      viewport,
    });
    if (regions.length === 0) {
      return {
        frameWidth: decoded.width,
        frameHeight: decoded.height,
        viewport,
        detections: [],
      };
    }

    const ort = getOrtModule();
    const size = BUNDLE.imageSize;
    const perCrop = 3 * size * size;
    const k = regions.length;
    const dim = BUNDLE.embedDim;
    const batchEmbeddings: Float32Array[] = [];

    try {
      const batchInput = new Float32Array(k * perCrop);
      for (let i = 0; i < k; i++) {
        const r = regions[i]!;
        preprocessRgbaCropToNchw(
          decoded.data,
          decoded.width,
          decoded.height,
          r.cropX,
          r.cropY,
          r.cropSide,
          batchInput,
          i * perCrop,
        );
      }
      const tensor = new ort.Tensor('float32', batchInput, [k, 3, size, size]);
      const outputs = await session.run({ [BUNDLE.inputName]: tensor });
      const outTensor = outputs[BUNDLE.outputName];
      const outData = outTensor?.data as Float32Array | undefined;
      if (!outData || outData.length < k * dim) {
        throw new Error('Unexpected batched ONNX output size');
      }
      for (let i = 0; i < k; i++) {
        batchEmbeddings.push(l2Normalize(outData.subarray(i * dim, (i + 1) * dim)));
      }
    } catch {
      // Fallback: run each square crop sequentially with batch=1
      for (let i = 0; i < k; i++) {
        const r = regions[i]!;
        const single = new Float32Array(perCrop);
        preprocessRgbaCropToNchw(
          decoded.data,
          decoded.width,
          decoded.height,
          r.cropX,
          r.cropY,
          r.cropSide,
          single,
          0,
        );
        const tensor = new ort.Tensor('float32', single, [1, 3, size, size]);
        const outputs = await session.run({ [BUNDLE.inputName]: tensor });
        const outTensor = outputs[BUNDLE.outputName];
        if (!outTensor) throw new Error(`ONNX output tensor '${BUNDLE.outputName}' missing`);
        batchEmbeddings.push(l2Normalize(outTensor.data as Float32Array));
      }
    }

    const detections: MultiObjectFrameDetection[] = regions.map((region, i) => ({
      region,
      response: this.classifyEmbedding(
        batchEmbeddings[i]!,
        `${reqBase}_${i}`,
        imageHash,
        params.organHint,
      ),
    }));

    return {
      frameWidth: decoded.width,
      frameHeight: decoded.height,
      viewport,
      detections,
    };
  }

  private classifyEmbedding(
    imgEmb: Float32Array,
    reqId: string,
    imageHash: string,
    organHint: ScanOrganHint | undefined,
  ): ScanResponse {
    const cal = BUNDLE.calibration;
    const fungiScores = BUNDLE.fungiSentinels
      .map((vec) => dotProduct(imgEmb, vec))
      .sort((a, b) => b - a);
    const bestFungi = fungiScores[0] ?? 0;
    const topK = Math.max(1, cal.fungiTopKMean);
    const meanFungi =
      fungiScores.slice(0, topK).reduce((a, b) => a + b, 0) / topK;

    const oodCos = BUNDLE.oodDistractors.map((vec) => dotProduct(imgEmb, vec));
    const bestOod = oodCos.reduce((max, v) => Math.max(max, v), -1);

    // -------------------------------------------------------------------------
    // Branch A: Outdoor Gear / Tool (`organHint === 'gear_tool'`)
    // -------------------------------------------------------------------------
    if (organHint === 'gear_tool') {
      const gearCos = BUNDLE.gear.map((g) => dotProduct(imgEmb, g.vec));
      const maxGearCos = Math.max(...gearCos);
      const jointProbs = softmax([...gearCos, ...oodCos], cal.gearTemperature);
      const probs = jointProbs.slice(0, gearCos.length);
      const oodProbSum = jointProbs.slice(gearCos.length).reduce((a, b) => a + b, 0);

      const isFungi =
        bestFungi >= cal.gearFungiAbsFloor &&
        meanFungi >= cal.gearFungiMeanFloor &&
        bestFungi >= Math.max(maxGearCos, bestOod) + 0.02;
      if (isFungi) {
        return evaluateScanSafetyGates({
          requestId: reqId,
          imageSha256: imageHash,
          provider: 'local_model_harness',
          organHint,
          candidates: [],
          catalogEntriesById: ENTRIES_BY_ID,
          detectedFungi: true,
        });
      }
      if (
        maxGearCos < cal.gearCosineFloor ||
        bestOod > maxGearCos + cal.gearDistractorMargin ||
        oodProbSum > 0.65
      ) {
        return evaluateScanSafetyGates({
          requestId: reqId,
          imageSha256: imageHash,
          provider: 'local_model_harness',
          organHint,
          candidates: [],
          catalogEntriesById: ENTRIES_BY_ID,
        });
      }
      const candidates: RawScanCandidate[] = BUNDLE.gear
        .map((g, i) => ({
          matchedGearId: g.id,
          confidence: Number(probs[i]!.toFixed(4)),
          provider: 'local_model_harness' as const,
        }))
        .sort((a, b) => b.confidence - a.confidence)
        .slice(0, 3);

      return evaluateScanSafetyGates({
        requestId: reqId,
        imageSha256: imageHash,
        provider: 'local_model_harness',
        organHint,
        candidates,
        catalogEntriesById: ENTRIES_BY_ID,
        matchedGearId: candidates[0]?.matchedGearId,
        gearConfidence: candidates[0]?.confidence,
      });
    }

    // -------------------------------------------------------------------------
    // Branch B: Natural Materials (`organHint === 'whole_material'`)
    // -------------------------------------------------------------------------
    if (organHint === 'whole_material') {
      const matCos = BUNDLE.materials.map((m) => dotProduct(imgEmb, m.vec));
      const maxMatCos = Math.max(...matCos);
      const jointProbs = softmax([...matCos, ...oodCos], cal.materialTemperature);
      const probs = jointProbs.slice(0, matCos.length);
      const oodProbSum = jointProbs.slice(matCos.length).reduce((a, b) => a + b, 0);

      const isFungi =
        bestFungi >= cal.materialFungiAbsFloor &&
        meanFungi >= cal.materialFungiMeanFloor &&
        bestFungi >= Math.max(maxMatCos, bestOod) + 0.02;
      if (isFungi) {
        return evaluateScanSafetyGates({
          requestId: reqId,
          imageSha256: imageHash,
          provider: 'local_model_harness',
          organHint,
          candidates: [],
          catalogEntriesById: ENTRIES_BY_ID,
          detectedFungi: true,
        });
      }
      if (
        maxMatCos < cal.materialCosineFloor ||
        bestOod > maxMatCos + cal.materialDistractorMargin ||
        oodProbSum > 0.65
      ) {
        return evaluateScanSafetyGates({
          requestId: reqId,
          imageSha256: imageHash,
          provider: 'local_model_harness',
          organHint,
          candidates: [],
          catalogEntriesById: ENTRIES_BY_ID,
        });
      }
      const candidates: RawScanCandidate[] = BUNDLE.materials
        .map((m, i) => ({
          entryId: m.id,
          materialCategorySlug: m.materialCategorySlug,
          confidence: Number(probs[i]!.toFixed(4)),
          provider: 'local_model_harness' as const,
          entryType: 'natural_material' as const,
          safetyLabel: 'craft_only' as const,
        }))
        .sort((a, b) => b.confidence - a.confidence)
        .slice(0, 3);

      return evaluateScanSafetyGates({
        requestId: reqId,
        imageSha256: imageHash,
        provider: 'local_model_harness',
        organHint,
        candidates,
        catalogEntriesById: ENTRIES_BY_ID,
        materialCategorySlug: candidates[0]?.materialCategorySlug,
        materialConfidence: candidates[0]?.confidence,
      });
    }

    // -------------------------------------------------------------------------
    // Branch C: Biological Plants & Wild Fungi (default real-time mode)
    // -------------------------------------------------------------------------
    const bioCos = BUNDLE.entries.map((e) => dotProduct(imgEmb, e.vec));
    const gearCos = BUNDLE.gear.map((g) => dotProduct(imgEmb, g.vec));
    // Exclude plant-derived `materials` (bark/fiber/wood) so spices like cinnamon/ginger/turmeric aren't suppressed
    const nonBioCos = [...oodCos, ...gearCos];
    const bestNonBio = nonBioCos.reduce((max, v) => Math.max(max, v), -1);

    let topBioIdx = 0;
    let maxPlantCos = -1;
    let maxListedFungiCos = -1;
    for (let i = 0; i < bioCos.length; i++) {
      const score = bioCos[i]!;
      if (score > bioCos[topBioIdx]!) {
        topBioIdx = i;
      }
      const et = BUNDLE.entries[i]?.entryType;
      if (et === 'plant' && score > maxPlantCos) {
        maxPlantCos = score;
      } else if (et === 'fungi' && score > maxListedFungiCos) {
        maxListedFungiCos = score;
      }
    }
    const topBio = BUNDLE.entries[topBioIdx];

    // Joint-softmax across biological catalog + non-biological distractors (desk/indoor/tools)
    const jointProbs = softmax([...bioCos, ...nonBioCos], cal.speciesTemperature);
    const probs = jointProbs.slice(0, bioCos.length);
    const distractorProbSum = jointProbs.slice(bioCos.length).reduce((a, b) => a + b, 0);

    const fungiListedFloor = cal.fungiListedFloor ?? 0.265;
    const fungiMarginOverOod = cal.fungiMarginOverOod ?? 0.035;
    const fungiDistractorProbCeil = cal.fungiDistractorProbCeil ?? 0.55;
    const fungiStrongListedMargin = cal.fungiStrongListedMargin ?? 0.08;
    const fungiStrongListedMeanFloor = cal.fungiStrongListedMeanFloor ?? 0.178;
    const sentinelCorroborated = meanFungi >= cal.fungiMeanFloor;

    const listedFungiSupported =
      topBio?.entryType === 'fungi' &&
      maxListedFungiCos >= fungiListedFloor &&
      maxListedFungiCos >= Math.max(maxPlantCos, bestNonBio) + 0.05 &&
      distractorProbSum < fungiDistractorProbCeil &&
      (sentinelCorroborated ||
        (meanFungi >= fungiStrongListedMeanFloor &&
          maxListedFungiCos >= Math.max(maxPlantCos, bestNonBio) + fungiStrongListedMargin));

    const effectiveFungiCos = Math.max(
      bestFungi,
      bestFungi >= 0.212 && maxListedFungiCos >= maxPlantCos + 0.08 ? maxListedFungiCos : -1,
    );

    const sentinelFungiSupported =
      sentinelCorroborated &&
      effectiveFungiCos >= cal.fungiAbsFloor &&
      effectiveFungiCos >= maxPlantCos + cal.fungiMarginOverPlant &&
      effectiveFungiCos >= bestNonBio + fungiMarginOverOod &&
      distractorProbSum < fungiDistractorProbCeil;

    // Rescues real unlisted wild mushrooms in low-plant scenes (bark/soil/leaf litter) where
    // sentinel similarity clearly beats both catalog plants and non-biological distractors.
    const fungiLowPlantCeiling = cal.fungiLowPlantCeiling ?? 0.195;
    const fungiLowPlantNonBioCeil = cal.fungiLowPlantNonBioCeil ?? 0.190;
    const fungiLowPlantAbsFloor = cal.fungiLowPlantAbsFloor ?? 0.205;
    const fungiLowPlantMeanFloor = cal.fungiLowPlantMeanFloor ?? 0.195;
    const fungiLowPlantMargin = cal.fungiLowPlantMargin ?? 0.04;
    const lowPlantFungiSupported =
      maxPlantCos < fungiLowPlantCeiling &&
      bestNonBio < fungiLowPlantNonBioCeil &&
      meanFungi >= fungiLowPlantMeanFloor &&
      bestFungi >= fungiLowPlantAbsFloor &&
      bestFungi >= Math.max(maxPlantCos, bestNonBio) + fungiLowPlantMargin &&
      distractorProbSum < fungiDistractorProbCeil;

    const fungiSupported = listedFungiSupported || sentinelFungiSupported || lowPlantFungiSupported;

    const bestDomainCos = fungiSupported
      ? Math.max(maxPlantCos, effectiveFungiCos, maxListedFungiCos)
      : maxPlantCos;
    const oodProbFloor = cal.oodDistractorProbFloor ?? 0.40;
    const oodProbHard = cal.oodDistractorProbHard ?? 0.60;

    // Evaluate OOD gate BEFORE emitting species/fungi candidates so kitchen/desk objects become `unidentified`
    const isOod =
      !fungiSupported &&
      (maxPlantCos < cal.oodPlantCosineFloor ||
        (bestNonBio - bestDomainCos > cal.oodDistractorMargin &&
          distractorProbSum > oodProbFloor) ||
        distractorProbSum > oodProbHard);

    if (isOod) {
      return evaluateScanSafetyGates({
        requestId: reqId,
        imageSha256: imageHash,
        provider: 'local_model_harness',
        organHint,
        candidates: [],
        catalogEntriesById: ENTRIES_BY_ID,
      });
    }

    const fullCos = cal.speciesCosineFullConf ?? 0.26;
    const floorCos = cal.speciesCosineFloorConf ?? 0.16;
    const dampedCap = cal.speciesDampedConfCap ?? 0.82;
    const isFungi = fungiSupported;
    const candidates: RawScanCandidate[] = BUNDLE.entries
      .map((e, i) => ({
        entryId: e.id,
        confidence: Number(
          dampConfidenceByCosine(probs[i]!, bioCos[i]!, fullCos, floorCos, dampedCap).toFixed(4),
        ),
        provider: 'local_model_harness' as const,
        entryType: e.entryType,
        safetyLabel: e.safetyLabel as RawScanCandidate['safetyLabel'],
        isProtected: e.isProtected,
        edibleWhitelist: e.edibleWhitelist,
      }))
      .sort((a, b) => b.confidence - a.confidence)
      .slice(0, 3);

    // Rule 3 fires `blocked_fungi` unconditionally if candidates[0] is fungi — even at low confidence.
    // When the fungi sentinel + margin gates did NOT corroborate fungi, return unidentified instead of
    // emitting an uncorroborated fungi candidate or relabeling a borderline mushroom as a plant.
    if (!fungiSupported && (topBio?.entryType === 'fungi' || candidates[0]?.entryType === 'fungi')) {
      return evaluateScanSafetyGates({
        requestId: reqId,
        imageSha256: imageHash,
        provider: 'local_model_harness',
        organHint,
        candidates: [],
        catalogEntriesById: ENTRIES_BY_ID,
      });
    }

    return evaluateScanSafetyGates({
      requestId: reqId,
      imageSha256: imageHash,
      provider: 'local_model_harness',
      organHint,
      candidates,
      catalogEntriesById: ENTRIES_BY_ID,
      detectedFungi: isFungi,
    });
  }
}
