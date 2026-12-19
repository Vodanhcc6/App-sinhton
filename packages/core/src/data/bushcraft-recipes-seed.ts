/**
 * Seed data for 36 curated `approved` `bushcraft_utility` recipes (`BUSHCRAFT_RECIPES_SEED`).
 *
 * Complements 10 `food_spice` recipes from `culinary-recipes-seed.ts` for a total of 46 recipes
 * (36 / 46 = 78.3% bushcraft_utility, 10 / 46 = 21.7% food_spice — inside the 75–85% / 15–25% target).
 *
 * Strictly complies with the 7 Immutable Safety Rules:
 * - Rule 1: `status: 'approved'`, `isQuarantined: false`, zero runtime LLM generation.
 * - Rule 3: zero wild mushrooms, zero toxic species.
 * - Rule 4: warnings, lookalike/sap cautions, academic context & emergency hotline 112.
 * - Rule 5: zero protected/Red Book species; prioritizes fallen dead wood & common bamboo.
 * - Rule 6: all `riskLevel === 'high'` recipes carry `safetyChecklistVi.length >= 3`,
 *   `safetyWarningsVi.length >= 2`, and `isSafetyCritical: true` on critical gear/tags.
 * - Rule 7: `reviewLevel: 'peer_reviewed'`, `reviewedBy`, `reviewedAt`, >= 2 authoritative sources, `licenseTag`.
 *
 * No recipe requires mutually exclusive ignition gear (`bat_lua` and `da_lua`) simultaneously.
 */

import type { Recipe, SourceCitation } from '../index.js';

const REVIEW_TEAM = 'app-sinhton-curation-team';
const REVIEW_TIMESTAMP = '2026-12-19T14:40:00Z';
const ACCESSED_DATE = '2026-12-19';

const SRC_FM2176: SourceCitation = {
  title: 'FM 3-05.70 (FM 21-76) U.S. Army Survival Manual',
  author: 'U.S. Department of the Army',
  url: 'https://commons.wikimedia.org/wiki/File:FM_3-05.70_(FM_21-76)_Survival_-_May_2002.pdf',
  licenseTag: 'CC0',
  accessedAt: ACCESSED_DATE,
};

const SRC_ATP35021: SourceCitation = {
  title: 'ATP 3-50.21 Survival',
  author: 'U.S. Department of the Army',
  url: 'https://offlinesurvivalhub.com/library/atp-3-50-21-survival',
  licenseTag: 'CC0',
  accessedAt: ACCESSED_DATE,
};

const SRC_BUSHCRAFT101: SourceCitation = {
  title: 'Bushcraft 101: A Field Guide to the Art of Wilderness Survival',
  author: 'Dave Canterbury (Adams Media, 2014, ISBN 978-1440579776)',
  licenseTag: 'academic-only',
  accessedAt: ACCESSED_DATE,
};

const SRC_SAS_HANDBOOK: SourceCitation = {
  title: 'SAS Survival Handbook (3rd ed.)',
  author: 'John "Lofty" Wiseman (HarperCollins, 2014, ISBN 978-0062378071)',
  licenseTag: 'academic-only',
  accessedAt: ACCESSED_DATE,
};

const SRC_SCOUT_KNOTS: SourceCitation = {
  title: '325 Nút Dây — Giáo trình kỹ năng Hướng đạo Việt Nam',
  author: 'Phạm Văn Nhân',
  url: 'https://hdvn.info/wp-content/uploads/2023/05/325-Nut-Day-Pham-Van-Nhan.pdf',
  licenseTag: 'academic-only',
  accessedAt: ACCESSED_DATE,
};

const SRC_LNT: SourceCitation = {
  title: 'The 7 Principles of Leave No Trace',
  author: 'Leave No Trace Center for Outdoor Ethics',
  url: 'https://lnt.org/why/7-principles/',
  licenseTag: 'academic-only',
  accessedAt: ACCESSED_DATE,
};

const SRC_CDC_WATER: SourceCitation = {
  title: 'How to Make Water Safe in an Emergency',
  author: 'Centers for Disease Control and Prevention (CDC)',
  url: 'https://www.cdc.gov/water-emergency/about/index.html',
  licenseTag: 'CC0',
  accessedAt: ACCESSED_DATE,
};

const SRC_NPS_WATER: SourceCitation = {
  title: 'Two Ways to Purify Water',
  author: 'U.S. National Park Service (NPS)',
  url: 'https://www.nps.gov/articles/2wayspurifywater.htm',
  licenseTag: 'CC0',
  accessedAt: ACCESSED_DATE,
};

const BASE_META = {
  category: 'bushcraft_utility' as const,
  status: 'approved' as const,
  reviewLevel: 'peer_reviewed' as const,
  reviewedBy: REVIEW_TEAM,
  reviewedAt: REVIEW_TIMESTAMP,
  licenseTag: 'self-authored' as const,
  isQuarantined: false,
  createdAt: REVIEW_TIMESTAMP,
  updatedAt: REVIEW_TIMESTAMP,
};

