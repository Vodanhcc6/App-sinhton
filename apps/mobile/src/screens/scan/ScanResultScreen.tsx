import React, { useState } from 'react';
import { Alert, Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { EMERGENCY_NUMBER } from '@app-sinhton/core';
import { HazardBanners } from '../../components/HazardBanners';
import { LookalikeList } from '../../components/LookalikeList';
import { SafetyBadge } from '../../components/SafetyBadge';
import {
  Banner,
  Button,
  Caption,
  ChipRow,
  Icon,
  ListGroup,
  ListRow,
  Screen,
  contentStyle,
  usePalette,
} from '../../components/ui';
import { entryOf, gearOf, scanTitleVi } from '../../features/scan-session/labels';
import { useScanSession } from '../../features/scan-session/scan-session';
import type { CapturedItem } from '../../features/scan-session/types';
import { useNavigation } from '../../navigation/navigation';
import { canAddFromScan, canMarkGearFromScan, scanHazards, scanWarningTone } from '../../safety/ui-gates';
import { useAppStore } from '../../state/app-store';
import { RADIUS, SCAN_OVERLAY, SCAN_SIZE, SPACE, STROKE, TOUCH_TARGET_MIN, TYPE } from '../../theme/outdoor-theme';

// Keep pins near their objects. If one cannot fit, lay them all out below the photo.
function pinPositions(items: CapturedItem[], width: number, height: number) {
  const stride = TOUCH_TARGET_MIN + SPACE.sm;
  const positions: { left: number; top: number }[] = [];
  const maxX = width - TOUCH_TARGET_MIN;
  const maxY = height - TOUCH_TARGET_MIN;
  for (const item of items) {
    const x = Math.max(0, Math.min(maxX, item.centroidNormX * width - TOUCH_TARGET_MIN / 2));
    const y = Math.max(0, Math.min(maxY, item.centroidNormY * height - TOUCH_TARGET_MIN / 2));
    const xs = [x, ...positions.flatMap((p) => [p.left - stride, p.left + stride])];
    const ys = [y, ...positions.flatMap((p) => [p.top - stride, p.top + stride])];
    let nearest: { left: number; top: number } | null = null;
    let distance = Infinity;
    for (const left of xs) {
      for (const top of ys) {
        if (left < 0 || top < 0 || left > maxX || top > maxY) continue;
        if (positions.some((p) => Math.abs(p.left - left) < stride && Math.abs(p.top - top) < stride)) continue;
        const offset = Math.hypot(left - x, top - y);
        if (offset < distance) {
          nearest = { left, top };
          distance = offset;
        }
      }
    }
    if (!nearest) return null;
    positions.push(nearest);
  }
  return positions;
}

/** A check or a new result opens this section even when optional details start closed. */
function ScanCheckDisclosure({ item, verifying, disabled, onVerify }: {
  item: CapturedItem;
  verifying: boolean;
  disabled: boolean;
  onVerify: () => void;
}) {
  const palette = usePalette();
  const { display } = useAppStore();
  const [expanded, setExpanded] = useState(verifying || !!item.tier2NoteVi || display.expandDetails);
  return (
    <View style={styles.section}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded }}
        onPress={() => setExpanded((open) => !open)}
        style={({ pressed }) => [styles.header, pressed && { backgroundColor: palette.surfaceAlt }]}
      >
        <Text style={[TYPE.section, styles.label, { color: palette.text }]}>Kiểm tra kỹ hơn</Text>
        <Icon name={expanded ? 'chevron-up' : 'chevron-down'} color={palette.text} />
      </Pressable>
      {expanded && (
        <>
          <Caption>{item.source === 'tier2' ? 'Máy chủ đối chiếu' : 'Nhận diện trên máy'}</Caption>
          <ListGroup>
            <ListRow
              title={verifying ? 'Đang đối chiếu…' : 'Đối chiếu bằng máy chủ'}
              icon="server-network"
              subtitle={verifying ? undefined : item.tier2NoteVi ??
                'Gửi vùng ảnh này đến máy chủ của bạn để kiểm tra lại kết quả.'}
              busy={verifying}
              disabled={disabled}
              onPress={onVerify}
            />
          </ListGroup>
        </>
      )}
    </View>
  );
}

