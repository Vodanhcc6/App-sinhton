import React from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';
import type { CatalogEntry } from '@app-sinhton/core';
import { HazardBanners } from '../../components/HazardBanners';
import { LookalikeList } from '../../components/LookalikeList';
import { SafetyBadge } from '../../components/SafetyBadge';
import {
  Banner,
  Body,
  Button,
  Caption,
  Disclosure,
  EmptyState,
  Screen,
  contentStyle,
  usePalette,
} from '../../components/ui';
import { useNavigation } from '../../navigation/navigation';
import { ACADEMIC_DATA_DISCLAIMER_VI } from '../../safety/checklists';
import { canAddManually, entryHazards } from '../../safety/ui-gates';
import { useAppStore } from '../../state/app-store';
import { REVIEW_LEVEL_LABELS_VI, TYPE } from '../../theme/outdoor-theme';

function traitRows(entry: CatalogEntry): Array<[string, string]> {
  const t = entry.identificationTraits;
  const rows: Array<[string, string | undefined]> = [
    ['Lá', t.leafShapeVi],
    ['Thân, vỏ', t.stemBarkVi],
    ['Nhựa, mủ', t.sapResinVi],
    ['Mùi', t.odorVi],
    ['Bề mặt', t.textureVi],
    ['Sinh cảnh', t.habitatVi],
  ];
  return rows.filter((r): r is [string, string] => Boolean(r[1]?.trim()));
}

export function EntryDetailScreen({ entryId }: { entryId: string }) {
  const palette = usePalette();
  const { approvedEntries } = useAppStore();
  const { push } = useNavigation();
  const entry = approvedEntries.find((e) => e.id === entryId);

  if (!entry) {
    return (
      <Screen title="Hồ sơ loài" back>
        <EmptyState
          title="Không có hồ sơ"
          body="Mục này chưa được kiểm duyệt nên không thể hiển thị."
        />
      </Screen>
    );
  }

  const hazards = entryHazards(entry);
  const traits = traitRows(entry);
  const { tasteAndAromaVi, culinaryPrepNoteVi } = entry.identificationTraits;

  return (
    <Screen
      title={entry.commonNameVi}
      subtitle={entry.scientificName}
      back
      footer={
        canAddManually(entry) ? (
          <Button
            label="Thêm vào túi"
            large
            onPress={() => push({ name: 'addMaterial', entryId: entry.id })}
          />
        ) : undefined
      }
    >
      <ScrollView contentContainerStyle={contentStyle}>
        {hazards.length > 0 ? (
          <HazardBanners kinds={hazards} entry={entry} />
        ) : (
          <SafetyBadge safetyLabel={entry.safetyLabel} />
        )}
        <LookalikeList
          entry={entry}
          onOpenEntry={(id) => push({ name: 'entryDetail', entryId: id })}
        />
        <Body>{entry.descriptionVi}</Body>
        <Banner tone="neutral" lines={[ACADEMIC_DATA_DISCLAIMER_VI]} />

        {traits.length > 0 ? (
          <Disclosure title="Đặc điểm nhận diện">
            {traits.map(([label, value]) => (
              <Text key={label} style={[TYPE.body, { color: palette.text }]}>
                <Text style={styles.strong}>{label}: </Text>
                {value}
              </Text>
            ))}
          </Disclosure>
        ) : null}

        {tasteAndAromaVi || culinaryPrepNoteVi ? (
          <Disclosure title="Vị và sơ chế">
            {tasteAndAromaVi ? <Body>{tasteAndAromaVi}</Body> : null}
            {culinaryPrepNoteVi ? <Body>Sơ chế: {culinaryPrepNoteVi}</Body> : null}
          </Disclosure>
        ) : null}

        <Disclosure title={`Nguồn và kiểm duyệt (${entry.sources.length})`}>
          <Caption>{REVIEW_LEVEL_LABELS_VI[entry.reviewLevel]} · Giấy phép {entry.licenseTag}</Caption>
          {entry.sources.map((source, index) => (
            <Caption key={index}>{source.title}</Caption>
          ))}
        </Disclosure>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({ strong: { fontWeight: '700' } });
