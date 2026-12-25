import { CameraView, useCameraPermissions } from 'expo-camera';
import * as FileSystem from 'expo-file-system/legacy';
import * as Haptics from 'expo-haptics';
import * as ImageManipulator from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Animated,
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type LayoutChangeEvent,
} from 'react-native';
import {
  CURATED_ENTRY_PART_STATE_TAGS,
  EMERGENCY_NUMBER,
  MultiObjectSpatialTracker,
  type MaterialState,
  type PartType,
  type ScanOrganHint,
  type ScanResponse,
  type TrackedObjectState,
} from '@app-sinhton/core';
import { CentroidLoadMarker } from '../components/CentroidLoadMarker';
import { SafetyBadge } from '../components/SafetyBadge';
import {
  checkTier2Health,
  DEMO_SAMPLE_SCENARIOS,
  sharedOnDeviceAdapter,
  Tier2Error,
  verifyWithTier2Server,
  type Tier2HealthResult,
} from '../features/scanner/hybrid-vision-service';
import { STATIC_CATALOG_REFS, useAppStore } from '../state/app-store';
import {
  PART_LABELS_VI,
  STATE_LABELS_VI,
  TOUCH_TARGET_MIN,
  getPalette,
} from '../theme/outdoor-theme';

type ScanDomain = 'biological' | 'whole_material' | 'gear_tool';

const DOMAIN_MODES: Array<{ key: ScanDomain; labelVi: string; hint?: ScanOrganHint }> = [
  { key: 'biological', labelVi: 'Thực vật', hint: undefined },
  { key: 'whole_material', labelVi: 'Nguyên liệu', hint: 'whole_material' },
  { key: 'gear_tool', labelVi: 'Đồ dùng', hint: 'gear_tool' },
];

const ZOOM_PRESETS: Array<{ label: string; value: number }> = [
  { label: '1×', value: 0 },
  { label: '1.5×', value: 0.06 },
  { label: '2×', value: 0.12 },
];

const NUMBER_BADGES = ['①', '②', '③', '④'];

interface FrozenItem {
  id: string;
  centroidNormX: number;
  centroidNormY: number;
  cropX: number;
  cropY: number;
  cropSide: number;
  cropFrameWidth?: number;
  response: ScanResponse;
  source: 'tier1' | 'tier2';
  tier2NoteVi: string | null;
}

interface FrozenCapture {
  previewBase64: string | null;
  previewWidth: number;
  previewHeight: number;
  items: FrozenItem[];
  selectedIndex: number;
}

