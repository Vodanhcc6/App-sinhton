import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  CURATED_CATALOG_ENTRIES,
  CURATED_ENTRY_PART_STATE_TAGS,
  CURATED_REGION_AVAILABILITY,
  GEAR_ITEMS_SEED,
  MATERIAL_TAG_I18N_SEED,
  MATERIAL_TAGS_SEED,
  type BlurredCoordinateGrid,
  type CatalogEntry,
  type FoundMaterialRecord,
  type MaterialState,
  type PartType,
  type SeasonCode,
} from '@app-sinhton/core';
import type { ThemeMode } from '../theme/outdoor-theme';
import { DEMO_SCENARIOS, TRIP_PRESETS } from '../theme/outdoor-theme';

export type AppTabKey = 'scan' | 'recipes' | 'loadout' | 'region' | 'dict';

const STORAGE_KEY = 'app_sinhton_state_v1';

export interface MobileFoundMaterial extends FoundMaterialRecord {
  confidence: number | null;
  userConfirmedTraits: boolean;
  lifecycleStatus: 'active' | 'consumed' | 'discarded';
}

interface PersistedState {
  heldGearIds: string[];
  activePresetId: string | null;
  foundMaterials: MobileFoundMaterial[];
  regionCode: string;
  season: Exclude<SeasonCode, 'all'>;
  themeMode: ThemeMode;
  tier2ServerUrl: string;
  tier2AutoVerifyOnFreeze: boolean;
  /** Send ~1 frame/1.5 s to the LAN Tier-2 server while live scanning (only when reachable). */
  tier2LiveAssist: boolean;
  acceptedDisclaimer: boolean;
  blurredGrid: BlurredCoordinateGrid | null;
}

const DEFAULT_STATE: PersistedState = {
  heldGearIds: [...TRIP_PRESETS[0]!.gearIds],
  activePresetId: TRIP_PRESETS[0]!.id,
  foundMaterials: [],
  regionCode: 'tay_nguyen',
  season: 'dry',
  themeMode: 'dark',
  tier2ServerUrl: '',
  tier2AutoVerifyOnFreeze: true,
  tier2LiveAssist: true,
  acceptedDisclaimer: false,
  blurredGrid: null,
};

export interface AppStoreValue extends PersistedState {
  hydrated: boolean;
  activeTab: AppTabKey;
  focusedEntryId: string | null;
  entriesById: Map<string, CatalogEntry>;
  approvedEntries: CatalogEntry[];
  tagLabelsById: Map<string, string>;
  setActiveTab: (tab: AppTabKey) => void;
  openEntryInEncyclopedia: (entryId: string) => void;
  clearFocusedEntry: () => void;
  toggleGear: (gearId: string) => void;
  applyPreset: (presetId: string) => void;
  applyDemoScenario: (scenarioId: string) => void;
  addFoundMaterial: (input: {
    entryId: string;
    part: PartType;
    state: MaterialState;
    source: 'scanner' | 'manual';
    confidence: number | null;
    confirmedChecklist: boolean;
    notesVi?: string;
  }) => { ok: boolean; errorVi?: string };
  toggleMaterialState: (localId: string) => void;
  removeFoundMaterial: (localId: string) => void;
  clearFoundMaterials: () => void;
  setRegionCode: (code: string) => void;
  setSeason: (season: Exclude<SeasonCode, 'all'>) => void;
  setBlurredGrid: (grid: BlurredCoordinateGrid | null) => void;
  setThemeMode: (mode: ThemeMode) => void;
  setTier2ServerUrl: (url: string) => void;
  setTier2AutoVerifyOnFreeze: (enabled: boolean) => void;
  setTier2LiveAssist: (enabled: boolean) => void;
  acceptDisclaimer: () => void;
}

const AppStoreContext = createContext<AppStoreValue | null>(null);

