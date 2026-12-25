import React from 'react';
import { ScrollView } from 'react-native';
import { useNavigation } from '../navigation/navigation';
import { Banner, Button, Screen, contentStyle } from './ui';

/** Shown in place of the add form after a material was stored. */
export function AddedConfirmation({
  message,
  doneLabel,
  onDone,
}: {
  message: string;
  doneLabel: string;
  onDone: () => void;
}) {
  const { switchTab } = useNavigation();
  return (
    <Screen
      title="Đã thêm vào túi"
      back
      footer={
        <>
          <Button label="Xem gợi ý công thức" large onPress={() => switchTab('recipes')} />
          <Button label={doneLabel} tone="secondary" onPress={onDone} />
        </>
      }
    >
      <ScrollView contentContainerStyle={contentStyle}>
        <Banner tone="neutral" title="✓ Đã lưu" lines={[message]} />
      </ScrollView>
    </Screen>
  );
}
