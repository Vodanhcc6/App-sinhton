/**
 * Outdoor Field Design System (SPEC-07):
 * - OLED Dark Mode (battery saving + night readability)
 * - Daylight High-Contrast Mode (sunlight readable)
 * Target contrast >= 7:1 on primary text & safety banners; touch targets >= 48dp.
 */

import type {
  MaterialState,
  PartType,
  ReviewLevel,
  RiskLevel,
  SafetyLabel,
} from '@app-sinhton/core';
import type { HazardKind } from '../safety/ui-gates';

export type ThemeMode = 'dark' | 'daylight';

export interface OutdoorPalette {
  mode: ThemeMode;
  bg: string;
  surface: string;
  surfaceAlt: string;
  /** Quiet separator for cards. */
  border: string;
  /** High-contrast outline for controls (inputs, unselected chips, secondary buttons). */
  borderStrong: string;
  text: string;
  textMuted: string;
  accent: string;
  accentText: string;
  emergencyBg: string;
  emergencyText: string;
  // Semantic safety colours (SPEC-07 section 3.2). Use them for safety meaning only.
  safeBg: string;
  safeBorder: string;
  safeText: string;
  craftBg: string;
  craftBorder: string;
  craftText: string;
  cautionBg: string;
  cautionBorder: string;
  cautionText: string;
  dangerBg: string;
  dangerBorder: string;
  dangerText: string;
  fungiBg: string;
  fungiBorder: string;
  fungiText: string;
  protectedBg: string;
  protectedBorder: string;
  protectedText: string;
}

export const DARK_PALETTE: OutdoorPalette = {
  mode: 'dark',
  bg: '#000000',
  surface: '#0F1317',
  surfaceAlt: '#1B2128',
  border: '#334155',
  borderStrong: '#94A3B8',
  text: '#F8FAFC',
  textMuted: '#CBD5E1',
  accent: '#86EFAC',
  accentText: '#052E16',
  emergencyBg: '#FCA5A5',
  emergencyText: '#450A0A',
  safeBg: '#052E16',
  safeBorder: '#6EE7B7',
  safeText: '#A7F3D0',
  craftBg: '#0F1E3D',
  craftBorder: '#93C5FD',
  craftText: '#BFDBFE',
  cautionBg: '#2E1A04',
  cautionBorder: '#FCD34D',
  cautionText: '#FDE68A',
  dangerBg: '#3B0A0A',
  dangerBorder: '#FCA5A5',
  dangerText: '#FECACA',
  fungiBg: '#240B47',
  fungiBorder: '#C4B5FD',
  fungiText: '#DDD6FE',
  protectedBg: '#042F2E',
  protectedBorder: '#5EEAD4',
  protectedText: '#99F6E4',
};

export const DAYLIGHT_PALETTE: OutdoorPalette = {
  mode: 'daylight',
  bg: '#FFFFFF',
  surface: '#F1F5F9',
  surfaceAlt: '#E2E8F0',
  border: '#CBD5E1',
  borderStrong: '#475569',
  text: '#0F172A',
  textMuted: '#334155',
  accent: '#14532D',
  accentText: '#FFFFFF',
  emergencyBg: '#991B1B',
  emergencyText: '#FFFFFF',
  safeBg: '#ECFDF5',
  safeBorder: '#065F46',
  safeText: '#064E3B',
  craftBg: '#EFF6FF',
  craftBorder: '#1E40AF',
  craftText: '#1E3A8A',
  cautionBg: '#FEF3C7',
  cautionBorder: '#78350F',
  cautionText: '#451A03',
  dangerBg: '#FEF2F2',
  dangerBorder: '#991B1B',
  dangerText: '#7F1D1D',
  fungiBg: '#F5F3FF',
  fungiBorder: '#5B21B6',
  fungiText: '#4C1D95',
  protectedBg: '#F0FDFA',
  protectedBorder: '#115E59',
  protectedText: '#0F3D3E',
};

// The error boundary also runs when the store or theme provider fails.
export const ERROR_BOUNDARY = {
  bg: DARK_PALETTE.bg,
  title: DARK_PALETTE.dangerText,
  text: DARK_PALETTE.text,
  button: DARK_PALETTE.accent,
  buttonText: DARK_PALETTE.accentText,
} as const;

