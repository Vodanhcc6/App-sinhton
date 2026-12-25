import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useAppStore } from '../../state/app-store';
import {
  RADIUS,
  SPACE,
  TOUCH_TARGET_CRITICAL,
  TOUCH_TARGET_MIN,
  TYPE,
  getPalette,
} from '../../theme/outdoor-theme';

function usePalette() {
  return getPalette(useAppStore().themeMode);
}

interface ButtonProps {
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
}

export function Chip({ label, selected, onPress }: ChipProps) {
  const palette = usePalette();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      style={[
        styles.chip,
        {
          backgroundColor: selected ? palette.accent : palette.surface,
          borderColor: selected ? palette.accent : palette.border,
        },
      ]}
    >
      <Text style={[styles.chipText, { color: selected ? palette.accentText : palette.text }]}>
        {label}
      </Text>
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
      showsHorizontalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      style={styles.chipRow}
      contentContainerStyle={styles.chipRowContent}
    >
      {options.map((o) => (
        <Chip
          key={o.key}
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
            style={[styles.segment, { backgroundColor: selected ? palette.accent : 'transparent' }]}
          >
            <Text
              style={[
                styles.segmentText,
                { color: selected ? palette.accentText : palette.text },
              ]}
            >
              {o.label}
            </Text>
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
}: {
  value: string;
  onChange: (text: string) => void;
  placeholder: string;
}) {
  const palette = usePalette();
  return (
    <View
      style={[
        styles.search,
        { backgroundColor: palette.surface, borderColor: palette.borderStrong },
      ]}
    >
      <TextInput
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor={palette.textMuted}
        accessibilityLabel={placeholder}
        autoCorrect={false}
        style={[styles.searchInput, { color: palette.text }]}
      />
      {value.length > 0 ? (
        <Pressable
          onPress={() => onChange('')}
          accessibilityRole="button"
          accessibilityLabel="Xoá ô tìm kiếm"
          style={styles.searchClear}
        >
          <Text style={[TYPE.action, { color: palette.text }]}>✕</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

interface ListRowProps {
  title: string;
  subtitle?: string;
  onPress: () => void;
  selected?: boolean;
  /** Extra content under the text, such as a badge. */
  children?: React.ReactNode;
}

export function ListRow({ title, subtitle, onPress, selected = false, children }: ListRowProps) {
  const palette = usePalette();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      style={({ pressed }) => [
        styles.row,
        {
          backgroundColor: pressed ? palette.surfaceAlt : palette.surface,
          borderColor: selected ? palette.accent : palette.border,
        },
      ]}
    >
      <View style={styles.rowBody}>
        <Text style={[TYPE.bodyStrong, { color: palette.text }]}>{title}</Text>
        {subtitle ? (
          <Text style={[TYPE.caption, { color: palette.textMuted }]}>{subtitle}</Text>
        ) : null}
        {children}
      </View>
      <Text style={[styles.chevron, { color: selected ? palette.accent : palette.textMuted }]}>
        {selected ? '✓' : '›'}
      </Text>
    </Pressable>
  );
}

/** Tickable row, 56dp. Used for gear, recipe steps and safety checklists. */
export function CheckRow({
  label,
  description,
  checked,
  onToggle,
  tone = 'neutral',
}: {
  label: string;
  description?: string;
  checked: boolean;
  onToggle: () => void;
  tone?: 'neutral' | 'caution';
}) {
  const palette = usePalette();
  const outline = tone === 'caution' ? palette.cautionBorder : palette.border;
  return (
    <Pressable
      onPress={onToggle}
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      accessibilityLabel={label}
      style={[
        styles.check,
        {
          backgroundColor: tone === 'caution' ? palette.bg : palette.surface,
          borderColor: checked ? palette.accent : outline,
        },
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
        <Text style={[styles.tick, { color: palette.accentText }]}>{checked ? '✓' : ''}</Text>
      </View>
      <View style={styles.rowBody}>
        <Text
          style={[
            tone === 'caution' ? TYPE.field : TYPE.bodyStrong,
            { color: palette.text },
          ]}
        >
          {label}
        </Text>
        {description ? (
          <Text style={[TYPE.caption, { color: palette.textMuted }]}>{description}</Text>
        ) : null}
      </View>
    </Pressable>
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
  button: {
    borderRadius: RADIUS.md,
    borderWidth: 1.5,
    paddingHorizontal: SPACE.lg,
    paddingVertical: SPACE.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chip: {
    minHeight: TOUCH_TARGET_MIN,
    paddingHorizontal: SPACE.lg,
    paddingVertical: SPACE.sm,
    borderRadius: RADIUS.pill,
    borderWidth: 1.5,
    justifyContent: 'center',
  },
  chipText: { fontSize: 15, fontWeight: '600' },
  chipRow: { flexGrow: 0, marginHorizontal: -SPACE.lg },
  chipRowContent: { gap: SPACE.sm, paddingHorizontal: SPACE.lg },
  segments: { flexDirection: 'row', borderRadius: RADIUS.md, padding: 3, gap: 3 },
  segment: {
    flex: 1,
    minHeight: TOUCH_TARGET_MIN,
    borderRadius: RADIUS.sm + 1,
    paddingHorizontal: SPACE.xs,
    paddingVertical: SPACE.xs,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentText: { fontSize: 15, lineHeight: 19, fontWeight: '700', textAlign: 'center' },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: RADIUS.md,
    borderWidth: 1.5,
  },
  searchInput: {
    flex: 1,
    minWidth: 0,
    minHeight: TOUCH_TARGET_MIN,
    paddingHorizontal: SPACE.lg,
    fontSize: 16,
  },
  searchClear: {
    width: TOUCH_TARGET_MIN,
    height: TOUCH_TARGET_MIN,
    alignItems: 'center',
    justifyContent: 'center',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACE.md,
    minHeight: TOUCH_TARGET_CRITICAL,
    paddingHorizontal: SPACE.lg,
    paddingVertical: SPACE.md,
    borderRadius: RADIUS.md,
    borderWidth: 1.5,
  },
  rowBody: { flex: 1, gap: 3 },
  chevron: { fontSize: 24, fontWeight: '600' },
  check: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACE.md,
    minHeight: TOUCH_TARGET_CRITICAL,
    padding: SPACE.md,
    borderRadius: RADIUS.md,
    borderWidth: 1.5,
  },
  box: {
    width: 28,
    height: 28,
    borderRadius: 8,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tick: { fontSize: 18, lineHeight: 22, fontWeight: '900' },
  checklist: { padding: SPACE.lg, borderRadius: RADIUS.md, borderWidth: 2, gap: SPACE.sm },
});
