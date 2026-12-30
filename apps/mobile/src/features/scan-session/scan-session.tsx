import * as FileSystem from 'expo-file-system/legacy';
import * as ImageManipulator from 'expo-image-manipulator';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Alert } from 'react-native';
import { mergeTier1AndTier2Responses } from '@app-sinhton/core';
import { useNavigation } from '../../navigation/navigation';
import { useAppStore } from '../../state/app-store';
import { Tier2Error, verifyWithTier2ServerDetailed } from '../scanner/hybrid-vision-service';
import {
  buildTier2ErrorReport,
  buildTier2VerificationReport,
  computeVerificationCropRect,
} from './tier2-report';
import type { CapturedItem, ScanCapture } from './types';

interface ActiveCapture extends ScanCapture {
  /** Distinguishes captures, so a late server answer never lands on a newer one. */
  id: number;
  selectedIndex: number;
}

export interface ScanSessionValue {
  capture: ActiveCapture | null;
  selectedItem: CapturedItem | undefined;
  /** Id of the item being checked by the server, if any. */
  verifyingItemId: string | null;
  /** True while a capture is being taken or shown; the live loop must not touch the camera. */
  frozenRef: React.RefObject<boolean>;
  openCapture: (capture: ScanCapture, autoVerify?: boolean) => void;
  selectItem: (index: number) => void;
  verifySelectedItem: () => void;
}

const ScanSessionContext = createContext<ScanSessionValue | null>(null);

/**
 * Holds the frozen capture shared by the scanner, result and add screens. Memory only: photos are
 * never persisted. The capture ends as soon as its result screen leaves the scan stack.
 */
