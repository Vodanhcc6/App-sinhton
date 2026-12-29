import React from 'react';
import { ScrollView } from 'react-native';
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
  ListGroup,
  ListRow,
  Screen,
  SectionTitle,
  contentStyle,
} from '../../components/ui';
import { useNavigation } from '../../navigation/navigation';

export function GuidesScreen() {
  const { push } = useNavigation();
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
            <ListRow
              key={guide.id}
              title={guide.titleVi}
              onPress={() => push({ name: 'guideDetail', guideId: guide.id })}
            />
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
