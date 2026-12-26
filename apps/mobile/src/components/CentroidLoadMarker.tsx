import React, { useEffect, useRef } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import type { CatalogEntry, GearItem, TrackedObjectState } from '@app-sinhton/core';
import { ICON_SIZE, RADIUS, SCAN_OVERLAY, SCAN_SIZE, SPACE, STROKE, TYPE } from '../theme/outdoor-theme';
import { Icon } from './ui/Icon';

interface CentroidLoadMarkerProps {
  reduceMotion: boolean;
  track: TrackedObjectState;
  viewWidth: number;
  viewHeight: number;
  entry?: CatalogEntry;
  gear?: GearItem;
  onPress: (track: TrackedObjectState) => void;
}

const { ring: RING_SIZE, card: CARD_WIDTH } = SCAN_SIZE;
const HALF = RING_SIZE / 2;
const BORDER = SPACE.xs;

function getRingPalette(track: TrackedObjectState, entry?: CatalogEntry) {
  const { marker } = SCAN_OVERLAY;
  if (track.status === 'hazard_alert') return { ...marker.hazard, badge: 'NGUY HIỂM' };
  if (track.status === 'locked_unidentified') return { ...marker.unknown, badge: 'Ngoài từ điển' };
  if (track.status === 'loading') return { ...marker.loading, badge: 'Đang khóa…' };
  if (entry?.isProtected) return { ...marker.protected, badge: 'Sách Đỏ' };
  if (entry?.safetyLabel === 'safe_whitelist') return { ...marker.whitelist, badge: 'Whitelist' };
  if (entry?.safetyLabel === 'caution_lookalike') return { ...marker.lookalike, badge: 'Dễ nhầm' };
  return { ...marker.craft, badge: 'Chế tạo / Đồ' };
}