export function ScanSessionProvider({ children }: { children: React.ReactNode }) {
  const { tier2ServerUrl, tier2AutoVerifyOnFreeze, entriesById } = useAppStore();
  const { state: navigation, openInTab } = useNavigation();
  const [capture, setCapture] = useState<ActiveCapture | null>(null);
  const [verifying, setVerifying] = useState<{ captureId: number; itemId: string } | null>(null);
  const frozenRef = useRef(false);
  const nextIdRef = useRef(1);
  const captureRef = useRef<ActiveCapture | null>(null);
  const verifyingKeysRef = useRef<Set<string>>(new Set());
  captureRef.current = capture;

  const verifyItem = useCallback(
    async (target: ActiveCapture, index: number, explainMissing: boolean) => {
      if (!tier2ServerUrl) {
        if (explainMissing) {
          Alert.alert(
            'Chưa cấu hình máy chủ',
            'Vào Từ điển → Cài đặt → Máy chủ đối chiếu để nhập địa chỉ IP.',
          );
        }
        return;
      }
      const item = target.items[index];
      if (!item || !target.previewBase64 || target.previewWidth <= 0 || target.previewHeight <= 0) {
        if (explainMissing) {
          Alert.alert('Thiếu ảnh gốc', 'Hãy chụp lại hoặc chọn ảnh từ thư viện để đối chiếu.');
        }
        return;
      }

      const verifyKey = `${target.id}:${item.id}`;
      if (verifyingKeysRef.current.has(verifyKey)) return;
      verifyingKeysRef.current.add(verifyKey);

      const updateItem = (patch: Partial<CapturedItem>) =>
        setCapture((prev) =>
          prev?.id === target.id
            ? { ...prev, items: prev.items.map((it) => (it.id === item.id ? { ...it, ...patch } : it)) }
            : prev,
        );

      setVerifying({ captureId: target.id, itemId: item.id });
      const tStart = Date.now();
      let tempSrcUri: string | undefined;
      let tempCropUri: string | undefined;
      try {
        // Write the preview to a temp file so the exact square region can be cropped.
        const safeItemId = item.id.replace(/[^a-zA-Z0-9_-]/g, '_');
        tempSrcUri = `${FileSystem.cacheDirectory ?? ''}t2_src_${target.id}_${safeItemId}_${Date.now()}.jpg`;
        await FileSystem.writeAsStringAsync(tempSrcUri, target.previewBase64, {
          encoding: FileSystem.EncodingType.Base64,
        });
        const cropRect = computeVerificationCropRect(
          item,
          target.previewWidth,
          target.previewHeight,
        );

        const cropped = await ImageManipulator.manipulateAsync(
          tempSrcUri,
          [{ crop: cropRect }, { resize: { width: 512 } }],
          { compress: 0.82, format: ImageManipulator.SaveFormat.JPEG, base64: true },
        );
        tempCropUri = cropped.uri;
        if (!cropped.base64) throw new Error('Không cắt được vùng vật thể.');

        const detailed = await verifyWithTier2ServerDetailed({
          serverUrl: tier2ServerUrl,
          imageBase64: cropped.base64,
          organHint: target.organHint,
        });
        setCapture((prev) =>
          prev?.id === target.id
            ? {
                ...prev,
                items: prev.items.map((it) => {
                  if (it.id !== item.id) return it;
                  const merged = mergeTier1AndTier2Responses(
                    it.response,
                    detailed.response,
                    entriesById,
                  );
                  const tier2Report = buildTier2VerificationReport({
                    localResponse: it.response,
                    serverResponse: detailed.response,
                    merged,
                    entriesById,
                    latencyMs: detailed.latencyMs,
                    serverInferenceMs: detailed.serverInferenceMs,
                    isOodNonPlant: detailed.isOodNonPlant,
                  });
                  return {
                    ...it,
                    response: merged.response,
                    source: merged.preservedLocalHazard ? it.source : 'tier2',
                    tier2Report,
                    tier2NoteVi: tier2Report.summaryVi,
                  };
                }),
              }
            : prev,
        );
      } catch (err) {
        const errorReport = buildTier2ErrorReport({
          errorMessageVi: err instanceof Tier2Error ? err.messageVi : 'Không gọi được máy chủ.',
          latencyMs: Date.now() - tStart,
        });
        updateItem({
          tier2Report: errorReport,
          tier2NoteVi: errorReport.summaryVi,
        });
      } finally {
        if (tempSrcUri) FileSystem.deleteAsync(tempSrcUri, { idempotent: true }).catch(() => {});
        if (tempCropUri) FileSystem.deleteAsync(tempCropUri, { idempotent: true }).catch(() => {});
        verifyingKeysRef.current.delete(verifyKey);
        setVerifying((prev) =>
          prev?.captureId === target.id && prev.itemId === item.id ? null : prev,
        );
      }
    },
    [tier2ServerUrl, entriesById],
  );

  const openCapture = useCallback(
    (next: ScanCapture, autoVerify = true) => {
      const active: ActiveCapture = { ...next, id: nextIdRef.current++, selectedIndex: 0 };
      frozenRef.current = true;
      captureRef.current = active;
      verifyingKeysRef.current.clear();
      setCapture(active);
      openInTab('scan', { name: 'scanResult' });
      if (autoVerify && tier2AutoVerifyOnFreeze) void verifyItem(active, 0, false);
    },
    [openInTab, tier2AutoVerifyOnFreeze, verifyItem],
  );

  // Every way out (back button, hardware back, "Quét tiếp", tab switch) removes the result screen
  // from the stack; closing here means none of them can leave the scanner frozen.
  const resultIsOpen = navigation.stacks.scan.some((s) => s.route.name === 'scanResult');
  useEffect(() => {
    if (capture && !resultIsOpen) {
      frozenRef.current = false;
      captureRef.current = null;
      verifyingKeysRef.current.clear();
      setCapture(null);
      setVerifying(null);
    }
  }, [capture, resultIsOpen]);

  const selectItem = useCallback(
    (index: number) => {
      const current = captureRef.current;
      if (!current || index < 0 || index >= current.items.length) return;
      const nextCapture: ActiveCapture = { ...current, selectedIndex: index };
      captureRef.current = nextCapture;
      setCapture((prev) =>
        prev && prev.id === current.id && index >= 0 && index < prev.items.length
          ? { ...prev, selectedIndex: index }
          : prev,
      );
      const item = nextCapture.items[index];
      const verifyKey = item ? `${nextCapture.id}:${item.id}` : '';
      if (
        item &&
        tier2AutoVerifyOnFreeze &&
        tier2ServerUrl &&
        item.tier2Report == null &&
        !verifyingKeysRef.current.has(verifyKey)
      ) {
        void verifyItem(nextCapture, index, false);
      }
    },
    [tier2AutoVerifyOnFreeze, tier2ServerUrl, verifyItem],
  );

  const value = useMemo<ScanSessionValue>(
    () => ({
      capture,
      selectedItem: capture?.items[capture.selectedIndex],
      verifyingItemId: verifying && verifying.captureId === capture?.id ? verifying.itemId : null,
      frozenRef,
      openCapture,
      selectItem,
      verifySelectedItem: () => {
        if (capture) void verifyItem(capture, capture.selectedIndex, true);
      },
    }),
    [capture, verifying, openCapture, selectItem, verifyItem],
  );

  return <ScanSessionContext.Provider value={value}>{children}</ScanSessionContext.Provider>;
}

export function useScanSession(): ScanSessionValue {
  const ctx = useContext(ScanSessionContext);
  if (!ctx) throw new Error('useScanSession must be used inside ScanSessionProvider');
  return ctx;
}
