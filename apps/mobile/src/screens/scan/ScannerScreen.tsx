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
import { CentroidLoadMarker, describeTrack, TrackIcon } from '../../components/CentroidLoadMarker';
import { LiveHazardCard } from '../../components/LiveHazardCard';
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
import { scanTitleVi } from '../../features/scan-session/labels';
import { useScanSession } from '../../features/scan-session/scan-session';
import { DOMAIN_MODES, type ScanDomain } from '../../features/scan-session/types';
import { useLiveScanLoop } from '../../features/scan-session/useLiveScanLoop';
import { useTier2Server } from '../../features/scan-session/useTier2Server';
import { useNavigation } from '../../navigation/navigation';
import { dedupeHazardGroups } from '../../safety/scan-layout';
import { useAppStore } from '../../state/app-store';
import {
  ICON_SIZE, RADIUS, SCAN_OVERLAY as overlay, SCAN_SIZE, SPACE, STROKE, TOUCH_TARGET_CRITICAL,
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

export function ScannerScreen() {
  const { entriesById, tier2ServerUrl, tier2LiveAssist, display } = useAppStore();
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
  const [optionsOpen, setOptionsOpen] = useState(false);
  const [freezing, setFreezing] = useState(false);
  const [domain, setDomain] = useState<ScanDomain>('biological');
  const mode = DOMAIN_MODES.find((d) => d.key === domain)!;
  const organHint = mode.hint;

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

  const markers = tracks.map((track) => describeTrack(track, entriesById));
  const rawHazardTracks = markers
    .filter(({ hazards }) => hazards.kinds.length > 0)
    .sort((a, b) =>
      Number(a.hazards.kinds[0] === 'protected') - Number(b.hazards.kinds[0] === 'protected'));
  const hazardGroups = dedupeHazardGroups(
    rawHazardTracks,
    ({ hazards }) => `${hazards.kinds[0]}:${hazards.entry?.id ?? 'generic'}`,
  );
  const hasHazards = hazardGroups.length > 0;
  const chipTracks = markers.filter(({ hazards }) => hazards.kinds.length === 0);
  const markerRank = (m: (typeof markers)[number]) =>
    m.hazards.kinds.length > 0 ? 2 : m.track.isLoaded ? 1 : 0;
  const sortedMarkers = [...markers].sort((a, b) => markerRank(a) - markerRank(b));
  // Ignore frame updates, but close the panel even for a second alert or an escalation.
  const hazardKey = hazardGroups
    .map(({ primary: { track, hazards }, count }) =>
      `${track.trackId}:${hazards.entry?.id}:${hazards.kinds.join(',')}:${count}`)
    .join('|');
  useEffect(() => {
    if (hazardKey) setOptionsOpen(false);
  }, [hazardKey]);

  const reduceMotion = useReduceMotion();
  const sweep = useRef(new Animated.Value(0)).current;
  const scanning = enabled && modelReady && !hasHazards;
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

  const chips = chipTracks.length > 0 && (
    <ScrollView
      horizontal
      style={styles.chipScroll}
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.chips}
    >
      {chipTracks.map(({ track, colors, title, shortLabel, state, accessibilityLabel }) => (
        <Pressable
          key={track.trackId}
          onPress={() => openTrack(track)}
          accessibilityRole="button"
          accessibilityLabel={accessibilityLabel}
          style={({ pressed }) => [
            styles.chip,
            { borderColor: colors.ring, backgroundColor: colors.bg },
            pressed && styles.chipPressed,
          ]}
        >
          <TrackIcon state={state} size={ICON_SIZE.small} />
          <Text style={[TYPE.segment, { color: colors.text }]}>
            {title}{shortLabel ? ` · ${shortLabel}` : ''}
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
  const latency = display.scanTechInfo && lastLatencyMs != null ? `${lastLatencyMs} ms` : '';
  const status = freezing ? 'Đang nhận diện ảnh…' : !modelReady ? modelStatusVi : null;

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
          {sortedMarkers.map((marker) => (
            <CentroidLoadMarker
              key={marker.track.trackId}
              marker={marker}
              reduceMotion={reduceMotion}
              viewWidth={viewSize.width}
              viewHeight={viewSize.height}
              showLabel={display.scanLabels && !hasHazards}
              onPress={openTrack}
            />
          ))}
        </View>
      ) : null}

      <View pointerEvents="box-none" style={styles.top}>
        <View pointerEvents="box-none" style={[styles.row, styles.topRow]}>
          <View pointerEvents="box-none" style={styles.statusColumn}>
            {paused ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Đã tạm dừng. Quét tiếp"
                onPress={() => setPaused(false)}
                style={({ pressed }) => [styles.status, styles.resume, pressed && styles.pressed]}
              >
                <Text style={[styles.statusText, styles.underline]}>Đã tạm dừng · Quét tiếp</Text>
              </Pressable>
            ) : (
              <View style={styles.status}>
                <Text
                  style={styles.statusText}
                  accessibilityLabel={status ?? `${mode.label}, ${tracks.length} vật thể`}
                >
                  ● {status ?? `${mode.label} · ${tracks.length} vật thể`}
                </Text>
              </View>
            )}
          </View>
          <Pressable
            onPress={() => setTorchOn((v) => !v)}
            accessibilityRole="switch"
            accessibilityState={{ checked: torchOn }}
            accessibilityLabel="Đèn pin"
            style={({ pressed }) => [
              styles.torch,
              torchOn && styles.selected,
              pressed && styles.pressed,
            ]}
          >
            {({ pressed }) => (
              <>
                <Icon
                  name={torchOn ? 'flashlight' : 'flashlight-off'}
                  color={torchOn && !pressed ? overlay.onControl : overlay.control}
                />
                <Text style={[styles.torchLabel, torchOn && !pressed && styles.selectedText]}>Đèn</Text>
              </>
            )}
          </Pressable>
          <EmergencyButton />
        </View>

        {hasHazards && chips}

        {serverLine ? (
          <Pressable
            onPress={server.refresh}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityHint="Kiểm tra lại kết nối máy chủ"
            style={({ pressed }) => [
              styles.status,
              serverLine.failed && styles.retry,
              pressed && styles.pressed,
            ]}
          >
            <Text
              numberOfLines={1}
              ellipsizeMode="tail"
              style={[styles.serverText, serverLine.failed && styles.underline]}
            >
              {latency ? `${latency} · ` : ''}{serverLine.text}
            </Text>
          </Pressable>
        ) : latency ? (
          <Text numberOfLines={1} style={[styles.status, styles.serverText]}>{latency}</Text>
        ) : null}

        {!hasHazards && (
          <View pointerEvents="none" style={styles.sweepTrack}>
            {scanning && !reduceMotion && (
              <Animated.View
                style={[
                  styles.sweepThumb,
                  {
                    transform: [{
                      translateX: sweep.interpolate({
                        inputRange: [0, 1],
                        outputRange: [0, Math.max(0, viewSize.width - SCAN_SIZE.sweep - 2 * SPACE.sm)],
                      }),
                    }],
                  },
                ]}
              />
            )}
          </View>
        )}
      </View>

      <View pointerEvents="box-none" style={styles.bottom}>
        {hasHazards && (
          <ScrollView
            key={hazardGroups[0]
              ? `${hazardGroups[0].primary.hazards.kinds[0]}:${hazardGroups[0].primary.hazards.entry?.id ?? 'generic'}`
              : 'none'}
            style={[
              styles.hazards,
              { maxHeight: viewSize.height > 0 ? Math.round(viewSize.height * 0.34) : 240 },
            ]}
            contentContainerStyle={styles.hazardList}
            showsVerticalScrollIndicator
            persistentScrollbar
          >
            {hazardGroups.map(({ primary: { track, hazards, name }, count }, index) => (
              <LiveHazardCard
                key={`${hazards.kinds[0]}:${hazards.entry?.id ?? 'generic'}`}
                hazards={hazards}
                name={name}
                count={count}
                index={index}
                total={hazardGroups.length}
                onPress={() => openTrack(track)}
              />
            ))}
          </ScrollView>
        )}

        {optionsOpen && (
          <ScrollView style={styles.options} contentContainerStyle={styles.optionContent}>
            <View accessibilityRole="tablist" style={styles.row}>
              {DOMAIN_MODES.map((item) => {
                const selected = item.key === domain;
                return (
                  <Pressable
                    key={item.key}
                    onPress={() => {
                      setDomain(item.key);
                      resetTracks();
                    }}
                    accessibilityRole="tab"
                    accessibilityState={{ selected }}
                    style={({ pressed }) => [
                      styles.option,
                      selected && styles.selected,
                      pressed && styles.pressed,
                    ]}
                  >
                    {({ pressed }) => (
                      <Text style={[styles.controlText, selected && !pressed && styles.selectedText]}>
                        {item.label}
                      </Text>
                    )}
                  </Pressable>
                );
              })}
            </View>
            <View style={styles.row}>
              <Pressable
                onPress={() => setZoomIndex((i) => (i + 1) % ZOOM_PRESETS.length)}
                accessibilityRole="button"
                accessibilityLabel={`Thu phóng, đang ở ${zoom.label}`}
                style={({ pressed }) => [styles.option, pressed && styles.pressed]}
              >
                <Icon name="magnify" color={overlay.control} />
                <Text style={styles.controlText}>{zoom.label}</Text>
              </Pressable>
              <Pressable
                onPress={() => setPaused((v) => !v)}
                accessibilityRole="button"
                accessibilityLabel={paused ? 'Quét tiếp' : 'Tạm dừng quét'}
                style={({ pressed }) => [styles.option, pressed && styles.pressed]}
              >
                <Icon name={paused ? 'play' : 'pause'} color={overlay.control} />
                <Text style={styles.controlText}>{paused ? 'Quét tiếp' : 'Tạm dừng'}</Text>
              </Pressable>
            </View>
          </ScrollView>
        )}

        <View pointerEvents="box-none" style={[styles.tray, hasHazards && styles.compactTray]}>
          {tracks.length === 0 ? (
            <Text style={styles.hint}>Hướng camera vào vật thể.</Text>
          ) : !hasHazards && chips}
          <View pointerEvents="box-none" style={styles.row}>
            <Pressable
              onPress={pickPhoto}
              disabled={freezing}
              accessibilityRole="button"
              accessibilityLabel="Chọn ảnh từ thư viện"
              style={({ pressed }) => [styles.sideAction, pressed && styles.pressed]}
            >
              <Icon name="image-multiple-outline" color={overlay.control} />
              <Text style={styles.controlText}>Thư viện</Text>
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
              onPress={() => setOptionsOpen((v) => !v)}
              accessibilityRole="button"
              accessibilityLabel="Tuỳ chọn"
              accessibilityState={{ expanded: optionsOpen }}
              style={({ pressed }) => [
                styles.sideAction,
                optionsOpen && styles.selected,
                pressed && styles.pressed,
              ]}
            >
              {({ pressed }) => (
                <>
                  <Icon
                    name="tune-variant"
                    color={optionsOpen && !pressed ? overlay.onControl : overlay.control}
                  />
                  <Text style={[styles.controlText, optionsOpen && !pressed && styles.selectedText]}>
                    Tuỳ chọn
                  </Text>
                </>
              )}
            </Pressable>
          </View>
          <Text style={styles.disclaimer}>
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
  root: { flex: 1, backgroundColor: overlay.onControl },
  row: { flexDirection: 'row', alignItems: 'center', gap: SPACE.sm },
  pressed: { backgroundColor: overlay.pressed },
  selected: { backgroundColor: overlay.control },
  selectedText: { color: overlay.onControl },
  underline: { textDecorationLine: 'underline' },
  top: { marginTop: SPACE.xs, marginHorizontal: SPACE.sm, gap: SPACE.sm },
  topRow: { alignItems: 'flex-start' },
  statusColumn: { flex: 1, minHeight: TOUCH_TARGET_CRITICAL, justifyContent: 'center', gap: SPACE.sm },
  status: {
    justifyContent: 'center',
    backgroundColor: overlay.onControl,
    borderRadius: RADIUS.sm,
    paddingHorizontal: SPACE.sm,
    paddingVertical: SPACE.xs,
  },
  statusText: { ...TYPE.badge, color: overlay.control },
  resume: { minHeight: TOUCH_TARGET_MIN },
  retry: { minHeight: TOUCH_TARGET_MIN },
  serverText: { ...TYPE.overlay, color: overlay.control },
  torch: {
    minWidth: TOUCH_TARGET_CRITICAL,
    minHeight: TOUCH_TARGET_CRITICAL,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: RADIUS.md,
    borderWidth: STROKE.outline,
    borderColor: overlay.control,
    backgroundColor: overlay.onControl,
  },
  torchLabel: { ...TYPE.badge, color: overlay.control },
  sweepTrack: {
    height: SPACE.xs,
    borderRadius: RADIUS.pill,
    backgroundColor: overlay.sweepTrack,
    overflow: 'hidden',
  },
  sweepThumb: {
    width: SCAN_SIZE.sweep,
    height: SPACE.xs,
    borderRadius: RADIUS.pill,
    backgroundColor: overlay.control,
  },
  // Keep the tray fixed and let long warnings use all available space above it.
  bottom: { flex: 1, justifyContent: 'flex-end', marginTop: SPACE.sm, gap: SPACE.sm },
  hazards: { flexGrow: 0, flexShrink: 1, marginHorizontal: SPACE.xs },
  hazardList: { gap: SPACE.sm },
  options: {
    flexGrow: 0,
    flexShrink: 1,
    backgroundColor: overlay.onControl,
    borderRadius: RADIUS.md,
  },
  optionContent: { padding: SPACE.sm, gap: SPACE.sm },
  option: {
    flex: 1,
    minHeight: TOUCH_TARGET_MIN,
    alignSelf: 'stretch',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACE.xs,
    borderRadius: RADIUS.sm,
    borderWidth: STROKE.outline,
    borderColor: overlay.control,
  },
  tray: { flexShrink: 0, backgroundColor: overlay.onControl, padding: SPACE.sm, gap: SPACE.sm },
  compactTray: { paddingVertical: SPACE.xs, gap: SPACE.xs },
  chipScroll: { flexGrow: 0, flexShrink: 0 },
  hint: { ...TYPE.body, color: overlay.control, textAlign: 'center' },
  chips: { gap: SPACE.sm },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACE.xs,
    minHeight: TOUCH_TARGET_MIN,
    paddingHorizontal: SPACE.sm,
    borderRadius: RADIUS.pill,
    borderWidth: STROKE.strong,
  },
  chipPressed: { borderColor: overlay.control },
  sideAction: {
    flex: 1,
    minHeight: TOUCH_TARGET_CRITICAL,
    borderRadius: RADIUS.md,
    borderWidth: STROKE.outline,
    borderColor: overlay.control,
    alignItems: 'center',
    justifyContent: 'center',
  },
  controlText: { ...TYPE.segment, flexShrink: 1, color: overlay.control, textAlign: 'center' },
  shutter: {
    width: SCAN_SIZE.shutter,
    height: SCAN_SIZE.shutter,
    borderRadius: RADIUS.pill,
    borderWidth: SPACE.xs,
    borderColor: overlay.control,
    alignItems: 'center',
    justifyContent: 'center',
  },
  shutterCore: {
    width: SCAN_SIZE.shutterCore, height: SCAN_SIZE.shutterCore,
    borderRadius: RADIUS.pill, backgroundColor: overlay.control,
  },
  compactShutter: { width: SCAN_SIZE.shutterCore, height: SCAN_SIZE.shutterCore },
  compactCore: { width: TOUCH_TARGET_MIN, height: TOUCH_TARGET_MIN },
  disclaimer: { ...TYPE.caption, flexShrink: 0, color: overlay.control, textAlign: 'center' },
});
