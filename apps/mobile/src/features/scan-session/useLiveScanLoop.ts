import type { CameraView } from 'expo-camera';
import * as FileSystem from 'expo-file-system/legacy';
import * as Haptics from 'expo-haptics';
import * as ImageManipulator from 'expo-image-manipulator';
import { useCallback, useEffect, useMemo, useRef, useState, type RefObject } from 'react';
import {
  MultiObjectSpatialTracker,
  type CatalogEntry,
  type ScanOrganHint,
  type ScanResponse,
  type TrackedObjectState,
} from '@app-sinhton/core';
import {
  Tier2Error,
  sharedOnDeviceAdapter,
  verifyWithTier2ServerDetailed,
} from '../scanner/hybrid-vision-service';
import { clampCropToBounds } from './image-helpers';
import type { useTier2Server } from './useTier2Server';

export interface ServerLiveResult {
  resp: ScanResponse;
  at: number;
  ms: number;
  isOodNonPlant: boolean;
}

interface LiveScanLoopOptions {
  cameraRef: RefObject<CameraView | null>;
  viewSizeRef: RefObject<{ width: number; height: number }>;
  frozenRef: RefObject<boolean>;
  entriesById: ReadonlyMap<string, CatalogEntry>;
  organHint: ScanOrganHint | undefined;
  /** Camera ready, permission granted, not paused, nothing frozen or on top. */
  enabled: boolean;
  serverUrl: string;
  liveAssist: boolean;
  server: ReturnType<typeof useTier2Server>;
}

function triggerTrackHaptics(tracks: TrackedObjectState[]) {
  if (tracks.some((t) => t.triggerHaptic === 'error')) {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
  } else if (tracks.some((t) => t.triggerHaptic === 'success')) {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
  }
}

