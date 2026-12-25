import React, { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import {
  CURATED_ENTRY_PART_STATE_TAGS,
  type CatalogEntry,
  type MaterialState,
  type PartType,
} from '@app-sinhton/core';
import { useAppStore } from '../state/app-store';
import { PART_LABELS_VI, SPACE, STATE_LABELS_VI } from '../theme/outdoor-theme';
import { Button, Caption, Chip, SectionTitle } from './ui';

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

/** Suggested (part, state) pairs first; the full lists stay one tap away. */
export function PartStatePicker({ entry, value, states, onChange }: PartStatePickerProps) {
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
      {suggestions.length > 0 ? (
        <View style={styles.chips}>
          {suggestions.map((s) => (
            <Chip
              key={`${s.part}_${s.state}`}
              label={`${PART_LABELS_VI[s.part]}, ${STATE_LABELS_VI[s.state]?.toLowerCase()} → ${s.tags.join(', ')}`}
              selected={s.part === value.part && s.state === value.state}
              onPress={() => onChange({ part: s.part, state: s.state })}
            />
          ))}
        </View>
      ) : null}
      {showAll ? (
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
      ) : (
        <Button label="Tuỳ chọn khác" tone="secondary" onPress={() => setExpanded(true)} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: SPACE.sm },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACE.sm },
});