// Fixed contrast over camera frames and captured photos, independent of the app's surface theme.
export const SCAN_OVERLAY = {
  black: DARK_PALETTE.bg,
  white: DAYLIGHT_PALETTE.bg,
  accent: DARK_PALETTE.accent,
  hazard: DAYLIGHT_PALETTE.dangerBorder,
  control: '#FFFFFF',
  onControl: '#000000',
  pressed: '#333333',
  hazardCard: {
    toxic: { bg: '#991B1B', text: DAYLIGHT_PALETTE.bg },
    fungi: { bg: '#4C1D95', text: DAYLIGHT_PALETTE.bg },
    protected: { bg: '#0F3D3E', text: DAYLIGHT_PALETTE.bg },
  },
  tape: { dark: '#000000', light: '#FACC15' },
  sweepTrack: 'rgba(255,255,255,0.22)',
  ringBase: 'rgba(255,255,255,0.28)',
  marker: {
    loading: { ring: DAYLIGHT_PALETTE.bg, bg: DARK_PALETTE.bg, text: DAYLIGHT_PALETTE.bg },
    unknown: { ring: DARK_PALETTE.borderStrong, bg: DARK_PALETTE.surfaceAlt, text: DARK_PALETTE.text },
    safe_whitelist: { ring: DARK_PALETTE.safeBorder, bg: DARK_PALETTE.safeBg, text: DARK_PALETTE.safeText },
    craft_only: { ring: DARK_PALETTE.craftBorder, bg: DARK_PALETTE.craftBg, text: DARK_PALETTE.craftText },
    caution_lookalike: { ring: DARK_PALETTE.cautionBorder, bg: DARK_PALETTE.cautionBg, text: DARK_PALETTE.cautionText },
    toxic: { ring: DARK_PALETTE.dangerBorder, bg: DARK_PALETTE.dangerBg, text: DARK_PALETTE.dangerText },
    prohibited_fungi: { ring: DARK_PALETTE.fungiBorder, bg: DARK_PALETTE.fungiBg, text: DARK_PALETTE.fungiText },
    protected: { ring: DARK_PALETTE.protectedBorder, bg: DARK_PALETTE.protectedBg, text: DARK_PALETTE.protectedText },
  },
} as const;

export const SCAN_SIZE = {
  ring: 56, core: 44, card: 224, flipAt: 170, tape: 10,
  sweep: 96, shutter: 80, shutterCore: 62, pin: 32, previewMaxHeight: 280,
} as const;

export function getPalette(mode: ThemeMode): OutdoorPalette {
  return mode === 'daylight' ? DAYLIGHT_PALETTE : DARK_PALETTE;
}

export const TOUCH_TARGET_MIN = 48;
/** Critical field actions: capture, 112, checklist rows, confirm add. */
export const TOUCH_TARGET_CRITICAL = 56;

export const SPACE = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24 } as const;
export const RADIUS = { sm: 10, md: 14, pill: 999 } as const;
export const STROKE = { separator: 1, outline: 1.5, strong: 2, prominent: 2.5 } as const;
export const ICON_SIZE = { small: 18, normal: 24, box: 28 } as const;
export const TAB_SIZE = { height: 68, pillWidth: 56, pillHeight: 32, count: 22 } as const;

/** SPEC-07 section 3.3. `caption` must never carry a toxicity warning. */
export const TYPE = {
  warning: { fontSize: 23, lineHeight: 29, fontWeight: '800' },
  screen: { fontSize: 25, lineHeight: 32, fontWeight: '700' },
  section: { fontSize: 19, lineHeight: 26, fontWeight: '700' },
  field: { fontSize: 18, lineHeight: 27, fontWeight: '400' },
  body: { fontSize: 16, lineHeight: 24, fontWeight: '400' },
  bodyStrong: { fontSize: 16, lineHeight: 23, fontWeight: '700' },
  action: { fontSize: 16, lineHeight: 21, fontWeight: '700' },
  caption: { fontSize: 14, lineHeight: 20, fontWeight: '500' },
  badge: { fontSize: 14, lineHeight: 19, fontWeight: '700' },
  chip: { fontSize: 15, lineHeight: 20, fontWeight: '600' },
  segment: { fontSize: 15, lineHeight: 20, fontWeight: '700' },
  tab: { fontSize: 13, lineHeight: 18 },
  overlay: { fontSize: 13, lineHeight: 18, fontWeight: '700' },
  count: { fontSize: 11, fontWeight: '800' },
} as const;

