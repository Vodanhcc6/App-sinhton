import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useAppStore } from '../../state/app-store';
import { SPACE, TOUCH_TARGET_MIN, TYPE } from '../../theme/outdoor-theme';
import { usePalette } from '../../theme/use-palette';
import { Icon } from './Icon';

/** Optional details only. A Disclosure must never contain safety content. */
export function Disclosure({
  title,
  summary,
  children,
}: {
  title: string;
  summary?: string;
  children: React.ReactNode;
}) {
  const palette = usePalette();
  const { display } = useAppStore();
  const [expanded, setExpanded] = useState(display.expandDetails);
  return (
    <View style={styles.section}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded }}
        onPress={() => setExpanded((open) => !open)}
        style={({ pressed }) => [styles.header, pressed && { backgroundColor: palette.surfaceAlt }]}
      >
        <View style={styles.labels}>
          <Text style={[TYPE.section, { color: palette.text }]}>{title}</Text>
          {summary ? <Text style={[TYPE.body, { color: palette.textMuted }]}>{summary}</Text> : null}
        </View>
        <Icon name={expanded ? 'chevron-up' : 'chevron-down'} color={palette.text} />
      </Pressable>
      {expanded ? children : null}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: SPACE.sm },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACE.sm,
    minWidth: TOUCH_TARGET_MIN,
    minHeight: TOUCH_TARGET_MIN,
    paddingVertical: SPACE.xs,
  },
  labels: { flex: 1, gap: SPACE.xs },
});
