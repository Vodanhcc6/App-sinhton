import { CameraView, useCameraPermissions } from 'expo-camera';
import * as FileSystem from 'expo-file-system/legacy';
import * as ImagePicker from 'expo-image-picker';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AccessibilityInfo,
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
  Icon,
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
import {
  RADIUS, SCAN_OVERLAY as overlay, SCAN_SIZE, SPACE, STROKE, TOUCH_TARGET_CRITICAL,
  TOUCH_TARGET_MIN, TYPE,
} from '../../theme/outdoor-theme';

const ZOOM_PRESETS = [
  { label: '1×', value: 0 },
  { label: '1.5×', value: 0.06 },
  { label: '2×', value: 0.12 },
];

function useReduceMotion() {
  const [reduced, setReduced] = useState(true);
  useEffect(() => {
    let pending = true;
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', (value) => {
      pending = false;
      setReduced(value);
    });
    AccessibilityInfo.isReduceMotionEnabled().then((value) => {
      if (pending) setReduced(value);
    }).catch(() => {});
    return () => {
      pending = false;
      subscription.remove();
    };
  }, []);
  return reduced;
}

function trackBorder(track: TrackedObjectState): string {
  switch (track.status) {
    case 'hazard_alert':
      return overlay.hazardBorder;
    case 'locked_match':
      return overlay.accent;
    case 'loading':
      return overlay.caution;
    case 'locked_unidentified':
      return overlay.outline;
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

  const reduceMotion = useReduceMotion();
  const sweep = useRef(new Animated.Value(0)).current;
  const scanning = enabled && modelReady;
  useEffect(() => {
    if (!scanning || reduceMotion) return;
    sweep.setValue(0);
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(sweep, { toValue: 1, duration: 1450, useNativeDriver: true }),
        Animated.timing(sweep, { toValue: 0, duration: 1450, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [scanning, sweep, reduceMotion]);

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
  const hasHazards = hazardTracks.length > 0;
  const chipTracks = tracks.filter((t) => t.status !== 'hazard_alert');
  const chips = chipTracks.length > 0 && (
    <ScrollView
      horizontal
      style={hasHazards ? styles.inlineChips : styles.chipScroll}
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.chips}
    >
      {chipTracks.map((track) => (
        <Pressable
          key={track.trackId}
          onPress={() => openTrack(track)}
          accessibilityRole="button"
          style={({ pressed }) => [
            styles.chip, { borderColor: trackBorder(track) }, pressed && styles.pressed,
          ]}
        >
          <Text style={styles.chipText}>
            {track.isLoaded
              ? scanTitleVi(track.response, entriesById)
              : `Đang nhận diện ${Math.round(track.progress * 100)}%`}
            {track.status === 'locked_match'
              ? ` ${Math.round(track.smoothedConfidence * 100)}%`
              : ''}
          </Text>
        </Pressable>
      ))}
    </ScrollView>
  );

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
  const latency = lastLatencyMs && !hasHazards ? ` (${lastLatencyMs} ms)` : '';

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
              reduceMotion={reduceMotion}
              viewWidth={viewSize.width}
              viewHeight={viewSize.height}
              entry={entryOf(track.response, entriesById)}
              gear={gearOf(track.response)}
              onPress={openTrack}
            />
          ))}
        </View>
      ) : null}

      <View pointerEvents="box-none" style={[styles.top, hasHazards && styles.compactTop]}>
        <View pointerEvents="box-none" style={styles.topRow}>
          <Pressable
            onPress={server.refresh}
            disabled={!tier2ServerUrl}
            accessibilityLabel={`Trạng thái: ${modelReady ? 'sẵn sàng quét' : modelStatusVi}${serverLine ? `. ${serverLine.text}` : ''}`}
            style={styles.status}
          >
            <Text style={[styles.statusText, hasHazards && TYPE.overlay]} numberOfLines={2}>
              <Text style={{ color: modelReady ? overlay.accent : overlay.caution }}>● </Text>
              {freezing
                ? 'Đang nhận diện ảnh...'
                : !modelReady
                  ? modelStatusVi
                  : paused
                    ? 'Đang tạm dừng'
                    : `Đang quét, ${tracks.length} vật thể${latency}`}
            </Text>
            {serverLine ? (
              <Text
                style={[styles.serverText, { color: serverLine.failed ? overlay.error : overlay.muted }]}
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
                style={({ pressed }) => [
                  styles.domain,
                  selected && { backgroundColor: overlay.accent },
                  pressed && { backgroundColor: selected ? overlay.caution : overlay.pressed },
                ]}
              >
                <Text style={[
                  styles.domainText,
                  hasHazards && TYPE.overlay,
                  { color: selected ? overlay.onAccent : overlay.white },
                ]}>
                  {mode.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
        <View pointerEvents="none" style={styles.sweepTrack}>
          {scanning && !reduceMotion ? (
            <Animated.View
              style={[
                styles.sweepThumb,
                {
                  backgroundColor: hasHazards ? overlay.hazardBorder : overlay.accent,
                  transform: [
                    {
                      translateX: sweep.interpolate({
                        inputRange: [0, 1],
                        outputRange: [0, Math.max(0, viewSize.width - SCAN_SIZE.sweep - 2 * SPACE.md)],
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
        {hasHazards && (
          <ScrollView
            key={hazardTracks[0]?.trackId}
            style={styles.hazards}
            contentContainerStyle={styles.hazardList}
            showsVerticalScrollIndicator
            persistentScrollbar
          >
            {hazardTracks.map((track) => (
              <Pressable
                key={track.trackId}
                onPress={() => openTrack(track)}
                accessibilityRole="button"
                accessibilityLiveRegion="assertive"
                style={styles.hazard}
              >
                <Text style={[TYPE.warning, styles.white]}>
                  <Icon name="alert" color={overlay.white} /> NGUY HIỂM:{' '}
                  {scanTitleVi(track.response, entriesById)}
                </Text>
                <Text style={[TYPE.bodyStrong, styles.white]}>Không chạm. Chạm đây xem cảnh báo ›</Text>
              </Pressable>
            ))}
          </ScrollView>
        )}

        <View pointerEvents="box-none" style={styles.side}>
          {hasHazards && chips}
          <Pressable
            onPress={() => setZoomIndex((i) => (i + 1) % ZOOM_PRESETS.length)}
            accessibilityRole="button"
            accessibilityLabel={`Thu phóng, đang ở ${zoom.label}`}
            style={({ pressed }) => [
              styles.round,
              hasHazards && styles.compactControl,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.roundText}>{zoom.label}</Text>
          </Pressable>
          <Pressable
            onPress={() => setTorchOn((v) => !v)}
            accessibilityRole="switch"
            accessibilityState={{ checked: torchOn }}
            accessibilityLabel="Đèn pin"
            style={({ pressed }) => [
              styles.round,
              hasHazards && styles.compactControl,
              pressed && styles.pressed,
              torchOn && { backgroundColor: pressed ? overlay.white : overlay.caution },
            ]}
          >
            <Icon
              name={torchOn ? 'flashlight' : 'flashlight-off'}
              color={torchOn ? overlay.black : overlay.white}
            />
            <Text style={[styles.roundText, torchOn ? { color: overlay.black } : null]}>Đèn</Text>
          </Pressable>
        </View>

        <View pointerEvents="box-none" style={[styles.tray, hasHazards && styles.compactTray]}>
          {tracks.length === 0 ? (
            <Text style={styles.hint}>Hướng camera vào vật thể.</Text>
          ) : !hasHazards && chips}
          <View pointerEvents="box-none" style={styles.actions}>
            <Pressable
              onPress={pickPhoto}
              disabled={freezing}
              accessibilityRole="button"
              accessibilityLabel="Chọn ảnh từ thư viện"
              style={({ pressed }) => [styles.sideAction, pressed && styles.pressed]}
            >
              <Icon name="image-multiple-outline" color={overlay.white} />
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
                hasHazards && styles.compactShutter,
                { opacity: pressed || freezing || !cameraReady ? 0.6 : 1 },
              ]}
            >
              <View style={[styles.shutterCore, hasHazards && styles.compactCore]} />
            </Pressable>
            <Pressable
              onPress={() => setPaused((v) => !v)}
              accessibilityRole="button"
              accessibilityLabel={paused ? 'Quét tiếp' : 'Tạm dừng quét'}
              style={({ pressed }) => [styles.sideAction, pressed && styles.pressed]}
            >
              <Icon name={paused ? 'play' : 'pause'} color={overlay.white} />
              <Text style={styles.sideActionText}>{paused ? 'Quét tiếp' : 'Tạm dừng'}</Text>
            </Pressable>
          </View>
          <Text style={[styles.disclaimer, hasHazards && TYPE.overlay]}>
            Kết quả chỉ để tham khảo. Không kết luận an toàn từ 1 lần quét.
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
  root: { flex: 1, backgroundColor: overlay.black },
  white: { color: overlay.white },
  pressed: { backgroundColor: overlay.pressed },
  top: { marginTop: SPACE.sm, marginHorizontal: SPACE.md, gap: SPACE.sm },
  compactTop: { marginTop: SPACE.xs, marginHorizontal: SPACE.sm },
  topRow: { flexDirection: 'row', alignItems: 'center', gap: SPACE.sm },
  status: {
    flex: 1,
    minHeight: TOUCH_TARGET_CRITICAL,
    justifyContent: 'center',
    backgroundColor: overlay.scrim,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACE.md,
    paddingVertical: SPACE.xs,
  },
  statusText: { ...TYPE.segment, color: overlay.white },
  serverText: TYPE.overlay,
  domains: {
    flexDirection: 'row', backgroundColor: overlay.scrim, borderRadius: RADIUS.md,
    padding: SPACE.xs, gap: SPACE.sm,
  },
  domain: {
    flex: 1,
    minHeight: TOUCH_TARGET_MIN,
    borderRadius: RADIUS.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  domainText: { ...TYPE.segment, textAlign: 'center' },
  sweepTrack: {
    height: SPACE.xs,
    borderRadius: RADIUS.pill,
    backgroundColor: overlay.sweepTrack,
    overflow: 'hidden',
  },
  sweepThumb: { width: SCAN_SIZE.sweep, height: SPACE.xs, borderRadius: RADIUS.pill },
  // Give warnings all remaining height before allowing them to scroll.
  bottom: { flex: 1, justifyContent: 'flex-end', gap: SPACE.sm },
  hazards: { flexGrow: 0, flexShrink: 1, marginHorizontal: SPACE.sm },
  hazardList: { gap: SPACE.sm },
  side: {
    flexShrink: 0,
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    gap: SPACE.sm,
    marginHorizontal: SPACE.sm,
  },
  compactControl: { minHeight: TOUCH_TARGET_MIN, flexDirection: 'row', gap: SPACE.xs },
  round: {
    minWidth: TOUCH_TARGET_CRITICAL,
    minHeight: TOUCH_TARGET_CRITICAL,
    borderRadius: RADIUS.pill,
    paddingHorizontal: SPACE.sm,
    backgroundColor: overlay.scrim,
    alignItems: 'center',
    justifyContent: 'center',
  },
  roundText: { ...TYPE.badge, color: overlay.white },
  hazard: {
    flexShrink: 0,
    padding: SPACE.sm,
    borderRadius: RADIUS.md,
    borderWidth: STROKE.prominent,
    borderColor: overlay.white,
    backgroundColor: overlay.hazard,
    gap: SPACE.xs,
  },
  tray: { flexShrink: 0, backgroundColor: overlay.scrim, padding: SPACE.sm, gap: SPACE.sm },
  compactTray: { paddingVertical: SPACE.xs, gap: SPACE.xs },
  chipScroll: { flexGrow: 0, flexShrink: 0 },
  inlineChips: { flex: 1, flexShrink: 0 },
  hint: { ...TYPE.body, color: overlay.white, textAlign: 'center' },
  chips: { gap: SPACE.sm },
  chip: {
    minHeight: TOUCH_TARGET_MIN,
    justifyContent: 'center',
    paddingHorizontal: SPACE.md,
    borderRadius: RADIUS.pill,
    borderWidth: STROKE.strong,
    backgroundColor: overlay.black,
  },
  chipText: { ...TYPE.segment, color: overlay.white },
  actions: { flexShrink: 0, flexDirection: 'row', alignItems: 'center', gap: SPACE.md },
  sideAction: {
    flex: 1,
    minHeight: TOUCH_TARGET_CRITICAL,
    borderRadius: RADIUS.md,
    borderWidth: STROKE.outline,
    borderColor: overlay.outline,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sideActionText: { ...TYPE.segment, color: overlay.white, textAlign: 'center' },
  shutter: {
    width: SCAN_SIZE.shutter,
    height: SCAN_SIZE.shutter,
    borderRadius: RADIUS.pill,
    borderWidth: SPACE.xs,
    borderColor: overlay.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  shutterCore: {
    width: SCAN_SIZE.shutterCore, height: SCAN_SIZE.shutterCore,
    borderRadius: RADIUS.pill, backgroundColor: overlay.accent,
  },
  compactShutter: { width: SCAN_SIZE.shutterCore, height: SCAN_SIZE.shutterCore },
  compactCore: { width: TOUCH_TARGET_MIN, height: TOUCH_TARGET_MIN },
  disclaimer: { ...TYPE.caption, flexShrink: 0, color: overlay.hint, textAlign: 'center' },
});
