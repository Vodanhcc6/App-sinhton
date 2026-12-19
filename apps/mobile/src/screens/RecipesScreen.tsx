import React, { useEffect, useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {
  ALL_CURATED_RECIPES,
  CURATED_ENTRY_PART_STATE_TAGS,
  CURATED_REGION_AVAILABILITY,
  recommendRecipes,
  type Recipe,
  type RecipeMatchResult,
} from '@app-sinhton/core';
import { useAppStore } from '../state/app-store';
import { TOUCH_TARGET_MIN, VIETNAM_REGIONS, getPalette } from '../theme/outdoor-theme';

type CategoryFilter = 'all' | 'bushcraft_utility' | 'food_spice';

export function RecipesScreen() {
  const {
    themeMode,
    heldGearIds,
    foundMaterials,
    entriesById,
    tagLabelsById,
    regionCode,
    season,
  } = useAppStore();
  const palette = getPalette(themeMode);

  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all');
  const [selectedMatch, setSelectedMatch] = useState<RecipeMatchResult | null>(null);
  const [checkedItems, setCheckedItems] = useState<boolean[]>([]);
  const [unlockedSop, setUnlockedSop] = useState(false);
  const [timerSecondsLeft, setTimerSecondsLeft] = useState<number | null>(null);

  useEffect(() => {
    if (timerSecondsLeft === null || timerSecondsLeft <= 0) return;
    const handle = setInterval(() => {
      setTimerSecondsLeft((prev) => (prev !== null && prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(handle);
  }, [timerSecondsLeft]);

  const ranked = useMemo(() => {
    const partStateTags = CURATED_ENTRY_PART_STATE_TAGS.map((m) => {
      const entry = entriesById.get(m.entryId);
      return {
        ...m,
        displayPhraseVi: `${entry?.commonNameVi ?? m.entryId} (${m.state})`,
      };
    });

    const filteredRecipes =
      categoryFilter === 'all'
        ? ALL_CURATED_RECIPES
        : ALL_CURATED_RECIPES.filter((r) => r.category === categoryFilter);

    return recommendRecipes({
      recipes: filteredRecipes,
      heldGearIds: new Set(heldGearIds),
      foundMaterials,
      entriesById,
      partStateTags,
      tagLabelsById,
      availability: CURATED_REGION_AVAILABILITY,
      regionCode,
      season,
    });
  }, [heldGearIds, foundMaterials, entriesById, tagLabelsById, regionCode, season, categoryFilter]);

  const regionName = VIETNAM_REGIONS.find((r) => r.code === regionCode)?.nameVi ?? regionCode;

  const openRecipe = (match: RecipeMatchResult) => {
    setSelectedMatch(match);
    setTimerSecondsLeft(null);
    const needsGate =
      match.recipe.category === 'food_spice' ||
      match.recipe.riskLevel === 'high' ||
      match.recipe.safetyChecklistVi.length >= 3;
    setCheckedItems(match.recipe.safetyChecklistVi.map(() => false));
    setUnlockedSop(!needsGate);
  };

  const toggleCheck = (index: number) => {
    setCheckedItems((prev) => {
      const next = [...prev];
      next[index] = !next[index];
      if (next.every(Boolean)) {
        setUnlockedSop(true);
      }
      return next;
    });
  };

  const renderRecipeCard = (match: RecipeMatchResult, badgeText: string, tint: 'ready' | 'near' | 'excluded') => {
    const { recipe } = match;
    const bg =
      tint === 'ready'
        ? palette.safeBg
        : tint === 'near'
          ? palette.cautionBg
          : palette.surface;
    const border =
      tint === 'ready'
        ? palette.safeBorder
        : tint === 'near'
          ? palette.cautionBorder
          : palette.border;
    const badgeColor =
      tint === 'ready'
        ? palette.safeText
        : tint === 'near'
          ? palette.cautionText
          : palette.textMuted;

    return (
      <Pressable
        key={recipe.id}
        onPress={() => openRecipe(match)}
        style={[styles.card, { backgroundColor: bg, borderColor: border }]}
      >
        <View style={styles.cardTop}>
          <Text style={[styles.badgeText, { color: badgeColor }]}>{badgeText}</Text>
          <Text style={[styles.metaText, { color: palette.textMuted }]}>
            {recipe.category === 'food_spice' ? 'Ẩm thực Whitelist' : 'Chế tạo'} •{' '}
            {recipe.estimatedMinutes} phút • Rủi ro {recipe.riskLevel}
          </Text>
        </View>
        <Text style={[styles.cardTitle, { color: palette.text }]}>{recipe.titleVi}</Text>
        <Text style={[styles.cardSummary, { color: palette.textMuted }]} numberOfLines={2}>
          {recipe.summaryVi}
        </Text>
        {match.suggestionVi ? (
          <Text style={[styles.hintText, { color: badgeColor }]}>{match.suggestionVi}</Text>
        ) : null}
      </Pressable>
    );
  };

  const recipeDetail: Recipe | null = selectedMatch?.recipe ?? null;

  return (
    <View style={[styles.container, { backgroundColor: palette.bg }]}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={[styles.title, { color: palette.text }]}>Gợi ý Công thức</Text>
        <Text style={[styles.subtitle, { color: palette.textMuted }]}>
          Vùng: {regionName} ({season === 'dry' ? 'Mùa khô' : 'Mùa mưa'}) •{' '}
          {ranked.readyNow.length} làm ngay • {ranked.nearMatch.length} thiếu ít •{' '}
          {ALL_CURATED_RECIPES.length} công thức đã duyệt
        </Text>

        {/* Category pills */}
        <View style={styles.filterRow}>
          {(
            [
              ['all', 'Tất cả (46)'],
              ['bushcraft_utility', 'Chế tạo (36)'],
              ['food_spice', 'Ẩm thực (10)'],
            ] as Array<[CategoryFilter, string]>
          ).map(([key, label]) => {
            const active = categoryFilter === key;
            return (
              <Pressable
                key={key}
                onPress={() => setCategoryFilter(key)}
                style={[
                  styles.filterPill,
                  {
                    backgroundColor: active ? palette.accent : palette.surface,
                    borderColor: active ? palette.accent : palette.border,
                  },
                ]}
              >
                <Text
                  style={{
                    color: active ? palette.accentText : palette.text,
                    fontWeight: '700',
                    fontSize: 13,
                  }}
                >
                  {label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={[styles.sectionTitle, { color: palette.safeText }]}>
          Làm được ngay ({ranked.readyNow.length})
        </Text>
        {ranked.readyNow.length === 0 ? (
          <View style={[styles.emptyCard, { backgroundColor: palette.surface, borderColor: palette.border }]}>
            <Text style={{ color: palette.textMuted, fontSize: 15 }}>
              Chưa có công thức đạt 100%. Hãy quét thêm nguyên liệu hoặc chọn thêm dụng cụ ở tab Túi đồ.
            </Text>
          </View>
        ) : (
          ranked.readyNow.map((m) =>
            renderRecipeCard(m, `100% • ${Math.round(m.finalScore * 100)}đ`, 'ready'),
          )
        )}

        <Text style={[styles.sectionTitle, { color: palette.cautionText }]}>
          Thiếu ít & Dễ kiếm quanh đây ({ranked.nearMatch.length})
        </Text>
        {ranked.nearMatch.length === 0 ? (
          <View style={[styles.emptyCard, { backgroundColor: palette.surface, borderColor: palette.border }]}>
            <Text style={{ color: palette.textMuted, fontSize: 15 }}>
              Không có công thức near-match nào hợp lệ an toàn tại vùng này (Rule 6 đã loại trừ các công thức thiếu thành phần an toàn thiết yếu).
            </Text>
          </View>
        ) : (
          ranked.nearMatch.map((m) =>
            renderRecipeCard(
              m,
              `Thiếu ${m.missingTagIds.length} • ${Math.round(m.finalScore * 100)}đ`,
              'near',
            ),
          )
        )}

        <Text style={[styles.sectionTitle, { color: palette.textMuted }]}>
          Danh mục khác / Chưa đủ đồ ({ranked.excluded.length})
        </Text>
        {ranked.excluded.slice(0, 12).map((m) =>
          renderRecipeCard(m, m.excludedReason ?? 'EXCLUDED', 'excluded'),
        )}
        <View style={{ height: 28 }} />
      </ScrollView>

      {/* SOP Modal */}
      <Modal
        visible={recipeDetail !== null}
        animationType="slide"
        onRequestClose={() => setSelectedMatch(null)}
      >
        {recipeDetail ? (
          <View style={[styles.modalRoot, { backgroundColor: palette.bg }]}>
            <ScrollView contentContainerStyle={styles.modalContent}>
              <Text style={[styles.modalTitle, { color: palette.text }]}>
                {recipeDetail.titleVi}
              </Text>
              <Text style={{ color: palette.textMuted, fontSize: 15, marginBottom: 8 }}>
                {recipeDetail.category === 'food_spice' ? 'Ẩm thực Whitelist' : 'Chế tạo thực địa'} •
                Độ khó {recipeDetail.difficulty}/3 • {recipeDetail.estimatedMinutes} phút • Rủi ro{' '}
                {recipeDetail.riskLevel}
              </Text>
              <Text style={[styles.modalSummary, { color: palette.text }]}>
                {recipeDetail.summaryVi}
              </Text>

              {recipeDetail.safetyWarningsVi.length > 0 ? (
                <View
                  style={[
                    styles.warnBox,
                    { backgroundColor: palette.dangerBg, borderColor: palette.dangerBorder },
                  ]}
                >
                  <Text style={{ color: palette.dangerText, fontWeight: '800', fontSize: 15 }}>
                    ⚠ Cảnh báo an toàn (Khẩn cấp: 112)
                  </Text>
                  {recipeDetail.safetyWarningsVi.map((w, i) => (
                    <Text key={i} style={{ color: palette.dangerText, fontSize: 14, marginTop: 4 }}>
                      • {w}
                    </Text>
                  ))}
                </View>
              ) : null}

              {recipeDetail.safetyChecklistVi.length > 0 && !unlockedSop ? (
                <View
                  style={[
                    styles.warnBox,
                    { backgroundColor: palette.cautionBg, borderColor: palette.cautionBorder },
                  ]}
                >
                  <Text style={{ color: palette.cautionText, fontWeight: '800', fontSize: 16 }}>
                    Khóa an toàn: Tích đủ {recipeDetail.safetyChecklistVi.length} bước xác minh để mở hướng dẫn
                  </Text>
                  {recipeDetail.safetyChecklistVi.map((item, idx) => (
                    <Pressable
                      key={idx}
                      onPress={() => toggleCheck(idx)}
                      style={[
                        styles.checkRow,
                        {
                          borderColor: palette.cautionBorder,
                          backgroundColor: checkedItems[idx] ? palette.safeBg : 'transparent',
                        },
                      ]}
                    >
                      <Text style={{ fontSize: 20, color: palette.cautionText }}>
                        {checkedItems[idx] ? '☑' : '☐'}
                      </Text>
                      <Text style={{ flex: 1, fontSize: 15, color: palette.cautionText }}>
                        {item}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              ) : (
                <View style={{ gap: 10 }}>
                  <Text style={[styles.sectionTitle, { color: palette.text }]}>
                    Hướng dẫn từng bước (SOP)
                  </Text>
                  {timerSecondsLeft !== null ? (
                    <View
                      style={[
                        styles.timerBanner,
                        { backgroundColor: palette.craftBg, borderColor: palette.craftBorder },
                      ]}
                    >
                      <Text style={{ color: palette.craftText, fontWeight: '800', fontSize: 18 }}>
                        {timerSecondsLeft === 0
                          ? '⏱ Hết giờ!'
                          : `⏱ Còn lại: ${Math.floor(timerSecondsLeft / 60)}:${String(
                              timerSecondsLeft % 60,
                            ).padStart(2, '0')}`}
                      </Text>
                      <Pressable onPress={() => setTimerSecondsLeft(null)}>
                        <Text style={{ color: palette.craftText, fontWeight: '700' }}>Tắt</Text>
                      </Pressable>
                    </View>
                  ) : null}
                  {recipeDetail.stepsVi.map((step) => (
                    <View
                      key={step.stepNumber}
                      style={[
                        styles.stepCard,
                        { backgroundColor: palette.surface, borderColor: palette.border },
                      ]}
                    >
                      <Text style={{ color: palette.accent, fontWeight: '800', fontSize: 16 }}>
                        Bước {step.stepNumber}: {step.titleVi}
                      </Text>
                      <Text style={{ color: palette.text, fontSize: 16, lineHeight: 23, marginTop: 4 }}>
                        {step.instructionVi}
                      </Text>
                      {step.safetyNoteVi ? (
                        <Text style={{ color: palette.cautionText, fontSize: 14, marginTop: 6 }}>
                          ⚠ {step.safetyNoteVi}
                        </Text>
                      ) : null}
                      {step.timerSeconds ? (
                        <Pressable
                          onPress={() => setTimerSecondsLeft(step.timerSeconds!)}
                          style={[
                            styles.timerBtn,
                            { backgroundColor: palette.surfaceAlt, borderColor: palette.border },
                          ]}
                        >
                          <Text style={{ color: palette.text, fontWeight: '700' }}>
                            ⏱ Bắt đầu hẹn giờ ({Math.round(step.timerSeconds / 60)} phút)
                          </Text>
                        </Pressable>
                      ) : null}
                    </View>
                  ))}
                </View>
              )}

              <Text style={{ color: palette.textMuted, fontSize: 13, marginTop: 12 }}>
                Kiểm duyệt: {recipeDetail.reviewLevel} • Nguồn ({recipeDetail.sources.length}):{' '}
                {recipeDetail.sources.map((s) => s.title).join('; ')}
              </Text>
            </ScrollView>

            <View style={[styles.modalFooter, { backgroundColor: palette.surface, borderColor: palette.border }]}>
              <Pressable
                onPress={() => setSelectedMatch(null)}
                style={[styles.closeBtn, { backgroundColor: palette.accent }]}
              >
                <Text style={{ color: palette.accentText, fontSize: 16, fontWeight: '800' }}>
                  Đóng hướng dẫn
                </Text>
              </Pressable>
            </View>
          </View>
        ) : null}
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, gap: 10 },
  title: { fontSize: 24, fontWeight: '800' },
  subtitle: { fontSize: 14, lineHeight: 20 },
  filterRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 6 },
  filterPill: {
    minHeight: TOUCH_TARGET_MIN,
    paddingHorizontal: 14,
    borderRadius: 999,
    borderWidth: 1.5,
    justifyContent: 'center',
  },
  sectionTitle: { fontSize: 18, fontWeight: '800', marginTop: 10 },
  card: { padding: 14, borderRadius: 14, borderWidth: 1.5, gap: 5 },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', flexWrap: 'wrap', gap: 4 },
  badgeText: { fontSize: 13, fontWeight: '800' },
  metaText: { fontSize: 12 },
  cardTitle: { fontSize: 17, fontWeight: '800' },
  cardSummary: { fontSize: 14, lineHeight: 20 },
  hintText: { fontSize: 13, fontWeight: '700', marginTop: 3 },
  emptyCard: { padding: 14, borderRadius: 12, borderWidth: 1 },
  modalRoot: { flex: 1 },
  modalContent: { padding: 18, gap: 10, paddingBottom: 32 },
  modalTitle: { fontSize: 22, fontWeight: '800' },
  modalSummary: { fontSize: 16, lineHeight: 22 },
  warnBox: { padding: 14, borderRadius: 12, borderWidth: 1.5, gap: 6 },
  checkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minHeight: TOUCH_TARGET_MIN,
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
    marginTop: 4,
  },
  timerBanner: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1.5,
  },
  stepCard: { padding: 14, borderRadius: 12, borderWidth: 1.5, gap: 4 },
  timerBtn: {
    marginTop: 8,
    minHeight: TOUCH_TARGET_MIN,
    paddingHorizontal: 14,
    borderRadius: 10,
    borderWidth: 1,
    justifyContent: 'center',
    alignSelf: 'flex-start',
  },
  modalFooter: { padding: 14, borderTopWidth: 1 },
  closeBtn: {
    minHeight: TOUCH_TARGET_MIN + 4,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
