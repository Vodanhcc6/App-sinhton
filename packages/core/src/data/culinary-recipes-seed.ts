/**
 * Curated seed data for 10 approved `food_spice` culinary & foraging recipes.
 *
 * Synced with `docs/specs/10-culinary-foraging-recipes.md` and canonical contracts
 * in `packages/core/src/index.ts`.
 *
 * Safety invariants enforced on every record:
 * - Rule 1: `status: 'approved'`, `isQuarantined: false`, deterministic static SOPs (no runtime LLM).
 * - Rule 2: `food_spice` camera threshold >= 0.85 + >= 3 physical verification steps (`safetyChecklistVi`).
 * - Rule 3: strict edible whitelist plants ONLY; ZERO wild mushrooms (`fungi`).
 * - Rule 4: lookalike warnings, academic disclaimer, and emergency number `112`.
 * - Rule 5: zero protected/Red Book species.
 * - Rule 6: `isSafetyCritical: true` on all edible tags and critical heating/boiling gear.
 * - Rule 7: `reviewLevel: 'peer_reviewed'`, `reviewedBy`, `reviewedAt`, `sources.length >= 2`, valid `licenseTag`.
 *
 * Note on gear compatibility: recipes never require mutually exclusive ignition tools
 * (e.g. BOTH `bat_lua` and `da_lua`) simultaneously in `requiredGear`.
 */

import type { Recipe } from '../index.js';

const REVIEW_TIMESTAMP = '2026-12-19T14:40:00Z';
const REVIEWER_TEAM = 'app-sinhton-curation-team';
const ACCESS_DATE = '2026-12-19';

const ACADEMIC_DISCLAIMER =
  'Tài liệu học thuật mang tính tham khảo cho đồ án môn học, không thay thế kiểm định chuyên gia thực vật hay y tế.';

