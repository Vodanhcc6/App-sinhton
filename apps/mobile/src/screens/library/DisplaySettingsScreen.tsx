import React from 'react';
import { ScrollView } from 'react-native';
import { Body, ListGroup, Screen, SwitchRow, contentStyle } from '../../components/ui';
import { useAppStore } from '../../state/app-store';
import type { DisplayOptions } from '../../state/display-options';

const OPTIONS: Array<{ key: keyof DisplayOptions; label: string; description: string }> = [
  {
    key: 'scanLabels',
    label: 'Tên trên vật thể khi quét',
    description: 'Hiện tên bên cạnh vòng đánh dấu.',
  },
  {
    key: 'scanTechInfo',
    label: 'Thông tin kỹ thuật khi quét',
    description: 'Hiện độ trễ và trạng thái máy chủ.',
  },
  {
    key: 'listDetails',
    label: 'Chi tiết trong danh sách',
    description: 'Hiện tên khoa học, sinh cảnh và công dụng.',
  },
  {
    key: 'expandDetails',
    label: 'Mở sẵn phần chi tiết',
    description: 'Mở các mục chi tiết khi vào màn hình.',
  },
  {
    key: 'tabCounts',
    label: 'Số đếm trên thanh tab',
    description: 'Hiện số công thức làm được ngay và số nguyên liệu trong túi.',
  },
];

export function DisplaySettingsScreen() {
  const { display, setDisplayOption } = useAppStore();
  return (
    <Screen title="Tuỳ chọn hiển thị" back emergency={false}>
      <ScrollView contentContainerStyle={contentStyle}>
        <Body>Cảnh báo an toàn luôn được hiển thị.</Body>
        <ListGroup>
          {OPTIONS.map(({ key, label, description }) => (
            <SwitchRow
              key={key}
              label={label}
              description={description}
              checked={display[key]}
              onToggle={() => setDisplayOption(key, !display[key])}
            />
          ))}
        </ListGroup>
      </ScrollView>
    </Screen>
  );
}
