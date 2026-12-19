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
    descriptionVi:
      'Dao lưỡi thép cố định (full-tang) hoặc dao gấp có khoá an toàn, sống dao dày, cán chống trượt (gỗ, cao su hoặc G10), thường đi kèm bao da/kydex. Vai trò thực địa: chẻ củi mồi nhỏ, vót que feather stick, gọt cọc lán, tách xơ sợi vỏ cây và sơ chế gia vị/thực phẩm an toàn (vệ sinh sạch trước khi tiếp xúc đồ ăn).',
    isDefaultPreset: true,
  },
  {
    id: 'bat_lua',
    nameVi: 'Bật lửa',
    category: 'fire',
    descriptionVi:
      'Bật lửa gas bỏ túi thân nhựa trong/màu hoặc kim loại, đầu chụp chắn gió có bánh xe đánh lửa hoặc nút bấm áp điện. Vai trò thực địa: tạo ngọn lửa nhanh để nhóm bùi nhùi khô, đốt nến/đuốc nhựa thông hoặc châm bếp khi thời tiết thuận lợi; cần bọc kín chống ẩm và luôn có phương án dự phòng.',
    isDefaultPreset: true,
  },
  {
    id: 'da_lua',
    nameVi: 'Đá lửa (ferro rod)',
    category: 'fire',
    descriptionVi:
      'Thanh hợp kim ferrocerium hình trụ màu đen xám có tay cầm gỗ/nhựa, thường buộc kèm miếng thép gạt cạnh sắc (striker) bằng dây dù. Vai trò thực địa: tạo chùm tia lửa nhiệt rất cao kể cả khi ẩm ướt hay trên độ cao gió lớn để bắt cháy bùi nhùi xơ khô hoặc nhựa thông.',
    isDefaultPreset: false,
  },
  {
    id: 'ca_inox',
    nameVi: 'Ca inox đun nước',
    category: 'container',
    descriptionVi:
      'Ca thép không gỉ đơn lớp (không cách nhiệt chân không) màu bạc mờ/bóng, có quai cầm gấp gọn hoặc nắp đậy chịu nhiệt trực tiếp trên bếp lửa. Vai trò thực địa: đun sôi tiệt trùng nước sau lọc thô, hãm trà thảo mộc, nấu canh chua hoặc hấp thực phẩm an toàn.',
    isDefaultPreset: true,
  },
  {
    id: 'day_du',
    nameVi: 'Dây dù (paracord)',
    category: 'cordage',
    descriptionVi:
      'Cuộn hoặc đoạn dây dệt vỏ nylon bện chặt màu trơn/ngụy trang (thường loại 550 có 7 lõi sợi nhỏ bên trong), bền nhẹ và ít mục khi ướt. Vai trò thực địa: căng tấm bạt chữ A, buộc kiềng ba chân treo ca inox, chằng khung lán, neo ba lô và rút lõi làm dây câu/buộc mịn.',
    isDefaultPreset: true,
  },
  {
    id: 'binh_nuoc',
    nameVi: 'Bình nước',
    category: 'water',
    descriptionVi:
      'Bình đựng nước dã ngoại (nhựa cứng BPA-free, nhôm hoặc inox) hình trụ miệng rộng hoặc hẹp có nắp vặn kín gioăng cao su và móc treo. Vai trò thực địa: trữ và mang nước đã đun sôi/xử lý sạch, hứng nước mưa hoặc chứa nước chờ lọc.',
    isDefaultPreset: true,
  },
  {
    id: 'vai_loc_tho',
    nameVi: 'Vải lọc thô',
    category: 'water',
    descriptionVi:
      'Miếng khăn cotton sạch, vải xô (cheesecloth) hoặc vải muslin dệt thưa màu trắng ngà/mộc, mềm và thấm nhanh. Vai trò thực địa: lọc sơ cấp bùn đất, lá mục và cặn lơ lửng trước khi cho qua tầng cát–sỏi–than tre; TUYỆT ĐỐI không thay thế bước đun sôi khử khuẩn.',
    isDefaultPreset: false,
  },
  {
    id: 'tam_bat_nho',
    nameVi: 'Tấm bạt nhỏ (tarp)',
    category: 'shelter',
    descriptionVi:
      'Tấm bạt chống thấm hình chữ nhật nhẹ (silnylon, polyester phủ PU hoặc bạt PE), viền có khoen kim loại hoặc vòng dây neo góc. Vai trò thực địa: căng mái chữ A hoặc mái nghiêng che mưa gió, chắn sương đêm, hứng nước mưa sạch hoặc làm lớp lót cách ẩm mặt đất.',
    isDefaultPreset: false,
  },
  {
    id: 'cua_gap',
    nameVi: 'Cưa gấp',
    category: 'cutting',
    descriptionVi:
      'Cưa tay nhỏ gọn có lưỡi thép răng sắc gấp gọn được vào cán nhựa/cao su cầm tay có chốt khoá an toàn. Vai trò thực địa: cắt cành gỗ khô rụng làm củi, cưa đốt ống tre nứa làm vật chứa/bộ lọc nước hoặc khung lán nhanh gọn, ít tốn sức và an toàn hơn chặt bằng dao.',
    isDefaultPreset: false,
  },
  {
    id: 'den_pin',
    nameVi: 'Đèn pin',
    category: 'lighting',
    descriptionVi:
      'Đèn pin cầm tay thân hợp kim nhôm hoặc đèn đeo đầu có dây thun co giãn, choá LED chống nước và nhiều mức sáng (kèm chế độ nhấp nháy SOS). Vai trò thực địa: quan sát đường đi, nhận diện vật liệu/dựng trại trong bóng tối, kiểm tra côn trùng/động vật nguy hiểm và phát tín hiệu cầu cứu 112 ban đêm.',
    isDefaultPreset: true,
  },
];
