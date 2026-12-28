import React, { useState } from 'react';
import { Alert, ScrollView } from 'react-native';
import {
  Banner,
  Body,
  Button,
  Disclosure,
  ListGroup,
  ListRow,
  Screen,
  SectionTitle,
  contentStyle,
} from '../../components/ui';
import { captureFromSample } from '../../features/scan-session/capture-builders';
import { useScanSession } from '../../features/scan-session/scan-session';
import { DEMO_SAMPLE_SCENARIOS } from '../../features/scanner/hybrid-vision-service';
import { useNavigation } from '../../navigation/navigation';
import { useAppStore } from '../../state/app-store';
import { DEMO_SCENARIOS, type DemoScenario } from '../../theme/outdoor-theme';

/** Presentation data: preset bags and canned scan results. */
export function DemoScreen() {
  const { applyDemoScenario } = useAppStore();
  const { switchTab } = useNavigation();
  const { openCapture } = useScanSession();
  const [noticeVi, setNoticeVi] = useState<string | null>(null);

  const confirmApply = (scenario: DemoScenario) =>
    Alert.alert('Thay túi đồ hiện tại?', 'Dụng cụ và nguyên liệu đang có sẽ bị thay bằng dữ liệu mẫu.', [
      { text: 'Huỷ', style: 'cancel' },
      {
        text: 'Thay',
        style: 'destructive',
        onPress: () => {
          applyDemoScenario(scenario.id);
          setNoticeVi(
            `Đã nạp "${scenario.labelVi}" (${scenario.gearIds.length} dụng cụ, ${scenario.materials.length} nguyên liệu).`,
          );
        },
      },
    ]);

  return (
    <Screen title="Dữ liệu mẫu" back>
      <ScrollView contentContainerStyle={contentStyle}>
        {noticeVi ? (
          <>
            <Banner tone="neutral" title="✓ Đã thay túi đồ" lines={[noticeVi]} />
            <Button label="Xem gợi ý công thức" onPress={() => switchTab('recipes')} />
          </>
        ) : null}
        <SectionTitle>Túi đồ mẫu</SectionTitle>
        <ListGroup>
          {DEMO_SCENARIOS.map((s) => (
            <ListRow
              key={s.id}
              title={s.labelVi}
              subtitle={s.summaryVi}
              onPress={() => confirmApply(s)}
            />
          ))}
        </ListGroup>
        <Disclosure title={`Kết quả quét mẫu (${DEMO_SAMPLE_SCENARIOS.length})`}>
          <Body muted>Xem thử kết quả mà không cần mẫu vật thật.</Body>
          <ListGroup>
            {DEMO_SAMPLE_SCENARIOS.map((sample) => (
              <ListRow
                key={sample.id}
                title={sample.labelVi}
                onPress={() => openCapture(captureFromSample(sample), false)}
              />
            ))}
          </ListGroup>
        </Disclosure>
      </ScrollView>
    </Screen>
  );
}
