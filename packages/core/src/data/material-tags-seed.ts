/**
 * Seed data for the 16 canonical Material Tags (`material_tags` + `material_tag_i18n`).
 *
 * IDs follow strict ASCII `snake_case` matching `CANONICAL_MATERIAL_TAGS` in `packages/core/src/index.ts`.
 * Vietnamese display labels and descriptions live separately in `MATERIAL_TAG_I18N_SEED`.
 */

import type { MaterialTag, MaterialTagI18n } from '../index.js';

const SEED_TIMESTAMP = '2026-12-19T12:00:00Z';

export const MATERIAL_TAGS_SEED: MaterialTag[] = [
  {
    id: 'xo_kho_de_chay',
    category: 'fire',
    isEdibleTag: false,
    createdAt: SEED_TIMESTAMP,
  },
  {
    id: 'nhua_bat_lua',
    category: 'fire',
    isEdibleTag: false,
    createdAt: SEED_TIMESTAMP,
  },
  {
    id: 'go_kho_nhom_lua',
    category: 'fire',
    isEdibleTag: false,
    createdAt: SEED_TIMESTAMP,
  },
  {
    id: 'ong_tre_nua',
    category: 'structure',
    isEdibleTag: false,
    createdAt: SEED_TIMESTAMP,
  },
  {
    id: 'xo_soi_ben_dai',
    category: 'cordage',
    isEdibleTag: false,
    createdAt: SEED_TIMESTAMP,
  },
  {
    id: 'day_leo_deo',
    category: 'cordage',
    isEdibleTag: false,
    createdAt: SEED_TIMESTAMP,
  },
  {
    id: 'nhua_chong_tham',
    category: 'structure',
    isEdibleTag: false,
    createdAt: SEED_TIMESTAMP,
  },
  {
    id: 'la_ban_to_che_mua',
    category: 'structure',
    isEdibleTag: false,
    createdAt: SEED_TIMESTAMP,
  },
  {
    id: 'than_hoat_tinh_loc',
    category: 'water',
    isEdibleTag: false,
    createdAt: SEED_TIMESTAMP,
  },
  {
    id: 'cat_soi_loc_tho',
    category: 'water',
    isEdibleTag: false,
    createdAt: SEED_TIMESTAMP,
  },
  {
    id: 'tinh_dau_xua_con_trung',
    category: 'insect',
    isEdibleTag: false,
    createdAt: SEED_TIMESTAMP,
  },
  {
    id: 'khoi_thao_moc_xua_muoi',
    category: 'insect',
    isEdibleTag: false,
    createdAt: SEED_TIMESTAMP,
  },
  {
    id: 'gia_vi_thom_an_toan',
    category: 'food_spice',
    isEdibleTag: true,
    createdAt: SEED_TIMESTAMP,
  },
  {
    id: 'la_goi_nuong_an_toan',
    category: 'food_spice',
    isEdibleTag: true,
    createdAt: SEED_TIMESTAMP,
  },
  {
    id: 'vi_chua_tu_nhien_an_toan',
    category: 'food_spice',
    isEdibleTag: true,
    createdAt: SEED_TIMESTAMP,
  },
  {
    id: 'da_cung_danh_lua',
    category: 'mineral',
    isEdibleTag: false,
    createdAt: SEED_TIMESTAMP,
  },
];

