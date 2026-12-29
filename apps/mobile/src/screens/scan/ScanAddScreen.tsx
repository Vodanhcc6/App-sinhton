import React, { useState } from 'react';
import { Alert, ScrollView } from 'react-native';
import {
  EMERGENCY_NUMBER,
  type CatalogEntry,
  type MaterialState,
  type ScanResponse,
} from '@app-sinhton/core';
import { AddedConfirmation } from '../../components/AddedConfirmation';
import { HazardBanners } from '../../components/HazardBanners';
import { SafetyBadge } from '../../components/SafetyBadge';
import { LookalikeList } from '../../components/LookalikeList';
import {
  PartStatePicker,
  defaultPartState,
  type PartState,
} from '../../components/PartStatePicker';
import { Banner, Button, SafetyChecklist, Screen, contentStyle } from '../../components/ui';
import { entryOf } from '../../features/scan-session/labels';
import { useScanSession } from '../../features/scan-session/scan-session';
import { useNavigation } from '../../navigation/navigation';
import { SCAN_FOOD_CHECKLIST_VI } from '../../safety/checklists';
import {
  canAddFromScan,
  checklistComplete,
  needsScanChecklist,
  scanConfirmedChecklist,
  scanHazards,
  scanWarningTone,
} from '../../safety/ui-gates';
import { useAppStore } from '../../state/app-store';
import { PART_LABELS_VI, STATE_LABELS_VI } from '../../theme/outdoor-theme';

const SCAN_STATES: readonly MaterialState[] = ['fresh', 'dry', 'raw'];

export function ScanAddScreen() {
  const { entriesById } = useAppStore();
  const { pop } = useNavigation();
  const { selectedItem } = useScanSession();
  const [addedVi, setAddedVi] = useState<string | null>(null);

  if (addedVi) return <ScanAdded message={addedVi} />;
  if (!selectedItem) return <Screen title="Thêm vào túi" back children={null} />;

  const { response } = selectedItem;
  const entry = entryOf(response, entriesById);
  const hazards = scanHazards(response, entriesById);
  const warnings = response.warningsVi.length > 0 ? (
    <Banner
      tone={scanWarningTone(response.resolution, hazards.kinds)}
      title={`▲ Cảnh báo an toàn (khẩn cấp: ${EMERGENCY_NUMBER})`}
      lines={response.warningsVi}
    />
  ) : null;
  if (!canAddFromScan(response, entry)) {
    return (
      <Screen
        title="Không thể thêm"
        back
        footer={<Button label="Quay lại kết quả" tone="secondary" onPress={pop} />}
      >
        <ScrollView contentContainerStyle={contentStyle}>
          <HazardBanners
            kinds={hazards.kinds}
            entry={hazards.entry}
            uncertain={!hazards.isCertain}
          />
          {warnings}
          <Banner tone="danger" lines={['Kết quả quét này không đủ điều kiện để thêm vào túi đồ.']} />
        </ScrollView>
      </Screen>
    );
  }
  return (
    <ScanAddForm
      // New item or new answer from the server: start over with empty ticks.
      key={`${selectedItem.id}_${response.requestId}_${response.analyzedAt}`}
      response={response}
      entry={entry}
      warnings={warnings}
      onAdded={setAddedVi}
    />
  );
}

function ScanAdded({ message }: { message: string }) {
  const { popToRoot } = useNavigation();
  return <AddedConfirmation message={message} doneLabel="Quét tiếp" onDone={popToRoot} />;
}

function ScanAddForm({
  response,
  entry,
  warnings,
  onAdded,
}: {
  response: ScanResponse;
  entry: CatalogEntry;
  warnings: React.ReactNode;
  onAdded: (message: string) => void;
}) {
  const { addFoundMaterial } = useAppStore();
  const [choice, setChoice] = useState<PartState>(() => {
    const suggested = defaultPartState(entry);
    return { part: suggested.part, state: suggested.state === 'dry' ? 'dry' : 'fresh' };
  });
  const [checks, setChecks] = useState<boolean[]>(() => SCAN_FOOD_CHECKLIST_VI.map(() => false));

  const gated = needsScanChecklist(response, entry);
  const locked = gated && !checklistComplete(checks, SCAN_FOOD_CHECKLIST_VI.length);

  // Scan warnings normally spell out every lookalike already; show the profile list if they do not.
  const lookalikesShown = entry.lookalikeWarnings.every((w) =>
    response.warningsVi.some((line) => line.includes(w.nameVi)),
  );

  const add = () => {
    if (locked) return;
    const result = addFoundMaterial({
      entryId: entry.id,
      part: choice.part,
      state: choice.state,
      source: 'scanner',
      confidence: response.confidence,
      confirmedChecklist: scanConfirmedChecklist(response, checks, SCAN_FOOD_CHECKLIST_VI.length),
    });
    if (!result.ok) {
      Alert.alert('Bị chặn an toàn', result.errorVi ?? 'Không thể thêm mục này.');
      return;
    }
    onAdded(
      `${entry.commonNameVi} (${PART_LABELS_VI[choice.part]}, ${STATE_LABELS_VI[choice.state]?.toLowerCase()}).`,
    );
  };

  return (
    <Screen
      title="Thêm vào túi"
      subtitle={entry.commonNameVi}
      back
      footer={
        <Button
          label={locked ? 'Tích đủ 3 mục xác minh để thêm' : 'Thêm vào túi'}
          large
          disabled={locked}
          onPress={add}
        />
      }
    >
      <ScrollView contentContainerStyle={contentStyle}>
        <SafetyBadge safetyLabel={entry.safetyLabel} isProtected={entry.isProtected} />
        {warnings}
        {lookalikesShown ? null : <LookalikeList entry={entry} />}
        <PartStatePicker entry={entry} value={choice} states={SCAN_STATES} onChange={setChoice} />
        {gated ? (
          <SafetyChecklist
            title="Xác minh bắt buộc trước khi thêm"
            items={SCAN_FOOD_CHECKLIST_VI}
            checks={checks}
            onToggle={(index) => setChecks((prev) => prev.map((v, i) => (i === index ? !v : v)))}
          />
        ) : null}
        {gated && !response.requiresFoodChecklist ? (
          <Banner
            tone="neutral"
            lines={[
              'Lần quét này chưa đủ độ tin cậy nên không mở khoá công thức ẩm thực.',
            ]}
          />
        ) : null}
      </ScrollView>
    </Screen>
  );
}
