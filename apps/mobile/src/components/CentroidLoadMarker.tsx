import React, { useContext, useEffect, useRef } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import type { CatalogEntry, TrackedObjectState } from '@app-sinhton/core';
import { gearOf, scanTitleVi } from '../features/scan-session/labels';
import { trackHazards } from '../safety/ui-gates';
import {
  RADIUS, SAFETY_BADGE_VI, SAFETY_SHORT_VI, SCAN_OVERLAY, SCAN_SIZE, SHORT_HAZARD_VI,
  SPACE, STROKE, TYPE,
} from '../theme/outdoor-theme';
import { SAFETY_ICON } from './SafetyBadge';
import { Icon, IconFontReady } from './ui/Icon';

interface CentroidLoadMarkerProps {
  reduceMotion: boolean;
  marker: ReturnType<typeof describeTrack>;
  viewWidth: number;
  viewHeight: number;
  showLabel: boolean;
  onPress: (track: TrackedObjectState) => void;
}

const { ring: RING_SIZE, card: CARD_WIDTH } = SCAN_SIZE;
const HALF = RING_SIZE / 2;
const BORDER = SPACE.xs;

type MarkerState = keyof typeof SCAN_OVERLAY.marker;

/** Resolve the tracker once so chips, rings and warnings always describe the same object. */
export function describeTrack(track: TrackedObjectState, entriesById: ReadonlyMap<string, CatalogEntry>) {
  const hazards = trackHazards(track, entriesById);
  const kind = hazards.kinds[0];
  const entry = hazards.entry;
  const fallback = scanTitleVi(track.response, entriesById);
  const name = track.response.resolution === 'blocked_fungi'
    ? fallback
    : entry?.commonNameVi.trim() || gearOf(track.response)?.nameVi;
  let title = name || fallback;
  let state: MarkerState;
  let label: string;
  let shortLabel = '';
  if (kind) {
    state = kind === 'fungi' ? 'prohibited_fungi' : kind;
    label = SHORT_HAZARD_VI[kind];
  } else if (track.status === 'loading') {
    state = 'loading';
    title = `Đang nhận diện ${Math.round(track.progress * 100)}%`;
    label = '';
  } else if (track.status === 'locked_unidentified') {
    state = 'unknown';
    label = 'Chạm để xem ảnh';
  } else {
    state = entry?.safetyLabel ?? 'craft_only';
    label = entry ? SAFETY_BADGE_VI[state].label : 'Đồ dùng / vật liệu';
    if (entry) shortLabel = SAFETY_SHORT_VI[state];
  }
  return {
    track, hazards, state, colors: SCAN_OVERLAY.marker[state], title, name, label, shortLabel,
    accessibilityLabel: [title, label].filter(Boolean).join('. '),
  };
}

export function TrackIcon({ state, size }: { state: MarkerState; size?: number }) {
  const color = SCAN_OVERLAY.marker[state].text;
  const fontReady = useContext(IconFontReady);
  if (state === 'unknown' || state === 'loading') {
    if (!fontReady) {
      return <Text aria-hidden style={[TYPE.action, { color }]}>{state === 'unknown' ? '?' : '…'}</Text>;
    }
    return <Icon name={state === 'unknown' ? 'help' : 'timer-sand'} color={color} size={size} />;
  }
  return <Icon name={SAFETY_ICON[state]} color={color} size={size} />;
}

export function CentroidLoadMarker({
  reduceMotion,
  marker,
  viewWidth,
  viewHeight,
  showLabel,
  onPress,
}: CentroidLoadMarkerProps) {
  const { track, state, colors, title, label, hazards } = marker;
  const hazardous = hazards.kinds.length > 0;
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
      accessibilityLabel={marker.accessibilityLabel}
      style={[
        styles.anchor,
        {
          left: cx - HALF,
          top: cy - HALF,
          zIndex: hazardous ? 30 : track.isLoaded ? 20 : 10,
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
          <TrackIcon state={state} />
        ) : (
          <Text style={styles.loadingPct}>{Math.round(track.progress * 100)}%</Text>
        )}
      </View>

      {/* Floating info pill once loaded */}
      {track.isLoaded && showLabel ? (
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
            <Text style={[styles.cardTitle, hazardous && TYPE.bodyStrong, { color: colors.text }]}>
              {title}
            </Text>
            {!hazardous && state !== 'unknown' ? (
              <Text style={[TYPE.overlay, { color: colors.text }]}>
                {Math.round(track.smoothedConfidence * 100)}%
              </Text>
            ) : null}
          </View>
          <Text style={[hazardous ? TYPE.bodyStrong : TYPE.badge, { color: colors.text }]}>
            {label}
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
    width: SCAN_SIZE.core,
    height: SCAN_SIZE.core,
    borderRadius: RADIUS.pill,
    borderWidth: STROKE.outline,
    alignItems: 'center',
    justifyContent: 'center',
  },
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
