import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { ICON_SIZE, RADIUS, SPACE, STROKE, TYPE, type OutdoorPalette } from '../../theme/outdoor-theme';
import { Button } from './controls';
import { Icon, type IconName } from './Icon';
import { usePalette } from '../../theme/use-palette';

export type BannerTone = 'danger' | 'fungi' | 'protected' | 'caution' | 'safe' | 'craft' | 'neutral';

export function toneColors(palette: OutdoorPalette, tone: BannerTone) {
  switch (tone) {
    case 'danger':
      return { bg: palette.dangerBg, border: palette.dangerBorder, text: palette.dangerText };
    case 'fungi':
      return { bg: palette.fungiBg, border: palette.fungiBorder, text: palette.fungiText };
    case 'protected':
      return {
        bg: palette.protectedBg,
        border: palette.protectedBorder,
        text: palette.protectedText,
      };
    case 'caution':
      return { bg: palette.cautionBg, border: palette.cautionBorder, text: palette.cautionText };
    case 'safe':
      return { bg: palette.safeBg, border: palette.safeBorder, text: palette.safeText };
    case 'craft':
      return { bg: palette.craftBg, border: palette.craftBorder, text: palette.craftText };
    case 'neutral':
      return { bg: palette.surface, border: palette.border, text: palette.text };
  }
}

interface BannerProps {
  tone: BannerTone;
  title?: string;
  titleIcon?: IconName;
  /** Plain lines; shown as bullets when there is more than one. */
  lines?: readonly string[];
  /** 22sp+ heading, for hard-block warnings. */
  prominent?: boolean;
  /** Interrupts the screen reader as soon as the banner appears. */
  assertive?: boolean;
  children?: React.ReactNode;
}

export function Banner({
  tone,
  title,
  titleIcon,
  lines = [],
  prominent = false,
  assertive = false,
  children,
}: BannerProps) {
  const colors = toneColors(usePalette(), tone);
  const heading = title ? (
    <Text style={[prominent ? TYPE.warning : TYPE.section, titleIcon && styles.title, { color: colors.text }]}>
      {title}
    </Text>
  ) : null;
  return (
    <View
      accessibilityLiveRegion={assertive ? 'assertive' : 'none'}
      style={[
        styles.banner,
        {
          backgroundColor: colors.bg,
          borderColor: colors.border,
          borderWidth: prominent ? STROKE.prominent : STROKE.outline,
        },
      ]}
    >
      {titleIcon && heading ? (
        <View style={styles.heading}>
          <View style={[styles.icon, { backgroundColor: colors.text }]}>
            <Icon name={titleIcon} color={colors.bg} size={ICON_SIZE.box} />
          </View>
          {heading}
        </View>
      ) : heading}
      {lines.map((line, i) => (
        <Text key={i} style={[TYPE.body, { color: colors.text }]}>
          {lines.length > 1 ? `• ${line}` : line}
        </Text>
      ))}
      {children}
    </View>
  );
}

export function EmptyState({
  title,
  body,
  actions = [],
}: {
  title: string;
  body: string;
  actions?: Array<{ label: string; onPress: () => void }>;
}) {
  const palette = usePalette();
  return (
    <View style={styles.empty}>
      <Text style={[TYPE.section, styles.center, { color: palette.text }]}>{title}</Text>
      <Text style={[TYPE.body, styles.center, { color: palette.textMuted }]}>{body}</Text>
      {actions.map((a, i) => (
        <Button
          key={a.label}
          label={a.label}
          onPress={a.onPress}
          tone={i === 0 ? 'primary' : 'secondary'}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  banner: { padding: SPACE.lg, borderRadius: RADIUS.md, gap: SPACE.sm },
  heading: { flexDirection: 'row', gap: SPACE.sm, alignItems: 'flex-start' },
  title: { flex: 1 },
  icon: { padding: SPACE.xs, borderRadius: RADIUS.sm },
  empty: { paddingVertical: SPACE.xl, gap: SPACE.md },
  center: { textAlign: 'center' },
});
