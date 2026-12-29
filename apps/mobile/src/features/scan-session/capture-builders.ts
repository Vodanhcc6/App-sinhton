import * as FileSystem from 'expo-file-system/legacy';
import * as ImageManipulator from 'expo-image-manipulator';
import type { ScanOrganHint, TrackedObjectState } from '@app-sinhton/core';
import { sharedOnDeviceAdapter, type DemoSampleScenario } from '../scanner/hybrid-vision-service';
import type { CapturedItem, ScanCapture } from './types';

/** Resizes to 960px wide (which also strips EXIF/GPS) and removes the temporary file. */
export async function prepareStill(uri: string) {
  const still = await ImageManipulator.manipulateAsync(uri, [{ resize: { width: 960 } }], {
    compress: 0.82,
    format: ImageManipulator.SaveFormat.JPEG,
    base64: true,
  });
  FileSystem.deleteAsync(still.uri, { idempotent: true }).catch(() => {});
  return still;
}

/** Detects up to four objects in one photo; falls back to classifying the whole frame. */
export async function captureFromPhoto(
  uri: string,
  organHint: ScanOrganHint | undefined,
): Promise<ScanCapture> {
  const wide = await prepareStill(uri);
  if (!wide.base64) throw new Error('Không xử lý được ảnh.');

  const multi = await sharedOnDeviceAdapter.identifyMultiObjects({
    imageBase64: wide.base64,
    organHint,
    maxRegions: 4,
    exifStripped: true,
  });
  const items: CapturedItem[] = multi.detections.map((d, idx) => ({
    id: `obj_${idx}`,
    centroidNormX: d.region.centroidNormX,
    centroidNormY: d.region.centroidNormY,
    cropX: d.region.cropX,
    cropY: d.region.cropY,
    cropSide: d.region.cropSide,
    cropFrameWidth: multi.frameWidth,
    cropFrameHeight: multi.frameHeight,
    response: d.response,
    source: 'tier1',
    tier2NoteVi: null,
    tier2Report: null,
  }));
  if (items.length === 0) {
    items.push({
      id: 'obj_scene',
      centroidNormX: 0.5,
      centroidNormY: 0.5,
      cropX: 0,
      cropY: 0,
      cropSide: Math.min(multi.frameWidth, multi.frameHeight),
      cropFrameWidth: multi.frameWidth,
      cropFrameHeight: multi.frameHeight,
      response: await sharedOnDeviceAdapter.identify({
        imageBase64: wide.base64,
        mimeType: 'image/jpeg',
        organHint,
        exifStripped: true,
      }),
      source: 'tier1',
      tier2NoteVi: null,
      tier2Report: null,
    });
  }
  return {
    previewBase64: wide.base64,
    previewWidth: multi.frameWidth,
    previewHeight: multi.frameHeight,
    organHint,
    items,
  };
}

/** Items for a tapped live marker first, then the other objects on screen. */
export function itemsFromTracks(
  tapped: TrackedObjectState,
  tracks: readonly TrackedObjectState[],
  frameSize?: { width: number; height: number },
): CapturedItem[] {
  return [tapped, ...tracks.filter((t) => t.trackId !== tapped.trackId)].map((t) => ({
    id: t.trackId,
    centroidNormX: t.centroidNormX,
    centroidNormY: t.centroidNormY,
    cropX: t.cropX,
    cropY: t.cropY,
    cropSide: t.cropSide,
    cropFrameWidth: frameSize && frameSize.width > 0 ? frameSize.width : 480,
    cropFrameHeight: frameSize && frameSize.height > 0 ? frameSize.height : undefined,
    response: t.response,
    source: t.source,
    tier2NoteVi: null,
    tier2Report: null,
  }));
}

export function captureFromSample(sample: DemoSampleScenario): ScanCapture {
  return {
    previewBase64: null,
    previewWidth: 0,
    previewHeight: 0,
    organHint: sample.organHint,
    items: [
      {
        id: sample.id,
        centroidNormX: 0.5,
        centroidNormY: 0.5,
        cropX: 0,
        cropY: 0,
        cropSide: 0,
        response: sample.buildResponse(),
        source: 'tier1',
        tier2NoteVi: null,
        tier2Report: null,
      },
    ],
  };
}
