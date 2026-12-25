import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { ActivityIndicator, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { EMERGENCY_NUMBER } from '@app-sinhton/core';
import { APP_VERSION, CONTENT_SUMMARY_VI } from './app-info';
import { Button, usePalette } from './components/ui';
import { ScanSessionProvider } from './features/scan-session/scan-session';
import { NavigationProvider, useNavigation } from './navigation/navigation';
import type { AppTabKey, Route } from './navigation/navigation-state';
import { AboutScreen } from './screens/library/AboutScreen';
import { AddMaterialScreen } from './screens/library/AddMaterialScreen';
import { DemoScreen } from './screens/library/DemoScreen';
import { EntryDetailScreen } from './screens/library/EntryDetailScreen';
import { GuideDetailScreen, GuidesScreen } from './screens/library/GuidesScreen';
import { LibraryScreen } from './screens/library/LibraryScreen';
import { ServerSettingsScreen } from './screens/library/ServerSettingsScreen';
import { SettingsScreen } from './screens/library/SettingsScreen';
import { LoadoutScreen } from './screens/loadout/LoadoutScreen';
import { MaterialTagsScreen } from './screens/loadout/MaterialTagsScreen';
import { RecipeCookScreen } from './screens/recipes/RecipeCookScreen';
import { RecipeDetailScreen } from './screens/recipes/RecipeDetailScreen';
import { RecipesScreen } from './screens/recipes/RecipesScreen';
import { RegionPickerScreen } from './screens/region/RegionPickerScreen';
import { RegionScreen } from './screens/region/RegionScreen';
import { ScanAddScreen } from './screens/scan/ScanAddScreen';
import { ScanResultScreen } from './screens/scan/ScanResultScreen';
import { ScannerScreen } from './screens/scan/ScannerScreen';
import { AppStoreProvider, useAppStore } from './state/app-store';
import { useRecipeRanking } from './state/use-recipe-ranking';
import { RADIUS, SPACE, TOUCH_TARGET_MIN, TYPE } from './theme/outdoor-theme';

const TABS: Array<{ key: AppTabKey; icon: string; label: string }> = [
  { key: 'scan', icon: '📷', label: 'Quét' },
  { key: 'recipes', icon: '🛠️', label: 'Gợi ý' },
  { key: 'loadout', icon: '🎒', label: 'Túi đồ' },
  { key: 'region', icon: '🗺️', label: 'Bản đồ' },
  { key: 'dict', icon: '📖', label: 'Từ điển' },
];

function TabRoot({ tab }: { tab: AppTabKey }) {
  switch (tab) {
    case 'scan':
      return <ScannerScreen />;
    case 'recipes':
      return <RecipesScreen />;
    case 'loadout':
      return <LoadoutScreen />;
    case 'region':
      return <RegionScreen />;
    case 'dict':
      return <LibraryScreen />;
  }
}

function PushedScreen({ route }: { route: Route }) {
  switch (route.name) {
    case 'entryDetail':
      return <EntryDetailScreen entryId={route.entryId} />;
    case 'addMaterial':
      return <AddMaterialScreen entryId={route.entryId} />;
    case 'recipeDetail':
      return <RecipeDetailScreen recipeId={route.recipeId} />;
    case 'recipeCook':
      return <RecipeCookScreen recipeId={route.recipeId} />;
    case 'guides':
      return <GuidesScreen />;
    case 'guideDetail':
      return <GuideDetailScreen guideId={route.guideId} />;
    case 'settings':
      return <SettingsScreen />;
    case 'serverSettings':
      return <ServerSettingsScreen />;
    case 'about':
      return <AboutScreen />;
    case 'demo':
      return <DemoScreen />;
    case 'regionPicker':
      return <RegionPickerScreen />;
    case 'materialTags':
      return <MaterialTagsScreen />;
    case 'scanResult':
      return <ScanResultScreen />;
    case 'scanAdd':
      return <ScanAddScreen />;
  }
}

/** Keeps covered screens mounted (scroll, search and form state survive) but unreachable. */
function Layer({ covered, children }: { covered: boolean; children: React.ReactNode }) {
  return (
    <View
      style={StyleSheet.absoluteFill}
      pointerEvents={covered ? 'none' : 'auto'}
      accessibilityElementsHidden={covered}
      importantForAccessibility={covered ? 'no-hide-descendants' : 'auto'}
      aria-hidden={covered}
    >
      {children}
    </View>
  );
}

function TabBar() {
  const palette = usePalette();
  const { activeTab, switchTab } = useNavigation();
  const { foundMaterials } = useAppStore();
  const readyCount = useRecipeRanking().readyNow.length;
  const countFor: Partial<Record<AppTabKey, number>> = {
    recipes: readyCount,
    loadout: foundMaterials.length,
  };
  return (
    <View
      accessibilityRole="tablist"
      style={[styles.tabBar, { backgroundColor: palette.surface, borderTopColor: palette.border }]}
    >
      {TABS.map((tab) => {
        const active = activeTab === tab.key;
        const count = countFor[tab.key] ?? 0;
        return (
          <Pressable
            key={tab.key}
            onPress={() => switchTab(tab.key)}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            accessibilityLabel={count > 0 ? `${tab.label}, ${count}` : tab.label}
            style={styles.tab}
          >
            <View style={[styles.tabIcon, active ? { backgroundColor: palette.accent } : null]}>
              <Text style={styles.tabEmoji} allowFontScaling={false}>
                {tab.icon}
              </Text>
              {count > 0 ? (
                <View
                  style={[
                    styles.count,
                    { backgroundColor: palette.text, borderColor: palette.surface },
                  ]}
                >
                  <Text style={[styles.countText, { color: palette.bg }]} allowFontScaling={false}>
                    {count > 99 ? '99+' : count}
                  </Text>
                </View>
              ) : null}
            </View>
            <Text
              maxFontSizeMultiplier={1.2}
              numberOfLines={1}
              style={[
                styles.tabLabel,
                { color: active ? palette.text : palette.textMuted, fontWeight: active ? '800' : '600' },
              ]}
            >
              {tab.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

function DisclaimerGate() {
  const palette = usePalette();
  const { acceptedDisclaimer, acceptDisclaimer } = useAppStore();
  return (
    <Modal visible={!acceptedDisclaimer} transparent animationType="fade">
      <View style={styles.gateBackdrop}>
        <View
          style={[
            styles.gateCard,
            { backgroundColor: palette.surface, borderColor: palette.dangerBorder },
          ]}
        >
          <ScrollView contentContainerStyle={styles.gateContent}>
            <Text style={[TYPE.warning, { color: palette.dangerText }]}>
              ▲ Lưu ý An toàn & Học thuật
            </Text>
            <Text style={[TYPE.body, { color: palette.text }]}>
              App-sinhton là sản phẩm đồ án môn học (chưa có chuyên gia thực vật độc lập kiểm định
              thương mại). Mọi nhận diện camera chỉ mang tính tham khảo — tuyệt đối không ăn nấm
              hoang dã và không kết luận an toàn chỉ từ 1 lần quét.
            </Text>
            <Text style={[TYPE.bodyStrong, { color: palette.cautionText }]}>
              Trong tình huống nguy hiểm tại Việt Nam, hãy gọi {EMERGENCY_NUMBER}.
            </Text>
            <Text style={[TYPE.caption, { color: palette.textMuted }]}>
              Phiên bản thử nghiệm v{APP_VERSION} ({CONTENT_SUMMARY_VI})
            </Text>
          </ScrollView>
          <Button label="Tôi đã hiểu & Bắt đầu dùng thử" large onPress={acceptDisclaimer} />
        </View>
      </View>
    </Modal>
  );
}

function AppShell() {
  const palette = usePalette();
  const { hydrated } = useAppStore();
  const { state, activeTab } = useNavigation();
  const stack = state.stacks[activeTab];

  return (
    <SafeAreaView style={[styles.fill, { backgroundColor: palette.bg }]} edges={['top', 'bottom']}>
      <StatusBar style={palette.mode === 'daylight' ? 'dark' : 'light'} />
      {hydrated ? (
        <>
          <View style={styles.fill}>
            <Layer key={activeTab} covered={stack.length > 0}>
              <TabRoot tab={activeTab} />
            </Layer>
            {stack.map((item, index) => (
              <Layer key={item.key} covered={index < stack.length - 1}>
                <PushedScreen route={item.route} />
              </Layer>
            ))}
          </View>
          {stack.length === 0 ? <TabBar /> : null}
          <DisclaimerGate />
        </>
      ) : (
        <ActivityIndicator style={styles.fill} color={palette.accent} size="large" />
      )}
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
          <NavigationProvider>
            <ScanSessionProvider>
              <AppShell />
            </ScanSessionProvider>
          </NavigationProvider>
        </AppStoreProvider>
      </SafeAreaProvider>
    </AppErrorBoundary>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  tabBar: { flexDirection: 'row', borderTopWidth: 1, minHeight: 68 },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 3, paddingVertical: 6 },
  tabIcon: {
    width: 58,
    height: 32,
    borderRadius: RADIUS.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabEmoji: { fontSize: 19 },
  tabLabel: { fontSize: 13 },
  count: {
    position: 'absolute',
    top: -4,
    right: 0,
    minWidth: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    paddingHorizontal: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countText: { fontSize: 11, fontWeight: '800' },
  gateBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.8)',
    justifyContent: 'center',
    padding: SPACE.lg,
  },
  gateCard: {
    maxHeight: '92%',
    borderRadius: 20,
    borderWidth: 2,
    padding: SPACE.xl,
    gap: SPACE.lg,
  },
  gateContent: { gap: SPACE.md },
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