export const CULINARY_RECIPES_SEED: Recipe[] = [
  // 1. Thịt/cá cuốn lá lốt kẹp tre nướng than hồng
  {
    id: 'thit_ca_cuon_la_lot_nuong_than',
    titleVi: 'Thịt/cá cuốn lá lốt kẹp tre nướng than hồng',
    category: 'food_spice',
    riskLevel: 'medium',
    difficulty: 2,
    estimatedMinutes: 30,
    summaryVi:
      'Kỹ thuật gói lá nướng than kết hợp lá lốt (Piper sarmentosum: thân thảo bò có mấu phồng, lá hình tim mặt trên xanh bóng, 5 gân chính vòng cung) với sả/gừng/hẹ băm nhuyễn giúp tạo hương ấm hăng cay nhẹ kiểu họ Hồ tiêu, khử tanh thịt cá và giữ ẩm bên trong lớp lá se cháy cạnh.',
    stepsVi: [
      {
        stepNumber: 1,
        titleVi: 'Xác minh lá lốt và sơ chế nguyên liệu thơm',
        instructionVi:
          'Chọn lá lốt bánh tẻ không sâu rách, kiểm tra đủ 5 gân chính vòng cung và mùi thơm ấm đặc trưng khi vò mép lá. Rửa sạch lá lốt, sả (củ trắng ngà mùi chanh) và gừng (ruột vàng nhạt cay ấm) bằng nước sạch; băm nhỏ phần củ sả và gừng (có thể thêm ít lá hẹ có mùi hành–tỏi rõ).',
        timerSeconds: 300,
        safetyNoteVi:
          'Loại bỏ ngay lá leo bám thân gỗ, lá không có gân vòng cung hoặc bất kỳ bộ phận nào tiết nhựa trắng sữa.',
      },
      {
        stepNumber: 2,
        titleVi: 'Ướp nhân và cuốn chặt mặt bóng ra ngoài',
        instructionVi:
          'Trộn thịt hoặc cá đã lọc sạch xương (từ nguồn thực phẩm mang theo/đã kiểm soát) với sả, gừng, hẹ và ít muối. Đặt mặt nhám phía trong áp vào nhân, mặt xanh bóng úp ra ngoài rồi cuốn tròn gọn; ghim nhẹ mép lá bằng cuống lá hoặc tăm tre tươi đã rửa sạch.',
        timerSeconds: 300,
        safetyNoteVi:
          'Không trộn thêm nấm hoang dã hoặc rau dại chưa định danh vào nhân cuốn.',
      },
      {
        stepNumber: 3,
        titleVi: 'Chẻ kẹp tre tươi và chuẩn bị than hồng',
        instructionVi:
          'Chẻ đôi thanh tre tươi sạch dài ~40–50 cm (có thể đặt trực tiếp trên vỉ sạch nếu không có tre), kẹp gọn các cuốn lá lốt và buộc cố định hai đầu bằng lạt tre hoặc dây tự nhiên cách xa vùng lửa. Đợi bếp lửa tàn ngọn thành lớp than hồng đều trước khi nướng.',
        timerSeconds: 300,
        safetyNoteVi:
          'TUYỆT ĐỐI cấm làm kẹp/xiên nướng từ cành trúc đào, lá ngón, mướp xác hoặc bất kỳ cành cây nào có nhựa trắng/nhựa lạ.',
      },
      {
        stepNumber: 4,
        titleVi: 'Nướng chậm cách than và kiểm tra độ chín tâm',
        instructionVi:
          'Giữ kẹp nướng cách than hồng 8–12 cm, trở đều hai mặt mỗi 60–90 giây đến khi lớp lá lốt chuyển xanh sậm, xém cạnh dậy mùi thơm ấm và nhân bên trong chín hoàn toàn, hết màu hồng/đỏ. Nhấc xuống để nguội bớt trước khi ăn.',
        timerSeconds: 600,
        safetyNoteVi:
          'Không ăn nhân còn tái hồng hoặc phần lá cháy thành muội đen. Dập tắt hoàn toàn than hồng bằng nước sau khi dùng.',
      },
    ],
    safetyChecklistVi: [
      'Xác nhận hình thái lá lốt: cây thảo bò mặt đất có mấu phồng, lá hình tim xanh bóng, đúng 5 gân chính vòng cung toả từ cuống và KHÔNG tiết nhựa trắng.',
      'Kiểm tra cảm quan mùi tinh dầu: vò nhẹ mép lá bằng đầu ngón tay ngửi thấy mùi thơm ấm hăng nhẹ họ Hồ tiêu (tuyệt đối KHÔNG nếm sống trước khi xác nhận).',
      'Kiểm tra an toàn nhiệt & vệ sinh: rửa sạch lá, KHÔNG bổ sung nấm hoang dã, chỉ dùng kẹp tre tươi/vật liệu an toàn (cấm trúc đào, lá ngón, mướp xác) và nướng chín hoàn toàn tới tâm.',
    ],
    safetyWarningsVi: [
      'Dễ nhầm với trầu không (Piper betle) hoặc dây họ Hồ tiêu rừng không rõ loài; không dùng nếu lá quá dày giòn, mùi cay gắt khác thường hoặc leo cao bám thân gỗ.',
      'Cấm tuyệt đối dùng cành trúc đào (Nerium oleander), lá ngón (Gelsemium elegans), mướp xác (Cerbera odollam) làm kẹp nướng vì nhựa độc thấm vào thức ăn khi gặp nhiệt.',
      `Không trộn nấm hoang dã (Rule 3). Nếu xuất hiện tê lưỡi, buồn nôn, chóng mặt hoặc khó thở, ngưng ăn ngay và gọi 112. ${ACADEMIC_DISCLAIMER}`,
    ],
    requiredGear: [
      {
        recipeId: 'thit_ca_cuon_la_lot_nuong_than',
        gearId: 'dao_gam',
        isSafetyCritical: false,
        noteVi: 'Sơ chế thịt/cá, băm gia vị và chẻ kẹp tre tươi an toàn.',
      },
      {
        recipeId: 'thit_ca_cuon_la_lot_nuong_than',
        gearId: 'bat_lua',
        isSafetyCritical: true,
        noteVi: 'Tạo nguồn lửa nướng chín kỹ nhân (có thể thay bằng đá lửa ferro rod ngoài thực địa).',
      },
    ],
    requiredTags: [
      {
        recipeId: 'thit_ca_cuon_la_lot_nuong_than',
        tagId: 'la_goi_nuong_an_toan',
        quantityHintVi: '10–15 lá lốt bánh tẻ tươi sạch',
        isSafetyCritical: true,
        substituteHintVi: 'Có thể bọc lót bằng lá sen hoặc lá dứa sạch để nướng vùi tro (không thay thế hương vị lá lốt đặc trưng).',
      },
      {
        recipeId: 'thit_ca_cuon_la_lot_nuong_than',
        tagId: 'gia_vi_thom_an_toan',
        quantityHintVi: '1–2 củ sả tươi, 1 nhánh nhỏ gừng (thêm ít hẹ nếu có)',
        isSafetyCritical: true,
        substituteHintVi: 'Phải đạt độ tin cậy >= 0.85 và hoàn tất checklist 3 bước cho từng loài gia vị.',
      },
      {
        recipeId: 'thit_ca_cuon_la_lot_nuong_than',
        tagId: 'ong_tre_nua',
        quantityHintVi: '1 đoạn tre tươi sạch chẻ đôi làm kẹp nướng',
        isSafetyCritical: false,
        substituteHintVi: 'Có thể nướng trên phiến đá sạch đã hơ khô ráo nếu thiếu tre.',
      },
    ],
    status: 'approved',
    reviewLevel: 'peer_reviewed',
    reviewedBy: REVIEWER_TEAM,
    reviewedAt: REVIEW_TIMESTAMP,
    sources: [
      {
        title: 'Lá lốt – Piper sarmentosum, Piperaceae',
        author: 'Khoa Dược, Đại học Y Dược TP.HCM (mplant)',
        url: 'https://mplant.ump.edu.vn/index.php/la-lot-piper-sarmentosum-piperaceae/',
        licenseTag: 'academic-only',
        accessedAt: ACCESS_DATE,
      },
      {
        title: 'Lá lốt – Wikipedia tiếng Việt',
        author: 'Cộng đồng Wikipedia',
        url: 'https://vi.wikipedia.org/wiki/L%C3%A1_l%E1%BB%91t',
        licenseTag: 'CC-BY-SA',
        accessedAt: ACCESS_DATE,
      },
      {
        title: 'Những cây thuốc và vị thuốc Việt Nam (NXB Y học, 2004)',
        author: 'GS.TS. Đỗ Tất Lợi',
        url: 'https://vi.wikipedia.org/wiki/Nh%E1%BB%AFng_c%C3%A2y_thu%E1%BB%91c_v%C3%A0_v%E1%BB%8B_thu%E1%BB%91c_Vi%E1%BB%87t_Nam',
        licenseTag: 'academic-only',
        accessedAt: ACCESS_DATE,
      },
    ],
    licenseTag: 'self-authored',
    isQuarantined: false,
    createdAt: REVIEW_TIMESTAMP,
    updatedAt: REVIEW_TIMESTAMP,
  },

  // 2. Cá/thịt ướp sả gừng gói lá chuối/lá sen nướng vùi tro
  {
    id: 'ca_uop_sa_gung_goi_la_nuong_tro',
    titleVi: 'Cá/thịt ướp sả gừng gói lá chuối/lá sen nướng vùi tro',
    category: 'food_spice',
    riskLevel: 'medium',
    difficulty: 2,
    estimatedMinutes: 40,
    summaryVi:
      'Lấy cảm hứng từ cá nướng Tây Bắc (Pa pỉnh tộp) và nướng vùi tro đồng bằng: cá/thịt ướp sả chanh đập dập và gừng tươi (có thể điểm ít vỏ mắc khén nướng) tạo vị cay ấm mùi chanh–thảo mộc át tanh, bọc kín bằng lá sen (lá tròn hình khiên cuống giữa có lớp sáp nước) hoặc lá lốt lót trong, vùi dưới lớp tro ấm giúp chín mọng giữ nước.',
    stepsVi: [
      {
        stepNumber: 1,
        titleVi: 'Xác minh lá gói và làm sạch bụi bẩn',
        instructionVi:
          'Xác nhận đúng lá sen (tròn hình khiên, cuống giữa mặt sau, giọt nước lăn trên sáp lá) hoặc lá lốt để lót tiếp xúc trực tiếp với thực phẩm. Rửa sạch lá bằng nước an toàn, hơ sơ qua hơi nóng cạnh bếp lửa 15–20 giây để lá dẻo dai không rách khi gập.',
        timerSeconds: 300,
        safetyNoteVi:
          'Tuyệt đối KHÔNG dùng lá ráy (Alocasia odora) hay môn nước lá hình tim/mũi tên có nhựa gây ngứa cháy họng.',
      },
      {
        stepNumber: 2,
        titleVi: 'Đập dập sả gừng và ướp thực phẩm',
        instructionVi:
          'Cạo vỏ gừng, đập dập gốc sả tươi rồi băm nhỏ cùng ít muối sạch (tuỳ chọn thêm ít vỏ mắc khén rang giã bỏ hạt đen nếu đã xác nhận chuẩn). Nhồi/phủ đều hỗn hợp gia vị vào bụng cá hoặc miếng thịt đã làm sạch, ướp 10 phút cho ngấm hương.',
        timerSeconds: 600,
        safetyNoteVi:
          'Mọi loại cá suối/thịt cần được nấu chín kỹ; tránh trộn nấm hoang dã hoặc lá rừng chưa xác minh.',
      },
      {
        stepNumber: 3,
        titleVi: 'Gói kín 2–3 lớp và buộc chắc',
        instructionVi:
          'Gói thực phẩm trong lớp lá sen/lá lốt sạch phía trong; có thể bọc thêm lớp lá chuối rừng sạch bên ngoài để cách nhiệt chống cháy thủng. Gấp kín mép và buộc bằng lạt tre hoặc xơ sợi an toàn.',
        timerSeconds: 240,
        safetyNoteVi:
          'Đảm bảo gói lá kín khít để tro bụi và nhựa củi không lọt trực tiếp vào thịt cá.',
      },
      {
        stepNumber: 4,
        titleVi: 'Nướng vùi trong tro nóng và kiểm tra chín',
        instructionVi:
          'Chờ củi gỗ cứng cháy hết ngọn thành than hồng phủ tro xám trắng. Khoét rãnh tro ấm, đặt gói lá vào giữa và phủ một lớp tro nóng dày ~3–4 cm kèm ít than nhỏ bên trên. Nướng 20–25 phút tuỳ độ dày; mở kiểm tra thấy thịt cá tách thớ trắng đục/hết màu hồng mới thưởng thức.',
        timerSeconds: 1200,
        safetyNoteVi:
          'Nếu thịt còn tái ở phần sát xương, gói lại nướng thêm 5–8 phút. Tránh chạm tay trần vào gói lá vừa bới khỏi tro.',
      },
    ],
    safetyChecklistVi: [
      'Xác nhận lá gói an toàn: lá sen hình khiên cuống gắn CHÍNH GIỮA mặt sau (có hiệu ứng lá sen chống thấm) hoặc lá lốt 5 gân vòng cung — KHÔNG có khe mũi tên hay nhựa trắng ngứa kiểu cây ráy.',
      'Xác nhận mùi thơm sả–gừng chuẩn (vò nhẹ ngửi rõ mùi chanh sả và cay ấm gừng; KHÔNG nếm sống trước khi kiểm tra).',
      'Kiểm tra củi nướng khô sạch không nhựa độc (cấm trúc đào, lá ngón, mướp xác), ZERO nấm hoang dã và đảm bảo thịt cá chín hoàn toàn tới xương.',
    ],
    safetyWarningsVi: [
      'Cảnh báo nhầm lẫn nghiêm trọng: lá chuối rừng chỉ là vật liệu bọc nhiệt ngoài (craft_only), KHÔNG nhầm với lá ráy (Alocasia odora) hoặc môn trường sinh gây bỏng rát niêm mạc và sưng phù cổ họng.',
      'Tuyệt đối không dùng cành gỗ có nhựa độc làm củi vùi tro vì độc tố phát tán theo khói và hơi nóng.',
      `Nếu có dấu hiệu ngứa rát miệng, nôn ói, tê môi hoặc khó thở, ngưng ngay và gọi cấp cứu 112. ${ACADEMIC_DISCLAIMER}`,
    ],
    requiredGear: [
      {
        recipeId: 'ca_uop_sa_gung_goi_la_nuong_tro',
        gearId: 'dao_gam',
        isSafetyCritical: false,
        noteVi: 'Làm sạch cá/thịt, cạo gừng và cắt cuống lá gói.',
      },
      {
        recipeId: 'ca_uop_sa_gung_goi_la_nuong_tro',
        gearId: 'bat_lua',
        isSafetyCritical: true,
        noteVi: 'Nhóm lửa tạo lớp than hồng và tro ấm nấu chín kỹ (có thể thay bằng đá lửa).',
      },
    ],
    requiredTags: [
      {
        recipeId: 'ca_uop_sa_gung_goi_la_nuong_tro',
        tagId: 'la_goi_nuong_an_toan',
        quantityHintVi: '2–3 tàu lá sen sạch (hoặc 8–10 lá lốt lót trong)',
        isSafetyCritical: true,
        substituteHintVi: 'Trong catalog Phase 1, lá chuối rừng thuộc craft_only; ưu tiên lớp lót trực tiếp bằng lá sen/lá dứa/lá lốt thuộc safe_whitelist.',
      },
      {
        recipeId: 'ca_uop_sa_gung_goi_la_nuong_tro',
        tagId: 'gia_vi_thom_an_toan',
        quantityHintVi: '2 củ sả đập dập + 1 nhánh gừng tươi (tuỳ chọn ít vỏ mắc khén)',
        isSafetyCritical: true,
        substituteHintVi: 'Có thể thêm ngò gai thái nhỏ sau khi cá chín để tăng hương khử tanh.',
      },
      {
        recipeId: 'ca_uop_sa_gung_goi_la_nuong_tro',
        tagId: 'go_kho_nhom_lua',
        quantityHintVi: '1 bó củi gỗ cứng khô không nhựa độc tạo than & tro ấm',
        isSafetyCritical: false,
        substituteHintVi: 'Thu gom cành khô rụng tự nhiên; tránh cành có mủ trắng sữa.',
      },
    ],
    status: 'approved',
    reviewLevel: 'peer_reviewed',
    reviewedBy: REVIEWER_TEAM,
    reviewedAt: REVIEW_TIMESTAMP,
    sources: [
      {
        title: 'Pa pỉnh tộp – Wikipedia tiếng Việt',
        author: 'Cộng đồng Wikipedia',
        url: 'https://vi.wikipedia.org/wiki/Pa_p%E1%BB%89nh_t%E1%BB%99p',
        licenseTag: 'CC-BY-SA',
        accessedAt: ACCESS_DATE,
      },
      {
        title: 'Nelumbo nucifera (lotus leaf culinary wrapping) – Wikipedia',
        author: 'Cộng đồng Wikipedia',
        url: 'https://en.wikipedia.org/wiki/Nelumbo_nucifera',
        licenseTag: 'CC-BY-SA',
        accessedAt: ACCESS_DATE,
      },
      {
        title: 'Cymbopogon citratus – Plants For A Future (PFAF)',
        author: 'PFAF',
        url: 'https://pfaf.org/user/Plant.aspx?LatinName=Cymbopogon+citratus',
        licenseTag: 'CC-BY-NC',
        accessedAt: ACCESS_DATE,
      },
    ],
    licenseTag: 'self-authored',
    isQuarantined: false,
    createdAt: REVIEW_TIMESTAMP,
    updatedAt: REVIEW_TIMESTAMP,
  },

  // 3. Cơm/ngũ cốc om ống tre tươi ủ hương lá dứa
  {
    id: 'com_lam_ong_tre_la_dua_thom',
    titleVi: 'Cơm/ngũ cốc om ống tre tươi ủ hương lá dứa',
    category: 'food_spice',
    riskLevel: 'medium',
    difficulty: 2,
    estimatedMinutes: 50,
    summaryVi:
      'Món cơm lam truyền thống vùng cao Tây Bắc/Tây Nguyên om trong ống tre/nứa tươi còn nguyên một mắt đáy kín, lót và nút miệng bằng lá dứa thơm (Pandanus amaryllifolius: lá dải mềm mép TRƠN hoàn toàn không gai, mùi nếp mới ngọt dịu), tạo hạt cơm dẻo thơm quyện lớp màng tre mỏng tự nhiên.',
    stepsVi: [
      {
        stepNumber: 1,
        titleVi: 'Chọn và làm sạch ống tre/nứa tươi',
        instructionVi:
          'Cắt một gióng tre hoặc nứa bánh tẻ tươi (không quá non dễ cháy thủng, không khô nứt), giữ nguyên 1 mắt đáy kín và hở 1 đầu miệng. Rửa sạch bụi bên trong bằng nước an toàn; kiểm tra không có mốc đen hay côn trùng.',
        timerSeconds: 300,
        safetyNoteVi:
          'Không dùng ống tre khô kín cả hai đầu hoặc bịt cứng tuyệt đối vì áp suất hơi nước có thể gây nổ ống.',
      },
      {
        stepNumber: 2,
        titleVi: 'Xác minh lá dứa thơm và lót lòng ống',
        instructionVi:
          'Kiểm tra kỹ mép và sống lưng lá dứa phải TRƠN NHẴN không gai, vò nhẹ thấy hương nếp/cốm dịu. Rửa sạch 2–3 lá, gấp uốn lót dọc lòng ống tre hoặc vo nhẹ thả xen kẽ với gạo/ngũ cốc đã vo sạch (nước ngâm sạch).',
        timerSeconds: 240,
        safetyNoteVi:
          'Loại bỏ ngay nếu lá có gai nhọn cứng (dứa dại Pandanus tectorius) hoặc mùi hăng lạ.',
      },
      {
        stepNumber: 3,
        titleVi: 'Châm nước sạch và chừa khoảng trống giãn nở',
        instructionVi:
          'Đổ gạo nếp/gạo thường cùng nước sạch ngập mặt gạo khoảng 1–1,5 cm (nhiều hơn nếu gạo tẻ), bắt buộc chừa khoảng trống 3–4 cm từ mặt nước tới miệng ống để gạo nở và thoát hơi. Nút nhẹ miệng ống bằng cuộn lá dứa hoặc lá sen sạch (vẫn hở hơi nhỏ).',
        timerSeconds: 180,
        safetyNoteVi:
          'Ưu tiên dùng nước sạch hoặc nước suối đã đun sôi trước; không bịt chặt bằng vật liệu kín khí không thoát hơi.',
      },
      {
        stepNumber: 4,
        titleVi: 'Nướng xoay đều cạnh than hồng đến khi chín ráo',
        instructionVi:
          'Dựng ống tre nghiêng 45° cạnh đống than hồng (cách ngọn lửa trực tiếp để tránh cháy đứt thành ống). Xoay ống 1/4 vòng mỗi 5–7 phút trong 30–35 phút đến khi vỏ ngoài cháy xém đều, hơi thơm mùi nếp lá dứa bốc mạnh và hết tiếng nước sôi ục. Nhấc xuống nghỉ 5 phút rồi tước vỏ tre mỏng dùng nóng.',
        timerSeconds: 2100,
        safetyNoteVi:
          'Cẩn thận hơi nóng phụt ra khi mở nút lá dứa và cạnh tre chẻ sắc bén. Dập tắt tro lửa trước khi rời trại.',
      },
    ],
    safetyChecklistVi: [
      'Xác nhận lá dứa thơm (Pandanus amaryllifolius): lá xếp xoắn 3 dãy, mép và gân lưng TRƠN NHẴN 100% không gai (khác dứa dại có gai cứng ngược).',
      'Vò nhẹ đầu lá dứa kiểm tra đúng mùi hương nếp/cốm ngọt dịu; KHÔNG nếm sống trước khi xác nhận.',
      'Kiểm tra an toàn nhiệt: ống tre hở 1 đầu chừa khoảng trống thoát hơi ≥ 3 cm (chống nổ), nước sạch không lẫn nấm hoang dã, và lá nút miệng không phải cây có nhựa độc.',
    ],
    safetyWarningsVi: [
      'Cẩn trọng phân biệt lá dứa thơm với dứa dại ven biển/rừng (Pandanus tectorius) có gai nhọn cứa tay, và tránh các cây lá dải họ Huệ/Thủy tiên không có mùi nếp thơm.',
      'Không bịt kín hai đầu ống tre trên lửa lớn vì nguy cơ nổ hơi bắn nước sôi gây bỏng nặng.',
      `Nếu có dấu hiệu dị ứng, tê rát miệng hoặc buồn nôn sau bữa ăn, ngưng ngay và gọi 112. ${ACADEMIC_DISCLAIMER}`,
    ],
    requiredGear: [
      {
        recipeId: 'com_lam_ong_tre_la_dua_thom',
        gearId: 'cua_gap',
        isSafetyCritical: false,
        noteVi: 'Cắt ngang gióng tre/nứa tươi gọn gàng không bị nứt dọc.',
      },
      {
        recipeId: 'com_lam_ong_tre_la_dua_thom',
        gearId: 'bat_lua',
        isSafetyCritical: true,
        noteVi: 'Tạo nguồn than hồng nướng chín kỹ cơm lam (có thể thay bằng đá lửa).',
      },
    ],
    requiredTags: [
      {
        recipeId: 'com_lam_ong_tre_la_dua_thom',
        tagId: 'gia_vi_thom_an_toan',
        quantityHintVi: '2–3 lá dứa thơm tươi (rửa sạch, vò nhẹ dậy hương)',
        isSafetyCritical: true,
        substituteHintVi: 'Bắt buộc thuộc whitelist và hoàn tất checklist 3 bước (confidence >= 0.85 khi quét).',
      },
      {
        recipeId: 'com_lam_ong_tre_la_dua_thom',
        tagId: 'la_goi_nuong_an_toan',
        quantityHintVi: '1 lá dứa hoặc mảnh lá sen sạch làm nút đậy thoáng hơi',
        isSafetyCritical: true,
        substituteHintVi: 'Không thay bằng lá không rõ danh tính hoặc lá có nhựa trắng/ngứa.',
      },
      {
        recipeId: 'com_lam_ong_tre_la_dua_thom',
        tagId: 'ong_tre_nua',
        quantityHintVi: '1 gióng tre/nứa tươi dài ~30–40 cm, đường kính 4–6 cm, còn 1 mắt đáy',
        isSafetyCritical: false,
        substituteHintVi: 'Nếu không có ống tre tươi sạch, nấu cơm trực tiếp trong ca inox với lá dứa.',
      },
    ],
    status: 'approved',
    reviewLevel: 'peer_reviewed',
    reviewedBy: REVIEWER_TEAM,
    reviewedAt: REVIEW_TIMESTAMP,
    sources: [
      {
        title: 'Cơm lam – Wikipedia tiếng Việt',
        author: 'Cộng đồng Wikipedia',
        url: 'https://vi.wikipedia.org/wiki/C%C6%A1m_lam',
        licenseTag: 'CC-BY-SA',
        accessedAt: ACCESS_DATE,
      },
      {
        title: 'Dứa thơm (Pandanus amaryllifolius) – Wikipedia tiếng Việt',
        author: 'Cộng đồng Wikipedia',
        url: 'https://vi.wikipedia.org/wiki/D%E1%BB%A9a_th%C6%A1m',
        licenseTag: 'CC-BY-SA',
        accessedAt: ACCESS_DATE,
      },
      {
        title: 'Cây cỏ Việt Nam (3 tập, NXB Trẻ, 2003)',
        author: 'GS. Phạm Hoàng Hộ',
        licenseTag: 'academic-only',
        accessedAt: ACCESS_DATE,
      },
    ],
    licenseTag: 'self-authored',
    isQuarantined: false,
    createdAt: REVIEW_TIMESTAMP,
    updatedAt: REVIEW_TIMESTAMP,
  },

  // 4. Muối chấm rừng Tây Bắc (mắc khén, màng tang, ngò gai, lá chanh chúc nướng thơm)
  {
    id: 'muoi_cham_mac_khen_mang_tang_nuong',
    titleVi: 'Muối chấm rừng Tây Bắc (mắc khén, màng tang, ngò gai, lá chanh chúc nướng thơm)',
    category: 'food_spice',
    riskLevel: 'high',
    difficulty: 1,
    estimatedMinutes: 15,
    summaryVi:
      'Gia vị chấm lấy cảm hứng từ chẩm chéo Tây Bắc: vỏ quả mắc khén (Zanthoxylum rhetsa, vị cay tê ấm mùi vỏ quýt–thông rừng), quả màng tang (Litsea cubeba, thơm nồng chanh sả), lá chanh chúc (Citrus hystrix, cuống lá kép đôi hình số 8) và lá ngò gai (Eryngium foetidum, hoa thị mép răng cưa mềm) hong/rang khô nhẹ rồi giã cùng muối sạch.',
    stepsVi: [
      {
        stepNumber: 1,
        titleVi: 'Đối chiếu nghiêm ngặt từng loài gia vị',
        instructionVi:
          'Chỉ dùng phần VỎ QUẢ mắc khén (nứt lộ 1 hạt đen bóng bên trong — TÁCH BỎ hạt đen vô vị/cứng), quả màng tang nhỏ chùm có mùi chanh sả mạnh, lá chanh chúc hình số 8 dày bóng và lá ngò gai hoa thị có mùi ngò rõ.',
        timerSeconds: 240,
        safetyNoteVi:
          'Món ít xử lý nhiệt kéo dài (riskLevel: high): tuyệt đối loại bỏ mọi quả rừng nhỏ không mùi chanh/vỏ cam hoặc lá họ Hoa tán thân cao rỗng.',
      },
      {
        stepNumber: 2,
        titleVi: 'Rang/hong khô nhẹ cho dậy tinh dầu',
        instructionVi:
          'Cho mắc khén và màng tang lượng ít (khoảng 1/2 thìa cà phê mỗi loại) vào đáy ca inox khô hoặc gói lá sạch hong cạnh than ấm 2–3 phút, lắc đều tránh cháy khét đắng. Hơ sơ lá chanh chúc (đã xé bỏ gân giữa) cho héo thơm.',
        timerSeconds: 180,
        safetyNoteVi:
          'Dùng kẹp an toàn giữ vật dụng nóng; không dùng nhánh cây có nhựa độc để kẹp/đảo gia vị.',
      },
      {
        stepNumber: 3,
        titleVi: 'Rửa sạch bề mặt giã và phối trộn với muối',
        instructionVi:
          'Rửa sạch bề mặt đá phẳng khô ráo (đã hơ ấm tiệt trùng) và ngò gai bằng nước sạch. Giã nhỏ vỏ mắc khén, quả màng tang đã tách hạt cùng 1 thìa muối hạt sạch, sau đó thêm lá chanh chúc và ngò gai thái mịn giã dập nhẹ cho quyện tinh dầu.',
        timerSeconds: 300,
        safetyNoteVi:
          'Không trộn thêm nấm khô, rễ củ lạ hay ớt/hạt rừng chưa nhận diện được.',
      },
      {
        stepNumber: 4,
        titleVi: 'Thử liều nhỏ và bảo quản khô ráo',
        instructionVi:
          'Nếm thử một lượng rất nhỏ ở đầu đũa khi đã chắc chắn đúng đủ 4 nguyên liệu (vị mặn, thơm nồng chanh sả, tê nhẹ đầu lưỡi). Dùng chấm kèm thực phẩm đã nấu chín kỹ; giữ kín phần còn lại nơi khô sạch trong ngày.',
        timerSeconds: 180,
        safetyNoteVi:
          'Dừng ngay nếu thấy đắng gắt bất thường, tê lan rộng cả họng hoặc rát bỏng niêm mạc.',
      },
    ],
    safetyChecklistVi: [
      'Xác nhận đủ hình thái: lá chanh chúc có eo kép hình số 8 dày bóng, lá ngò gai xếp hoa thị sát đất răng cưa mềm, quả màng tang nhỏ chùm và mắc khén tách lấy đúng vỏ quả (bỏ hạt đen).',
      'Kiểm tra cảm quan mùi tinh dầu từng loại: màng tang thơm chanh sả nồng, mắc khén thơm vỏ cam/quýt tê nhẹ, ngò gai thơm mùi tàu rõ, lá chanh chúc thơm chanh sần mạnh (KHÔNG dùng nếu có mùi hắc/lạ).',
      'Vệ sinh & phòng rủi ro cao: rửa sạch ngò gai bằng nước an toàn, bề mặt giã sạch hơ lửa, hong nóng diệt ẩm, ZERO nấm hoang dã và dùng liều gia vị nhỏ.',
    ],
    safetyWarningsVi: [
      'CẢNH BÁO RỦI RO CAO: Món chấm xử lý nhiệt ngắn — tuyệt đối không dùng quả rừng lạ họ Long não hay cây gai chưa định danh thay thế màng tang/mắc khén vì nguy cơ chứa alkaloid độc.',
      'Tránh nhầm ngò gai với các loài họ Hoa tán độc (nhất là cây thân cao có đốm tím trên thân rỗng hoặc mùi hôi lạ).',
      `Nếu xảy ra tê cứng miệng lưỡi lan rộng, buồn nôn, đau bụng hoặc choáng váng, ngưng ăn ngay và gọi 112. ${ACADEMIC_DISCLAIMER}`,
    ],
    requiredGear: [
      {
        recipeId: 'muoi_cham_mac_khen_mang_tang_nuong',
        gearId: 'bat_lua',
        isSafetyCritical: true,
        noteVi: 'Tạo nhiệt rang/hong khô nhẹ diệt ẩm và làm dậy tinh dầu (có thể thay bằng đá lửa).',
      },
      {
        recipeId: 'muoi_cham_mac_khen_mang_tang_nuong',
        gearId: 'dao_gam',
        isSafetyCritical: false,
        noteVi: 'Tước gân lá chanh chúc và thái nhỏ lá ngò gai sạch.',
      },
    ],
    requiredTags: [
      {
        recipeId: 'muoi_cham_mac_khen_mang_tang_nuong',
        tagId: 'gia_vi_thom_an_toan',
        quantityHintVi: 'Ít vỏ quả mắc khén, quả màng tang, 1–2 lá chanh chúc và 2–3 lá ngò gai',
        isSafetyCritical: true,
        substituteHintVi: 'Bắt buộc độ tin cậy >= 0.85 và checklist 3 bước cho TỪNG loại gia vị trước khi trộn chung.',
      },
    ],
    status: 'approved',
    reviewLevel: 'peer_reviewed',
    reviewedBy: REVIEWER_TEAM,
    reviewedAt: REVIEW_TIMESTAMP,
    sources: [
      {
        title: 'Chẩm chéo – Wikipedia tiếng Việt',
        author: 'Cộng đồng Wikipedia',
        url: 'https://vi.wikipedia.org/wiki/Ch%E1%BA%A9m_ch%C3%A9o',
        licenseTag: 'CC-BY-SA',
        accessedAt: ACCESS_DATE,
      },
      {
        title: 'Cây Mắc khén (Zanthoxylum rhetsa) nguồn dược liệu quý',
        author: 'Viện Hàn lâm KH&CN Việt Nam (VAST)',
        url: 'https://vast.gov.vn/tin-chi-tiet/-/chi-tiet/cay-mac-khen-zanthoxylum-rhetsa-nguon-duoc-lieu-quy-85803-403.html',
        licenseTag: 'academic-only',
        accessedAt: ACCESS_DATE,
      },
      {
        title: 'Màng tang – Wikipedia tiếng Việt',
        author: 'Cộng đồng Wikipedia',
        url: 'https://vi.wikipedia.org/wiki/M%C3%A0ng_tang',
        licenseTag: 'CC-BY-SA',
        accessedAt: ACCESS_DATE,
      },
      {
        title: 'Chanh Thái (Citrus hystrix) – Wikipedia tiếng Việt',
        author: 'Cộng đồng Wikipedia',
        url: 'https://vi.wikipedia.org/wiki/Chanh_Th%C3%A1i',
        licenseTag: 'CC-BY-SA',
        accessedAt: ACCESS_DATE,
      },
    ],
    licenseTag: 'self-authored',
    isQuarantined: false,
    createdAt: REVIEW_TIMESTAMP,
    updatedAt: REVIEW_TIMESTAMP,
  },

  // 5. Canh chua dã ngoại khử tanh từ vị chua tự nhiên (me/khế/bụp giấm) + sả + ngò gai
  {
    id: 'canh_chua_da_ngoai_khu_tanh_ca_inox',
    titleVi: 'Canh chua dã ngoại khử tanh từ vị chua tự nhiên (me/khế/bụp giấm) + sả + ngò gai',
    category: 'food_spice',
    riskLevel: 'high',
    difficulty: 2,
    estimatedMinutes: 30,
    summaryVi:
      'Nồi canh chua nấu sôi trong ca inox giúp khử mùi tanh cá/thịt dã ngoại nhờ axit hữu cơ tự nhiên từ cơm quả me nâu dẻo (Tamarindus indica), quả khế 5 múi sao (Averrhoa carambola — CẤM người bệnh thận) hoặc đài hoa bụp giấm đỏ mọng (Hibiscus sabdariffa), kết hợp gốc sả đập dập và lá ngò gai thơm thanh.',
    stepsVi: [
      {
        stepNumber: 1,
        titleVi: 'Sơ chế nguyên liệu chua và tiền sử sức khoẻ nhóm',
        instructionVi:
          'Xác minh chắc chắn nguồn tạo chua: cơm me nâu dẻo (bỏ vỏ đậu cứng), lát khế chín 5 múi ngôi sao hoặc đài hoa bụp giấm đỏ (bỏ quả nang có lông/hạt). Rửa sạch sả, ngò gai (và lượng nhỏ rau má/diếp cá nếu có).',
        timerSeconds: 300,
        safetyNoteVi:
          'BẮT BUỘC kiểm tra trước: nếu thành viên có bệnh thận mạn hoặc suy giảm chức năng thận, TUYỆT ĐỐI KHÔNG dùng khế (caramboxin/oxalat).',
      },
      {
        stepNumber: 2,
        titleVi: 'Đun sôi tiệt trùng nước suối trong ca inox',
        instructionVi:
          'Đổ nước đã lọc cặn thô vào ca inox, đặt vững trên kiềng đá/kiềng tre ướt xa lửa trực tiếp và đun sôi sùng sục tối thiểu 3 phút (180 giây) để khử khuẩn hoàn toàn trước khi cho nguyên liệu.',
        timerSeconds: 180,
        safetyNoteVi:
          'Không bỏ qua bước đun sôi 3 phút với nguồn nước tự nhiên; không dùng bình nhựa hay cốc nhôm mỏng tráng sơn.',
      },
      {
        stepNumber: 3,
        titleVi: 'Nấu nước dùng chua với sả và thực phẩm chính',
        instructionVi:
          'Thả gốc sả đập dập cùng cốt me đã dằm (hoặc lát khế / đài bụp giấm đỏ) và cá/thịt đã làm sạch vào nồi sôi. Đun sôi nhẹ 10–15 phút đến khi thịt cá chín hoàn toàn tới tâm, vớt bọt sạch và nêm ít muối.',
        timerSeconds: 900,
        safetyNoteVi:
          'Tuyệt đối không cho nấm hoang dã vào nồi canh chua. Đảm bảo thịt/cá không còn hồng tái.',
      },
      {
        stepNumber: 4,
        titleVi: 'Thả ngò gai (và rau chín) đun sôi lại trước khi dùng',
        instructionVi:
          'Thả lá ngò gai thái nhỏ (cùng lá rau má/diếp cá nếu dùng — luôn đảm bảo nấu chín kỹ không ăn sống), đun sôi lại 1–2 phút rồi nhấc khỏi bếp bằng kẹp/vải cách nhiệt. Uống nước canh nóng ấm.',
        timerSeconds: 120,
        safetyNoteVi:
          'Nấu chín rau mọc sát đất ẩm để loại bỏ nguy cơ ký sinh trùng và vi khuẩn đường ruột.',
      },
    ],
    safetyChecklistVi: [
      'Xác nhận hình thái nguồn chua: quả me nâu dẻo trong vỏ đậu giòn (KHÔNG hắc đen kiểu Senna), quả khế 5 múi sao (kiểm tra cả nhóm không bị bệnh thận!) hoặc đài hoa bụp giấm đỏ mọng dày (KHÔNG có nhựa trắng).',
      'Xác nhận cảm quan mùi: sả có mùi chanh rõ, ngò gai có mùi mùi tàu đặc trưng (nếu thêm rau má phải thấy khe khuyết hình thận khác cỏ đồng tiền; nếu thêm diếp cá phải rõ mùi tanh cá).',
      'An toàn nhiệt & vệ sinh: đun sôi nước tự nhiên >= 3 phút trong ca inox, nấu chín kỹ 100% cá/thịt/rau và ZERO nấm hoang dã.',
    ],
    safetyWarningsVi: [
      'CẢNH BÁO Y KHOA QUAN TRỌNG: Quả khế (Averrhoa carambola) chứa độc tố thần kinh caramboxin và axit oxalic — TUYỆT ĐỐI CẤM dùng cho người mắc bệnh thận mạn hoặc suy giảm chức năng thận.',
      'Tránh nhầm quả me với các loài họ Đậu quả độc (Senna spp.) và tránh nhầm bụp giấm với hoa cảnh có nhựa trắng độc (trúc đào).',
      `Không tự thêm nấm hoang dã (Rule 3). Nếu bị nôn mửa, nấc cụt kéo dài, lú lẫn, tê rát miệng hoặc co giật, ngưng ngay và gọi 112. ${ACADEMIC_DISCLAIMER}`,
    ],
    requiredGear: [
      {
        recipeId: 'canh_chua_da_ngoai_khu_tanh_ca_inox',
        gearId: 'ca_inox',
        isSafetyCritical: true,
        noteVi: 'Bắt buộc đun sôi tiệt trùng nước suối >= 3 phút và nấu chín kỹ thực phẩm.',
      },
      {
        recipeId: 'canh_chua_da_ngoai_khu_tanh_ca_inox',
        gearId: 'bat_lua',
        isSafetyCritical: true,
        noteVi: 'Nguồn nhiệt đun sôi bền (có thể thay bằng đá lửa ferro rod ngoài thực địa).',
      },
      {
        recipeId: 'canh_chua_da_ngoai_khu_tanh_ca_inox',
        gearId: 'dao_gam',
        isSafetyCritical: false,
        noteVi: 'Sơ chế khế/đài bụp giấm, sả và ngò gai.',
      },
    ],
    requiredTags: [
      {
        recipeId: 'canh_chua_da_ngoai_khu_tanh_ca_inox',
        tagId: 'vi_chua_tu_nhien_an_toan',
        quantityHintVi: '2–3 múi cơm me chín, hoặc 1 quả khế chua nhỏ, hoặc 3–4 đài bụp giấm đỏ',
        isSafetyCritical: true,
        substituteHintVi: 'Ưu tiên me/bụp giấm khi trong nhóm có người tiền sử bệnh thận (tránh khế).',
      },
      {
        recipeId: 'canh_chua_da_ngoai_khu_tanh_ca_inox',
        tagId: 'gia_vi_thom_an_toan',
        quantityHintVi: '1–2 củ sả đập dập + 3–4 lá ngò gai (tuỳ chọn ít rau má/diếp cá nấu chín)',
        isSafetyCritical: true,
        substituteHintVi: 'Phải đạt độ tin cậy >= 0.85 và hoàn tất checklist 3 bước cho từng nguyên liệu.',
      },
    ],
    status: 'approved',
    reviewLevel: 'peer_reviewed',
    reviewedBy: REVIEWER_TEAM,
    reviewedAt: REVIEW_TIMESTAMP,
    sources: [
      {
        title: 'Me (Tamarindus indica) – Wikipedia tiếng Việt',
        author: 'Cộng đồng Wikipedia',
        url: 'https://vi.wikipedia.org/wiki/Me',
        licenseTag: 'CC-BY-SA',
        accessedAt: ACCESS_DATE,
      },
      {
        title: 'Mùi tàu (Eryngium foetidum) – Wikipedia tiếng Việt',
        author: 'Cộng đồng Wikipedia',
        url: 'https://vi.wikipedia.org/wiki/M%C3%B9i_t%C3%A0u',
        licenseTag: 'CC-BY-SA',
        accessedAt: ACCESS_DATE,
      },
      {
        title: 'Mechanisms of star fruit (Averrhoa carambola) toxicity: A mini-review',
        author: 'PubMed / NCBI',
        url: 'https://pubmed.ncbi.nlm.nih.gov/32966829/',
        licenseTag: 'academic-only',
        accessedAt: ACCESS_DATE,
      },
      {
        title: 'Bụp giấm (Hibiscus sabdariffa) – Wikipedia tiếng Việt',
        author: 'Cộng đồng Wikipedia',
        url: 'https://vi.wikipedia.org/wiki/B%E1%BB%A5p_gi%E1%BA%A5m',
        licenseTag: 'CC-BY-SA',
        accessedAt: ACCESS_DATE,
      },
    ],
    licenseTag: 'self-authored',
    isQuarantined: false,
    createdAt: REVIEW_TIMESTAMP,
    updatedAt: REVIEW_TIMESTAMP,
  },

  // 6. Trà nóng sả - gừng - vỏ quế/lá chanh làm ấm cơ thể sau mưa lạnh
  {
    id: 'tra_sa_gung_que_am_nguoi_mua_rung',
    titleVi: 'Trà nóng sả - gừng - vỏ quế/lá chanh làm ấm cơ thể sau mưa lạnh',
    category: 'food_spice',
    riskLevel: 'medium',
    difficulty: 1,
    estimatedMinutes: 20,
    summaryVi:
      'Thức uống ấm áp chống hạ thân nhiệt nhẹ sau mưa rừng: phối hợp gốc sả tươi (mùi chanh citral), gừng tươi (cay ấm gingerol), mảnh nhỏ vỏ quế (Cinnamomum cassia, mùi ngọt ấm cinnamaldehyde từ lá 3 gân rõ) và tuỳ chọn 1 lá chanh chúc (eo lá số 8) hãm trong nước đã đun sôi kỹ bằng ca inox.',
    stepsVi: [
      {
        stepNumber: 1,
        titleVi: 'Kiểm tra và sơ chế thảo mộc',
        instructionVi:
          'Rửa sạch 1 củ sả đập dập cắt khúc, 4–5 lát gừng tươi cạo vỏ, 1 mảnh nhỏ vỏ quế sạch (~2–3 cm, thu từ cành rụng/nguồn chuẩn — không bóc khoanh vỏ cây sống) và tuỳ chọn 1 lá chanh chúc xé bỏ gân giữa.',
        timerSeconds: 240,
        safetyNoteVi:
          'Chỉ dùng lượng nhỏ vỏ quế và không tự chưng cất tinh dầu sả/quế để uống trực tiếp.',
      },
      {
        stepNumber: 2,
        titleVi: 'Đun sôi nước tiệt trùng >= 3 phút',
        instructionVi:
          'Đổ ~400–500 ml nước đã lọc thô vào ca inox, đun sôi sùng sục ít nhất 3 phút (180 giây) trên củi khô sạch để loại bỏ mầm bệnh trong nước mưa/nước suối.',
        timerSeconds: 180,
        safetyNoteVi:
          'Luôn kê vững ca inox trên mặt phẳng ổn định để tránh đổ nước sôi gây bỏng giữa trời lạnh.',
      },
      {
        stepNumber: 3,
        titleVi: 'Sắc nhẹ sả – gừng – vỏ quế',
        instructionVi:
          'Thả sả, gừng và mảnh quế vào ca nước sôi, hạ lửa nhỏ âm ỉ 5–7 phút đến khi nước chuyển màu vàng nhạt óng thơm mùi chanh–cay–ngọt ấm.',
        timerSeconds: 420,
        safetyNoteVi:
          'Dùng cành gỗ khô sạch không nhựa độc (tuyệt đối không khuấy bằng que trúc đào, lá ngón, mướp xác).',
      },
      {
        stepNumber: 4,
        titleVi: 'Hãm lá chanh chúc và uống ấm từ từ',
        instructionVi:
          'Nhấc ca khỏi lửa bằng vải/găng cách nhiệt, thả 1 lá chanh chúc (nếu có) đậy kín hãm thêm 3 phút rồi để nguội xuống nhiệt độ ấm dễ uống. Nhấp từng ngụm nhỏ kết hợp thay đồ khô.',
        timerSeconds: 180,
        safetyNoteVi:
          'Uống nóng quá có thể gây bỏng miệng. Trà ấm chỉ hỗ trợ làm ấm — không thay thế xử trí cấp cứu khi hạ thân nhiệt nặng.',
      },
    ],
    safetyChecklistVi: [
      'Xác nhận hình thái: gốc sả có bẹ trắng ngà phình củ (khác cỏ tranh), củ gừng ruột vàng nhạt xơ thơm, vỏ quế lấy từ cây lá 3 gân rõ (KHÔNG bóc phá thân cây sống), lá chanh chúc hình số 8.',
      'Kiểm tra mùi tinh dầu bằng tay: sả mùi chanh ấm, gừng cay thơm quen thuộc, quế ngọt ấm đặc trưng (KHÔNG có mùi hăng đắng lạ hay nhựa trắng).',
      'An toàn nhiệt & vệ sinh: đun sôi nước tự nhiên >= 3 phút trong ca inox, que khuấy sạch không nhựa độc, ZERO nấm hoang dã.',
    ],
    safetyWarningsVi: [
      'Không bóc khoanh vỏ thân cây quế sống (nguyên tắc bảo tồn); không dùng vỏ cây rừng họ Long não không rõ mùi ngọt ấm cinnamaldehyde.',
      'Không nhầm củ gừng với củ rễ họ Ráy/Thiên nam tinh gây bỏng ngứa dữ dội. Người đau dạ dày cấp hoặc phụ nữ mang thai chỉ dùng lượng rất loãng.',
      `Nếu có biểu hiện hạ thân nhiệt nặng (lú lẫn, ngừng run, nói lắp) hoặc phản ứng ngộ độc, gọi ngay 112. ${ACADEMIC_DISCLAIMER}`,
    ],
    requiredGear: [
      {
        recipeId: 'tra_sa_gung_que_am_nguoi_mua_rung',
        gearId: 'ca_inox',
        isSafetyCritical: true,
        noteVi: 'Đun sôi khử khuẩn nước tự nhiên và sắc thảo mộc nóng.',
      },
      {
        recipeId: 'tra_sa_gung_que_am_nguoi_mua_rung',
        gearId: 'bat_lua',
        isSafetyCritical: true,
        noteVi: 'Tạo nguồn lửa đun sôi (có thể thay bằng đá lửa ferro rod khi ẩm ướt).',
      },
      {
        recipeId: 'tra_sa_gung_que_am_nguoi_mua_rung',
        gearId: 'dao_gam',
        isSafetyCritical: false,
        noteVi: 'Cạo vỏ, thái lát gừng và đập dập gốc sả.',
      },
    ],
    requiredTags: [
      {
        recipeId: 'tra_sa_gung_que_am_nguoi_mua_rung',
        tagId: 'gia_vi_thom_an_toan',
        quantityHintVi: '1 củ sả, 4–5 lát gừng tươi, 1 mảnh nhỏ vỏ quế (~2–3 cm) và tuỳ chọn 1 lá chanh chúc',
        isSafetyCritical: true,
        substituteHintVi: 'Có thể chỉ dùng sả + gừng nếu không tìm thấy vỏ quế hoặc lá chanh chúc đạt chuẩn whitelist.',
      },
      {
        recipeId: 'tra_sa_gung_que_am_nguoi_mua_rung',
        tagId: 'go_kho_nhom_lua',
        quantityHintVi: '1 bó củi khô nhỏ (ưu tiên lõi cành khô sau mưa)',
        isSafetyCritical: false,
        substituteHintVi: 'Tìm củi khô kẹt dưới tán rậm hoặc chẻ bỏ lớp vỏ ướt bên ngoài.',
      },
    ],
    status: 'approved',
    reviewLevel: 'peer_reviewed',
    reviewedBy: REVIEWER_TEAM,
    reviewedAt: REVIEW_TIMESTAMP,
    sources: [
      {
        title: 'Quế – Cinnamomum cassia, Lauraceae',
        author: 'Khoa Dược, Đại học Y Dược TP.HCM (mplant)',
        url: 'https://mplant.ump.edu.vn/index.php/que-cinnamomum-cassia-lauraceae/',
        licenseTag: 'academic-only',
        accessedAt: ACCESS_DATE,
      },
      {
        title: 'Zingiber officinale – Plants For A Future (PFAF)',
        author: 'PFAF',
        url: 'https://pfaf.org/user/Plant.aspx?LatinName=Zingiber%20officinale',
        licenseTag: 'CC-BY-NC',
        accessedAt: ACCESS_DATE,
      },
      {
        title: 'Cinnamomum cassia – Wikipedia',
        author: 'Cộng đồng Wikipedia',
        url: 'https://en.wikipedia.org/wiki/Cinnamomum_cassia',
        licenseTag: 'CC-BY-SA',
        accessedAt: ACCESS_DATE,
      },
    ],
    licenseTag: 'self-authored',
    isQuarantined: false,
    createdAt: REVIEW_TIMESTAMP,
    updatedAt: REVIEW_TIMESTAMP,
  },

  // 7. Nước hãm tía tô - gừng - hẹ làm ấm bụng tại trại đêm
  {
    id: 'nuoc_ham_tia_to_gung_he_am_bung',
    titleVi: 'Nước hãm tía tô - gừng - hẹ làm ấm bụng tại trại đêm',
    category: 'food_spice',
    riskLevel: 'medium',
    difficulty: 1,
    estimatedMinutes: 15,
    summaryVi:
      'Thức uống thảo mộc dịu bụng ban đêm sử dụng lá tía tô (Perilla frutescens: thân vuông lông mịn, mặt dưới lá tím đỏ, thơm ấm dịu), lát gừng tươi cay nóng và vài nhánh hẹ lá (Allium odorum / A. tuberosum: lá dẹt hẹp gốc tam giác, BẮT BUỘC có mùi hẹ/tỏi rõ) hãm trong nước đã đun sôi kỹ.',
    stepsVi: [
      {
        stepNumber: 1,
        titleVi: 'Xác minh kỹ 3 nguyên liệu dưới ánh sáng rõ',
        instructionVi:
          'Dùng đèn pin/ánh sáng trại kiểm tra: lá tía tô thân vuông mặt dưới tím đỏ, gừng ruột vàng nhạt cay thơm, và lá hẹ dạng dải dẹt mỏng (1,5–8 mm) có mùi hành–tỏi nhẹ rõ khi bóp dập. Rửa sạch toàn bộ bằng nước an toàn.',
        timerSeconds: 180,
        safetyNoteVi:
          'Ban đêm ánh sáng yếu dễ nhìn nhầm! KHÔNG hái lá hẹ dại nếu không thấy rõ mùi hành–tỏi đặc trưng.',
      },
      {
        stepNumber: 2,
        titleVi: 'Đun sôi tiệt trùng nước suối với gừng',
        instructionVi:
          'Cho ~350–450 ml nước lọc thô và 3–4 lát gừng đập dập vào ca inox. Đun sôi sùng sục tối thiểu 3 phút (180 giây) để khử khuẩn hoàn toàn và chiết vị ấm của gừng.',
        timerSeconds: 180,
        safetyNoteVi:
          'Gừng cần được nấu sôi cùng nước để giảm nguy cơ nhiễm khuẩn bề mặt củ.',
      },
      {
        stepNumber: 3,
        titleVi: 'Hãm lá tía tô và hẹ khi vừa nhấc bếp',
        instructionVi:
          'Nhấc ca inox khỏi lửa, thả 5–6 lá tía tô vò nhẹ và 3–4 nhánh hẹ cắt khúc ngắn vào nước đang nóng già (~90–95 °C), đậy nắp/lá sạch hãm 4–5 phút để giữ trọn tinh dầu thơm ấm mà không làm đắng nát lá.',
        timerSeconds: 300,
        safetyNoteVi:
          'Không thả lá chưa rõ định danh hoặc thêm bất kỳ loại nấm/bột lá nào khác.',
      },
      {
        stepNumber: 4,
        titleVi: 'Uống ấm và giữ vệ sinh trại đêm',
        instructionVi:
          'Chờ nước nguội xuống khoảng 50–60 °C rồi uống chậm từng ngụm để làm ấm bụng; thu gom bã lá mang đi hoặc xử lý xa nguồn nước theo nguyên tắc Leave No Trace.',
        timerSeconds: 240,
        safetyNoteVi:
          'Không tự ý dùng để thay thế thuốc điều trị khi đau bụng dữ dội, tiêu chảy cấp hay sốt cao.',
      },
    ],
    safetyChecklistVi: [
      'Kiểm tra hình thái dưới ánh sáng rõ: tía tô thân vuông lá đối răng cưa mặt dưới TÍM ĐỎ; gừng ruột vàng nhạt xơ thơm; hẹ lá dẹt mỏng gốc tam giác (KHÔNG rỗng tròn hay củ lớn kiểu hoa huệ/thủy tiên).',
      'Kiểm tra mùi tinh dầu: vò hẹ BẮT BUỘC có mùi hành–tỏi nhẹ rõ rệt, tía tô thơm dịu đặc trưng, gừng cay ấm (loại bỏ ngay mẫu không mùi hoặc mùi hắc lạ).',
      'An toàn nhiệt & vệ sinh: đun sôi nước tự nhiên >= 3 phút với gừng trong ca inox, rửa sạch lá tía tô/hẹ, ZERO nấm hoang dã.',
    ],
    safetyWarningsVi: [
      'CẢNH BÁO TỬ VONG DỄ NHẦM: Nhiều loài cây lá dải mọc thành bụi (huệ mưa Zephyranthes, thuỷ tiên, loa kèn dại) rất giống hẹ nhưng chứa alkaloid cực độc — quy tắc sắt: KHÔNG CÓ MÙI HÀNH/TỎI -> KHÔNG DÙNG.',
      'Không thu hái lá tía tô/hẹ trong bóng tối không có đèn đủ sáng. Nếu đau bụng dữ dội hoặc có dấu hiệu ngộ độc, ngừng ngay và gọi số khẩn cấp 112.',
      ACADEMIC_DISCLAIMER,
    ],
    requiredGear: [
      {
        recipeId: 'nuoc_ham_tia_to_gung_he_am_bung',
        gearId: 'ca_inox',
        isSafetyCritical: true,
        noteVi: 'Đun sôi khử khuẩn nước và giữ nhiệt hãm thảo mộc.',
      },
      {
        recipeId: 'nuoc_ham_tia_to_gung_he_am_bung',
        gearId: 'bat_lua',
        isSafetyCritical: true,
        noteVi: 'Nguồn nhiệt đun sôi (có thể thay bằng đá lửa ferro rod ngoài thực địa).',
      },
    ],
    requiredTags: [
      {
        recipeId: 'nuoc_ham_tia_to_gung_he_am_bung',
        tagId: 'gia_vi_thom_an_toan',
        quantityHintVi: '5–6 lá tía tô, 3–4 lát gừng tươi, 3–4 nhánh hẹ lá',
        isSafetyCritical: true,
        substituteHintVi: 'Nếu thiếu hẹ, chỉ hãm tía tô + gừng (tuyệt đối không thay bằng cỏ lá dải lạ).',
      },
    ],
    status: 'approved',
    reviewLevel: 'peer_reviewed',
    reviewedBy: REVIEWER_TEAM,
    reviewedAt: REVIEW_TIMESTAMP,
    sources: [
      {
        title: 'Tía tô – Wikipedia tiếng Việt',
        author: 'Cộng đồng Wikipedia',
        url: 'https://vi.wikipedia.org/wiki/T%C3%ADa_t%C3%B4',
        licenseTag: 'CC-BY-SA',
        accessedAt: ACCESS_DATE,
      },
      {
        title: 'Allium tuberosum (Allium odorum) – Plants For A Future (PFAF)',
        author: 'PFAF',
        url: 'https://pfaf.org/user/plant.aspx?latinname=Allium+tuberosum',
        licenseTag: 'CC-BY-NC',
        accessedAt: ACCESS_DATE,
      },
      {
        title: 'Gừng – Wikipedia tiếng Việt',
        author: 'Cộng đồng Wikipedia',
        url: 'https://vi.wikipedia.org/wiki/G%E1%BB%ABng',
        licenseTag: 'CC-BY-SA',
        accessedAt: ACCESS_DATE,
      },
    ],
    licenseTag: 'self-authored',
    isQuarantined: false,
    createdAt: REVIEW_TIMESTAMP,
    updatedAt: REVIEW_TIMESTAMP,
  },

  // 8. Thịt/cá xiên thân sả ướp riềng - nghệ giã dập nướng than
  {
    id: 'thit_xien_sa_uop_rieng_nghe_nuong',
    titleVi: 'Thịt/cá xiên thân sả ướp riềng - nghệ giã dập nướng than',
    category: 'food_spice',
    riskLevel: 'medium',
    difficulty: 2,
    estimatedMinutes: 35,
    summaryVi:
      'Giải pháp xiên nướng thực địa an toàn tuyệt đối bằng thân sả tươi cứng thay vì cành cây lạ: thịt/cá ướp giã dập từ riềng (Alpinia galanga: thân rễ chắc trắng ngà khoanh tròn, mùi cay nồng pha hương thông–cam–tiêu) và nghệ vàng (Curcuma longa: ruột vàng cam đậm nhuộm màu), nướng trên than củi gỗ cứng khô.',
    stepsVi: [
      {
        stepNumber: 1,
        titleVi: 'Xác minh riềng, nghệ và chọn thân sả làm xiên',
        instructionVi:
          'Rửa sạch, cạo vỏ riềng (lõi chắc có khoanh đốt trắng ngà/hồng nhạt, thơm cay mùi thông–cam) và nghệ (ruột vàng cam đậm dính màu lên dao). Chọn 4–6 thân sả tươi già chắc, bóc lớp bẹ già bẩn ngoài cùng, cắt vát nhọn đầu ngọn cứng làm que xiên.',
        timerSeconds: 300,
        safetyNoteVi:
          'Dùng thân sả làm xiên loại bỏ 100% rủi ro nhiễm độc từ que gỗ nhựa trắng (trúc đào, lá ngón, mướp xác).',
      },
      {
        stepNumber: 2,
        titleVi: 'Giã dập hỗn hợp gia vị và ướp thịt/cá',
        instructionVi:
          'Giã dập riềng, nghệ cùng phần gốc sả cắt lẻ và ít muối sạch; cắt thịt/cá thành miếng vuông mỏng đều (dày ~1,5–2 cm) để dễ chín tâm. Trộn đều hỗn hợp gia vị vàng cam thơm nồng, ướp 10 phút.',
        timerSeconds: 600,
        safetyNoteVi:
          'Miếng thịt quá dày dễ cháy bên ngoài nhưng còn tái sống bên trong khi nướng trên than trại.',
      },
      {
        stepNumber: 3,
        titleVi: 'Xiên thịt/cá vào thân sả tươi',
        instructionVi:
          'Xiên xen kẽ miếng thịt/cá lên phần giữa thân sả đã vát nhọn (tránh dồn quá khít để nhiệt than luồn qua mọi mặt). Ngâm nhẹ đầu tay cầm thân sả bằng ít nước sạch nếu cần chống cháy.',
        timerSeconds: 240,
        safetyNoteVi:
          'Cẩn thận lưỡi dao khi vát nhọn thân sả; không thay thân sả bằng nhánh cây rừng có mủ trắng.',
      },
      {
        stepNumber: 4,
        titleVi: 'Nướng than hồng và kiểm tra chín đều',
        instructionVi:
          'Nướng xiên cách lớp than củi gỗ cứng hồng đều khoảng 10–12 cm, trở mặt liên tục mỗi 60 giây trong 12–15 phút đến khi lớp riềng nghệ xém vàng óng thơm lừng và cắt thử miếng dày nhất không còn hồng/đỏ. Để nguội ấm rồi dùng.',
        timerSeconds: 900,
        safetyNoteVi:
          'Dập tắt than hoàn toàn sau bữa ăn; không để rơi mẩu thức ăn thừa quanh khu ngủ.',
      },
    ],
    safetyChecklistVi: [
      'Xác nhận hình thái củ: riềng chắc nhiều xơ có khoanh đốt trắng ngà/hồng nhạt; nghệ ruột VÀNG CAM ĐẬM bám màu rõ; thân sả bẹ xếp chặt không nhựa trắng (KHÔNG nhầm rễ củ họ Ráy/Thiên nam tinh).',
      'Kiểm tra mùi tinh dầu: riềng có mùi cay pha hương thông–cam–tiêu đặc trưng, nghệ mùi ấm đất dịu, sả mùi chanh rõ (KHÔNG nếm củ sống trước khi xác nhận).',
      'An toàn nhiệt & xiên nướng: CHỈ dùng thân sả tươi làm xiên (cấm trúc đào, lá ngón, mướp xác), củi khô không nhựa độc, ZERO nấm hoang dã và nướng chín hoàn toàn tới tâm.',
    ],
    safetyWarningsVi: [
      'Cảnh báo nhầm lẫn: KHÔNG nhầm củ nghệ vàng với nghệ đen ruột xanh tím hoặc các rễ củ độc họ Ráy/Thiên nam tinh; tránh riềng dại không mùi riềng ăn.',
      'Tuyệt đối cấm thay thân sả bằng que xiên cắt từ trúc đào (Nerium oleander), lá ngón (Gelsemium elegans), mướp xác (Cerbera odollam) hay thầu dầu.',
      `Nếu có biểu hiện ngứa rát cổ họng, tê miệng, nôn mửa hoặc đau bụng dữ dội, ngưng ngay và gọi 112. ${ACADEMIC_DISCLAIMER}`,
    ],
    requiredGear: [
      {
        recipeId: 'thit_xien_sa_uop_rieng_nghe_nuong',
        gearId: 'dao_gam',
        isSafetyCritical: false,
        noteVi: 'Gọt vỏ riềng–nghệ, cắt đều miếng thịt/cá và vát đầu thân sả.',
      },
      {
        recipeId: 'thit_xien_sa_uop_rieng_nghe_nuong',
        gearId: 'bat_lua',
        isSafetyCritical: true,
        noteVi: 'Tạo lửa than hồng nướng chín kỹ thực phẩm (có thể thay bằng đá lửa).',
      },
    ],
    requiredTags: [
      {
        recipeId: 'thit_xien_sa_uop_rieng_nghe_nuong',
        tagId: 'gia_vi_thom_an_toan',
        quantityHintVi: '4–6 thân sả cứng (làm xiên) + 1 nhánh riềng + 1/2 củ nghệ tươi',
        isSafetyCritical: true,
        substituteHintVi: 'Nếu thiếu riềng hoặc nghệ, có thể ướp sả + gừng nhưng giữ thân sả làm xiên an toàn.',
      },
      {
        recipeId: 'thit_xien_sa_uop_rieng_nghe_nuong',
        tagId: 'go_kho_nhom_lua',
        quantityHintVi: '1 bó củi gỗ cứng khô không nhựa độc tạo lớp than bền nhiệt',
        isSafetyCritical: false,
        substituteHintVi: 'Chọn cành rụng khô tự nhiên, không mủ trắng khi bẻ.',
      },
    ],
    status: 'approved',
    reviewLevel: 'peer_reviewed',
    reviewedBy: REVIEWER_TEAM,
    reviewedAt: REVIEW_TIMESTAMP,
    sources: [
      {
        title: 'Alpinia galanga (greater galangal) – Wikipedia',
        author: 'Cộng đồng Wikipedia',
        url: 'https://en.wikipedia.org/wiki/Alpinia_galanga',
        licenseTag: 'CC-BY-SA',
        accessedAt: ACCESS_DATE,
      },
      {
        title: 'Cây cỏ Việt Nam (3 tập, NXB Trẻ, 2003)',
        author: 'GS. Phạm Hoàng Hộ',
        licenseTag: 'academic-only',
        accessedAt: ACCESS_DATE,
      },
      {
        title: 'Những cây thuốc và vị thuốc Việt Nam (NXB Y học, 2004)',
        author: 'GS.TS. Đỗ Tất Lợi',
        url: 'https://vi.wikipedia.org/wiki/Nh%E1%BB%AFng_c%C3%A2y_thu%E1%BB%91c_v%C3%A0_v%E1%BB%8B_thu%E1%BB%91c_Vi%E1%BB%87t_Nam',
        licenseTag: 'academic-only',
        accessedAt: ACCESS_DATE,
      },
    ],
    licenseTag: 'self-authored',
    isQuarantined: false,
    createdAt: REVIEW_TIMESTAMP,
    updatedAt: REVIEW_TIMESTAMP,
  },

  // 9. Thức ăn hấp hơi sả - lá chanh chúc - húng quế trong ca inox đậy kín
  {
    id: 'ga_ca_hap_la_chanh_hung_que_ca_inox',
    titleVi: 'Thức ăn hấp hơi sả - lá chanh chúc - húng quế trong ca inox đậy kín',
    category: 'food_spice',
    riskLevel: 'medium',
    difficulty: 2,
    estimatedMinutes: 30,
    summaryVi:
      'Kỹ thuật hấp hơi kín trong ca inox giúp thịt gà/cá giữ ngọt mọng và chín đều an toàn mà không cháy khét: lót đáy bằng sả đập dập tạo lớp đệm cách đáy, ướp hương tinh dầu chanh sần mạnh từ lá chanh chúc (Citrus hystrix: cuống cánh rộng hình số 8) và hoàn thiện hương ngọt ấm bằng húng quế (Ocimum basilicum — hoặc hương nhu trắng lượng rất nhỏ).',
    stepsVi: [
      {
        stepNumber: 1,
        titleVi: 'Xác minh sả, lá chanh chúc và húng quế',
        instructionVi:
          'Rửa sạch 2 củ sả đập dập cắt khúc lót đáy, 2 lá chanh chúc dày bóng hình số 8 (tước bỏ gân giữa) và 4–5 lá húng quế (thân vuông nhẵn hơn hương nhu, thơm ngọt hồi–đinh hương). Cắt thịt/cá thành miếng nhỏ đều dày <= 2 cm.',
        timerSeconds: 300,
        safetyNoteVi:
          'Chỉ dùng lượng ẩm thực thông thường với húng quế (tránh dùng tinh dầu cô đặc đặc biệt cho phụ nữ mang thai/trẻ nhỏ).',
      },
      {
        stepNumber: 2,
        titleVi: 'Xếp lớp lót đáy và châm nước sạch trong ca inox',
        instructionVi:
          'Xếp gốc sả đập dập kín đáy ca inox (cao ~1,5–2 cm) để thịt/cá không dính cháy đáy, châm ~80–120 ml nước sạch (chỉ ngập lớp sả). Đặt miếng thịt/cá ướp ít muối xen kẽ 1–2 lá chanh chúc lên trên lớp sả.',
        timerSeconds: 180,
        safetyNoteVi:
          'Kiểm tra lượng nước đủ hấp 15–18 phút không cạn cháy khét đáy ca inox.',
      },
      {
        stepNumber: 3,
        titleVi: 'Đậy kín miệng ca và hấp hơi ổn định',
        instructionVi:
          'Đậy nắp ca inox (hoặc phủ kín miệng bằng lá sen/lá chuối sạch ép nhẹ cạnh) rồi đặt trên lửa nhỏ–vừa 15–18 phút để hơi nước sả–lá chanh tuần hoàn làm chín hoàn toàn tới tâm thịt/cá.',
        timerSeconds: 1080,
        safetyNoteVi:
          'Luôn mở nắp hướng ra xa mặt khi kiểm tra để tránh hơi nước sôi phả vào mặt/tay gây bỏng.',
      },
      {
        stepNumber: 4,
        titleVi: 'Thả húng quế sau cùng và kiểm tra độ chín',
        instructionVi:
          'Cắt thử miếng thịt/cá dày nhất: phải hết hoàn toàn màu hồng đỏ, nước tiết ra trong. Nhấc ca khỏi lửa, thả lá húng quế (hoặc 2 lá hương nhu nhỏ nếu thay thế) đậy nắp ủ thêm 2 phút cho dậy hương rồi dùng nóng.',
        timerSeconds: 180,
        safetyNoteVi:
          'ZERO nấm hoang dã. Không ăn thịt/cá còn sống hoặc tái hồng giữa lòng.',
      },
    ],
    safetyChecklistVi: [
      'Xác nhận hình thái: lá chanh chúc có eo kép hình số 8 dày bóng, sả bẹ trắng ngà không nhựa trắng, húng quế thân vuông lá xanh bóng thơm ngọt (khác cỏ dại họ Hoa môi không mùi).',
      'Kiểm tra cảm quan mùi tinh dầu: sả thơm chanh ấm, lá chanh chúc thơm chanh sần rất rõ, húng quế thơm ngọt pha hồi dịu (KHÔNG nếm sống trước khi kiểm tra).',
      'An toàn nhiệt & vệ sinh: hấp hơi nước sôi kín trong ca inox đến chín hoàn toàn tới tâm, tránh bỏng hơi, ZERO nấm hoang dã và dùng lượng lá thơm vừa phải.',
    ],
    safetyWarningsVi: [
      'Cảnh báo an toàn thành phần: Húng quế (Ocimum basilicum) chứa lượng nhỏ estragole tự nhiên — chỉ dùng vài lá tươi nấu chín trong món ăn, tránh chiết tinh dầu hoặc dùng quá nhiều cho phụ nữ mang thai/trẻ nhỏ.',
      'Tránh nhầm lá chanh chúc với cành cây gai lạ không có tuyến tinh dầu thơm chanh khi soi nắng, hoặc các cây họ Hoa môi dại không mùi húng.',
      `Nếu có dấu hiệu dị ứng, tê rát miệng, nôn ói hoặc khó thở, ngưng ngay và gọi 112. ${ACADEMIC_DISCLAIMER}`,
    ],
    requiredGear: [
      {
        recipeId: 'ga_ca_hap_la_chanh_hung_que_ca_inox',
        gearId: 'ca_inox',
        isSafetyCritical: true,
        noteVi: 'Tạo buồng hấp hơi nước sôi kín an toàn thực phẩm.',
      },
      {
        recipeId: 'ga_ca_hap_la_chanh_hung_que_ca_inox',
        gearId: 'bat_lua',
        isSafetyCritical: true,
        noteVi: 'Tạo nguồn lửa duy trì hơi sôi ổn định (có thể thay bằng đá lửa).',
      },
      {
        recipeId: 'ga_ca_hap_la_chanh_hung_que_ca_inox',
        gearId: 'dao_gam',
        isSafetyCritical: false,
        noteVi: 'Cắt đều miếng thịt/cá giúp chín kỹ tới tâm và tước gân lá chanh chúc.',
      },
    ],
    requiredTags: [
      {
        recipeId: 'ga_ca_hap_la_chanh_hung_que_ca_inox',
        tagId: 'gia_vi_thom_an_toan',
        quantityHintVi: '2 củ sả lót đáy, 2 lá chanh chúc, 4–5 lá húng quế (hoặc 2–3 lá hương nhu trắng)',
        isSafetyCritical: true,
        substituteHintVi: 'Phải đạt độ tin cậy >= 0.85 và hoàn tất checklist 3 bước cho từng loài.',
      },
    ],
    status: 'approved',
    reviewLevel: 'peer_reviewed',
    reviewedBy: REVIEWER_TEAM,
    reviewedAt: REVIEW_TIMESTAMP,
    sources: [
      {
        title: 'Kaffir lime (Citrus hystrix) – Wikipedia',
        author: 'Cộng đồng Wikipedia',
        url: 'https://en.wikipedia.org/wiki/Kaffir_lime',
        licenseTag: 'CC-BY-SA',
        accessedAt: ACCESS_DATE,
      },
      {
        title: 'Ocimum basilicum – Plants For A Future (PFAF)',
        author: 'PFAF',
        url: 'https://pfaf.org/user/Plant.aspx?LatinName=Ocimum+basilicum',
        licenseTag: 'CC-BY-NC',
        accessedAt: ACCESS_DATE,
      },
      {
        title: 'Tìm hiểu khả năng kháng khuẩn và kháng oxy hóa trái Trúc (Citrus hystrix DC.)',
        author: 'Khoa Dược, ĐH Quốc tế Hồng Bàng (HIU)',
        url: 'https://hiu.vn/khoa-duoc-vi/tim-hieu-kha-nang-khang-khuan-va-khang-oxy-hoa-trai-truc-citrus-hystrix-dc/',
        licenseTag: 'academic-only',
        accessedAt: ACCESS_DATE,
      },
    ],
    licenseTag: 'self-authored',
    isQuarantined: false,
    createdAt: REVIEW_TIMESTAMP,
    updatedAt: REVIEW_TIMESTAMP,
  },

  // 10. Nước thảo mộc đun sôi để ấm từ đài bụp giấm / khế / lá dứa & bạc hà
  {
    id: 'nuoc_thao_moc_chua_thanh_bu_nuoc',
    titleVi: 'Nước thảo mộc đun sôi để ấm từ đài bụp giấm / khế / lá dứa & bạc hà',
    category: 'food_spice',
    riskLevel: 'high',
    difficulty: 1,
    estimatedMinutes: 20,
    summaryVi:
      'Nước uống bù nước dịu nhẹ sau vận động đường rừng: vị chua thanh đỏ ruby giàu axit citric từ đài hoa bụp giấm (Hibiscus sabdariffa — ưu tiên) hoặc lát khế chín (Averrhoa carambola — CẤM người bệnh thận), làm dịu bằng hương nếp ngọt của lá dứa mép trơn (Pandanus amaryllifolius) và vài lá bạc hà nam thơm mát menthol (Mentha arvensis).',
    stepsVi: [
      {
        stepNumber: 1,
        titleVi: 'Sơ chế đài bụp giấm/khế, lá dứa và bạc hà',
        instructionVi:
          'Rửa sạch 3–4 đài hoa bụp giấm đỏ mọng (đã tách bỏ quả nang lông/hạt bên trong) hoặc 2 lát khế mỏng, 1–2 lá dứa mép trơn không gai cắt khúc và 3–4 lá bạc hà nam thân vuông có lông ngắn.',
        timerSeconds: 240,
        safetyNoteVi:
          'KIỂM TRA TIỀN SỬ BỆNH THẬN của mọi người trước khi dùng khế. Loại bỏ ngay mọi hoa đỏ có nhựa trắng (như trúc đào).',
      },
      {
        stepNumber: 2,
        titleVi: 'Đun sôi tiệt trùng nước tự nhiên >= 3 phút',
        instructionVi:
          'Đổ ~500 ml nước đã lọc cặn thô vào ca inox, đun sôi sùng sục tối thiểu 3 phút (180 giây) để khử khuẩn hoàn toàn nguồn nước suối/nước mưa trước khi hãm thảo mộc.',
        timerSeconds: 180,
        safetyNoteVi:
          'Không bao giờ hãm nước thảo mộc trực tiếp bằng nước suối lạnh hoặc chỉ mới ấm tay.',
      },
      {
        stepNumber: 3,
        titleVi: 'Đun nhẹ đài bụp giấm/khế và lá dứa',
        instructionVi:
          'Thả đài bụp giấm (hoặc lát khế/cơm me nhỏ) cùng lá dứa vào ca nước sôi, hạ lửa nhỏ đun 4–5 phút đến khi nước tiết màu hồng đỏ chua thanh (nếu dùng bụp giấm) và thơm dịu mùi nếp.',
        timerSeconds: 300,
        safetyNoteVi:
          'Vớt bỏ cặn đài hoa/lá bằng thìa hoặc que sạch không nhựa độc (cấm trúc đào, lá ngón, mướp xác).',
      },
      {
        stepNumber: 4,
        titleVi: 'Hãm lá bạc hà nam khi nguội bớt và chiết sang bình',
        instructionVi:
          'Nhấc ca khỏi lửa chờ nước hạ xuống khoảng 70–80 °C rồi mới thả vài lá bạc hà nam, đậy nắp hãm 3 phút giữ tinh dầu menthol mát dịu. Để nguội ấm rồi uống hoặc rót vào bình nước cá nhân sạch dùng trong ngày.',
        timerSeconds: 360,
        safetyNoteVi:
          'Không giữ nước thảo mộc qua đêm ở nhiệt độ rừng nóng ẩm dễ lên men chua hỏng. Tránh bạc hà đậm đặc cho trẻ sơ sinh.',
      },
    ],
    safetyChecklistVi: [
      'Xác nhận hình thái từng loài: đài hoa bụp giấm đỏ mọng dày (KHÔNG nhựa trắng kiểu trúc đào), lá dứa mép trơn 100% không gai, lá bạc hà nam thân vuông mép răng cưa thô có lông mịn (nếu dùng khế phải là quả 5 múi sao và KHÔNG ai bị bệnh thận).',
      'Kiểm tra cảm quan mùi: bạc hà nam BẮT BUỘC có mùi mát lạnh menthol đặc trưng khi vò nhẹ, lá dứa mùi nếp dịu (loại bỏ ngay cỏ thân vuông không mùi menthol hoặc mùi hắc lạ).',
      'An toàn nhiệt & vệ sinh: đun sôi tiệt trùng nước suối >= 3 phút trong ca inox, ZERO nấm hoang dã, không lưu trữ nước thảo mộc qua đêm.',
    ],
    safetyWarningsVi: [
      'CẢNH BÁO RỦI RO CAO & Y KHOA: Tuyệt đối KHÔNG dùng khế (Averrhoa carambola) cho người mắc bệnh thận mạn hoặc suy giảm chức năng thận (nguy cơ ngộ độc caramboxin/oxalat).',
      'Cấm tuyệt đối nhầm hoa bụp giấm đỏ với hoa trúc đào (Nerium oleander) hoặc hoa cảnh có nhựa trắng sữa. Bạc hà nam dùng lượng vừa phải, tránh dùng đặc cho trẻ sơ sinh/nhỏ.',
      `Nếu có dấu hiệu tê miệng, buồn nôn, nấc cụt kéo dài, lú lẫn hoặc khó thở, ngưng ngay và gọi 112. ${ACADEMIC_DISCLAIMER}`,
    ],
    requiredGear: [
      {
        recipeId: 'nuoc_thao_moc_chua_thanh_bu_nuoc',
        gearId: 'ca_inox',
        isSafetyCritical: true,
        noteVi: 'Bắt buộc đun sôi tiệt trùng nước nguồn tự nhiên >= 3 phút trước khi hãm thảo mộc.',
      },
      {
        recipeId: 'nuoc_thao_moc_chua_thanh_bu_nuoc',
        gearId: 'bat_lua',
        isSafetyCritical: true,
        noteVi: 'Tạo nguồn lửa đun sôi nước (có thể thay bằng đá lửa ferro rod ngoài thực địa).',
      },
      {
        recipeId: 'nuoc_thao_moc_chua_thanh_bu_nuoc',
        gearId: 'binh_nuoc',
        isSafetyCritical: false,
        noteVi: 'Đựng và mang theo nước thảo mộc đã để nguội ấm (có thể uống trực tiếp khi nguội trong ca inox).',
      },
    ],
    requiredTags: [
      {
        recipeId: 'nuoc_thao_moc_chua_thanh_bu_nuoc',
        tagId: 'vi_chua_tu_nhien_an_toan',
        quantityHintVi: '3–4 đài hoa bụp giấm đỏ (ưu tiên) hoặc 2 lát khế chín/ít cơm me',
        isSafetyCritical: true,
        substituteHintVi: 'Luôn ưu tiên bụp giấm/me thay khế khi chưa rõ tiền sử chức năng thận của người dùng.',
      },
      {
        recipeId: 'nuoc_thao_moc_chua_thanh_bu_nuoc',
        tagId: 'gia_vi_thom_an_toan',
        quantityHintVi: '1–2 lá dứa thơm mép trơn + 3–4 lá bạc hà nam tươi',
        isSafetyCritical: true,
        substituteHintVi: 'Nếu thiếu bạc hà nam, chỉ hãm bụp giấm + lá dứa thơm (không thay bằng cỏ dại thân vuông lạ).',
      },
    ],
    status: 'approved',
    reviewLevel: 'peer_reviewed',
    reviewedBy: REVIEWER_TEAM,
    reviewedAt: REVIEW_TIMESTAMP,
    sources: [
      {
        title: 'Hibiscus sabdariffa (Roselle) – Plants For A Future (PFAF)',
        author: 'PFAF',
        url: 'https://pfaf.org/user/Plant.aspx?LatinName=Hibiscus+sabdariffa',
        licenseTag: 'CC-BY-NC',
        accessedAt: ACCESS_DATE,
      },
      {
        title: 'Bạc hà Á (Mentha arvensis) – Wikipedia tiếng Việt',
        author: 'Cộng đồng Wikipedia',
        url: 'https://vi.wikipedia.org/wiki/B%E1%BA%A1c_h%C3%A0_%C3%81',
        licenseTag: 'CC-BY-SA',
        accessedAt: ACCESS_DATE,
      },
      {
        title: 'Mechanisms of star fruit (Averrhoa carambola) toxicity: A mini-review',
        author: 'PubMed / NCBI',
        url: 'https://pubmed.ncbi.nlm.nih.gov/32966829/',
        licenseTag: 'academic-only',
        accessedAt: ACCESS_DATE,
      },
    ],
    licenseTag: 'self-authored',
    isQuarantined: false,
    createdAt: REVIEW_TIMESTAMP,
    updatedAt: REVIEW_TIMESTAMP,
  },
];
