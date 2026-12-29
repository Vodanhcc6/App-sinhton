import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';
import {
  RADIUS,
  SPACE,
  STROKE,
  TOUCH_TARGET_CRITICAL,
  TOUCH_TARGET_MIN,
  TYPE,
} from '../../theme/outdoor-theme';
import { usePalette } from '../../theme/use-palette';
import { Icon, IconButton, type IconName } from './Icon';
import { CheckRow } from './rows';

interface ButtonProps {
  icon?: IconName;
  label: string;
  onPress: () => void;
  tone?: 'primary' | 'secondary' | 'danger' | 'emergency';
  /** 56dp, for critical field actions. */
  large?: boolean;
  disabled?: boolean;
  loading?: boolean;
  grow?: boolean;
}

export function Button({
  icon,
  label,
  onPress,
  tone = 'primary',
  large = false,
  disabled = false,
  loading = false,
  grow = false,
}: ButtonProps) {
  const palette = usePalette();
  const inactive = disabled || loading;
  const colors = {
    primary: { bg: palette.accent, border: palette.accent, text: palette.accentText },
    secondary: { bg: palette.surface, border: palette.borderStrong, text: palette.text },
    danger: { bg: palette.dangerBg, border: palette.dangerBorder, text: palette.dangerText },
    emergency: {
      bg: palette.emergencyBg,
      border: palette.emergencyBg,
      text: palette.emergencyText,
    },
  }[tone];
  const shown = disabled
    ? { bg: palette.surfaceAlt, border: palette.border, text: palette.textMuted }
    : colors;
  return (
    <Pressable
      onPress={onPress}
      disabled={inactive}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: inactive, busy: loading }}
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor: shown.bg,
          borderColor: shown.border,
          minHeight: large ? TOUCH_TARGET_CRITICAL : TOUCH_TARGET_MIN,
          opacity: pressed ? 0.8 : 1,
        },
        grow ? styles.grow : null,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={shown.text} />
      ) : icon ? (
        <View style={styles.buttonContent}>
          <Icon name={icon} color={shown.text} />
          <Text style={[TYPE.action, styles.buttonLabel, { color: shown.text }]}>{label}</Text>
        </View>
      ) : (
        <Text style={[TYPE.action, styles.center, { color: shown.text }]}>{label}</Text>
      )}
    </Pressable>
  );
}

interface ChipProps {
  label: string;
  selected: boolean;
  onPress: () => void;
  tab?: boolean;
}

export function Chip({ label, selected, onPress, tab = false }: ChipProps) {
  const palette = usePalette();
  const { width } = useWindowDimensions();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole={tab ? 'tab' : 'button'}
      accessibilityState={{ selected }}
      style={({ pressed }) => [
        styles.chip,
        {
          maxWidth: width - SPACE.lg * 2,
          backgroundColor: pressed ? palette.surfaceAlt : selected ? palette.accent : palette.surface,
          borderColor: selected ? palette.accent : palette.border,
        },
      ]}
    >
      {({ pressed }) => (
        <Text style={[TYPE.chip, { color: selected && !pressed ? palette.accentText : palette.text }]}>
          {label}
        </Text>
      )}
    </Pressable>
  );
}

export interface Option<K extends string> {
  key: K;
  label: string;
}

interface OptionGroupProps<K extends string> {
  options: ReadonlyArray<Option<K>>;
  value: K;
  onChange: (key: K) => void;
}

/** One horizontally scrolling row of filter chips. */
export function ChipRow<K extends string>({ options, value, onChange }: OptionGroupProps<K>) {
  return (
    <ScrollView
      horizontal
      accessibilityRole="tablist"
      showsHorizontalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      style={styles.chipRow}
      contentContainerStyle={styles.chipRowContent}
    >
      {options.map((o) => (
        <Chip
          key={o.key}
          tab
          label={o.label}
          selected={o.key === value}
          onPress={() => onChange(o.key)}
        />
      ))}
    </ScrollView>
  );
}

