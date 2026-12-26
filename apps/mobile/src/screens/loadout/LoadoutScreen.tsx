import React, { useState } from 'react';
import { Alert, FlatList, View } from 'react-native';
import { HazardBanners } from '../../components/HazardBanners';
import { SafetyBadge } from '../../components/SafetyBadge';
import {
  Button,
  Caption,
  CheckRow,
  ChipRow,
  EmptyState,
  ListGroup,
  ListGroupItem,
  ListRow,
  Screen,
  SegmentedControl,
  listContentStyle,
  listHeaderStyle,
} from '../../components/ui';
import { useNavigation } from '../../navigation/navigation';
import { gearWarning } from '../../safety/gear-warning';
import { entryHazards } from '../../safety/ui-gates';
import { STATIC_CATALOG_REFS, useAppStore } from '../../state/app-store';
import {
  ICON_SIZE,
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
  const { foundMaterials, entriesById, clearFoundMaterials } = useAppStore();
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
      contentContainerStyle={listContentStyle}
      ListHeaderComponent={
        <View style={listHeaderStyle}>
          {header}
          {foundMaterials.length > 0 ? (
            <ListGroup>
              <ListRow
                title="Dùng được vào việc gì?"
                subtitle="Xem công dụng của nguyên liệu trong túi"
                onPress={() => push({ name: 'materialTags' })}
              />
            </ListGroup>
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
      ListFooterComponentStyle={{ marginTop: SPACE.lg }}
      ListFooterComponent={
        foundMaterials.length > 0 ? (
          <Button label="Xoá hết nguyên liệu" large tone="danger" onPress={confirmClear} />
        ) : null
      }
      renderItem={({ item, index }) => {
        const entry = entriesById.get(item.entryId);
        const approved = entry?.status === 'approved' && !entry.isQuarantined;
        return (
          <ListGroupItem index={index} count={foundMaterials.length}>
            {approved && <HazardBanners kinds={entryHazards(entry)} entry={entry} />}
            <ListRow
              title={approved ? entry.commonNameVi : 'Nguyên liệu không còn trong danh mục'}
              onPress={() => push({ name: 'materialDetail', localId: item.localId })}
            >
              {approved && (
                <SafetyBadge safetyLabel={entry.safetyLabel} isProtected={entry.isProtected} />
              )}
              <Caption>
                {PART_LABELS_VI[item.part] ?? item.part}, {STATE_LABELS_VI[item.state]?.toLowerCase()}
              </Caption>
            </ListRow>
          </ListGroupItem>
        );
      }}
    />
  );
}

const presets = TRIP_PRESETS.map((p) => ({
  key: p.id,
  label: `${p.labelVi} (${p.gearIds.length})`,
}));

function Gear({ header }: { header: React.ReactElement }) {
  const { push } = useNavigation();
  const { heldGearIds, activePresetId, toggleGear, applyPreset } = useAppStore();
  return (
    <FlatList
      data={STATIC_CATALOG_REFS.gearItems}
      keyExtractor={(g) => g.id}
      extraData={heldGearIds}
      contentContainerStyle={listContentStyle}
      ListHeaderComponent={
        <View style={listHeaderStyle}>
          {header}
          <Caption>Chọn chuyến đi sẽ thay toàn bộ dụng cụ đang tích.</Caption>
          <ChipRow options={presets} value={activePresetId ?? ''} onChange={applyPreset} />
        </View>
      }
      renderItem={({ item, index }) => (
        <ListGroupItem
          index={index}
          count={STATIC_CATALOG_REFS.gearItems.length}
          inset={SPACE.md + ICON_SIZE.box + SPACE.sm}
        >
          <CheckRow
            label={item.nameVi}
            warning={gearWarning(item.descriptionVi)}
            checked={heldGearIds.includes(item.id)}
            onToggle={() => toggleGear(item.id)}
            onInfo={() => push({ name: 'gearDetail', gearId: item.id })}
          />
        </ListGroupItem>
      )}
    />
  );
}
