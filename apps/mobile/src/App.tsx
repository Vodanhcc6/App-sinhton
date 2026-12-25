import { StatusBar } from 'expo-status-bar';
import React, { useMemo } from 'react';
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import {
  ALL_CURATED_RECIPES,
  CURATED_ENTRY_PART_STATE_TAGS,
  CURATED_REGION_AVAILABILITY,
  EMERGENCY_NUMBER,
  MATERIAL_TAGS_SEED,
  recommendRecipes,
} from '@app-sinhton/core';
import { AppStoreProvider, useAppStore, type AppTabKey } from './state/app-store';
import { TOUCH_TARGET_MIN, getPalette } from './theme/outdoor-theme';
import { LiveScannerScreen } from './screens/LiveScannerScreen';
import { RecipesScreen } from './screens/RecipesScreen';
import { LoadoutScreen } from './screens/LoadoutScreen';
import { RegionMapScreen } from './screens/RegionMapScreen';
import { EncyclopediaScreen } from './screens/EncyclopediaScreen';

const TABS: Array<{ key: AppTabKey; icon: string; labelVi: string }> = [
  { key: 'scan', icon: '📷', labelVi: 'Quét Live' },
  { key: 'recipes', icon: '🛠', labelVi: 'Gợi ý' },
  { key: 'loadout', icon: '🎒', labelVi: 'Túi đồ' },
  { key: 'region', icon: '🗺', labelVi: 'Vùng' },
  { key: 'dict', icon: '📖', labelVi: 'Từ điển' },
];

const EDIBLE_TAG_IDS = new Set<string>(
  MATERIAL_TAGS_SEED.filter((t) => t.isEdibleTag).map((t) => t.id),
);

function AppShell() {
  const {
    themeMode,
    acceptedDisclaimer,
    acceptDisclaimer,
    activeTab,
    setActiveTab,
    heldGearIds,
    foundMaterials,
    entriesById,
    tagLabelsById,
    regionCode,
    season,
  } = useAppStore();
  const palette = getPalette(themeMode);

  const partStateTags = useMemo(
    () =>
      CURATED_ENTRY_PART_STATE_TAGS.map((m) => {
        const entry = entriesById.get(m.entryId);
        return {
          ...m,
          displayPhraseVi: `${entry?.commonNameVi ?? m.entryId} (${m.state})`,
        };
      }),
    [entriesById],
  );

  const readyNowCount = useMemo(() => {
    return recommendRecipes({
      recipes: ALL_CURATED_RECIPES,
      heldGearIds: new Set(heldGearIds),
      foundMaterials,
      entriesById,
      partStateTags,
      tagLabelsById,
      edibleTagIds: EDIBLE_TAG_IDS,
      availability: CURATED_REGION_AVAILABILITY,
      regionCode,
      season,
    }).readyNow.length;
  }, [heldGearIds, foundMaterials, entriesById, partStateTags, tagLabelsById, regionCode, season]);

  const badgeCountForTab = (key: AppTabKey): number => {
    if (key === 'recipes') return readyNowCount;
    if (key === 'loadout') return foundMaterials.length;
    return 0;
  };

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
          const badgeCount = badgeCountForTab(tab.key);
          return (
            <Pressable
              key={tab.key}
              onPress={() => setActiveTab(tab.key)}
              style={styles.tabItem}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              accessibilityLabel={
                badgeCount > 0 ? `${tab.labelVi}, ${badgeCount}` : tab.labelVi
              }
            >
              <View style={styles.iconWrap}>
                <Text style={{ fontSize: 20 }}>{tab.icon}</Text>
                {badgeCount > 0 ? (
                  <View
                    style={[
                      styles.tabBadge,
                      {
                        backgroundColor:
                          tab.key === 'recipes' ? palette.accent : palette.craftBorder,
                        borderColor: palette.surface,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.tabBadgeText,
                        {
                          color:
                            tab.key === 'recipes'
                              ? palette.accentText
                              : themeMode === 'daylight'
                                ? '#FFFFFF'
                                : '#03110A',
                        },
                      ]}
                    >
                      {badgeCount > 99 ? '99+' : badgeCount}
                    </Text>
                  </View>
                ) : null}
              </View>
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
              Phiên bản thử nghiệm v0.2.0 (79 mục từ điển • 46 công thức • quét đa vật thể gộp nhãn)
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
  iconWrap: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 36,
    height: 26,
  },
  tabBadge: {
    position: 'absolute',
    top: -4,
    right: -8,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    paddingHorizontal: 4,
    borderWidth: 1.5,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tabBadgeText: {
    fontSize: 10,
    fontWeight: '900',
    lineHeight: 12,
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
