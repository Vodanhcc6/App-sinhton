import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import React, { createContext, useContext } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { ICON_SIZE, RADIUS, SAFETY_BADGE_VI, TOUCH_TARGET_MIN, TYPE } from '../../theme/outdoor-theme';
import { usePalette } from '../../theme/use-palette';

export type IconName = React.ComponentProps<typeof MaterialCommunityIcons>['name'];
export const IconFontReady = createContext(false);
export const loadIconFont = async () => MaterialCommunityIcons.loadFont();

// Keep icon-only controls usable even if the font fails to load.
const fallback: Partial<Record<IconName, string>> = {
  'arrow-left': '←',
  'chevron-down': '⌄',
  'chevron-up': '⌃',
  'filter-variant': 'Lọc',
  'cog-outline': '⚙',
  magnify: 'Tìm',
  close: '×',
  'information-outline': 'ⓘ',
  check: '✓',
  alert: '▲',
  'close-octagon': SAFETY_BADGE_VI.toxic.symbol,
  cancel: SAFETY_BADGE_VI.prohibited_fungi.symbol,
  leaf: SAFETY_BADGE_VI.protected.symbol,
  'shield-check': SAFETY_BADGE_VI.safe_whitelist.symbol,
  wrench: SAFETY_BADGE_VI.craft_only.symbol,
};

export function Icon({ name, color, size = ICON_SIZE.normal }: {
  name: IconName;
  color: string;
  size?: number;
}) {
  if (!useContext(IconFontReady)) {
    return (
      <Text aria-hidden accessible={false} allowFontScaling={false} style={[TYPE.action, { color }]}>
        {fallback[name]}
      </Text>
    );
  }
  return (
    <MaterialCommunityIcons
      name={name}
      color={color}
      size={size}
      allowFontScaling={false}
      accessible={false}
      aria-hidden
      importantForAccessibility="no"
    />
  );
}

export interface IconAction {
  icon: IconName;
  label: string;
  onPress: () => void;
}

export function IconButton({ icon, label, onPress }: IconAction) {
  const palette = usePalette();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [styles.button, pressed && { backgroundColor: palette.surfaceAlt }]}
    >
      <Icon name={icon} color={palette.text} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: TOUCH_TARGET_MIN,
    height: TOUCH_TARGET_MIN,
    borderRadius: RADIUS.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