export function SegmentedControl<K extends string>({
  options,
  value,
  onChange,
}: OptionGroupProps<K>) {
  const palette = usePalette();
  return (
    <View
      accessibilityRole="tablist"
      style={[styles.segments, { backgroundColor: palette.surfaceAlt }]}
    >
      {options.map((o) => {
        const selected = o.key === value;
        return (
          <Pressable
            key={o.key}
            onPress={() => onChange(o.key)}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            style={({ pressed }) => [
              styles.segment,
              { backgroundColor: pressed ? palette.bg : selected ? palette.accent : 'transparent' },
            ]}
          >
            {({ pressed }) => (
              <Text style={[
                TYPE.segment,
                styles.center,
                { color: selected && !pressed ? palette.accentText : palette.text },
              ]}>
                {o.label}
              </Text>
            )}
          </Pressable>
        );
      })}
    </View>
  );
}

export function SearchField({
  value,
  onChange,
  placeholder,
  autoFocus,
}: {
  value: string;
  onChange: (text: string) => void;
  placeholder: string;
  autoFocus?: boolean;
}) {
  const palette = usePalette();
  return (
    <View
      style={[
        styles.search,
        { backgroundColor: palette.surface, borderColor: palette.borderStrong },
      ]}
    >
      <Icon name="magnify" color={palette.textMuted} />
      <TextInput
        autoFocus={autoFocus}
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor={palette.textMuted}
        accessibilityLabel={placeholder}
        autoCorrect={false}
        style={[styles.searchInput, { color: palette.text }]}
      />
      {value.length > 0 ? (
        <IconButton icon="close" label="Xoá ô tìm kiếm" onPress={() => onChange('')} />
      ) : null}
    </View>
  );
}

/** Mandatory verification list. The caller owns the ticks and must keep its action locked. */
export function SafetyChecklist({
  title,
  items,
  checks,
  onToggle,
}: {
  title: string;
  items: readonly string[];
  checks: readonly boolean[];
  onToggle: (index: number) => void;
}) {
  const palette = usePalette();
  return (
    <View
      style={[
        styles.checklist,
        { backgroundColor: palette.cautionBg, borderColor: palette.cautionBorder },
      ]}
    >
      <Text style={[TYPE.section, { color: palette.cautionText }]}>{title}</Text>
      <Text style={[TYPE.body, { color: palette.cautionText }]}>
        Đã xác nhận {checks.filter(Boolean).length}/{items.length}
      </Text>
      {items.map((item, index) => (
        <CheckRow
          key={item}
          label={item}
          checked={Boolean(checks[index])}
          onToggle={() => onToggle(index)}
          tone="caution"
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grow: { flex: 1 },
  center: { textAlign: 'center' },
  buttonContent: { flexDirection: 'row', alignItems: 'center', gap: SPACE.sm },
  buttonLabel: { flexShrink: 1 },
  button: {
    borderRadius: RADIUS.md,
    borderWidth: STROKE.outline,
    paddingHorizontal: SPACE.lg,
    paddingVertical: SPACE.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chip: {
    minHeight: TOUCH_TARGET_MIN,
    minWidth: TOUCH_TARGET_MIN,
    paddingHorizontal: SPACE.md,
    paddingVertical: SPACE.sm,
    borderRadius: RADIUS.pill,
    borderWidth: STROKE.outline,
    justifyContent: 'center',
  },
  chipRow: { flexGrow: 0, marginHorizontal: -SPACE.lg },
  chipRowContent: { gap: SPACE.sm, paddingHorizontal: SPACE.lg },
  segments: { flexDirection: 'row', borderRadius: RADIUS.md, padding: SPACE.xs, gap: SPACE.sm },
  segment: {
    flex: 1,
    minHeight: TOUCH_TARGET_MIN,
    borderRadius: RADIUS.sm,
    paddingHorizontal: SPACE.xs,
    paddingVertical: SPACE.xs,
    alignItems: 'center',
    justifyContent: 'center',
  },
  search: {
    paddingLeft: SPACE.md,
    gap: SPACE.sm,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: RADIUS.md,
    borderWidth: STROKE.outline,
  },
  searchInput: {
    flex: 1,
    minWidth: 0,
    minHeight: TOUCH_TARGET_MIN,
    fontSize: TYPE.body.fontSize,
    paddingHorizontal: 0,
  },
  checklist: { padding: SPACE.lg, borderRadius: RADIUS.md, borderWidth: STROKE.strong, gap: SPACE.sm },
});
