import React from 'react';
import { Alert, Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { EMERGENCY_NUMBER } from '@app-sinhton/core';
import { HazardBanners } from '../../components/HazardBanners';
import { SafetyBadge } from '../../components/SafetyBadge';
import {
  Banner,
  Button,
  Caption,
  ChipRow,
  ListGroup,
  ListRow,
  Screen,
  contentStyle,
  usePalette,
} from '../../components/ui';
import { entryOf, gearOf, scanTitleVi } from '../../features/scan-session/labels';
import { useScanSession } from '../../features/scan-session/scan-session';
import { useNavigation } from '../../navigation/navigation';
import { canAddFromScan, canMarkGearFromScan, scanHazards } from '../../safety/ui-gates';
import { useAppStore } from '../../state/app-store';
import { RADIUS, SCAN_OVERLAY, SCAN_SIZE, STROKE, TOUCH_TARGET_MIN, TYPE } from '../../theme/outdoor-theme';

export function ScanResultScreen() {
  const palette = usePalette();
  const { entriesById, heldGearIds, toggleGear } = useAppStore();
  const { push } = useNavigation();
  const { capture, selectedItem, verifyingItemId, selectItem, verifySelectedItem } =
    useScanSession();

  // One render between leaving the stack and closing the session.
  if (!capture || !selectedItem) return <Screen title="Kết quả quét" back children={null} />;

  const { response } = selectedItem;
  const entry = entryOf(response, entriesById);
  const gear = gearOf(response);
  const hazards = scanHazards(response, entriesById);
  const verifying = verifyingItemId === selectedItem.id;
  const otherHazards = capture.items
    .map((item, index) => ({ item, index }))
    .filter(
      ({ item, index }) =>
        index !== capture.selectedIndex && scanHazards(item.response, entriesById).kinds.length > 0,
    );

  const markGear = () => {
    if (!gear) return;
    if (!heldGearIds.includes(gear.id)) toggleGear(gear.id);
    Alert.alert('Đã đánh dấu dụng cụ', `"${gear.nameVi}" đã có trong túi đồ.`);
  };

  let footer: React.ReactNode;
  if (canMarkGearFromScan(response) && gear) {
    footer = <Button label="Đánh dấu có trong túi đồ" large onPress={markGear} />;
  } else if (canAddFromScan(response, entry)) {
    footer = (
      <Button
        label={verifying ? 'Đang đối chiếu...' : 'Thêm vào túi'}
        large
        disabled={verifying}
        onPress={() => push({ name: 'scanAdd' })}
      />
    );
  }

  return (
    <Screen title="Kết quả quét" back footer={footer}>
      <ScrollView contentContainerStyle={contentStyle}>
        {capture.previewBase64 && capture.previewWidth > 0 && capture.previewHeight > 0 ? (
          <View
            style={[
              styles.preview,
              {
                aspectRatio: capture.previewWidth / capture.previewHeight,
                borderColor: palette.border,
              },
            ]}
          >
            <Image
              source={{ uri: `data:image/jpeg;base64,${capture.previewBase64}` }}
              style={StyleSheet.absoluteFill}
              resizeMode="cover"
              accessibilityLabel="Ảnh vừa chụp"
            />
            {capture.items.map((item, index) => {
              const selected = index === capture.selectedIndex;
              const dangerous = scanHazards(item.response, entriesById).kinds.length > 0;
              return (
                <Pressable
                  key={item.id}
                  onPress={() => selectItem(index)}
                  hitSlop={(TOUCH_TARGET_MIN - SCAN_SIZE.pin) / 2}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  accessibilityLabel={`Vật thể ${index + 1}: ${scanTitleVi(item.response, entriesById)}`}
                  style={[
                    styles.pin,
                    {
                      left: `${Math.max(5, Math.min(91, item.centroidNormX * 100))}%`,
                      top: `${Math.max(6, Math.min(88, item.centroidNormY * 100))}%`,
                      backgroundColor: dangerous
                        ? SCAN_OVERLAY.hazard
                        : selected ? SCAN_OVERLAY.white : SCAN_OVERLAY.black,
                      borderColor: selected ? SCAN_OVERLAY.accent : SCAN_OVERLAY.white,
                    },
                  ]}
                >
                  <Text
                    style={[
                      TYPE.segment,
                      { color: selected && !dangerous ? SCAN_OVERLAY.black : SCAN_OVERLAY.white },
                    ]}
                  >
                    {index + 1}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        ) : null}

        {capture.items.length > 1 ? (
          <ChipRow
            options={capture.items.map((item, index) => ({
              key: String(index),
              label: `${index + 1}. ${scanTitleVi(item.response, entriesById)}`,
            }))}
            value={String(capture.selectedIndex)}
            onChange={(key) => selectItem(Number(key))}
          />
        ) : null}

        {otherHazards.map(({ item, index }) => (
          <Button
            key={item.id}
            tone="danger"
            large
            icon="alert"
            label={`Vật thể ${index + 1} trong ảnh này nguy hiểm hoặc bị cấm. Xem ngay`}
            onPress={() => selectItem(index)}
          />
        ))}

        <HazardBanners
          kinds={hazards.kinds}
          entry={hazards.entry}
          uncertain={!hazards.isCertain}
        />

        <View>
          <Text accessibilityRole="header" style={[TYPE.screen, { color: palette.text }]}>
            {scanTitleVi(response, entriesById)}
          </Text>
          {entry?.scientificName ? <Caption>{entry.scientificName}</Caption> : null}
          <Caption>
            {response.resolution === 'unidentified'
              ? 'Không đủ chắc chắn'
              : `Độ tin cậy ${Math.round(response.confidence * 100)}%`}{' '}
            · {selectedItem.source === 'tier2' ? 'Máy chủ đối chiếu' : 'Nhận diện trên máy'}
          </Caption>
        </View>
        {entry && hazards.kinds.length === 0 ? (
          <SafetyBadge safetyLabel={entry.safetyLabel} isProtected={entry.isProtected} />
        ) : null}

        {response.warningsVi.length > 0 ? (
          <Banner
            tone="danger"
            title={`▲ Cảnh báo an toàn (khẩn cấp: ${EMERGENCY_NUMBER})`}
            lines={response.warningsVi}
          />
        ) : null}

        <ListGroup>
          {entry && (
            <ListRow
              title="Xem hồ sơ loài"
              icon="book-open-variant"
              onPress={() => push({ name: 'entryDetail', entryId: entry.id })}
            />
          )}
          <ListRow
            title="Đối chiếu bằng máy chủ"
            icon="server-network"
            subtitle={selectedItem.tier2NoteVi ??
              'Gửi vùng ảnh này đến máy chủ của bạn để kiểm tra lại kết quả.'}
            busy={verifying}
            disabled={verifyingItemId !== null}
            onPress={verifySelectedItem}
          />
        </ListGroup>

        <Banner tone="neutral" lines={[response.disclaimerVi]} />
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  preview: {
    width: '100%',
    maxHeight: SCAN_SIZE.previewMaxHeight,
    borderRadius: RADIUS.md,
    borderWidth: STROKE.outline,
    overflow: 'hidden',
    backgroundColor: SCAN_OVERLAY.black,
  },
  pin: {
    position: 'absolute',
    width: SCAN_SIZE.pin,
    height: SCAN_SIZE.pin,
    marginLeft: -SCAN_SIZE.pin / 2,
    marginTop: -SCAN_SIZE.pin / 2,
    borderRadius: RADIUS.pill,
    borderWidth: STROKE.prominent,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
