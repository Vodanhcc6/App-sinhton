import React, { useMemo, useState } from 'react';
import { FlatList, View } from 'react-native';
import { CURATED_ENTRY_PART_STATE_TAGS, CURATED_REGION_AVAILABILITY } from '@app-sinhton/core';
import { SafetyBadge } from '../../components/SafetyBadge';
import {
  Banner,
  Caption,
  ChipRow,
  EmptyState,
  ListGroup,
  ListGroupItem,
  ListRow,
  Screen,
  SegmentedControl,
  listContentStyle,
  listHeaderStyle,
} from '../../components/ui';
import { useNavigation } from '../../navigation/navigation';
import { canAddManually } from '../../safety/ui-gates';
import { useAppStore } from '../../state/app-store';
import { BIOME_LABELS_VI, VIETNAM_REGIONS } from '../../theme/outdoor-theme';

export function RegionScreen() {
  const { regionCode, season, entriesById, tagLabelsById, setSeason } = useAppStore();
  const { push } = useNavigation();
  const [selectedTag, setSelectedTag] = useState('all');
  const region = VIETNAM_REGIONS.find((r) => r.code === regionCode);

  const rows = useMemo(() => {
    const byEntry = new Map<string, { score: number; biome: string }>();
    for (const row of CURATED_REGION_AVAILABILITY) {
      if (row.regionCode !== regionCode) continue;
      if (row.season !== season && row.season !== 'all') continue;
      const entry = entriesById.get(row.entryId);
      // Never suggest searching for toxic, fungi, protected or unreviewed entries.
      if (!canAddManually(entry)) continue;
      const prev = byEntry.get(row.entryId);
      if (!prev || row.availabilityScore > prev.score) {
        byEntry.set(row.entryId, { score: row.availabilityScore, biome: row.biome });
      }
    }
    return Array.from(byEntry.entries())
      .map(([entryId, info]) => ({
        entry: entriesById.get(entryId)!,
        ...info,
        tags: Array.from(
          new Set(
            CURATED_ENTRY_PART_STATE_TAGS.filter((t) => t.entryId === entryId).map((t) => t.tagId),
          ),
        ),
      }))
      .filter((item) => selectedTag === 'all' || item.tags.includes(selectedTag))
      .sort((a, b) => b.score - a.score);
  }, [regionCode, season, entriesById, selectedTag]);

  const tagOptions = useMemo(
    () => [
      { key: 'all', label: 'Tất cả' },
      ...Array.from(tagLabelsById.entries()).map(([key, label]) => ({ key, label })),
    ],
    [tagLabelsById],
  );

  return (
    <Screen title="Bản đồ" subtitle="Nguyên liệu dễ gặp theo vùng và mùa">
      <FlatList
        data={rows}
        keyExtractor={(item) => item.entry.id}
        contentContainerStyle={listContentStyle}
        ListHeaderComponent={
          <View style={listHeaderStyle}>
            <ListGroup>
              <ListRow
                icon="map-marker-radius"
                title={`Vùng: ${region?.nameVi ?? regionCode}`}
                subtitle={`${region?.hintVi ?? ''}\nChạm để đổi vùng`}
                onPress={() => push({ name: 'regionPicker' })}
              />
            </ListGroup>
            <SegmentedControl
              options={[
                { key: 'dry', label: 'Mùa khô' },
                { key: 'wet', label: 'Mùa mưa' },
              ]}
              value={season}
              onChange={setSeason}
            />
            <ChipRow options={tagOptions} value={selectedTag} onChange={setSelectedTag} />
            <Banner
              tone="protected"
              lines={[
                'Không thu hái trong Vườn Quốc gia, Khu Bảo tồn. Loài Sách Đỏ, cây độc và nấm hoang dã đã được loại khỏi danh sách này.',
              ]}
            />
            <Caption>{rows.length} mục, xếp theo mức dễ gặp</Caption>
          </View>
        }
        ListEmptyComponent={
          <EmptyState
            title="Không có mục phù hợp"
            body="Thử bỏ bộ lọc công dụng, đổi mùa hoặc đổi vùng."
          />
        }
        renderItem={({ item, index }) => (
          <ListGroupItem index={index} count={rows.length}>
            <ListRow
              title={item.entry.commonNameVi}
              subtitle={`Dễ gặp ${Math.round(item.score * 100)}% · ${BIOME_LABELS_VI[item.biome] ?? item.biome}\n${
                item.tags.map((t) => tagLabelsById.get(t) ?? t).join(', ') || 'Chế tạo đa dụng'
              }`}
              onPress={() => push({ name: 'entryDetail', entryId: item.entry.id })}
            >
              <SafetyBadge safetyLabel={item.entry.safetyLabel} />
            </ListRow>
          </ListGroupItem>
        )}
      />
    </Screen>
  );
}