export function ScanResultScreen() {
  const palette = usePalette();
  const { entriesById, heldGearIds, toggleGear } = useAppStore();
  const { push } = useNavigation();
  const { capture, selectedItem, verifyingItemId, selectItem, verifySelectedItem } =
    useScanSession();
  const [preview, setPreview] = useState({ width: 0, height: 0 });

  // One render between leaving the stack and closing the session.
  if (!capture || !selectedItem) return <Screen title="Kết quả quét" back children={null} />;

  const { response } = selectedItem;
  const entry = entryOf(response, entriesById);
  const gear = gearOf(response);
  const hazards = scanHazards(response, entriesById);
  const verifying = verifyingItemId === selectedItem.id;
  const pins = pinPositions(capture.items, preview.width, preview.height);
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
          <View style={[styles.preview, !pins && styles.pinRow, { borderColor: palette.border }]}>
            <Image
              source={{ uri: `data:image/jpeg;base64,${capture.previewBase64}` }}
              style={[styles.photo, { aspectRatio: capture.previewWidth / capture.previewHeight }]}
              onLayout={({ nativeEvent: { layout } }) => setPreview(layout)}
              resizeMode="cover"
              accessibilityLabel="Ảnh vừa chụp"
            />
            {preview.width > 0 && capture.items.map((item, index) => {
              const selected = index === capture.selectedIndex;
              const dangerous = scanHazards(item.response, entriesById).kinds.length > 0;
              return (
                <Pressable
                  key={item.id}
                  onPress={() => selectItem(index)}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  accessibilityLabel={`Vật thể ${index + 1}: ${scanTitleVi(item.response, entriesById)}`}
                  style={[
                    styles.pin,
                    pins && { position: 'absolute', ...pins[index] },
                    {
                      backgroundColor: dangerous
                        ? SCAN_OVERLAY.hazard
                        : selected ? SCAN_OVERLAY.control : SCAN_OVERLAY.onControl,
                      borderColor: selected ? SCAN_OVERLAY.onControl : SCAN_OVERLAY.control,
                    },
                  ]}
                >
                  <Text
                    style={[
                      TYPE.segment,
                      { color: selected && !dangerous ? SCAN_OVERLAY.onControl : SCAN_OVERLAY.control },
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
              : `Độ tin cậy ${Math.round(response.confidence * 100)}%`}
          </Caption>
        </View>
        {entry && hazards.kinds.length === 0 ? (
          <SafetyBadge safetyLabel={entry.safetyLabel} isProtected={entry.isProtected} />
        ) : null}

        {entry ? (
          <LookalikeList
            entry={entry}
            onOpenEntry={(id) => push({ name: 'entryDetail', entryId: id })}
          />
        ) : null}

        {(() => {
          const warningLines =
            entry && entry.lookalikeWarnings.length > 0
              ? response.warningsVi.filter((line) => !line.startsWith('Cảnh báo loài dễ nhầm:'))
              : response.warningsVi;
          return warningLines.length > 0 ? (
            <Banner
              tone={scanWarningTone(response.resolution, hazards.kinds)}
              title={`▲ Cảnh báo an toàn (khẩn cấp: ${EMERGENCY_NUMBER})`}
              lines={warningLines}
            />
          ) : null;
        })()}

        <Banner tone="neutral" lines={[response.disclaimerVi]} />
        {entry && (
          <ListGroup>
            <ListRow
              title="Xem hồ sơ loài"
              icon="book-open-variant"
              onPress={() => push({ name: 'entryDetail', entryId: entry.id })}
            />
          </ListGroup>
        )}
        <ScanCheckDisclosure
          key={`${selectedItem.id}_${verifying}_${selectedItem.tier2NoteVi}`}
          item={selectedItem}
          verifying={verifying}
          disabled={verifyingItemId !== null}
          onVerify={verifySelectedItem}
        />
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  section: { gap: SPACE.sm },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACE.sm,
    minHeight: TOUCH_TARGET_MIN,
    paddingVertical: SPACE.xs,
  },
  label: { flex: 1 },
  preview: {
    borderRadius: RADIUS.md,
    borderWidth: STROKE.outline,
    overflow: 'hidden',
    backgroundColor: SCAN_OVERLAY.onControl,
  },
  photo: {
    width: '100%',
    minHeight: TOUCH_TARGET_MIN,
    maxHeight: SCAN_SIZE.previewMaxHeight - 2 * STROKE.outline,
  },
  pinRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: SPACE.sm,
    paddingBottom: SPACE.sm,
  },
  pin: {
    width: TOUCH_TARGET_MIN,
    height: TOUCH_TARGET_MIN,
    borderRadius: RADIUS.pill,
    borderWidth: STROKE.prominent,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
