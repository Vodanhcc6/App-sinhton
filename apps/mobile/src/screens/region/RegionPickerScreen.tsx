import * as Location from 'expo-location';
import React, { useState } from 'react';
import { Alert, ScrollView } from 'react-native';
import { blurCoordinatesToGrid } from '@app-sinhton/core';
import {
  Body,
  Button,
  Caption,
  Disclosure,
  ListGroup,
  ListRow,
  Screen,
  SectionTitle,
  contentStyle,
} from '../../components/ui';
import { useNavigation } from '../../navigation/navigation';
import { useAppStore } from '../../state/app-store';
import { VIETNAM_REGIONS } from '../../theme/outdoor-theme';
import { inferRegionFromLatLon } from './region-inference';

export function RegionPickerScreen() {
  const { regionCode, blurredGrid, setRegionCode, setBlurredGrid, display } = useAppStore();
  const { pop } = useNavigation();
  const [locating, setLocating] = useState(false);

  const locate = async () => {
    setLocating(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(
          'Chưa cấp quyền vị trí',
          'Bạn vẫn có thể tự chọn 1 trong 6 vùng sinh thái Việt Nam bên dưới.',
        );
        return;
      }
      const pos = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      const grid = blurCoordinatesToGrid(pos.coords.latitude, pos.coords.longitude, 0.25);
      setBlurredGrid(grid);
      setRegionCode(inferRegionFromLatLon(grid.gridLat, grid.gridLon));
    } catch {
      Alert.alert(
        'Không lấy được GPS',
        'Vui lòng bật định vị hoặc chọn thủ công vùng sinh thái.',
      );
    } finally {
      setLocating(false);
    }
  };

  return (
    <Screen title="Chọn vùng" back emergency={false}>
      <ScrollView contentContainerStyle={contentStyle}>
        <Button label="Tự nhận vùng bằng GPS" large loading={locating} onPress={locate} />
        <Body muted>
          GPS chỉ đọc khi bạn bấm và được làm mờ ngay trên máy theo ô lưới 0,25° (khoảng 25–28 km).
        </Body>
        {blurredGrid ? (
          <Disclosure title="Ô lưới hiện tại">
            <Caption>{blurredGrid.gridLat}°, {blurredGrid.gridLon}°</Caption>
          </Disclosure>
        ) : null}
        <SectionTitle>Hoặc tự chọn vùng sinh thái</SectionTitle>
        <ListGroup>
          {VIETNAM_REGIONS.map((region) => (
            <ListRow
              key={region.code}
              title={region.nameVi}
              subtitle={display.listDetails ? region.hintVi : undefined}
              selected={region.code === regionCode}
              onPress={() => {
                setRegionCode(region.code);
                pop();
              }}
            />
          ))}
        </ListGroup>
      </ScrollView>
    </Screen>
  );
}
