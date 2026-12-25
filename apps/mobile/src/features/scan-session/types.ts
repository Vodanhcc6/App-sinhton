import type { ScanOrganHint, ScanResponse } from '@app-sinhton/core';

export type ScanDomain = 'biological' | 'whole_material' | 'gear_tool';

export const DOMAIN_MODES: Array<{ key: ScanDomain; label: string; hint?: ScanOrganHint }> = [
  { key: 'biological', label: 'Thực vật', hint: undefined },
  { key: 'whole_material', label: 'Nguyên liệu', hint: 'whole_material' },
  { key: 'gear_tool', label: 'Đồ dùng', hint: 'gear_tool' },
];

export interface CapturedItem {
  id: string;
  centroidNormX: number;
  centroidNormY: number;
  cropX: number;
  cropY: number;
  cropSide: number;
  /** Width of the frame the crop was measured on, when it differs from the preview. */
  cropFrameWidth?: number;
  response: ScanResponse;
  source: 'tier1' | 'tier2';
  tier2NoteVi: string | null;
}

export interface ScanCapture {
  previewBase64: string | null;
  previewWidth: number;
  previewHeight: number;
  organHint?: ScanOrganHint;
  items: CapturedItem[];
}
