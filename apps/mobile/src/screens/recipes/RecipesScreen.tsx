import React, { useMemo, useRef, useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { ALL_CURATED_RECIPES, type EvaluatedRecipe } from '@app-sinhton/core';
import {
  Caption,
  EmptyState,
  FilterPanel,
  Icon,
  ListGroupItem,
  ListRow,
  Screen,
  SearchField,
  SegmentedControl,
  listContentStyle,
  listHeaderStyle,
  usePalette,
} from '../../components/ui';
import { useNavigation } from '../../navigation/navigation';
import { useAppStore } from '../../state/app-store';
import { useRecipeRanking } from '../../state/use-recipe-ranking';
import {
  ICON_SIZE,
  RADIUS,
  SPACE,
  STROKE,
  TYPE,
  VIETNAM_REGIONS,
  normalizeViSearch,
} from '../../theme/outdoor-theme';
import { recipeStatus } from './recipe-status';

type CategoryFilter = 'all' | 'bushcraft_utility' | 'food_spice';
type Group = 'ready' | 'near' | 'missing';

const CATEGORY_OPTIONS: Array<{ key: CategoryFilter; label: string }> = [
  { key: 'all', label: `Tất cả (${ALL_CURATED_RECIPES.length})` },
  {
    key: 'bushcraft_utility',
    label: `Chế tạo (${ALL_CURATED_RECIPES.filter((r) => r.category === 'bushcraft_utility').length})`,
  },
  {
    key: 'food_spice',
    label: `Ẩm thực (${ALL_CURATED_RECIPES.filter((r) => r.category === 'food_spice').length})`,
  },
];

export function RecipesScreen() {
  const palette = usePalette();
  const { regionCode, season, tagLabelsById, display } = useAppStore();
  const { push, switchTab } = useNavigation();
  const ranking = useRecipeRanking();

  const [category, setCategory] = useState<CategoryFilter>('all');
  const [filterOpen, setFilterOpen] = useState(false);
  const list = useRef<FlatList<EvaluatedRecipe>>(null);
  const [searching, setSearching] = useState(false);
  const [query, setQuery] = useState('');
  const [chosenGroup, setChosenGroup] = useState<Group | null>(null);

  const toggleSearch = () => {
    list.current?.scrollToOffset({ offset: 0, animated: false });
    if (searching) setQuery('');
    setSearching(!searching);
  };

  const groups = useMemo(() => {
    const q = normalizeViSearch(query);
    const keep = ({ recipe }: EvaluatedRecipe) =>
      (category === 'all' || recipe.category === category) &&
      (!q || normalizeViSearch(`${recipe.titleVi} ${recipe.summaryVi}`).includes(q));
    return {
      ready: ranking.readyNow.filter(keep),
      near: ranking.nearMatch.filter(keep),
      missing: ranking.excluded.filter(keep),
    };
  }, [ranking, category, query]);

  // Until the user picks a segment, open on the most useful one that has something to show.
  const group: Group =
    chosenGroup ??
    (groups.ready.length > 0 ? 'ready' : groups.near.length > 0 ? 'near' : 'missing');
  const regionName = VIETNAM_REGIONS.find((r) => r.code === regionCode)?.nameVi ?? regionCode;

  const empty = query.trim() ? (
    <EmptyState
      title="Không có kết quả ở nhóm này"
      body={`Không có công thức nào khớp với "${query.trim()}" trong nhóm đang xem. Thử nhóm khác hoặc xoá từ khoá.`}
    />
  ) : group === 'ready' ? (
    <EmptyState
      title="Chưa có công thức đủ đồ"
      body="Quét thêm nguyên liệu hoặc đánh dấu dụng cụ bạn đang mang."
      actions={[
        { label: 'Quét nguyên liệu', onPress: () => switchTab('scan') },
        { label: 'Mở túi đồ', onPress: () => switchTab('loadout') },
      ]}
    />
  ) : (
    <EmptyState
      title="Nhóm này đang trống"
      body="Công thức thiếu thành phần an toàn thiết yếu luôn nằm ở nhóm Chưa đủ."
    />
  );

  return (
    <Screen
      title="Gợi ý"
      actions={[
        {
          icon: searching ? 'close' : 'magnify',
          label: searching ? 'Đóng tìm kiếm' : 'Tìm công thức',
          onPress: toggleSearch,
        },
        {
          icon: filterOpen
            ? 'filter-variant-remove'
            : category === 'all' ? 'filter-variant' : 'filter-check',
          label: filterOpen ? 'Đóng bộ lọc' : 'Lọc loại công thức',
          onPress: () => {
            list.current?.scrollToOffset({ offset: 0, animated: false });
            setFilterOpen((open) => !open);
          },
        },
      ]}
    >
      <FlatList
        ref={list}
        data={groups[group]}
        keyExtractor={(m) => m.recipe.id}
        contentContainerStyle={listContentStyle}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={
          <View style={listHeaderStyle}>
            {searching && (
              <SearchField autoFocus value={query} onChange={setQuery} placeholder="Tìm công thức" />
            )}
            <FilterPanel
              expanded={filterOpen}
              options={CATEGORY_OPTIONS}
              value={category}
              clearValue="all"
              onChange={(next) => {
                setCategory(next);
                setFilterOpen(false);
              }}
            />
            <SegmentedControl
              options={[
                { key: 'ready', label: `Làm ngay (${groups.ready.length})` },
                { key: 'near', label: `Thiếu ít (${groups.near.length})` },
                { key: 'missing', label: `Chưa đủ (${groups.missing.length})` },
              ]}
              value={group}
              onChange={setChosenGroup}
            />
            {display.listDetails && (
              <Caption>{regionName}, {season === 'dry' ? 'mùa khô' : 'mùa mưa'}</Caption>
            )}
          </View>
        }
        ListEmptyComponent={empty}
        renderItem={({ item, index }) => {
          const { recipe } = item;
          const highRisk = recipe.riskLevel === 'high';
          return (
            <ListGroupItem index={index} count={groups[group].length}>
              <ListRow
                title={recipe.titleVi}
                meta={{
                  text: `${recipe.estimatedMinutes} phút`,
                  badge: highRisk ? <HighRiskBadge /> : undefined,
                }}
                onPress={() => push({ name: 'recipeDetail', recipeId: recipe.id })}
              >
                {group !== 'ready' && (
                  <Text style={[TYPE.bodyStrong, { color: palette.text }]}>
                    {recipeStatus(item, tagLabelsById)}
                  </Text>
                )}
                {display.listDetails && item.suggestionVi ? (
                  <Caption>{item.suggestionVi}</Caption>
                ) : null}
              </ListRow>
            </ListGroupItem>
          );
        }}
      />
    </Screen>
  );
}

function HighRiskBadge() {
  const palette = usePalette();
  return (
    <View
      style={[
        styles.badge,
        { borderColor: palette.cautionBorder, backgroundColor: palette.cautionBg },
      ]}
    >
      <Icon name="alert" size={ICON_SIZE.small} color={palette.cautionText} />
      <Text style={[TYPE.badge, styles.badgeText, { color: palette.cautionText }]}>Rủi ro cao</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACE.xs,
    maxWidth: '100%',
    paddingHorizontal: SPACE.sm,
    paddingVertical: SPACE.xs,
    borderRadius: RADIUS.sm,
    borderWidth: STROKE.outline,
  },
  badgeText: { flexShrink: 1 },
});