/** Continuous frameless multi-object loop: on-device model, plus optional LAN assist. */
export function useLiveScanLoop({
  cameraRef,
  viewSizeRef,
  frozenRef,
  entriesById,
  organHint,
  enabled,
  serverUrl,
  liveAssist,
  server,
}: LiveScanLoopOptions) {
  const inFlightRef = useRef(false);
  const serverInFlightRef = useRef(false);
  const lastServerSentRef = useRef(0);
  const liveAssistRef = useRef(liveAssist);
  const serverUrlRef = useRef(serverUrl);
  const organHintRef = useRef(organHint);
  liveAssistRef.current = liveAssist;
  serverUrlRef.current = serverUrl;
  organHintRef.current = organHint;

  const [modelStatusVi, setModelStatusVi] = useState('Đang khởi tạo mô hình...');
  const [modelReady, setModelReady] = useState(false);
  const [lastLatencyMs, setLastLatencyMs] = useState<number | null>(null);
  const [tracks, setTracks] = useState<TrackedObjectState[]>([]);
  const [serverLive, setServerLive] = useState<ServerLiveResult | null>(null);
  const { reachableRef, setLiveErrorVi } = server;

  const tracker = useMemo(
    () =>
      new MultiObjectSpatialTracker({
        windowSize: 3,
        consensusMinCount: 2,
        maxActiveTracks: 3,
        entriesById,
      }),
    [entriesById],
  );

  useEffect(() => {
    let mounted = true;
    sharedOnDeviceAdapter.setStatusListener((msg) => {
      if (mounted) setModelStatusVi(msg);
    });
    sharedOnDeviceAdapter
      .ensureInitialized()
      .then(() => mounted && setModelReady(true))
      .catch(() => mounted && setModelReady(false));
    return () => {
      mounted = false;
    };
  }, []);

  const resetTracks = useCallback(() => {
    tracker.reset();
    setTracks([]);
  }, [tracker]);

  const running = enabled && modelReady;
  useEffect(() => {
    if (!running) return;
    let cancelled = false;

    const runLoop = async () => {
      while (!cancelled && !frozenRef.current) {
        if (!inFlightRef.current && cameraRef.current) {
          inFlightRef.current = true;
          let rawUri: string | undefined;
          let resizedUri: string | undefined;
          const t0 = Date.now();
          try {
            const shot = await cameraRef.current.takePictureAsync({
              quality: 0.62,
              base64: false,
              skipProcessing: false,
              shutterSound: false,
            });
            rawUri = shot?.uri;
            if (rawUri && !cancelled && !frozenRef.current) {
              // Aspect-preserving resize to 480px wide (auto-strips EXIF & respects orientation)
              const manipulated = await ImageManipulator.manipulateAsync(
                rawUri,
                [{ resize: { width: 480 } }],
                { compress: 0.78, format: ImageManipulator.SaveFormat.JPEG, base64: true },
              );
              resizedUri = manipulated.uri;

              if (manipulated.base64 && !cancelled && !frozenRef.current) {
                const multi = await sharedOnDeviceAdapter.identifyMultiObjects({
                  imageBase64: manipulated.base64,
                  organHint,
                  viewWidth: viewSizeRef.current.width,
                  viewHeight: viewSizeRef.current.height,
                  maxRegions: 3,
                  exifStripped: true,
                });
                if (!cancelled && !frozenRef.current) {
                  setLastLatencyMs(Date.now() - t0);
                  const nextTracks = tracker.pushFrame(multi.detections);
                  setTracks(nextTracks);
                  triggerTrackHaptics(nextTracks);
                }

                // Live LAN assist on the primary detected region (non-blocking)
                const primary = multi.detections[0];
                if (
                  primary &&
                  resizedUri &&
                  !cancelled &&
                  !frozenRef.current &&
                  liveAssistRef.current &&
                  reachableRef.current &&
                  !serverInFlightRef.current &&
                  Date.now() - lastServerSentRef.current >= 1_500
                ) {
                  const cropRect = clampCropToBounds(
                    primary.region.cropX,
                    primary.region.cropY,
                    primary.region.cropSide,
                    multi.frameWidth,
                    multi.frameHeight,
                  );
                  const forServer = await ImageManipulator.manipulateAsync(
                    resizedUri,
                    [{ crop: cropRect }, { resize: { width: 448 } }],
                    { compress: 0.8, format: ImageManipulator.SaveFormat.JPEG, base64: true },
                  );
                  FileSystem.deleteAsync(forServer.uri, { idempotent: true }).catch(() => {});
                  if (forServer.base64) {
                    serverInFlightRef.current = true;
                    lastServerSentRef.current = Date.now();
                    const cx = primary.region.centroidNormX;
                    const cy = primary.region.centroidNormY;
                    const sentCrop = {
                      cropX: cropRect.originX,
                      cropY: cropRect.originY,
                      cropSide: cropRect.width,
                    };
                    verifyWithTier2ServerDetailed({
                      serverUrl: serverUrlRef.current,
                      imageBase64: forServer.base64,
                      organHint: organHintRef.current,
                      timeoutMs: 6_000,
                    })
                      .then((detailed) => {
                        if (frozenRef.current) return;
                        setServerLive({
                          resp: detailed.response,
                          at: Date.now(),
                          ms: detailed.latencyMs,
                          isOodNonPlant: detailed.isOodNonPlant,
                        });
                        setLiveErrorVi(null);
                        const merged = tracker.mergeServerVerification(
                          cx,
                          cy,
                          detailed.response,
                          sentCrop,
                        );
                        setTracks(merged);
                        triggerTrackHaptics(merged);
                      })
                      .catch((err) => {
                        setLiveErrorVi(err instanceof Tier2Error ? err.messageVi : 'Lỗi gọi máy chủ.');
                        if (
                          err instanceof Tier2Error &&
                          (err.code === 'unreachable' || err.code === 'timeout')
                        ) {
                          reachableRef.current = false;
                        }
                      })
                      .finally(() => {
                        serverInFlightRef.current = false;
                      });
                  }
                }
              }
            }
          } catch {
            // Swallow transient camera busy frames cleanly and continue loop
          } finally {
            if (rawUri) FileSystem.deleteAsync(rawUri, { idempotent: true }).catch(() => {});
            if (resizedUri && resizedUri !== rawUri) {
              FileSystem.deleteAsync(resizedUri, { idempotent: true }).catch(() => {});
            }
            inFlightRef.current = false;
          }
        }
        await new Promise((resolve) => setTimeout(resolve, 260));
      }
    };

    runLoop();
    return () => {
      cancelled = true;
    };
  }, [running, organHint, tracker, cameraRef, viewSizeRef, frozenRef, reachableRef, setLiveErrorVi]);

  return {
    tracks,
    modelReady,
    modelStatusVi,
    lastLatencyMs,
    serverLive,
    resetTracks,
    inFlightRef,
  };
}
