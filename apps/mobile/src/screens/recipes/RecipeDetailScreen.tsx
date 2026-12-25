import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { EMERGENCY_NUMBER, GEAR_ITEMS_SEED } from '@app-sinhton/core';
import {
  Banner,
  Body,
  Button,
  Caption,
  Card,
  EmptyState,
  Screen,
  SectionTitle,
  contentStyle,
  usePalette,
} from '../../components/ui';
import { useNavigation } from '../../navigation/navigation';
import { ACADEMIC_DATA_DISCLAIMER_VI } from '../../safety/checklists';
import { useAppStore } from '../../state/app-store';
import { useEvaluatedRecipe } from '../../state/use-recipe-ranking';
import { REVIEW_LEVEL_LABELS_VI, RISK_LABELS_VI, SPACE, TYPE } from '../../theme/outdoor-theme';

const GEAR_NAME_BY_ID = new Map(GEAR_ITEMS_SEED.map((g) => [g.id, g.nameVi]));

function Requirement({
  name,
  hint,
  met,
  critical,
}: {
  name: string;
  hint?: string;
  met: boolean;
  critical: boolean;
}) {
  const palette = usePalette();
  return (
    <View style={[styles.req, { borderTopColor: palette.border }]}>
      <View style={styles.reqText}>
        <Text style={[TYPE.bodyStrong, { color: palette.text }]}>{name}</Text>
        {hint ? <Caption>{hint}</Caption> : null}
        {critical ? (
          <Text style={[TYPE.bodyStrong, { color: palette.cautionText }]}>▲ Thiết yếu an toàn</Text>
        ) : null}
      </View>
      <Text
        style={[
          TYPE.bodyStrong,
          { color: met ? palette.accent : critical ? palette.dangerText : palette.text },
        ]}
      >
        {met ? '✓ Có' : '✕ Thiếu'}
      </Text>
    </View>
  );
}

export function RecipeDetailScreen({ recipeId }: { recipeId: string }) {
  const match = useEvaluatedRecipe(recipeId);
  const { heldGearIds, tagLabelsById } = useAppStore();
  const { push } = useNavigation();

  if (!match) {
    return (
      <Screen title="Công thức" back>
        <EmptyState title="Không tìm thấy công thức" body="Quay lại danh sách và chọn lại." />
      </Screen>
    );
  }

  const { recipe } = match;
  return (
    <Screen
      title={recipe.titleVi}
      back
      footer={
        <Button
          label="Bắt đầu làm"
          large
          onPress={() => push({ name: 'recipeCook', recipeId: recipe.id })}
        />
      }
    >
      <ScrollView contentContainerStyle={contentStyle}>
        <Caption>
          {recipe.category === 'food_spice' ? 'Ẩm thực whitelist' : 'Chế tạo thực địa'} · Độ khó{' '}
          {recipe.difficulty}/3 · {recipe.estimatedMinutes} phút · Rủi ro{' '}
          {RISK_LABELS_VI[recipe.riskLevel]}
        </Caption>
        {recipe.category === 'food_spice' ? (
          <Banner tone="caution" lines={[ACADEMIC_DATA_DISCLAIMER_VI]} />
        ) : null}
        <Body>{recipe.summaryVi}</Body>

        {recipe.safetyWarningsVi.length > 0 ? (
          <Banner
            tone="danger"
            title={`▲ Cảnh báo an toàn (khẩn cấp: ${EMERGENCY_NUMBER})`}
            lines={recipe.safetyWarningsVi}
          />
        ) : null}

        <Card>
          <SectionTitle>Dụng cụ ({recipe.requiredGear.length})</SectionTitle>
          {recipe.requiredGear.length === 0 ? (
            <Body muted>Không yêu cầu dụng cụ cố định.</Body>
          ) : (
            recipe.requiredGear.map((req) => (
              <Requirement
                key={req.gearId}
                name={GEAR_NAME_BY_ID.get(req.gearId) ?? req.gearId}
                hint={req.noteVi}
                met={heldGearIds.includes(req.gearId)}
                critical={req.isSafetyCritical}
              />
            ))
          )}
        </Card>

        <Card>
          <SectionTitle>Nguyên liệu ({recipe.requiredTags.length})</SectionTitle>
          {recipe.requiredTags.length === 0 ? (
            <Body muted>Không yêu cầu nguyên liệu tự nhiên.</Body>
          ) : (
            recipe.requiredTags.map((req) => (
              <Requirement
                key={req.tagId}
                name={tagLabelsById.get(req.tagId) ?? req.tagId}
                hint={req.quantityHintVi ? `Định lượng: ${req.quantityHintVi}` : undefined}
                met={match.matchedTagIds.includes(req.tagId)}
                critical={req.isSafetyCritical}
              />
            ))
          )}
        </Card>

        <Caption>
          Kiểm duyệt: {REVIEW_LEVEL_LABELS_VI[recipe.reviewLevel]}. Nguồn ({recipe.sources.length}):{' '}
          {recipe.sources.map((s) => s.title).join('; ')}
        </Caption>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  req: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACE.md,
    paddingVertical: SPACE.md,
    borderTopWidth: 1,
  },
  reqText: { flex: 1, gap: 2 },
});
