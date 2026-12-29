import React, { useMemo, useState } from 'react';
import { FlatList, View } from 'react-native';
import { SURVIVAL_KNOWLEDGE_GUIDES, type CatalogEntry } from '@app-sinhton/core';
import { SafetyBadge } from '../../components/SafetyBadge';
import {
  EmptyState,
  FilterButton,
  FilterPanel,
  ListGroup,
  ListGroupItem,
  ListRow,
  Screen,
  SearchField,
  listContentStyle,
  listHeaderStyle,
} from '../../components/ui';
import { useNavigation } from '../../navigation/navigation';
import { entryHazards } from '../../safety/ui-gates';
import { useAppStore } from '../../state/app-store';
import { SPACE, normalizeViSearch } from '../../theme/outdoor-theme';

type Filter = 'all' | 'whitelist' | 'craft' | 'restricted';

const ENTRY_TYPES: Record<CatalogEntry['entryType'], string> = {
  plant: 'Thực vật',
  fungi: 'Nấm',
  natural_material: 'Vật liệu tự nhiên',
};

function filterOf(entry: CatalogEntry): Exclude<Filter, 'all'> {
  if (entryHazards(entry).length > 0) return 'restricted';
  return entry.safetyLabel === 'safe_whitelist' ? 'whitelist' : 'craft';
}

export function LibraryScreen() {
  const { approvedEntries, display } = useAppStore();
  const { push } = useNavigation();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [filterOpen, setFilterOpen] = useState(false);

  const options = useMemo(() => {
    const count = (f: Filter) => approvedEntries.filter((e) => filterOf(e) === f).length;
    return [
      { key: 'all' as const, label: `Tất cả (${approvedEntries.length})` },
      { key: 'restricted' as const, label: `Nguy hiểm, cấm (${count('restricted')})` },
      { key: 'whitelist' as const, label: `Gia vị (${count('whitelist')})` },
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
    <Screen
      title="Từ điển"
      actions={[{ icon: 'cog-outline', label: 'Cài đặt', onPress: () => push({ name: 'settings' }) }]}
    >
      <FlatList
        data={entries}
        keyExtractor={(e) => e.id}
        contentContainerStyle={listContentStyle}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={
          <View style={listHeaderStyle}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: SPACE.sm }}>
              <View style={{ flex: 1 }}>
                <SearchField value={query} onChange={setQuery} placeholder="Tìm theo tên" />
              </View>
              <FilterButton
                expanded={filterOpen}
                active={filter !== 'all'}
                onPress={() => setFilterOpen((open) => !open)}
              />
            </View>
            <FilterPanel
              expanded={filterOpen}
              options={options}
              value={filter}
              clearValue="all"
              onChange={(next) => {
                setFilter(next);
                setFilterOpen(false);
              }}
            />
            <ListGroup>
              <ListRow
                icon="book-open-variant"
                title={`Cẩm nang (${SURVIVAL_KNOWLEDGE_GUIDES.length} bài)`}
                onPress={() => push({ name: 'guides' })}
              />
            </ListGroup>
          </View>
        }
        ListEmptyComponent={
          <EmptyState
            title="Không tìm thấy mục nào"
            body="Thử từ khoá khác hoặc chọn bộ lọc Tất cả. Loài không có trong từ điển thì không được coi là an toàn."
          />
        }
        renderItem={({ item, index }) => (
          <ListGroupItem index={index} count={entries.length}>
            <ListRow
              title={item.commonNameVi}
              meta={{
                badge: (
                  <SafetyBadge compact safetyLabel={item.safetyLabel} isProtected={item.isProtected} />
                ),
                text: ENTRY_TYPES[item.entryType],
              }}
              subtitle={display.listDetails ? item.scientificName : undefined}
              onPress={() => push({ name: 'entryDetail', entryId: item.id })}
            />
          </ListGroupItem>
        )}
      />
    </Screen>
  );
}
