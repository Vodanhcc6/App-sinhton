import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import {
  Body,
  Button,
  Caption,
  EmptyState,
  Icon,
  ListGroup,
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

function Requirements({ title, items, empty }: { title: string; items: Requirement[]; empty: string }) {
  const palette = usePalette();
  const missing = items.filter((item) => !item.met);
  const held = items.filter((item) => item.met);
  return (
    <View style={styles.section}>
      <SectionTitle>{title} · Có {held.length}/{items.length}</SectionTitle>
      {!items.length && <Body muted>{empty}</Body>}
      <ListGroup>
        {[...missing, ...held].map(({ id, name, hint, met, critical }) => {
          const color = met ? palette.accent : critical ? palette.dangerText : palette.text;
          return (
            <View key={id} style={styles.req}>
              <View style={styles.reqText}>
                <Text style={[TYPE.bodyStrong, { color: palette.text }]}>{name}</Text>
                {hint ? <Caption>{hint}</Caption> : null}
                {critical && (
                  <Text style={[TYPE.bodyStrong, { color: palette.cautionText }]}>
                    <Icon name="alert" size={ICON_SIZE.small} color={palette.cautionText} /> Thiết yếu an toàn
                  </Text>
                )}
              </View>
              <View style={styles.status}>
                <Icon name={met ? 'check' : 'close'} size={ICON_SIZE.small} color={color} />
                <Text style={[TYPE.bodyStrong, { color }]}>{met ? 'Có' : 'Thiếu'}</Text>
              </View>
            </View>
          );
        })}
      </ListGroup>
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
        <Requirements
          title="Dụng cụ"
          empty="Không yêu cầu dụng cụ cố định."
          items={recipe.requiredGear.map((req) => ({
            id: req.gearId,
            name: GEAR_NAME_BY_ID.get(req.gearId) ?? req.gearId,
            hint: req.noteVi,
            met: heldGearIds.includes(req.gearId),
            critical: req.isSafetyCritical,
          }))}
        />
        <Requirements
          title="Nguyên liệu"
          empty="Không yêu cầu nguyên liệu tự nhiên."
          items={recipe.requiredTags.map((req) => ({
            id: req.tagId,
            name: tagLabelsById.get(req.tagId) ?? req.tagId,
            hint: req.quantityHintVi ? `Định lượng: ${req.quantityHintVi}` : undefined,
            met: match.matchedTagIds.includes(req.tagId),
            critical: req.isSafetyCritical,
          }))}
        />
        <Caption>
          {recipe.category === 'food_spice' ? 'Ẩm thực whitelist' : 'Chế tạo thực địa'} ·{' '}
          Kiểm duyệt: {REVIEW_LEVEL_LABELS_VI[recipe.reviewLevel]}. Nguồn ({recipe.sources.length}):{' '}
          {recipe.sources.map((s) => s.title).join('; ')}
        </Caption>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  meta: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACE.sm },
  section: { gap: SPACE.sm },
  req: { flexDirection: 'row', alignItems: 'center', gap: SPACE.sm, padding: SPACE.md },
  reqText: { flex: 1, gap: SPACE.xs },
  status: { flexDirection: 'row', alignItems: 'center', gap: SPACE.xs },
});
