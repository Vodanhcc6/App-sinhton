import React, { useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { ALL_CURATED_RECIPES, type EvaluatedRecipe } from '@app-sinhton/core';
import {
  Chip,
  EmptyState,
  Screen,
  SearchField,
  SegmentedControl,
  contentStyle,
  usePalette,
} from '../../components/ui';
import { useNavigation } from '../../navigation/navigation';
import { useAppStore } from '../../state/app-store';
import { useRecipeRanking } from '../../state/use-recipe-ranking';
import {
  RADIUS,
  RISK_LABELS_VI,
  SPACE,
  TYPE,
  VIETNAM_REGIONS,
  normalizeViSearch,
} from '../../theme/outdoor-theme';

type CategoryFilter = 'all' | 'bushcraft_utility' | 'food_spice';
type Group = 'ready' | 'near' | 'missing';

const EXCLUSION_REASON_VI: Record<string, string> = {
  MISSING_SAFETY_CRITICAL_GEAR: 'Thiếu dụng cụ an toàn thiết yếu',
  MISSING_SAFETY_CRITICAL_TAG: 'Thiếu nguyên liệu an toàn thiết yếu',
  MISSING_REQUIRED_GEAR: 'Thiếu dụng cụ',
  TOO_MANY_MISSING_TAGS: 'Thiếu hơn 2 nguyên liệu',
  LOW_REGIONAL_AVAILABILITY: 'Ít phổ biến tại vùng này',
  UNAPPROVED_RECIPE: 'Chưa duyệt',
  QUARANTINED_RECIPE: 'Đang tạm khoá',
  INVALID_REVIEW_METADATA: 'Thiếu nguồn kiểm duyệt',
};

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

function statusText(match: EvaluatedRecipe, group: Group): string {
  if (group === 'ready') return '✓ Đủ đồ';
  if (group === 'near') return `Thiếu ${match.missingTagIds.length} nguyên liệu`;
  return match.excludedReason
    ? (EXCLUSION_REASON_VI[match.excludedReason] ?? 'Chưa đủ điều kiện')
    : 'Chưa đủ điều kiện';
}

export function RecipesScreen() {
  const palette = usePalette();
  const { regionCode, season } = useAppStore();
  const { push, switchTab } = useNavigation();
  const ranking = useRecipeRanking();

  const [category, setCategory] = useState<CategoryFilter>('all');
  const [query, setQuery] = useState('');
  const [chosenGroup, setChosenGroup] = useState<Group | null>(null);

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
      body="Công thức thiếu thành phần an toàn thiết yếu luôn nằm ở nhóm Chưa đủ đồ."
    />
  );

  return (
    <Screen
      title="Gợi ý"
      subtitle={`${regionName}, ${season === 'dry' ? 'mùa khô' : 'mùa mưa'}`}
    >
      <FlatList
        // A new segment starts from the top.
        key={group}
        data={groups[group]}
        keyExtractor={(m) => m.recipe.id}
        contentContainerStyle={contentStyle}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={
          <View style={styles.controls}>
            <SearchField value={query} onChange={setQuery} placeholder="Tìm công thức" />
            <View style={styles.chips}>
              {CATEGORY_OPTIONS.map((o) => (
                <Chip
                  key={o.key}
                  label={o.label}
                  selected={category === o.key}
                  onPress={() => setCategory(o.key)}
                />
              ))}
            </View>
            <SegmentedControl
              options={[
                { key: 'ready', label: `Làm ngay (${groups.ready.length})` },
                { key: 'near', label: `Thiếu ít (${groups.near.length})` },
                { key: 'missing', label: `Chưa đủ đồ (${groups.missing.length})` },
              ]}
              value={group}
              onChange={setChosenGroup}
            />
          </View>
        }
        ListEmptyComponent={empty}
        renderItem={({ item }) => (
          <Pressable
            onPress={() => push({ name: 'recipeDetail', recipeId: item.recipe.id })}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.card,
              {
                backgroundColor: pressed ? palette.surfaceAlt : palette.surface,
                borderColor: palette.border,
              },
            ]}
          >
            <Text style={[TYPE.section, { color: palette.text }]}>{item.recipe.titleVi}</Text>
            <Text style={[TYPE.caption, { color: palette.textMuted }]}>
              {item.recipe.category === 'food_spice' ? 'Ẩm thực' : 'Chế tạo'} ·{' '}
              {item.recipe.estimatedMinutes} phút · Rủi ro {RISK_LABELS_VI[item.recipe.riskLevel]}
            </Text>
            <Text style={[TYPE.body, { color: palette.textMuted }]} numberOfLines={2}>
              {item.recipe.summaryVi}
            </Text>
            <Text
              style={[
                TYPE.bodyStrong,
                { color: group === 'ready' ? palette.accent : palette.text },
              ]}
            >
              {statusText(item, group)}
            </Text>
            {item.suggestionVi ? (
              <Text style={[TYPE.caption, { color: palette.textMuted }]}>{item.suggestionVi}</Text>
            ) : null}
          </Pressable>
        )}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  controls: { gap: SPACE.md, marginBottom: SPACE.xs },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACE.sm },
  card: { padding: SPACE.lg, borderRadius: RADIUS.md, borderWidth: 1.5, gap: SPACE.xs },
});
