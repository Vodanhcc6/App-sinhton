import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import {
  ICON_SIZE,
  RADIUS,
  SPACE,
  STROKE,
  TOUCH_TARGET_CRITICAL,
  TOUCH_TARGET_MIN,
  TYPE,
} from '../../theme/outdoor-theme';
import { usePalette } from '../../theme/use-palette';
import { Icon, IconButton, type IconName } from './Icon';

export function ListGroup({ children }: { children: React.ReactNode }) {
  const rows = React.Children.toArray(children);
  if (!rows.length) return null;
  return (
    <View>
      {React.Children.map(rows, (child, index) => (
        <ListGroupItem index={index} count={rows.length}>{child}</ListGroupItem>
      ))}
    </View>
  );
}

/** FlatList cells draw only their portion of the shared outline. */
export function ListGroupItem({
  index,
  count,
  inset = SPACE.md,
  children,
}: {
  index: number;
  count: number;
  inset?: number;
  children: React.ReactNode;
}) {
  const palette = usePalette();
  return (
    <View
      style={[
        styles.surface,
        { backgroundColor: palette.surface, borderColor: palette.border },
        index === 0 && styles.first,
        index === count - 1 && styles.last,
      ]}
    >
      {index > 0 && (
        <View style={[styles.separator, { marginLeft: inset, backgroundColor: palette.border }]} />
      )}
      {children}
    </View>
  );
}

interface ListRowProps {
  title: string;
  /** A compact badge and a short fact, wrapping together below the title. */
  meta?: { badge?: React.ReactElement; text: string };
  subtitle?: string;
  icon?: IconName;
  onPress: () => void;
  selected?: boolean;
  busy?: boolean;
  disabled?: boolean;
  children?: React.ReactNode;
}

export function ListRow({
  title, meta, subtitle, icon, onPress, selected = false, busy = false, disabled = false, children,
}: ListRowProps) {
  const palette = usePalette();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      disabled={disabled || busy}
      accessibilityState={{ selected, busy, disabled: disabled || busy }}
      style={({ pressed }) => [
        styles.row,
        styles.listRow,
        pressed && { backgroundColor: palette.surfaceAlt },
      ]}
    >
      {icon && <Icon name={icon} color={palette.textMuted} />}
      <View style={styles.body}>
        <Text style={[TYPE.bodyStrong, { color: palette.text }]}>{title}</Text>
        {meta ? (
          <View style={styles.meta}>
            {meta.badge}
            <Text style={[TYPE.body, styles.fact, { color: palette.textMuted }]}>{meta.text}</Text>
          </View>
        ) : null}
        {subtitle ? (
          <Text style={[TYPE.caption, { color: palette.textMuted }]}>{subtitle}</Text>
        ) : null}
        {children}
      </View>
      {busy ? (
        <ActivityIndicator color={palette.accent} />
      ) : (
        <Icon
          name={selected ? 'check' : 'chevron-right'}
          color={selected ? palette.accent : palette.textMuted}
        />
      )}
    </Pressable>
  );
}

interface ToggleProps {
  label: string;
  checked: boolean;
  onToggle: () => void;
}

export function SwitchRow({ label, description, checked, onToggle }: ToggleProps & {
  description: string;
}) {
  const palette = usePalette();
  return (
    <Pressable
      onPress={onToggle}
      accessibilityRole="switch"
      accessibilityState={{ checked }}
      accessibilityLabel={label}
      accessibilityHint={description}
      style={({ pressed }) => [styles.row, pressed && { backgroundColor: palette.surfaceAlt }]}
    >
      <View style={styles.body}>
        <Text style={[TYPE.bodyStrong, { color: palette.text }]}>{label}</Text>
        <Text style={[TYPE.caption, { color: palette.textMuted }]}>{description}</Text>
      </View>
      <View pointerEvents="none" aria-hidden importantForAccessibility="no-hide-descendants">
        <Switch
          accessible={false}
          value={checked}
          trackColor={{ true: palette.accent, false: palette.borderStrong }}
          thumbColor={checked ? palette.accentText : palette.surface}
        />
      </View>
    </Pressable>
  );
}

interface CheckRowProps extends ToggleProps {
  tone?: 'neutral' | 'caution';
  onInfo?: () => void;
  warning?: string;
}

export function CheckRow({
  label,
  checked,
  onToggle,
  tone = 'neutral',
  onInfo,
  warning,
}: CheckRowProps) {
  const palette = usePalette();
  const caution = tone === 'caution';
  const checkbox = (
    <Pressable
      onPress={onToggle}
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      accessibilityLabel={label}
      style={({ pressed }) => [
        styles.row,
        onInfo ? styles.gearCheck : styles.check,
        !onInfo && {
          backgroundColor: caution ? palette.bg : palette.surface,
          borderColor: checked ? palette.accent : caution ? palette.cautionBorder : palette.border,
        },
        pressed && { backgroundColor: palette.surfaceAlt },
      ]}
    >
      <View
        style={[
          styles.box,
          {
            borderColor: checked ? palette.accent : palette.borderStrong,
            backgroundColor: checked ? palette.accent : 'transparent',
          },
        ]}
      >
        {checked && <Icon name="check" color={palette.accentText} size={ICON_SIZE.small} />}
      </View>
      <Text style={[styles.label, caution ? TYPE.field : TYPE.bodyStrong, { color: palette.text }]}>
        {label}
      </Text>
    </Pressable>
  );
  if (!onInfo) return checkbox;
  return (
    <>
      <View style={styles.gear}>
        {checkbox}
        <IconButton icon="information-outline" label={`Thông tin về ${label}`} onPress={onInfo} />
      </View>
      {warning && (
        <Text style={[
          TYPE.bodyStrong,
          styles.warning,
          { color: palette.cautionText, backgroundColor: palette.cautionBg },
        ]}>
          {warning}
        </Text>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  surface: {
    borderLeftWidth: STROKE.outline,
    borderRightWidth: STROKE.outline,
    paddingVertical: SPACE.xs,
    overflow: 'hidden',
  },
  first: {
    borderTopWidth: STROKE.outline,
    borderTopLeftRadius: RADIUS.md,
    borderTopRightRadius: RADIUS.md,
  },
  last: {
    borderBottomWidth: STROKE.outline,
    borderBottomLeftRadius: RADIUS.md,
    borderBottomRightRadius: RADIUS.md,
  },
  separator: { height: STROKE.separator, marginTop: -SPACE.xs, marginBottom: SPACE.xs },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACE.sm,
    minHeight: TOUCH_TARGET_MIN,
    paddingHorizontal: SPACE.md,
    paddingVertical: SPACE.xs,
  },
  listRow: { minHeight: TOUCH_TARGET_CRITICAL, paddingVertical: SPACE.sm },
  meta: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: SPACE.sm },
  fact: { maxWidth: '100%' },
  body: { flex: 1, gap: SPACE.xs },
  label: { flex: 1 },
  check: {
    minHeight: TOUCH_TARGET_CRITICAL,
    paddingVertical: SPACE.md,
    borderRadius: RADIUS.md,
    borderWidth: STROKE.outline,
  },
  box: {
    width: ICON_SIZE.box,
    height: ICON_SIZE.box,
    borderRadius: RADIUS.sm,
    borderWidth: STROKE.strong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  gear: { flexDirection: 'row', gap: SPACE.sm, alignItems: 'center', paddingRight: SPACE.xs },
  gearCheck: { flex: 1, paddingRight: 0 },
  warning: { marginHorizontal: SPACE.md, padding: SPACE.sm, borderRadius: RADIUS.sm },
});
