import React, { useEffect, useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import {
  ALL_CURATED_RECIPES,
  CURATED_ENTRY_PART_STATE_TAGS,
  CURATED_REGION_AVAILABILITY,
  GEAR_ITEMS_SEED,
  MATERIAL_TAGS_SEED,
  recommendRecipes,
  type EvaluatedRecipe,
  type Recipe,
} from '@app-sinhton/core';
import { useAppStore } from '../state/app-store';
import {
  TOUCH_TARGET_MIN,
  VIETNAM_REGIONS,
  getPalette,
  normalizeViSearch,
} from '../theme/outdoor-theme';

type CategoryFilter = 'all' | 'bushcraft_utility' | 'food_spice';

const EDIBLE_TAG_IDS = new Set<string>(
  MATERIAL_TAGS_SEED.filter((t) => t.isEdibleTag).map((t) => t.id),
);

const GEAR_NAME_BY_ID = new Map<string, string>(
  GEAR_ITEMS_SEED.map((g) => [g.id, g.nameVi]),
);

const EXCLUSION_REASON_VI: Record<string, string> = {
  MISSING_SAFETY_CRITICAL_GEAR: 'Thiếu dụng cụ an toàn thiết yếu',
  MISSING_SAFETY_CRITICAL_TAG: 'Thiếu nguyên liệu an toàn thiết yếu',
  MISSING_REQUIRED_GEAR: 'Thiếu dụng cụ',
  TOO_MANY_MISSING_TAGS: 'Thiếu >2 nguyên liệu',
  LOW_REGIONAL_AVAILABILITY: 'Ít phổ biến tại vùng này',
  UNAPPROVED_RECIPE: 'Chưa duyệt',
  QUARANTINED_RECIPE: 'Đang tạm khoá',
  INVALID_REVIEW_METADATA: 'Thiếu nguồn kiểm duyệt',
};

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
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMatch, setSelectedMatch] = useState<EvaluatedRecipe | null>(null);
  const [checkedItems, setCheckedItems] = useState<boolean[]>([]);
  const [completedSteps, setCompletedSteps] = useState<Record<number, boolean>>({});
  const [unlockedSop, setUnlockedSop] = useState(false);
  const [timerSecondsLeft, setTimerSecondsLeft] = useState<number | null>(null);

  useEffect(() => {
    if (timerSecondsLeft === null || timerSecondsLeft <= 0) return;
    const handle = setInterval(() => {
      setTimerSecondsLeft((prev) => (prev !== null && prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(handle);
  }, [timerSecondsLeft]);

  const categoryCounts = useMemo(() => {
    let bushcraft = 0;
    let food = 0;
    for (const r of ALL_CURATED_RECIPES) {
      if (r.category === 'bushcraft_utility') bushcraft += 1;
      else if (r.category === 'food_spice') food += 1;
    }
    return {
      all: ALL_CURATED_RECIPES.length,
      bushcraft,
      food,
    };
  }, []);

  const ranked = useMemo(() => {
    const partStateTags = CURATED_ENTRY_PART_STATE_TAGS.map((m) => {
      const entry = entriesById.get(m.entryId);
      return {
        ...m,
        displayPhraseVi: `${entry?.commonNameVi ?? m.entryId} (${m.state})`,
      };
    });

    const q = normalizeViSearch(searchQuery);
    const filteredRecipes = ALL_CURATED_RECIPES.filter((r) => {
      if (categoryFilter !== 'all' && r.category !== categoryFilter) return false;
      if (!q) return true;
      const hay = normalizeViSearch(`${r.titleVi} ${r.summaryVi}`);
      return hay.includes(q);
    });

    return recommendRecipes({
      recipes: filteredRecipes,
      heldGearIds: new Set(heldGearIds),
      foundMaterials,
      entriesById,
      partStateTags,
      tagLabelsById,
      edibleTagIds: EDIBLE_TAG_IDS,
      availability: CURATED_REGION_AVAILABILITY,
      regionCode,
      season,
    });
  }, [
    heldGearIds,
    foundMaterials,
    entriesById,
    tagLabelsById,
    regionCode,
    season,
    categoryFilter,
    searchQuery,
  ]);

  const regionName = VIETNAM_REGIONS.find((r) => r.code === regionCode)?.nameVi ?? regionCode;
  const totalFilteredCount =
    ranked.readyNow.length + ranked.nearMatch.length + ranked.excluded.length;

  const openRecipe = (match: EvaluatedRecipe) => {
    setSelectedMatch(match);
    setTimerSecondsLeft(null);
    setCompletedSteps({});
    // Rule 4: strictly lock SOP behind safetyChecklistVi for food_spice, high risk, or >=3 checks.
    const needsGate =
      match.recipe.category === 'food_spice' ||
      match.recipe.riskLevel === 'high' ||
      match.recipe.safetyChecklistVi.length >= 3;
    setCheckedItems(match.recipe.safetyChecklistVi.map(() => false));
    setUnlockedSop(!needsGate);
  };

  const closeRecipe = () => {
    setSelectedMatch(null);
    setCompletedSteps({});
    setTimerSecondsLeft(null);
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

  const toggleStepDone = (stepNumber: number) => {
    setCompletedSteps((prev) => ({
      ...prev,
      [stepNumber]: !prev[stepNumber],
    }));
  };

  const renderRecipeCard = (
    match: EvaluatedRecipe,
    badgeText: string,
    tint: 'ready' | 'near' | 'excluded',
  ) => {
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
        accessibilityRole="button"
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
  const completedStepCount = recipeDetail
    ? recipeDetail.stepsVi.filter((s) => completedSteps[s.stepNumber]).length
    : 0;

  return (
    <View style={[styles.container, { backgroundColor: palette.bg }]}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={[styles.title, { color: palette.text }]}>Gợi ý Công thức</Text>
        <Text style={[styles.subtitle, { color: palette.textMuted }]}>
          Vùng: {regionName} ({season === 'dry' ? 'Mùa khô' : 'Mùa mưa'}) •{' '}
          {ranked.readyNow.length} làm ngay • {ranked.nearMatch.length} thiếu ít •{' '}
          {categoryCounts.all} công thức đã duyệt
        </Text>

        {/* Accent-insensitive Search */}
        <View style={styles.searchRow}>
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Tìm công thức (có dấu hoặc không dấu)..."
            placeholderTextColor={palette.textMuted}
            style={[
              styles.searchInput,
              {
                flex: 1,
                backgroundColor: palette.surface,
                borderColor: palette.border,
                color: palette.text,
              },
            ]}
          />
          {searchQuery.length > 0 ? (
            <Pressable
              onPress={() => setSearchQuery('')}
              accessibilityRole="button"
              style={[
                styles.clearSearchBtn,
                { backgroundColor: palette.surfaceAlt, borderColor: palette.border },
              ]}
            >
              <Text style={{ color: palette.text, fontWeight: '700', fontSize: 13 }}>Xoá</Text>
            </Pressable>
          ) : null}
        </View>

        {/* Category pills (dynamic counts) */}
        <View style={styles.filterRow}>
          {(
            [
              ['all', `Tất cả (${categoryCounts.all})`],
              ['bushcraft_utility', `Chế tạo (${categoryCounts.bushcraft})`],
              ['food_spice', `Ẩm thực (${categoryCounts.food})`],
            ] as Array<[CategoryFilter, string]>
          ).map(([key, label]) => {
            const active = categoryFilter === key;
            return (
              <Pressable
                key={key}
                onPress={() => setCategoryFilter(key)}
                accessibilityRole="button"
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

        {totalFilteredCount === 0 && searchQuery.trim().length > 0 ? (
          <View style={[styles.emptyCard, { backgroundColor: palette.surface, borderColor: palette.border }]}>
            <Text style={{ color: palette.textMuted, fontSize: 15 }}>
              Không tìm thấy công thức nào khớp với "{searchQuery.trim()}".
            </Text>
          </View>
        ) : null}

        <Text style={[styles.sectionTitle, { color: palette.safeText }]}>
          Làm được ngay ({ranked.readyNow.length})
        </Text>
        {ranked.readyNow.length === 0 ? (
          <View style={[styles.emptyCard, { backgroundColor: palette.surface, borderColor: palette.border }]}>
            <Text style={{ color: palette.textMuted, fontSize: 15 }}>
              Chưa có công thức đạt 100%. Hãy quét thêm nguyên liệu hoặc chọn thêm dụng cụ / kịch bản Demo ở tab Túi đồ.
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
        {ranked.excluded.slice(0, 12).map((m) => {
          const reasonLabel = m.excludedReason
            ? (EXCLUSION_REASON_VI[m.excludedReason] ?? m.excludedReason)
            : 'Chưa đủ điều kiện';
          return renderRecipeCard(m, reasonLabel, 'excluded');
        })}
        {ranked.excluded.length > 12 ? (
          <Text style={{ color: palette.textMuted, fontSize: 13, marginTop: 4 }}>
            Đang hiển thị 12/{ranked.excluded.length} mục — dùng ô tìm kiếm hoặc bộ lọc để thu hẹp.
          </Text>
        ) : null}
        <View style={{ height: 28 }} />
      </ScrollView>

      {/* SOP Modal */}
      <Modal
        visible={recipeDetail !== null}
        animationType="slide"
        onRequestClose={closeRecipe}
      >
        {recipeDetail && selectedMatch ? (
          <View style={[styles.modalRoot, { backgroundColor: palette.bg }]}>
            <ScrollView contentContainerStyle={styles.modalContent}>
              <Text style={[styles.modalTitle, { color: palette.text }]}>
                {recipeDetail.titleVi}
              </Text>
              <Text style={{ color: palette.textMuted, fontSize: 15, marginBottom: 4 }}>
                {recipeDetail.category === 'food_spice' ? 'Ẩm thực Whitelist' : 'Chế tạo thực địa'} •
                Độ khó {recipeDetail.difficulty}/3 • {recipeDetail.estimatedMinutes} phút • Rủi ro{' '}
                {recipeDetail.riskLevel}
              </Text>
              <Text style={[styles.modalSummary, { color: palette.text }]}>
                {recipeDetail.summaryVi}
              </Text>

              {/* Required Gear & Material Tags Card */}
              <View
                style={[
                  styles.reqCard,
                  { backgroundColor: palette.surface, borderColor: palette.border },
                ]}
              >
                <Text style={[styles.reqCardTitle, { color: palette.text }]}>
                  Dụng cụ & Nguyên liệu yêu cầu
                </Text>

                <Text style={[styles.reqSubTitle, { color: palette.textMuted }]}>
                  Dụng cụ mang theo ({recipeDetail.requiredGear.length})
                </Text>
                {recipeDetail.requiredGear.length === 0 ? (
                  <Text style={{ color: palette.textMuted, fontSize: 13 }}>
                    Không yêu cầu dụng cụ cố định.
                  </Text>
                ) : (
                  recipeDetail.requiredGear.map((req) => {
                    const hasGear = heldGearIds.includes(req.gearId);
                    const gearName = GEAR_NAME_BY_ID.get(req.gearId) ?? req.gearId;
                    return (
                      <View
                        key={req.gearId}
                        style={[
                          styles.reqRow,
                          {
                            backgroundColor: hasGear ? palette.safeBg : palette.surfaceAlt,
                            borderColor: hasGear ? palette.safeBorder : palette.border,
                          },
                        ]}
                      >
                        <View style={{ flex: 1 }}>
                          <Text style={{ color: palette.text, fontSize: 14, fontWeight: '700' }}>
                            {gearName}
                          </Text>
                          {req.isSafetyCritical ? (
                            <View
                              style={[
                                styles.criticalBadge,
                                {
                                  backgroundColor: palette.dangerBg,
                                  borderColor: palette.dangerBorder,
                                },
                              ]}
                            >
                              <Text style={{ color: palette.dangerText, fontSize: 11, fontWeight: '800' }}>
                                Thiết yếu an toàn
                              </Text>
                            </View>
                          ) : null}
                        </View>
                        <Text
                          style={{
                            color: hasGear ? palette.safeText : palette.dangerText,
                            fontSize: 13,
                            fontWeight: '800',
                          }}
                        >
                          {hasGear ? '✓ Đã có' : '✗ Thiếu'}
                        </Text>
                      </View>
                    );
                  })
                )}

                <Text style={[styles.reqSubTitle, { color: palette.textMuted, marginTop: 8 }]}>
                  Material Tags ({recipeDetail.requiredTags.length})
                </Text>
                {recipeDetail.requiredTags.length === 0 ? (
                  <Text style={{ color: palette.textMuted, fontSize: 13 }}>
                    Không yêu cầu nguyên liệu tự nhiên.
                  </Text>
                ) : (
                  recipeDetail.requiredTags.map((req) => {
                    const matched = selectedMatch.matchedTagIds.includes(req.tagId);
                    const tagLabel = tagLabelsById.get(req.tagId) ?? req.tagId;
                    return (
                      <View
                        key={req.tagId}
                        style={[
                          styles.reqRow,
                          {
                            backgroundColor: matched ? palette.safeBg : palette.surfaceAlt,
                            borderColor: matched ? palette.safeBorder : palette.border,
                          },
                        ]}
                      >
                        <View style={{ flex: 1 }}>
                          <Text style={{ color: palette.text, fontSize: 14, fontWeight: '700' }}>
                            {tagLabel}
                          </Text>
                          {req.quantityHintVi ? (
                            <Text style={{ color: palette.textMuted, fontSize: 12, marginTop: 2 }}>
                              Định lượng: {req.quantityHintVi}
                            </Text>
                          ) : null}
                          {req.isSafetyCritical ? (
                            <View
                              style={[
                                styles.criticalBadge,
                                {
                                  backgroundColor: palette.dangerBg,
                                  borderColor: palette.dangerBorder,
                                },
                              ]}
                            >
                              <Text style={{ color: palette.dangerText, fontSize: 11, fontWeight: '800' }}>
                                Thiết yếu an toàn
                              </Text>
                            </View>
                          ) : null}
                        </View>
                        <Text
                          style={{
                            color: matched ? palette.safeText : palette.cautionText,
                            fontSize: 13,
                            fontWeight: '800',
                          }}
                        >
                          {matched ? '✓ Đã khớp' : '✗ Thiếu'}
                        </Text>
                      </View>
                    );
                  })
                )}
              </View>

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
                      accessibilityRole="checkbox"
                      accessibilityState={{ checked: Boolean(checkedItems[idx]) }}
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
                  <View style={styles.sopHeaderRow}>
                    <Text style={[styles.sectionTitle, { color: palette.text, marginTop: 0 }]}>
                      Hướng dẫn từng bước (SOP)
                    </Text>
                    <View
                      style={[
                        styles.progressPill,
                        {
                          backgroundColor:
                            completedStepCount === recipeDetail.stepsVi.length
                              ? palette.safeBg
                              : palette.surfaceAlt,
                          borderColor:
                            completedStepCount === recipeDetail.stepsVi.length
                              ? palette.safeBorder
                              : palette.border,
                        },
                      ]}
                    >
                      <Text
                        style={{
                          color:
                            completedStepCount === recipeDetail.stepsVi.length
                              ? palette.safeText
                              : palette.textMuted,
                          fontSize: 12,
                          fontWeight: '800',
                        }}
                      >
                        Đã xong {completedStepCount}/{recipeDetail.stepsVi.length}
                      </Text>
                    </View>
                  </View>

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
                      <Pressable
                        onPress={() => setTimerSecondsLeft(null)}
                        accessibilityRole="button"
                        style={styles.timerCloseBtn}
                      >
                        <Text style={{ color: palette.craftText, fontWeight: '800', fontSize: 14 }}>
                          Tắt
                        </Text>
                      </Pressable>
                    </View>
                  ) : null}

                  {recipeDetail.stepsVi.map((step) => {
                    const done = Boolean(completedSteps[step.stepNumber]);
                    return (
                      <View
                        key={step.stepNumber}
                        style={[
                          styles.stepCard,
                          {
                            backgroundColor: done ? palette.safeBg : palette.surface,
                            borderColor: done ? palette.safeBorder : palette.border,
                          },
                        ]}
                      >
                        <Pressable
                          onPress={() => toggleStepDone(step.stepNumber)}
                          accessibilityRole="checkbox"
                          accessibilityState={{ checked: done }}
                          style={styles.stepCheckHeader}
                        >
                          <Text
                            style={{
                              fontSize: 22,
                              color: done ? palette.safeText : palette.accent,
                            }}
                          >
                            {done ? '☑' : '☐'}
                          </Text>
                          <Text
                            style={{
                              flex: 1,
                              color: done ? palette.safeText : palette.accent,
                              fontWeight: '800',
                              fontSize: 16,
                              textDecorationLine: done ? 'line-through' : 'none',
                            }}
                          >
                            Bước {step.stepNumber}: {step.titleVi}
                          </Text>
                        </Pressable>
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
                            accessibilityRole="button"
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
                    );
                  })}
                </View>
              )}

              <Text style={{ color: palette.textMuted, fontSize: 13, marginTop: 12 }}>
                Kiểm duyệt: {recipeDetail.reviewLevel} • Nguồn ({recipeDetail.sources.length}):{' '}
                {recipeDetail.sources.map((s) => s.title).join('; ')}
              </Text>
            </ScrollView>

            <View style={[styles.modalFooter, { backgroundColor: palette.surface, borderColor: palette.border }]}>
              <Pressable
                onPress={closeRecipe}
                accessibilityRole="button"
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
  searchRow: { flexDirection: 'row', gap: 8, marginTop: 4, alignItems: 'center' },
  searchInput: {
    minHeight: TOUCH_TARGET_MIN,
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: 1.5,
    fontSize: 15,
  },
  clearSearchBtn: {
    minHeight: TOUCH_TARGET_MIN,
    minWidth: TOUCH_TARGET_MIN,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1.5,
    justifyContent: 'center',
    alignItems: 'center',
  },
  filterRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 2 },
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
  reqCard: { padding: 14, borderRadius: 12, borderWidth: 1.5, gap: 6 },
  reqCardTitle: { fontSize: 16, fontWeight: '800' },
  reqSubTitle: { fontSize: 13, fontWeight: '700', marginTop: 2 },
  reqRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
  },
  criticalBadge: {
    alignSelf: 'flex-start',
    marginTop: 4,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
    borderWidth: 1,
  },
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
  sopHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 6,
    gap: 8,
  },
  progressPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
  },
  timerBanner: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    paddingLeft: 12,
    paddingRight: 6,
    borderRadius: 12,
    borderWidth: 1.5,
  },
  timerCloseBtn: {
    minHeight: TOUCH_TARGET_MIN,
    minWidth: TOUCH_TARGET_MIN,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 10,
  },
  stepCard: { padding: 14, borderRadius: 12, borderWidth: 1.5, gap: 4 },
  stepCheckHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minHeight: TOUCH_TARGET_MIN,
  },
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
