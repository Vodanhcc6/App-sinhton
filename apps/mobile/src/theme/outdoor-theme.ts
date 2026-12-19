/**
 * Outdoor Field Design System (SPEC-07):
 * - OLED Dark Mode (battery saving + night readability)
 * - Daylight High-Contrast Mode (sunlight readable)
 * Target contrast >= 7:1 on primary text & safety banners; touch targets >= 48dp.
 */

export type ThemeMode = 'dark' | 'daylight';

export interface OutdoorPalette {
  mode: ThemeMode;
  bg: string;
  surface: string;
  surfaceAlt: string;
  border: string;
  text: string;
  textMuted: string;
  accent: string;
  accentText: string;
  // Semantic safety badges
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
  protectedBg: string;
  protectedBorder: string;
  protectedText: string;
}

export const DARK_PALETTE: OutdoorPalette = {
  mode: 'dark',
  bg: '#050A07',
  surface: '#0F1A14',
  surfaceAlt: '#16261E',
  border: '#2B4636',
  text: '#F3F7F4',
  textMuted: '#B2C5B8',
  accent: '#34D399',
  accentText: '#03110A',
  safeBg: '#063222',
  safeBorder: '#34D399',
  safeText: '#A7F3D0',
  craftBg: '#0C2B3B',
  craftBorder: '#38BDF8',
  craftText: '#BAE6FD',
  cautionBg: '#3B2805',
  cautionBorder: '#FBBF24',
  cautionText: '#FDE68A',
  dangerBg: '#450A0A',
  dangerBorder: '#F87171',
  dangerText: '#FECACA',
  protectedBg: '#3B1128',
  protectedBorder: '#F472B6',
  protectedText: '#FBCFE8',
};

export const DAYLIGHT_PALETTE: OutdoorPalette = {
  mode: 'daylight',
  bg: '#FFFFFF',
  surface: '#F1F5F2',
  surfaceAlt: '#E2EBE4',
  border: '#243B2E',
  text: '#07120C',
  textMuted: '#243B2E',
  accent: '#065F46',
  accentText: '#FFFFFF',
  safeBg: '#DCFCE7',
  safeBorder: '#065F46',
  safeText: '#052E16',
  craftBg: '#E0F2FE',
  craftBorder: '#075985',
  craftText: '#082F49',
  cautionBg: '#FEF3C7',
  cautionBorder: '#92400E',
  cautionText: '#451A03',
  dangerBg: '#FEE2E2',
  dangerBorder: '#991B1B',
  dangerText: '#450A0A',
  protectedBg: '#FCE7F3',
  protectedBorder: '#9D174D',
  protectedText: '#500724',
};

export function getPalette(mode: ThemeMode): OutdoorPalette {
  return mode === 'daylight' ? DAYLIGHT_PALETTE : DARK_PALETTE;
}

export const TOUCH_TARGET_MIN = 48;

export const SAFETY_LABEL_VI: Record<string, string> = {
  safe_whitelist: 'Gia vị Whitelist',
  craft_only: 'Chỉ chế tạo',
  caution_lookalike: 'Thận trọng dễ nhầm',
  toxic: 'CỰC ĐỘC',
  prohibited_fungi: 'NẤM CẤM',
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

/** Strip Vietnamese diacritics for accent-insensitive search. */
export function normalizeViSearch(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .trim();
}
