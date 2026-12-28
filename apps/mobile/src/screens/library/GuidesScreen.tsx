import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import {
  ALL_CURATED_RECIPES,
  EMERGENCY_NUMBER,
  SURVIVAL_KNOWLEDGE_GUIDES,
} from '@app-sinhton/core';
import {
  Banner,
  Body,
  Caption,
  Disclosure,
  EmptyState,
  Icon,
  ListGroup,
  ListRow,
  Screen,
  SectionTitle,
  contentStyle,
  usePalette,
} from '../../components/ui';
import { useNavigation } from '../../navigation/navigation';
import { SPACE, TOUCH_TARGET_CRITICAL, TYPE } from '../../theme/outdoor-theme';

export function GuidesScreen() {
  const { push } = useNavigation();
  const palette = usePalette();
  return (
    <Screen title="Cẩm nang sinh tồn" back>
      <ScrollView contentContainerStyle={contentStyle}>
        <Banner
          tone="danger"
          title={`Khẩn cấp tại Việt Nam: gọi ${EMERGENCY_NUMBER}`}
          lines={[
            'Đồ án học thuật, không thay thế huấn luyện sơ cứu hoặc lực lượng cứu hộ chuyên nghiệp.',
          ]}
        />
        <ListGroup>
          {SURVIVAL_KNOWLEDGE_GUIDES.map((guide) => (
            <Pressable
              key={guide.id}
              accessibilityRole="button"
              accessibilityLabel={guide.titleVi}
              onPress={() => push({ name: 'guideDetail', guideId: guide.id })}
              style={({ pressed }) => [styles.row, pressed && { backgroundColor: palette.surfaceAlt }]}
            >
              <Text numberOfLines={1} style={[TYPE.bodyStrong, styles.title, { color: palette.text }]}>
                {guide.titleVi}
              </Text>
              <Icon name="chevron-right" color={palette.textMuted} />
            </Pressable>
          ))}
        </ListGroup>
      </ScrollView>
    </Screen>
  );
}

export function GuideDetailScreen({ guideId }: { guideId: string }) {
  const { push } = useNavigation();
  const guide = SURVIVAL_KNOWLEDGE_GUIDES.find((g) => g.id === guideId);
  if (!guide) {
    return (
      <Screen title="Cẩm nang" back>
        <EmptyState title="Không tìm thấy bài" body="Quay lại danh sách và chọn lại." />
      </Screen>
    );
  }
  const recipes = ALL_CURATED_RECIPES.filter((r) => guide.relatedRecipeIds.includes(r.id));
  return (
    <Screen title="Cẩm nang" back>
      <ScrollView contentContainerStyle={contentStyle}>
        <SectionTitle>{guide.titleVi}</SectionTitle>
        <Body>{guide.summaryVi}</Body>
        {guide.fieldWarningsVi.length > 0 ? (
          <Banner
            tone="danger"
            title={`Cảnh báo thực địa (${guide.fieldWarningsVi.length})`}
            titleIcon="alert"
            lines={guide.fieldWarningsVi}
          />
        ) : null}
        <SectionTitle>Nguyên tắc chính ({guide.keyPrinciplesVi.length})</SectionTitle>
        {guide.keyPrinciplesVi.map((p, i) => (
          <Body key={i}>
            {i + 1}. {p}
          </Body>
        ))}
        {recipes.length > 0 && (
          <Disclosure title={`Công thức liên quan (${recipes.length})`}>
            <ListGroup>
              {recipes.map((r) => (
                <ListRow
                  key={r.id}
                  title={r.titleVi}
                  subtitle={`${r.estimatedMinutes} phút`}
                  onPress={() => push({ name: 'recipeDetail', recipeId: r.id })}
                />
              ))}
            </ListGroup>
          </Disclosure>
        )}
        <Disclosure title={`Nguồn (${guide.sources.length})`}>
          {guide.sources.map((source, index) => (
            <Caption key={index}>{source.title}</Caption>
          ))}
        </Disclosure>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACE.sm,
    minHeight: TOUCH_TARGET_CRITICAL,
    paddingHorizontal: SPACE.md,
    paddingVertical: SPACE.sm,
  },
  title: { flex: 1 },
});
