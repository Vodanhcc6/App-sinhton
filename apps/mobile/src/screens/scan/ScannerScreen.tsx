import { CameraView, useCameraPermissions } from 'expo-camera';
import * as FileSystem from 'expo-file-system/legacy';
import * as ImagePicker from 'expo-image-picker';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type LayoutChangeEvent,
} from 'react-native';
import type { TrackedObjectState } from '@app-sinhton/core';
import { CentroidLoadMarker } from '../../components/CentroidLoadMarker';
import {
  Body,
  Button,
  Caption,
  EmergencyButton,
  Screen,
  contentStyle,
} from '../../components/ui';
import {
  captureFromPhoto,
  itemsFromTracks,
  prepareStill,
} from '../../features/scan-session/capture-builders';
import { pickOptimalPictureSize } from '../../features/scan-session/image-helpers';
import { entryOf, gearOf, scanTitleVi } from '../../features/scan-session/labels';
import { useScanSession } from '../../features/scan-session/scan-session';
import { DOMAIN_MODES, type ScanDomain } from '../../features/scan-session/types';
import { useLiveScanLoop } from '../../features/scan-session/useLiveScanLoop';
import { useTier2Server } from '../../features/scan-session/useTier2Server';
import { useNavigation } from '../../navigation/navigation';
import { useAppStore } from '../../state/app-store';
import { RADIUS, SPACE, TOUCH_TARGET_MIN, TYPE } from '../../theme/outdoor-theme';

const ZOOM_PRESETS = [
  { label: '1×', value: 0 },
  { label: '1.5×', value: 0.06 },
  { label: '2×', value: 0.12 },
];

/** Overlay colours are fixed: they sit on the camera image, not on the themed background. */
const OVERLAY = 'rgba(0,0,0,0.78)';
const ACCENT = '#86EFAC';
const ON_ACCENT = '#052E16';
const HAZARD = '#B91C1C';

function trackBorder(track: TrackedObjectState): string {
  switch (track.status) {
    case 'hazard_alert':
      return '#F87171';
    case 'locked_match':
      return ACCENT;
    case 'loading':
      return '#FCD34D';
    case 'locked_unidentified':
      return '#94A3B8';
  }
}

