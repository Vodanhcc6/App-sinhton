import React, { useContext } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { SafetyLabel } from '@app-sinhton/core';
import {
  ICON_SIZE, RADIUS, SAFETY_BADGE_VI, SAFETY_SHORT_VI, SPACE, STROKE, TYPE,
} from '../theme/outdoor-theme';
import { Icon, toneColors, usePalette, type BannerTone, type IconName } from './ui';
import { IconFontReady } from './ui/Icon';

export const SAFETY_ICON: Record<SafetyLabel | 'protected', IconName> = {
  safe_whitelist: 'shield-check',
  craft_only: 'wrench',
  caution_lookalike: 'alert',
  toxic: 'close-octagon',
  prohibited_fungi: 'cancel',
  protected: 'leaf',
};

const TONE: Record<SafetyLabel | 'protected', BannerTone> = {
  safe_whitelist: 'safe',
  craft_only: 'craft',
  caution_lookalike: 'caution',
  toxic: 'danger',
  prohibited_fungi: 'fungi',
  protected: 'protected',
};

interface SafetyBadgeProps {
  safetyLabel: SafetyLabel;
  isProtected?: boolean;
  compact?: boolean;
}

/** Triple-coded safety label: colour + geometric symbol + uppercase text. */
export function SafetyBadge({ safetyLabel, isProtected = false, compact = false }: SafetyBadgeProps) {
  const palette = usePalette();
  const kind = isProtected ? 'protected' : safetyLabel;
  const colors = toneColors(palette, TONE[kind]);
  const fontReady = useContext(IconFontReady);
  const { label, symbol } = SAFETY_BADGE_VI[kind];
  return (
    <View
      accessible
      accessibilityLabel={label}
      style={[styles.badge, { backgroundColor: colors.bg, borderColor: colors.border }]}
    >
      {fontReady ? (
        <Icon name={SAFETY_ICON[kind]} color={colors.text} size={ICON_SIZE.small} />
      ) : (
        <Text aria-hidden style={[TYPE.bodyStrong, { color: colors.text }]}>{symbol}</Text>
      )}
      <Text style={[TYPE.badge, styles.text, { color: colors.text }]}>
        {compact ? SAFETY_SHORT_VI[kind] : label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    maxWidth: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACE.xs,
    borderWidth: STROKE.outline,
    borderRadius: RADIUS.sm,
    paddingVertical: SPACE.xs,
    paddingHorizontal: SPACE.sm,
  },
  text: { flexShrink: 1 },
});
