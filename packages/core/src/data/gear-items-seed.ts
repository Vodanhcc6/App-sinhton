/**
 * Seed data for the 10 canonical Gear Items (`gear_items`).
 *
 * IDs follow strict ASCII `snake_case` matching `CANONICAL_GEAR_IDS` in `packages/core/src/index.ts`.
 */

import type { GearItem } from '../index.js';

export const GEAR_ITEMS_SEED: GearItem[] = [
  {
    id: 'dao_gam',
    nameVi: 'Dao găm dã ngoại',
    category: 'cutting',
    descriptionVi: 'Dao lưỡi cố định hoặc dao gấp khoá an toàn để chẻ củi mồi, gọt cọc lán và cắt sợi.',
    isDefaultPreset: true,
  },
  {
    id: 'bat_lua',
    nameVi: 'Bật lửa',
    category: 'fire',
    descriptionVi: 'Bật lửa gas bỏ túi dự phòng để nhóm lửa nhanh trong điều kiện thuận lợi.',
    isDefaultPreset: true,
  },
  {
    id: 'da_lua',
    nameVi: 'Đá lửa (ferro rod)',
    category: 'fire',
    descriptionVi: 'Thanh ferrocerium chống nước tạo tia lửa nhiệt cao ngay cả khi trời ẩm mưa.',
    isDefaultPreset: false,
  },
  {
    id: 'ca_inox',
    nameVi: 'Ca inox đun nước',
    category: 'container',
    descriptionVi: 'Ca thép không gỉ đơn lớp dùng đun sôi khử khuẩn nước và nấu chín thực phẩm an toàn.',
    isDefaultPreset: true,
  },
  {
    id: 'day_du',
    nameVi: 'Dây dù (paracord)',
    category: 'cordage',
    descriptionVi: 'Dây dù đa lõi chịu lực tốt dùng dựng lán, buộc ba lô và neo vật dụng trại.',
    isDefaultPreset: true,
  },
  {
    id: 'binh_nuoc',
    nameVi: 'Bình nước',
    category: 'water',
    descriptionVi: 'Bình chứa nước cá nhân kín nắp để mang theo và dự trữ nước sạch.',
    isDefaultPreset: true,
  },
  {
    id: 'vai_loc_tho',
    nameVi: 'Vải lọc thô',
    category: 'water',
    descriptionVi: 'Khăn cotton sạch hoặc vải dệt mịn dùng lọc bùn cát thô trước khi đun sôi nước.',
    isDefaultPreset: false,
  },
  {
    id: 'tam_bat_nho',
    nameVi: 'Tấm bạt nhỏ (tarp)',
    category: 'shelter',
    descriptionVi: 'Tấm bạt nhẹ chống thấm nước dùng dựng mái che mưa gió tạm thời hoặc lót nền.',
    isDefaultPreset: false,
  },
  {
    id: 'cua_gap',
    nameVi: 'Cưa gấp',
    category: 'cutting',
    descriptionVi: 'Cưa tay lưỡi gấp nhỏ gọn để cắt cành gỗ khô và ống tre nứa an toàn, tiết kiệm sức.',
    isDefaultPreset: false,
  },
  {
    id: 'den_pin',
    nameVi: 'Đèn pin',
    category: 'lighting',
    descriptionVi: 'Đèn pin đeo đầu hoặc cầm tay chống nước phục vụ quan sát, dựng trại và phát tín hiệu ban đêm.',
    isDefaultPreset: true,
  },
];
