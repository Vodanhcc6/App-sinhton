import React from 'react';
import { Alert, Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { EMERGENCY_NUMBER } from '@app-sinhton/core';
import { HazardBanners } from '../../components/HazardBanners';
import { SafetyBadge } from '../../components/SafetyBadge';
import {
  Banner,
  Button,
  Caption,
  Card,
  ChipRow,
  Screen,
  SectionTitle,
  contentStyle,
  usePalette,
} from '../../components/ui';
import { entryOf, gearOf, scanTitleVi } from '../../features/scan-session/labels';
import { useScanSession } from '../../features/scan-session/scan-session';
import { useNavigation } from '../../navigation/navigation';
import { canAddFromScan, canMarkGearFromScan, scanHazards } from '../../safety/ui-gates';
import { useAppStore } from '../../state/app-store';
import { RADIUS, TYPE } from '../../theme/outdoor-theme';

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
                  hitSlop={8}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  accessibilityLabel={`Vật thể ${index + 1}: ${scanTitleVi(item.response, entriesById)}`}
                  style={[
                    styles.pin,
                    {
                      left: `${Math.max(5, Math.min(91, item.centroidNormX * 100))}%`,
                      top: `${Math.max(6, Math.min(88, item.centroidNormY * 100))}%`,
                      backgroundColor: dangerous ? '#B91C1C' : selected ? '#FFFFFF' : '#000000',
                      borderColor: selected ? '#86EFAC' : '#FFFFFF',
                    },
                  ]}
                >
                  <Text
                    style={[styles.pinText, { color: selected && !dangerous ? '#000' : '#FFF' }]}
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
            label={`▲ Vật thể ${index + 1} trong ảnh này nguy hiểm hoặc bị cấm. Xem ngay`}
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

        {entry ? (
          <Button
            tone="secondary"
            label="Xem hồ sơ loài"
            onPress={() => push({ name: 'entryDetail', entryId: entry.id })}
          />
        ) : null}

        <Card>
          <SectionTitle>Đối chiếu kỹ hơn</SectionTitle>
          <Caption>
            {selectedItem.tier2NoteVi ??
              'Gửi vùng ảnh này đến máy chủ của bạn để kiểm tra lại kết quả.'}
          </Caption>
          <Button
            tone="secondary"
            label="Đối chiếu bằng máy chủ"
            loading={verifying}
            disabled={verifyingItemId !== null && !verifying}
            onPress={verifySelectedItem}
          />
        </Card>

        <Banner tone="neutral" lines={[response.disclaimerVi]} />
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  preview: {
    width: '100%',
    maxHeight: 280,
    borderRadius: RADIUS.md,
    borderWidth: 1.5,
    overflow: 'hidden',
    backgroundColor: '#000',
  },
  pin: {
    position: 'absolute',
    width: 32,
    height: 32,
    marginLeft: -16,
    marginTop: -16,
    borderRadius: 16,
    borderWidth: 2.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pinText: { fontSize: 15, fontWeight: '800' },
});