export const MATERIAL_TAG_I18N_SEED: MaterialTagI18n[] = [
  {
    tagId: 'xo_kho_de_chay',
    locale: 'vi',
    label: 'Xơ khô dễ cháy',
    description: 'Vật liệu bùi nhùi khô dạng sợi mịn, dễ bắt tia lửa từ đá lửa hoặc bật lửa.',
  },
  {
    tagId: 'nhua_bat_lua',
    locale: 'vi',
    label: 'Nhựa bắt lửa',
    description: 'Nhựa cây hoặc gỗ giàu nhựa thông giúp duy trì ngọn lửa ngay cả trong điều kiện ẩm.',
  },
  {
    tagId: 'go_kho_nhom_lua',
    locale: 'vi',
    label: 'Gỗ khô nhóm lửa',
    description: 'Cành hoặc thân gỗ khô kiệt, không mục nát, dùng làm củi mồi và củi chính.',
  },
  {
    tagId: 'ong_tre_nua',
    locale: 'vi',
    label: 'Ống tre / nứa',
    description: 'Thân rỗng có đốt kín dùng làm khung lán, máng dẫn nước, vật chứa hoặc dụng cụ trại.',
  },
  {
    tagId: 'xo_soi_ben_dai',
    locale: 'vi',
    label: 'Xơ sợi bền dai',
    description: 'Sợi vỏ cây, xơ dừa hoặc bẹ lá phơi khô có thể xoắn thành dây buộc thực địa.',
  },
  {
    tagId: 'day_leo_deo',
    locale: 'vi',
    label: 'Dây leo dẻo',
    description: 'Thân dây mây hoặc dây leo già có độ dẻo cao dùng chằng buộc khung trại tạm.',
  },
  {
    tagId: 'nhua_chong_tham',
    locale: 'vi',
    label: 'Nhựa chống thấm',
    description: 'Nhựa cây tự nhiên hỗ trợ trám khe hở hoặc phủ chống ẩm cho dụng cụ gỗ/tre.',
  },
  {
    tagId: 'la_ban_to_che_mua',
    locale: 'vi',
    label: 'Lá bản to che mưa',
    description: 'Tán lá rộng, gân bền dùng lợp mái lán, lót nền cách ẩm hoặc che chắn nắng mưa.',
  },
  {
    tagId: 'than_hoat_tinh_loc',
    locale: 'vi',
    label: 'Than hoạt tính lọc',
    description: 'Than gỗ sạch đập vụn dùng làm tầng lọc sơ bộ hấp phụ mùi và tạp chất hữu cơ (không thay thế đun sôi).',
  },
  {
    tagId: 'cat_soi_loc_tho',
    locale: 'vi',
    label: 'Cát sỏi lọc thô',
    description: 'Cát sạch và sỏi suối phân tầng để lọc cặn lơ lửng trước khi xử lý khử khuẩn bằng nhiệt.',
  },
  {
    tagId: 'tinh_dau_xua_con_trung',
    locale: 'vi',
    label: 'Tinh dầu xua côn trùng',
    description: 'Lá, vỏ hoặc quả giàu tinh dầu thơm mạnh hỗ trợ xua muỗi ngoài trời; không tự chưng cất để uống.',
  },
  {
    tagId: 'khoi_thao_moc_xua_muoi',
    locale: 'vi',
    label: 'Khói thảo mộc xua muỗi',
    description: 'Vật liệu thực vật không độc khi hong khói nhẹ quanh khu trại thoáng khí nhằm hạn chế côn trùng.',
  },
  {
    tagId: 'gia_vi_thom_an_toan',
    locale: 'vi',
    label: 'Gia vị thơm an toàn',
    description: 'Thuộc danh mục whitelist nghiêm ngặt; bắt buộc kiểm tra đối chiếu 3 bước vật lý và độ tin cậy >= 0.85 trước khi sử dụng.',
  },
  {
    tagId: 'la_goi_nuong_an_toan',
    locale: 'vi',
    label: 'Lá gói nướng an toàn',
    description: 'Lá bản rộng không độc, có mùi thơm hoặc dai nhiệt dùng gói thực phẩm nướng trại; phải xác nhận đúng loài và rửa sạch.',
  },
  {
    tagId: 'vi_chua_tu_nhien_an_toan',
    locale: 'vi',
    label: 'Vị chua tự nhiên an toàn',
    description: 'Bộ phận thực vật thuộc whitelist tạo vị chua dịu khi nấu chín; tuyệt đối không dùng nếu chưa xác minh chắc chắn loài.',
  },
  {
    tagId: 'da_cung_danh_lua',
    locale: 'vi',
    label: 'Đá cứng đánh lửa',
    description: 'Khoáng vật cứng có cạnh sắc (độ cứng cao hơn thép) dùng tạo tia lửa với đá lửa hoặc thép đánh lửa.',
  },
];
