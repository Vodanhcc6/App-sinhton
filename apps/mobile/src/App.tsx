import { StatusBar } from 'expo-status-bar';
import React, { useState } from 'react';
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { EMERGENCY_NUMBER } from '@app-sinhton/core';
import { AppStoreProvider, useAppStore } from './state/app-store';
import { TOUCH_TARGET_MIN, getPalette } from './theme/outdoor-theme';
import { LiveScannerScreen } from './screens/LiveScannerScreen';
import { RecipesScreen } from './screens/RecipesScreen';
import { LoadoutScreen } from './screens/LoadoutScreen';
import { RegionMapScreen } from './screens/RegionMapScreen';
import { EncyclopediaScreen } from './screens/EncyclopediaScreen';

type TabKey = 'scan' | 'recipes' | 'loadout' | 'region' | 'dict';

const TABS: Array<{ key: TabKey; icon: string; labelVi: string }> = [
  { key: 'scan', icon: '📷', labelVi: 'Quét Live' },
  { key: 'recipes', icon: '🛠', labelVi: 'Gợi ý' },
  { key: 'loadout', icon: '🎒', labelVi: 'Túi đồ' },
  { key: 'region', icon: '🗺', labelVi: 'Vùng' },
  { key: 'dict', icon: '📖', labelVi: 'Từ điển' },
];

function AppShell() {
  const { themeMode, acceptedDisclaimer, acceptDisclaimer } = useAppStore();
  const palette = getPalette(themeMode);
  const [activeTab, setActiveTab] = useState<TabKey>('scan');

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: palette.bg }]} edges={['top', 'bottom']}>
      <StatusBar style={themeMode === 'daylight' ? 'dark' : 'light'} />

      {/* Main Content */}
      <View style={styles.body}>
        {activeTab === 'scan' ? <LiveScannerScreen /> : null}
        {activeTab === 'recipes' ? <RecipesScreen /> : null}
        {activeTab === 'loadout' ? <LoadoutScreen /> : null}
        {activeTab === 'region' ? <RegionMapScreen /> : null}
        {activeTab === 'dict' ? <EncyclopediaScreen /> : null}
      </View>

      {/* One-Handed 5-Tab Bottom Navigation Bar */}
      <View
        style={[
          styles.tabBar,
          { backgroundColor: palette.surface, borderTopColor: palette.border },
        ]}
      >
        {TABS.map((tab) => {
          const active = activeTab === tab.key;
          return (
            <Pressable
              key={tab.key}
              onPress={() => setActiveTab(tab.key)}
              style={styles.tabItem}
            >
              <Text style={{ fontSize: 20 }}>{tab.icon}</Text>
              <Text
                style={{
                  fontSize: 11,
                  fontWeight: active ? '800' : '600',
                  color: active ? palette.accent : palette.textMuted,
                  marginTop: 2,
                }}
              >
                {tab.labelVi}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* First-Launch Academic Disclaimer Gate */}
      <Modal visible={!acceptedDisclaimer} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={[styles.disclaimerCard, { backgroundColor: palette.surface, borderColor: palette.dangerBorder }]}>
            <Text style={{ color: palette.dangerText, fontSize: 20, fontWeight: '900' }}>
              ⚠ Lưu ý An toàn & Học thuật
            </Text>
            <Text style={{ color: palette.text, fontSize: 15, lineHeight: 22, marginTop: 8 }}>
              App-sinhton là sản phẩm đồ án môn học (chưa có chuyên gia thực vật độc lập kiểm định thương mại). Mọi nhận diện camera chỉ mang tính tham khảo — tuyệt đối không ăn nấm hoang dã và không kết luận an toàn chỉ từ 1 lần quét.
            </Text>
            <Text style={{ color: palette.cautionText, fontSize: 14, fontWeight: '700', marginTop: 8 }}>
              Trong tình huống nguy hiểm tại Việt Nam, hãy gọi {EMERGENCY_NUMBER}.
            </Text>
            <Text style={{ color: palette.textMuted, fontSize: 12, marginTop: 6 }}>
              Phiên bản thử nghiệm v0.1.4 (Quét rộng đa vật thể + 79 mục từ điển + LAN live)
            </Text>
            <Pressable
              onPress={acceptDisclaimer}
              style={[styles.acceptBtn, { backgroundColor: palette.accent }]}
            >
              <Text style={{ color: palette.accentText, fontSize: 16, fontWeight: '800' }}>
                Tôi đã hiểu & Bắt đầu dùng thử
              </Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

class AppErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { error: Error | null }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error: Error): { error: Error } {
    return { error };
  }

  override render() {
    if (this.state.error) {
      return (
        <View style={styles.errorBoundaryWrap}>
          <Text style={styles.errorBoundaryTitle}>Đã xảy ra lỗi giao diện</Text>
          <Text style={styles.errorBoundaryBody}>
            {this.state.error.message || 'Không rõ nguyên nhân lỗi.'}
          </Text>
          <Pressable
            onPress={() => this.setState({ error: null })}
            style={styles.errorBoundaryBtn}
          >
            <Text style={styles.errorBoundaryBtnText}>Thử mở lại</Text>
          </Pressable>
        </View>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  return (
    <AppErrorBoundary>
      <SafeAreaProvider>
        <AppStoreProvider>
          <AppShell />
        </AppStoreProvider>
      </SafeAreaProvider>
    </AppErrorBoundary>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  body: { flex: 1 },
  tabBar: {
    flexDirection: 'row',
    borderTopWidth: 1.5,
    paddingBottom: 2,
    paddingTop: 4,
  },
  tabItem: {
    flex: 1,
    minHeight: TOUCH_TARGET_MIN,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.8)',
    justifyContent: 'center',
    padding: 20,
  },
  disclaimerCard: {
    borderRadius: 16,
    borderWidth: 2,
    padding: 20,
  },
  acceptBtn: {
    minHeight: TOUCH_TARGET_MIN + 4,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 16,
  },
  errorBoundaryWrap: {
    flex: 1,
    backgroundColor: '#07110C',
    justifyContent: 'center',
    padding: 24,
  },
  errorBoundaryTitle: {
    color: '#FF6B6B',
    fontSize: 22,
    fontWeight: '900',
    marginBottom: 10,
  },
  errorBoundaryBody: {
    color: '#F2F7F4',
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 20,
  },
  errorBoundaryBtn: {
    minHeight: TOUCH_TARGET_MIN + 4,
    borderRadius: 12,
    backgroundColor: '#37D67A',
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorBoundaryBtnText: {
    color: '#07110C',
    fontSize: 16,
    fontWeight: '800',
  },
});
