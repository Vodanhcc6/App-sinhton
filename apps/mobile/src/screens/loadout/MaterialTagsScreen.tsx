import React, { useMemo } from 'react';
import { ScrollView } from 'react-native';
import { resolveActiveTags } from '@app-sinhton/core';
import { Banner, Body, EmptyState, Screen, contentStyle } from '../../components/ui';
import { STATIC_CATALOG_REFS, useAppStore } from '../../state/app-store';

/** What the materials in the bag can be used for. */
export function MaterialTagsScreen() {
  const { foundMaterials, entriesById, tagLabelsById } = useAppStore();
  const { craft, edible } = useMemo(() => {
    const resolved = resolveActiveTags(
      foundMaterials,
      entriesById,
      STATIC_CATALOG_REFS.partStateTags.map((m) => ({
        ...m,
        displayPhraseVi: tagLabelsById.get(m.tagId) ?? m.tagId,
      })),
    );
    return {
      craft: Array.from(resolved.activeCraftTags),
      edible: new Set<string>(resolved.activeEdibleTags),
    };
  }, [foundMaterials, entriesById, tagLabelsById]);

  return (
    <Screen title="Công dụng nguyên liệu" back>
      <ScrollView contentContainerStyle={contentStyle}>
        {craft.length === 0 ? (
          <EmptyState
            title="Chưa có công dụng nào"
            body="Nguyên liệu trong túi chưa khớp bộ phận hoặc trạng thái nào dùng được."
          />
        ) : (
          <>
            <Body muted>Công thức được gợi ý dựa trên {craft.length} công dụng này.</Body>
            {craft.map((tagId) => (
              <Banner
                key={tagId}
                tone={edible.has(tagId) ? 'caution' : 'neutral'}
                title={tagLabelsById.get(tagId) ?? tagId}
                lines={edible.has(tagId) ? ['Gia vị whitelist - cần xác minh'] : []}
              />
            ))}
          </>
        )}
      </ScrollView>
    </Screen>
  );
}
