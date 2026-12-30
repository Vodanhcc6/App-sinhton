import React from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import type { HazardKind, trackHazards } from '../safety/ui-gates';
import {
  ICON_SIZE, RADIUS, SCAN_OVERLAY, SCAN_SIZE, SHORT_HAZARD_VI, SPACE, STROKE, TYPE,
} from '../theme/outdoor-theme';
import { SAFETY_ICON } from './SafetyBadge';
import { Icon } from './ui/Icon';

const ACTION_VI: Record<HazardKind, string> = {
  toxic: 'Không chạm, không nếm.',
  fungi: 'Không chạm, không hái, không ăn.',
  protected: 'Loài bảo tồn, không hái hay chặt.',
};

function HazardTape() {
  const { width } = useWindowDimensions();
  const stripes = Math.ceil(width / (2 * SPACE.md)) + 1;
  return (
    <View
      pointerEvents="none"
      aria-hidden
      importantForAccessibility="no-hide-descendants"
      style={styles.tape}
    >
      {Array.from({ length: stripes }, (_, i) => <View key={i} style={styles.stripe} />)}
    </View>
  );
}

interface LiveHazardCardProps {
  hazards: ReturnType<typeof trackHazards>;
  name?: string;
  count?: number;
  index: number;
  total: number;
  onPress: () => void;
}

export function LiveHazardCard({ hazards, name, count = 1, index, total, onPress }: LiveHazardCardProps) {
  const [kind, ...additional] = hazards.kinds;
  if (!kind) return null;

  const { bg, text } = SCAN_OVERLAY.hazardCard[kind];
  const icon = SAFETY_ICON[kind === 'fungi' ? 'prohibited_fungi' : kind];
  const identity = hazards.isCertain
    ? name && `${name}.`
    : name ? `Có thể là ${name}, hãy coi như nguy hiểm.` : 'Hãy coi như nguy hiểm.';
  const message = [identity, ACTION_VI[kind], ...additional.map((k) => SHORT_HAZARD_VI[k])]
    .filter(Boolean).join(' ');
  const headline = count > 1 ? `${SHORT_HAZARD_VI[kind]} (${count} điểm)` : SHORT_HAZARD_VI[kind];

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLiveRegion="assertive"
      onPress={onPress}
      style={[styles.card, { backgroundColor: bg, borderColor: text }]}
    >
      {({ pressed }) => (
        <>
          {kind !== 'protected' && <HazardTape />}
          <View style={styles.content}>
            <View style={styles.row}>
              <View style={[styles.icon, { backgroundColor: text }]}>
                <Icon name={icon} color={bg} size={ICON_SIZE.box} />
              </View>
              <Text style={[styles.headline, { color: text }]}>{headline}</Text>
              {total > 1 && <Text style={[TYPE.bodyStrong, { color: text }]}>{index + 1}/{total}</Text>}
            </View>
            <Text textBreakStrategy="balanced" style={[TYPE.bodyStrong, { color: text }]}>
              {message}{' '}
              <Text style={[styles.link, pressed && { backgroundColor: text, color: bg }]}>
                Xem cảnh báo ›
              </Text>
            </Text>
          </View>
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexShrink: 0,
    overflow: 'hidden',
    borderRadius: RADIUS.md,
    borderWidth: STROKE.prominent,
  },
  tape: {
    height: SCAN_SIZE.tape,
    backgroundColor: SCAN_OVERLAY.tape.light,
    flexDirection: 'row',
    gap: SPACE.md,
    overflow: 'hidden',
  },
  stripe: {
    width: SPACE.md,
    backgroundColor: SCAN_OVERLAY.tape.dark,
    transform: [{ skewX: '-35deg' }],
  },
  content: { paddingVertical: SPACE.xs, paddingHorizontal: SPACE.sm, gap: SPACE.xs },
  row: { flexDirection: 'row', alignItems: 'center', gap: SPACE.sm },
  icon: {
    width: SCAN_SIZE.core,
    height: SCAN_SIZE.core,
    borderRadius: RADIUS.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headline: { ...TYPE.warning, flex: 1 },
  link: { textDecorationLine: 'underline' },
});
