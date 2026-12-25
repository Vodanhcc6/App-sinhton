import React, { useState } from 'react';
import { Alert, FlatList, StyleSheet, View } from 'react-native';
import { SafetyBadge } from '../../components/SafetyBadge';
import {
  Button,
  Caption,
  Card,
  CheckRow,
  Chip,
  EmptyState,
  ListRow,
  Screen,
  SectionTitle,
  SegmentedControl,
  contentStyle,
} from '../../components/ui';
import { useNavigation } from '../../navigation/navigation';
import { STATIC_CATALOG_REFS, useAppStore } from '../../state/app-store';
import {
  PART_LABELS_VI,
  SPACE,
  STATE_LABELS_VI,
  TRIP_PRESETS,
} from '../../theme/outdoor-theme';

type Tab = 'materials' | 'gear';

export function LoadoutScreen() {
  const [tab, setTab] = useState<Tab>('materials');
  const { foundMaterials, heldGearIds } = useAppStore();
  const tabs = (
    <SegmentedControl
      options={[
        { key: 'materials', label: `Nguyên liệu (${foundMaterials.length})` },
        {
          key: 'gear',
          label: `Dụng cụ (${heldGearIds.length}/${STATIC_CATALOG_REFS.gearItems.length})`,
        },
      ]}
      value={tab}
      onChange={setTab}
    />
  );
  return (
    <Screen title="Túi đồ" subtitle="Lưu tự động trên máy">
      {tab === 'materials' ? <Materials header={tabs} /> : <Gear header={tabs} />}
    </Screen>
  );
}

function Materials({ header }: { header: React.ReactElement }) {
  const {
    foundMaterials,
    entriesById,
    toggleMaterialState,
    removeFoundMaterial,
    clearFoundMaterials,
  } = useAppStore();
  const { push, switchTab } = useNavigation();

  const confirmClear = () =>
    Alert.alert(
      'Xoá hết nguyên liệu?',
      `${foundMaterials.length} nguyên liệu sẽ bị xoá khỏi túi. Dụng cụ được giữ nguyên.`,
      [
        { text: 'Huỷ', style: 'cancel' },
        { text: 'Xoá hết', style: 'destructive', onPress: clearFoundMaterials },
      ],
    );

  return (
    <FlatList
      data={foundMaterials}
      keyExtractor={(m) => m.localId}
      contentContainerStyle={contentStyle}
      ListHeaderComponent={
        <View style={styles.stack}>
          {header}
          {foundMaterials.length > 0 ? (
            <ListRow
              title="Dùng được vào việc gì?"
              subtitle="Xem công dụng của nguyên liệu trong túi"
              onPress={() => push({ name: 'materialTags' })}
            />
          ) : null}
        </View>
      }
      ListEmptyComponent={
        <EmptyState
          title="Túi chưa có nguyên liệu"
          body="Quét mẫu ngoài thực địa hoặc thêm thủ công từ Từ điển."
          actions={[
            { label: 'Quét nguyên liệu', onPress: () => switchTab('scan') },
            { label: 'Mở Từ điển', onPress: () => switchTab('dict') },
          ]}
        />
      }
      ListFooterComponent={
        foundMaterials.length > 0 ? (
          <Button label="Xoá hết nguyên liệu" tone="danger" onPress={confirmClear} />
        ) : null
      }
      renderItem={({ item }) => {
        const entry = entriesById.get(item.entryId);
        return (
          <Card>
            <SectionTitle>{entry?.commonNameVi ?? item.entryId}</SectionTitle>
            {entry ? (
              <SafetyBadge safetyLabel={entry.safetyLabel} isProtected={entry.isProtected} />
            ) : null}
            <Caption>
              {PART_LABELS_VI[item.part] ?? item.part}, {STATE_LABELS_VI[item.state]?.toLowerCase()}{' '}
              ·{' '}
              {item.source === 'scanner'
                ? `Quét camera (${Math.round((item.confidence ?? 0) * 100)}%)`
                : 'Thêm thủ công'}
              {item.confirmedChecklist ? ' · Đã qua 3 bước xác minh' : ''}
            </Caption>
            <View style={styles.actions}>
              <Button
                grow
                tone="secondary"
                label={item.state === 'dry' ? 'Đổi sang tươi' : 'Đổi sang khô'}
                onPress={() => toggleMaterialState(item.localId)}
              />
              <Button
                grow
                tone="danger"
                label="Bỏ khỏi túi"
                onPress={() => removeFoundMaterial(item.localId)}
              />
            </View>
          </Card>
        );
      }}
    />
  );
}

function Gear({ header }: { header: React.ReactElement }) {
  const { heldGearIds, activePresetId, toggleGear, applyPreset } = useAppStore();
  return (
    <FlatList
      data={STATIC_CATALOG_REFS.gearItems}
      keyExtractor={(g) => g.id}
      extraData={heldGearIds}
      contentContainerStyle={contentStyle}
      ListHeaderComponent={
        <View style={styles.stack}>
          {header}
          <Caption>Chọn nhanh theo chuyến đi (thay toàn bộ dụng cụ đang tích)</Caption>
          <View style={styles.chips}>
            {TRIP_PRESETS.map((p) => (
              <Chip
                key={p.id}
                label={`${p.labelVi} (${p.gearIds.length})`}
                selected={activePresetId === p.id}
                onPress={() => applyPreset(p.id)}
              />
            ))}
          </View>
        </View>
      }
      renderItem={({ item }) => (
        <CheckRow
          label={item.nameVi}
          description={item.descriptionVi}
          checked={heldGearIds.includes(item.id)}
          onToggle={() => toggleGear(item.id)}
        />
      )}
    />
  );
}

const styles = StyleSheet.create({
  stack: { gap: SPACE.md },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACE.sm },
  actions: { flexDirection: 'row', gap: SPACE.sm, marginTop: SPACE.xs },
});
