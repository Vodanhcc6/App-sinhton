import type { CatalogEntry } from '@app-sinhton/core';

/** Mandatory verification texts (Rule 4). Do not reword without a safety review. */

export const WHITELIST_MANUAL_CHECKLIST_VI: readonly string[] = [
  'Đã đối chiếu hình thái thực tế & mùi tinh dầu đặc trưng của mẫu',
  'Đã kiểm tra loại trừ toàn bộ loài độc dễ nhầm ở mục cảnh báo',
  'Xác nhận không thu hái ở vùng ô nhiễm hoá chất hoặc khu bảo tồn',
];

export const SCAN_FOOD_CHECKLIST_VI: readonly string[] = [
  'Đã đối chiếu hình dáng lá/thân/quả/mùi khớp mô tả thực vật.',
  'Đã kiểm tra không trùng đặc điểm loài độc dễ nhầm ở trên.',
  'Cam kết rửa sạch / xử lý phù hợp và không dùng nấm hoang dã.',
];

export const ACADEMIC_DATA_DISCLAIMER_VI =
  "Đồ án học thuật: dữ liệu do nhóm đối chiếu chéo nội bộ, chưa có chuyên gia độc lập thẩm định. Không bao giờ kết luận 'an toàn' chỉ từ 1 lần quét.";

function cleanSnippet(value: string | undefined): string | null {
  const trimmed = value?.trim().replace(/\.+$/, '');
  return trimmed && trimmed.length > 0 ? trimmed : null;
}

/** Builds a 3-step checklist anchored on the entry's real traits and lookalike warnings. */
export function buildWhitelistChecklistVi(
  entry: CatalogEntry,
  mode: 'scan' | 'manual',
): string[] {
  const t = entry.identificationTraits;
  const traits = [t.odorVi, t.leafShapeVi, t.stemBarkVi, t.sapResinVi, t.textureVi]
    .map(cleanSnippet)
    .filter((item): item is string => item !== null)
    .slice(0, 2);

  const step1 =
    traits.length > 0
      ? `Đã đối chiếu mẫu thật khớp đặc điểm ${entry.commonNameVi}: ${traits.join('; ')}.`
      : mode === 'scan'
        ? SCAN_FOOD_CHECKLIST_VI[0]!
        : WHITELIST_MANUAL_CHECKLIST_VI[0]!;

  const step2 =
    entry.lookalikeWarnings.length > 0
      ? `Đã kiểm tra loại trừ loài dễ nhầm — ${entry.lookalikeWarnings
          .map((w) => {
            const diff = cleanSnippet(w.keyDifferencesVi) ?? 'đối chiếu kỹ đặc điểm phân biệt';
            return `${w.nameVi} (${diff})`;
          })
          .join('; ')}.`
      : `Đã kiểm tra kỹ mẫu ${entry.commonNameVi} không lẫn cây lạ hoặc bộ phận hư hỏng.`;

  const step3 =
    mode === 'scan'
      ? 'Cam kết không thu hái ở khu bảo tồn/vùng ô nhiễm, sơ chế sạch và tuyệt đối không dùng nấm hoang dã.'
      : 'Xác nhận không thu hái ở vùng ô nhiễm hoá chất hoặc khu bảo tồn, sơ chế sạch và tuyệt đối không dùng nấm hoang dã.';

  return [step1, step2, step3];
}