export function AppStoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PersistedState>(DEFAULT_STATE);
  const [hydrated, setHydrated] = useState(false);
  const [activeTab, setActiveTab] = useState<AppTabKey>('scan');
  const [focusedEntryId, setFocusedEntryId] = useState<string | null>(null);

  const openEntryInEncyclopedia = useCallback((entryId: string) => {
    setFocusedEntryId(entryId);
    setActiveTab('dict');
  }, []);

  const clearFocusedEntry = useCallback(() => {
    setFocusedEntryId(null);
  }, []);

  const approvedEntries = useMemo(
    () => CURATED_CATALOG_ENTRIES.filter((e) => e.status === 'approved' && !e.isQuarantined),
    [],
  );

  const entriesById = useMemo(
    () => new Map(CURATED_CATALOG_ENTRIES.map((e) => [e.id, e])),
    [],
  );

  const tagLabelsById = useMemo(() => {
    const map = new Map<string, string>();
    for (const row of MATERIAL_TAG_I18N_SEED) {
      if (row.locale === 'vi') {
        map.set(row.tagId, row.label);
      }
    }
    return map;
  }, []);

  useEffect(() => {
    let mounted = true;
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (!mounted) return;
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<PersistedState>;
          setState({
            ...DEFAULT_STATE,
            ...parsed,
            heldGearIds: Array.isArray(parsed.heldGearIds)
              ? parsed.heldGearIds
              : DEFAULT_STATE.heldGearIds,
            foundMaterials: Array.isArray(parsed.foundMaterials)
              ? parsed.foundMaterials
              : DEFAULT_STATE.foundMaterials,
          });
        }
      })
      .catch(() => {
        // Ignore corrupt local cache and fall back to defaults
      })
      .finally(() => {
        if (mounted) setHydrated(true);
      });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state)).catch(() => {
      // Non-fatal persistence warning
    });
  }, [state, hydrated]);

  const toggleGear = useCallback((gearId: string) => {
    setState((prev) => {
      const has = prev.heldGearIds.includes(gearId);
      const nextGear = has
        ? prev.heldGearIds.filter((g) => g !== gearId)
        : [...prev.heldGearIds, gearId];
      return { ...prev, heldGearIds: nextGear, activePresetId: null };
    });
  }, []);

  const applyPreset = useCallback((presetId: string) => {
    const preset = TRIP_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setState((prev) => ({
      ...prev,
      heldGearIds: [...preset.gearIds],
      activePresetId: preset.id,
    }));
  }, []);

  const applyDemoScenario = useCallback(
    (scenarioId: string) => {
      const scenario = DEMO_SCENARIOS.find((s) => s.id === scenarioId);
      if (!scenario) return;
      const now = new Date().toISOString();
      const stamp = Date.now();
      const safeMaterials: MobileFoundMaterial[] = [];

      for (let i = 0; i < scenario.materials.length; i += 1) {
        const m = scenario.materials[i]!;
        const entry = entriesById.get(m.entryId);
        // Defense-in-depth: never populate toxic, fungi, protected, or unapproved entries.
        if (
          !entry ||
          entry.status !== 'approved' ||
          entry.isQuarantined ||
          entry.isProtected ||
          entry.entryType === 'fungi' ||
          entry.safetyLabel === 'prohibited_fungi' ||
          entry.safetyLabel === 'toxic'
        ) {
          continue;
        }
        safeMaterials.push({
          localId: `mat_demo_${stamp}_${i}`,
          entryId: m.entryId,
          part: m.part,
          state: m.state,
          quantityLevel: 'medium',
          acquiredAt: now,
          source: 'manual',
          confidence: null,
          confirmedChecklist: m.confirmedChecklist,
          userConfirmedTraits: true,
          notesVi: m.notesVi,
          isActive: true,
          lifecycleStatus: 'active',
        });
      }

      setState((prev) => ({
        ...prev,
        heldGearIds: [...scenario.gearIds],
        activePresetId: scenario.presetId,
        foundMaterials: safeMaterials,
      }));
    },
    [entriesById],
  );

  const addFoundMaterial = useCallback<AppStoreValue['addFoundMaterial']>(
    (input) => {
      const entry = entriesById.get(input.entryId);
      if (!entry || entry.status !== 'approved' || entry.isQuarantined) {
        return { ok: false, errorVi: 'Mục này chưa được kiểm duyệt hoặc đang bị cách ly.' };
      }
      if (entry.entryType === 'fungi' || entry.safetyLabel === 'prohibited_fungi') {
        return { ok: false, errorVi: 'CHẶN CỨNG: Không bao giờ thêm nấm hoang dã vào túi đồ.' };
      }
      if (entry.safetyLabel === 'toxic') {
        return { ok: false, errorVi: 'CHẶN CỨNG: Loài có độc tính cao, không thêm vào túi đồ.' };
      }
      if (entry.isProtected) {
        return { ok: false, errorVi: 'CHẶN CỨNG: Loài bảo tồn / Sách Đỏ — Không thu hái.' };
      }

      const record: MobileFoundMaterial = {
        localId: `mat_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        entryId: input.entryId,
        part: input.part,
        state: input.state,
        quantityLevel: 'medium',
        acquiredAt: new Date().toISOString(),
        source: input.source,
        confidence: input.confidence,
        confirmedChecklist: input.confirmedChecklist,
        userConfirmedTraits: true,
        notesVi: input.notesVi,
        isActive: true,
        lifecycleStatus: 'active',
      };

      setState((prev) => ({
        ...prev,
        foundMaterials: [record, ...prev.foundMaterials],
      }));
      return { ok: true };
    },
    [entriesById],
  );

  const toggleMaterialState = useCallback((localId: string) => {
    setState((prev) => ({
      ...prev,
      foundMaterials: prev.foundMaterials.map((m) =>
        m.localId === localId ? { ...m, state: m.state === 'dry' ? 'fresh' : 'dry' } : m,
      ),
    }));
  }, []);

  const removeFoundMaterial = useCallback((localId: string) => {
    setState((prev) => ({
      ...prev,
      foundMaterials: prev.foundMaterials.filter((m) => m.localId !== localId),
    }));
  }, []);

  const clearFoundMaterials = useCallback(() => {
    setState((prev) => ({ ...prev, foundMaterials: [] }));
  }, []);

  const setRegionCode = useCallback((regionCode: string) => {
    setState((prev) => ({ ...prev, regionCode }));
  }, []);

  const setSeason = useCallback((season: Exclude<SeasonCode, 'all'>) => {
    setState((prev) => ({ ...prev, season }));
  }, []);

  const setBlurredGrid = useCallback((blurredGrid: BlurredCoordinateGrid | null) => {
    setState((prev) => ({ ...prev, blurredGrid }));
  }, []);

  const setThemeMode = useCallback((themeMode: ThemeMode) => {
    setState((prev) => ({ ...prev, themeMode }));
  }, []);

  const setTier2ServerUrl = useCallback((tier2ServerUrl: string) => {
    setState((prev) => ({ ...prev, tier2ServerUrl: tier2ServerUrl.trim() }));
  }, []);

  const setTier2AutoVerifyOnFreeze = useCallback((tier2AutoVerifyOnFreeze: boolean) => {
    setState((prev) => ({ ...prev, tier2AutoVerifyOnFreeze }));
  }, []);

  const setTier2LiveAssist = useCallback((tier2LiveAssist: boolean) => {
    setState((prev) => ({ ...prev, tier2LiveAssist }));
  }, []);

  const acceptDisclaimer = useCallback(() => {
    setState((prev) => ({ ...prev, acceptedDisclaimer: true }));
  }, []);

  const value = useMemo<AppStoreValue>(
    () => ({
      ...state,
      hydrated,
      activeTab,
      focusedEntryId,
      entriesById,
      approvedEntries,
      tagLabelsById,
      setActiveTab,
      openEntryInEncyclopedia,
      clearFocusedEntry,
      toggleGear,
      applyPreset,
      applyDemoScenario,
      addFoundMaterial,
      toggleMaterialState,
      removeFoundMaterial,
      clearFoundMaterials,
      setRegionCode,
      setSeason,
      setBlurredGrid,
      setThemeMode,
      setTier2ServerUrl,
      setTier2AutoVerifyOnFreeze,
      setTier2LiveAssist,
      acceptDisclaimer,
    }),
    [
      state,
      hydrated,
      activeTab,
      focusedEntryId,
      entriesById,
      approvedEntries,
      tagLabelsById,
      openEntryInEncyclopedia,
      clearFocusedEntry,
      toggleGear,
      applyPreset,
      applyDemoScenario,
      addFoundMaterial,
      toggleMaterialState,
      removeFoundMaterial,
      clearFoundMaterials,
      setRegionCode,
      setSeason,
      setBlurredGrid,
      setThemeMode,
      setTier2ServerUrl,
      setTier2AutoVerifyOnFreeze,
      setTier2LiveAssist,
      acceptDisclaimer,
    ],
  );

  return <AppStoreContext.Provider value={value}>{children}</AppStoreContext.Provider>;
}

export function useAppStore(): AppStoreValue {
  const ctx = useContext(AppStoreContext);
  if (!ctx) {
    throw new Error('useAppStore must be used inside AppStoreProvider');
  }
  return ctx;
}

export const STATIC_CATALOG_REFS = {
  gearItems: GEAR_ITEMS_SEED,
  materialTags: MATERIAL_TAGS_SEED,
  partStateTags: CURATED_ENTRY_PART_STATE_TAGS,
  regionAvailability: CURATED_REGION_AVAILABILITY,
};
