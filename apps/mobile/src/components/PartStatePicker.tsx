import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import {
  CURATED_ENTRY_PART_STATE_TAGS,
  type CatalogEntry,
  type MaterialState,
  type PartType,
} from '@app-sinhton/core';
import { useAppStore } from '../state/app-store';
import { PART_LABELS_VI, SPACE, STATE_LABELS_VI, TOUCH_TARGET_MIN, TYPE } from '../theme/outdoor-theme';
import { Caption, Chip, Icon, ListGroup, ListRow, SectionTitle, usePalette } from './ui';

const ALL_PARTS: PartType[] = [
  'leaf',
  'stem',
  'bark',
  'wood_culm',
  'resin_sap',
  'fiber_husk',
  'rhizome_root',
  'fruit_seed',
  'flower',
  'whole_material',
];

export interface PartState {
  part: PartType;
  state: MaterialState;
}

export function defaultPartState(entry: CatalogEntry): PartState {
  const first = CURATED_ENTRY_PART_STATE_TAGS.find((t) => t.entryId === entry.id);
  return {
    part: first?.part ?? (entry.entryType === 'natural_material' ? 'whole_material' : 'leaf'),
    state: first?.state ?? 'fresh',
  };
}

interface PartStatePickerProps {
  entry: CatalogEntry;
  value: PartState;
  states: readonly MaterialState[];
  onChange: (next: PartState) => void;
}

function choiceLabel({ part, state }: PartState) {
  return `${PART_LABELS_VI[part]}, ${STATE_LABELS_VI[state]?.toLowerCase()}`;
}

export function PartStatePicker(props: PartStatePickerProps) {
  const palette = usePalette();
  const [editing, setEditing] = useState(false);
  const label = choiceLabel(props.value);
  return (
    <View style={styles.wrap}>
      <Caption>Bộ phận và trạng thái</Caption>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: editing }}
        accessibilityLabel={`${label}. ${editing ? 'Thu gọn' : 'Đổi bộ phận hoặc trạng thái'}`}
        onPress={() => setEditing((open) => !open)}
        style={({ pressed }) => [styles.choice, pressed && { backgroundColor: palette.surfaceAlt }]}
      >
        <Text style={[TYPE.bodyStrong, styles.label, { color: palette.text }]}>{label}</Text>
        <Text style={[TYPE.action, { color: palette.accent }]}>{editing ? 'Xong' : 'Đổi'}</Text>
        <Icon name={editing ? 'chevron-up' : 'chevron-down'} color={palette.accent} />
      </Pressable>
      {editing && <PartStateOptions {...props} />}
    </View>
  );
}

/** Suggested (part, state) pairs first; the full lists stay one tap away. */
function PartStateOptions({ entry, value, states, onChange }: PartStatePickerProps) {
  const { tagLabelsById } = useAppStore();
  const suggestions = useMemo(() => {
    const byPair = new Map<string, PartState & { tags: string[] }>();
    for (const m of CURATED_ENTRY_PART_STATE_TAGS) {
      if (m.entryId !== entry.id || !states.includes(m.state)) continue;
      const key = `${m.part}_${m.state}`;
      const row = byPair.get(key) ?? { part: m.part, state: m.state, tags: [] };
      row.tags.push(tagLabelsById.get(m.tagId) ?? m.tagId);
      byPair.set(key, row);
    }
    return Array.from(byPair.values());
  }, [entry.id, states, tagLabelsById]);

  const isSuggested = suggestions.some((s) => s.part === value.part && s.state === value.state);
  const [expanded, setExpanded] = useState(false);
  const showAll = expanded || !isSuggested;

  return (
    <View style={styles.wrap}>
      <SectionTitle>Bạn có bộ phận nào?</SectionTitle>
      <ListGroup>
        {suggestions.map((s) => (
          <ListRow
            key={`${s.part}_${s.state}`}
            title={choiceLabel(s)}
            subtitle={s.tags.join(', ')}
            selected={s.part === value.part && s.state === value.state}
            onPress={() => onChange({ part: s.part, state: s.state })}
          />
        ))}
        {!showAll && (
          <ListRow title="Tuỳ chọn khác" icon="tune-variant" onPress={() => setExpanded(true)} />
        )}
      </ListGroup>
      {showAll && (
        <>
          <Caption>Bộ phận</Caption>
          <View style={styles.chips}>
            {ALL_PARTS.map((part) => (
              <Chip
                key={part}
                label={PART_LABELS_VI[part] ?? part}
                selected={value.part === part}
                onPress={() => onChange({ ...value, part })}
              />
            ))}
          </View>
          <Caption>Trạng thái mẫu</Caption>
          <View style={styles.chips}>
            {states.map((state) => (
              <Chip
                key={state}
                label={STATE_LABELS_VI[state] ?? state}
                selected={value.state === state}
                onPress={() => onChange({ ...value, state })}
              />
            ))}
          </View>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: SPACE.sm },
  choice: { flexDirection: 'row', alignItems: 'center', gap: SPACE.sm, minHeight: TOUCH_TARGET_MIN },
  label: { flex: 1 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACE.sm },
});
