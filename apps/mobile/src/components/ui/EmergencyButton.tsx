import React, { useState } from 'react';
import { Alert, Linking, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { EMERGENCY_NUMBER } from '@app-sinhton/core';
import { useAppStore } from '../../state/app-store';
import {
  RADIUS,
  SPACE,
  TOUCH_TARGET_CRITICAL,
  TYPE,
  getPalette,
} from '../../theme/outdoor-theme';
import { Button } from './controls';

/** 112 button with one large confirmation step, so a pocket tap never places a call. */
export function EmergencyButton() {
  const palette = getPalette(useAppStore().themeMode);
  const [confirming, setConfirming] = useState(false);

  const call = async () => {
    setConfirming(false);
    try {
      await Linking.openURL(`tel:${EMERGENCY_NUMBER}`);
    } catch {
      Alert.alert(
        `Không mở được trình gọi điện`,
        `Hãy tự mở ứng dụng Điện thoại và bấm số ${EMERGENCY_NUMBER}.`,
      );
    }
  };

  return (
    <>
      <Pressable
        onPress={() => setConfirming(true)}
        accessibilityRole="button"
        accessibilityLabel={`Gọi khẩn cấp ${EMERGENCY_NUMBER}`}
        style={[styles.button, { backgroundColor: palette.emergencyBg }]}
      >
        <Text style={[styles.number, { color: palette.emergencyText }]} maxFontSizeMultiplier={1.3}>
          {EMERGENCY_NUMBER}
        </Text>
      </Pressable>
      <Modal
        visible={confirming}
        transparent
        animationType="fade"
        onRequestClose={() => setConfirming(false)}
      >
        <View style={styles.backdrop}>
          <View
            style={[
              styles.sheet,
              { backgroundColor: palette.surface, borderColor: palette.dangerBorder },
            ]}
          >
            <Text accessibilityRole="header" style={[TYPE.warning, { color: palette.text }]}>
              Gọi khẩn cấp {EMERGENCY_NUMBER}?
            </Text>
            <Text style={[TYPE.body, { color: palette.textMuted }]}>
              Nói rõ vị trí, địa hình nổi bật và tình trạng người gặp nạn.
            </Text>
            <Button label="Gọi ngay" tone="emergency" large onPress={call} />
            <Button label="Huỷ" tone="secondary" large onPress={() => setConfirming(false)} />
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  button: {
    minWidth: 64,
    minHeight: TOUCH_TARGET_CRITICAL,
    paddingHorizontal: SPACE.md,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  number: { fontSize: 20, fontWeight: '800' },
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.75)',
    padding: SPACE.lg,
  },
  sheet: { borderRadius: 20, borderWidth: 2, padding: SPACE.xl, gap: SPACE.md },
});
