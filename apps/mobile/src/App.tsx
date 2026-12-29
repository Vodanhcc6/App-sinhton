import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { EMERGENCY_NUMBER } from '@app-sinhton/core';
import { APP_VERSION, CONTENT_SUMMARY_VI } from './app-info';
import { Button, Icon, usePalette, type IconName } from './components/ui';
import { IconFontReady, loadIconFont } from './components/ui/Icon';
import { ScanSessionProvider } from './features/scan-session/scan-session';
import { NavigationProvider, useNavigation } from './navigation/navigation';
import type { AppTabKey, Route } from './navigation/navigation-state';
import { AboutScreen } from './screens/library/AboutScreen';
import { AddMaterialScreen } from './screens/library/AddMaterialScreen';
import { DemoScreen } from './screens/library/DemoScreen';
import { DisplaySettingsScreen } from './screens/library/DisplaySettingsScreen';
import { EntryDetailScreen } from './screens/library/EntryDetailScreen';
import { GuideDetailScreen, GuidesScreen } from './screens/library/GuidesScreen';
import { LibraryScreen } from './screens/library/LibraryScreen';
import { ServerSettingsScreen } from './screens/library/ServerSettingsScreen';
import { SettingsScreen } from './screens/library/SettingsScreen';
import { GearDetailScreen } from './screens/loadout/GearDetailScreen';
import { LoadoutScreen } from './screens/loadout/LoadoutScreen';
import { MaterialDetailScreen } from './screens/loadout/MaterialDetailScreen';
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
import {
  ERROR_BOUNDARY, RADIUS, SPACE, STROKE, TAB_SIZE, TOUCH_TARGET_MIN, TYPE,
} from './theme/outdoor-theme';

const TABS: Array<{ key: AppTabKey; icon: IconName; label: string }> = [
  { key: 'scan', icon: 'line-scan', label: 'Quét' },
  { key: 'recipes', icon: 'hammer-wrench', label: 'Gợi ý' },
  { key: 'loadout', icon: 'bag-personal', label: 'Túi đồ' },
  { key: 'region', icon: 'map-marker-radius', label: 'Bản đồ' },
  { key: 'dict', icon: 'book-open-variant', label: 'Từ điển' },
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
    case 'displaySettings':
      return <DisplaySettingsScreen />;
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
    case 'materialDetail':
      return <MaterialDetailScreen localId={route.localId} />;
    case 'gearDetail':
      return <GearDetailScreen gearId={route.gearId} />;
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
  const fontReady = React.useContext(IconFontReady);
  const palette = usePalette();
  const { activeTab, switchTab } = useNavigation();
  const { foundMaterials, display } = useAppStore();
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
            style={({ pressed }) => [styles.tab, pressed && { backgroundColor: palette.surfaceAlt }]}
          >
            <View style={[styles.tabIcon, active && fontReady ? { backgroundColor: palette.accent } : null]}>
              {fontReady && <Icon name={tab.icon} color={active ? palette.accentText : palette.textMuted} />}
              {display.tabCounts && count > 0 ? (
                <View
                  style={[
                    styles.count,
                    { backgroundColor: palette.text, borderColor: palette.surface },
                  ]}
                >
                  <Text style={[TYPE.count, { color: palette.bg }]} allowFontScaling={false}>
                    {count > 99 ? '99+' : count}
                  </Text>
                </View>
              ) : null}
            </View>
            <Text
              style={[
                TYPE.tab,
                styles.tabLabel,
                { color: active ? palette.text : palette.textMuted, fontWeight: active ? '800' : '600' },
                active && !fontReady && {
                  color: palette.accentText,
                  backgroundColor: palette.accent,
                  borderRadius: RADIUS.sm,
                  paddingHorizontal: SPACE.xs,
                },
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
  const [font, setFont] = useState<'pending' | 'ready' | 'fallback'>('pending');

  useEffect(() => {
    const fallback = () => setFont('fallback');
    const timer = setTimeout(fallback, 2_000);
    loadIconFont()
      .then(() => setFont('ready'), fallback)
      .finally(() => clearTimeout(timer));
    return () => clearTimeout(timer);
  }, []);

  return (
    <SafeAreaView style={[styles.fill, { backgroundColor: palette.bg }]} edges={['top', 'bottom']}>
      <StatusBar style={palette.mode === 'daylight' ? 'dark' : 'light'} />
      {hydrated && font !== 'pending' ? (
        <IconFontReady.Provider value={font === 'ready'}>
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
        </IconFontReady.Provider>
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
  tabBar: {
    flexDirection: 'row',
    gap: SPACE.sm,
    borderTopWidth: STROKE.separator,
    minHeight: TAB_SIZE.height,
  },
  tab: {
    flex: 1,
    minHeight: TOUCH_TARGET_MIN,
    alignItems: 'center',
    gap: SPACE.xs,
    paddingVertical: SPACE.sm,
    borderRadius: RADIUS.sm,
  },
  tabIcon: {
    width: TAB_SIZE.pillWidth,
    height: TAB_SIZE.pillHeight,
    borderRadius: RADIUS.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabLabel: { textAlign: 'center' },
  count: {
    position: 'absolute',
    top: -SPACE.xs,
    right: -SPACE.xs,
    minWidth: TAB_SIZE.count,
    height: TAB_SIZE.count,
    borderRadius: RADIUS.pill,
    borderWidth: STROKE.strong,
    paddingHorizontal: SPACE.xs,
    alignItems: 'center',
    justifyContent: 'center',
  },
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
    backgroundColor: ERROR_BOUNDARY.bg,
    justifyContent: 'center',
    padding: SPACE.xl,
  },
  errorBoundaryTitle: {
    ...TYPE.warning,
    color: ERROR_BOUNDARY.title,
    marginBottom: SPACE.sm,
  },
  errorBoundaryBody: {
    ...TYPE.body,
    color: ERROR_BOUNDARY.text,
    marginBottom: SPACE.lg,
  },
  errorBoundaryBtn: {
    minHeight: TOUCH_TARGET_MIN,
    borderRadius: RADIUS.md,
    backgroundColor: ERROR_BOUNDARY.button,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorBoundaryBtnText: {
    ...TYPE.action,
    color: ERROR_BOUNDARY.buttonText,
  },
});
