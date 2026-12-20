import React, { useEffect, useRef } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import type { CatalogEntry, GearItem, TrackedObjectState } from '@app-sinhton/core';

interface CentroidLoadMarkerProps {
  track: TrackedObjectState;
  viewWidth: number;
  viewHeight: number;
  entry?: CatalogEntry;
  gear?: GearItem;
  onPress: (track: TrackedObjectState) => void;
}

const RING_SIZE = 54;
const HALF = RING_SIZE / 2;
const BORDER = 4;
const CARD_WIDTH = 166;

function getRingPalette(track: TrackedObjectState, entry?: CatalogEntry) {
  if (track.status === 'hazard_alert') {
    return { ring: '#EF4444', bg: 'rgba(69,10,10,0.95)', text: '#FFFFFF', border: '#F87171', badge: '⚠ NGUY HIỂM' };
  }
  if (track.status === 'locked_unidentified') {
    return { ring: '#94A3B8', bg: 'rgba(15,23,42,0.9)', text: '#E2E8F0', border: '#94A3B8', badge: 'Ngoài từ điển' };
  }
  if (track.status === 'loading') {
    return { ring: '#FBBF24', bg: 'rgba(5,10,7,0.88)', text: '#FDE68A', border: '#FBBF24', badge: 'Đang khóa…' };
  }
  if (entry?.isProtected) {
    return { ring: '#F472B6', bg: 'rgba(59,17,40,0.94)', text: '#FBCFE8', border: '#F472B6', badge: 'Sách Đỏ' };
  }
  if (entry?.safetyLabel === 'safe_whitelist') {
    return { ring: '#34D399', bg: 'rgba(6,50,34,0.94)', text: '#ECFDF5', border: '#34D399', badge: 'Whitelist' };
  }
  if (entry?.safetyLabel === 'caution_lookalike') {
    return { ring: '#FBBF24', bg: 'rgba(59,40,5,0.94)', text: '#FEF3C7', border: '#FBBF24', badge: 'Dễ nhầm' };
  }
  return { ring: '#38BDF8', bg: 'rgba(12,43,59,0.94)', text: '#E0F2FE', border: '#38BDF8', badge: 'Chế tạo / Đồ' };
}

/**
 * Pure React Native circular progress ring anchored at a detected object's centroid.
 * Animates a 2-half clipped arc smoothly from 0% -> 100% (`useNativeDriver: true`),
 * then pops a tappable Vietnamese label card once locked.
 */
export function CentroidLoadMarker({
  track,
  viewWidth,
  viewHeight,
  entry,
  gear,
  onPress,
}: CentroidLoadMarkerProps) {
  const anim = useRef(new Animated.Value(track.progress)).current;

  useEffect(() => {
    Animated.timing(anim, {
      toValue: track.progress,
      duration: track.isLoaded ? 160 : 240,
      useNativeDriver: true,
    }).start();
  }, [anim, track.progress, track.isLoaded]);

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
  const minLeft = 10 - cx;
  const maxLeft = Math.max(minLeft, viewWidth - 10 - CARD_WIDTH - cx);
  const cardLeft = Math.max(minLeft, Math.min(maxLeft, -halfCard));
  const showBelow = cy < 170;

  return (
    <Pressable
      onPress={() => onPress(track)}
      hitSlop={10}
      style={[
        styles.anchor,
        {
          left: cx - HALF,
          top: cy - HALF,
        },
      ]}
    >
      {/* Dim track circle */}
      <View style={[styles.ringBase, { borderColor: 'rgba(255,255,255,0.28)' }]} />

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
              borderColor: colors.border,
              ...(showBelow ? { top: RING_SIZE + 6 } : { bottom: RING_SIZE + 6 }),
            },
          ]}
        >
          <View style={styles.cardHeader}>
            <Text style={[styles.cardTitle, { color: colors.text }]} numberOfLines={1}>
              {title}
            </Text>
            {track.status !== 'locked_unidentified' ? (
              <Text style={[styles.cardPct, { color: colors.ring }]}>{pct}%</Text>
            ) : null}
          </View>
          <Text style={[styles.cardMeta, { color: colors.text }]} numberOfLines={1}>
            {track.status === 'hazard_alert'
              ? '⛔ Chạm xem cảnh báo (112)'
              : track.status === 'locked_unidentified'
                ? 'Chạm chụp/đối chiếu máy chủ'
                : `${colors.badge} • ${track.source === 'tier2' ? 'LAN' : 'ONNX'}`}
          </Text>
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
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  coreDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  loadingPct: {
    color: '#FDE68A',
    fontSize: 10,
    fontWeight: '900',
  },
  card: {
    position: 'absolute',
    width: CARD_WIDTH,
    borderRadius: 10,
    borderWidth: 1.5,
    paddingHorizontal: 9,
    paddingVertical: 6,
    shadowColor: '#000',
    shadowOpacity: 0.45,
    shadowRadius: 6,
    elevation: 6,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
  },
  cardTitle: {
    flex: 1,
    fontSize: 13,
    fontWeight: '900',
  },
  cardPct: {
    fontSize: 12,
    fontWeight: '900',
  },
  cardMeta: {
    fontSize: 11,
    opacity: 0.9,
    marginTop: 1,
  },
});
