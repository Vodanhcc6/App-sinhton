import React, { useMemo } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { resolveActiveTags } from '@app-sinhton/core';
import { STATIC_CATALOG_REFS, useAppStore } from '../state/app-store';
import {
  PART_LABELS_VI,
  STATE_LABELS_VI,
  TOUCH_TARGET_MIN,
  TRIP_PRESETS,
  getPalette,
} from '../theme/outdoor-theme';
import { SafetyBadge } from '../components/SafetyBadge';

export function LoadoutScreen() {
  const {
    themeMode,
    heldGearIds,
    activePresetId,
    foundMaterials,
    entriesById,
    tagLabelsById,
    toggleGear,
    applyPreset,
    toggleMaterialState,
    removeFoundMaterial,
  } = useAppStore();
  const palette = getPalette(themeMode);

  const activeTags = useMemo(() => {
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
      edible: Array.from(resolved.activeEdibleTags),
    };
  }, [foundMaterials, entriesById, tagLabelsById]);

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: palette.bg }]}
      contentContainerStyle={styles.content}
    >
      <Text style={[styles.title, { color: palette.text }]}>Túi đồ & Nguyên liệu</Text>
      <Text style={[styles.subtitle, { color: palette.textMuted }]}>
        Lưu tự động trên máy. Dùng để xếp hạng 46 công thức theo độ sẵn sàng.
      </Text>

      {/* Trip Presets */}
      <Text style={[styles.sectionTitle, { color: palette.text }]}>Bộ preset chuyến đi</Text>
      <View style={styles.presetGrid}>
        {TRIP_PRESETS.map((preset) => {
          const active = activePresetId === preset.id;
          return (
            <Pressable
              key={preset.id}
              onPress={() => applyPreset(preset.id)}
              style={[
                styles.presetChip,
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
                  fontSize: 14,
                }}
              >
                {preset.labelVi} ({preset.gearIds.length})
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* Gear Checklist */}
      <Text style={[styles.sectionTitle, { color: palette.text }]}>
        Dụng cụ mang theo ({heldGearIds.length}/{STATIC_CATALOG_REFS.gearItems.length})
      </Text>
      <View style={styles.gearList}>
        {STATIC_CATALOG_REFS.gearItems.map((gear) => {
          const selected = heldGearIds.includes(gear.id);
          return (
            <Pressable
              key={gear.id}
              onPress={() => toggleGear(gear.id)}
              style={[
                styles.gearRow,
                {
                  backgroundColor: selected ? palette.safeBg : palette.surface,
                  borderColor: selected ? palette.safeBorder : palette.border,
                },
              ]}
            >
              <View style={styles.gearCheckWrap}>
                <Text
                  style={[
                    styles.checkBox,
                    { color: selected ? palette.safeText : palette.textMuted },
                  ]}
                >
                  {selected ? '☑' : '☐'}
                </Text>
              </View>
              <View style={styles.gearBody}>
                <Text style={[styles.gearName, { color: palette.text }]}>{gear.nameVi}</Text>
                {gear.descriptionVi ? (
                  <Text
                    style={[styles.gearDesc, { color: palette.textMuted }]}
                    numberOfLines={2}
                  >
                    {gear.descriptionVi}
                  </Text>
                ) : null}
              </View>
            </Pressable>
          );
        })}
      </View>

      {/* Active Tags Summary */}
      <Text style={[styles.sectionTitle, { color: palette.text }]}>
        Material Tags đang kích hoạt ({activeTags.craft.length})
      </Text>
      {activeTags.craft.length === 0 ? (
        <View style={[styles.emptyCard, { backgroundColor: palette.surface, borderColor: palette.border }]}>
          <Text style={{ color: palette.textMuted, fontSize: 15 }}>
            Chưa có nguyên liệu tự nhiên nào. Quét bằng tab Quét Live hoặc thêm thủ công từ tab Từ điển.
          </Text>
        </View>
      ) : (
        <View style={styles.tagWrap}>
          {activeTags.craft.map((tagId) => {
            const isEdible = activeTags.edible.includes(tagId);
            return (
              <View
                key={tagId}
                style={[
                  styles.tagPill,
                  {
                    backgroundColor: isEdible ? palette.safeBg : palette.craftBg,
                    borderColor: isEdible ? palette.safeBorder : palette.craftBorder,
                  },
                ]}
              >
                <Text
                  style={{
                    color: isEdible ? palette.safeText : palette.craftText,
                    fontSize: 13,
                    fontWeight: '700',
                  }}
                >
                  {tagLabelsById.get(tagId) ?? tagId}
                  {isEdible ? ' • Ăn được*' : ''}
                </Text>
              </View>
            );
          })}
        </View>
      )}

      {/* Found Materials */}
      <Text style={[styles.sectionTitle, { color: palette.text }]}>
        Nguyên liệu đã ghi nhận ({foundMaterials.length})
      </Text>
      {foundMaterials.map((mat) => {
        const entry = entriesById.get(mat.entryId);
        return (
          <View
            key={mat.localId}
            style={[styles.matCard, { backgroundColor: palette.surface, borderColor: palette.border }]}
          >
            <View style={styles.matHeader}>
              <Text style={[styles.gearName, { color: palette.text, flex: 1 }]}>
                {entry?.commonNameVi ?? mat.entryId}
              </Text>
              {entry ? (
                <SafetyBadge
                  safetyLabel={entry.safetyLabel}
                  isProtected={entry.isProtected}
                  palette={palette}
                  compact
                />
              ) : null}
            </View>
            <Text style={{ color: palette.textMuted, fontSize: 14, marginTop: 4 }}>
              Bộ phận: {PART_LABELS_VI[mat.part] ?? mat.part} • Trạng thái:{' '}
              {STATE_LABELS_VI[mat.state] ?? mat.state} • Nguồn:{' '}
              {mat.source === 'scanner'
                ? `Camera (${Math.round((mat.confidence ?? 0) * 100)}%)`
                : 'Thủ công'}
              {mat.confirmedChecklist ? ' • Đã qua checklist' : ''}
            </Text>
            <View style={styles.matActions}>
              <Pressable
                onPress={() => toggleMaterialState(mat.localId)}
                style={[styles.actionBtn, { borderColor: palette.border, backgroundColor: palette.surfaceAlt }]}
              >
                <Text style={{ color: palette.text, fontWeight: '700', fontSize: 14 }}>
                  Đổi {mat.state === 'dry' ? '→ Tươi' : '→ Khô'}
                </Text>
              </Pressable>
              <Pressable
                onPress={() => removeFoundMaterial(mat.localId)}
                style={[styles.actionBtn, { borderColor: palette.dangerBorder, backgroundColor: palette.dangerBg }]}
              >
                <Text style={{ color: palette.dangerText, fontWeight: '700', fontSize: 14 }}>
                  Bỏ khỏi túi
                </Text>
              </Pressable>
            </View>
          </View>
        );
      })}
      <View style={{ height: 28 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, gap: 10 },
  title: { fontSize: 24, fontWeight: '800' },
  subtitle: { fontSize: 15, lineHeight: 21, marginBottom: 4 },
  sectionTitle: { fontSize: 18, fontWeight: '700', marginTop: 10, marginBottom: 4 },
  presetGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  presetChip: {
    minHeight: TOUCH_TARGET_MIN,
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: 1.5,
    justifyContent: 'center',
  },
  gearList: { gap: 8 },
  gearRow: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: TOUCH_TARGET_MIN + 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1.5,
  },
  gearCheckWrap: { width: 34, alignItems: 'center' },
  checkBox: { fontSize: 22 },
  gearBody: { flex: 1 },
  gearName: { fontSize: 16, fontWeight: '700' },
  gearDesc: { fontSize: 13, lineHeight: 18, marginTop: 2 },
  emptyCard: {
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
  },
  tagWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tagPill: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 999,
    borderWidth: 1.2,
  },
  matCard: {
    padding: 14,
    borderRadius: 12,
    borderWidth: 1.5,
    marginTop: 4,
  },
  matHeader: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  matActions: { flexDirection: 'row', gap: 10, marginTop: 10 },
  actionBtn: {
    minHeight: TOUCH_TARGET_MIN,
    paddingHorizontal: 14,
    borderRadius: 10,
    borderWidth: 1.5,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
