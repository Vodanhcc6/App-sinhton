import React, { useMemo, useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { SURVIVAL_KNOWLEDGE_GUIDES, type CatalogEntry } from '@app-sinhton/core';
import { SafetyBadge } from '../../components/SafetyBadge';
import {
  Button,
  ChipRow,
  EmptyState,
  ListRow,
  Screen,
  SearchField,
  contentStyle,
} from '../../components/ui';
import { useNavigation } from '../../navigation/navigation';
import { entryHazards } from '../../safety/ui-gates';
import { useAppStore } from '../../state/app-store';
import { SPACE, normalizeViSearch } from '../../theme/outdoor-theme';

type Filter = 'all' | 'whitelist' | 'craft' | 'restricted';

function filterOf(entry: CatalogEntry): Exclude<Filter, 'all'> {
  if (entryHazards(entry).length > 0) return 'restricted';
  return entry.safetyLabel === 'safe_whitelist' ? 'whitelist' : 'craft';
}

export function LibraryScreen() {
  const { approvedEntries } = useAppStore();
  const { push } = useNavigation();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('all');

  const options = useMemo(() => {
    const count = (f: Filter) => approvedEntries.filter((e) => filterOf(e) === f).length;
    return [
      { key: 'all' as const, label: `Tất cả (${approvedEntries.length})` },
      { key: 'restricted' as const, label: `Độc, nấm, bảo tồn (${count('restricted')})` },
      { key: 'whitelist' as const, label: `Gia vị whitelist (${count('whitelist')})` },
      { key: 'craft' as const, label: `Chế tạo (${count('craft')})` },
    ];
  }, [approvedEntries]);

  const entries = useMemo(() => {
    const q = normalizeViSearch(query);
    return approvedEntries.filter(
      (e) =>
        (filter === 'all' || filterOf(e) === filter) &&
        (!q ||
          normalizeViSearch(
            [e.commonNameVi, e.scientificName ?? '', ...e.aliasesVi, e.descriptionVi].join(' '),
          ).includes(q)),
    );
  }, [approvedEntries, query, filter]);

  return (
    <Screen title="Từ điển">
      <FlatList
        data={entries}
        keyExtractor={(e) => e.id}
        contentContainerStyle={contentStyle}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={
          <View style={styles.controls}>
            <View style={styles.links}>
              <Button
                grow
                tone="secondary"
                label={`Cẩm nang sinh tồn (${SURVIVAL_KNOWLEDGE_GUIDES.length})`}
                onPress={() => push({ name: 'guides' })}
              />
              <Button
                grow
                tone="secondary"
                label="Cài đặt"
                onPress={() => push({ name: 'settings' })}
              />
            </View>
            <SearchField
              value={query}
              onChange={setQuery}
              placeholder="Tìm tên Việt hoặc tên khoa học"
            />
            <ChipRow options={options} value={filter} onChange={setFilter} />
          </View>
        }
        ListEmptyComponent={
          <EmptyState
            title="Không tìm thấy mục nào"
            body="Thử từ khoá khác hoặc chọn bộ lọc Tất cả. Loài không có trong từ điển thì không được coi là an toàn."
          />
        }
        renderItem={({ item }) => (
          <ListRow
            title={item.commonNameVi}
            subtitle={item.scientificName}
            onPress={() => push({ name: 'entryDetail', entryId: item.id })}
          >
            <SafetyBadge safetyLabel={item.safetyLabel} isProtected={item.isProtected} />
          </ListRow>
        )}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  controls: { gap: SPACE.md },
  links: { flexDirection: 'row', gap: SPACE.sm },
});
