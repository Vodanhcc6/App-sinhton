import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type LayoutChangeEvent,
} from 'react-native';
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
  toneColors,
  usePalette,
  type BannerTone,
  type IconName,
} from '../../components/ui';
import { entryOf, gearOf, scanTitleVi, suspectedEntryOf } from '../../features/scan-session/labels';
import { useScanSession } from '../../features/scan-session/scan-session';
import type {
  CapturedItem,
  Tier2Outcome,
  Tier2VerificationReport,
} from '../../features/scan-session/types';
import { useNavigation } from '../../navigation/navigation';
import { computeContainedImageRect } from '../../safety/scan-layout';
import { canAddFromScan, canMarkGearFromScan, scanHazards, scanWarningTone } from '../../safety/ui-gates';
import { useAppStore } from '../../state/app-store';
import { RADIUS, SCAN_OVERLAY, SCAN_SIZE, SPACE, STROKE, TOUCH_TARGET_MIN, TYPE } from '../../theme/outdoor-theme';

// Keep pins near their objects inside the rendered image rect. If one cannot fit, lay them out below.
function pinPositions(items: CapturedItem[], width: number, height: number) {
  const stride = TOUCH_TARGET_MIN + SPACE.sm;
  const positions: { left: number; top: number }[] = [];
  const maxX = width - TOUCH_TARGET_MIN;
  const maxY = height - TOUCH_TARGET_MIN;
  if (maxX < 0 || maxY < 0) return null;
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

const TIER2_OUTCOME_META: Record<
  Tier2Outcome,
  { tone: BannerTone; icon: IconName; label: string }
> = {
  confirmed: { tone: 'safe', icon: 'shield-check', label: 'Máy chủ xác nhận' },
  updated: { tone: 'craft', icon: 'server-network', label: 'Đã cập nhật từ máy chủ' },
  unidentified_ood: { tone: 'neutral', icon: 'help', label: 'Chưa đủ ngưỡng nhận diện' },
  disagreement_locked: { tone: 'caution', icon: 'alert', label: 'Khác biệt — đã khoá' },
  preserved_local_hazard: { tone: 'danger', icon: 'alert', label: 'Giữ cảnh báo nguy hiểm' },
  error: { tone: 'caution', icon: 'server-network', label: 'Lỗi đối chiếu máy chủ' },
};

function Tier2ResultCard({
  item,
  verifying,
  disabled,
  serverConfigured,
  onVerify,
}: {
  item: CapturedItem;
  verifying: boolean;
  disabled: boolean;
  serverConfigured: boolean;
  onVerify: () => void;
}) {
  const palette = usePalette();
  const report: Tier2VerificationReport | null | undefined = item.tier2Report;

  if (verifying) {
    return (
      <View
        accessibilityLiveRegion="polite"
        style={[
          styles.tier2Card,
          { backgroundColor: palette.surface, borderColor: palette.borderStrong },
        ]}
      >
        <View style={styles.tier2Header}>
          <ActivityIndicator color={palette.text} />
          <Text style={[TYPE.section, styles.flexText, { color: palette.text }]}>
            Đang đối chiếu với máy chủ...
          </Text>
        </View>
        <Caption>Đang gửi vùng ảnh vật thể để kiểm tra chéo với máy chủ.</Caption>
      </View>
    );
  }

  if (report) {
    const meta = TIER2_OUTCOME_META[report.outcome];
    const badgeLabel =
      report.outcome === 'unidentified_ood' && report.isOodNonPlant
        ? 'Ngoài danh mục'
        : meta.label;
    const colors = toneColors(palette, meta.tone);
    const latencyLabel = `Máy chủ đối chiếu · ${Math.max(0, Math.round(report.latencyMs))} ms${
      report.serverInferenceMs !== undefined && Number.isFinite(report.serverInferenceMs)
        ? ` (suy luận ${Math.max(0, Math.round(report.serverInferenceMs))} ms)`
        : ''
    }`;
    const showBelowThreshold = report.serverResolution === 'unidentified' && !report.isOodNonPlant;
    const topCandidates = report.topCandidates.slice(0, 3);

    return (
      <View
        accessibilityLiveRegion="polite"
        style={[
          styles.tier2Card,
          { backgroundColor: colors.bg, borderColor: colors.border },
        ]}
      >
        <View style={styles.tier2Header}>
          <Icon name={meta.icon} color={colors.text} />
          <View style={styles.flexText}>
            <Text style={[TYPE.section, { color: colors.text }]}>{badgeLabel}</Text>
            <Text style={[TYPE.badge, { color: colors.text }]}>{latencyLabel}</Text>
          </View>
        </View>

        <Text style={[TYPE.body, { color: colors.text }]}>{report.summaryVi}</Text>

        {report.isOodNonPlant ? (
          <View
            style={[
              styles.tier2NoticePill,
              { borderColor: colors.border, backgroundColor: palette.surface },
            ]}
          >
            <Text style={[TYPE.bodyStrong, { color: palette.text }]}>
              Ngoài danh mục 79 loài sinh tồn
            </Text>
          </View>
        ) : showBelowThreshold ? (
          <Text style={[TYPE.bodyStrong, { color: colors.text }]}>
            Kết quả máy chủ dưới ngưỡng 45% (chưa xác nhận).
          </Text>
        ) : null}

        {topCandidates.length > 0 ? (
          <View style={styles.candidateList}>
            <Text style={[TYPE.badge, { color: colors.text }]}>
              {showBelowThreshold ? 'Ứng viên gần nhất (dưới ngưỡng 45%):' : 'Ứng viên hàng đầu:'}
            </Text>
            {topCandidates.map((cand, index) => {
              const pct = Math.round(cand.confidence * 100);
              const nameText = cand.scientificName
                ? `${cand.labelVi} (${cand.scientificName})`
                : cand.labelVi;
              return (
                <Text
                  key={`${cand.labelVi}-${index}`}
                  style={[
                    cand.isHazardous ? TYPE.bodyStrong : TYPE.body,
                    { color: colors.text },
                  ]}
                >
                  {index + 1}. {nameText} — {pct}%
                  {cand.isHazardous ? ' · Cảnh báo nguy hiểm' : ''}
                </Text>
              );
            })}
          </View>
        ) : null}

        <Button
          label="Đối chiếu lại"
          tone="secondary"
          icon="server-network"
          disabled={disabled}
          onPress={onVerify}
        />
      </View>
    );
  }

  return (
    <View
      style={[
        styles.tier2Card,
        { backgroundColor: palette.surface, borderColor: palette.border },
      ]}
    >
      <View style={styles.tier2Header}>
        <Icon name="server-network" color={palette.text} />
        <Text style={[TYPE.section, styles.flexText, { color: palette.text }]}>
          {item.source === 'tier2' ? 'Máy chủ đối chiếu' : 'Nhận diện trên máy'}
        </Text>
      </View>
      {item.tier2NoteVi ? (
        <Text style={[TYPE.body, { color: palette.text }]}>{item.tier2NoteVi}</Text>
      ) : serverConfigured ? (
        <Caption>Gửi vùng ảnh này đến máy chủ để đối chiếu chéo hai mô hình.</Caption>
      ) : (
        <Caption>Chưa cấu hình địa chỉ máy chủ đối chiếu trong Cài đặt.</Caption>
      )}
      <Button
        label="Đối chiếu bằng máy chủ"
        tone="secondary"
        icon="server-network"
        disabled={disabled}
        onPress={onVerify}
      />
    </View>
  );
}

export function ScanResultScreen() {
  const palette = usePalette();
  const { entriesById, heldGearIds, toggleGear, tier2ServerUrl } = useAppStore();
  const { push } = useNavigation();
  const { capture, selectedItem, verifyingItemId, selectItem, verifySelectedItem } =
    useScanSession();
  const [stage, setStage] = useState({ width: 0, height: 0 });

  // One render between leaving the stack and closing the session.
  if (!capture || !selectedItem) return <Screen title="Kết quả quét" back children={null} />;

  const { response } = selectedItem;
  const entry = entryOf(response, entriesById);
  const suspected = suspectedEntryOf(response, entriesById);
  const lookalikeEntry =
    entry ?? (response.resolution === 'low_confidence' ? suspected : undefined);
  const gear = gearOf(response);
  const hazards = scanHazards(response, entriesById);
  const verifying = verifyingItemId === selectedItem.id;
  const rect = computeContainedImageRect(
    capture.previewWidth,
    capture.previewHeight,
    stage.width,
    stage.height,
  );
  const pins =
    rect.width > 0 && rect.height > 0
      ? pinPositions(capture.items, rect.width, rect.height)
      : null;
  const otherHazards = capture.items
    .map((item, index) => ({ item, index }))
    .filter(
      ({ item, index }) =>
        index !== capture.selectedIndex && scanHazards(item.response, entriesById).kinds.length > 0,
    );

  const onStageLayout = ({ nativeEvent: { layout } }: LayoutChangeEvent) => {
    if (layout.width > 0 && layout.height > 0) {
      setStage((prev) =>
        prev.width === layout.width && prev.height === layout.height
          ? prev
          : { width: layout.width, height: layout.height },
      );
    }
  };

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

  const renderPin = (item: CapturedItem, index: number, absolutePos?: { left: number; top: number }) => {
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
          absolutePos && { position: 'absolute', left: absolutePos.left, top: absolutePos.top },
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
  };

  const confidencePct = Math.round(response.confidence * 100);
  const confidenceCaption =
    response.resolution === 'unidentified'
      ? 'Không đủ chắc chắn'
      : response.resolution === 'low_confidence' && suspected
        ? `Độ tin cậy thấp (${confidencePct}%) — Gần nhất: ${suspected.commonNameVi}${
            suspected.scientificName ? ` (${suspected.scientificName})` : ''
          } (chỉ tham khảo, chưa xác nhận)`
        : `Độ tin cậy ${confidencePct}%`;

  const warningLines =
    lookalikeEntry && lookalikeEntry.lookalikeWarnings.length > 0
      ? response.warningsVi.filter((line) => !line.startsWith('Cảnh báo loài dễ nhầm:'))
      : response.warningsVi;

  return (
    <Screen title="Kết quả quét" back footer={footer}>
      <ScrollView contentContainerStyle={contentStyle}>
        {capture.previewBase64 && capture.previewWidth > 0 && capture.previewHeight > 0 ? (
          <View style={[styles.preview, { borderColor: palette.border }]}>
            <View style={styles.photoStage} onLayout={onStageLayout}>
              {rect.width > 0 && rect.height > 0 ? (
                <>
                  <Image
                    source={{ uri: `data:image/jpeg;base64,${capture.previewBase64}` }}
                    style={{ width: rect.width, height: rect.height }}
                    resizeMode="contain"
                    accessibilityLabel="Ảnh vừa chụp"
                  />
                  {pins !== null ? (
                    <View
                      pointerEvents="box-none"
                      style={{
                        position: 'absolute',
                        left: rect.left,
                        top: rect.top,
                        width: rect.width,
                        height: rect.height,
                      }}
                    >
                      {capture.items.map((item, index) => renderPin(item, index, pins[index]))}
                    </View>
                  ) : null}
                </>
              ) : null}
            </View>
            {rect.width > 0 && pins === null && capture.items.length > 0 ? (
              <View style={styles.pinBar}>
                {capture.items.map((item, index) => renderPin(item, index))}
              </View>
            ) : null}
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
          <Caption>{confidenceCaption}</Caption>
        </View>
        {entry && hazards.kinds.length === 0 ? (
          <SafetyBadge safetyLabel={entry.safetyLabel} isProtected={entry.isProtected} />
        ) : null}

        <Tier2ResultCard
          item={selectedItem}
          verifying={verifying}
          disabled={verifyingItemId !== null}
          serverConfigured={Boolean(tier2ServerUrl)}
          onVerify={verifySelectedItem}
        />

        {lookalikeEntry ? (
          <LookalikeList
            entry={lookalikeEntry}
            onOpenEntry={(id) => push({ name: 'entryDetail', entryId: id })}
          />
        ) : null}

        {warningLines.length > 0 ? (
          <Banner
            tone={scanWarningTone(response.resolution, hazards.kinds)}
            title={`▲ Cảnh báo an toàn (khẩn cấp: ${EMERGENCY_NUMBER})`}
            lines={warningLines}
          />
        ) : null}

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
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  preview: {
    borderRadius: RADIUS.md,
    borderWidth: STROKE.outline,
    overflow: 'hidden',
    backgroundColor: SCAN_OVERLAY.onControl,
  },
  photoStage: {
    width: '100%',
    height: SCAN_SIZE.previewMaxHeight,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: SCAN_OVERLAY.onControl,
  },
  pinBar: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: SPACE.sm,
    paddingVertical: SPACE.sm,
    paddingHorizontal: SPACE.sm,
    backgroundColor: SCAN_OVERLAY.onControl,
  },
  pin: {
    width: TOUCH_TARGET_MIN,
    height: TOUCH_TARGET_MIN,
    borderRadius: RADIUS.pill,
    borderWidth: STROKE.prominent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tier2Card: {
    borderRadius: RADIUS.md,
    borderWidth: STROKE.outline,
    padding: SPACE.lg,
    gap: SPACE.sm,
  },
  tier2Header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACE.sm,
  },
  flexText: {
    flex: 1,
  },
  tier2NoticePill: {
    alignSelf: 'flex-start',
    borderRadius: RADIUS.sm,
    borderWidth: STROKE.outline,
    paddingHorizontal: SPACE.sm,
    paddingVertical: SPACE.xs,
  },
  candidateList: {
    gap: SPACE.xs,
  },
});
