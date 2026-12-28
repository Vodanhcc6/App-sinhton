import React from 'react';
import { ScrollView } from 'react-native';
import { Banner, Body, Button, EmptyState, Screen, contentStyle } from '../../components/ui';
import { gearWarning } from '../../safety/gear-warning';
import { STATIC_CATALOG_REFS, useAppStore } from '../../state/app-store';

export function GearDetailScreen({ gearId }: { gearId: string }) {
  const { heldGearIds, toggleGear } = useAppStore();
  const gear = STATIC_CATALOG_REFS.gearItems.find((item) => item.id === gearId);
  const held = heldGearIds.includes(gearId);
  const description = gear?.descriptionVi ?? 'Chưa có mô tả cho dụng cụ này.';
  const warning = gearWarning(description);
  const summary = warning
    ? description.slice(0, description.indexOf(warning)).trimEnd().replace(/;$/, '.')
    : description;

  return (
    <Screen title={gear?.nameVi ?? 'Dụng cụ'} back>
      <ScrollView contentContainerStyle={contentStyle}>
        {gear ? (
          <>
            {warning && (
              <Banner tone="caution" title="Lưu ý an toàn" titleIcon="alert" lines={[warning]} />
            )}
            {summary && <Body>{summary}</Body>}
            <Button
              large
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
