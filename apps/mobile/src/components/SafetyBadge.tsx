import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { SafetyLabel } from '@app-sinhton/core';
import type { OutdoorPalette } from '../theme/outdoor-theme';
import { SAFETY_LABEL_VI } from '../theme/outdoor-theme';

interface SafetyBadgeProps {
  safetyLabel: SafetyLabel;
  isProtected?: boolean;
  palette: OutdoorPalette;
  compact?: boolean;
}

export function SafetyBadge({
  safetyLabel,
  isProtected,
  palette,
  compact = false,
}: SafetyBadgeProps) {
  let bg = palette.craftBg;
  let border = palette.craftBorder;
  let textColor = palette.craftText;
  let label = SAFETY_LABEL_VI[safetyLabel] ?? safetyLabel;

  if (isProtected) {
    bg = palette.protectedBg;
    border = palette.protectedBorder;
    textColor = palette.protectedText;
    label = 'BẢO TỒN • KHÔNG THU HÁI';
  } else if (safetyLabel === 'safe_whitelist') {
    bg = palette.safeBg;
    border = palette.safeBorder;
    textColor = palette.safeText;
  } else if (safetyLabel === 'caution_lookalike') {
    bg = palette.cautionBg;
    border = palette.cautionBorder;
    textColor = palette.cautionText;
  } else if (safetyLabel === 'toxic' || safetyLabel === 'prohibited_fungi') {
    bg = palette.dangerBg;
    border = palette.dangerBorder;
    textColor = palette.dangerText;
  }

  return (
    <View
      style={[
        styles.badge,
        {
          backgroundColor: bg,
          borderColor: border,
          paddingVertical: compact ? 3 : 5,
          paddingHorizontal: compact ? 8 : 10,
        },
      ]}
    >
      <Text style={[styles.text, { color: textColor, fontSize: compact ? 12 : 13 }]}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    borderWidth: 1.5,
    borderRadius: 999,
  },
  text: {
    fontWeight: '700',
    letterSpacing: 0.2,
  },
});
