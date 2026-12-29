import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import {
  Body,
  Button,
  Caption,
  Disclosure,
  EmptyState,
  Icon,
  Screen,
  SectionTitle,
  contentStyle,
  usePalette,
} from '../../components/ui';
import { useNavigation } from '../../navigation/navigation';
import { useAppStore } from '../../state/app-store';
import { useEvaluatedRecipe } from '../../state/use-recipe-ranking';
import { ICON_SIZE, REVIEW_LEVEL_LABELS_VI, RISK_LABELS_VI, SPACE, TYPE } from '../../theme/outdoor-theme';
import { GEAR_NAME_BY_ID } from './recipe-status';
import { RecipeWarnings } from './RecipeWarnings';

interface Requirement {
  id: string;
  name: string;
  hint?: string;
  met: boolean;
  critical: boolean;
}

function Requirements({ title, items }: { title: string; items: Requirement[] }) {
  const palette = usePalette();
  if (!items.length) return null;
  return (
    <View style={styles.section}>
      <SectionTitle>{title} ({items.length})</SectionTitle>
      {items.map(({ id, name, hint, met, critical }) => (
        <View key={id} style={styles.req}>
          <Text style={[TYPE.bodyStrong, { color: critical && !met ? palette.dangerText : palette.text }]}>
            {name}
          </Text>
          {critical && (
            <Text style={[TYPE.bodyStrong, { color: palette.cautionText }]}>
              <Icon name="alert" size={ICON_SIZE.small} color={palette.cautionText} /> Thiết yếu an toàn
            </Text>
          )}
          {hint ? <Caption>{hint}</Caption> : null}
        </View>
      ))}
    </View>
  );
}

export function RecipeDetailScreen({ recipeId }: { recipeId: string }) {
  const match = useEvaluatedRecipe(recipeId);
  const { heldGearIds, tagLabelsById } = useAppStore();
  const { push } = useNavigation();
  const palette = usePalette();

  if (!match || match.recipe.status !== 'approved' || match.recipe.isQuarantined) {
    return (
      <Screen title="Công thức" back>
        <EmptyState title="Không tìm thấy công thức" body="Quay lại danh sách và chọn lại." />
      </Screen>
    );
  }

  const { recipe } = match;
  const high = recipe.riskLevel === 'high';
  const riskColor = high ? palette.cautionText : palette.textMuted;
  const gear = recipe.requiredGear.map((req) => ({
    id: req.gearId,
    name: GEAR_NAME_BY_ID.get(req.gearId) ?? req.gearId,
    hint: req.noteVi,
    met: heldGearIds.includes(req.gearId),
    critical: req.isSafetyCritical,
  }));
  const materials = recipe.requiredTags.map((req) => ({
    id: req.tagId,
    name: tagLabelsById.get(req.tagId) ?? req.tagId,
    hint: req.quantityHintVi ? `Định lượng: ${req.quantityHintVi}` : undefined,
    met: match.matchedTagIds.includes(req.tagId),
    critical: req.isSafetyCritical,
  }));
  const missingGear = gear.filter((item) => !item.met);
  const missingMaterials = materials.filter((item) => !item.met);
  const heldGear = gear.filter((item) => item.met);
  const heldMaterials = materials.filter((item) => item.met);
  const heldCount = heldGear.length + heldMaterials.length;
  return (
    <Screen
      title="Công thức"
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
        <SectionTitle>{recipe.titleVi}</SectionTitle>
        <View style={styles.meta}>
          <View style={styles.status}>
            <Icon name="clock-outline" size={ICON_SIZE.small} color={palette.textMuted} />
            <Caption>{recipe.estimatedMinutes} phút</Caption>
          </View>
          <View style={styles.status}>
            <Icon name="signal" size={ICON_SIZE.small} color={palette.textMuted} />
            <Caption>Độ khó {recipe.difficulty}/3</Caption>
          </View>
          <View style={[styles.status, high && { backgroundColor: palette.cautionBg }]}>
            <Icon name="alert" size={ICON_SIZE.small} color={riskColor} />
            <Text style={[TYPE.badge, { color: riskColor }]}>
              Rủi ro {RISK_LABELS_VI[recipe.riskLevel]}
            </Text>
          </View>
        </View>
        <RecipeWarnings recipe={recipe} />
        <Body>{recipe.summaryVi}</Body>
        {missingGear.length === 0 && missingMaterials.length === 0 && (
          <SectionTitle>Đủ đồ</SectionTitle>
        )}
        <Requirements title="Dụng cụ còn thiếu" items={missingGear} />
        <Requirements title="Nguyên liệu còn thiếu" items={missingMaterials} />
        {!gear.length && <Body muted>Không yêu cầu dụng cụ cố định.</Body>}
        {!materials.length && <Body muted>Không yêu cầu nguyên liệu tự nhiên.</Body>}
        {heldCount > 0 && (
          <Disclosure title={`Đã có (${heldCount})`}>
            <Requirements title="Dụng cụ" items={heldGear} />
            <Requirements title="Nguyên liệu" items={heldMaterials} />
          </Disclosure>
        )}
        <Disclosure title={`Nguồn (${recipe.sources.length})`}>
          <Caption>
            {recipe.category === 'food_spice' ? 'Ẩm thực trong danh sách cho phép' : 'Chế tạo thực địa'} ·{' '}
            {REVIEW_LEVEL_LABELS_VI[recipe.reviewLevel]}
          </Caption>
          {recipe.sources.map((source, index) => (
            <Caption key={index}>{source.title}</Caption>
          ))}
        </Disclosure>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  meta: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACE.sm },
  section: { gap: SPACE.md },
  req: { gap: SPACE.xs },
  status: { flexDirection: 'row', alignItems: 'center', gap: SPACE.xs },
});