/** Standard badge text and geometric symbol per safety state (SPEC-07 section 3.2). */
export const SAFETY_BADGE_VI: Record<SafetyLabel | 'protected', { symbol: string; label: string }> = {
  safe_whitelist: { symbol: '✓', label: 'WHITELIST — CẦN XÁC MINH' },
  craft_only: { symbol: '⚒', label: 'CHỈ CHẾ TẠO — KHÔNG ĂN' },
  caution_lookalike: { symbol: '▲', label: 'CẨN TRỌNG — DỄ NHẦM LOÀI ĐỘC' },
  toxic: { symbol: '✖', label: 'CÓ ĐỘC — TRÁNH TIẾP XÚC' },
  prohibited_fungi: { symbol: '⊘', label: 'NẤM HOANG DÃ — CHẶN TUYỆT ĐỐI' },
  protected: { symbol: '◆', label: 'BẢO TỒN — KHÔNG THU HÁI' },
};

export const SAFETY_SHORT_VI: Record<SafetyLabel | 'protected', string> = {
  safe_whitelist: 'CẦN XÁC MINH',
  craft_only: 'KHÔNG ĂN',
  caution_lookalike: 'DỄ NHẦM',
  toxic: 'CÓ ĐỘC',
  prohibited_fungi: 'CẤM NẤM',
  protected: 'CẤM HÁI',
};

export const SHORT_HAZARD_VI: Record<HazardKind, string> = {
  toxic: 'CÓ ĐỘC',
  fungi: 'CHẶN NẤM',
  protected: 'KHÔNG THU HÁI',
};

export const RISK_LABELS_VI: Record<RiskLevel, string> = {
  low: 'thấp',
  medium: 'trung bình',
  high: 'cao',
};

export const REVIEW_LEVEL_LABELS_VI: Record<ReviewLevel, string> = {
  unreviewed: 'Chưa kiểm duyệt',
  peer_reviewed: 'Nhóm đối chiếu chéo nội bộ',
  expert_verified: 'Chuyên gia đã thẩm định',
};

export const BIOME_LABELS_VI: Record<string, string> = {
  doi_co_tranh: 'Đồi cỏ tranh',
  rung_kho_ban_rung_la: 'Rừng khô bán rụng lá',
  rung_ngap_man: 'Rừng ngập mặn',
  rung_thong_cao_nguyen: 'Rừng thông cao nguyên',
  rung_thu_sinh: 'Rừng thứ sinh',
  rung_thuong_xanh_nui_da: 'Rừng thường xanh núi đá',
  rung_tram_ngap_nuoc: 'Rừng tràm ngập nước',
  rung_tre_nua: 'Rừng tre nứa',
  ven_duong_bui_ram: 'Ven đường, bụi rậm',
  ven_suoi_am: 'Ven suối ẩm',
};

export const PART_LABELS_VI: Record<string, string> = {
  leaf: 'Lá',
  stem: 'Thân/Cành',
  bark: 'Vỏ cây',
  wood_culm: 'Gỗ/Ống',
  resin_sap: 'Nhựa cây',
  fiber_husk: 'Xơ/Vỏ quả',
  rhizome_root: 'Củ/Rễ',
  fruit_seed: 'Quả/Hạt',
  flower: 'Hoa',
  whole_material: 'Toàn mẫu',
};

export const STATE_LABELS_VI: Record<string, string> = {
  fresh: 'Tươi',
  dry: 'Khô',
  aged: 'Già/Lão hoá',
  raw: 'Thô tự nhiên',
  any: 'Bất kỳ',
};

export const VIETNAM_REGIONS: Array<{ code: string; nameVi: string; hintVi: string }> = [
  { code: 'tay_bac', nameVi: 'Tây Bắc', hintVi: 'Núi cao, rừng tre nứa, mắc khén, thảo quả' },
  { code: 'dong_bac', nameVi: 'Đông Bắc', hintVi: 'Núi đá vôi, đồi cỏ tranh, hồi & quế' },
  { code: 'bac_trung_bo_truong_son', nameVi: 'Bắc Trung Bộ / Trường Sơn', hintVi: 'Rừng thứ sinh ẩm, sông suối, song mây' },
  { code: 'tay_nguyen', nameVi: 'Tây Nguyên', hintVi: 'Cao nguyên bazan, rừng thông ba lá, suối đá' },
  { code: 'dong_nam_bo', nameVi: 'Đông Nam Bộ', hintVi: 'Rừng hỗn giao, đất sét, điều/dừa/cỏ tranh' },
  { code: 'ngap_man_tram_nam_bo', nameVi: 'Nam Bộ ngập nước', hintVi: 'Rừng tràm gió, dừa nước, sen, ven kênh rạch' },
];

