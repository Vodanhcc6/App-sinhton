import React, { useMemo, useRef, useState } from 'react';
import { FlatList, Text, View } from 'react-native';
import { CURATED_ENTRY_PART_STATE_TAGS, CURATED_REGION_AVAILABILITY } from '@app-sinhton/core';
import { SAFETY_ICON, SafetyBadge } from '../../components/SafetyBadge';
import {
  Banner,
  Body,
  Caption,
  Disclosure,
  EmptyState,
  FilterButton,
  FilterPanel,
  Icon,
  ListGroup,
  ListGroupItem,
  ListRow,
  Screen,
  SegmentedControl,
  listContentStyle,
  listHeaderStyle,
  usePalette,
} from '../../components/ui';
import { useNavigation } from '../../navigation/navigation';
import { canAddManually } from '../../safety/ui-gates';
import { useAppStore } from '../../state/app-store';
import { BIOME_LABELS_VI, ICON_SIZE, SPACE, TYPE, VIETNAM_REGIONS } from '../../theme/outdoor-theme';

export function RegionScreen() {
  const palette = usePalette();
  const { regionCode, season, entriesById, tagLabelsById, setSeason, display } = useAppStore();
  const { push } = useNavigation();
  const [filterOpen, setFilterOpen] = useState(false);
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

  const list = useRef<FlatList<(typeof rows)[number]>>(null);

  return (
    <Screen
      title="Bản đồ"
      subtitle={display.listDetails ? 'Nguyên liệu dễ gặp theo vùng và mùa' : undefined}
    >
      <FlatList
        ref={list}
        data={rows}
        keyExtractor={(item) => item.entry.id}
        contentContainerStyle={listContentStyle}
        ListHeaderComponent={
          <View style={listHeaderStyle}>
            <ListGroup>
              <ListRow
                icon="map-marker-radius"
                title={region?.nameVi ?? regionCode}
                subtitle={display.listDetails ? `${region?.hintVi ?? ''}\nChạm để đổi vùng` : undefined}
                onPress={() => push({ name: 'regionPicker' })}
              />
            </ListGroup>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: SPACE.sm }}>
              <View style={{ flex: 1 }}>
                <SegmentedControl
                  options={[
                    { key: 'dry', label: 'Mùa khô' },
                    { key: 'wet', label: 'Mùa mưa' },
                  ]}
                  value={season}
                  onChange={setSeason}
                />
              </View>
              <FilterButton
                expanded={filterOpen}
                active={selectedTag !== 'all'}
                onPress={() => setFilterOpen((open) => !open)}
              />
            </View>
            <Banner tone="protected">
              <Text style={[TYPE.bodyStrong, { color: palette.protectedText }]}>
                <Icon name={SAFETY_ICON.protected} size={ICON_SIZE.small} color={palette.protectedText} />{' '}
                Không thu hái trong Vườn Quốc gia, Khu Bảo tồn.
              </Text>
            </Banner>
            <FilterPanel
              expanded={filterOpen}
              options={tagOptions}
              value={selectedTag}
              clearValue="all"
              onChange={(next) => {
                setSelectedTag(next);
                setFilterOpen(false);
                list.current?.scrollToOffset({ offset: 0, animated: false });
              }}
            />
          </View>
        }
        ListFooterComponentStyle={{ marginTop: SPACE.lg }}
        ListFooterComponent={
          <Disclosure title="Loài không hiển thị">
            <Body>Loài Sách Đỏ, cây độc và nấm hoang dã đã được loại khỏi danh sách này.</Body>
            <Caption>{rows.length} mục, xếp theo mức dễ gặp</Caption>
          </Disclosure>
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
              meta={{
                badge: <SafetyBadge compact safetyLabel={item.entry.safetyLabel} />,
                text: `Dễ gặp ${Math.round(item.score * 100)}%`,
              }}
              subtitle={
                display.listDetails
                  ? `${BIOME_LABELS_VI[item.biome] ?? item.biome}\n${
                      item.tags.map((t) => tagLabelsById.get(t) ?? t).join(', ') || 'Chế tạo đa dụng'
                    }`
                  : undefined
              }
              onPress={() => push({ name: 'entryDetail', entryId: item.entry.id })}
            />
          </ListGroupItem>
        )}
      />
    </Screen>
  );
}
