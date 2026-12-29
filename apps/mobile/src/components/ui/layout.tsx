import React from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { useNavigation } from '../../navigation/navigation';
import {
  RADIUS,
  SPACE,
  STROKE,
  TOUCH_TARGET_MIN,
  TYPE,
} from '../../theme/outdoor-theme';
import { usePalette } from '../../theme/use-palette';
import { EmergencyButton } from './EmergencyButton';
import { IconButton, type IconAction } from './Icon';

interface ScreenProps {
  title: string;
  subtitle?: string;
  /** Pushed screens show a back button; tab roots do not. */
  back?: boolean;
  /** The 112 button is on by default; only plain settings screens turn it off. */
  emergency?: boolean;
  actions?: readonly IconAction[];
  /** Fixed area below the content, for the main action. */
  footer?: React.ReactNode;
  children: React.ReactNode;
}

export function Screen({
  title,
  subtitle,
  back = false,
  emergency = true,
  actions = [],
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
          <View style={styles.back}>
            <IconButton icon="arrow-left" label="Quay lại" onPress={pop} />
          </View>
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
        {actions.map((action) => <IconButton key={action.icon} {...action} />)}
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
  gap: SPACE.lg,
  paddingBottom: SPACE.xl * 1.5,
};

export const groupStyle: ViewStyle = { gap: SPACE.xl };
export const listContentStyle: ViewStyle = { ...contentStyle, gap: 0 };
export const listHeaderStyle: ViewStyle = { gap: SPACE.lg, marginBottom: SPACE.lg };

const styles = StyleSheet.create({
  fill: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACE.sm,
    paddingHorizontal: SPACE.lg,
    paddingVertical: SPACE.sm,
    minHeight: TOUCH_TARGET_MIN + SPACE.sm * 2,
    borderBottomWidth: STROKE.separator,
  },
  back: { marginLeft: -SPACE.md },
  headerText: { flex: 1 },
  footer: {
    paddingHorizontal: SPACE.lg,
    paddingVertical: SPACE.md,
    borderTopWidth: STROKE.separator,
    gap: SPACE.sm,
  },
  card: { padding: SPACE.lg, borderRadius: RADIUS.md, borderWidth: STROKE.outline, gap: SPACE.sm },
  section: { marginTop: SPACE.xl - SPACE.lg },
});
