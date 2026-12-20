import { CameraView, useCameraPermissions } from 'expo-camera';
import * as Haptics from 'expo-haptics';
import * as ImageManipulator from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';
import * as FileSystem from 'expo-file-system/legacy';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {
  CURATED_ENTRY_PART_STATE_TAGS,
  EMERGENCY_NUMBER,
  RealtimeHudSmoother,
  type MaterialState,
  type PartType,
  type RealtimeHudState,
  type ScanOrganHint,
  type ScanResponse,
} from '@app-sinhton/core';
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
import { SafetyBadge } from '../components/SafetyBadge';

type ScanDomain = 'biological' | 'whole_material' | 'gear_tool';

const DOMAIN_MODES: Array<{ key: ScanDomain; labelVi: string; hint?: ScanOrganHint }> = [
  { key: 'biological', labelVi: 'Thực vật', hint: undefined },
  { key: 'whole_material', labelVi: 'Nguyên liệu', hint: 'whole_material' },
  { key: 'gear_tool', labelVi: 'Đồ dùng', hint: 'gear_tool' },
];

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
  } = useAppStore();
  const palette = getPalette(themeMode);

  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef<CameraView | null>(null);
  const inFlightRef = useRef(false);
  const frozenRef = useRef(false);

  const [domain, setDomain] = useState<ScanDomain>('biological');
  const [torchOn, setTorchOn] = useState(false);
  const [livePaused, setLivePaused] = useState(false);
  const [modelStatusVi, setModelStatusVi] = useState('Đang khởi tạo BioCLIP ONNX...');
  const [modelReady, setModelReady] = useState(false);
  const [lastLatencyMs, setLastLatencyMs] = useState<number | null>(null);

  const smoother = useMemo(
    () => new RealtimeHudSmoother({ windowSize: 3, consensusMinCount: 2, entriesById }),
    [entriesById],
  );

  const [hudState, setHudState] = useState<RealtimeHudState>({
    hudStatus: 'scanning',
    activeResponse: null,
    smoothedConfidence: 0,
    agreementCount: 0,
    windowCount: 0,
    isLockedOn: false,
    triggerHaptic: null,
  });

  // Freeze modal state
  const [frozenResponse, setFrozenResponse] = useState<ScanResponse | null>(null);
  const [frozenHiResBase64, setFrozenHiResBase64] = useState<string | null>(null);
  const [tier2Loading, setTier2Loading] = useState(false);
  const [freezing, setFreezing] = useState(false);
  const [tier2NoteVi, setTier2NoteVi] = useState<string | null>(null);
  const [selectedPart, setSelectedPart] = useState<PartType>('leaf');
  const [selectedState, setSelectedState] = useState<MaterialState>('fresh');
  const [foodChecks, setFoodChecks] = useState<boolean[]>([false, false, false]);

  const activeOrganHint = DOMAIN_MODES.find((d) => d.key === domain)?.hint;

  // ---------------------------------------------------------------------------
  // Tier-2 LAN server: connection status + live assist (v0.1.3)
  // ---------------------------------------------------------------------------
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

  const switchDomain = (next: ScanDomain) => {
    setDomain(next);
    smoother.reset();
    setHudState({
      hudStatus: 'scanning',
      activeResponse: null,
      smoothedConfidence: 0,
      agreementCount: 0,
      windowCount: 0,
      isLockedOn: false,
      triggerHaptic: null,
    });
  };

  const applyResponseToHud = useCallback(
    (resp: ScanResponse) => {
      const next = smoother.pushFrame(resp);
      setHudState(next);
      if (next.triggerHaptic === 'error') {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
      } else if (next.triggerHaptic === 'success') {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      }
    },
    [smoother],
  );

  // Continuous non-blocking live camera frame loop (Tier 1 on-device ONNX)
  useEffect(() => {
    if (!permission?.granted || !modelReady || livePaused || frozenResponse || freezing) {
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
              quality: 0.35,
              base64: false,
              skipProcessing: true,
              shutterSound: false,
            });
            rawUri = shot?.uri;
            if (rawUri && !cancelled && !frozenRef.current) {
              // Native resize to 224x224 JPEG (automatically strips EXIF metadata)
              const manipulated = await ImageManipulator.manipulateAsync(
                rawUri,
                [{ resize: { width: 224, height: 224 } }],
                { compress: 0.72, format: ImageManipulator.SaveFormat.JPEG, base64: true },
              );
              resizedUri = manipulated.uri;
              if (manipulated.base64 && !cancelled && !frozenRef.current) {
                const resp = await sharedOnDeviceAdapter.identify({
                  imageBase64: manipulated.base64,
                  mimeType: 'image/jpeg',
                  organHint: activeOrganHint,
                  exifStripped: true,
                });
                if (!cancelled && !frozenRef.current) {
                  setLastLatencyMs(Date.now() - t0);
                  applyResponseToHud(resp);
                }
              }
              if (
                rawUri &&
                !cancelled &&
                !frozenRef.current &&
                liveAssistRef.current &&
                serverOkRef.current &&
                !serverInFlightRef.current &&
                Date.now() - lastServerSentRef.current >= 1_500
              ) {
                // 512px copy for the server (EXIF stripped by re-encode); temp file removed immediately.
                const forServer = await ImageManipulator.manipulateAsync(
                  rawUri,
                  [{ resize: { width: 512 } }],
                  { compress: 0.78, format: ImageManipulator.SaveFormat.JPEG, base64: true },
                );
                FileSystem.deleteAsync(forServer.uri, { idempotent: true }).catch(() => {});
                if (forServer.base64) {
                  serverInFlightRef.current = true;
                  lastServerSentRef.current = Date.now();
                  const sentAt = Date.now();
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
                      // Server hazards (wild fungi / toxic) must alert immediately on the HUD too.
                      const top = serverResp.candidates[0];
                      if (serverResp.resolution === 'blocked_fungi' || top?.safetyLabel === 'toxic') {
                        applyResponseToHud(serverResp);
                      }
                    })
                    .catch((err) => {
                      const msg = err instanceof Tier2Error ? err.messageVi : 'Lỗi gọi máy chủ.';
                      setServerLiveErrorVi(msg);
                      if (err instanceof Tier2Error && (err.code === 'unreachable' || err.code === 'timeout')) {
                        serverOkRef.current = false; // health poll will re-enable
                      }
                    })
                    .finally(() => {
                      serverInFlightRef.current = false;
                    });
                }
              }
            }
          } catch {
            // Swallow transient camera busy frames cleanly and continue loop
          } finally {
            if (rawUri) {
              FileSystem.deleteAsync(rawUri, { idempotent: true }).catch(() => {});
            }
            if (resizedUri && resizedUri !== rawUri) {
              FileSystem.deleteAsync(resizedUri, { idempotent: true }).catch(() => {});
            }
            inFlightRef.current = false;
          }
        }
        // Small cooldown to keep thermals & battery healthy on handheld phones
        await new Promise((resolve) => setTimeout(resolve, 260));
      }
    };

    runLoop();
    return () => {
      cancelled = true;
    };
  }, [permission?.granted, modelReady, livePaused, frozenResponse, freezing, activeOrganHint, applyResponseToHud]);

  const openFreezeSheet = useCallback(
    async (resp: ScanResponse, overrideHiRes?: string | null) => {
      frozenRef.current = true;
      setFrozenResponse(resp);
      setTier2NoteVi(null);
      setFoodChecks([false, false, false]);

      const entry = resp.matchedEntryId ? entriesById.get(resp.matchedEntryId) : undefined;
      if (entry) {
        const mappings = CURATED_ENTRY_PART_STATE_TAGS.filter((t) => t.entryId === entry.id);
        setSelectedPart(
          mappings[0]?.part ?? (entry.entryType === 'natural_material' ? 'whole_material' : 'leaf'),
        );
        setSelectedState(mappings[0]?.state === 'dry' ? 'dry' : 'fresh');
      }

      let hiRes = overrideHiRes ?? null;
      if (!hiRes && cameraRef.current && permission?.granted) {
        for (let i = 0; i < 15 && inFlightRef.current; i += 1) {
          await new Promise((resolve) => setTimeout(resolve, 100));
        }
        try {
          const shot = await cameraRef.current.takePictureAsync({
            quality: 0.85,
            base64: false,
            shutterSound: false,
          });
          if (shot?.uri) {
            const resized = await ImageManipulator.manipulateAsync(
              shot.uri,
              [{ resize: { width: 1024 } }],
              { compress: 0.82, format: ImageManipulator.SaveFormat.JPEG, base64: true },
            );
            hiRes = resized.base64 ?? null;
            FileSystem.deleteAsync(shot.uri, { idempotent: true }).catch(() => {});
            FileSystem.deleteAsync(resized.uri, { idempotent: true }).catch(() => {});
          }
        } catch {
          hiRes = null;
        }
      }
      setFrozenHiResBase64(hiRes);

      if (tier2AutoVerifyOnFreeze && tier2ServerUrl && hiRes) {
        setTier2Loading(true);
        try {
          const deepResp = await verifyWithTier2Server({
            serverUrl: tier2ServerUrl,
            imageBase64: hiRes,
            organHint: activeOrganHint,
          });
          setFrozenResponse(deepResp);
          setTier2NoteVi(`Đã đối chiếu sâu Tier 2 (${deepResp.provider}) thành công.`);
        } catch (err) {
          setTier2NoteVi(
            `${err instanceof Tier2Error ? err.messageVi : 'Không gọi được Tier 2.'} Giữ kết quả Tier 1 trên máy.`,
          );
        } finally {
          setTier2Loading(false);
        }
      }
    },
    [entriesById, permission?.granted, tier2AutoVerifyOnFreeze, tier2ServerUrl, activeOrganHint],
  );

  const closeFreezeSheet = () => {
    frozenRef.current = false;
    setFrozenResponse(null);
    setFrozenHiResBase64(null);
    setTier2NoteVi(null);
  };

  const handleManualTier2Verify = async () => {
    if (!tier2ServerUrl) {
      Alert.alert(
        'Chưa cấu hình Tier 2 Server',
        'Vào tab Từ điển → Cài đặt để nhập URL Edge Proxy Supabase hoặc server BioCLIP+OpenCLIP nội bộ.',
      );
      return;
    }
    let hiRes = frozenHiResBase64;
    if (!hiRes && cameraRef.current && permission?.granted) {
      try {
        const shot = await cameraRef.current.takePictureAsync({ quality: 0.85, base64: false, shutterSound: false });
        if (shot?.uri) {
          const resized = await ImageManipulator.manipulateAsync(
            shot.uri,
            [{ resize: { width: 1024 } }],
            { compress: 0.82, format: ImageManipulator.SaveFormat.JPEG, base64: true },
          );
          hiRes = resized.base64 ?? null;
          FileSystem.deleteAsync(shot.uri, { idempotent: true }).catch(() => {});
          FileSystem.deleteAsync(resized.uri, { idempotent: true }).catch(() => {});
          setFrozenHiResBase64(hiRes);
        }
      } catch {
        hiRes = null;
      }
    }
    if (!hiRes) {
      Alert.alert('Thiếu ảnh nét', 'Hãy chụp/chọn lại ảnh nét khi ở chế độ Khóa mẫu.');
      return;
    }
    setTier2Loading(true);
    setTier2NoteVi(null);
    try {
      const deepResp = await verifyWithTier2Server({
        serverUrl: tier2ServerUrl,
        imageBase64: hiRes,
        organHint: activeOrganHint,
      });
      setFrozenResponse(deepResp);
      setTier2NoteVi(`Đối chiếu sâu Tier 2 (${deepResp.provider}) hoàn tất.`);
    } catch (err) {
      setTier2NoteVi(
        `${err instanceof Tier2Error ? err.messageVi : 'Không thể kết nối Tier 2.'} Vẫn giữ kết quả Tier 1.`,
      );
    } finally {
      setTier2Loading(false);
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
    try {
      // Run Tier 1 on 224x224 + keep 1024px clean copy for optional Tier 2 verification
      const small = await ImageManipulator.manipulateAsync(
        uri,
        [{ resize: { width: 224, height: 224 } }],
        { compress: 0.8, format: ImageManipulator.SaveFormat.JPEG, base64: true },
      );
      const hiRes = await ImageManipulator.manipulateAsync(
        uri,
        [{ resize: { width: 1024 } }],
        { compress: 0.82, format: ImageManipulator.SaveFormat.JPEG, base64: true },
      );
      if (small.base64) {
        const resp = await sharedOnDeviceAdapter.identify({
          imageBase64: small.base64,
          mimeType: 'image/jpeg',
          organHint: activeOrganHint,
          exifStripped: true,
        });
        FileSystem.deleteAsync(small.uri, { idempotent: true }).catch(() => {});
        FileSystem.deleteAsync(hiRes.uri, { idempotent: true }).catch(() => {});
        await openFreezeSheet(resp, hiRes.base64 ?? null);
      }
    } catch (err) {
      Alert.alert(
        'Lỗi nhận diện ảnh',
        err instanceof Error ? err.message : 'Không xử lý được ảnh đã chọn.',
      );
    }
  };

  /**
   * Freeze the current camera frame even when the live HUD has nothing locked
   * (e.g. out-of-dictionary objects are silently dropped since v0.1.2). Runs
   * Tier 1 on the captured frame, then openFreezeSheet auto-runs Tier 2 if set.
   */
  const handleFreezeCurrentFrame = async () => {
    if (freezing) return;
    const lockedResp = hudState.activeResponse;
    if (lockedResp) {
      await openFreezeSheet(lockedResp);
      return;
    }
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
        quality: 0.85,
        base64: false,
        shutterSound: false,
      });
      if (!shot?.uri) throw new Error('Không chụp được khung hình hiện tại.');
      const small = await ImageManipulator.manipulateAsync(
        shot.uri,
        [{ resize: { width: 224, height: 224 } }],
        { compress: 0.8, format: ImageManipulator.SaveFormat.JPEG, base64: true },
      );
      const hiRes = await ImageManipulator.manipulateAsync(
        shot.uri,
        [{ resize: { width: 1024 } }],
        { compress: 0.82, format: ImageManipulator.SaveFormat.JPEG, base64: true },
      );
      FileSystem.deleteAsync(shot.uri, { idempotent: true }).catch(() => {});
      FileSystem.deleteAsync(small.uri, { idempotent: true }).catch(() => {});
      FileSystem.deleteAsync(hiRes.uri, { idempotent: true }).catch(() => {});
      if (!small.base64) throw new Error('Không xử lý được khung hình.');
      const resp = await sharedOnDeviceAdapter.identify({
        imageBase64: small.base64,
        mimeType: 'image/jpeg',
        organHint: activeOrganHint,
        exifStripped: true,
      });
      opened = true;
      await openFreezeSheet(resp, hiRes.base64 ?? null);
    } catch (err) {
      Alert.alert(
        'Không khóa được khung hình',
        err instanceof Error ? err.message : 'Thử lại hoặc dùng nút 🖼 Ảnh để chọn ảnh có sẵn.',
      );
    } finally {
      if (!opened) frozenRef.current = false;
      setFreezing(false);
    }
  };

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
      closeFreezeSheet();
      return;
    }

    if (!frozenResponse.matchedEntryId) return;
    const entry = entriesById.get(frozenResponse.matchedEntryId);
    const checklistDone =
      !frozenResponse.requiresFoodChecklist || foodChecks.every(Boolean);

    if (frozenResponse.requiresFoodChecklist && !checklistDone) {
      Alert.alert(
        'Cần xác nhận 3 bước an toàn',
        'Vui lòng tích đủ cả 3 tiêu chí nhận dạng vật lý trước khi thêm nguyên liệu ăn uống/gia vị.',
      );
      return;
    }

    const added = addFoundMaterial({
      entryId: frozenResponse.matchedEntryId,
      part: selectedPart,
      state: selectedState,
      source: 'scanner',
      confidence: frozenResponse.confidence,
      confirmedChecklist: checklistDone && Boolean(frozenResponse.foodSpiceAllowed),
    });
    if (!added.ok) {
      Alert.alert('Bị chặn an toàn', added.errorVi ?? 'Không thể thêm mục này.');
      return;
    }
    Alert.alert(
      'Đã thêm vào túi nguyên liệu',
      `${entry?.commonNameVi ?? frozenResponse.matchedEntryId} (${PART_LABELS_VI[selectedPart]} • ${STATE_LABELS_VI[selectedState]})`,
    );
    closeFreezeSheet();
  };

  // Reticle & HUD color driven strictly by safety state
  const hudResp = hudState.activeResponse;
  const hudEntry = hudResp?.matchedEntryId ? entriesById.get(hudResp.matchedEntryId) : undefined;
  const hudGear = hudResp?.matchedGearId
    ? STATIC_CATALOG_REFS.gearItems.find((g) => g.id === hudResp.matchedGearId)
    : undefined;

  const serverFresh = serverLive && Date.now() - serverLive.at < 5_000 ? serverLive : null;
  const serverResp = serverFresh?.resp;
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
      serverLineVi = '☁️ Edge Function: dùng khi bấm Khóa mẫu';
    } else if (!tier2LiveAssist) {
      serverLineVi = `🖥️ Máy chủ đã kết nối (${serverHealth.latencyMs ?? '?'}ms) — dùng khi bấm Khóa mẫu`;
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
      serverLineVi = `🖥️ Máy chủ đã kết nối (${serverHealth.latencyMs ?? '?'}ms) — đang gửi khung hình…`;
    }
  }

  let reticleColor = 'rgba(255,255,255,0.65)';
  if (hudState.hudStatus === 'hazard_alert') {
    reticleColor = '#EF4444';
  } else if (hudState.hudStatus === 'locked_match') {
    reticleColor = hudEntry?.isProtected
      ? '#F472B6'
      : hudEntry?.safetyLabel === 'safe_whitelist'
        ? '#34D399'
        : '#38BDF8';
  } else if (hudState.hudStatus === 'focusing_low_confidence') {
    reticleColor = '#FBBF24';
  }

  const frozenEntry = frozenResponse?.matchedEntryId
    ? entriesById.get(frozenResponse.matchedEntryId)
    : undefined;
  const frozenGear = frozenResponse?.matchedGearId
    ? STATIC_CATALOG_REFS.gearItems.find((g) => g.id === frozenResponse.matchedGearId)
    : undefined;

  return (
    <View style={[styles.root, { backgroundColor: '#000' }]}>
      {/* Live Camera Viewfinder */}
      {permission?.granted ? (
        <CameraView
          ref={cameraRef}
          style={StyleSheet.absoluteFill}
          facing="back"
          enableTorch={torchOn}
          animateShutter={false}
          mute={true}
        />
      ) : (
        <View style={[styles.permBox, { backgroundColor: palette.bg }]}>
          <Text style={[styles.permTitle, { color: palette.text }]}>
            Quét Real-Time bằng Camera
          </Text>
          <Text style={[styles.permDesc, { color: palette.textMuted }]}>
            Chế độ Hybrid Tier 1 chạy mô hình BioCLIP ONNX trực tiếp trên máy (không cần mạng). Ảnh luôn được tự xoá EXIF GPS.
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

      {/* Top Scrim: Status + Domain Mode Selector */}
      <View style={styles.topOverlay}>
        <View style={styles.statusRow}>
          <View style={styles.statusPill}>
            <View
              style={[
                styles.dot,
                { backgroundColor: modelReady ? '#34D399' : '#FBBF24' },
              ]}
            />
            <Text style={styles.statusText} numberOfLines={1}>
              {modelReady
                ? `${serverHealth?.ok && serverHealth.kind === 'lan' && tier2LiveAssist ? 'LIVE + MÁY CHỦ' : 'LIVE OFFLINE'}${lastLatencyMs ? ` • ${lastLatencyMs}ms` : ''}`
                : modelStatusVi}
            </Text>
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
      </View>

      {/* Center Reticle (Pokédex-style target frame) */}
      {permission?.granted ? (
        <View pointerEvents="none" style={styles.reticleWrap}>
          <View style={[styles.reticle, { borderColor: reticleColor }]}>
            {hudState.hudStatus === 'hazard_alert' ? (
              <View style={styles.hazardTag}>
                <Text style={styles.hazardTagText}>
                  {hudResp?.resolution === 'blocked_fungi'
                    ? '⛔ CẢNH BÁO NẤM HOANG DÃ'
                    : '☠ CẢNH BÁO ĐỘC TÍNH'}
                </Text>
              </View>
            ) : null}
          </View>
        </View>
      ) : null}

      {/* Bottom Live HUD Card + Actions */}
      <View style={styles.bottomOverlay}>
        <View
          style={[
            styles.hudCard,
            {
              borderColor: reticleColor,
              backgroundColor:
                hudState.hudStatus === 'hazard_alert'
                  ? 'rgba(69, 10, 10, 0.94)'
                  : 'rgba(5, 10, 7, 0.88)',
            },
          ]}
        >
          {serverLineVi ? (
            <Pressable onPress={refreshServerHealth} hitSlop={8} style={{ marginBottom: 6 }}>
              <Text style={{ color: serverLineColor, fontSize: 13, fontWeight: '700' }} numberOfLines={2}>
                {serverLineVi}
              </Text>
            </Pressable>
          ) : null}
          {!hudResp ? (
            <View style={{ gap: 4 }}>
              <Text style={styles.hudTitle}>
                {modelReady ? 'Đang quét trực tiếp (ngoài từ điển sẽ tự bỏ qua)...' : modelStatusVi}
              </Text>
              <Text style={styles.hudSub}>
                Đưa mẫu cây/vật liệu/đồ dùng vào giữa khung ngắm, giữ yên ~1 giây để khóa kết quả (đồng thuận 2/3 khung hình). Vật chưa nhận ra? Bấm "📸 Khóa khung hình" để chụp & đối chiếu.
              </Text>
            </View>
          ) : (
            <View style={{ gap: 6 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                <Text style={styles.hudTitle} numberOfLines={1}>
                  {hudResp.resolution === 'blocked_fungi'
                    ? 'NẤM HOANG DÃ (CHẶN CỨNG)'
                    : hudGear
                      ? hudGear.nameVi
                      : hudEntry?.commonNameVi ?? 'Không chắc chắn'}
                </Text>
                <Text style={[styles.confText, { color: reticleColor }]}>
                  {Math.round(hudState.smoothedConfidence * 100)}%
                </Text>
              </View>
              {hudEntry ? (
                <SafetyBadge
                  safetyLabel={hudEntry.safetyLabel}
                  isProtected={hudEntry.isProtected}
                  palette={getPalette('dark')}
                  compact
                />
              ) : null}
              <Text style={styles.hudSub} numberOfLines={2}>
                {hudResp.resolution === 'blocked_fungi'
                  ? `Không ăn / không chạm nấm lạ. Khẩn cấp: ${EMERGENCY_NUMBER}`
                  : hudState.hudStatus === 'focusing_low_confidence'
                    ? `Độ tin cậy chưa đủ (${hudState.agreementCount}/3 khung). Đưa máy gần hơn hoặc giữ chắc tay.`
                    : hudEntry?.isProtected
                      ? 'Loài Sách Đỏ / Bảo tồn — KHÔNG THU HÁI.'
                      : 'Chạm "Khóa mẫu" để xem loài dễ nhầm, đối chiếu Tier 2 & thêm vào túi.'}
              </Text>
            </View>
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
            onPress={handleFreezeCurrentFrame}
            disabled={freezing}
            style={[
              styles.freezeBtn,
              {
                backgroundColor:
                  hudState.hudStatus === 'hazard_alert' ? '#EF4444' : '#34D399',
              },
            ]}
          >
            <Text
              style={{
                color: hudState.hudStatus === 'hazard_alert' ? '#FFF' : '#03110A',
                fontWeight: '900',
                fontSize: 15,
              }}
            >
              {freezing ? 'Đang khóa…' : hudResp ? 'Khóa mẫu & Xem' : '📸 Khóa khung hình'}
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
                applyResponseToHud(resp);
                openFreezeSheet(resp, null);
              }}
              style={styles.demoChip}
            >
              <Text style={styles.demoChipText}>Thử: {demo.labelVi}</Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      {/* Freeze & Safety Confirmation Modal */}
      <Modal
        visible={frozenResponse !== null}
        animationType="slide"
        onRequestClose={closeFreezeSheet}
      >
        {frozenResponse ? (
          <View style={[styles.modalRoot, { backgroundColor: palette.bg }]}>
            <ScrollView contentContainerStyle={styles.modalContent}>
              <Text style={{ color: palette.textMuted, fontSize: 13, fontWeight: '700' }}>
                KẾT QUẢ KHÓA MẪU • {frozenResponse.provider} • Độ tin cậy:{' '}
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

              {/* Tier 2 Deep Cloud / Server Verify button */}
              <View style={[styles.infoBox, { backgroundColor: palette.craftBg, borderColor: palette.craftBorder }]}>
                <Text style={{ color: palette.craftText, fontWeight: '700', fontSize: 14 }}>
                  Tầng 2 (Hybrid): Đối chiếu sâu bằng ảnh nét (Cloud / Dual-Backbone)
                </Text>
                {tier2NoteVi ? (
                  <Text style={{ color: palette.craftText, fontSize: 13, marginTop: 4 }}>
                    {tier2NoteVi}
                  </Text>
                ) : null}
                <Pressable
                  onPress={handleManualTier2Verify}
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
                        {(['leaf', 'stem', 'bark', 'wood_culm', 'resin_sap', 'fiber_husk', 'rhizome_root', 'whole_material'] as PartType[]).map((part) => (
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
                            Checklist 3 bước (bắt buộc cho nhóm Gia vị Whitelist):
                          </Text>
                          {[
                            'Đã đối chiếu hình dáng lá/thân/mùi khớp mô tả thực vật.',
                            'Đã kiểm tra không trùng đặc điểm loài độc dễ nhầm ở trên.',
                            'Cam kết xử lý nhiệt / vệ sinh sạch và không dùng nấm hoang dã.',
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

            <View style={[styles.modalFooter, { backgroundColor: palette.surface, borderColor: palette.border }]}>
              <Pressable
                onPress={closeFreezeSheet}
                style={[styles.primaryModalBtn, { backgroundColor: palette.surfaceAlt, borderColor: palette.border, borderWidth: 1.5 }]}
              >
                <Text style={{ color: palette.text, fontSize: 16, fontWeight: '800' }}>
                  Quay lại Quét Real-Time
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
    gap: 8,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(0,0,0,0.68)',
    paddingVertical: 7,
    paddingHorizontal: 12,
    borderRadius: 999,
    flexShrink: 1,
  },
  dot: { width: 9, height: 9, borderRadius: 5 },
  statusText: { color: '#FFFFFF', fontSize: 12, fontWeight: '800' },
  smallRoundBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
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
  reticleWrap: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
  },
  reticle: {
    width: 232,
    height: 232,
    borderRadius: 24,
    borderWidth: 3,
    justifyContent: 'flex-start',
    alignItems: 'center',
    paddingTop: 8,
    marginBottom: 80,
  },
  hazardTag: {
    backgroundColor: '#DC2626',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  hazardTagText: { color: '#FFFFFF', fontWeight: '900', fontSize: 12 },
  bottomOverlay: {
    position: 'absolute',
    bottom: 10,
    left: 12,
    right: 12,
  },
  hudCard: {
    borderRadius: 16,
    borderWidth: 2,
    padding: 12,
    marginBottom: 8,
  },
  hudTitle: { color: '#FFFFFF', fontSize: 18, fontWeight: '900', flexShrink: 1 },
  hudSub: { color: '#E2EBE4', fontSize: 13, lineHeight: 18 },
  confText: { fontSize: 18, fontWeight: '900' },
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
  modalFooter: { padding: 14, borderTopWidth: 1 },
});
