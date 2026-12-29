import React from 'react';
import { ScrollView } from 'react-native';
import { HazardBanners } from '../../components/HazardBanners';
import { LookalikeList } from '../../components/LookalikeList';
import { SafetyBadge } from '../../components/SafetyBadge';
import {
  Banner,
  Body,
  Button,
  Caption,
  Disclosure,
  EmptyState,
  ListGroup,
  ListRow,
  Screen,
  SegmentedControl,
  contentStyle,
} from '../../components/ui';
import { useNavigation } from '../../navigation/navigation';
import { ACADEMIC_DATA_DISCLAIMER_VI } from '../../safety/checklists';
import { canAddManually, entryHazards, needsWhitelistChecklist } from '../../safety/ui-gates';
import { useAppStore } from '../../state/app-store';
import { PART_LABELS_VI, STATE_LABELS_VI } from '../../theme/outdoor-theme';

export function MaterialDetailScreen({ localId }: { localId: string }) {
  const { foundMaterials, approvedEntries, toggleMaterialState, removeFoundMaterial } = useAppStore();
  const { push, pop } = useNavigation();
  const item = foundMaterials.find((m) => m.localId === localId);
  const entry = approvedEntries.find((e) => e.id === item?.entryId);

  if (!item) {
    return (
      <Screen title="Nguyên liệu" back>
        <ScrollView contentContainerStyle={contentStyle}>
          <EmptyState title="Không tìm thấy nguyên liệu" body="Mục này không còn trong túi đồ." />
        </ScrollView>
      </Screen>
    );
  }

  const remove = () => {
    removeFoundMaterial(localId);
    pop();
  };

  return (
    <Screen title={entry?.commonNameVi ?? 'Nguyên liệu'} back>
      <ScrollView contentContainerStyle={contentStyle}>
        {entry ? (
          <>
            <HazardBanners kinds={entryHazards(entry)} entry={entry} />
            <SafetyBadge safetyLabel={entry.safetyLabel} isProtected={entry.isProtected} />
            <LookalikeList entry={entry} />
            <Body>
              {PART_LABELS_VI[item.part] ?? item.part}, {STATE_LABELS_VI[item.state]?.toLowerCase()}
            </Body>
            {canAddManually(entry) && (
              item.state === 'fresh' || item.state === 'dry' ? (
                <SegmentedControl
                  options={[{ key: 'fresh', label: 'Tươi' }, { key: 'dry', label: 'Khô' }]}
                  value={item.state}
                  onChange={(next) => {
                    if (next !== item.state) toggleMaterialState(localId);
                  }}
                />
              ) : (
                <Button label="Đổi sang khô" tone="secondary" onPress={() => toggleMaterialState(localId)} />
              )
            )}
            <Banner tone="neutral" lines={[ACADEMIC_DATA_DISCLAIMER_VI]} />
            <Disclosure title="Nguồn gốc và xác minh">
              <Caption>
                {item.source === 'scanner'
                  ? `Quét bằng camera (độ tin cậy ${Math.round((item.confidence ?? 0) * 100)}%)`
                  : 'Thêm thủ công'}
              </Caption>
              <Caption>
                {item.confirmedChecklist
                  ? 'Đã qua 3 bước xác minh'
                  : needsWhitelistChecklist(entry)
                    ? 'Chưa qua 3 bước xác minh'
                    : 'Không yêu cầu xác minh 3 bước'}
              </Caption>
            </Disclosure>
            <ListGroup>
              <ListRow
                title="Xem hồ sơ loài"
                icon="book-open-variant"
                onPress={() => push({ name: 'entryDetail', entryId: entry.id })}
              />
            </ListGroup>
          </>
        ) : (
          <EmptyState title="Không có hồ sơ" body="Mục này không còn trong danh mục đã duyệt." />
        )}
        <Button label="Bỏ khỏi túi" tone="danger" large onPress={remove} />
      </ScrollView>
    </Screen>
  );
}
