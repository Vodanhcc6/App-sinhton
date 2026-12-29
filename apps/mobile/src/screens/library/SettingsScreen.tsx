import React from 'react';
import { ScrollView } from 'react-native';
import { ListGroup, ListRow, Screen, SwitchRow, contentStyle } from '../../components/ui';
import { APP_VERSION } from '../../app-info';
import { useNavigation } from '../../navigation/navigation';
import { useAppStore } from '../../state/app-store';

export function SettingsScreen() {
  const { themeMode, setThemeMode, tier2ServerUrl } = useAppStore();
  const { push } = useNavigation();
  const daylight = themeMode === 'daylight';
  return (
    <Screen title="Cài đặt" back emergency={false}>
      <ScrollView contentContainerStyle={contentStyle}>
        <ListGroup>
          <SwitchRow
            label="Chế độ nắng gắt"
            description="Nền trắng, chữ đậm, dễ đọc ngoài trời. Tắt để dùng nền đen ban đêm."
            checked={daylight}
            onToggle={() => setThemeMode(daylight ? 'dark' : 'daylight')}
          />
          <ListRow
            title="Tuỳ chọn hiển thị"
            onPress={() => push({ name: 'displaySettings' })}
          />
          <ListRow
            title="Máy chủ đối chiếu"
            subtitle={tier2ServerUrl || 'Chưa dùng, app nhận diện ngay trên máy'}
            onPress={() => push({ name: 'serverSettings' })}
          />
          <ListRow
            title="Dữ liệu mẫu để trình diễn"
            subtitle="Nạp túi đồ mẫu hoặc xem thử kết quả quét"
            onPress={() => push({ name: 'demo' })}
          />
          <ListRow
            title="Giới thiệu và giấy phép"
            subtitle={`Phiên bản ${APP_VERSION}`}
            onPress={() => push({ name: 'about' })}
          />
        </ListGroup>
      </ScrollView>
    </Screen>
  );
}