export function CentroidLoadMarker({
  reduceMotion,
  track,
  viewWidth,
  viewHeight,
  entry,
  gear,
  onPress,
}: CentroidLoadMarkerProps) {
  const anim = useRef(new Animated.Value(track.progress)).current;

  useEffect(() => {
    if (reduceMotion) {
      anim.setValue(track.progress);
      return;
    }
    const animation = Animated.timing(anim, {
      toValue: track.progress,
      duration: track.isLoaded ? 160 : 240,
      useNativeDriver: true,
    });
    animation.start();
    return () => animation.stop();
  }, [anim, reduceMotion, track.progress, track.isLoaded]);

  const colors = getRingPalette(track, entry);

  // Clockwise 2-half arc math starting at 12 o'clock:
  // right arc visible borders (-45..+135 deg) rotate -135 -> +45 as progress goes 0 -> 0.5
  const rightRotate = anim.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: ['-135deg', '45deg', '45deg'],
    extrapolate: 'clamp',
  });
  // left arc visible borders (+135..+315 deg) rotate -135 -> +45 as progress goes 0.5 -> 1
  const leftRotate = anim.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: ['-135deg', '-135deg', '45deg'],
    extrapolate: 'clamp',
  });

  const cx = track.centroidNormX * viewWidth;
  const cy = track.centroidNormY * viewHeight;

  const title =
    track.response.resolution === 'blocked_fungi'
      ? 'NẤM HOANG DÃ'
      : gear
        ? gear.nameVi
        : entry?.commonNameVi ?? (track.status === 'locked_unidentified' ? 'Ngoài từ điển' : 'Đang nhận diện');
  const pct = Math.round(
    (track.isLoaded ? track.smoothedConfidence || track.progress : track.progress) * 100,
  );

  // Clamp floating label card horizontally and flip below centroid near top edge
  const halfCard = CARD_WIDTH / 2;
  const minLeft = SPACE.sm - cx;
  const maxLeft = Math.max(minLeft, viewWidth - SPACE.sm - CARD_WIDTH - cx);
  const cardLeft = Math.max(minLeft, Math.min(maxLeft, -halfCard));
  const showBelow = cy < SCAN_SIZE.flipAt;

  return (
    <Pressable
      onPress={() => onPress(track)}
      accessibilityRole="button"
      style={[
        styles.anchor,
        {
          left: cx - HALF,
          top: cy - HALF,
        },
      ]}
    >
      {/* Dim track circle */}
      <View style={[styles.ringBase, { borderColor: SCAN_OVERLAY.ringBase }]} />

      {/* Right half animated arc (0% -> 50%) */}
      <View style={styles.rightHalf}>
        <Animated.View
          style={[
            styles.rightArc,
            {
              borderTopColor: colors.ring,
              borderRightColor: colors.ring,
              transform: [{ rotate: rightRotate }],
            },
          ]}
        />
      </View>

      {/* Left half animated arc (50% -> 100%) */}
      <View style={styles.leftHalf}>
        <Animated.View
          style={[
            styles.leftArc,
            {
              borderBottomColor: colors.ring,
              borderLeftColor: colors.ring,
              transform: [{ rotate: leftRotate }],
            },
          ]}
        />
      </View>

      {/* Centroid core */}
      <View style={[styles.core, { backgroundColor: colors.bg, borderColor: colors.ring }]}>
        {track.isLoaded ? (
          <View style={[styles.coreDot, { backgroundColor: colors.ring }]} />
        ) : (
          <Text style={styles.loadingPct}>{Math.round(track.progress * 100)}%</Text>
        )}
      </View>

      {/* Floating info pill once loaded */}
      {track.isLoaded ? (
        <View
          style={[
            styles.card,
            {
              left: cardLeft + HALF,
              backgroundColor: colors.bg,
              borderColor: colors.ring,
              ...(showBelow ? { top: RING_SIZE + SPACE.sm } : { bottom: RING_SIZE + SPACE.sm }),
            },
          ]}
        >
          <View style={styles.cardHeader}>
            <Text style={[styles.cardTitle, { color: colors.text }]}>
              {title}
            </Text>
            {track.status !== 'locked_unidentified' ? (
              <Text style={[TYPE.overlay, { color: colors.text }]}>{pct}%</Text>
            ) : null}
          </View>
          {track.status === 'hazard_alert' ? (
            <Text style={[TYPE.badge, { color: colors.text }]}>
              <Icon name="alert" color={colors.text} size={ICON_SIZE.small} /> {colors.badge}
              {'\n'}<Icon name="close-octagon" color={colors.text} size={ICON_SIZE.small} /> Chạm xem cảnh báo
            </Text>
          ) : (
            <Text style={[TYPE.overlay, { color: colors.text }]}>
              {track.status === 'locked_unidentified'
                ? 'Chạm để xem ảnh'
                : `${colors.badge} • ${track.source === 'tier2' ? 'LAN' : 'ONNX'}`}
            </Text>
          )}
        </View>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  anchor: {
    position: 'absolute',
    width: RING_SIZE,
    height: RING_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringBase: {
    position: 'absolute',
    width: RING_SIZE,
    height: RING_SIZE,
    borderRadius: HALF,
    borderWidth: BORDER,
  },
  rightHalf: {
    position: 'absolute',
    left: HALF,
    top: 0,
    width: HALF,
    height: RING_SIZE,
    overflow: 'hidden',
  },
  rightArc: {
    position: 'absolute',
    left: -HALF,
    top: 0,
    width: RING_SIZE,
    height: RING_SIZE,
    borderRadius: HALF,
    borderWidth: BORDER,
    borderBottomColor: 'transparent',
    borderLeftColor: 'transparent',
  },
  leftHalf: {
    position: 'absolute',
    left: 0,
    top: 0,
    width: HALF,
    height: RING_SIZE,
    overflow: 'hidden',
  },
  leftArc: {
    position: 'absolute',
    left: 0,
    top: 0,
    width: RING_SIZE,
    height: RING_SIZE,
    borderRadius: HALF,
    borderWidth: BORDER,
    borderTopColor: 'transparent',
    borderRightColor: 'transparent',
  },
  core: {
    width: SCAN_SIZE.core,
    height: SCAN_SIZE.core,
    borderRadius: RADIUS.pill,
    borderWidth: STROKE.outline,
    alignItems: 'center',
    justifyContent: 'center',
  },
  coreDot: { width: SCAN_SIZE.dot, height: SCAN_SIZE.dot, borderRadius: RADIUS.pill },
  loadingPct: { ...TYPE.overlay, color: SCAN_OVERLAY.marker.loading.text },
  card: {
    position: 'absolute',
    width: CARD_WIDTH,
    borderRadius: RADIUS.sm,
    borderWidth: STROKE.outline,
    padding: SPACE.sm,
    gap: SPACE.xs,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACE.xs,
  },
  cardTitle: { ...TYPE.badge, flex: 1 },
});
