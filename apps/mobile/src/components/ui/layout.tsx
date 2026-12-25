import React from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { useNavigation } from '../../navigation/navigation';
import { useAppStore } from '../../state/app-store';
import {
  RADIUS,
  SPACE,
  TOUCH_TARGET_MIN,
  TYPE,
  getPalette,
  type OutdoorPalette,
} from '../../theme/outdoor-theme';
import { EmergencyButton } from './EmergencyButton';

export function usePalette(): OutdoorPalette {
  return getPalette(useAppStore().themeMode);
}

interface ScreenProps {
  title: string;
  subtitle?: string;
  /** Pushed screens show a back button; tab roots do not. */
  back?: boolean;
  /** The 112 button is on by default; only plain settings screens turn it off. */
  emergency?: boolean;
  /** Fixed area below the content, for the main action. */
  footer?: React.ReactNode;
  children: React.ReactNode;
}

export function Screen({
  title,
  subtitle,
  back = false,
  emergency = true,
  footer,
  children,
}: ScreenProps) {
  const palette = usePalette();
  const { pop } = useNavigation();
  return (
    <KeyboardAvoidingView
      style={[styles.fill, { backgroundColor: palette.bg }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={[styles.header, { borderBottomColor: palette.border }]}>
        {back ? (
          <Pressable
            onPress={pop}
            accessibilityRole="button"
            accessibilityLabel="Quay lại"
            hitSlop={4}
            style={({ pressed }) => [
              styles.back,
              { backgroundColor: pressed ? palette.surfaceAlt : 'transparent' },
            ]}
          >
            <Text style={[styles.backGlyph, { color: palette.text }]}>‹</Text>
          </Pressable>
        ) : null}
        <View style={styles.headerText}>
          <Text
            accessibilityRole="header"
            style={[back ? TYPE.section : TYPE.screen, { color: palette.text }]}
          >
            {title}
          </Text>
          {subtitle ? (
            <Text style={[TYPE.caption, { color: palette.textMuted }]}>{subtitle}</Text>
          ) : null}
        </View>
        {emergency ? <EmergencyButton /> : null}
      </View>
      <View style={styles.fill}>{children}</View>
      {footer ? (
        <View
          style={[styles.footer, { backgroundColor: palette.bg, borderTopColor: palette.border }]}
        >
          {footer}
        </View>
      ) : null}
    </KeyboardAvoidingView>
  );
}

export function Card({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const palette = usePalette();
  return (
    <View
      style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.border }, style]}
    >
      {children}
    </View>
  );
}

export function SectionTitle({ children }: { children: React.ReactNode }) {
  const palette = usePalette();
  return (
    <Text accessibilityRole="header" style={[TYPE.section, styles.section, { color: palette.text }]}>
      {children}
    </Text>
  );
}

export function Body({ children, muted = false }: { children: React.ReactNode; muted?: boolean }) {
  const palette = usePalette();
  return (
    <Text style={[TYPE.body, { color: muted ? palette.textMuted : palette.text }]}>{children}</Text>
  );
}

export function Caption({ children }: { children: React.ReactNode }) {
  const palette = usePalette();
  return <Text style={[TYPE.caption, { color: palette.textMuted }]}>{children}</Text>;
}

/** Shared padding for scrollable screen content. */
export const contentStyle: ViewStyle = {
  padding: SPACE.lg,
  gap: SPACE.md,
  paddingBottom: SPACE.xl * 1.5,
};

const styles = StyleSheet.create({
  fill: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACE.sm,
    paddingHorizontal: SPACE.lg,
    paddingVertical: SPACE.sm,
    minHeight: 64,
    borderBottomWidth: 1,
  },
  back: {
    width: TOUCH_TARGET_MIN,
    height: TOUCH_TARGET_MIN,
    marginLeft: -SPACE.md,
    borderRadius: RADIUS.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backGlyph: { fontSize: 36, lineHeight: 40, fontWeight: '500' },
  headerText: { flex: 1 },
  footer: {
    paddingHorizontal: SPACE.lg,
    paddingVertical: SPACE.md,
    borderTopWidth: 1,
    gap: SPACE.sm,
  },
  card: { padding: SPACE.lg, borderRadius: RADIUS.md, borderWidth: 1.5, gap: SPACE.sm },
  section: { marginTop: SPACE.sm },
});