export const TRIP_PRESETS: Array<{ id: string; labelVi: string; gearIds: string[] }> = [
  {
    id: 'day_hike',
    labelVi: 'Dã ngoại trong ngày',
    gearIds: ['dao_gam', 'bat_lua', 'binh_nuoc', 'day_du', 'den_pin'],
  },
  {
    id: 'overnight_camp',
    labelVi: 'Cắm trại qua đêm',
    gearIds: ['dao_gam', 'bat_lua', 'da_lua', 'ca_inox', 'day_du', 'binh_nuoc', 'vai_loc_tho', 'tam_bat_nho', 'den_pin'],
  },
  {
    id: 'deep_trek',
    labelVi: 'Trekking rừng sâu',
    gearIds: ['dao_gam', 'bat_lua', 'da_lua', 'ca_inox', 'day_du', 'binh_nuoc', 'vai_loc_tho', 'tam_bat_nho', 'cua_gap', 'den_pin'],
  },
  {
    id: 'minimal',
    labelVi: 'Tối giản',
    gearIds: ['dao_gam', 'da_lua', 'ca_inox'],
  },
];

export interface DemoScenarioMaterial {
  entryId: string;
  part: PartType;
  state: MaterialState;
  confirmedChecklist: boolean;
  notesVi?: string;
}

export interface DemoScenario {
  id: 'camp_fire_water' | 'field_kitchen_whitelist' | 'empty_reset';
  labelVi: string;
  summaryVi: string;
  presetId: string | null;
  gearIds: string[];
  materials: DemoScenarioMaterial[];
}

export const DEMO_SCENARIOS: DemoScenario[] = [
  {
    id: 'camp_fire_water',
    labelVi: 'Trại rừng: Nhóm lửa & Lọc nước',
    summaryVi: 'Đồ cắm trại qua đêm + tre, bùi nhùi, nhựa thông, than, cát sỏi, củi khô.',
    presetId: 'overnight_camp',
    gearIds: [
      'dao_gam',
      'bat_lua',
      'da_lua',
      'ca_inox',
      'day_du',
      'binh_nuoc',
      'vai_loc_tho',
      'tam_bat_nho',
      'den_pin',
    ],
    materials: [
      { entryId: 'ong_tre_kho', part: 'wood_culm', state: 'any', confirmedChecklist: false },
      { entryId: 'xo_kho_bui_nhui', part: 'fiber_husk', state: 'dry', confirmedChecklist: false },
      { entryId: 'nhua_thong_kho', part: 'resin_sap', state: 'dry', confirmedChecklist: false },
      { entryId: 'than_cui_rung', part: 'whole_material', state: 'dry', confirmedChecklist: false },
      { entryId: 'cat_soi_suoi', part: 'whole_material', state: 'raw', confirmedChecklist: false },
      { entryId: 'cui_kho_nho', part: 'wood_culm', state: 'dry', confirmedChecklist: false },
    ],
  },
  {
    id: 'field_kitchen_whitelist',
    labelVi: 'Bếp thực địa: Gia vị & Trái cây Whitelist',
    summaryVi: 'Dụng cụ nấu nướng + sả, lá lốt, gừng, me, chanh ta (đã xác nhận checklist).',
    presetId: null,
    gearIds: ['dao_gam', 'bat_lua', 'ca_inox', 'binh_nuoc', 'day_du', 'den_pin'],
    materials: [
      { entryId: 'cymbopogon_citratus', part: 'stem', state: 'fresh', confirmedChecklist: true },
      { entryId: 'cymbopogon_citratus', part: 'leaf', state: 'fresh', confirmedChecklist: true },
      { entryId: 'cymbopogon_citratus', part: 'leaf', state: 'dry', confirmedChecklist: true },
      { entryId: 'piper_sarmentosum', part: 'leaf', state: 'fresh', confirmedChecklist: true },
      { entryId: 'zingiber_officinale', part: 'rhizome_root', state: 'fresh', confirmedChecklist: true },
      { entryId: 'tamarindus_indica', part: 'fruit_seed', state: 'raw', confirmedChecklist: true },
      { entryId: 'citrus_aurantiifolia', part: 'fruit_seed', state: 'fresh', confirmedChecklist: true },
    ],
  },
  {
    id: 'empty_reset',
    labelVi: 'Túi trống (Tự quét Live từ đầu)',
    summaryVi: 'Đặt lại dụng cụ dã ngoại trong ngày và xoá sạch nguyên liệu.',
    presetId: 'day_hike',
    gearIds: ['dao_gam', 'bat_lua', 'binh_nuoc', 'day_du', 'den_pin'],
    materials: [],
  },
];

/** Strip Vietnamese diacritics for accent-insensitive search. */
export function normalizeViSearch(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .trim();
}
