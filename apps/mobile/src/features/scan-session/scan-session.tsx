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
import { Tier2Error, verifyWithTier2Server } from '../scanner/hybrid-vision-service';
import { clampCropToBounds } from './image-helpers';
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

      const updateItem = (patch: Partial<CapturedItem>) =>
        setCapture((prev) =>
          prev?.id === target.id
            ? { ...prev, items: prev.items.map((it) => (it.id === item.id ? { ...it, ...patch } : it)) }
            : prev,
        );

      setVerifying({ captureId: target.id, itemId: item.id });
      let tempSrcUri: string | undefined;
      let tempCropUri: string | undefined;
      try {
        // Write the preview to a temp file so the exact square region can be cropped.
        tempSrcUri = `${FileSystem.cacheDirectory ?? ''}t2_src_${Date.now()}.jpg`;
        await FileSystem.writeAsStringAsync(tempSrcUri, target.previewBase64, {
          encoding: FileSystem.EncodingType.Base64,
        });
        const scale =
          item.cropFrameWidth && item.cropFrameWidth > 0
            ? target.previewWidth / item.cropFrameWidth
            : 1;
        const cropRect =
          item.cropSide > 0
            ? clampCropToBounds(
                item.cropX * scale,
                item.cropY * scale,
                item.cropSide * scale,
                target.previewWidth,
                target.previewHeight,
              )
            : { originX: 0, originY: 0, width: target.previewWidth, height: target.previewHeight };

        const cropped = await ImageManipulator.manipulateAsync(
          tempSrcUri,
          [{ crop: cropRect }, { resize: { width: 512 } }],
          { compress: 0.82, format: ImageManipulator.SaveFormat.JPEG, base64: true },
        );
        tempCropUri = cropped.uri;
        if (!cropped.base64) throw new Error('Không cắt được vùng vật thể.');

        const serverResponse = await verifyWithTier2Server({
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
                    serverResponse,
                    entriesById,
                  );
                  const tier2NoteVi = merged.preservedLocalHazard
                    ? 'Máy chủ trả kết quả khác — hệ thống giữ nguyên cảnh báo nguy hiểm trên máy.'
                    : merged.speciesDisagreement
                      ? 'Máy chủ ra loài khác với nhận diện trên máy — đã khoá mở khoá ẩm thực.'
                      : 'Đã đối chiếu xong với máy chủ.';
                  return {
                    ...it,
                    response: merged.response,
                    source: merged.preservedLocalHazard ? it.source : 'tier2',
                    tier2NoteVi,
                  };
                }),
              }
            : prev,
        );
      } catch (err) {
        updateItem({
          tier2NoteVi: `${err instanceof Tier2Error ? err.messageVi : 'Không gọi được máy chủ.'} Vẫn giữ kết quả trên máy.`,
        });
      } finally {
        if (tempSrcUri) FileSystem.deleteAsync(tempSrcUri, { idempotent: true }).catch(() => {});
        if (tempCropUri) FileSystem.deleteAsync(tempCropUri, { idempotent: true }).catch(() => {});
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
      setCapture(null);
      setVerifying(null);
    }
  }, [capture, resultIsOpen]);

  const selectItem = useCallback((index: number) => {
    setCapture((prev) =>
      prev && index >= 0 && index < prev.items.length ? { ...prev, selectedIndex: index } : prev,
    );
  }, []);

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