export function ScannerScreen() {
  const { entriesById, tier2ServerUrl, tier2LiveAssist } = useAppStore();
  const { state: navigation } = useNavigation();
  const { capture, frozenRef, openCapture } = useScanSession();

  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef<CameraView | null>(null);
  const mountedRef = useRef(true);
  const [viewSize, setViewSize] = useState({ width: 0, height: 0 });
  const viewSizeRef = useRef(viewSize);
  viewSizeRef.current = viewSize;

  const [cameraReady, setCameraReady] = useState(false);
  const [pictureSize, setPictureSize] = useState<string | undefined>(undefined);
  const [zoomIndex, setZoomIndex] = useState(0);
  const [torchOn, setTorchOn] = useState(false);
  const [paused, setPaused] = useState(false);
  const [freezing, setFreezing] = useState(false);
  const [domain, setDomain] = useState<ScanDomain>('biological');
  const organHint = DOMAIN_MODES.find((d) => d.key === domain)?.hint;

  const granted = Boolean(permission?.granted);
  const covered = navigation.stacks.scan.length > 0;
  const enabled = granted && cameraReady && !paused && !freezing && !capture && !covered;

  const server = useTier2Server(tier2ServerUrl);
  const { tracks, modelReady, modelStatusVi, lastLatencyMs, serverLive, resetTracks, inFlightRef } =
    useLiveScanLoop({
      cameraRef,
      viewSizeRef,
      frozenRef,
      entriesById,
      organHint,
      enabled,
      serverUrl: tier2ServerUrl,
      liveAssist: tier2LiveAssist,
      server,
    });

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  // Moving bar while scanning live.
  const sweep = useRef(new Animated.Value(0)).current;
  const scanning = enabled && modelReady;
  useEffect(() => {
    if (!scanning) return;
    sweep.setValue(0);
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(sweep, { toValue: 1, duration: 1450, useNativeDriver: true }),
        Animated.timing(sweep, { toValue: 0, duration: 1450, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [scanning, sweep]);

  const onLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    if (width > 0 && height > 0) setViewSize({ width, height });
  };

  const onCameraReady = useCallback(async () => {
    setCameraReady(true);
    try {
      const sizes = await cameraRef.current?.getAvailablePictureSizesAsync();
      const picked = sizes ? pickOptimalPictureSize(sizes) : undefined;
      if (picked) setPictureSize(picked);
    } catch {
      // Keep default picture size if device refuses enumeration
    }
  }, []);

  /** The live loop and a still capture must never use the camera at the same time. */
  const waitForCamera = async (attempts: number) => {
    for (let i = 0; i < attempts && inFlightRef.current; i += 1) {
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
  };

  /**
   * Runs one capture. Always leaves the scanner live again unless a result screen was opened, and
   * drops the result when the user already moved to another tab.
   */
  const withFreeze = async (errorTitle: string, build: () => Promise<Parameters<typeof openCapture>[0]>) => {
    if (freezing) return;
    setFreezing(true);
    frozenRef.current = true;
    let opened = false;
    try {
      const next = await build();
      if (mountedRef.current) {
        opened = true;
        openCapture(next);
      }
    } catch (err) {
      if (mountedRef.current) {
        Alert.alert(errorTitle, err instanceof Error ? err.message : 'Hãy thử lại.');
      }
    } finally {
      if (!opened) frozenRef.current = false;
      setFreezing(false);
    }
  };

  const captureScene = () =>
    withFreeze('Không khoá được khung hình', async () => {
      await waitForCamera(15);
      const shot = await cameraRef.current?.takePictureAsync({
        quality: 0.84,
        base64: false,
        skipProcessing: false,
        shutterSound: false,
      });
      if (!shot?.uri) throw new Error('Không chụp được khung hình.');
      try {
        return await captureFromPhoto(shot.uri, organHint);
      } finally {
        FileSystem.deleteAsync(shot.uri, { idempotent: true }).catch(() => {});
      }
    });

  const pickPhoto = async () => {
    if (freezing) return;
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.9,
      exif: false,
    });
    const uri = result.canceled ? undefined : result.assets[0]?.uri;
    if (uri) await withFreeze('Lỗi nhận diện ảnh', () => captureFromPhoto(uri, organHint));
  };

  const openTrack = (tapped: TrackedObjectState) =>
    withFreeze('Không mở được kết quả', async () => {
      const items = itemsFromTracks(tapped, tracks);
      const noPhoto = { previewBase64: null, previewWidth: 0, previewHeight: 0, organHint, items };
      if (!cameraRef.current || !granted || tapped.isFallbackFullScene) return noPhoto;
      try {
        await waitForCamera(10);
        const shot = await cameraRef.current.takePictureAsync({
          quality: 0.8,
          base64: false,
          skipProcessing: false,
          shutterSound: false,
        });
        if (!shot?.uri) return noPhoto;
        const still = await prepareStill(shot.uri);
        FileSystem.deleteAsync(shot.uri, { idempotent: true }).catch(() => {});
        return {
          ...noPhoto,
          previewBase64: still.base64 ?? null,
          previewWidth: still.width,
          previewHeight: still.height,
        };
      } catch {
        // The photo is only illustrative; the detected result and its warnings must still open.
        return noPhoto;
      }
    });

  if (permission && !granted) {
    return (
      <Screen title="Quét">
        <ScrollView contentContainerStyle={contentStyle}>
          <Body>
            Cần quyền camera để nhận diện cây, vật liệu và dụng cụ. Ảnh được xử lý ngay trên máy và
            luôn xoá vị trí GPS.
          </Body>
          <Button label="Cấp quyền camera" large onPress={requestPermission} />
          <Button
            label="Chọn ảnh từ thư viện"
            tone="secondary"
            large
            loading={freezing}
            onPress={pickPhoto}
          />
          <Caption>Kết quả chỉ để tham khảo. Không kết luận an toàn từ 1 lần quét.</Caption>
        </ScrollView>
      </Screen>
    );
  }

  const hazardTracks = tracks.filter((t) => t.status === 'hazard_alert');
  const serverLine = describeServer(
    tier2ServerUrl,
    tier2LiveAssist,
    server.health,
    server.liveErrorVi,
    serverLive && Date.now() - serverLive.at < 10_000
      ? scanTitleVi(serverLive.resp, entriesById)
      : null,
  );
  const zoom = ZOOM_PRESETS[zoomIndex]!;

  return (
    <View style={styles.root} onLayout={onLayout}>
      {granted ? (
        <CameraView
          ref={cameraRef}
          style={StyleSheet.absoluteFill}
          facing="back"
          zoom={zoom.value}
          pictureSize={pictureSize}
          enableTorch={torchOn && !covered}
          animateShutter={false}
          mute
          onCameraReady={onCameraReady}
        />
      ) : null}

      {viewSize.width > 0 && !capture ? (
        <View pointerEvents="box-none" style={StyleSheet.absoluteFill}>
          {tracks.map((track) => (
            <CentroidLoadMarker
              key={track.trackId}
              track={track}
              viewWidth={viewSize.width}
              viewHeight={viewSize.height}
              entry={entryOf(track.response, entriesById)}
              gear={gearOf(track.response)}
              onPress={openTrack}
            />
          ))}
        </View>
      ) : null}

      <View pointerEvents="box-none" style={styles.top}>
        <View style={styles.topRow}>
          <Pressable
            onPress={server.refresh}
            disabled={!tier2ServerUrl}
            accessibilityLabel={`Trạng thái: ${modelReady ? 'sẵn sàng quét' : modelStatusVi}${serverLine ? `. ${serverLine.text}` : ''}`}
            style={styles.status}
          >
            <Text style={styles.statusText} numberOfLines={2}>
              <Text style={{ color: modelReady ? ACCENT : '#FCD34D' }}>● </Text>
              {!modelReady
                ? modelStatusVi
                : paused
                  ? 'Đang tạm dừng'
                  : `Đang quét, ${tracks.length} vật thể${lastLatencyMs ? ` (${lastLatencyMs} ms)` : ''}`}
            </Text>
            {serverLine ? (
              <Text
                style={[styles.serverText, { color: serverLine.failed ? '#FCA5A5' : '#CBD5E1' }]}
                numberOfLines={2}
              >
                {serverLine.text}
              </Text>
            ) : null}
          </Pressable>
          <EmergencyButton />
        </View>

        <View accessibilityRole="tablist" style={styles.domains}>
          {DOMAIN_MODES.map((mode) => {
            const selected = mode.key === domain;
            return (
              <Pressable
                key={mode.key}
                onPress={() => {
                  setDomain(mode.key);
                  resetTracks();
                }}
                accessibilityRole="tab"
                accessibilityState={{ selected }}
                style={[styles.domain, selected ? { backgroundColor: ACCENT } : null]}
              >
                <Text style={[styles.domainText, { color: selected ? ON_ACCENT : '#FFF' }]}>
                  {mode.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
        <View style={styles.sweepTrack}>
          {scanning ? (
            <Animated.View
              style={[
                styles.sweepThumb,
                {
                  backgroundColor: hazardTracks.length > 0 ? '#F87171' : ACCENT,
                  transform: [
                    {
                      translateX: sweep.interpolate({
                        inputRange: [0, 1],
                        outputRange: [0, Math.max(120, viewSize.width - 120)],
                      }),
                    },
                  ],
                },
              ]}
            />
          ) : null}
        </View>
      </View>

      <View pointerEvents="box-none" style={styles.bottom}>
        <View pointerEvents="box-none" style={styles.side}>
          <Pressable
            onPress={() => setZoomIndex((i) => (i + 1) % ZOOM_PRESETS.length)}
            accessibilityRole="button"
            accessibilityLabel={`Thu phóng, đang ở ${zoom.label}`}
            style={styles.round}
          >
            <Text style={styles.roundText}>{zoom.label}</Text>
          </Pressable>
          <Pressable
            onPress={() => setTorchOn((v) => !v)}
            accessibilityRole="switch"
            accessibilityState={{ checked: torchOn }}
            accessibilityLabel="Đèn pin"
            style={[styles.round, torchOn ? { backgroundColor: '#FCD34D' } : null]}
          >
            <Text style={[styles.roundText, torchOn ? { color: '#000' } : null]}>Đèn</Text>
          </Pressable>
        </View>

        {hazardTracks.map((track) => (
          <Pressable
            key={track.trackId}
            onPress={() => openTrack(track)}
            accessibilityRole="button"
            accessibilityLiveRegion="assertive"
            style={styles.hazard}
          >
            <Text style={[TYPE.warning, styles.white]}>
              ▲ NGUY HIỂM: {scanTitleVi(track.response, entriesById)}
            </Text>
            <Text style={[TYPE.bodyStrong, styles.white]}>Không chạm. Chạm đây xem cảnh báo ›</Text>
          </Pressable>
        ))}

        <View style={styles.tray}>
          {tracks.length === 0 ? (
            <Text style={styles.hint}>Đưa camera bao quát vật thể rồi bấm nút chụp.</Text>
          ) : (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.chips}
            >
              {tracks.map((track) => (
                <Pressable
                  key={track.trackId}
                  onPress={() => openTrack(track)}
                  accessibilityRole="button"
                  style={[styles.chip, { borderColor: trackBorder(track) }]}
                >
                  <Text style={styles.chipText}>
                    {track.isLoaded
                      ? scanTitleVi(track.response, entriesById)
                      : `Đang nhận diện ${Math.round(track.progress * 100)}%`}
                    {track.status === 'locked_match' || track.status === 'hazard_alert'
                      ? ` ${Math.round(track.smoothedConfidence * 100)}%`
                      : ''}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>
          )}
          <View style={styles.actions}>
            <Pressable
              onPress={pickPhoto}
              disabled={freezing}
              accessibilityRole="button"
              accessibilityLabel="Chọn ảnh từ thư viện"
              style={styles.sideAction}
            >
              <Text style={styles.sideActionText}>Thư viện</Text>
            </Pressable>
            <Pressable
              onPress={captureScene}
              disabled={freezing || !cameraReady}
              accessibilityRole="button"
              accessibilityLabel="Khóa toàn cảnh"
              accessibilityState={{ busy: freezing, disabled: freezing || !cameraReady }}
              style={({ pressed }) => [
                styles.shutter,
                { opacity: pressed || freezing || !cameraReady ? 0.6 : 1 },
              ]}
            >
              <View style={styles.shutterCore} />
            </Pressable>
            <Pressable
              onPress={() => setPaused((v) => !v)}
              accessibilityRole="button"
              accessibilityLabel={paused ? 'Quét tiếp' : 'Tạm dừng quét'}
              style={styles.sideAction}
            >
              <Text style={styles.sideActionText}>{paused ? 'Quét tiếp' : 'Tạm dừng'}</Text>
            </Pressable>
          </View>
          <Text style={styles.disclaimer}>
            {freezing
              ? 'Đang nhận diện ảnh...'
              : 'Kết quả chỉ để tham khảo. Không kết luận an toàn từ 1 lần quét.'}
          </Text>
        </View>
      </View>
    </View>
  );
}

function describeServer(
  serverUrl: string,
  liveAssist: boolean,
  health: ReturnType<typeof useTier2Server>['health'],
  liveErrorVi: string | null,
  latestTitleVi: string | null,
): { text: string; failed: boolean } | null {
  if (!serverUrl) return null;
  if (!health) return { text: 'Máy chủ: đang kiểm tra...', failed: false };
  if (!health.ok) return { text: 'Không thấy máy chủ. Chạm để thử lại', failed: true };
  if (health.kind === 'edge' || !liveAssist) return { text: 'Máy chủ: dùng khi chụp', failed: false };
  if (liveErrorVi) return { text: `Máy chủ: ${liveErrorVi}`, failed: true };
  if (latestTitleVi) return { text: `Máy chủ: ${latestTitleVi}`, failed: false };
  return { text: `Máy chủ đã kết nối (${health.latencyMs ?? '?'} ms)`, failed: false };
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#000' },
  white: { color: '#FFFFFF' },
  top: { position: 'absolute', top: SPACE.sm, left: SPACE.md, right: SPACE.md, gap: SPACE.sm },
  topRow: { flexDirection: 'row', alignItems: 'center', gap: SPACE.sm },
  status: {
    flex: 1,
    minHeight: 56,
    justifyContent: 'center',
    backgroundColor: OVERLAY,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACE.md,
    paddingVertical: SPACE.xs,
  },
  statusText: { color: '#FFFFFF', fontSize: 15, lineHeight: 20, fontWeight: '700' },
  serverText: { fontSize: 13, lineHeight: 18, fontWeight: '600' },
  domains: { flexDirection: 'row', backgroundColor: OVERLAY, borderRadius: RADIUS.md, padding: 3 },
  domain: {
    flex: 1,
    minHeight: TOUCH_TARGET_MIN,
    borderRadius: RADIUS.sm + 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  domainText: { fontSize: 15, fontWeight: '700' },
  sweepTrack: {
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.22)',
    overflow: 'hidden',
  },
  sweepThumb: { width: 96, height: 4, borderRadius: 2 },
  bottom: { position: 'absolute', left: 0, right: 0, bottom: 0, gap: SPACE.sm },
  side: { alignSelf: 'flex-end', gap: SPACE.sm, marginRight: SPACE.md },
  round: {
    minWidth: 52,
    minHeight: 52,
    borderRadius: 26,
    paddingHorizontal: SPACE.xs,
    backgroundColor: OVERLAY,
    alignItems: 'center',
    justifyContent: 'center',
  },
  roundText: { color: '#FFFFFF', fontSize: 14, fontWeight: '700' },
  hazard: {
    marginHorizontal: SPACE.md,
    padding: SPACE.md,
    borderRadius: RADIUS.md,
    borderWidth: 2.5,
    borderColor: '#FFFFFF',
    backgroundColor: HAZARD,
    gap: 2,
  },
  tray: { backgroundColor: OVERLAY, padding: SPACE.md, gap: SPACE.md },
  hint: { color: '#FFFFFF', fontSize: 16, lineHeight: 22, textAlign: 'center' },
  chips: { gap: SPACE.sm },
  chip: {
    minHeight: TOUCH_TARGET_MIN,
    justifyContent: 'center',
    paddingHorizontal: SPACE.md,
    borderRadius: RADIUS.pill,
    borderWidth: 2,
    backgroundColor: '#000000',
  },
  chipText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
  actions: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  sideAction: {
    width: 104,
    minHeight: 56,
    borderRadius: RADIUS.md,
    borderWidth: 1.5,
    borderColor: '#94A3B8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sideActionText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
  shutter: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 4,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  shutterCore: { width: 62, height: 62, borderRadius: 31, backgroundColor: ACCENT },
  disclaimer: { color: '#E2E8F0', fontSize: 14, lineHeight: 19, textAlign: 'center' },
});
