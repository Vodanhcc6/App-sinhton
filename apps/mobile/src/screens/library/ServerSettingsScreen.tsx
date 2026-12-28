import React, { useState } from 'react';
import { ScrollView, StyleSheet, TextInput } from 'react-native';
import { normalizeTier2ServerUrl } from '@app-sinhton/core';
import {
  Banner,
  Body,
  Button,
  Disclosure,
  ListGroup,
  SwitchRow,
  Screen,
  contentStyle,
  usePalette,
} from '../../components/ui';
import { checkTier2Health } from '../../features/scanner/hybrid-vision-service';
import { useAppStore } from '../../state/app-store';
import { RADIUS, SPACE, STROKE, TOUCH_TARGET_CRITICAL, TYPE } from '../../theme/outdoor-theme';

export function ServerSettingsScreen() {
  const palette = usePalette();
  const {
    tier2ServerUrl,
    tier2AutoVerifyOnFreeze,
    tier2LiveAssist,
    setTier2ServerUrl,
    setTier2AutoVerifyOnFreeze,
    setTier2LiveAssist,
  } = useAppStore();
  const [draft, setDraft] = useState(tier2ServerUrl);
  const [checking, setChecking] = useState(false);
  const [status, setStatus] = useState<{ ok: boolean; lines: string[] } | null>(null);

  const saveAndTest = async () => {
    const normalized = normalizeTier2ServerUrl(draft);
    if (!normalized) {
      setTier2ServerUrl('');
      setStatus({ ok: true, lines: ['Đã tắt máy chủ. App chỉ dùng mô hình trên máy (offline).'] });
      return;
    }
    // Save the canonical form (e.g. "192.168.1.5:8765/health" → "http://192.168.1.5:8765").
    setDraft(normalized.baseUrl);
    setTier2ServerUrl(normalized.baseUrl);
    if (!tier2AutoVerifyOnFreeze) setTier2AutoVerifyOnFreeze(true);
    setChecking(true);
    setStatus(null);
    const health = await checkTier2Health(normalized.baseUrl, 5_000);
    setChecking(false);
    if (health.kind === 'edge') {
      setStatus({ ok: true, lines: [`Đã lưu Edge Function: ${normalized.baseUrl}`] });
    } else if (health.ok) {
      setStatus({
        ok: true,
        lines: [
          `Đã kết nối ${normalized.baseUrl} (${health.latencyMs ?? '?'} ms, ${health.loadedEntries ?? '?'} mục, ${health.loadedGearItems ?? '?'} đồ dùng).`,
        ],
      });
    } else {
      setStatus({ ok: false, lines: [health.messageVi, `Địa chỉ đã lưu: ${normalized.baseUrl}`] });
    }
  };

  return (
    <Screen
      title="Máy chủ đối chiếu"
      back
      emergency={false}
      footer={
        <Button label="Lưu và kiểm tra kết nối" large loading={checking} onPress={saveAndTest} />
      }
    >
      <ScrollView contentContainerStyle={contentStyle} keyboardShouldPersistTaps="handled">
        <Body>Địa chỉ máy chủ</Body>
        <TextInput
          value={draft}
          onChangeText={setDraft}
          placeholder="Ví dụ 192.168.x.x"
          placeholderTextColor={palette.textMuted}
          accessibilityLabel="Địa chỉ máy chủ"
          autoCapitalize="none"
          autoCorrect={false}
          style={[
            styles.input,
            {
              backgroundColor: palette.surface,
              borderColor: palette.borderStrong,
              color: palette.text,
            },
          ]}
        />
        {status ? (
          <Banner tone={status.ok ? 'neutral' : 'danger'} lines={status.lines} />
        ) : null}
        <ListGroup>
          <SwitchRow
            label="Gửi khung hình khi đang quét"
            description="Khoảng 1 ảnh mỗi 1,5 giây, chỉ khi máy chủ đang kết nối"
            checked={tier2LiveAssist}
            onToggle={() => setTier2LiveAssist(!tier2LiveAssist)}
          />
          <SwitchRow
            label="Tự đối chiếu khi chụp"
            description="Gửi vùng vật thể cho máy chủ ngay sau khi khoá khung hình"
            checked={tier2AutoVerifyOnFreeze}
            onToggle={() => setTier2AutoVerifyOnFreeze(!tier2AutoVerifyOnFreeze)}
          />
        </ListGroup>
        <Disclosure title="Cách kết nối máy chủ">
          <Body>
            Ứng dụng có thể nhận diện ngay trên máy khi không có mạng. Bạn có thể kết nối thêm
            máy chủ để đối chiếu kết quả.
          </Body>
          <Body>
            Trên máy tính cùng mạng Wi-Fi, bấm đúp vào start-lan-server.bat. Nhập địa chỉ IP
            hiện trong cửa sổ máy chủ. Ứng dụng tự thêm http:// và cổng 8765.
          </Body>
          <Body>Để tắt máy chủ, xoá địa chỉ rồi bấm lưu.</Body>
        </Disclosure>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  input: {
    minHeight: TOUCH_TARGET_CRITICAL,
    borderWidth: STROKE.outline,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACE.lg,
    fontSize: TYPE.field.fontSize,
  },
});