export const BUSHCRAFT_RECIPES_SEED: Recipe[] = [
  // ===========================================================================
  // Group 1 — Firecraft (7 recipes)
  // ===========================================================================
  {
    ...BASE_META,
    id: 'bui_nhui_to_chim_chong_am',
    titleVi: 'Bùi nhùi tổ chim chống ẩm',
    riskLevel: 'medium',
    difficulty: 1,
    estimatedMinutes: 10,
    summaryVi:
      'Tạo ổ bùi nhùi dạng tổ chim bằng xơ khô dễ cháy trộn lõi nhựa cây bắt lửa (nhựa thông, dầu rái) giúp tia lửa từ đá lửa hoặc bật lửa bùng nhanh và giữ cháy lâu hơn trong môi trường rừng ẩm.',
    stepsVi: [
      {
        stepNumber: 1,
        titleVi: 'Tơi mịn xơ khô và dọn nền đốt',
        instructionVi:
          'Quét sạch lá khô thành vòng đất khoáng rộng ít nhất 1 m. Vò tơi xơ dừa, vỏ tràm khô hoặc bông cỏ lau thành lớp sợi mềm mịn đường kính khoảng 10–12 cm.',
      },
      {
        stepNumber: 2,
        titleVi: 'Tạo lòng tổ và trộn nhựa bắt lửa',
        instructionVi:
          'Ấn lõm nhẹ giữa ổ xơ thành hình tổ chim. Cạo vụn hoặc xé nhỏ mẩu nhựa thông/dầu rái khô cỡ hạt đậu phộng đặt gọn vào tâm lõm, phủ thêm một nhúm xơ thật mịn lên trên.',
        safetyNoteVi: 'Không dùng nhựa trắng đục từ loài lạ (dễ là trúc đào, mướp xác hoặc thầu dầu).',
      },
      {
        stepNumber: 3,
        titleVi: 'Đánh tia lửa và thổi nhẹ giữ ngọn',
        instructionVi:
          'Gạt mạnh đá lửa (ferro rod) ở góc 45° hướng tia lửa thẳng vào tâm ổ. Khi khói trắng chuyển thành than hồng, nâng nhẹ ổ quay lưng về phía gió và thổi hơi đều tay cho đến khi bùng lửa.',
        timerSeconds: 60,
        safetyNoteVi: 'Đặt ổ xuống ngay khi lửa bùng để tránh bỏng tay; chuẩn bị sẵn củi mồi kế bên.',
      },
    ],
    safetyChecklistVi: [
      'Đã quét sạch lá khô tạo vành đất khoáng rộng tối thiểu 1 m quanh điểm đốt.',
      'Đã xác nhận nhựa dùng là nhựa thông/dầu rái khô, không phải nhựa trắng lạ gây độc.',
    ],
    safetyWarningsVi: [
      'Khói nhựa cháy rất nóng và có thể nhỏ giọt gây bỏng da; không cầm tổ cháy lâu trên tay.',
      'Không thử nhóm lửa trong lán bạt kín. Nếu xảy ra cháy lan hoặc bỏng nặng, gọi 112.',
    ],
    requiredGear: [
      {
        recipeId: 'bui_nhui_to_chim_chong_am',
        gearId: 'da_lua',
        isSafetyCritical: false,
        noteVi: 'Có thể thay bằng bật lửa gas khi thời tiết khô ráo.',
      },
    ],
    requiredTags: [
      {
        recipeId: 'bui_nhui_to_chim_chong_am',
        tagId: 'xo_kho_de_chay',
        quantityHintVi: '1 nắm lớn cỡ hai bàn tay',
        isSafetyCritical: false,
        substituteHintVi: 'Vỏ tràm khô, xơ dừa, bông cỏ lau khô.',
      },
      {
        recipeId: 'bui_nhui_to_chim_chong_am',
        tagId: 'nhua_bat_lua',
        quantityHintVi: '2–3 mẩu nhỏ cỡ hạt đậu',
        isSafetyCritical: false,
        substituteHintVi: 'Nhựa thông ba lá hoặc nhựa dầu rái khô.',
      },
    ],
    sources: [SRC_BUSHCRAFT101, SRC_FM2176],
  },
  {
    ...BASE_META,
    id: 'que_cui_tuoc_long_vu',
    titleVi: 'Que củi tước lông vũ (feather stick)',
    riskLevel: 'medium',
    difficulty: 2,
    estimatedMinutes: 15,
    summaryVi:
      'Kỹ thuật bào mỏng thớ gỗ khô thành các dải xoăn bám dính quanh thân que giống lông vũ, giúp tăng diện tích tiếp xúc oxy để nhóm lửa hiệu quả khi không tìm được xơ cỏ khô.',
    stepsVi: [
      {
        stepNumber: 1,
        titleVi: 'Chọn cành gỗ khô không mục',
        instructionVi:
          'Chọn đoạn gỗ khô đường kính 2–3 cm dài khoảng 25–30 cm (ưu tiên cành chết treo trên cây). Tước bỏ toàn bộ lớp vỏ ẩm bên ngoài để lộ lõi gỗ khô.',
      },
      {
        stepNumber: 2,
        titleVi: 'Tỳ chắc que và bào dải mỏng',
        instructionVi:
          'Tỳ đầu dưới que gỗ cố định lên gốc gỗ hoặc tảng đá chắc chắn (tránh tỳ vào đùi). Nghiêng lưỡi dao găm một góc nông và đẩy dọc từ giữa xuống sát đáy, tạo dải gỗ mỏng xoăn cuộn không đứt rời.',
        safetyNoteVi: 'Giữ bàn tay và chân luôn nằm phía sau/ngoài quỹ đạo lưỡi dao.',
      },
      {
        stepNumber: 3,
        titleVi: 'Xoay đều tạo chùm 3–5 que và châm lửa',
        instructionVi:
          'Xoay que để bào đều các cạnh, làm tối thiểu 3–5 que rồi xếp chéo hình chóp nhỏ trên nền đất khoáng và châm lửa từ phần dải mỏng phía dưới cùng.',
        timerSeconds: 90,
      },
    ],
    safetyChecklistVi: [
      'Cố định đầu que trên bệ cứng, tuyệt đối không bào hướng lưỡi dao về phía đùi.',
      'Đã loại bỏ vỏ ướt và kiểm tra gỗ không thuộc loài có nhựa độc (trúc đào, lá ngón).',
    ],
    safetyWarningsVi: [
      'Nguy cơ đứt tay cao khi dùng dao gấp không khoá lưỡi hoặc bào vội khi trời lạnh tê tay.',
      'Nếu bị vết cắt sâu chảy máu không cầm được, ép băng chặt và gọi ngay 112.',
    ],
    requiredGear: [
      {
        recipeId: 'que_cui_tuoc_long_vu',
        gearId: 'dao_gam',
        isSafetyCritical: false,
        noteVi: 'Ưu tiên dao lưỡi cố định hoặc dao gấp có chốt khoá chắc.',
      },
      {
        recipeId: 'que_cui_tuoc_long_vu',
        gearId: 'bat_lua',
        isSafetyCritical: false,
        noteVi: 'Có thể dùng đá lửa (ferro rod) nếu tước dải gỗ thật mỏng.',
      },
    ],
    requiredTags: [
      {
        recipeId: 'que_cui_tuoc_long_vu',
        tagId: 'go_kho_nhom_lua',
        quantityHintVi: '3–5 đoạn cành khô thẳng, ít mắt',
        isSafetyCritical: false,
        substituteHintVi: 'Gỗ thông, bạch đàn, tre già chẻ mỏng.',
      },
    ],
    sources: [SRC_BUSHCRAFT101, SRC_SAS_HANDBOOK],
  },
  {
    ...BASE_META,
    id: 'danh_lua_da_cung_thach_anh',
    titleVi: 'Đánh lửa bằng đá cứng/thạch anh và bùi nhùi',
    riskLevel: 'medium',
    difficulty: 3,
    estimatedMinutes: 20,
    summaryVi:
      'Sử dụng cạnh sắc của đá cứng (đá lửa, thạch anh, mã não có độ cứng cao hơn thép) để gạt tạo tia lửa cơ học lên bùi nhùi xơ khô khi cần tiết kiệm nhiên liệu bật lửa.',
    stepsVi: [
      {
        stepNumber: 1,
        titleVi: 'Chọn và kiểm tra đá cạnh sắc',
        instructionVi:
          'Chọn viên đá lửa/thạch anh đặc chắc, gõ nhẹ kiểm tra cạnh sắc không vỡ vụn thành bột. Kiểm tra bề mặt không dính nước hoặc rêu ẩm.',
        safetyNoteVi: 'Tuyệt đối không nung nóng đá suối ẩm trong lửa vì có nguy cơ nổ văng mảnh.',
      },
      {
        stepNumber: 2,
        titleVi: 'Kê sát bùi nhùi xơ mịn khô',
        instructionVi:
          'Đặt ổ xơ khô tơi mịn ngay dưới mép đá sao cho tia lửa rơi thẳng vào tâm. Giữ chặt viên đá bằng tay không thuận, đặt ngón tay xa lưỡi cạnh sắc.',
      },
      {
        stepNumber: 3,
        titleVi: 'Đánh góc sắc và nuôi than hồng',
        instructionVi:
          'Gạt nhanh sống thép của thanh đá lửa/bộ đánh lửa thép carbon dọc cạnh sắc đá cứng theo góc 30–45°. Ngay khi xuất hiện điểm đỏ, khum gió nhẹ và thổi đều tới khi cháy bùng.',
        timerSeconds: 120,
        safetyNoteVi: 'Không dùng lưỡi sắc của dao găm để gạt đá vì dễ làm mẻ lưỡi và trượt gây chấn thương.',
      },
    ],
    safetyChecklistVi: [
      'Dùng sống thép/mặt lưng an toàn hoặc búa đánh lửa thay vì lưỡi cắt sắc của dao.',
      'Đứng nghiêng mắt tránh mảnh đá li ti văng khi va chạm.',
    ],
    safetyWarningsVi: [
      'Mảnh đá cứng khi gõ có thể văng sắc vào mắt; luôn che mắt hoặc quay góc mặt khi gạt mạnh.',
      'Tia lửa nhỏ dễ bị gió thổi lệch sang lá khô xung quanh; chỉ thực hiện trên nền đất khoáng sạch.',
    ],
    requiredGear: [
      {
        recipeId: 'danh_lua_da_cung_thach_anh',
        gearId: 'da_lua',
        isSafetyCritical: false,
        noteVi: 'Tận dụng sống thép/gạt ferro đi kèm (không dùng bật lửa chung công thức này).',
      },
    ],
    requiredTags: [
      {
        recipeId: 'danh_lua_da_cung_thach_anh',
        tagId: 'da_cung_danh_lua',
        quantityHintVi: '1 viên vừa lòng bàn tay có cạnh sắc',
        isSafetyCritical: false,
      },
      {
        recipeId: 'danh_lua_da_cung_thach_anh',
        tagId: 'xo_kho_de_chay',
        quantityHintVi: '1 ổ xơ khô thật mịn',
        isSafetyCritical: false,
      },
    ],
    sources: [SRC_FM2176, SRC_SAS_HANDBOOK],
  },
  {
    ...BASE_META,
    id: 'bo_duoc_nhua_thong_di_dem',
    titleVi: 'Bó đuốc nhựa thông/dầu rái đi đêm khẩn cấp',
    riskLevel: 'high',
    difficulty: 2,
    estimatedMinutes: 20,
    summaryVi:
      'Chế tạo bó đuốc dự phòng ngắn hạn từ cán gỗ cứng bọc nhựa thông hoặc dầu rái giúp chiếu sáng tạm thời, phát tín hiệu khẩn cấp khi đèn pin sắp cạn pin giữa rừng.',
    stepsVi: [
      {
        stepNumber: 1,
        titleVi: 'Chọn cán gỗ cứng chắc và chẻ đầu bó',
        instructionVi:
          'Chọn thanh gỗ khô cứng hoặc cành chắc dài 60–80 cm, đường kính 3–4 cm để giữ khoảng cách an toàn cho tay. Chẻ chữ thập nhẹ khoảng 12 cm ở đầu trên làm hốc giữ nhựa.',
      },
      {
        stepNumber: 2,
        titleVi: 'Nhồi nhựa bắt lửa và quấn cố định bằng vỏ ẩm',
        instructionVi:
          'Nhét các mẩu nhựa thông hoặc dầu rái khô đã xác định đúng loài vào khe chẻ. Chêm thêm dăm gỗ nhỏ xung quanh và quấn chặt bằng sợi dây/vỏ cây ẩm ở phần cổ dưới để chặn nhựa chảy xuống tay.',
        safetyNoteVi: 'Đảm bảo có đèn pin dự phòng sáng trước khi châm đuốc để luôn làm chủ tầm nhìn.',
      },
      {
        stepNumber: 3,
        titleVi: 'Châm lửa kiểm thử và quy trình dập tắt',
        instructionVi:
          'Châm lửa từ dưới rìa nhựa trên bãi đất trống xa tán cây. Giữ đuốc hơi chếch hướng lên và ra xa mặt/áo mưa nylon. Sau khi sử dụng xong, vùi đầu đuốc xuống đất khoáng và tưới nước kiểm tra nguội hẳn.',
        timerSeconds: 180,
        safetyNoteVi: 'Không vẩy đuốc mạnh qua lại làm nhựa nóng bắn tung toé.',
      },
    ],
    safetyChecklistVi: [
      'Đã xác nhận nhựa thu thập thuộc loài cây dầu/thông an toàn chế tạo, không phải nhựa trắng độc.',
      'Đã chuẩn bị sẵn đèn pin dự phòng còn pin và bình nước/đất cát dập tắt ngay khi cần.',
      'Đã kiểm tra trang phục không rũ vải sợi tổng hợp dễ bắt cháy trước khi di chuyển với đuốc.',
    ],
    safetyWarningsVi: [
      'Rủi ro cao: Nhựa thông/dầu rái cháy nhỏ giọt nhiệt độ cao, dễ gây bỏng sâu và cháy rừng lan nhanh khi gặp gió.',
      'Không bao giờ mang đuốc đang cháy dưới mái lán bạt, gần rừng cỏ tranh khô hoặc trong hang kín. Gọi ngay 112 nếu xảy ra cháy rừng hoặc bỏng nặng.',
    ],
    requiredGear: [
      {
        recipeId: 'bo_duoc_nhua_thong_di_dem',
        gearId: 'bat_lua',
        isSafetyCritical: true,
        noteVi: 'Bắt buộc để châm kiểm soát; có thể thay thế bằng đá lửa nếu đã chuẩn bị bùi nhùi phụ.',
      },
      {
        recipeId: 'bo_duoc_nhua_thong_di_dem',
        gearId: 'den_pin',
        isSafetyCritical: true,
        noteVi: 'Nguồn sáng chính an toàn dự phòng khi đuốc tắt đột ngột hoặc vào khu vực cấm lửa.',
      },
    ],
    requiredTags: [
      {
        recipeId: 'bo_duoc_nhua_thong_di_dem',
        tagId: 'nhua_bat_lua',
        quantityHintVi: 'Khoảng 1 nắm tay mẩu nhựa khô',
        isSafetyCritical: true,
        substituteHintVi: 'Nhựa thông ba lá hoặc dầu rái đã xác nhận đúng loài.',
      },
      {
        recipeId: 'bo_duoc_nhua_thong_di_dem',
        tagId: 'go_kho_nhom_lua',
        quantityHintVi: '1 cán dài 60–80 cm + vài dăm chêm',
        isSafetyCritical: false,
      },
    ],
    sources: [SRC_FM2176, SRC_SAS_HANDBOOK],
  },
  {
    ...BASE_META,
    id: 'bo_cui_moi_hinh_chop_teepee',
    titleVi: 'Bếp lửa mồi hình chóp (teepee fire lay)',
    riskLevel: 'medium',
    difficulty: 1,
    estimatedMinutes: 15,
    summaryVi:
      'Cấu trúc xếp củi kinh điển hình nón tạo luồng đối lưu không khí hút oxy từ đáy lên đỉnh, giúp bốc lửa nhanh và tập trung nhiệt cao để đun sôi nước nhanh chóng.',
    stepsVi: [
      {
        stepNumber: 1,
        titleVi: 'Tạo nền cách ẩm và phân loại củi',
        instructionVi:
          'Dọn sạch vành đất khoáng rộng 1.5 m. Nếu nền đất ướt, xếp 3–4 thanh gỗ tươi song song làm sàn cách ẩm. Phân tách sẵn củi tăm, củi trung và củi chính.',
      },
      {
        stepNumber: 2,
        titleVi: 'Dựng chóp quanh ổ bùi nhùi',
        instructionVi:
          'Đặt ổ bùi nhùi khô ở tâm. Dựng củi tăm nhỏ tựa nghiêng chụm đầu vào nhau như lều chóp quanh ổ, chừa một "cửa gió" quay về hướng gió thổi tới.',
      },
      {
        stepNumber: 3,
        titleVi: 'Châm lửa và nâng dần kích cỡ củi',
        instructionVi:
          'Châm lửa từ phía cửa gió vào đáy ổ bùi nhùi. Khi ngọn lửa vượt qua đỉnh chóp, lần lượt bổ sung củi trung rồi củi chính xung quanh bên ngoài cho đến khi tạo nền than hồng đều.',
        timerSeconds: 180,
      },
    ],
    safetyChecklistVi: [
      'Không dựng bếp dưới tán lá thấp hoặc cành khô mục có thể bắt nhiệt.',
      'Đã xếp sẵn vòng đá khô/gờ đất (không dùng đá suối ướt dễ nổ) và có sẵn nước dập tắt.',
    ],
    safetyWarningsVi: [
      'Lửa hình chóp cháy nhanh và bùng cao; luôn giữ đồ dùng nhựa, bạt và quần áo cách bếp tối thiểu 1.5 m.',
      'Theo dõi sát gió tạt tránh tàn lửa bay sang cỏ tranh khô; gọi 112 nếu mất kiểm soát đám cháy.',
    ],
    requiredGear: [
      {
        recipeId: 'bo_cui_moi_hinh_chop_teepee',
        gearId: 'bat_lua',
        isSafetyCritical: false,
        noteVi: 'Có thể thay bằng đá lửa (ferro rod) với bùi nhùi xơ mịn.',
      },
    ],
    requiredTags: [
      {
        recipeId: 'bo_cui_moi_hinh_chop_teepee',
        tagId: 'xo_kho_de_chay',
        quantityHintVi: '1 nắm lớn đặt ở tâm chóp',
        isSafetyCritical: false,
      },
      {
        recipeId: 'bo_cui_moi_hinh_chop_teepee',
        tagId: 'go_kho_nhom_lua',
        quantityHintVi: '1 ôm củi tăm, củi trung và củi chính khô',
        isSafetyCritical: false,
      },
    ],
    sources: [SRC_FM2176, SRC_BUSHCRAFT101],
  },
  {
    ...BASE_META,
    id: 'bep_ho_dakota_kin_gio',
    titleVi: 'Bếp hố Dakota kín gió và ít khói',
    riskLevel: 'high',
    difficulty: 2,
    estimatedMinutes: 35,
    summaryVi:
      'Kiểu bếp hai hố nối thông dưới lòng đất khoáng theo FM 21-76: hút gió tự nhiên qua hầm nghiêng giúp củi cháy triệt để, ít khói, chắn gió mạnh và giữ nhiệt cực tốt để nấu nướng.',
    stepsVi: [
      {
        stepNumber: 1,
        titleVi: 'Chọn đất khoáng và đào hố đốt',
        instructionVi:
          'Chọn vùng đất sét/đất khoáng chắc, sạch rễ cây và cách xa rừng thông/đất than bùn. Đào hố đốt đường kính 25–30 cm, sâu khoảng 30 cm (hơi phình nhẹ ở đáy).',
        safetyNoteVi: 'Tuyệt đối không đào bếp trên đất giàu mùn hữu cơ hoặc đan dày rễ thông vì nguy cơ cháy ngầm.',
      },
      {
        stepNumber: 2,
        titleVi: 'Đào hố hút gió và thông hầm đáy',
        instructionVi:
          'Ở hướng đón gió cách miệng hố đốt 25–30 cm, đào một hố nhỏ hơn (đường kính ~15 cm) và khoét nghiêng nối thông với đáy hố đốt bằng đường hầm rộng khoảng 10 cm.',
      },
      {
        stepNumber: 3,
        titleVi: 'Nhóm lửa và hoàn trả mặt bằng sau dùng',
        instructionVi:
          'Xếp củi khô thẳng đứng vào hố đốt, mồi bằng xơ khô phía đáy gần cửa hầm. Khi dùng xong, tưới ngập nước cả hai hố, khuấy kỹ tro nguội lạnh hoàn toàn rồi lấp chặt đất cũ trả lại hiện trạng (Leave No Trace).',
        timerSeconds: 300,
      },
    ],
    safetyChecklistVi: [
      'Đã đào thử kiểm tra là đất khoáng sạch rễ cây khô, không phải đất than bùn hay mùn thông.',
      'Đã chuẩn bị đủ nước và đất để dập ngập và lấp trả nguyên trạng hai hố sau khi dùng.',
      'Không dựng bếp tại khu vực cắm trại cấm đào đất hoặc sát bờ sạt lở.',
    ],
    safetyWarningsVi: [
      'Rủi ro cao: Bếp âm dưới đất rất dễ cháy ngầm âm ỉ qua hệ rễ cây nếu không kiểm tra kỹ đất khoáng và dập ngập nước.',
      'Không ngồi hố gió ngược khói để tránh hít CO. Gọi ngay 112 nếu phát hiện khói bốc từ mặt đất xung quanh sau khi tắt bếp.',
    ],
    requiredGear: [
      {
        recipeId: 'bep_ho_dakota_kin_gio',
        gearId: 'dao_gam',
        isSafetyCritical: false,
        noteVi: 'Dùng vót gậy đào đất (digging stick) để không làm hư lưỡi dao.',
      },
      {
        recipeId: 'bep_ho_dakota_kin_gio',
        gearId: 'bat_lua',
        isSafetyCritical: true,
        noteVi: 'Châm lửa sâu dưới hố an toàn hơn (thay bằng đá lửa + bùi nhùi dài nếu cần).',
      },
    ],
    requiredTags: [
      {
        recipeId: 'bep_ho_dakota_kin_gio',
        tagId: 'go_kho_nhom_lua',
        quantityHintVi: 'Củi khô cắt ngắn vừa đường kính hố',
        isSafetyCritical: true,
      },
      {
        recipeId: 'bep_ho_dakota_kin_gio',
        tagId: 'xo_kho_de_chay',
        quantityHintVi: '1 nắm mồi lửa khô',
        isSafetyCritical: false,
      },
    ],
    sources: [SRC_FM2176, SRC_LNT],
  },
  {
    ...BASE_META,
    id: 'u_giu_than_hong_qua_dem',
    titleVi: 'Ổ ủ giữ than hồng qua đêm an toàn',
    riskLevel: 'high',
    difficulty: 2,
    estimatedMinutes: 25,
    summaryVi:
      'Kỹ thuật ủ các khúc gỗ cứng già cháy thành than dày dưới lớp tro nguội nhằm giảm nguồn oxy, giúp duy trì than âm ỉ để nhóm lại lửa buổi sáng lạnh ẩm mà không phải tốn nhiên liệu đánh lửa lại.',
    stepsVi: [
      {
        stepNumber: 1,
        titleVi: 'Mở rộng vành đai chống cháy lan',
        instructionVi:
          'Mở rộng vòng đất khoáng quanh bếp thành đường kính tối thiểu 2 m, quét sạch lá rụng và cành khô. Di dời toàn bộ bạt, ba lô và củi dự trữ xa ít nhất 1.5–2 m.',
      },
      {
        stepNumber: 2,
        titleVi: 'Gom than hồng và bổ sung gỗ cứng chắc',
        instructionVi:
          'Đợi lửa tàn thành lớp than đỏ dày, gạt gọn vào giữa vòng bếp khoáng và đặt 2–3 khúc gỗ cứng khô đường kính 8–12 cm sát lên trên để giữ lõi nhiệt lâu.',
      },
      {
        stepNumber: 3,
        titleVi: 'Phủ tro dày kiểm soát gió và thổi lại buổi sáng',
        instructionVi:
          'Phủ kín lớp tro nguội dày 5–8 cm lên toàn bộ than và khúc gỗ (không còn ngọn lửa mở). Sáng hôm sau bới nhẹ lớp tro, đặt xơ khô mịn lên than ấm và thổi nhẹ để bùng lửa. Trước khi rời bãi trại, bắt buộc tưới nước nguội hoàn toàn.',
        timerSeconds: 180,
        safetyNoteVi: 'Nếu gió giật mạnh trong đêm, không ủ than mà phải dập tắt hẳn bằng nước.',
      },
    ],
    safetyChecklistVi: [
      'Vành đai đất khoáng đạt tối thiểu 2 m và không có rễ cây ngầm hay thảm lá khô xung quanh.',
      'Đã đảm bảo khoảng cách an toàn tối thiểu 2 m giữa ổ ủ và lán/võng ngủ tránh khí CO và tàn lửa.',
      'Thời tiết lặng gió; có sẵn nước dập tắt hoàn toàn nếu gió nổi lên bất ngờ.',
    ],
    safetyWarningsVi: [
      'Rủi ro cao: Ổ ủ than ban đêm có thể bùng phát thành cháy rừng nếu gió đổi chiều đột ngột, hoặc gây ngộ độc CO nếu đặt sát lán kín.',
      'Tuyệt đối không ngủ quên khi lửa mở còn cháy. Khi có sự cố bỏng hoặc cháy lan, gọi 112.',
    ],
    requiredGear: [
      {
        recipeId: 'u_giu_than_hong_qua_dem',
        gearId: 'bat_lua',
        isSafetyCritical: false,
        noteVi: 'Tạo nền than ban đầu hoặc dự phòng nhóm lại sáng hôm sau.',
      },
    ],
    requiredTags: [
      {
        recipeId: 'u_giu_than_hong_qua_dem',
        tagId: 'go_kho_nhom_lua',
        quantityHintVi: '2–3 khúc gỗ cứng khô cỡ cổ tay trở lên',
        isSafetyCritical: true,
      },
      {
        recipeId: 'u_giu_than_hong_qua_dem',
        tagId: 'xo_kho_de_chay',
        quantityHintVi: '1 nắm xơ khô bọc kín cất giữ cho buổi sáng',
        isSafetyCritical: false,
      },
    ],
    sources: [SRC_SAS_HANDBOOK, SRC_FM2176],
  },

  // ===========================================================================
  // Group 2 — Water & Containers (6 recipes)
  // ===========================================================================
  {
    ...BASE_META,
    id: 'bo_loc_nuoc_tho_ba_tang_ong_tre',
    titleVi: 'Bộ lọc nước thô 3 tầng trong ống tre (bắt buộc đun sôi)',
    riskLevel: 'high',
    difficulty: 2,
    estimatedMinutes: 30,
    summaryVi:
      'Lắp đặt cột lọc trọng lực 3 tầng (sỏi/cát sạch – than củi sạch đập vụn – vải lọc thô) trong ống tre già để loại bỏ bùn cặn và giảm mùi hữu cơ trước khi đun sôi tiệt trùng bằng ca inox.',
    stepsVi: [
      {
        stepNumber: 1,
        titleVi: 'Tạo ống lọc tre có lỗ thoát đáy',
        instructionVi:
          'Cắt đoạn ống tre già đường kính 8–10 cm dài 40–50 cm, giữ lại 1 đốt kín ở đáy. Khoan/đục 5–7 lỗ nhỏ cỡ 3–4 mm ở đáy để nước nhỏ giọt thoát ra đều, rồi tráng sạch mặt trong.',
      },
      {
        stepNumber: 2,
        titleVi: 'Xếp 3 tầng vật liệu lọc từ đáy lên',
        instructionVi:
          'Đặt 2 lớp vải lọc thô gấp gọn ở đáy chặn hạt bụi trôi. Lần lượt nén chặt từ dưới lên: tầng 1 than củi sạch (từ gỗ không độc) đập vụn dày 7–10 cm, tầng 2 cát suối sạch đã đãi kỹ dày 10 cm, tầng 3 sỏi cuội nhỏ trên cùng dày 5–7 cm. Xối bỏ lượt nước đầu cho đến khi hết đen bụi than.',
        safetyNoteVi: 'Chỉ dùng than từ gỗ không độc, không dùng than từ gỗ xử lý hoá chất hay nhựa công nghiệp.',
      },
      {
        stepNumber: 3,
        titleVi: 'Hứng nước lọc và BẮT BUỘC đun sôi sùng sục',
        instructionVi:
          'Rót từ từ nước đục vào miệng ống, hứng nước trong vào ca inox. Đặt ca lên bếp đun sôi sùng sục tối thiểu 1 phút ở mực thấp và tối thiểu 3 phút ở độ cao trên 1.981 m (khuyến nghị chung 3 phút), để nguội mới uống.',
        timerSeconds: 180,
        safetyNoteVi: 'Lọc thô KHÔNG diệt được vi khuẩn, virus hay ký sinh trùng. Tuyệt đối không bỏ qua bước đun sôi.',
      },
    ],
    safetyChecklistVi: [
      'Đã loại trừ nguồn nước có váng dầu, bọt lạ, mùi hoá chất hoặc gần khu thuốc bảo vệ thực vật.',
      'Đã xác nhận than củi lấy từ gỗ không độc và cát sỏi được rửa sạch bùn đất trước khi xếp tầng.',
      'Cam kết đun sôi sùng sục nước sau lọc trong ca inox tối thiểu 3 phút trước khi uống.',
    ],
    safetyWarningsVi: [
      'Rủi ro cao: Uống nước chỉ qua lọc tre/cát/than mà không đun sôi vẫn có nguy cơ nhiễm E. coli, Giardia, ký sinh trùng gây tiêu chảy mất nước nghiêm trọng.',
      'Đun sôi không loại bỏ được kim loại nặng hay thuốc trừ sâu. Nếu xuất hiện đau bụng dữ dội, nôn ói liên tục, gọi ngay 112.',
    ],
    requiredGear: [
      {
        recipeId: 'bo_loc_nuoc_tho_ba_tang_ong_tre',
        gearId: 'dao_gam',
        isSafetyCritical: false,
        noteVi: 'Tách đốt tre và đục lỗ thoát nước đáy ống.',
      },
      {
        recipeId: 'bo_loc_nuoc_tho_ba_tang_ong_tre',
        gearId: 'vai_loc_tho',
        isSafetyCritical: true,
        noteVi: 'Ngăn bụi than/cát lẫn vào nước hứng.',
      },
      {
        recipeId: 'bo_loc_nuoc_tho_ba_tang_ong_tre',
        gearId: 'ca_inox',
        isSafetyCritical: true,
        noteVi: 'Bắt buộc để đun sôi tiệt trùng nước sau khi lọc thô.',
      },
      {
        recipeId: 'bo_loc_nuoc_tho_ba_tang_ong_tre',
        gearId: 'bat_lua',
        isSafetyCritical: true,
        noteVi: 'Dụng cụ đánh lửa bắt buộc để đun sôi khử khuẩn (có thể dùng đá lửa thay thế).',
      },
    ],
    requiredTags: [
      {
        recipeId: 'bo_loc_nuoc_tho_ba_tang_ong_tre',
        tagId: 'ong_tre_nua',
        isSafetyCritical: true,
        quantityHintVi: '1 đoạn ống tre già còn nguyên 1 đốt đáy',
      },
      {
        recipeId: 'bo_loc_nuoc_tho_ba_tang_ong_tre',
        tagId: 'than_hoat_tinh_loc',
        isSafetyCritical: true,
        quantityHintVi: '1 lớp dày 7–10 cm đập vụn cỡ hạt đậu',
      },
      {
        recipeId: 'bo_loc_nuoc_tho_ba_tang_ong_tre',
        tagId: 'cat_soi_loc_tho',
        isSafetyCritical: true,
        quantityHintVi: 'Cát sạch + sỏi nhỏ đủ xếp 2 tầng trên',
      },
    ],
    sources: [SRC_CDC_WATER, SRC_NPS_WATER, SRC_FM2176],
  },
  {
    ...BASE_META,
    id: 'dun_soi_tiet_trung_nuoc_ca_inox',
    titleVi: 'Đun sôi tiệt trùng nước uống trong ca inox',
    riskLevel: 'high',
    difficulty: 1,
    estimatedMinutes: 15,
    summaryVi:
      'Phương pháp khử khuẩn sinh học đáng tin cậy nhất ngoài thực địa theo khuyến cáo CDC/NPS: đun sôi sùng sục nước sạch/đã lọc cặn trong ca thép không gỉ đơn lớp trước khi sử dụng.',
    stepsVi: [
      {
        stepNumber: 1,
        titleVi: 'Kiểm tra nguồn nước và đổ vào ca inox',
        instructionVi:
          'Ưu tiên nước suối chảy trong hoặc đã qua vải lọc bùn cặn. Đổ đầy khoảng 80% dung tích ca inox để tránh sôi trào dập lửa, bỏ nắp nhựa (nếu có) trước khi đặt lên bếp.',
      },
      {
        stepNumber: 2,
        titleVi: 'Đặt vững trên nền than hoặc kiềng đá',
        instructionVi:
          'Nhóm bếp nhỏ ổn định bằng gỗ khô, đặt ca cân bằng trên kiềng hoặc 3 hòn đá khô không ẩm (tránh đá cuội ngập nước dễ nứt nổ).',
        safetyNoteVi: 'Dùng que gỗ hoặc khăn khô dày khi nhấc quai ca tránh bỏng kim loại nóng.',
      },
      {
        stepNumber: 3,
        titleVi: 'Đun sôi sùng sục đủ thời gian chuẩn',
        instructionVi:
          'Khi mặt nước nổi bọt lớn cuộn đều (full rolling boil), bắt đầu tính giờ tối thiểu 1 phút ở vùng thấp và 3 phút ở độ cao trên 1.981 m (khuyến nghị giữ 3 phút ngoài thực địa). Nhấc xuống đậy kín, để nguội hoàn toàn mới rót vào bình.',
        timerSeconds: 180,
      },
    ],
    safetyChecklistVi: [
      'Ca inox là loại đơn lớp không tráng nhựa hay sơn hoá học phía trong/ngoài.',
      'Đã loại bỏ nguồn nước nghi ngờ ô nhiễm hoá chất, thuốc trừ sâu hoặc váng dầu.',
      'Đếm đúng thời gian sôi cuộn sùng sục tối thiểu 1 phút (3 phút ở vùng núi cao).',
    ],
    safetyWarningsVi: [
      'Rủi ro cao: Bỏng nước sôi thực địa rất nguy hiểm khi thiếu nước rửa sạch; luôn chờ nước nguội bớt trước khi di chuyển ca.',
      'Đun sôi không xử lý được độc tố hoá học hay kim loại nặng. Trường hợp bỏng nặng hoặc ngộ độc nước, gọi ngay 112.',
    ],
    requiredGear: [
      {
        recipeId: 'dun_soi_tiet_trung_nuoc_ca_inox',
        gearId: 'ca_inox',
        isSafetyCritical: true,
        noteVi: 'Dụng cụ đun trực tiếp trên lửa an toàn.',
      },
      {
        recipeId: 'dun_soi_tiet_trung_nuoc_ca_inox',
        gearId: 'bat_lua',
        isSafetyCritical: true,
        noteVi: 'Nguồn đánh lửa để tạo nhiệt đun sôi (thay thế được bằng đá lửa).',
      },
    ],
    requiredTags: [
      {
        recipeId: 'dun_soi_tiet_trung_nuoc_ca_inox',
        tagId: 'go_kho_nhom_lua',
        quantityHintVi: '1 ôm củi khô nhỏ và trung',
        isSafetyCritical: false,
      },
    ],
    sources: [SRC_CDC_WATER, SRC_NPS_WATER],
  },
  {
    ...BASE_META,
    id: 'dun_nuoc_khan_cap_ong_tre_tuoi',
    titleVi: 'Đun nước khẩn cấp trong gióng tre tươi xanh',
    riskLevel: 'high',
    difficulty: 3,
    estimatedMinutes: 30,
    summaryVi:
      'Kỹ thuật nhiệt động lực sinh tồn: nước chứa trong gióng tre xanh dày hấp thu nhiệt và giữ lớp vỏ ngoài không cháy thủng ngay, cho phép đun sôi nước khẩn cấp khi thất lạc nồi kim loại.',
    stepsVi: [
      {
        stepNumber: 1,
        titleVi: 'Chọn gióng tre tươi xanh không nứt',
        instructionVi:
          'Chọn đoạn tre tươi xanh (chứa nhiều độ ẩm tự nhiên), còn nguyên 2 đốt dưới kín nước, đường kính 7–10 cm, kiểm tra kỹ không có vết nứt dọc hay lỗ sâu mọt.',
        safetyNoteVi: 'Cấm dùng ống gỗ/cành không rõ loài có nhựa trắng/vàng độc thay thế tre.',
      },
      {
        stepNumber: 2,
        titleVi: 'Khoét miệng rót nước lớn và đổ đầy',
        instructionVi:
          'Khoét cửa sổ hình chữ nhật rộng trên thân mặt trên gióng (hoặc cắt mở 1 đầu đốt trên) để thoát hơi tự do. Tráng sạch màng vụn bên trong rồi rót nước vào khoảng 80–85% chiều cao.',
        safetyNoteVi: 'TUYỆT ĐỐI không bịt kín miệng ống khi đun vì áp suất hơi sẽ làm nổ tung gióng tre.',
      },
      {
        stepNumber: 3,
        titleVi: 'Kê nghiêng 30–45° trên than hồng và canh sôi 3 phút',
        instructionVi:
          'Gác nghiêng ống tre trên chạc cây tươi cạnh mép lửa (đặt phần nước ngập sát vùng tiếp xúc lửa, không đặt đáy trống trên ngọn). Duy trì sôi sùng sục 3 phút rồi nhắc xuống chờ lắng nguội.',
        timerSeconds: 180,
      },
    ],
    safetyChecklistVi: [
      'Đã xác nhận đúng loài tre nứa tươi xanh, không nứt vỡ và không rỉ nhựa độc.',
      'Miệng ống mở rộng hoàn toàn để hơi nước thoát tự do, tuyệt đối không đậy kín.',
      'Đã kiểm tra mực nước ngập qua phần đốt trực tiếp đón lửa suốt quá trình đun sôi 3 phút.',
    ],
    safetyWarningsVi: [
      'Rủi ro cao: Ống tre bịt kín hoặc cạn nước cục bộ có thể nổ bắn nước sôi và than hồng gây bỏng nặng.',
      'Không đứng thẳng trước đầu ống tre đang sôi; gọi ngay 112 nếu xảy ra tai nạn bỏng nghiêm trọng.',
    ],
    requiredGear: [
      {
        recipeId: 'dun_nuoc_khan_cap_ong_tre_tuoi',
        gearId: 'dao_gam',
        isSafetyCritical: false,
        noteVi: 'Dùng khoét cửa sổ rót nước và chạc kê.',
      },
      {
        recipeId: 'dun_nuoc_khan_cap_ong_tre_tuoi',
        gearId: 'bat_lua',
        isSafetyCritical: true,
        noteVi: 'Nguồn đánh lửa để đun sôi khử khuẩn (có thể thay bằng đá lửa).',
      },
    ],
    requiredTags: [
      {
        recipeId: 'dun_nuoc_khan_cap_ong_tre_tuoi',
        tagId: 'ong_tre_nua',
        isSafetyCritical: true,
        quantityHintVi: '1 gióng tre xanh tươi dày, dài 35–45 cm',
      },
      {
        recipeId: 'dun_nuoc_khan_cap_ong_tre_tuoi',
        tagId: 'go_kho_nhom_lua',
        quantityHintVi: 'Củi khô tạo nền than đều',
        isSafetyCritical: false,
      },
    ],
    sources: [SRC_SAS_HANDBOOK, SRC_FM2176],
  },
  {
    ...BASE_META,
    id: 'binh_coc_tre_co_nap_thuc_dia',
    titleVi: 'Bình và cốc tre có nắp kín thực địa',
    riskLevel: 'low',
    difficulty: 2,
    estimatedMinutes: 25,
    summaryVi:
      'Gia công nhanh cốc uống hoặc ống đựng nước tạm thời có nắp đậy từ đoạn tre già sạch, hạn chế côn trùng và bụi lá rơi vào nước sạch đã đun sôi.',
    stepsVi: [
      {
        stepNumber: 1,
        titleVi: 'Cưa chọn gióng tre lành lặn',
        instructionVi:
          'Chọn gióng tre già chắc đường kính 6–9 cm không sâu mọt. Cưa sát bên ngoài mắt đốt dưới để giữ đáy kín nguyên vẹn, phần miệng cắt cao hơn đáy 15–22 cm.',
      },
      {
        stepNumber: 2,
        titleVi: 'Làm nhẵn mép miệng và tráng nước sôi',
        instructionVi:
          'Dùng sống dao hoặc mặt dao vát nhẹ mép trong và ngoài để loại bỏ xơ dằm sắc gây xước môi. Cọ sạch vụn màng lụa bên trong bằng cát sạch rồi tráng nước sôi.',
      },
      {
        stepNumber: 3,
        titleVi: 'Đẽo nắp đậy gỗ hoặc ống chụp khít',
        instructionVi:
          'Đẽo một nút gỗ mềm sạch (hoặc cắt ống tre lớn hơn chụp ngoài) vừa khít miệng bình. Bọc thêm mảnh vải sạch nếu cần mang ngắn hạn và kiểm tra độ kín trước khi dùng.',
      },
    ],
    safetyChecklistVi: [
      'Đã mài/vát sạch dằm tre quanh miệng uống tránh đâm xước môi và miệng.',
      'Đã tráng sạch bằng nước đun sôi trước khi chứa nước uống.',
    ],
    safetyWarningsVi: [
      'Ống tre tươi nhanh lên men và nứt khi phơi nắng; không trữ nước uống quá 24 giờ mà không vệ sinh lại.',
    ],
    requiredGear: [
      {
        recipeId: 'binh_coc_tre_co_nap_thuc_dia',
        gearId: 'dao_gam',
        isSafetyCritical: false,
      },
      {
        recipeId: 'binh_coc_tre_co_nap_thuc_dia',
        gearId: 'cua_gap',
        isSafetyCritical: false,
        noteVi: 'Giúp đường cắt phẳng, không nứt dọc gióng tre.',
      },
    ],
    requiredTags: [
      {
        recipeId: 'binh_coc_tre_co_nap_thuc_dia',
        tagId: 'ong_tre_nua',
        quantityHintVi: '1 đoạn tre già còn nguyên đốt đáy',
        isSafetyCritical: false,
      },
    ],
    sources: [SRC_SAS_HANDBOOK, SRC_BUSHCRAFT101],
  },
  {
    ...BASE_META,
    id: 'mang_pheu_hung_nuoc_mua_la_rong',
    titleVi: 'Máng và phễu hứng nước mưa bằng tàu lá bản rộng',
    riskLevel: 'medium',
    difficulty: 1,
    estimatedMinutes: 15,
    summaryVi:
      'Tạo phễu và máng dẫn nhanh bằng tàu lá chuối rừng, lá sen hoặc lá bản rộng sạch kết hợp thanh tre chẻ đôi để gom lượng nước mưa lớn vào bình trong cơn mưa rào.',
    stepsVi: [
      {
        stepNumber: 1,
        titleVi: 'Chọn lá bản rộng sạch không độc',
        instructionVi:
          'Chọn tàu lá chuối rừng/lá sen tươi không rách và sạch phân chim/sâu bọ. Quan sát kỹ mặt lá và nhựa gãy không phải nhựa trắng gây ngứa.',
        safetyNoteVi: 'Tuyệt đối không dùng lá ráy (Alocasia), lá trúc đào hay lá môn cảnh vì tinh thể canxi oxalat và độc tố gây bỏng rát.',
      },
      {
        stepNumber: 2,
        titleVi: 'Cố định khung máng nghiêng và cuộn phễu',
        instructionVi:
          'Chẻ đôi thanh tre/nứa lót sống lưng làm máng dẫn dốc 20–30°. Dùng dây dù buộc cố định hai mép tàu lá lên 2 cành thấp để tạo diện tích hứng rộng, đầu thấp cuộn hình phễu hướng thẳng vào miệng bình nước.',
      },
      {
        stepNumber: 3,
        titleVi: 'Xả bỏ nước rửa lá đầu tiên',
        instructionVi:
          'Để mưa xả trôi bụi lá trong 1–2 phút đầu rồi mới đặt bình hứng nước. Trước khi uống, vẫn khuyến nghị đun sôi nếu nước chảy qua tán cây cao.',
        timerSeconds: 120,
      },
    ],
    safetyChecklistVi: [
      'Đã nhận diện đúng lá bản rộng an toàn (như chuối rừng, sen), loại trừ hoàn toàn lá ráy/trúc đào.',
      'Đã bỏ qua 1–2 phút nước mưa đầu trôi bụi và phân chim trên bề mặt lá.',
    ],
    safetyWarningsVi: [
      'Nước mưa chảy qua lá cây vẫn có thể nhiễm vi khuẩn từ phân chim hoặc ký sinh trùng; nên đun sôi trước khi uống nếu có dụng cụ đun.',
      'Nếu lỡ chạm nhựa lá ráy gây ngứa rát môi/họng, súc nước sạch ngay và gọi 112 nếu sưng nề khó thở.',
    ],
    requiredGear: [
      {
        recipeId: 'mang_pheu_hung_nuoc_mua_la_rong',
        gearId: 'binh_nuoc',
        isSafetyCritical: false,
      },
      {
        recipeId: 'mang_pheu_hung_nuoc_mua_la_rong',
        gearId: 'day_du',
        isSafetyCritical: false,
      },
    ],
    requiredTags: [
      {
        recipeId: 'mang_pheu_hung_nuoc_mua_la_rong',
        tagId: 'la_ban_to_che_mua',
        quantityHintVi: '2–3 tàu lá chuối rừng hoặc lá lớn không độc',
        isSafetyCritical: false,
      },
      {
        recipeId: 'mang_pheu_hung_nuoc_mua_la_rong',
        tagId: 'ong_tre_nua',
        quantityHintVi: '1 thanh tre chẻ đôi làm máng đỡ',
        isSafetyCritical: false,
      },
    ],
    sources: [SRC_FM2176, SRC_SAS_HANDBOOK],
  },
  {
    ...BASE_META,
    id: 'lang_loc_so_cap_nuoc_duc_vai_tho',
    titleVi: 'Lắng lọc sơ cấp nước đục bằng vải lọc thô',
    riskLevel: 'medium',
    difficulty: 1,
    estimatedMinutes: 20,
    summaryVi:
      'Bước tiền xử lý giảm nhanh bùn đất, rác lá và cặn lơ lửng khi nguồn nước bị đục sau mưa, giúp kéo dài tuổi thọ bộ lọc chính và nâng hiệu quả đun sôi tiệt trùng sau đó.',
    stepsVi: [
      {
        stepNumber: 1,
        titleVi: 'Để nước lắng tĩnh cặn nặng',
        instructionVi:
          'Múc nước đục để yên trong bình hoặc vật chứa phụ khoảng 10–15 phút để cát nặng và bùn thô chìm xuống đáy.',
        timerSeconds: 600,
      },
      {
        stepNumber: 2,
        titleVi: 'Gấp vải lọc và đệm sỏi cát mỏng',
        instructionVi:
          'Gấp mảnh vải lọc thô sạch thành 3–4 lớp buộc trùm chắc lên miệng bình nhận. Có thể rải 1 lớp mỏng cát sạch/sỏi nhỏ lên lòng vải đã giũ sạch để tăng khả năng giữ cặn mịn.',
      },
      {
        stepNumber: 3,
        titleVi: 'Gạn rót chậm và chuyển sang bước khử khuẩn',
        instructionVi:
          'Rót chậm phần nước phía trên qua vải để không khuấy cặn đáy. Sau khi lọc trong sơ bộ, PHẢI chuyển sang đun sôi sùng sục hoặc khử khuẩn hoá chất đạt chuẩn trước khi uống.',
        safetyNoteVi: 'Đánh dấu rõ bình chứa nước đã lọc sơ nhưng CHƯA đun sôi để tránh uống nhầm.',
      },
    ],
    safetyChecklistVi: [
      'Vải lọc thô đã được giặt sạch và không dính hoá chất xà phòng.',
      'Đã gắn nhãn hoặc tách riêng nước tiền xử lý với bình nước đã đun sôi an toàn.',
    ],
    safetyWarningsVi: [
      'Bước này chỉ làm trong cơ học — KHÔNG loại bỏ vi sinh vật gây bệnh; tuyệt đối không uống trực tiếp trước khi đun sôi!',
    ],
    requiredGear: [
      {
        recipeId: 'lang_loc_so_cap_nuoc_duc_vai_tho',
        gearId: 'vai_loc_tho',
        isSafetyCritical: true,
        noteVi: 'Tấm lọc cặn chính ngăn bùn và sinh vật phù du lớn.',
      },
      {
        recipeId: 'lang_loc_so_cap_nuoc_duc_vai_tho',
        gearId: 'binh_nuoc',
        isSafetyCritical: false,
      },
    ],
    requiredTags: [
      {
        recipeId: 'lang_loc_so_cap_nuoc_duc_vai_tho',
        tagId: 'cat_soi_loc_tho',
        quantityHintVi: '1 nắm cát suối sạch đã đãi kỹ (tăng giữ cặn mịn)',
        isSafetyCritical: false,
      },
    ],
    sources: [SRC_CDC_WATER, SRC_FM2176],
  },

  // ===========================================================================
  // Group 3 — Cordage & Camp Structures (6 recipes)
  // ===========================================================================
  {
    ...BASE_META,
    id: 'day_ben_hai_tao_xoan_nguoc',
    titleVi: 'Dây bện 2 tao xoắn ngược (reverse-wrap) từ xơ tự nhiên',
    riskLevel: 'low',
    difficulty: 2,
    estimatedMinutes: 25,
    summaryVi:
      'Kỹ thuật bện dây sinh tồn kinh điển giúp biến xơ vỏ cây dướng, xơ dừa hoặc sợi bẹ chuối khô thành dây buộc bền chắc, tự khoá xoắn không bung khi thả tay.',
    stepsVi: [
      {
        stepNumber: 1,
        titleVi: 'Tước xơ và kiểm tra độ dai',
        instructionVi:
          'Thu nhặt xơ thực vật bền dai (xơ dừa khô, vỏ cây gai, dướng hoặc bẹ chuối già phơi ráo). Tước thành các lọn sợi mảnh đồng đều và kéo thử không bị đứt giòn.',
      },
      {
        stepNumber: 2,
        titleVi: 'Xoắn hai tao ngược chiều nhau',
        instructionVi:
          'Gập đôi một lọn sợi tạo vòng đầu. Xoắn tao trên theo chiều kim đồng hồ cho đến khi căng lại, rồi vắt tao trên xuống dưới tao dưới theo hướng ngược chiều kim đồng hồ. Lặp lại nhịp nhàng hai bước này.',
      },
      {
        stepNumber: 3,
        titleVi: 'Nối thêm xơ so le và khoá đầu dây',
        instructionVi:
          'Khi một tao gần hết (còn 8–10 cm), kẹp gối đầu thêm nhúm xơ mới so le để mối nối không dồn cùng một điểm yếu. Kết thúc bằng nút đơn chắc ở đầu dây.',
      },
    ],
    safetyChecklistVi: [
      'Không bóc vỏ tròn quanh toàn bộ thân cây sống gây chết cây (Leave No Trace).',
      'Đã kéo thử chịu lực toàn bộ đoạn dây trước khi buộc vật dụng nặng.',
    ],
    safetyWarningsVi: [
      'Chỉ dùng buộc lán, vật dụng và đồ trại mặt đất; tuyệt đối không dùng dây tự bện để leo vách hoặc bảo hiểm người trên cao.',
    ],
    requiredGear: [
      {
        recipeId: 'day_ben_hai_tao_xoan_nguoc',
        gearId: 'dao_gam',
        isSafetyCritical: false,
      },
    ],
    requiredTags: [
      {
        recipeId: 'day_ben_hai_tao_xoan_nguoc',
        tagId: 'xo_soi_ben_dai',
        quantityHintVi: '1 bó sợi khô đã tước mảnh dài 40–60 cm',
        isSafetyCritical: false,
      },
    ],
    sources: [SRC_BUSHCRAFT101, SRC_SCOUT_KNOTS],
  },
  {
    ...BASE_META,
    id: 'xu_ly_day_leo_may_buoc_khung',
    titleVi: 'Xử lý dây leo và mây dẻo buộc khung chịu lực',
    riskLevel: 'low',
    difficulty: 2,
    estimatedMinutes: 20,
    summaryVi:
      'Làm mềm thớ và tước dải dây leo hoặc mây dẻo phổ biến để chằng buộc khung lán, hàng rào và kiềng trại chịu lực lớn mà không tốn dây dù dự phòng.',
    stepsVi: [
      {
        stepNumber: 1,
        titleVi: 'Loại trừ loài dây độc và gai nhọn',
        instructionVi:
          'Chỉ chọn dây mây/dây leo phổ biến đã kiểm tra thân không tiết nhựa trắng/đỏ lạ. Cắt tỉa sạch gai và lá phụ bằng dao găm hướng ra ngoài thân người.',
        safetyNoteVi: 'Cấm chạm hoặc chặt dây lá ngón (Gelsemium elegans) và các dây có nhựa đục gây phồng rộp.',
      },
      {
        stepNumber: 2,
        titleVi: 'Làm mềm sợi và chẻ đôi đều tay',
        instructionVi:
          'Vặn xoắn nhẹ thân dây hoặc ngâm ẩm 10 phút giúp thớ sợi mềm dẻo hơn khi uốn góc. Nếu đường kính lớn, chẻ đôi dọc theo lõi để dây ôm sát mối nối khung.',
      },
      {
        stepNumber: 3,
        titleVi: 'Buộc khoá và siết lại sau vài giờ',
        instructionVi:
          'Áp dụng nút thuyền chài hoặc ráp vuông chặt tay. Kiểm tra lại độ căng sau 3–4 giờ khi dây tươi co ngót dần do thoát nước.',
      },
    ],
    safetyChecklistVi: [
      'Đã loại trừ dây leo có nhựa độc (đặc biệt lá ngón) và gai sắc.',
      'Đã đeo găng hoặc tước gai cẩn thận tránh rách da tay nhiễm trùng.',
    ],
    safetyWarningsVi: [
      'Dây mây tươi co rút và giòn dần sau nhiều ngày phơi nắng; không sử dụng để neo giữ cấu trúc nâng người.',
    ],
    requiredGear: [
      {
        recipeId: 'xu_ly_day_leo_may_buoc_khung',
        gearId: 'dao_gam',
        isSafetyCritical: false,
      },
    ],
    requiredTags: [
      {
        recipeId: 'xu_ly_day_leo_may_buoc_khung',
        tagId: 'day_leo_deo',
        quantityHintVi: '2–3 sợi dài 1.5–2 m',
        isSafetyCritical: false,
      },
    ],
    sources: [SRC_FM2176, SRC_SCOUT_KNOTS],
  },
  {
    ...BASE_META,
    id: 'bo_coc_leu_vat_nganh_chong_tuot',
    titleVi: 'Bộ cọc lều gỗ vát ngạnh chữ V chống tuột dây',
    riskLevel: 'low',
    difficulty: 1,
    estimatedMinutes: 20,
    summaryVi:
      'Gia công nhanh bộ 4–6 cọc lều gỗ cứng có đầu vát nhọn đóng đất và ngạnh chữ V (7-notch / tent peg notch) giúp dây neo bạt không bị trượt lên khi gió lớn.',
    stepsVi: [
      {
        stepNumber: 1,
        titleVi: 'Cắt đoạn gỗ thẳng chắc',
        instructionVi:
          'Chọn nhánh gỗ cứng thẳng, không mục ruột, đường kính 2.5–3.5 cm, dài 25–30 cm mỗi cọc.',
      },
      {
        stepNumber: 2,
        titleVi: 'Vát nhọn mũi đóng và vát mép đầu gõ',
        instructionVi:
          'Dùng kỹ thuật đẩy dao an toàn vát nhọn đầu dưới để dễ cắm xuống đất sỏi. Vát nhẹ mép đầu trên (chamfer) để khi đóng bằng vồ gỗ không bị tòe nứt đầu cọc.',
      },
      {
        stepNumber: 3,
        titleVi: 'Khắc ngạnh chữ V chống trượt dây',
        instructionVi:
          'Cách đầu trên 3–4 cm, khứa một rãnh ngang sâu 1/3 đường kính rồi vát chéo từ dưới lên tạo hốc hình chữ V quay ngược lên trên giữ chắc vòng dây neo.',
      },
    ],
    safetyChecklistVi: [
      'Luôn tỳ gỗ lên bệ chắc khi vát mũi và gọt ngạnh tránh trượt dao vào tay.',
      'Đóng cọc nghiêng góc 45° hướng ngược chiều kéo dây để tăng tối đa lực bám đất.',
    ],
    safetyWarningsVi: [
      'Hạn chế đóng cọc sát đường đi hoặc để đầu cọc nhô cao buổi tối dễ vấp ngã thương tích.',
    ],
    requiredGear: [
      {
        recipeId: 'bo_coc_leu_vat_nganh_chong_tuot',
        gearId: 'dao_gam',
        isSafetyCritical: false,
      },
    ],
    requiredTags: [
      {
        recipeId: 'bo_coc_leu_vat_nganh_chong_tuot',
        tagId: 'go_kho_nhom_lua',
        quantityHintVi: '4–6 đoạn nhánh gỗ cứng không mục',
        isSafetyCritical: false,
      },
    ],
    sources: [SRC_BUSHCRAFT101, SRC_SCOUT_KNOTS],
  },
  {
    ...BASE_META,
    id: 'kieng_ba_chan_tripod_treo_ca_inox',
    titleVi: 'Kiềng 3 chân (tripod) treo ca inox trên bếp lửa',
    riskLevel: 'medium',
    difficulty: 2,
    estimatedMinutes: 25,
    summaryVi:
      'Ứng dụng nút ráp cây kiểu ba chân Hướng đạo tạo giá treo vững chãi trên bếp lửa, dễ dàng nâng hạ độ cao ca inox bằng dây điều chỉnh nhiệt độ khi đun sôi nước hoặc nấu ăn.',
    stepsVi: [
      {
        stepNumber: 1,
        titleVi: 'Chọn 3 sào thẳng tương đồng',
        instructionVi:
          'Chọn 3 thanh gỗ/cành cứng chắc dài khoảng 1.4–1.6 m, đường kính 3–4 cm. Đặt 3 thanh nằm song song sát nhau, thanh giữa đảo ngược đầu cho cân bằng trọng tâm.',
      },
      {
        stepNumber: 2,
        titleVi: 'Thắt nút ráp cây kiểu ba chân (tripod lashing)',
        instructionVi:
          'Khởi đầu bằng nút thuyền chài ở một thanh ngoài, luồn số 8 lỏng vừa tay 4–6 vòng qua 3 thanh cách đầu trên khoảng 15 cm. Quấn thắt cổ chai (frapping) 2 vòng giữa mỗi khe rồi kết bằng nút thuyền chài khoá.',
      },
      {
        stepNumber: 3,
        titleVi: 'Dựng vững kiềng và móc dây treo ca',
        instructionVi:
          'Dựng đứng kiềng và mở đều 3 chân cắm chắc đất khoáng thành tam giác đều quanh bếp lửa. Buộc dây dù (hoặc cành treo có ngạnh) rủ thẳng tâm kiềng xuống để móc quai ca inox.',
        safetyNoteVi: 'Kiểm tra độ cháy gần ngọn lửa để dây treo không quá thấp bị đứt làm đổ nước sôi.',
      },
    ],
    safetyChecklistVi: [
      'Đã kéo thử lực nặng bằng tay lên đỉnh kiềng trước khi treo ca chứa nước sôi.',
      'Giữ đoạn dây dù/dây leo phía trên đủ cao tránh bắt lửa trực tiếp gây đổ ca nước.',
    ],
    safetyWarningsVi: [
      'Nguy cơ bỏng nếu dây treo cháy đứt làm lật ca nước sôi; không đứng ngay cạnh phía gió thổi lửa vào dây.',
    ],
    requiredGear: [
      {
        recipeId: 'kieng_ba_chan_tripod_treo_ca_inox',
        gearId: 'dao_gam',
        isSafetyCritical: false,
      },
      {
        recipeId: 'kieng_ba_chan_tripod_treo_ca_inox',
        gearId: 'day_du',
        isSafetyCritical: false,
        noteVi: 'Dùng buộc dây thả móc ca và tăng chỉnh độ cao.',
      },
      {
        recipeId: 'kieng_ba_chan_tripod_treo_ca_inox',
        gearId: 'ca_inox',
        isSafetyCritical: false,
      },
    ],
    requiredTags: [
      {
        recipeId: 'kieng_ba_chan_tripod_treo_ca_inox',
        tagId: 'go_kho_nhom_lua',
        quantityHintVi: '3 thanh dài 1.4–1.6 m thẳng chắc',
        isSafetyCritical: false,
      },
      {
        recipeId: 'kieng_ba_chan_tripod_treo_ca_inox',
        tagId: 'day_leo_deo',
        quantityHintVi: '1 đoạn dài 1.5–2 m để ráp đỉnh kiềng',
        isSafetyCritical: false,
      },
    ],
    sources: [SRC_SCOUT_KNOTS, SRC_BUSHCRAFT101],
  },
  {
    ...BASE_META,
    id: 'khung_ba_lo_cang_da_chien_tre',
    titleVi: 'Khung ba lô và cáng dã chiến từ ống tre nứa',
    riskLevel: 'medium',
    difficulty: 3,
    estimatedMinutes: 45,
    summaryVi:
      'Lắp ghép khung chữ A hoặc khung chữ nhật chịu lực từ ống tre nứa già và nút ráp vuông/chữ X để gùi đồ cồng kềnh hoặc làm cáng vận chuyển vật tư/hỗ trợ di chuyển khẩn cấp.',
    stepsVi: [
      {
        stepNumber: 1,
        titleVi: 'Cắt thanh dọc và thanh ngang theo kích thước',
        instructionVi:
          'Dùng cưa gấp cắt 2 thanh tre già dọc chịu lực (dài 60–70 cm cho ba lô; dài 2 m nếu làm cáng) và 2–4 thanh ngang rộng hơn vai hoặc bề ngang lưng khoảng 5 cm.',
      },
      {
        stepNumber: 2,
        titleVi: 'Liên kết góc bằng nút ráp vuông và giằng chữ X',
        instructionVi:
          'Dùng dây leo dẻo kết hợp dây dù thắt nút ráp vuông chặt tay tại 4 góc nối. Bổ sung 1 thanh chéo giằng giữa bằng nút ráp chữ X để khung không bị vặn xoắn khi mang tải.',
      },
      {
        stepNumber: 3,
        titleVi: 'Tạo quai đeo êm và kiểm thử tải trọng',
        instructionVi:
          'Quấn vải mềm hoặc lót lá/áo tại điểm tiếp xúc vai bằng nút ghế đơn chống siết trượt. Kiểm tra dần bằng bao đồ nặng trước khi đi đường dài hoặc vận chuyển khẩn cấp.',
        safetyNoteVi: 'Nếu vận chuyển nạn nhân nghi chấn thương cột sống, hạn chế di chuyển tự phát và gọi ngay 112 chờ lực lượng chuyên môn.',
      },
    ],
    safetyChecklistVi: [
      'Không có mấu mắt tre sắc hoặc đầu dây thô đâm vào vùng lưng/vai.',
      'Đã kiểm tra mối buộc chịu tải an toàn với vật nặng thử nghiệm trước khi sử dụng.',
    ],
    safetyWarningsVi: [
      'Trường hợp nghi gãy xương sống/cổ, tuyệt đối không tự ý bế hoặc khiêng nạn nhân bằng cáng thô sơ khi chưa được hướng dẫn y tế — ưu tiên gọi 112.',
    ],
    requiredGear: [
      {
        recipeId: 'khung_ba_lo_cang_da_chien_tre',
        gearId: 'cua_gap',
        isSafetyCritical: false,
      },
      {
        recipeId: 'khung_ba_lo_cang_da_chien_tre',
        gearId: 'dao_gam',
        isSafetyCritical: false,
      },
      {
        recipeId: 'khung_ba_lo_cang_da_chien_tre',
        gearId: 'day_du',
        isSafetyCritical: false,
      },
    ],
    requiredTags: [
      {
        recipeId: 'khung_ba_lo_cang_da_chien_tre',
        tagId: 'ong_tre_nua',
        quantityHintVi: '4–6 đoạn ống tre già không nứt',
        isSafetyCritical: false,
      },
      {
        recipeId: 'khung_ba_lo_cang_da_chien_tre',
        tagId: 'day_leo_deo',
        quantityHintVi: '3–4 sợi dây mây dẻo gia cố mối ráp',
        isSafetyCritical: false,
      },
    ],
    sources: [SRC_BUSHCRAFT101, SRC_SCOUT_KNOTS],
  },
  {
    ...BASE_META,
    id: 'moi_noi_quan_day_gia_co_nhua',
    titleVi: 'Mối nối quấn dây gia cố nhựa nóng chảy',
    riskLevel: 'medium',
    difficulty: 2,
    estimatedMinutes: 25,
    summaryVi:
      'Gia cố mối quấn chuôi dụng cụ, đầu cọc hoặc khớp nối khung bằng xơ sợi bền dai kết hợp lớp nhựa cây chống thấm nung chảy nhẹ, ngăn thấm nước mục dây và tăng độ bám chắc.',
    stepsVi: [
      {
        stepNumber: 1,
        titleVi: 'Làm sạch và khía rãnh bề mặt ghép',
        instructionVi:
          'Lau khô hai bề mặt gỗ/tre cần liên kết và khía nhẹ vài rãnh nông bằng dao để sợi quấn bám ma sát, không tuột trượt.',
      },
      {
        stepNumber: 2,
        titleVi: 'Quấn chặt xơ sợi và khoá nút giấu đầu',
        instructionVi:
          'Áp dụng kiểu quấn vấn đơn (whipping) thật đều và chặt tay bằng xơ sợi bền dai, luồn kéo đầu dây ẩn gọn dưới lớp vòng quấn để tránh bung.',
      },
      {
        stepNumber: 3,
        titleVi: 'Phủ mỏng nhựa chống thấm đã làm ấm mềm',
        instructionVi:
          'Hơ mềm mẩu nhựa cây trên viên đá phẳng hoặc đầu que gỗ sát than ấm (tránh bùng lửa cháy khét). Dùng que miết một lớp nhựa mỏng kín kẽ lên bề mặt vòng quấn và chờ nguội cứng hoàn toàn.',
        timerSeconds: 180,
        safetyNoteVi: 'Tuyệt đối không dùng ngón tay trần miết nhựa nóng chảy vì nhựa bám dính gây bỏng sâu.',
      },
    ],
    safetyChecklistVi: [
      'Không nung nhựa trong phòng/lán kín tránh hít khói đặc.',
      'Luôn dùng que gỗ miết nhựa thay vì chạm trực tiếp bằng tay.',
    ],
    safetyWarningsVi: [
      'Nhựa nóng chảy bám chặt vào da gây bỏng độ sâu cao hơn nước sôi; chuẩn bị sẵn nước mát để xử lý sự cố nếu nhỏ giọt.',
    ],
    requiredGear: [
      {
        recipeId: 'moi_noi_quan_day_gia_co_nhua',
        gearId: 'bat_lua',
        isSafetyCritical: false,
        noteVi: 'Dùng tạo nguồn nhiệt nhỏ để làm mềm nhựa (hoặc than ấm từ bếp).',
      },
      {
        recipeId: 'moi_noi_quan_day_gia_co_nhua',
        gearId: 'dao_gam',
        isSafetyCritical: false,
      },
    ],
    requiredTags: [
      {
        recipeId: 'moi_noi_quan_day_gia_co_nhua',
        tagId: 'xo_soi_ben_dai',
        quantityHintVi: '1 bó sợi mảnh dài 1–1.5 m',
        isSafetyCritical: false,
      },
      {
        recipeId: 'moi_noi_quan_day_gia_co_nhua',
        tagId: 'nhua_chong_tham',
        quantityHintVi: '2–3 mẩu nhựa thông/dầu rái khô',
        isSafetyCritical: false,
      },
    ],
    sources: [SRC_BUSHCRAFT101, SRC_SAS_HANDBOOK],
  },

  // ===========================================================================
  // Group 4 — Shelter & Weatherproofing (6 recipes)
  // ===========================================================================
  {
    ...BASE_META,
    id: 'mai_che_nghieng_lean_to_lop_la',
    titleVi: 'Mái che nghiêng 1 mái (lean-to) lợp lá chồng vảy cá',
    riskLevel: 'medium',
    difficulty: 3,
    estimatedMinutes: 60,
    summaryVi:
      'Kết cấu trú ẩn khẩn cấp điển hình trong rừng nhiệt đới: sử dụng đòn ngang buộc vào hai thân cây chắc chắn và giàn kèo nghiêng lợp kín nhiều lớp tàu lá bản rộng chống mưa gió.',
    stepsVi: [
      {
        stepNumber: 1,
        titleVi: 'Chọn vị trí an toàn theo nguyên tắc 5W',
        instructionVi:
          'Kiểm tra phía trên loại trừ cành khô mục dễ gãy (widowmakers). Chọn đất cao ráo, thoát nước tốt, cách lòng suối cạn/đường lũ quét và tránh sát tổ kiến/ong.',
      },
      {
        stepNumber: 2,
        titleVi: 'Buộc đòn ngang và xếp giàn kèo nghiêng 45°',
        instructionVi:
          'Dùng dây dù và nút thuyền chài buộc chặt thanh đòn ngang vào 2 thân cây chắc ở độ cao ngang ngực (quay lưng mái về phía gió/mưa). Gác các thanh kèo nghiêng góc ~45° và đan thêm 3–4 thanh xà ngang bằng dây leo dẻo.',
      },
      {
        stepNumber: 3,
        titleVi: 'Lợp lá từ dưới lên chồng vảy cá',
        instructionVi:
          'Xếp tàu lá chuối rừng/cọ/tếch từ mép dưới cùng đi lên đỉnh mái, mỗi lớp chồng tối thiểu 50% diện tích lớp dưới và gác đè thanh nẹp nhẹ tránh gió tốc ngược mái.',
        safetyNoteVi: 'Kết hợp thêm đệm lá khô cách ẩm dưới nền để hạn chế mất nhiệt khi ngủ.',
      },
    ],
    safetyChecklistVi: [
      'Đã nhìn lên tán cây loại trừ hoàn toàn cành khô gãy lơ lửng (widowmakers).',
      'Vị trí nền cao, không nằm trong rãnh thoát nước mưa hoặc sát suối dễ lũ quét.',
    ],
    safetyWarningsVi: [
      'Không nhóm lửa mở ngay dưới mái lá khô thấp. Nếu tháo dỡ trại sau chuyến đi, rải trả vật liệu về tự nhiên (Leave No Trace).',
    ],
    requiredGear: [
      {
        recipeId: 'mai_che_nghieng_lean_to_lop_la',
        gearId: 'dao_gam',
        isSafetyCritical: false,
      },
      {
        recipeId: 'mai_che_nghieng_lean_to_lop_la',
        gearId: 'day_du',
        isSafetyCritical: false,
      },
    ],
    requiredTags: [
      {
        recipeId: 'mai_che_nghieng_lean_to_lop_la',
        tagId: 'la_ban_to_che_mua',
        quantityHintVi: '20–40 tàu lá lớn tươi không rách',
        isSafetyCritical: false,
      },
      {
        recipeId: 'mai_che_nghieng_lean_to_lop_la',
        tagId: 'day_leo_deo',
        quantityHintVi: '6–8 sợi dài để buộc khung xà ngang',
        isSafetyCritical: false,
      },
    ],
    sources: [SRC_FM2176, SRC_SAS_HANDBOOK],
  },
  {
    ...BASE_META,
    id: 'dem_cach_nhiet_chong_am_mat_dat',
    titleVi: 'Đệm cách nhiệt và chống ẩm mặt đất từ cỏ khô, tàu lá',
    riskLevel: 'low',
    difficulty: 1,
    estimatedMinutes: 25,
    summaryVi:
      'Giải pháp sống còn chống mất nhiệt dẫn truyền (conduction) xuống nền đất lạnh ẩm: đóng khung cố định và chất dày cỏ khô/xơ lá thành lớp đệm tối thiểu 15–20 cm sau khi nén.',
    stepsVi: [
      {
        stepNumber: 1,
        titleVi: 'Dọn phẳng mặt nền và kê gờ chắn lá',
        instructionVi:
          'Loại bỏ sỏi nhọn, cành gai và kiểm tra hang kiến/rắn trên nền lán. Đặt 2 khúc gỗ khô hai bên hông tạo khung chữ nhật rộng hơn vai và dài hơn chiều cao người nằm.',
      },
      {
        stepNumber: 2,
        titleVi: 'Lót lớp đáy lá rộng ngăn hơi ẩm',
        instructionVi:
          'Trải 2 lớp tàu lá bản rộng tươi hoặc khô (kiểm tra đúng loài không độc, tránh lá ráy) kín đáy khung để chặn hơi ẩm đất bốc ngược lên.',
      },
      {
        stepNumber: 3,
        titleVi: 'Chất xơ cỏ khô dày ≥ 35 cm (sau nén còn 15–20 cm)',
        instructionVi:
          'Rải thật tơi cỏ tranh khô, xơ thực vật rụng và lá khô đến độ dày gấp rưỡi cẳng tay (~35–40 cm) rồi nằm thử để kiểm chứng độ dày sau khi nén còn tối thiểu 15–20 cm.',
      },
    ],
    safetyChecklistVi: [
      'Đã giũ kiểm tra côn trùng, rết, bọ cạp trong đống lá khô trước khi trải ngủ.',
      'Đã loại trừ tàu lá độc/ngứa (ráy, lá ngón, trúc đào).',
    ],
    safetyWarningsVi: [
      'Tránh hút thuốc hoặc đặt nến/bếp gần đệm cỏ khô vì tốc độ bén lửa lan rất nhanh.',
    ],
    requiredGear: [
      {
        recipeId: 'dem_cach_nhiet_chong_am_mat_dat',
        gearId: 'dao_gam',
        isSafetyCritical: false,
      },
    ],
    requiredTags: [
      {
        recipeId: 'dem_cach_nhiet_chong_am_mat_dat',
        tagId: 'xo_kho_de_chay',
        quantityHintVi: '3–4 ôm lớn cỏ khô/xơ rụng sạch',
        isSafetyCritical: false,
      },
      {
        recipeId: 'dem_cach_nhiet_chong_am_mat_dat',
        tagId: 'la_ban_to_che_mua',
        quantityHintVi: '6–8 tàu lá rộng làm lớp ngăn ẩm đáy',
        isSafetyCritical: false,
      },
    ],
    sources: [SRC_FM2176, SRC_SAS_HANDBOOK],
  },
  {
    ...BASE_META,
    id: 'cang_bat_chu_a_chong_bao',
    titleVi: 'Căng bạt chữ A (A-frame tarp) chống mưa gió thực địa',
    riskLevel: 'low',
    difficulty: 1,
    estimatedMinutes: 15,
    summaryVi:
      'Dựng mái bạt chữ A đối xứng chắc chắn bằng dây sống mái (ridgeline) và nút học viên hải quân dễ tăng giảm độ căng khi trời mưa ẩm kéo dài.',
    stepsVi: [
      {
        stepNumber: 1,
        titleVi: 'Căng dây sống mái ngang hông–ngực',
        instructionVi:
          'Chọn hai thân cây chắc cách nhau dài hơn chiều dài tấm bạt khoảng 1.5–2 m. Buộc dây dù sống mái bằng nút kéo gỗ hoặc ghế đơn ở một đầu, đầu kia siết căng bằng nút học viên hải quân (taut-line hitch).',
      },
      {
        stepNumber: 2,
        titleVi: 'Khoá tấm bạt cố định vào sống mái',
        instructionVi:
          'Vắt tấm bạt qua sống mái cân xứng hai bên, dùng 2 nút prusik hoặc kẹp cành nhỏ qua lỗ khuyên bạt để bạt không trượt nhăn khi gió giật.',
      },
      {
        stepNumber: 3,
        titleVi: 'Neo cọc góc nghiêng 45° và điều chỉnh thông gió',
        instructionVi:
          'Vót 4–6 cọc gỗ từ nhánh khô vát ngạnh chữ V. Kéo căng đều các góc bạt xuống cọc góc 45° bằng nút tăng giảm, giữ khe thoáng dưới mép đất khoảng 10–15 cm khi trời không bão tạt để giảm ngưng tụ hơi nước.',
      },
    ],
    safetyChecklistVi: [
      'Đã kiểm tra tán cây phía trên không có cành khô mục có thể rơi khi mưa gió.',
      'Đã khoét rãnh thoát nước nhỏ tránh đọng ao nước chảy tràn vào giữa bạt khi trời đổ mưa lớn.',
    ],
    safetyWarningsVi: [
      'Không dựng lều ở đỉnh đồi trọc khi có sấm sét; ưu tiên khu rừng thấp hơn đỉnh và xa cây cao đứng lẻ.',
    ],
    requiredGear: [
      {
        recipeId: 'cang_bat_chu_a_chong_bao',
        gearId: 'tam_bat_nho',
        isSafetyCritical: false,
      },
      {
        recipeId: 'cang_bat_chu_a_chong_bao',
        gearId: 'day_du',
        isSafetyCritical: false,
      },
      {
        recipeId: 'cang_bat_chu_a_chong_bao',
        gearId: 'dao_gam',
        isSafetyCritical: false,
      },
    ],
    requiredTags: [
      {
        recipeId: 'cang_bat_chu_a_chong_bao',
        tagId: 'go_kho_nhom_lua',
        quantityHintVi: '4–6 cành gỗ cứng làm cọc lều',
        isSafetyCritical: false,
      },
    ],
    sources: [SRC_BUSHCRAFT101, SRC_SCOUT_KNOTS],
  },
  {
    ...BASE_META,
    id: 'keo_nhua_cay_bot_than_chong_tham',
    titleVi: 'Keo nhựa cây pha bột than củi trám chống thấm (pine pitch glue)',
    riskLevel: 'medium',
    difficulty: 2,
    estimatedMinutes: 30,
    summaryVi:
      'Chế tạo keo nhiệt dẻo tự nhiên tỉ lệ tham khảo 3 phần nhựa thông/dầu rái : 1 phần bột than củi mịn, giúp giảm độ giòn nứt của nhựa nguyên chất để trám vết nứt gỗ/tre và cố định khớp nối dụng cụ.',
    stepsVi: [
      {
        stepNumber: 1,
        titleVi: 'Nghiền mịn than củi khô và chuẩn bị nhựa',
        instructionVi:
          'Chọn than củi sạch (từ gỗ cứng không độc), đập nghiền thành bột thật mịn không lẫn sỏi. Đong tỉ lệ xấp xỉ 3 phần nhựa khô bẻ nhỏ với 1 phần bột than (có thể giảm dần độ giòn bằng ít xơ cỏ băm nhỏ).',
      },
      {
        stepNumber: 2,
        titleVi: 'Đun chảy chậm trong vật chứa phụ chịu nhiệt',
        instructionVi:
          'Đặt nhựa lên vỏ lon phụ, mảnh gốm hoặc phiến đá phẳng lõm chịu nhiệt đặt sát than hồng (không đặt lửa ngọn lớn làm nhựa bốc cháy). Khuyên KHÔNG nấu nhựa trực tiếp trong ca inox uống nước vì cực kỳ khó tẩy sạch.',
        safetyNoteVi: 'Thực hiện nơi thoáng gió; tránh hít khói đặc.',
      },
      {
        stepNumber: 3,
        titleVi: 'Khuấy đều bột than và bảo quản trên đầu que',
        instructionVi:
          'Khi nhựa tan sệt, đổ từ từ bột than mịn vào khuấy đều đến khi hỗn hợp đen bóng, dẻo quánh. Khi còn ấm vừa phải, quấn vo quanh đầu thanh gỗ để tạo "thanh keo khô" — mỗi lần dùng chỉ cần hơ ấm lại.',
        timerSeconds: 300,
      },
    ],
    safetyChecklistVi: [
      'Dùng vật chứa phụ/phiến đá thay vì ca nấu nước uống chính để tránh bám nhựa khó vệ sinh.',
      'Đã xác nhận nhựa thu thập không phải mủ cây độc.',
    ],
    safetyWarningsVi: [
      'Nhựa đun quá nóng dễ bùng cháy và bám chặt da gây bỏng sâu; luôn có sẵn nắp/đất cát để úp tắt ngay nếu bắt lửa.',
      'Tuyệt đối không dùng keo nhựa cây tự chế để dán vá dụng cụ chứa thức ăn hay đồ uống nóng.',
    ],
    requiredGear: [
      {
        recipeId: 'keo_nhua_cay_bot_than_chong_tham',
        gearId: 'bat_lua',
        isSafetyCritical: false,
      },
      {
        recipeId: 'keo_nhua_cay_bot_than_chong_tham',
        gearId: 'dao_gam',
        isSafetyCritical: false,
        noteVi: 'Tách cạo nhựa và băm nhỏ xơ tăng độ dẻo nếu cần.',
      },
    ],
    requiredTags: [
      {
        recipeId: 'keo_nhua_cay_bot_than_chong_tham',
        tagId: 'nhua_chong_tham',
        quantityHintVi: '3 phần (khoảng 1 nắm tay nhựa khô)',
        isSafetyCritical: false,
      },
      {
        recipeId: 'keo_nhua_cay_bot_than_chong_tham',
        tagId: 'than_hoat_tinh_loc',
        quantityHintVi: '1 phần bột than củi sạch nghiền mịn',
        isSafetyCritical: false,
      },
    ],
    sources: [SRC_BUSHCRAFT101, SRC_SAS_HANDBOOK],
  },
  {
    ...BASE_META,
    id: 'vach_chan_gio_phan_xa_nhiet',
    titleVi: 'Vách chắn gió phản xạ nhiệt sau bếp lửa',
    riskLevel: 'medium',
    difficulty: 2,
    estimatedMinutes: 35,
    summaryVi:
      'Xây dựng bức tường gỗ ngang thấp phía sau bếp lửa đối diện mái lán nhằm cản gió lùa và phản chiếu bức xạ nhiệt trực tiếp về phía chỗ nghỉ vào ban đêm lạnh.',
    stepsVi: [
      {
        stepNumber: 1,
        titleVi: 'Đóng 2 cặp cọc đứng song song',
        instructionVi:
          'Cách bếp lửa khoảng 50–60 cm ở phía đối diện lán ngủ (đảm bảo vách cách lán tối thiểu 1.2–1.5 m), đóng 2 cặp cọc gỗ tươi chắc sâu xuống đất khoảng 25 cm tạo khe rộng 10 cm.',
      },
      {
        stepNumber: 2,
        titleVi: 'Xếp tầng thanh gỗ/ống tre ngang kín gió',
        instructionVi:
          'Xếp chồng 5–7 thanh gỗ ẩm hoặc ống tre đục lỗ thoát khí (tránh ống kín nổ hơi khi nóng!) vào giữa hai hàng cọc đến độ cao ngang thắt lưng khoảng 60–80 cm.',
        safetyNoteVi: 'BẮT BUỘC chẻ/khoan thông đốt mọi gióng tre đặt gần nguồn nhiệt để ngăn nổ áp suất hơi.',
      },
      {
        stepNumber: 3,
        titleVi: 'Trát đất ẩm mặt trong tăng phản xạ và chống cháy',
        instructionVi:
          'Đắp nhẹ lớp đất ẩm/bùn mỏng lên mặt quay về phía lửa (nếu có) để gỗ không bắt cháy và giữ bức xạ nhiệt ấm kéo dài suốt đêm.',
      },
    ],
    safetyChecklistVi: [
      'Khoảng cách từ bếp lửa tới mép lán/túi ngủ đạt tối thiểu 1.2–1.5 m.',
      'Đã đục thông toàn bộ mắt đốt nếu sử dụng ống tre gần vùng bức xạ nhiệt cao.',
    ],
    safetyWarningsVi: [
      'Tre nứa kín đốt đặt sát lửa nóng có thể nổ tung bắn mảnh sắc; không dùng vật liệu dễ cháy như bạt nylon hay lá khô làm vách phản nhiệt.',
    ],
    requiredGear: [
      {
        recipeId: 'vach_chan_gio_phan_xa_nhiet',
        gearId: 'cua_gap',
        isSafetyCritical: false,
      },
      {
        recipeId: 'vach_chan_gio_phan_xa_nhiet',
        gearId: 'dao_gam',
        isSafetyCritical: false,
      },
    ],
    requiredTags: [
      {
        recipeId: 'vach_chan_gio_phan_xa_nhiet',
        tagId: 'go_kho_nhom_lua',
        quantityHintVi: '5–7 thanh gỗ/cành thẳng cỡ cổ tay',
        isSafetyCritical: false,
      },
      {
        recipeId: 'vach_chan_gio_phan_xa_nhiet',
        tagId: 'ong_tre_nua',
        quantityHintVi: 'Có thể xen kẽ tre ĐÃ THÔNG ĐỐT làm vách gió',
        isSafetyCritical: false,
      },
    ],
    sources: [SRC_FM2176, SRC_BUSHCRAFT101],
  },
  {
    ...BASE_META,
    id: 'tam_che_mua_ba_lo_khan_cap_la_lon',
    titleVi: 'Tấm che mưa ba lô và đầu khẩn cấp từ tàu lá lớn',
    riskLevel: 'low',
    difficulty: 1,
    estimatedMinutes: 10,
    summaryVi:
      'Kỹ thuật ghép buộc nhanh 2–3 tàu lá chuối rừng hoặc lá sen bản lớn phủ lên đỉnh ba lô/mũ khi gặp mưa rào bất ngờ giữa đường mòn mà chưa kịp lấy áo mưa.',
    stepsVi: [
      {
        stepNumber: 1,
        titleVi: 'Kiểm tra đúng tàu lá lành an toàn',
        instructionVi:
          'Chọn 2–3 tàu lá chuối rừng/lá sen bản rộng không sâu rách và loại bỏ côn trùng bám ở mặt dưới. Tránh tuyệt đối lá ráy vì nhựa gây ngứa.',
      },
      {
        stepNumber: 2,
        titleVi: 'Xếp phủ chồng ngược lên nóc ba lô',
        instructionVi:
          'Đặt mặt bóng của lá hướng lên trên đón nước mưa. Cuống lá quay hướng lên cao, xếp chồng 2 lá che kín phần khoá kéo và đỉnh ba lô rồi cài chắc bằng dây dù qua quai xách.',
      },
      {
        stepNumber: 3,
        titleVi: 'Điều chỉnh tầm nhìn và gập viền chống rách',
        instructionVi:
          'Dùng dây leo dẻo buộc nhẹ ngang hông giữ lá không bị gió thổi lật. Gấp nhẹ phần rìa trước không che khuất tầm quan sát chân khi bước xuống dốc trơn.',
      },
    ],
    safetyChecklistVi: [
      'Xác nhận không phải lá ráy hoặc loài tiết nhựa độc gây kích ứng da mặt/mắt.',
      'Đã gập lá không chắn tầm nhìn đường đi trơn trượt.',
    ],
    safetyWarningsVi: [
      'Giải pháp tạm thời khi mưa rào ngắn hạn; ưu tiên thay đồ khô và dựng lán nếu có dấu hiệu gió lạnh hạ thân nhiệt.',
    ],
    requiredGear: [
      {
        recipeId: 'tam_che_mua_ba_lo_khan_cap_la_lon',
        gearId: 'day_du',
        isSafetyCritical: false,
      },
    ],
    requiredTags: [
      {
        recipeId: 'tam_che_mua_ba_lo_khan_cap_la_lon',
        tagId: 'la_ban_to_che_mua',
        quantityHintVi: '2–3 tàu lá lớn tươi',
        isSafetyCritical: false,
      },
      {
        recipeId: 'tam_che_mua_ba_lo_khan_cap_la_lon',
        tagId: 'day_leo_deo',
        quantityHintVi: '1–2 sợi mảnh buộc giữ nhẹ quanh ba lô',
        isSafetyCritical: false,
      },
    ],
    sources: [SRC_SAS_HANDBOOK, SRC_FM2176],
  },

  // ===========================================================================
  // Group 5 — Insect Defense & Hygiene (5 recipes)
  // ===========================================================================
  {
    ...BASE_META,
    id: 'bo_thao_moc_hun_khoi_xua_muoi',
    titleVi: 'Bó thảo mộc hun khói xua muỗi đầu gió',
    riskLevel: 'medium',
    difficulty: 1,
    estimatedMinutes: 15,
    summaryVi:
      'Bó chặt thảo mộc thơm không độc (sả, vỏ tràm gió, bạch đàn, hương nhu) quanh lõi xơ khô giúp toả làn khói dịu xua muỗi và dĩn quanh khu vực nghỉ chân thoáng khí.',
    stepsVi: [
      {
        stepNumber: 1,
        titleVi: 'Phối lõi khô và lớp lá tươi ngoài cùng',
        instructionVi:
          'Xác nhận đúng thảo mộc an toàn (lá sả, tràm gió, hương nhu, bạch đàn — tuyệt đối tránh cây độc). Gom một nhúm xơ khô ở giữa làm lõi duy trì cháy âm ỉ, bọc lá thảo mộc hơi ẩm bên ngoài để tạo khói trắng dịu.',
      },
      {
        stepNumber: 2,
        titleVi: 'Quấn bó chặt và châm cháy âm ỉ',
        instructionVi:
          'Buộc chặt bằng 2–3 vòng dây dù/dây sợi tự nhiên quanh gốc bó, chừa đoạn dây giữ khoảng cách. Châm lửa đầu lá đến khi bén hồng rồi phẩy tắt ngọn lửa mở để chỉ còn khói âm ỉ.',
      },
      {
        stepNumber: 3,
        titleVi: 'Đặt đầu gió nơi thoáng khí và canh an toàn',
        instructionVi:
          'Đặt bó trên tảng đá phẳng hoặc vòng đất khoáng cách khu ngồi 1.5–2 m ở hướng đầu gió để khói lướt nhẹ ngang khu vực. Tưới nước dập tắt hoàn toàn trước khi ngủ.',
        timerSeconds: 300,
      },
    ],
    safetyChecklistVi: [
      'Chắc chắn không lẫn lá trúc đào, lá ngón hay cây không rõ loài vào bó hun khói.',
      'Chỉ sử dụng ở không gian hoàn toàn thoáng khí, cách xa lều bạt kín.',
    ],
    safetyWarningsVi: [
      'Hít khói đặc kéo dài gây kích ứng đường hô hấp/mắt, đặc biệt với người hen suyễn. Tuyệt đối không đặt bó khói trong lều kín; gọi 112 nếu khó thở nặng.',
    ],
    requiredGear: [
      {
        recipeId: 'bo_thao_moc_hun_khoi_xua_muoi',
        gearId: 'bat_lua',
        isSafetyCritical: false,
      },
      {
        recipeId: 'bo_thao_moc_hun_khoi_xua_muoi',
        gearId: 'day_du',
        isSafetyCritical: false,
        noteVi: 'Tốt nhất tháo dây dù trước khi lửa cháy tới nút buộc để tránh chảy nhựa nylon.',
      },
    ],
    requiredTags: [
      {
        recipeId: 'bo_thao_moc_hun_khoi_xua_muoi',
        tagId: 'khoi_thao_moc_xua_muoi',
        quantityHintVi: '1 bó lá thảo mộc thơm không độc cỡ cổ tay',
        isSafetyCritical: false,
      },
      {
        recipeId: 'bo_thao_moc_hun_khoi_xua_muoi',
        tagId: 'xo_kho_de_chay',
        quantityHintVi: '1 nhúm nhỏ đặt làm lõi giữ cháy',
        isSafetyCritical: false,
      },
    ],
    sources: [SRC_SAS_HANDBOOK, SRC_FM2176],
  },
  {
    ...BASE_META,
    id: 'tinh_dau_thao_moc_xat_ong_quan',
    titleVi: 'Thảo mộc đập dập xát cổ giày, ống quần chống vắt và muỗi',
    riskLevel: 'low',
    difficulty: 1,
    estimatedMinutes: 10,
    summaryVi:
      'Khai thác tinh dầu tự nhiên trực tiếp từ lá sả, tràm gió, bạch đàn hoặc bạc hà đã xác minh an toàn để thoa ngoài lớp vải cổ giày, gấu quần nhằm giảm muỗi và vắt bám khi đi xuyên rừng ẩm.',
    stepsVi: [
      {
        stepNumber: 1,
        titleVi: 'Xác nhận đúng lá giàu tinh dầu an toàn',
        instructionVi:
          'Vò nhẹ một lá ngửi mùi tinh dầu đặc trưng (chanh sả, tràm khuynh diệp, bạc hà mát). Loại bỏ ngay nếu không chắc loài hoặc có nhựa trắng đục dính tay.',
      },
      {
        stepNumber: 2,
        titleVi: 'Đập dập giải phóng tinh dầu',
        instructionVi:
          'Dùng sống dao găm hoặc cuội sạch đập dập nhẹ bó lá trên tảng đá sạch để tinh dầu tiết ra đều mà không làm nát vụn bẩn.',
      },
      {
        stepNumber: 3,
        titleVi: 'Chà ngoài mép vải giày, tất và ống quần',
        instructionVi:
          'Xát trực tiếp lên cổ giày, viền tất và gấu quần (ưu tiên bôi ngoài vải thay vì thoa diện rộng lên da trần). Lặp lại sau mỗi 60–90 phút hoặc sau khi lội suối.',
      },
    ],
    safetyChecklistVi: [
      'Rửa tay sạch sau khi chà lá; không dụi mắt hay chạm vết thương hở.',
      'Nếu muốn thoa sát da, thử trên vùng cổ tay nhỏ 15 phút để kiểm tra dị ứng.',
    ],
    safetyWarningsVi: [
      'Chỉ dùng ngoài vải/ngoài da — tuyệt đối không tự vắt hoặc chưng cất tinh dầu lá rừng để uống. Nếu dị ứng sưng nề hoặc khó thở, gọi 112.',
    ],
    requiredGear: [
      {
        recipeId: 'tinh_dau_thao_moc_xat_ong_quan',
        gearId: 'dao_gam',
        isSafetyCritical: false,
        noteVi: 'Dùng sống dao đập dập nhẹ lá thơm.',
      },
    ],
    requiredTags: [
      {
        recipeId: 'tinh_dau_thao_moc_xat_ong_quan',
        tagId: 'tinh_dau_xua_con_trung',
        quantityHintVi: '1 nắm lá sả/tràm gió/bạch đàn/bạc hà tươi',
        isSafetyCritical: false,
      },
    ],
    sources: [SRC_SAS_HANDBOOK, SRC_ATP35021],
  },
  {
    ...BASE_META,
    id: 'o_than_khoi_am_i_duoi_vong',
    titleVi: 'Ổ than khói âm ỉ xua dĩn và muỗi dưới võng',
    riskLevel: 'medium',
    difficulty: 2,
    estimatedMinutes: 20,
    summaryVi:
      'Tạo ổ khói nhỏ âm ỉ trên mặt đất khoáng thoáng gió lệch về phía đầu gió dưới khu võng nghỉ trưa/chiều tối để hạn chế đàn dĩn, muỗi rừng hoạt động sát mặt đất.',
    stepsVi: [
      {
        stepNumber: 1,
        titleVi: 'Dọn điểm đất khoáng cách võng an toàn',
        instructionVi:
          'Chọn vùng đất khoáng phẳng cách đáy võng ít nhất 1 m về chiều cao/chiều ngang (chếch đầu gió tránh hun khói trực tiếp vào mặt). Quét sạch lá khô đường kính 1 m.',
      },
      {
        stepNumber: 2,
        titleVi: 'Tạo nền than nhỏ ổn định',
        instructionVi:
          'Nhóm một nhúm củi khô nhỏ cháy đến khi còn vài cục than hồng đều, hạ bớt không để ngọn lửa cao bốc lên.',
      },
      {
        stepNumber: 3,
        titleVi: 'Phủ lá thảo mộc ẩm và dập trước khi ngủ',
        instructionVi:
          'Đặt từng lớp mỏng lá sả/tràm/hương nhu tươi không độc phủ nhẹ lên than hồng để sinh khói dịu đều. Trước khi ngủ sâu ban đêm, BẮT BUỘC tưới nước tắt hẳn ổ than.',
        timerSeconds: 300,
      },
    ],
    safetyChecklistVi: [
      'Ổ than đặt nơi thoáng gió cách đáy võng/bạt tối thiểu 1 m.',
      'Đã cam kết dập tắt hoàn toàn trước khi ngủ để tránh bén cháy võng hoặc ngạt khí.',
    ],
    safetyWarningsVi: [
      'Không bao giờ sử dụng dưới lều/tăng đóng kín (nguy cơ ngạt khí CO và cháy võng sợi tổng hợp). Gọi 112 nếu xảy ra sự cố cháy hoặc ngộ độc khói.',
    ],
    requiredGear: [
      {
        recipeId: 'o_than_khoi_am_i_duoi_vong',
        gearId: 'bat_lua',
        isSafetyCritical: false,
      },
    ],
    requiredTags: [
      {
        recipeId: 'o_than_khoi_am_i_duoi_vong',
        tagId: 'khoi_thao_moc_xua_muoi',
        quantityHintVi: '1 nắm lá thảo mộc tươi không độc',
        isSafetyCritical: false,
      },
      {
        recipeId: 'o_than_khoi_am_i_duoi_vong',
        tagId: 'go_kho_nhom_lua',
        quantityHintVi: '1 nhúm cành khô tạo nền than nhỏ',
        isSafetyCritical: false,
      },
    ],
    sources: [SRC_SAS_HANDBOOK, SRC_FM2176],
  },
  {
    ...BASE_META,
    id: 'vanh_dai_tro_than_chong_kien',
    titleVi: 'Vành đai tro và than củi quanh lều chống kiến, côn trùng bò',
    riskLevel: 'low',
    difficulty: 1,
    estimatedMinutes: 15,
    summaryVi:
      'Sử dụng than củi sạch nghiền thô pha tro bếp đã nguội hoàn toàn rải thành vòng mảnh bao quanh chân lều/khu đặt ba lô giúp làm giảm mật độ kiến và côn trùng bò tiếp cận.',
    stepsVi: [
      {
        stepNumber: 1,
        titleVi: 'Kiểm tra than/tro nguội hoàn toàn',
        instructionVi:
          'Soi đèn pin kiểm tra kỹ bãi bếp cũ và đưa mu bàn tay áp sát để chắc chắn than/tro đã NGUỘI LẠNH 100%, không còn điểm hồng âm ỉ nào.',
        safetyNoteVi: 'Tuyệt đối không rải than còn ấm quanh lều bạt nylon và cỏ khô.',
      },
      {
        stepNumber: 2,
        titleVi: 'Rải vành đai mỏng khép kín quanh chân trại',
        instructionVi:
          'Đập vụn nhẹ than củi khô thành hạt mịn và rải đều thành vòng rộng 5–8 cm, dày khoảng 1 cm xung quanh chu vi ngoài lều (cách mép vải lều 15–20 cm).',
      },
      {
        stepNumber: 3,
        titleVi: 'Dọn dẹp vụn đồ ăn và kiểm tra lại sau mưa',
        instructionVi:
          'Cất kín thức ăn vào túi treo cao khỏi mặt đất vì vành đai tro chỉ hỗ trợ hạn chế chứ không thay thế vệ sinh trại. Rải lại nếu bị mưa trôi.',
      },
    ],
    safetyChecklistVi: [
      'Đã kiểm tra bằng tay xác nhận toàn bộ tro và than củi nguội hẳn trước khi rải quanh lều.',
    ],
    safetyWarningsVi: [
      'Vành đai tro không ngăn được rắn hay động vật lớn; luôn kéo kín khoá lưới lều và dùng đèn pin kiểm tra giày trước khi xỏ.',
    ],
    requiredGear: [
      {
        recipeId: 'vanh_dai_tro_than_chong_kien',
        gearId: 'den_pin',
        isSafetyCritical: false,
        noteVi: 'Quan sát rõ than nguội và tránh đặt chân lều gần ổ kiến/rết ban đêm.',
      },
    ],
    requiredTags: [
      {
        recipeId: 'vanh_dai_tro_than_chong_kien',
        tagId: 'than_hoat_tinh_loc',
        quantityHintVi: '1–2 nắm than củi sạch nguội hoàn toàn đập vụn',
        isSafetyCritical: false,
      },
    ],
    sources: [SRC_SAS_HANDBOOK, SRC_LNT],
  },
  {
    ...BASE_META,
    id: 'co_rua_ca_inox_xo_soi_cat_suoi',
    titleVi: 'Cọ rửa ca inox thực địa bằng xơ sợi và cát suối sạch',
    riskLevel: 'low',
    difficulty: 1,
    estimatedMinutes: 10,
    summaryVi:
      'Làm sạch dầu mỡ và muội than bám đáy ca inox không cần xà phòng hoá học bằng nắm xơ thực vật bền dai kết hợp cát suối mịn, tuân thủ nguyên tắc Leave No Trace cách xa dòng suối 60 m.',
    stepsVi: [
      {
        stepNumber: 1,
        titleVi: 'Mang nước và ca ra xa nguồn nước >= 60 m',
        instructionVi:
          'Múc nước sạch vào bình và di chuyển cách bờ suối, ao, hồ ít nhất 60 m (~200 ft) để thực hiện cọ rửa, tránh làm ô nhiễm nguồn nước tự nhiên.',
      },
      {
        stepNumber: 2,
        titleVi: 'Tạo búi cọ xơ sợi và chà nhẹ với cát mịn',
        instructionVi:
          'Cuộn chặt nắm xơ dừa/sợi vỏ cây bền dai thành búi cọ tròn. Thêm 1 ít nước và 1 nhúm cát suối sạch mịn rồi chà đều lòng trong và đáy ngoài ám khói.',
      },
      {
        stepNumber: 3,
        titleVi: 'Tráng sạch, phơi khô và lọc đổ nước thải',
        instructionVi:
          'Tráng sạch lại bằng nước sạch (hoặc đun sơ nước tráng nếu vừa nấu đồ sống). Lọc bỏ vụn thức ăn mang theo túi rác về, rải đều nước rửa xuống đất xốp cách xa dòng chảy.',
      },
    ],
    safetyChecklistVi: [
      'Đã di chuyển cách nguồn nước tự nhiên tối thiểu 60 m trước khi cọ rửa theo chuẩn Leave No Trace.',
      'Đã tráng sạch hết hạt cát trước khi sử dụng lại để nấu ăn hoặc đun nước uống.',
    ],
    safetyWarningsVi: [
      'Không đổ cặn dầu mỡ hay xà phòng trực tiếp xuống suối; cát quá thô có thể gây trầy xước nhẹ bề mặt inox.',
    ],
    requiredGear: [
      {
        recipeId: 'co_rua_ca_inox_xo_soi_cat_suoi',
        gearId: 'ca_inox',
        isSafetyCritical: false,
      },
      {
        recipeId: 'co_rua_ca_inox_xo_soi_cat_suoi',
        gearId: 'binh_nuoc',
        isSafetyCritical: false,
      },
    ],
    requiredTags: [
      {
        recipeId: 'co_rua_ca_inox_xo_soi_cat_suoi',
        tagId: 'xo_soi_ben_dai',
        quantityHintVi: '1 búi xơ dừa hoặc xơ vỏ sạch',
        isSafetyCritical: false,
      },
      {
        recipeId: 'co_rua_ca_inox_xo_soi_cat_suoi',
        tagId: 'cat_soi_loc_tho',
        quantityHintVi: '1 nhúm cát suối mịn sạch',
        isSafetyCritical: false,
      },
    ],
    sources: [SRC_LNT, SRC_BUSHCRAFT101],
  },

  // ===========================================================================
  // Group 6 — Camp Utensils & Tools (6 recipes)
  // ===========================================================================
  {
    ...BASE_META,
    id: 'dua_kep_gap_than_tre_cat',
    titleVi: 'Đũa và kẹp gắp than từ thanh tre cật',
    riskLevel: 'low',
    difficulty: 1,
    estimatedMinutes: 15,
    summaryVi:
      'Chẻ nhanh đôi đũa ăn sạch và chiếc kẹp gắp than hồng lò xo tự nhiên từ thanh tre cật dẻo, giúp giữ khoảng cách an toàn chống bỏng tay khi xoay thực phẩm hoặc chỉnh củi cháy.',
    stepsVi: [
      {
        stepNumber: 1,
        titleVi: 'Chọn thanh tre cật lành lặn',
        instructionVi:
          'Chọn đoạn tre/nứa sạch không nứt, tách 2 nan nhỏ dài 22–25 cm làm đũa và 1 thanh rộng 2 cm dài 40–50 cm (ưu tiên tre tươi còn độ đàn hồi) làm kẹp than.',
      },
      {
        stepNumber: 2,
        titleVi: 'Vát nhẵn đũa và gập nóng tạo lò xo kẹp than',
        instructionVi:
          'Dùng dao gọt bo tròn các cạnh sắc của đôi đũa rồi tráng nước nóng. Với thanh kẹp than, vót mỏng đều khoảng 5 cm ở chính giữa (chỉ giữ lớp vỏ cật xanh ngoài) rồi hơ ấm nhẹ gần than để uốn gập đôi không gãy.',
      },
      {
        stepNumber: 3,
        titleVi: 'Hoàn thiện ngạnh gắp và kiểm thử độ đàn hồi',
        instructionVi:
          'Vát bằng hai đầu kẹp để ôm chắc viên than/quai ca nóng. Bóp thử nhiều lần kiểm tra lực bung lò xo trước khi dùng thao tác trên lửa.',
      },
    ],
    safetyChecklistVi: [
      'Đã gọt sạch toàn bộ dằm sắc ở đôi đũa trước khi tiếp xúc miệng.',
      'Giữ kẹp gắp than đủ dài (tối thiểu 20 cm sau gập) tránh bỏng mu bàn tay.',
    ],
    safetyWarningsVi: [
      'Không sử dụng kẹp than tươi cháy sém để gắp thức ăn trực tiếp sau khi đã dính tro bẩn.',
    ],
    requiredGear: [
      {
        recipeId: 'dua_kep_gap_than_tre_cat',
        gearId: 'dao_gam',
        isSafetyCritical: false,
      },
    ],
    requiredTags: [
      {
        recipeId: 'dua_kep_gap_than_tre_cat',
        tagId: 'ong_tre_nua',
        quantityHintVi: '1 đoạn tre già/tươi đủ chẻ 2 nan và 1 thanh dài',
        isSafetyCritical: false,
      },
    ],
    sources: [SRC_BUSHCRAFT101, SRC_SAS_HANDBOOK],
  },
  {
    ...BASE_META,
    id: 'ong_thoi_lua_tap_trung_oxy_tre',
    titleVi: 'Ống thổi lửa tập trung oxy từ gióng tre nhỏ',
    riskLevel: 'low',
    difficulty: 1,
    estimatedMinutes: 15,
    summaryVi:
      'Ống thổi gió dài bằng gióng tre nhỏ thông đốt (pocket bellows) giúp đưa luồng oxy mạnh chính xác vào lõi than hồng từ khoảng cách an toàn, tránh bỏng mặt và giảm cay mắt vì khói.',
    stepsVi: [
      {
        stepNumber: 1,
        titleVi: 'Cắt đoạn tre/nứa nhỏ thẳng dài 45–60 cm',
        instructionVi:
          'Chọn nhánh tre hoặc nứa thẳng có đường kính lòng 1.5–2.5 cm, dài vừa đủ để giữ mặt bạn xa tàn lửa và khói bếp.',
      },
      {
        stepNumber: 2,
        titleVi: 'Đục thông toàn bộ mắt đốt bên trong',
        instructionVi:
          'Dùng một que gỗ cứng đầu vát hoặc thanh kim loại thông dọc qua toàn bộ vách ngăn đốt tre cho đến khi thổi thử không khí lướt thông suốt hai đầu.',
      },
      {
        stepNumber: 3,
        titleVi: 'Vát nhẵn miệng thổi và thu hẹp nhẹ đầu phun',
        instructionVi:
          'Mài/vát sạch đầu ngậm miệng chống xước môi. Khi dùng, hít không khí sạch từ bên ngoài bếp trước, sau đó mới áp miệng thổi từng hơi đều nhẹ vào lõi than hồng.',
        safetyNoteVi: 'Tuyệt đối không hít ngược không khí qua ống để tránh sặc khói tro nóng vào phổi.',
      },
    ],
    safetyChecklistVi: [
      'Đã gọt nhẵn xơ dằm sắc tại đầu ống áp vào môi.',
      'Đã thông suốt hoàn toàn các đốt tre tránh nghẽn bật tro vào mặt.',
    ],
    safetyWarningsVi: [
      'Không hít vào khi đang ngậm ống hướng về bếp lửa vì khí CO và bụi than nóng có thể gây bỏng đường thở.',
    ],
    requiredGear: [
      {
        recipeId: 'ong_thoi_lua_tap_trung_oxy_tre',
        gearId: 'dao_gam',
        isSafetyCritical: false,
      },
    ],
    requiredTags: [
      {
        recipeId: 'ong_thoi_lua_tap_trung_oxy_tre',
        tagId: 'ong_tre_nua',
        quantityHintVi: '1 đoạn tre/nứa nhỏ dài 45–60 cm',
        isSafetyCritical: false,
      },
    ],
    sources: [SRC_BUSHCRAFT101, SRC_FM2176],
  },
  {
    ...BASE_META,
    id: 'muoi_khay_dung_giong_tre_che_doi',
    titleVi: 'Muôi và khay đựng thực địa từ gióng tre chẻ đôi',
    riskLevel: 'low',
    difficulty: 2,
    estimatedMinutes: 25,
    summaryVi:
      'Tận dụng đoạn tre già đường kính rộng chẻ dọc thành khay đựng thức ăn, đĩa cắt sạch hoặc muôi múc canh không cần mang thêm bộ đồ ăn nhựa nặng.',
    stepsVi: [
      {
        stepNumber: 1,
        titleVi: 'Cưa chọn gióng tre lành có 2 đốt đầu',
        instructionVi:
          'Chọn đoạn tre già sạch đường kính 8–12 cm giữ kín cả 2 mắt đốt ở hai đầu để tạo thành vách khay tự nhiên giữ chất lỏng không tràn.',
      },
      {
        stepNumber: 2,
        titleVi: 'Bổ dọc theo tỉ lệ 1/3 – 2/3',
        instructionVi:
          'Đặt sống dao/nêm gỗ tách dọc tạo 1 phần khay sâu lòng (2/3) và 1 phần nắp hoặc muôi phụ (1/3). Nếu làm muôi dài, giữ lại một dải cật vươn ra ngoài mắt đốt làm cán cầm.',
      },
      {
        stepNumber: 3,
        titleVi: 'Vát nhẵn cạnh cắt và vệ sinh bằng nước nóng',
        instructionVi:
          'Gọt bỏ toàn bộ màng vụn lụa bên trong và vát tù cạnh sắc quanh vành khay. Rửa sạch và tráng qua nước đun sôi trước khi bày thực phẩm.',
      },
    ],
    safetyChecklistVi: [
      'Các cạnh bổ dọc đã được vát mịn loại bỏ xơ dằm sắc.',
      'Đã vệ sinh sạch bằng nước sôi trước khi tiếp xúc đồ ăn.',
    ],
    safetyWarningsVi: [
      'Khay tre dễ nứt khi phơi lửa gắt hoặc ẩm mốc nếu cất kín khi chưa khô; luôn để nơi thoáng gió và mang theo khi vệ sinh bãi trại.',
    ],
    requiredGear: [
      {
        recipeId: 'muoi_khay_dung_giong_tre_che_doi',
        gearId: 'dao_gam',
        isSafetyCritical: false,
      },
      {
        recipeId: 'muoi_khay_dung_giong_tre_che_doi',
        gearId: 'cua_gap',
        isSafetyCritical: false,
      },
    ],
    requiredTags: [
      {
        recipeId: 'muoi_khay_dung_giong_tre_che_doi',
        tagId: 'ong_tre_nua',
        quantityHintVi: '1 gióng tre già đường kính rộng còn 2 đốt',
        isSafetyCritical: false,
      },
    ],
    sources: [SRC_SAS_HANDBOOK, SRC_LNT],
  },
  {
    ...BASE_META,
    id: 'vi_kep_nuong_tre_tuoi_an_toan',
    titleVi: 'Vỉ kẹp nướng từ tre tươi không độc',
    riskLevel: 'medium',
    difficulty: 2,
    estimatedMinutes: 20,
    summaryVi:
      'Chế tạo vỉ kẹp nướng hai nan đàn hồi từ tre/nứa tươi an toàn đã xác nhận đúng loài, giúp lật thực phẩm đều trên than hồng mà không lo mất mát hay cháy xén thức ăn.',
    stepsVi: [
      {
        stepNumber: 1,
        titleVi: 'Xác minh tuyệt đối đúng tre/nứa tươi không độc',
        instructionVi:
          'Chỉ sử dụng thân tre/nứa tươi xanh quen thuộc (như tre gai, nứa rừng không nhựa lạ). Cắt 1 đoạn dài 60–80 cm chẻ đôi một đầu nhưng để lại khoảng 15 cm cuối nguyên ống làm tay cầm.',
        safetyNoteVi: 'CẤM TUYỆT ĐỐI dùng cành cây có nhựa trắng, lá ngón (Gelsemium elegans), trúc đào (Nerium oleander) hoặc mướp xác (Cerbera odollam) làm vỉ/xiên nướng.',
      },
      {
        stepNumber: 2,
        titleVi: 'Đan các thanh nẹp ngang và ngâm ẩm trước lửa',
        instructionVi:
          'Kẹp thực phẩm vào giữa 2 nan lớn rồi cài 2–3 nan tre ngang mảnh vắt vuông góc tạo khung kẹp chắc. Nhúng nhanh phần đầu kẹp vào nước sạch để hạn chế cháy thành than sớm.',
      },
      {
        stepNumber: 3,
        titleVi: 'Buộc cố định đuôi kẹp bằng dây leo dẻo',
        instructionVi:
          'Dùng dây leo dẻo hoặc nẹp chẻ buộc chốt chặt ngay sát đầu ngoài thực phẩm (vùng xa lửa nhất), giữ khoảng cách tay an toàn khi xoay trở trên nền than hồng không ngọn.',
      },
    ],
    safetyChecklistVi: [
      'Đã xác minh 100% là tre/nứa tươi an toàn — không sử dụng cành gỗ lạ, nhựa trắng đục, trúc đào, lá ngón hay mướp xác.',
      'Đã rửa sạch thân tre và đảm bảo thực phẩm được nướng chín kỹ hoàn toàn bên trong.',
      'Đặt vỉ trên nền than hồng ổn định, không nướng trực tiếp trong ngọn lửa khói đặc.',
    ],
    safetyWarningsVi: [
      'CẢNH BÁO TỬ VONG: Nhiều người gặp ngộ độc cấp tính nặng do dùng cành trúc đào, lá ngón hoặc mướp xác làm xiên/vỉ nướng thực phẩm! Nếu nghi ngộ độc (buồn nôn, tê miệng, chóng mặt, rối loạn nhịp tim), gọi ngay 112 (liên thông 115).',
    ],
    requiredGear: [
      {
        recipeId: 'vi_kep_nuong_tre_tuoi_an_toan',
        gearId: 'dao_gam',
        isSafetyCritical: false,
      },
    ],
    requiredTags: [
      {
        recipeId: 'vi_kep_nuong_tre_tuoi_an_toan',
        tagId: 'ong_tre_nua',
        isSafetyCritical: true,
        quantityHintVi: '1 đoạn tre tươi sạch dài 60–80 cm + vài nan nhỏ',
      },
      {
        recipeId: 'vi_kep_nuong_tre_tuoi_an_toan',
        tagId: 'day_leo_deo',
        quantityHintVi: '1–2 sợi mảnh buộc khoá đầu kẹp (hoặc dùng vòng tre tươi)',
        isSafetyCritical: false,
      },
    ],
    sources: [SRC_SAS_HANDBOOK, SRC_FM2176],
  },
  {
    ...BASE_META,
    id: 'gian_hong_kho_cui_am_canh_bep',
    titleVi: 'Giàn hong khô củi ẩm và xơ bùi nhùi cạnh bếp lửa',
    riskLevel: 'medium',
    difficulty: 2,
    estimatedMinutes: 25,
    summaryVi:
      'Xếp khung giá đỡ chữ A thấp bằng cành gỗ tươi cách bếp một khoảng an toàn để tận dụng nhiệt bức xạ sưởi khô củi mồi ẩm và xơ bùi nhùi trong mùa mưa rừng kéo dài.',
    stepsVi: [
      {
        stepNumber: 1,
        titleVi: 'Cắm khung giá nghiêng cách bếp >= 60–80 cm',
        instructionVi:
          'Cắm hai cặp cọc gỗ tươi vát nhọn nghiêng về phía ngoài bếp lửa ở khoảng cách tối thiểu 60–80 cm từ mép than nóng, tránh tàn lửa bay trúng.',
      },
      {
        stepNumber: 2,
        titleVi: 'Buộc thanh đỡ ngang và xếp củi thưa thoáng khí',
        instructionVi:
          'Buộc 2 thanh ngang bằng dây dù (giữ nút buộc tránh phía đón nhiệt). Xếp củi đã chẻ nhỏ lộ lõi ẩm hướng mặt trong đón bức xạ nhiệt, chừa khe gió thông giữa các thanh.',
      },
      {
        stepNumber: 3,
        titleVi: 'Theo dõi liên tục và lật trở đều',
        instructionVi:
          'Sờ kiểm tra độ ấm của gỗ mỗi 15 phút; nếu thấy mặt gỗ sạm nóng quá mức hoặc bốc khói thì dời giàn ra xa ngay. Không đặt bùi nhùi khô dễ cháy trực tiếp sát mép lửa.',
        safetyNoteVi: 'Tuyệt đối không rời khu vực bếp khi giàn hong củi vẫn đang đặt gần lửa.',
      },
    ],
    safetyChecklistVi: [
      'Khoảng cách tối thiểu 60–80 cm từ mép lửa và có người trực canh liên tục.',
      'Đã xếp củi vững chắc không đổ sập vào đống lửa gây cháy lan.',
    ],
    safetyWarningsVi: [
      'Củi và xơ khô bốc cháy rất nhanh do bức xạ nhiệt âm thầm ngay cả khi không tiếp xúc ngọn lửa mở; luôn thu gọn củi khỏi giàn trước khi đi ngủ.',
    ],
    requiredGear: [
      {
        recipeId: 'gian_hong_kho_cui_am_canh_bep',
        gearId: 'cua_gap',
        isSafetyCritical: false,
      },
      {
        recipeId: 'gian_hong_kho_cui_am_canh_bep',
        gearId: 'dao_gam',
        isSafetyCritical: false,
      },
      {
        recipeId: 'gian_hong_kho_cui_am_canh_bep',
        gearId: 'day_du',
        isSafetyCritical: false,
      },
    ],
    requiredTags: [
      {
        recipeId: 'gian_hong_kho_cui_am_canh_bep',
        tagId: 'go_kho_nhom_lua',
        quantityHintVi: 'Khung cọc + 1 ôm củi ẩm cần hong khô',
        isSafetyCritical: false,
      },
      {
        recipeId: 'gian_hong_kho_cui_am_canh_bep',
        tagId: 'xo_kho_de_chay',
        quantityHintVi: 'Xơ bùi nhùi cần hong ráo (đặt ở xa lửa hơn củi)',
        isSafetyCritical: false,
      },
    ],
    sources: [SRC_BUSHCRAFT101, SRC_SAS_HANDBOOK],
  },
  {
    ...BASE_META,
    id: 'dui_duc_vo_go_cung_dong_coc',
    titleVi: 'Vồ gỗ cứng đóng cọc lều và dùi tách sợi',
    riskLevel: 'low',
    difficulty: 2,
    estimatedMinutes: 25,
    summaryVi:
      'Chế tác vồ gõ gỗ cứng thực địa (bushcraft mallet) kết hợp đầu dùi nhọn phụ trợ để đóng cọc lều, nêm tách gỗ (batoning) và bảo vệ sống lưng dao găm không bị biến dạng.',
    stepsVi: [
      {
        stepNumber: 1,
        titleVi: 'Chọn khúc gỗ cứng chắc không mục rỗng',
        instructionVi:
          'Chọn đoạn gỗ cứng khô đường kính 6–8 cm dài khoảng 30–35 cm. Cưa phẳng hai đầu để mặt gõ vuông góc với thân gỗ, hạn chế trượt lực khi đóng.',
      },
      {
        stepNumber: 2,
        titleVi: 'Khía vai cổ và đẽo tay cầm vừa bàn tay',
        instructionVi:
          'Đánh dấu vị trí cách mặt đáy 14–16 cm (phần đầu gõ). Cắt rãnh vai sâu khoảng 1 cm xung quanh chu vi rồi vót đều phần thân dưới gọn vừa nắm tay cầm thoải mái.',
      },
      {
        stepNumber: 3,
        titleVi: 'Bo tròn cạnh gõ và tận dụng đoạn nhánh phụ làm dùi',
        instructionVi:
          'Vát mép tròn nhẹ quanh mặt đầu gõ (chamfer) để gỗ không tước nứt sớm. Với đoạn gỗ thừa cứng, vát nhọn đầu làm dùi tách thớ sợi xơ hoặc đào lỗ cọc đất cứng.',
      },
    ],
    safetyChecklistVi: [
      'Cố định khúc gỗ trên bệ vững khi vát vai cầm tránh dao trượt về phía chân.',
      'Kiểm tra lại tay cầm không còn dằm sắc gây phồng rộp lòng bàn tay.',
    ],
    safetyWarningsVi: [
      'Không dùng đá hay vật kim loại nặng gõ thẳng lên sống dao khi chẻ gỗ; dùng vồ gỗ giúp tránh vỡ lưỡi dao gây văng mảnh kim loại.',
    ],
    requiredGear: [
      {
        recipeId: 'dui_duc_vo_go_cung_dong_coc',
        gearId: 'dao_gam',
        isSafetyCritical: false,
      },
      {
        recipeId: 'dui_duc_vo_go_cung_dong_coc',
        gearId: 'cua_gap',
        isSafetyCritical: false,
        noteVi: 'Giúp khía vai cổ vồ đều sâu và cắt phẳng mặt gõ.',
      },
    ],
    requiredTags: [
      {
        recipeId: 'dui_duc_vo_go_cung_dong_coc',
        tagId: 'go_kho_nhom_lua',
        quantityHintVi: '1 khúc gỗ cứng khô đường kính 6–8 cm',
        isSafetyCritical: false,
      },
    ],
    sources: [SRC_BUSHCRAFT101, SRC_FM2176],
  },
];
