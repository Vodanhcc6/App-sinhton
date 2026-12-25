import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { SafetyLabel } from '@app-sinhton/core';
import { SAFETY_BADGE_VI } from '../theme/outdoor-theme';
import { toneColors, usePalette, type BannerTone } from './ui';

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
}

/** Triple-coded safety label: colour + geometric symbol + uppercase text. */
export function SafetyBadge({ safetyLabel, isProtected = false }: SafetyBadgeProps) {
  const palette = usePalette();
  const kind = isProtected ? 'protected' : safetyLabel;
  const colors = toneColors(palette, TONE[kind]);
  const { symbol, label } = SAFETY_BADGE_VI[kind];
  return (
    <View
      accessible
      accessibilityLabel={label}
      style={[styles.badge, { backgroundColor: colors.bg, borderColor: colors.border }]}
    >
      <Text style={[styles.text, { color: colors.text }]}>
        {symbol} {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    borderWidth: 1.5,
    borderRadius: 8,
    paddingVertical: 4,
    paddingHorizontal: 10,
  },
  text: { fontSize: 14, lineHeight: 19, fontWeight: '700' },
});
