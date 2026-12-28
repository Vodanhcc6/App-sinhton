import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { RADIUS, SPACE, TOUCH_TARGET_MIN, TYPE } from '../../theme/outdoor-theme';
import { usePalette } from '../../theme/use-palette';
import { Icon } from './Icon';
import { Button, Chip, type Option } from './controls';

/** Place beside search, with the matching FilterPanel below the row. */
export function FilterButton({
  expanded,
  active,
  onPress,
}: {
  expanded: boolean;
  active: boolean;
  onPress: () => void;
}) {
  const palette = usePalette();
  const highlighted = active || expanded;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Lọc"
      accessibilityState={{ expanded, selected: active }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: pressed ? palette.surfaceAlt : highlighted ? palette.accent : palette.surface },
      ]}
    >
      {({ pressed }) => (
        <Icon
          name="filter-variant"
          color={!pressed && highlighted ? palette.accentText : palette.text}
        />
      )}
    </Pressable>
  );
}

export function FilterPanel<K extends string>({
  expanded,
  options,
  value,
  clearValue,
  onChange,
}: {
  expanded: boolean;
  options: readonly Option<K>[];
  value: K;
  /** The option that shows all results. */
  clearValue: K;
  onChange: (key: K) => void;
}) {
  const palette = usePalette();
  if (expanded) {
    return (
      <View style={styles.chips}>
        {options.map(({ key, label }) => (
          <Chip key={key} label={label} selected={value === key} onPress={() => onChange(key)} />
        ))}
      </View>
    );
  }
  if (value === clearValue) return null;
  const selected = options.find((option) => option.key === value);
  return (
    <View style={styles.summary}>
      <Text style={[TYPE.body, styles.label, { color: palette.text }]}>
        Đang lọc: {selected?.label ?? 'Tuỳ chọn khác'}
      </Text>
      <Button label="Bỏ lọc" tone="secondary" onPress={() => onChange(clearValue)} />
    </View>
  );
}

const styles = StyleSheet.create({
  button: {
    width: TOUCH_TARGET_MIN,
    height: TOUCH_TARGET_MIN,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: RADIUS.md,
  },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACE.sm },
  summary: { flexDirection: 'row', alignItems: 'center', gap: SPACE.sm },
  label: { flex: 1 },
});
