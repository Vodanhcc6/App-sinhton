import React, { useMemo, useState } from 'react';
import { Alert, ScrollView } from 'react-native';
import type { MaterialState } from '@app-sinhton/core';
import { AddedConfirmation } from '../../components/AddedConfirmation';
import { HazardBanners } from '../../components/HazardBanners';
import { SafetyBadge } from '../../components/SafetyBadge';
import { LookalikeList } from '../../components/LookalikeList';
import { PartStatePicker, defaultPartState } from '../../components/PartStatePicker';
import {
  Banner,
  Button,
  SafetyChecklist,
  Screen,
  contentStyle,
} from '../../components/ui';
import { useNavigation } from '../../navigation/navigation';
import {
  WHITELIST_MANUAL_CHECKLIST_VI,
  buildWhitelistChecklistVi,
} from '../../safety/checklists';
import {
  canAddManually,
  checklistComplete,
  entryHazards,
  needsWhitelistChecklist,
} from '../../safety/ui-gates';
import { useAppStore } from '../../state/app-store';
import { PART_LABELS_VI, STATE_LABELS_VI } from '../../theme/outdoor-theme';

const MANUAL_STATES: readonly MaterialState[] = ['fresh', 'dry', 'aged', 'raw', 'any'];

/** Manual add. Mounted fresh on every push, so the ticks always start empty. */
export function AddMaterialScreen({ entryId }: { entryId: string }) {
  const { entriesById, addFoundMaterial } = useAppStore();
  const { push, pop, popToRoot } = useNavigation();
  const entry = entriesById.get(entryId);
  const checklistItems = useMemo(
    () => (entry ? buildWhitelistChecklistVi(entry, 'manual') : [...WHITELIST_MANUAL_CHECKLIST_VI]),
    [entry],
  );

  const [choice, setChoice] = useState(() =>
    entry ? defaultPartState(entry) : { part: 'leaf' as const, state: 'fresh' as const },
  );
  const [checks, setChecks] = useState<boolean[]>(() => checklistItems.map(() => false));
  const [addedVi, setAddedVi] = useState<string | null>(null);

  if (!canAddManually(entry)) {
    const hazards = entryHazards(entry);
    return (
      <Screen
        title="Không thể thêm"
        back
        footer={<Button label="Quay lại" tone="secondary" onPress={pop} />}
      >
        <ScrollView contentContainerStyle={contentStyle}>
          {hazards.length > 0 ? (
            <HazardBanners kinds={hazards} entry={entry} />
          ) : (
            <Banner tone="danger" lines={['Mục này chưa được kiểm duyệt hoặc đang bị cách ly.']} />
          )}
        </ScrollView>
      </Screen>
    );
  }

  if (addedVi) {
    return <AddedConfirmation message={addedVi} doneLabel="Về Từ điển" onDone={popToRoot} />;
  }

  const gated = needsWhitelistChecklist(entry);
  const verified = checklistComplete(checks, checklistItems.length);
  const locked = gated && !verified;

  const add = () => {
    if (locked) return;
    const result = addFoundMaterial({
      entryId: entry.id,
      part: choice.part,
      state: choice.state,
      source: 'manual',
      confidence: null,
      confirmedChecklist: gated && verified,
    });
    if (!result.ok) {
      Alert.alert('Bị chặn an toàn', result.errorVi ?? 'Không thể thêm mục này.');
      return;
    }
    setAddedVi(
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
        <LookalikeList
          entry={entry}
          onOpenEntry={(id) => push({ name: 'entryDetail', entryId: id })}
        />
        <PartStatePicker
          entry={entry}
          value={choice}
          states={MANUAL_STATES}
          onChange={setChoice}
        />
        {gated ? (
          <SafetyChecklist
            title="Xác minh bắt buộc trước khi thêm"
            items={checklistItems}
            checks={checks}
            onToggle={(index) =>
              setChecks((prev) => prev.map((v, i) => (i === index ? !v : v)))
            }
          />
        ) : null}
      </ScrollView>
    </Screen>
  );
}
