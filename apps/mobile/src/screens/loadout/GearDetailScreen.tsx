import React from 'react';
import { ScrollView } from 'react-native';
import { Body, Button, EmptyState, Screen, contentStyle } from '../../components/ui';
import { STATIC_CATALOG_REFS, useAppStore } from '../../state/app-store';

export function GearDetailScreen({ gearId }: { gearId: string }) {
  const { heldGearIds, toggleGear } = useAppStore();
  const gear = STATIC_CATALOG_REFS.gearItems.find((item) => item.id === gearId);
  const held = heldGearIds.includes(gearId);

  return (
    <Screen title={gear?.nameVi ?? 'Dụng cụ'} back>
      <ScrollView contentContainerStyle={contentStyle}>
        {gear ? (
          <>
            <Body>{gear.descriptionVi ?? 'Chưa có mô tả cho dụng cụ này.'}</Body>
            <Button
              label={held ? 'Bỏ đánh dấu' : 'Đánh dấu đang mang'}
              tone={held ? 'secondary' : 'primary'}
              onPress={() => toggleGear(gearId)}
            />
          </>
        ) : (
          <EmptyState title="Không tìm thấy dụng cụ" body="Quay lại túi đồ và chọn lại." />
        )}
      </ScrollView>
    </Screen>
  );
}