function pickOptimalPictureSize(sizes: string[]): string | undefined {
  const parsed = sizes
    .map((raw) => {
      const m = /^(\d+)x(\d+)$/.exec(raw.trim());
      if (!m) return null;
      const w = Number(m[1]);
      const h = Number(m[2]);
      if (!Number.isFinite(w) || !Number.isFinite(h) || w <= 0 || h <= 0) return null;
      const longSide = Math.max(w, h);
      const shortSide = Math.min(w, h);
      const ratio = longSide / shortSide;
      return { raw, longSide, shortSide, ratio };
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

function clampCropToBounds(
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

export function LiveScannerScreen() {
  const {
    themeMode,
    entriesById,
    tagLabelsById,
    heldGearIds,
    tier2ServerUrl,
    tier2AutoVerifyOnFreeze,
    tier2LiveAssist,
    addFoundMaterial,
    toggleGear,
    setActiveTab,
  } = useAppStore();
  const palette = getPalette(themeMode);

  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef<CameraView | null>(null);
  const inFlightRef = useRef(false);
  const frozenRef = useRef(false);

  const [viewSize, setViewSize] = useState({ width: 0, height: 0 });
  const viewSizeRef = useRef({ width: 0, height: 0 });
  viewSizeRef.current = viewSize;

  const [cameraReady, setCameraReady] = useState(false);
  const [pictureSize, setPictureSize] = useState<string | undefined>(undefined);
  const [zoom, setZoom] = useState(0);
  const [domain, setDomain] = useState<ScanDomain>('biological');
  const [torchOn, setTorchOn] = useState(false);
  const [livePaused, setLivePaused] = useState(false);
  const [modelStatusVi, setModelStatusVi] = useState('Đang khởi tạo BioCLIP ONNX...');
  const [modelReady, setModelReady] = useState(false);
  const [lastLatencyMs, setLastLatencyMs] = useState<number | null>(null);

  const tracker = useMemo(
    () =>
      new MultiObjectSpatialTracker({
        windowSize: 3,
        consensusMinCount: 2,
        entriesById,
      }),
    [entriesById],
  );
  const [tracks, setTracks] = useState<TrackedObjectState[]>([]);

  // Freeze modal state (supports inspecting multiple detected items from one wide frame)
  const [frozenCapture, setFrozenCapture] = useState<FrozenCapture | null>(null);
  const [tier2Loading, setTier2Loading] = useState(false);
  const [freezing, setFreezing] = useState(false);
  const [selectedPart, setSelectedPart] = useState<PartType>('leaf');
  const [selectedState, setSelectedState] = useState<MaterialState>('fresh');
  const [foodChecks, setFoodChecks] = useState<boolean[]>([false, false, false]);
  const [addedBannerVi, setAddedBannerVi] = useState<string | null>(null);

  // Continuous horizontal sweep bar animation while scanning live
  const sweepAnim = useRef(new Animated.Value(0)).current;
  const isActivelyScanning =
    Boolean(permission?.granted) &&
    cameraReady &&
    modelReady &&
    !livePaused &&
    !frozenCapture &&
    !freezing;

  useEffect(() => {
    if (!isActivelyScanning) {
      sweepAnim.stopAnimation();
      return;
    }
    sweepAnim.setValue(0);
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(sweepAnim, {
          toValue: 1,
          duration: 1450,
          useNativeDriver: true,
        }),
        Animated.timing(sweepAnim, {
          toValue: 0,
          duration: 1450,
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [isActivelyScanning, sweepAnim]);

  const activeOrganHint = DOMAIN_MODES.find((d) => d.key === domain)?.hint;

  // Tier-2 LAN server state
  const [serverHealth, setServerHealth] = useState<Tier2HealthResult | null>(null);
  const [serverLive, setServerLive] = useState<{ resp: ScanResponse; at: number; ms: number } | null>(null);
  const [serverLiveErrorVi, setServerLiveErrorVi] = useState<string | null>(null);
  const serverOkRef = useRef(false);
  const serverInFlightRef = useRef(false);
  const lastServerSentRef = useRef(0);
  const liveAssistRef = useRef(tier2LiveAssist);
  const serverUrlRef = useRef(tier2ServerUrl);
  const organHintRef = useRef(activeOrganHint);
  liveAssistRef.current = tier2LiveAssist;
  serverUrlRef.current = tier2ServerUrl;
  organHintRef.current = activeOrganHint;

  const refreshServerHealth = useCallback(async () => {
    if (!tier2ServerUrl) {
      serverOkRef.current = false;
      setServerHealth(null);
      return;
    }
    const h = await checkTier2Health(tier2ServerUrl);
    serverOkRef.current = h.ok && h.kind === 'lan';
    setServerHealth(h);
    if (h.ok) setServerLiveErrorVi(null);
  }, [tier2ServerUrl]);

  useEffect(() => {
    refreshServerHealth();
    if (!tier2ServerUrl) return;
    const timer = setInterval(refreshServerHealth, 8_000);
    return () => clearInterval(timer);
  }, [refreshServerHealth, tier2ServerUrl]);

  useEffect(() => {
    sharedOnDeviceAdapter.setStatusListener((msg) => setModelStatusVi(msg));
    sharedOnDeviceAdapter
      .ensureInitialized()
      .then(() => setModelReady(true))
      .catch(() => setModelReady(false));
  }, []);

  const handleRootLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    if (width > 0 && height > 0) {
      setViewSize({ width, height });
    }
  };

  const handleCameraReady = useCallback(async () => {
    setCameraReady(true);
    try {
      const sizes = await cameraRef.current?.getAvailablePictureSizesAsync();
      if (sizes && sizes.length > 0) {
        const picked = pickOptimalPictureSize(sizes);
        if (picked) setPictureSize(picked);
      }
    } catch {
      // Keep default picture size if device refuses enumeration
    }
  }, []);

  const triggerTrackHaptics = useCallback((nextTracks: TrackedObjectState[]) => {
    if (nextTracks.some((t) => t.triggerHaptic === 'error')) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
    } else if (nextTracks.some((t) => t.triggerHaptic === 'success')) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    }
  }, []);

  const switchDomain = (next: ScanDomain) => {
    setDomain(next);
    tracker.reset();
    setTracks([]);
  };

  const syncPartStateDefaults = useCallback(
    (resp: ScanResponse) => {
      const entry = resp.matchedEntryId ? entriesById.get(resp.matchedEntryId) : undefined;
      if (entry) {
        const mappings = CURATED_ENTRY_PART_STATE_TAGS.filter((t) => t.entryId === entry.id);
        setSelectedPart(
          mappings[0]?.part ?? (entry.entryType === 'natural_material' ? 'whole_material' : 'leaf'),
        );
        setSelectedState(mappings[0]?.state === 'dry' ? 'dry' : 'fresh');
      }
      setFoodChecks([false, false, false]);
    },
    [entriesById],
  );

  const runTier2ForFrozenItem = useCallback(
    async (capture: FrozenCapture, itemIdx: number, showAlertOnMissing = false) => {
      if (!tier2ServerUrl) {
        if (showAlertOnMissing) {
          Alert.alert(
            'Chưa cấu hình Tier 2 Server',
            'Vào tab Từ điển → Cài đặt để nhập IP máy chủ LAN BioCLIP+OpenCLIP hoặc Supabase Edge Proxy.',
          );
        }
        return;
      }
      const item = capture.items[itemIdx];
      if (!item || !capture.previewBase64 || capture.previewWidth <= 0 || capture.previewHeight <= 0) {
        if (showAlertOnMissing) {
          Alert.alert('Thiếu ảnh gốc', 'Hãy chụp lại hoặc chọn ảnh từ thư viện để đối chiếu Tier 2.');
        }
        return;
      }
      setTier2Loading(true);
      let tempSrcUri: string | undefined;
      let tempCropUri: string | undefined;
      try {
        // Write preview base64 to temp file to crop exact square region cleanly
        tempSrcUri = `${FileSystem.cacheDirectory ?? ''}t2_src_${Date.now()}.jpg`;
        await FileSystem.writeAsStringAsync(tempSrcUri, capture.previewBase64, {
          encoding: FileSystem.EncodingType.Base64,
        });
        const scale =
          item.cropFrameWidth && item.cropFrameWidth > 0
            ? capture.previewWidth / item.cropFrameWidth
            : 1;
        const cropRect =
          item.cropSide > 0
            ? clampCropToBounds(
                item.cropX * scale,
                item.cropY * scale,
                item.cropSide * scale,
                capture.previewWidth,
                capture.previewHeight,
              )
            : { originX: 0, originY: 0, width: capture.previewWidth, height: capture.previewHeight };

        const cropped = await ImageManipulator.manipulateAsync(
          tempSrcUri,
          [{ crop: cropRect }, { resize: { width: 512 } }],
          { compress: 0.82, format: ImageManipulator.SaveFormat.JPEG, base64: true },
        );
        tempCropUri = cropped.uri;
        if (!cropped.base64) throw new Error('Không cắt được vùng vật thể.');

        const deepResp = await verifyWithTier2Server({
          serverUrl: tier2ServerUrl,
          imageBase64: cropped.base64,
          organHint: activeOrganHint,
        });

        setFrozenCapture((prev) => {
          if (!prev) return prev;
          const nextItems = prev.items.map((it, idx) =>
            idx === itemIdx
              ? {
                  ...it,
                  response: deepResp,
                  source: 'tier2' as const,
                  tier2NoteVi: `Đã đối chiếu sâu Tier 2 (${deepResp.provider}) thành công.`,
                }
              : it,
          );
          return { ...prev, items: nextItems };
        });
        syncPartStateDefaults(deepResp);
      } catch (err) {
        const msg = `${err instanceof Tier2Error ? err.messageVi : 'Không gọi được Tier 2.'} Vẫn giữ kết quả Tier 1.`;
        setFrozenCapture((prev) => {
          if (!prev) return prev;
          const nextItems = prev.items.map((it, idx) =>
            idx === itemIdx ? { ...it, tier2NoteVi: msg } : it,
          );
          return { ...prev, items: nextItems };
        });
      } finally {
        if (tempSrcUri) FileSystem.deleteAsync(tempSrcUri, { idempotent: true }).catch(() => {});
        if (tempCropUri) FileSystem.deleteAsync(tempCropUri, { idempotent: true }).catch(() => {});
        setTier2Loading(false);
      }
    },
    [tier2ServerUrl, activeOrganHint, syncPartStateDefaults],
  );

  // Continuous frameless wide-field multi-object loop (Tier 1 batched ONNX)
  useEffect(() => {
    if (!permission?.granted || !cameraReady || !modelReady || livePaused || frozenCapture || freezing) {
      return;
    }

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
                  organHint: activeOrganHint,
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

                // Live LAN Tier-2 assist on primary detected region (non-blocking)
                const primary = multi.detections[0];
                if (
                  primary &&
                  resizedUri &&
                  !cancelled &&
                  !frozenRef.current &&
                  liveAssistRef.current &&
                  serverOkRef.current &&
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
                    const sentAt = Date.now();
                    const cx = primary.region.centroidNormX;
                    const cy = primary.region.centroidNormY;
                    verifyWithTier2Server({
                      serverUrl: serverUrlRef.current,
                      imageBase64: forServer.base64,
                      organHint: organHintRef.current,
                      timeoutMs: 6_000,
                    })
                      .then((serverResp) => {
                        if (frozenRef.current) return;
                        setServerLive({ resp: serverResp, at: Date.now(), ms: Date.now() - sentAt });
                        setServerLiveErrorVi(null);
                        const merged = tracker.mergeServerVerification(cx, cy, serverResp);
                        setTracks(merged);
                        triggerTrackHaptics(merged);
                      })
                      .catch((err) => {
                        const msg = err instanceof Tier2Error ? err.messageVi : 'Lỗi gọi máy chủ.';
                        setServerLiveErrorVi(msg);
                        if (err instanceof Tier2Error && (err.code === 'unreachable' || err.code === 'timeout')) {
                          serverOkRef.current = false;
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
  }, [
    permission?.granted,
    cameraReady,
    modelReady,
    livePaused,
    frozenCapture,
    freezing,
    activeOrganHint,
    tracker,
    triggerTrackHaptics,
  ]);

  const openFrozenCapture = useCallback(
    async (capture: FrozenCapture, autoVerify = true) => {
      frozenRef.current = true;
      setAddedBannerVi(null);
      setFrozenCapture(capture);
      const activeItem = capture.items[capture.selectedIndex];
      if (activeItem) syncPartStateDefaults(activeItem.response);
      if (autoVerify && tier2AutoVerifyOnFreeze && tier2ServerUrl && capture.previewBase64 && activeItem) {
        await runTier2ForFrozenItem(capture, capture.selectedIndex, false);
      }
    },
    [syncPartStateDefaults, tier2AutoVerifyOnFreeze, tier2ServerUrl, runTier2ForFrozenItem],
  );

  const closeFreezeSheet = () => {
    frozenRef.current = false;
    setAddedBannerVi(null);
    setFrozenCapture(null);
  };

  const handleOpenSuggestedRecipes = () => {
    closeFreezeSheet();
    setActiveTab('recipes');
  };

  const handleTapTrack = async (tapped: TrackedObjectState) => {
    if (freezing) return;
    const ordered = [tapped, ...tracks.filter((t) => t.trackId !== tapped.trackId)];
    const items: FrozenItem[] = ordered.map((t) => ({
      id: t.trackId,
      centroidNormX: t.centroidNormX,
      centroidNormY: t.centroidNormY,
      cropX: t.cropX,
      cropY: t.cropY,
      cropSide: t.cropSide,
      cropFrameWidth: 480,
      response: t.response,
      source: t.source,
      tier2NoteVi: null,
    }));

    // Capture a crisp 960px wide frame if camera is available so modal shows image + pins + Tier-2 crop
    let previewBase64: string | null = null;
    let previewWidth = 0;
    let previewHeight = 0;
    if (cameraRef.current && permission?.granted && !tapped.isFallbackFullScene) {
      frozenRef.current = true;
      try {
        for (let i = 0; i < 10 && inFlightRef.current; i += 1) {
          await new Promise((resolve) => setTimeout(resolve, 100));
        }
        const shot = await cameraRef.current.takePictureAsync({
          quality: 0.8,
          base64: false,
          skipProcessing: false,
          shutterSound: false,
        });
        if (shot?.uri) {
          const resized = await ImageManipulator.manipulateAsync(
            shot.uri,
            [{ resize: { width: 960 } }],
            { compress: 0.82, format: ImageManipulator.SaveFormat.JPEG, base64: true },
          );
          previewBase64 = resized.base64 ?? null;
          previewWidth = resized.width;
          previewHeight = resized.height;
          FileSystem.deleteAsync(shot.uri, { idempotent: true }).catch(() => {});
          FileSystem.deleteAsync(resized.uri, { idempotent: true }).catch(() => {});
        }
      } catch {
        previewBase64 = null;
      }
    }

    await openFrozenCapture({ previewBase64, previewWidth, previewHeight, items, selectedIndex: 0 }, true);
  };

  /**
   * Freeze the entire wide camera scene, detect up to 4 objects simultaneously,
   * and open the modal with the captured photo + numbered centroid pins.
   */
  const handleFreezeWideFrame = async () => {
    if (freezing) return;
    if (!permission?.granted || !cameraRef.current) {
      await handlePickGalleryPhoto();
      return;
    }
    setFreezing(true);
    frozenRef.current = true;
    let opened = false;
    try {
      for (let i = 0; i < 15 && inFlightRef.current; i += 1) {
        await new Promise((resolve) => setTimeout(resolve, 100));
      }
      const shot = await cameraRef.current.takePictureAsync({
        quality: 0.84,
        base64: false,
        skipProcessing: false,
        shutterSound: false,
      });
      if (!shot?.uri) throw new Error('Không chụp được khung hình toàn cảnh.');
      const wide = await ImageManipulator.manipulateAsync(
        shot.uri,
        [{ resize: { width: 960 } }],
        { compress: 0.82, format: ImageManipulator.SaveFormat.JPEG, base64: true },
      );
      FileSystem.deleteAsync(shot.uri, { idempotent: true }).catch(() => {});
      FileSystem.deleteAsync(wide.uri, { idempotent: true }).catch(() => {});
      if (!wide.base64) throw new Error('Không xử lý được ảnh chụp.');

      const multi = await sharedOnDeviceAdapter.identifyMultiObjects({
        imageBase64: wide.base64,
        organHint: activeOrganHint,
        maxRegions: 4,
        exifStripped: true,
      });

      const items: FrozenItem[] = multi.detections.map((d, idx) => ({
        id: `cap_${idx}`,
        centroidNormX: d.region.centroidNormX,
        centroidNormY: d.region.centroidNormY,
        cropX: d.region.cropX,
        cropY: d.region.cropY,
        cropSide: d.region.cropSide,
        response: d.response,
        source: 'tier1',
        tier2NoteVi: null,
      }));

      if (items.length === 0) {
        items.push({
          id: 'cap_empty',
          centroidNormX: 0.5,
          centroidNormY: 0.5,
          cropX: 0,
          cropY: 0,
          cropSide: Math.min(wide.width, wide.height),
          response: await sharedOnDeviceAdapter.identify({
            imageBase64: wide.base64,
            mimeType: 'image/jpeg',
            organHint: activeOrganHint,
            exifStripped: true,
          }),
          source: 'tier1',
          tier2NoteVi: null,
        });
      }

      opened = true;
      await openFrozenCapture(
        {
          previewBase64: wide.base64,
          previewWidth: multi.frameWidth,
          previewHeight: multi.frameHeight,
          items,
          selectedIndex: 0,
        },
        true,
      );
    } catch (err) {
      Alert.alert(
        'Không khóa được toàn cảnh',
        err instanceof Error ? err.message : 'Thử lại hoặc bấm nút 🖼 Ảnh để chọn ảnh có sẵn.',
      );
    } finally {
      if (!opened) frozenRef.current = false;
      setFreezing(false);
    }
  };

  const handlePickGalleryPhoto = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.9,
      exif: false,
    });
    if (result.canceled || !result.assets[0]?.uri) return;

    const uri = result.assets[0].uri;
    setFreezing(true);
    let opened = false;
    try {
      const wide = await ImageManipulator.manipulateAsync(
        uri,
        [{ resize: { width: 960 } }],
        { compress: 0.82, format: ImageManipulator.SaveFormat.JPEG, base64: true },
      );
      FileSystem.deleteAsync(wide.uri, { idempotent: true }).catch(() => {});
      if (!wide.base64) throw new Error('Không đọc được ảnh từ thư viện.');

      const multi = await sharedOnDeviceAdapter.identifyMultiObjects({
        imageBase64: wide.base64,
        organHint: activeOrganHint,
        maxRegions: 4,
        exifStripped: true,
      });

      const items: FrozenItem[] = multi.detections.map((d, idx) => ({
        id: `gal_${idx}`,
        centroidNormX: d.region.centroidNormX,
        centroidNormY: d.region.centroidNormY,
        cropX: d.region.cropX,
        cropY: d.region.cropY,
        cropSide: d.region.cropSide,
        response: d.response,
        source: 'tier1',
        tier2NoteVi: null,
      }));

      opened = true;
      await openFrozenCapture(
        {
          previewBase64: wide.base64,
          previewWidth: multi.frameWidth,
          previewHeight: multi.frameHeight,
          items:
            items.length > 0
              ? items
              : [
                  {
                    id: 'gal_0',
                    centroidNormX: 0.5,
                    centroidNormY: 0.5,
                    cropX: 0,
                    cropY: 0,
                    cropSide: Math.min(wide.width, wide.height),
                    response: await sharedOnDeviceAdapter.identify({
                      imageBase64: wide.base64,
                      mimeType: 'image/jpeg',
                      organHint: activeOrganHint,
                      exifStripped: true,
                    }),
                    source: 'tier1',
                    tier2NoteVi: null,
                  },
                ],
          selectedIndex: 0,
        },
        true,
      );
    } catch (err) {
      Alert.alert(
        'Lỗi nhận diện ảnh',
        err instanceof Error ? err.message : 'Không xử lý được ảnh đã chọn.',
      );
    } finally {
      if (!opened) frozenRef.current = false;
      setFreezing(false);
    }
  };

  const handleSelectFrozenTab = (idx: number) => {
    setAddedBannerVi(null);
    setFrozenCapture((prev) => {
      if (!prev || idx < 0 || idx >= prev.items.length) return prev;
      const item = prev.items[idx]!;
      syncPartStateDefaults(item.response);
      return { ...prev, selectedIndex: idx };
    });
  };

  const activeFrozenItem = frozenCapture ? frozenCapture.items[frozenCapture.selectedIndex] : undefined;
  const frozenResponse = activeFrozenItem?.response ?? null;
  const frozenEntry = frozenResponse?.matchedEntryId
    ? entriesById.get(frozenResponse.matchedEntryId)
    : undefined;
  const frozenGear = frozenResponse?.matchedGearId
    ? STATIC_CATALOG_REFS.gearItems.find((g) => g.id === frozenResponse.matchedGearId)
    : undefined;

  const handleConfirmAddFromFreeze = () => {
    if (!frozenResponse) return;
    if (frozenResponse.matchedGearId) {
      if (!heldGearIds.includes(frozenResponse.matchedGearId)) {
        toggleGear(frozenResponse.matchedGearId);
      }
      const gearName =
        STATIC_CATALOG_REFS.gearItems.find((g) => g.id === frozenResponse.matchedGearId)?.nameVi ??
        frozenResponse.matchedGearId;
      Alert.alert('Đã đánh dấu đồ dùng', `Đã cập nhật "${gearName}" trong túi đồ!`);
      return;
    }

    const entry = frozenResponse.matchedEntryId
      ? entriesById.get(frozenResponse.matchedEntryId)
      : undefined;
    if (!entry) return;
    if (entry.safetyLabel === 'toxic' || entry.isProtected || entry.entryType === 'fungi') {
      Alert.alert('Chặn an toàn', 'Không được phép thêm nấm hoang dã, loài độc hoặc loài bảo tồn.');
      return;
    }
    if (frozenResponse.requiresFoodChecklist && !foodChecks.every(Boolean)) {
      Alert.alert(
        'Chưa hoàn tất checklist an toàn',
        'Vui lòng xác nhận đủ 3 bước kiểm tra an toàn trước khi thêm mẫu thực phẩm/gia vị.',
      );
      return;
    }

    addFoundMaterial({
      entryId: entry.id,
      part: selectedPart,
      state: selectedState,
      source: 'scanner',
      confidence: frozenResponse.confidence,
      confirmedChecklist: frozenResponse.requiresFoodChecklist ? foodChecks.every(Boolean) : false,
    });
    setAddedBannerVi(
      `Đã lưu "${entry.commonNameVi}" (${PART_LABELS_VI[selectedPart]} • ${STATE_LABELS_VI[selectedState]}) vào túi đồ.`,
    );
  };

  // Format Tier-2 server live status line
  const serverFresh = serverLive && Date.now() - serverLive.at < 10_000 ? serverLive : null;
  const serverResp = serverFresh?.resp ?? null;
  const serverEntry = serverResp?.matchedEntryId ? entriesById.get(serverResp.matchedEntryId) : undefined;
  const serverGear = serverResp?.matchedGearId
    ? STATIC_CATALOG_REFS.gearItems.find((g) => g.id === serverResp.matchedGearId)
    : undefined;
  let serverLineVi: string | null = null;
  let serverLineColor = '#A7F3D0';
  if (tier2ServerUrl) {
    if (!serverHealth) {
      serverLineVi = '🖥️ Máy chủ: đang kiểm tra…';
      serverLineColor = '#FDE68A';
    } else if (!serverHealth.ok) {
      serverLineVi = `🖥️ Không thấy máy chủ — ${serverHealth.messageVi} (chạm để thử lại)`;
      serverLineColor = '#FCA5A5';
    } else if (serverHealth.kind === 'edge') {
      serverLineVi = '☁️ Edge Function: dùng khi bấm Khóa toàn cảnh';
    } else if (!tier2LiveAssist) {
      serverLineVi = `🖥️ Máy chủ đã kết nối (${serverHealth.latencyMs ?? '?'}ms) — dùng khi Khóa`;
    } else if (serverLiveErrorVi) {
      serverLineVi = `🖥️ Máy chủ: ${serverLiveErrorVi}`;
      serverLineColor = '#FCA5A5';
    } else if (serverResp) {
      const label =
        serverResp.resolution === 'blocked_fungi'
          ? 'NẤM HOANG DÃ (CHẶN)'
          : serverGear?.nameVi ?? serverEntry?.commonNameVi ?? 'chưa nhận ra (ngoài từ điển)';
      const conf = serverResp.resolution === 'unidentified' ? '' : ` ${Math.round(serverResp.confidence * 100)}%`;
      serverLineVi = `🖥️ Máy chủ: ${label}${conf} • ${serverFresh?.ms ?? '?'}ms`;
      serverLineColor = serverResp.resolution === 'blocked_fungi' ? '#FCA5A5' : '#A7F3D0';
    } else {
      serverLineVi = `🖥️ Máy chủ đã kết nối (${serverHealth.latencyMs ?? '?'}ms) — đang gửi khung rộng…`;
    }
  }

  const hasHazard = tracks.some((t) => t.status === 'hazard_alert');
  const sweepTranslateX = sweepAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, Math.max(120, viewSize.width - 110)],
  });

  return (
    <View style={[styles.root, { backgroundColor: '#000' }]} onLayout={handleRootLayout}>
      {/* Live Camera Viewfinder (Frameless full-screen) */}
      {permission?.granted ? (
        <CameraView
          ref={cameraRef}
          style={StyleSheet.absoluteFill}
          facing="back"
          zoom={zoom}
          pictureSize={pictureSize}
          enableTorch={torchOn}
          animateShutter={false}
          mute={true}
          onCameraReady={handleCameraReady}
        />
      ) : (
        <View style={[styles.permBox, { backgroundColor: palette.bg }]}>
          <Text style={[styles.permTitle, { color: palette.text }]}>
            Quét rộng đa vật thể Real-Time
          </Text>
          <Text style={[styles.permDesc, { color: palette.textMuted }]}>
            Không cần căn khung — đưa camera lia rộng, vòng tròn tải sẽ xuất hiện tại trọng tâm từng vật thể (BioCLIP ONNX offline, luôn tự xoá EXIF GPS).
          </Text>
          <Pressable
            onPress={requestPermission}
            style={[styles.permBtn, { backgroundColor: palette.accent }]}
          >
            <Text style={{ color: palette.accentText, fontSize: 16, fontWeight: '800' }}>
              Cấp quyền Camera
            </Text>
          </Pressable>
          <Pressable
            onPress={handlePickGalleryPhoto}
            style={[styles.permBtn, { backgroundColor: palette.surface, borderColor: palette.border, borderWidth: 1.5 }]}
          >
            <Text style={{ color: palette.text, fontSize: 15, fontWeight: '700' }}>
              Chọn ảnh từ thư viện để thử ngay
            </Text>
          </Pressable>
        </View>
      )}

      {/* Multi-object Centroid Circular Loading Rings (Frameless overlay) */}
      {permission?.granted && viewSize.width > 0 && viewSize.height > 0 && !frozenCapture ? (
        <View pointerEvents="box-none" style={StyleSheet.absoluteFill}>
          {tracks.map((track) => {
            const entry = track.response.matchedEntryId
              ? entriesById.get(track.response.matchedEntryId)
              : undefined;
            const gear = track.response.matchedGearId
              ? STATIC_CATALOG_REFS.gearItems.find((g) => g.id === track.response.matchedGearId)
              : undefined;
            return (
              <CentroidLoadMarker
                key={track.trackId}
                track={track}
                viewWidth={viewSize.width}
                viewHeight={viewSize.height}
                entry={entry}
                gear={gear}
                onPress={handleTapTrack}
              />
            );
          })}
        </View>
      ) : null}

      {/* Top Scrim: Status, Zoom, Torch, Domain Mode & Sweep Loading Bar */}
      <View style={styles.topOverlay}>
        <View style={styles.statusRow}>
          <View style={styles.statusPill}>
            <View
              style={[
                styles.dot,
                { backgroundColor: hasHazard ? '#EF4444' : modelReady ? '#34D399' : '#FBBF24' },
              ]}
            />
            <Text style={styles.statusText} numberOfLines={1}>
              {modelReady
                ? `${serverHealth?.ok && serverHealth.kind === 'lan' && tier2LiveAssist ? 'Quét rộng + LAN' : 'Quét rộng'} • ${tracks.length} vật thể${lastLatencyMs ? ` • ${lastLatencyMs}ms` : ''}`
                : modelStatusVi}
            </Text>
          </View>

          <View style={styles.topControls}>
            <View style={styles.zoomStrip}>
              {ZOOM_PRESETS.map((z) => {
                const active = Math.abs(zoom - z.value) < 0.001;
                return (
                  <Pressable
                    key={z.label}
                    onPress={() => setZoom(z.value)}
                    style={[
                      styles.zoomPill,
                      { backgroundColor: active ? '#34D399' : 'transparent' },
                    ]}
                  >
                    <Text style={{ color: active ? '#03110A' : '#FFFFFF', fontSize: 12, fontWeight: '900' }}>
                      {z.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
            <Pressable
              onPress={() => setTorchOn((v) => !v)}
              style={[styles.smallRoundBtn, { backgroundColor: torchOn ? '#FBBF24' : 'rgba(0,0,0,0.65)' }]}
            >
              <Text style={{ color: torchOn ? '#000' : '#FFF', fontWeight: '800' }}>
                {torchOn ? '⚡' : '🔦'}
              </Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.domainRow}>
          {DOMAIN_MODES.map((m) => {
            const active = domain === m.key;
            return (
              <Pressable
                key={m.key}
                onPress={() => switchDomain(m.key)}
                style={[
                  styles.domainPill,
                  {
                    backgroundColor: active ? '#34D399' : 'rgba(0,0,0,0.65)',
                    borderColor: active ? '#34D399' : 'rgba(255,255,255,0.35)',
                  },
                ]}
              >
                <Text
                  style={{
                    color: active ? '#03110A' : '#FFFFFF',
                    fontWeight: '800',
                    fontSize: 14,
                  }}
                >
                  {m.labelVi}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* Continuous horizontal sweep loading bar */}
        {permission?.granted ? (
          <View style={styles.sweepTrack}>
            {isActivelyScanning ? (
              <Animated.View
                style={[
                  styles.sweepThumb,
                  {
                    backgroundColor: hasHazard ? '#EF4444' : '#34D399',
                    transform: [{ translateX: sweepTranslateX }],
                  },
                ]}
              />
            ) : null}
          </View>
        ) : null}
      </View>

      {/* Bottom Compact Tray: Server line + Detected item chips + Action buttons */}
      <View style={styles.bottomOverlay}>
        <View
          style={[
            styles.hudCard,
            {
              borderColor: hasHazard ? '#EF4444' : 'rgba(255,255,255,0.28)',
              backgroundColor: hasHazard ? 'rgba(69,10,10,0.94)' : 'rgba(5,10,7,0.86)',
            },
          ]}
        >
          {serverLineVi ? (
            <Pressable onPress={refreshServerHealth} hitSlop={8} style={{ marginBottom: 4 }}>
              <Text style={{ color: serverLineColor, fontSize: 12, fontWeight: '700' }} numberOfLines={2}>
                {serverLineVi}
              </Text>
            </Pressable>
          ) : null}

          {tracks.length === 0 ? (
            <Text style={styles.hudSub}>
              {modelReady
                ? 'Chế độ quét rộng không khung: đưa camera bao quát nhiều vật thể, vòng tròn tải sẽ xuất hiện tại trọng tâm từng món (bấm 📸 Khóa toàn cảnh để chụp & xem hết).'
                : modelStatusVi}
            </Text>
          ) : (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
              {tracks.map((t, idx) => {
                const entry = t.response.matchedEntryId ? entriesById.get(t.response.matchedEntryId) : undefined;
                const gear = t.response.matchedGearId
                  ? STATIC_CATALOG_REFS.gearItems.find((g) => g.id === t.response.matchedGearId)
                  : undefined;
                const label =
                  t.response.resolution === 'blocked_fungi'
                    ? 'NẤM CẤM'
                    : gear?.nameVi ?? entry?.commonNameVi ?? (t.status === 'locked_unidentified' ? 'Ngoài từ điển' : 'Đang tải…');
                const borderColor =
                  t.status === 'hazard_alert'
                    ? '#EF4444'
                    : t.status === 'locked_match'
                      ? '#34D399'
                      : t.status === 'loading'
                        ? '#FBBF24'
                        : '#94A3B8';
                return (
                  <Pressable
                    key={t.trackId}
                    onPress={() => handleTapTrack(t)}
                    style={[styles.detectedChip, { borderColor }]}
                  >
                    <Text style={styles.detectedChipText}>
                      {NUMBER_BADGES[idx] ?? '•'} {label}
                      {t.isLoaded && t.status !== 'locked_unidentified'
                        ? ` ${Math.round(t.smoothedConfidence * 100)}%`
                        : ` ${Math.round(t.progress * 100)}%`}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          )}
        </View>

        {/* Action Buttons */}
        <View style={styles.actionRow}>
          <Pressable
            onPress={() => setLivePaused((v) => !v)}
            style={[styles.secondaryBtn, { backgroundColor: 'rgba(15,26,20,0.9)', borderColor: 'rgba(255,255,255,0.3)' }]}
          >
            <Text style={styles.btnText}>{livePaused ? '▶ Tiếp' : '⏸ Tạm dừng'}</Text>
          </Pressable>
          <Pressable
            onPress={handleFreezeWideFrame}
            disabled={freezing}
            style={[
              styles.freezeBtn,
              { backgroundColor: hasHazard ? '#EF4444' : '#34D399' },
            ]}
          >
            <Text style={{ color: hasHazard ? '#FFF' : '#03110A', fontWeight: '900', fontSize: 15 }}>
              {freezing ? 'Đang quét toàn cảnh…' : '📸 Khóa toàn cảnh'}
            </Text>
          </Pressable>
          <Pressable
            onPress={handlePickGalleryPhoto}
            style={[styles.secondaryBtn, { backgroundColor: 'rgba(15,26,20,0.9)', borderColor: 'rgba(255,255,255,0.3)' }]}
          >
            <Text style={styles.btnText}>🖼 Ảnh</Text>
          </Pressable>
        </View>

        {/* Indoor Demo Sample Strip */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6, marginTop: 6 }}>
          {DEMO_SAMPLE_SCENARIOS.map((demo) => (
            <Pressable
              key={demo.id}
              onPress={() => {
                const resp = demo.buildResponse();
                openFrozenCapture(
                  {
                    previewBase64: null,
                    previewWidth: 0,
                    previewHeight: 0,
                    items: [
                      {
                        id: demo.id,
                        centroidNormX: 0.5,
                        centroidNormY: 0.5,
                        cropX: 0,
                        cropY: 0,
                        cropSide: 0,
                        response: resp,
                        source: 'tier1',
                        tier2NoteVi: null,
                      },
                    ],
                    selectedIndex: 0,
                  },
                  false,
                );
              }}
              style={styles.demoChip}
            >
              <Text style={styles.demoChipText}>Thử: {demo.labelVi}</Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      {/* Multi-Object Freeze & Safety Confirmation Modal */}
      <Modal
        visible={frozenCapture !== null}
        animationType="slide"
        onRequestClose={closeFreezeSheet}
      >
        {frozenCapture && frozenResponse ? (
          <View style={[styles.modalRoot, { backgroundColor: palette.bg }]}>
            <ScrollView contentContainerStyle={styles.modalContent}>
              {/* Captured wide photo with numbered centroid pins */}
              {frozenCapture.previewBase64 &&
              frozenCapture.previewWidth > 0 &&
              frozenCapture.previewHeight > 0 ? (
                <View
                  style={[
                    styles.previewBox,
                    {
                      aspectRatio: frozenCapture.previewWidth / frozenCapture.previewHeight,
                      borderColor: palette.border,
                    },
                  ]}
                >
                  <Image
                    source={{ uri: `data:image/jpeg;base64,${frozenCapture.previewBase64}` }}
                    style={StyleSheet.absoluteFill}
                    resizeMode="cover"
                  />
                  {frozenCapture.items.map((it, idx) => {
                    const selected = idx === frozenCapture.selectedIndex;
                    const entry = it.response.matchedEntryId
                      ? entriesById.get(it.response.matchedEntryId)
                      : undefined;
                    const isHazardItem =
                      it.response.resolution === 'blocked_fungi' || entry?.safetyLabel === 'toxic';
                    return (
                      <Pressable
                        key={it.id}
                        onPress={() => handleSelectFrozenTab(idx)}
                        style={[
                          styles.pinBadge,
                          {
                            left: `${Math.max(5, Math.min(91, it.centroidNormX * 100))}%`,
                            top: `${Math.max(6, Math.min(88, it.centroidNormY * 100))}%`,
                            backgroundColor: isHazardItem
                              ? '#EF4444'
                              : selected
                                ? '#34D399'
                                : 'rgba(5,10,7,0.88)',
                            borderColor: selected ? '#FFFFFF' : '#34D399',
                          },
                        ]}
                      >
                        <Text
                          style={{
                            color: selected && !isHazardItem ? '#03110A' : '#FFFFFF',
                            fontWeight: '900',
                            fontSize: 13,
                          }}
                        >
                          {idx + 1}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              ) : null}

              {/* Horizontal multi-object switcher tabs */}
              {frozenCapture.items.length > 1 ? (
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
                  {frozenCapture.items.map((it, idx) => {
                    const selected = idx === frozenCapture.selectedIndex;
                    const entry = it.response.matchedEntryId
                      ? entriesById.get(it.response.matchedEntryId)
                      : undefined;
                    const gear = it.response.matchedGearId
                      ? STATIC_CATALOG_REFS.gearItems.find((g) => g.id === it.response.matchedGearId)
                      : undefined;
                    const lbl =
                      it.response.resolution === 'blocked_fungi'
                        ? 'NẤM CẤM'
                        : gear?.nameVi ?? entry?.commonNameVi ?? 'Ngoài từ điển';
                    return (
                      <Pressable
                        key={it.id}
                        onPress={() => handleSelectFrozenTab(idx)}
                        style={[
                          styles.tabChip,
                          {
                            backgroundColor: selected ? palette.accent : palette.surfaceAlt,
                            borderColor: selected ? palette.accent : palette.border,
                          },
                        ]}
                      >
                        <Text
                          style={{
                            color: selected ? palette.accentText : palette.text,
                            fontWeight: '800',
                            fontSize: 13,
                          }}
                        >
                          {NUMBER_BADGES[idx] ?? `${idx + 1}.`} {lbl}{' '}
                          {it.response.resolution === 'unidentified'
                            ? ''
                            : `• ${Math.round(it.response.confidence * 100)}%`}
                        </Text>
                      </Pressable>
                    );
                  })}
                </ScrollView>
              ) : null}

              <Text style={{ color: palette.textMuted, fontSize: 13, fontWeight: '700' }}>
                KẾT QUẢ KHÓA MẪU • {activeFrozenItem?.source === 'tier2' ? 'Tier 2 LAN' : 'Tier 1 ONNX'} • Độ tin cậy:{' '}
                {Math.round(frozenResponse.confidence * 100)}%
              </Text>
              <Text style={[styles.modalTitle, { color: palette.text }]}>
                {frozenResponse.resolution === 'blocked_fungi'
                  ? '⛔ NẤM HOANG DÃ — CHẶN CỨNG'
                  : frozenGear
                    ? `🎒 ${frozenGear.nameVi}`
                    : frozenEntry?.commonNameVi ?? 'Không xác định rõ'}
              </Text>

              {frozenEntry ? (
                <SafetyBadge
                  safetyLabel={frozenEntry.safetyLabel}
                  isProtected={frozenEntry.isProtected}
                  palette={palette}
                />
              ) : null}

              {/* Tier 2 Deep Verify button */}
              <View style={[styles.infoBox, { backgroundColor: palette.craftBg, borderColor: palette.craftBorder }]}>
                <Text style={{ color: palette.craftText, fontWeight: '700', fontSize: 14 }}>
                  Tầng 2 (Hybrid): Đối chiếu sâu vùng vật thể này bằng máy chủ LAN
                </Text>
                {activeFrozenItem?.tier2NoteVi ? (
                  <Text style={{ color: palette.craftText, fontSize: 13, marginTop: 4 }}>
                    {activeFrozenItem.tier2NoteVi}
                  </Text>
                ) : null}
                <Pressable
                  onPress={() => runTier2ForFrozenItem(frozenCapture, frozenCapture.selectedIndex, true)}
                  disabled={tier2Loading}
                  style={[styles.tier2Btn, { backgroundColor: palette.surface, borderColor: palette.craftBorder }]}
                >
                  {tier2Loading ? (
                    <ActivityIndicator color={palette.text} />
                  ) : (
                    <Text style={{ color: palette.text, fontWeight: '800', fontSize: 14 }}>
                      ☁ Đối chiếu sâu Tier 2 ngay
                    </Text>
                  )}
                </Pressable>
              </View>

              {/* Warnings */}
              {frozenResponse.warningsVi.length > 0 ? (
                <View style={[styles.infoBox, { backgroundColor: palette.dangerBg, borderColor: palette.dangerBorder }]}>
                  <Text style={{ color: palette.dangerText, fontWeight: '800', fontSize: 15 }}>
                    ⚠ Cảnh báo an toàn ({EMERGENCY_NUMBER})
                  </Text>
                  {frozenResponse.warningsVi.map((w, i) => (
                    <Text key={i} style={{ color: palette.dangerText, fontSize: 14, marginTop: 4 }}>
                      • {w}
                    </Text>
                  ))}
                </View>
              ) : null}

              {/* Add to Loadout (strictly blocked for fungi, toxic, protected) */}
              {frozenResponse.resolution === 'matched' &&
              frozenResponse.resolution !== ('blocked_fungi' as string) &&
              !frozenEntry?.isProtected &&
              frozenEntry?.safetyLabel !== 'toxic' &&
              frozenEntry?.entryType !== 'fungi' ? (
                <View style={[styles.infoBox, { backgroundColor: palette.surface, borderColor: palette.border }]}>
                  {frozenGear ? (
                    <Text style={{ color: palette.text, fontSize: 15 }}>
                      Phát hiện dụng cụ: {frozenGear.nameVi}. Bấm bên dưới để đánh dấu đã có trong túi đồ.
                    </Text>
                  ) : (
                    <>
                      <Text style={{ color: palette.text, fontWeight: '800', fontSize: 15 }}>
                        Xác nhận thủ công bộ phận & trạng thái trước khi thêm
                      </Text>
                      <View style={styles.chipRow}>
                        {(
                          [
                            'leaf',
                            'stem',
                            'bark',
                            'wood_culm',
                            'resin_sap',
                            'fiber_husk',
                            'rhizome_root',
                            'fruit_seed',
                            'flower',
                            'whole_material',
                          ] as PartType[]
                        ).map((part) => (
                          <Pressable
                            key={part}
                            onPress={() => setSelectedPart(part)}
                            style={[
                              styles.smallChip,
                              {
                                backgroundColor: selectedPart === part ? palette.accent : palette.surfaceAlt,
                                borderColor: selectedPart === part ? palette.accent : palette.border,
                              },
                            ]}
                          >
                            <Text style={{ color: selectedPart === part ? palette.accentText : palette.text, fontSize: 12, fontWeight: '700' }}>
                              {PART_LABELS_VI[part]}
                            </Text>
                          </Pressable>
                        ))}
                      </View>
                      <View style={styles.chipRow}>
                        {(['fresh', 'dry', 'raw'] as MaterialState[]).map((st) => (
                          <Pressable
                            key={st}
                            onPress={() => setSelectedState(st)}
                            style={[
                              styles.smallChip,
                              {
                                backgroundColor: selectedState === st ? palette.accent : palette.surfaceAlt,
                                borderColor: selectedState === st ? palette.accent : palette.border,
                              },
                            ]}
                          >
                            <Text style={{ color: selectedState === st ? palette.accentText : palette.text, fontSize: 12, fontWeight: '700' }}>
                              {STATE_LABELS_VI[st]}
                            </Text>
                          </Pressable>
                        ))}
                      </View>

                      {frozenResponse.requiresFoodChecklist ? (
                        <View style={{ marginTop: 10, gap: 6 }}>
                          <Text style={{ color: palette.cautionText, fontWeight: '800', fontSize: 14 }}>
                            Checklist 3 bước (bắt buộc cho nhóm Gia vị / Trái cây Whitelist):
                          </Text>
                          {[
                            'Đã đối chiếu hình dáng lá/thân/quả/mùi khớp mô tả thực vật.',
                            'Đã kiểm tra không trùng đặc điểm loài độc dễ nhầm ở trên.',
                            'Cam kết rửa sạch / xử lý phù hợp và không dùng nấm hoang dã.',
                          ].map((label, idx) => (
                            <Pressable
                              key={idx}
                              onPress={() =>
                                setFoodChecks((prev) => {
                                  const next = [...prev];
                                  next[idx] = !next[idx];
                                  return next;
                                })
                              }
                              style={[
                                styles.checkRow,
                                {
                                  borderColor: palette.cautionBorder,
                                  backgroundColor: foodChecks[idx] ? palette.safeBg : 'transparent',
                                },
                              ]}
                            >
                              <Text style={{ fontSize: 18, color: palette.text }}>
                                {foodChecks[idx] ? '☑' : '☐'}
                              </Text>
                              <Text style={{ flex: 1, fontSize: 14, color: palette.text }}>
                                {label}
                              </Text>
                            </Pressable>
                          ))}
                        </View>
                      ) : null}
                    </>
                  )}

                  <Pressable
                    onPress={handleConfirmAddFromFreeze}
                    style={[styles.primaryModalBtn, { backgroundColor: palette.accent, marginTop: 12 }]}
                  >
                    <Text style={{ color: palette.accentText, fontSize: 16, fontWeight: '800' }}>
                      {frozenGear ? '✓ Đánh dấu có trong túi đồ' : '+ Xác nhận & Thêm vào túi'}
                    </Text>
                  </Pressable>
                </View>
              ) : null}

              <Text style={{ color: palette.textMuted, fontSize: 12, marginTop: 6 }}>
                {frozenResponse.disclaimerVi}
              </Text>
              <Text style={{ color: palette.textMuted, fontSize: 12, marginTop: 4 }}>
                Tags liên kết: {frozenEntry
                  ? CURATED_ENTRY_PART_STATE_TAGS.filter((t) => t.entryId === frozenEntry.id)
                      .map((t) => tagLabelsById.get(t.tagId) ?? t.tagId)
                      .join(', ') || 'Không có'
                  : '—'}
              </Text>
            </ScrollView>

            {addedBannerVi ? (
              <View
                style={[
                  styles.confirmBanner,
                  { backgroundColor: palette.safeBg, borderColor: palette.safeBorder },
                ]}
              >
                <Text style={{ color: palette.safeText, fontSize: 14, fontWeight: '800' }}>
                  ✓ {addedBannerVi}
                </Text>
                <Pressable
                  onPress={handleOpenSuggestedRecipes}
                  style={[styles.primaryModalBtn, { backgroundColor: palette.accent }]}
                >
                  <Text style={{ color: palette.accentText, fontSize: 15, fontWeight: '900' }}>
                    🛠 Xem ngay công thức gợi ý →
                  </Text>
                </Pressable>
              </View>
            ) : null}

            <View style={[styles.modalFooter, { backgroundColor: palette.surface, borderColor: palette.border }]}>
              <Pressable
                onPress={closeFreezeSheet}
                style={[styles.primaryModalBtn, { backgroundColor: palette.surfaceAlt, borderColor: palette.border, borderWidth: 1.5 }]}
              >
                <Text style={{ color: palette.text, fontSize: 16, fontWeight: '800' }}>
                  Quay lại Quét rộng
                </Text>
              </Pressable>
            </View>
          </View>
        ) : null}
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  permBox: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
    gap: 12,
  },
  permTitle: { fontSize: 24, fontWeight: '800', textAlign: 'center' },
  permDesc: { fontSize: 15, lineHeight: 22, textAlign: 'center' },
  permBtn: {
    minHeight: TOUCH_TARGET_MIN + 4,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  topOverlay: {
    position: 'absolute',
    top: 8,
    left: 12,
    right: 12,
    gap: 8,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    backgroundColor: 'rgba(0,0,0,0.68)',
    paddingVertical: 7,
    paddingHorizontal: 11,
    borderRadius: 999,
    flexShrink: 1,
  },
  topControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  zoomStrip: {
    flexDirection: 'row',
    backgroundColor: 'rgba(0,0,0,0.68)',
    borderRadius: 999,
    padding: 3,
    gap: 2,
  },
  zoomPill: {
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 999,
  },
  dot: { width: 9, height: 9, borderRadius: 5 },
  statusText: { color: '#FFFFFF', fontSize: 12, fontWeight: '800' },
  smallRoundBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  domainRow: { flexDirection: 'row', gap: 6 },
  domainPill: {
    flex: 1,
    minHeight: 40,
    borderRadius: 999,
    borderWidth: 1.5,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sweepTrack: {
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.22)',
    overflow: 'hidden',
  },
  sweepThumb: {
    width: 96,
    height: 4,
    borderRadius: 2,
  },
  bottomOverlay: {
    position: 'absolute',
    bottom: 10,
    left: 12,
    right: 12,
  },
  hudCard: {
    borderRadius: 16,
    borderWidth: 2,
    padding: 11,
    marginBottom: 8,
  },
  hudSub: { color: '#E2EBE4', fontSize: 13, lineHeight: 18 },
  detectedChip: {
    backgroundColor: 'rgba(15,26,20,0.92)',
    borderWidth: 1.5,
    borderRadius: 999,
    paddingHorizontal: 11,
    paddingVertical: 6,
  },
  detectedChipText: { color: '#F3F7F4', fontSize: 13, fontWeight: '800' },
  actionRow: { flexDirection: 'row', gap: 8 },
  secondaryBtn: {
    minHeight: TOUCH_TARGET_MIN,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1.5,
    justifyContent: 'center',
    alignItems: 'center',
  },
  freezeBtn: {
    flex: 1,
    minHeight: TOUCH_TARGET_MIN,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  btnText: { color: '#FFFFFF', fontSize: 14, fontWeight: '700' },
  demoChip: {
    backgroundColor: 'rgba(15,26,20,0.88)',
    borderColor: 'rgba(255,255,255,0.28)',
    borderWidth: 1,
    borderRadius: 999,
    paddingVertical: 6,
    paddingHorizontal: 10,
  },
  demoChipText: { color: '#F3F7F4', fontSize: 12, fontWeight: '700' },
  modalRoot: { flex: 1 },
  modalContent: { padding: 18, gap: 10, paddingBottom: 28 },
  previewBox: {
    width: '100%',
    maxHeight: 280,
    borderRadius: 14,
    overflow: 'hidden',
    borderWidth: 1.5,
    backgroundColor: '#000',
  },
  pinBadge: {
    position: 'absolute',
    width: 28,
    height: 28,
    marginLeft: -14,
    marginTop: -14,
    borderRadius: 14,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 5,
  },
  tabChip: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 999,
    borderWidth: 1.5,
  },
  modalTitle: { fontSize: 22, fontWeight: '900' },
  infoBox: { padding: 14, borderRadius: 12, borderWidth: 1.5, gap: 6 },
  tier2Btn: {
    minHeight: TOUCH_TARGET_MIN,
    borderRadius: 10,
    borderWidth: 1.5,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 4,
  },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 4 },
  smallChip: { paddingVertical: 6, paddingHorizontal: 10, borderRadius: 8, borderWidth: 1 },
  checkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    minHeight: TOUCH_TARGET_MIN - 4,
    padding: 8,
    borderRadius: 8,
    borderWidth: 1,
  },
  primaryModalBtn: {
    minHeight: TOUCH_TARGET_MIN + 2,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  confirmBanner: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderTopWidth: 1.5,
    gap: 8,
  },
  modalFooter: { padding: 14, borderTopWidth: 1 },
});
