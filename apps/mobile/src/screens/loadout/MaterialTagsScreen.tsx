import React, { useMemo } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { resolveActiveTags } from '@app-sinhton/core';
import { Body, EmptyState, Icon, ListGroup, Screen, contentStyle, usePalette } from '../../components/ui';
import { STATIC_CATALOG_REFS, useAppStore } from '../../state/app-store';
import { ICON_SIZE, SPACE, TYPE } from '../../theme/outdoor-theme';

/** What the materials in the bag can be used for. */
export function MaterialTagsScreen() {
  const palette = usePalette();
  const { foundMaterials, entriesById, tagLabelsById, display } = useAppStore();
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
            {display.listDetails && (
              <Body muted>Công thức được gợi ý dựa trên {craft.length} công dụng này.</Body>
            )}
            <ListGroup>
              {craft.map((tagId) => {
                const caution = edible.has(tagId);
                const color = caution ? palette.cautionText : palette.text;
                return (
                  <View
                    key={tagId}
                    style={[styles.tag, caution && { backgroundColor: palette.cautionBg }]}
                  >
                    <Text style={[TYPE.bodyStrong, { color }]}>
                      {tagLabelsById.get(tagId) ?? tagId}
                    </Text>
                    {caution && (
                      <Text style={[TYPE.body, { color }]}>
                        <Icon name="alert" size={ICON_SIZE.small} color={color} /> Gia vị whitelist - cần xác minh
                      </Text>
                    )}
                  </View>
                );
              })}
            </ListGroup>
          </>
        )}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  tag: { paddingHorizontal: SPACE.md, paddingVertical: SPACE.sm, gap: SPACE.xs },
});
