import React, { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { CatalogEntry, LookalikeWarning } from '@app-sinhton/core';
import { useAppStore } from '../state/app-store';
import { ICON_SIZE, SPACE, STROKE, TOUCH_TARGET_MIN, TYPE } from '../theme/outdoor-theme';
import { Banner, Icon, usePalette } from './ui';

function findTarget(
  warning: LookalikeWarning,
  approvedEntries: readonly CatalogEntry[],
): CatalogEntry | undefined {
  const sci = warning.scientificName?.trim().toLowerCase();
  return (
    approvedEntries.find((e) => e.id === warning.relatedEntryId) ??
    (sci ? approvedEntries.find((e) => e.scientificName?.trim().toLowerCase() === sci) : undefined)
  );
}

/** Lookalike warnings (Rule 4). Always fully visible; a known species links to its profile. */
export function LookalikeList({
  entry,
  onOpenEntry,
}: {
  entry: CatalogEntry;
  onOpenEntry?: (entryId: string) => void;
}) {
  const palette = usePalette();
  const { approvedEntries } = useAppStore();
  const rows = useMemo(
    () =>
      entry.lookalikeWarnings.map((warning) => ({
        warning,
        target: findTarget(warning, approvedEntries),
      })),
    [entry, approvedEntries],
  );
  if (rows.length === 0) return null;
  return (
    <Banner tone="caution" title="▲ Loài dễ nhầm">
      {rows.map(({ warning, target }, i) => {
        const separator = i > 0 && {
          borderTopWidth: STROKE.separator,
          borderTopColor: palette.cautionBorder,
          paddingTop: SPACE.md,
          marginTop: SPACE.xs,
        };
        const body = (
          <>
            <Text style={[TYPE.bodyStrong, { color: palette.cautionText }]}>
              {warning.nameVi}
              {warning.scientificName ? ` (${warning.scientificName})` : ''}
            </Text>
            <Text style={[TYPE.body, { color: palette.cautionText }]}>
              <Text style={styles.strong}>Rủi ro: </Text>
              {warning.toxicitySummaryVi}
            </Text>
            <Text style={[TYPE.body, { color: palette.cautionText }]}>
              <Text style={styles.strong}>Phân biệt: </Text>
              {warning.keyDifferencesVi}
            </Text>
          </>
        );
        return target && onOpenEntry && target.id !== entry.id ? (
          <Pressable
            key={i}
            onPress={() => onOpenEntry(target.id)}
            accessibilityRole="button"
            accessibilityHint={`Mở hồ sơ ${target.commonNameVi}`}
            style={({ pressed }) => [
              styles.item,
              separator,
              pressed && { backgroundColor: palette.bg },
            ]}
          >
            {body}
            <Text style={[TYPE.action, styles.link, { color: palette.cautionText }]}>
              Xem hồ sơ <Icon name="chevron-right" size={ICON_SIZE.small} color={palette.cautionText} />
            </Text>
          </Pressable>
        ) : (
          <View key={i} style={[styles.item, separator]}>
            {body}
          </View>
        );
      })}
    </Banner>
  );
}

const styles = StyleSheet.create({
  item: {
    minHeight: TOUCH_TARGET_MIN,
    gap: SPACE.xs,
  },
  strong: { fontWeight: '700' },
  link: { textDecorationLine: 'underline', marginTop: SPACE.xs },
});
