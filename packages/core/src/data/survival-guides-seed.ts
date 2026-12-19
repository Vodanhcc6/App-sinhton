/**
 * Seed data for 7 authoritative Survival Knowledge Guides (`SURVIVAL_KNOWLEDGE_GUIDES`).
 *
 * One comprehensive Vietnamese guide per canonical pillar defined on
 * `SurvivalKnowledgeGuide` in `packages/core/src/index.ts`.
 * References only real recipe IDs from `bushcraft-recipes-seed.ts` and
 * canonical Material Tag IDs from `CANONICAL_MATERIAL_TAGS`.
 */

import type { SurvivalKnowledgeGuide } from '../index.js';

const REVIEW_ACCESSED_AT = '2026-12-19';

export const SURVIVAL_KNOWLEDGE_GUIDES: SurvivalKnowledgeGuide[] = [
  {
    id: 'guide_priorities_and_emergency',
    pillar: 'priorities_and_emergency',
    titleVi: 'Quy tắc ưu tiên sinh tồn & Ứng phó khẩn cấp',
    summaryVi:
      'Thứ tự ưu tiên sống còn trong 72 giờ đầu ngoài rừng: giữ bình tĩnh, đánh giá rủi ro theo quy trình S.T.O.P., ưu tiên sơ cứu và điều nhiệt trước nước uống, lửa trại và thực phẩm. Tích hợp mô hình 5C và đầu mối tìm kiếm cứu nạn quốc gia 112.',
    keyPrinciplesVi: [
      'Quy tắc S.T.O.P.: Dừng lại (Stop), Suy nghĩ bình tĩnh (Think), Quan sát địa hình/nguy cơ (Observe), Lập kế hoạch ngắn hạn (Plan) trước khi di chuyển.',
      'Quy tắc số 3 tham khảo: 3 phút không oxy, 3 giờ thiếu trú ẩn trong thời tiết khắc nghiệt, 3 ngày thiếu nước uống, 3 tuần thiếu thức ăn — ưu tiên chống hạ thân nhiệt khi trời mưa lạnh.',
      'Ghi nhớ nhóm 5C cốt lõi mang theo: Dụng cụ cắt (dao găm/cưa gấp), Che chắn (bạt nhỏ), Tạo lửa (bật lửa/đá lửa), Vật chứa (ca inox/bình nước) và Dây buộc (dây dù).',
      'Khi bị lạc hoặc chấn thương nặng, ưu tiên đứng yên tại vị trí dễ quan sát gần nguồn tín hiệu nếu không có nguy cơ lũ quét hay sạt lở.',
      'Lưu thông tin chuyến đi (lộ trình, giờ dự kiến về, số thành viên) cho người thân và đội kiểm lâm trước khi vào rừng.',
    ],
    fieldWarningsVi: [
      'Tại Việt Nam, gọi ngay tổng đài tìm kiếm cứu nạn quốc gia 112 (liên thông 113/114/115) khi có nguy hiểm tính mạng, lạc sâu hoặc chấn thương nặng; cung cấp toạ độ, địa hình nổi bật và thời tiết.',
      'Không tự ý băng qua suối dâng cao, nước đục chảy xiết sau mưa lớn ở thượng nguồn vì nguy cơ lũ quét.',
      'Tuyên bố học thuật: Cẩm nang phục vụ mục đích đồ án giáo dục, không thay thế huấn luyện sơ cứu hay chỉ đạo cứu hộ chuyên nghiệp.',
    ],
    relatedRecipeIds: [
      'cang_bat_chu_a_chong_bao',
      'bo_duoc_nhua_thong_di_dem',
      'khung_ba_lo_cang_da_chien_tre',
      'dun_soi_tiet_trung_nuoc_ca_inox',
    ],
    relatedTagIds: [
      'go_kho_nhom_lua',
      'la_ban_to_che_mua',
      'ong_tre_nua',
      'nhua_bat_lua',
    ],
    emergencyNumber: '112',
    sources: [
      {
        title: 'FM 3-05.70 (FM 21-76) U.S. Army Survival Manual',
        author: 'U.S. Department of the Army',
        url: 'https://commons.wikimedia.org/wiki/File:FM_3-05.70_(FM_21-76)_Survival_-_May_2002.pdf',
        licenseTag: 'CC0',
        accessedAt: REVIEW_ACCESSED_AT,
      },
      {
        title: 'ATP 3-50.21 Survival',
        author: 'U.S. Department of the Army',
        url: 'https://offlinesurvivalhub.com/library/atp-3-50-21-survival',
        licenseTag: 'CC0',
        accessedAt: REVIEW_ACCESSED_AT,
      },
      {
        title: 'Tổng đài 112 — Đầu số tìm kiếm cứu nạn khẩn cấp quốc gia',
        author: 'Cổng Thông tin Điện tử Chính phủ Việt Nam',
        url: 'https://baochinhphu.vn/112-la-dau-so-cuu-nan-khan-cap-102197969.htm',
        licenseTag: 'CC0',
        accessedAt: REVIEW_ACCESSED_AT,
      },
    ],
    licenseTag: 'self-authored',
  },
  {
    id: 'guide_firecraft',
    pillar: 'firecraft',
    titleVi: 'Kỹ thuật nhóm lửa, giữ nhiệt & An toàn lửa rừng',
    summaryVi:
      'Nguyên lý tam giác lửa (nhiệt, nhiên liệu, oxy), cách phân cấp nhiên liệu 4 tầng từ bùi nhùi chống ẩm đến củi chính khô, kỹ thuật nhóm lửa mùa mưa nhiệt đới và quy trình dập tắt an toàn chống cháy lan.',
    keyPrinciplesVi: [
      'Chuẩn bị đầy đủ 4 cỡ nhiên liệu trước khi đánh lửa: bùi nhùi xơ mịn khô, củi mồi cỡ que diêm, củi trung cỡ ngón tay và củi chính cỡ cổ tay trở lên.',
      'Ưu tiên cành chết còn treo trên tán cây (standing dead wood) thay vì cành ẩm mục nằm sát đất; chẻ lấy lõi khô và tước feather stick khi trời ẩm.',
      'Kết hợp xơ khô mịn với nhựa cây giàu tinh dầu (nhựa thông, dầu rái) để tạo bùi nhùi giữ lửa ổn định khi gió nhẹ hoặc độ ẩm cao.',
      'Chọn cấu trúc xếp củi phù hợp mục tiêu: hình chóp (teepee) để bắt lửa nhanh và đun sôi; bếp hố Dakota kín gió, tiết kiệm củi và ít khói.',
      'Quét sạch thảm lá khô thành vành đất khoáng rộng tối thiểu 1–1.5 m xung quanh điểm đốt trước khi châm lửa.',
    ],
    fieldWarningsVi: [
      'Tuyệt đối không nhóm lửa trên lớp đất giàu mùn, rễ cây hoặc lá thông dày vì lửa có thể cháy ngầm âm ỉ và bùng phát sau khi bạn rời đi.',
      'Không đốt gỗ/nhựa của loài độc (trúc đào, lá ngón, thầu dầu, mã tiền) do khói độc có thể gây bỏng rát mắt, đường hô hấp và ngộ độc.',
      'Chỉ rời khỏi bãi trại khi đã tưới nước, khuấy đều và kiểm tra lớp tro than nguội hẳn khi đưa tay áp gần; nếu xảy ra cháy lan gọi ngay 112 (liên thông cứu hoả 114).',
    ],
    relatedRecipeIds: [
      'bui_nhui_to_chim_chong_am',
      'que_cui_tuoc_long_vu',
      'danh_lua_da_cung_thach_anh',
      'bo_duoc_nhua_thong_di_dem',
      'bo_cui_moi_hinh_chop_teepee',
      'bep_ho_dakota_kin_gio',
      'u_giu_than_hong_qua_dem',
    ],
    relatedTagIds: [
      'xo_kho_de_chay',
      'nhua_bat_lua',
      'go_kho_nhom_lua',
      'da_cung_danh_lua',
    ],
    emergencyNumber: '112',
    sources: [
      {
        title: 'Bushcraft 101: A Field Guide to the Art of Wilderness Survival',
        author: 'Dave Canterbury (Adams Media, 2014, ISBN 978-1440579776)',
        licenseTag: 'academic-only',
        accessedAt: REVIEW_ACCESSED_AT,
      },
      {
        title: 'FM 3-05.70 (FM 21-76) U.S. Army Survival Manual — Firecraft',
        author: 'U.S. Department of the Army',
        url: 'https://commons.wikimedia.org/wiki/File:FM_3-05.70_(FM_21-76)_Survival_-_May_2002.pdf',
        licenseTag: 'CC0',
        accessedAt: REVIEW_ACCESSED_AT,
      },
      {
        title: 'SAS Survival Handbook (3rd ed.)',
        author: 'John "Lofty" Wiseman (HarperCollins, 2014, ISBN 978-0062378071)',
        licenseTag: 'academic-only',
        accessedAt: REVIEW_ACCESSED_AT,
      },
    ],
    licenseTag: 'self-authored',
  },
  {
    id: 'guide_water_purification',
    pillar: 'water_purification',
    titleVi: 'Thu gom, lọc thô & Khử khuẩn nước uống thực địa',
    summaryVi:
      'Phân biệt rạch ròi giữa bước lọc cặn cơ học (vải, cát, sỏi, than củi) và bước khử khuẩn sinh học bằng nhiệt (đun sôi sùng sục). Tổng hợp quy chuẩn an toàn CDC/NPS và kỹ thuật thu hứng nước mưa sạch.',
    keyPrinciplesVi: [
      'Lọc thô qua nhiều tầng sỏi – cát sạch – than củi – vải chỉ làm trong nước và giảm mùi, không tiêu diệt được vi khuẩn, virus hay ký sinh trùng đường ruột.',
      'Theo khuyến cáo CDC và NPS, nước lọc xong bắt buộc đun sôi sùng sục ít nhất 1 phút ở độ cao thấp và tối thiểu 3 phút khi ở độ cao trên 1.981 m (6.500 ft); khuyến nghị chung 3 phút tại vùng núi Việt Nam.',
      'Ưu tiên nước chảy liên tục ở thượng nguồn, xa khu dân cư/chuồng trại, hoặc nước mưa hứng trực tiếp trên bề mặt lá sạch đã kiểm tra không độc.',
      'Để nước đục lắng cặn tự nhiên trước khi rót qua vải lọc nhằm tránh nghẹt tầng cát và than hoạt tính.',
      'Chỉ chứa nước đã đun sôi nguội trong bình/ống tre sạch để tránh tái nhiễm khuẩn từ tay bẩn hoặc nắp bẩn.',
    ],
    fieldWarningsVi: [
      'TUYỆT ĐỐI không uống trực tiếp nước sau khi chỉ đi qua bộ lọc tre/cát/than tự chế mà chưa đun sôi sùng sục.',
      'Đun sôi KHÔNG loại bỏ được kim loại nặng, thuốc trừ sâu, phân bón hoá học hay nhiên liệu dầu mỡ; tránh tuyệt đối nguồn nước có váng dầu, bọt bất thường hoặc mùi hoá chất.',
      'Khi dùng tàu lá để hứng nước mưa, không sử dụng lá ráy, trúc đào hoặc cây có nhựa trắng gây bỏng rát miệng và tiêu hoá; nếu có dấu hiệu ngộ độc/tiêu chảy mất nước nặng gọi 112.',
    ],
    relatedRecipeIds: [
      'bo_loc_nuoc_tho_ba_tang_ong_tre',
      'dun_soi_tiet_trung_nuoc_ca_inox',
      'dun_nuoc_khan_cap_ong_tre_tuoi',
      'binh_coc_tre_co_nap_thuc_dia',
      'mang_pheu_hung_nuoc_mua_la_rong',
      'lang_loc_so_cap_nuoc_duc_vai_tho',
    ],
    relatedTagIds: [
      'ong_tre_nua',
      'than_hoat_tinh_loc',
      'cat_soi_loc_tho',
      'la_ban_to_che_mua',
    ],
    emergencyNumber: '112',
    sources: [
      {
        title: 'How to Make Water Safe in an Emergency',
        author: 'Centers for Disease Control and Prevention (CDC)',
        url: 'https://www.cdc.gov/water-emergency/about/index.html',
        licenseTag: 'CC0',
        accessedAt: REVIEW_ACCESSED_AT,
      },
      {
        title: 'Two Ways to Purify Water',
        author: 'U.S. National Park Service (NPS)',
        url: 'https://www.nps.gov/articles/2wayspurifywater.htm',
        licenseTag: 'CC0',
        accessedAt: REVIEW_ACCESSED_AT,
      },
      {
        title: 'FM 3-05.70 (FM 21-76) U.S. Army Survival Manual — Water Procurement',
        author: 'U.S. Department of the Army',
        url: 'https://commons.wikimedia.org/wiki/File:FM_3-05.70_(FM_21-76)_Survival_-_May_2002.pdf',
        licenseTag: 'CC0',
        accessedAt: REVIEW_ACCESSED_AT,
      },
    ],
    licenseTag: 'self-authored',
  },
  {
    id: 'guide_cordage_and_knots',
    pillar: 'cordage_and_knots',
    titleVi: 'Dây buộc tự nhiên & Nút dây Hướng đạo cốt lõi',
    summaryVi:
      'Kỹ thuật chế tạo dây xoắn 2 tao ngược (reverse-wrap) từ xơ sợi tự nhiên, xử lý dây leo/mây dẻo nhiệt đới và 5 nút dây Hướng đạo cơ bản giúp dựng kiềng bếp, khung bạt và cáng khẩn cấp chắc chắn, dễ tháo.',
    keyPrinciplesVi: [
      'Chọn xơ sợi bền dai không chứa nhựa độc (xơ dừa khô, sợi vỏ cây dướng/cây gai, dây mây dẻo); luôn kéo thử lực đứt trước khi treo ca nước nóng hay chịu tải.',
      'Bện 2 tao xoắn ngược (reverse-wrap) theo cùng một nhịp vặn mỗi tao rồi quấn chéo ngược chiều nhau để dây tự khoá ma sát và không bị xổ khi buông tay.',
      'Ưu tiên 5 nút dây nền tảng: thuyền chài (neo đầu cột), ghế đơn (tạo vòng cố định), học viên hải quân (tăng giảm độ căng dây bạt), ráp ba chân (kiềng tripod) và ráp vuông/chữ X (khung lán).',
      'Khi dùng dây leo/mây tươi, uốn vặn nhẹ để làm mềm thớ trước khi buộc và kiểm tra độ chùng sau vài giờ khi vật liệu co ngót do khô.',
      'Gia cố các mối quấn chịu mài mòn bằng lớp mỏng nhựa cây nóng chảy (sau khi để ấm vừa đủ, tránh bỏng tay).',
    ],
    fieldWarningsVi: [
      'Không sử dụng dây tự bện hoặc dây mây tự nhiên để leo vách đá, đu người hoặc bảo hiểm tính mạng trên cao (chỉ dùng cho kết cấu trại mặt đất).',
      'Tránh cắt vỏ xung quanh toàn bộ thân cây sống (girdling) vì sẽ làm chết cây; ưu tiên thu nhặt nhánh đã ngã, bẹ rụng hoặc cây bụi phổ biến.',
      'Luôn cắt gỗ/tước sợi theo hướng rời khỏi cơ thể và giữ đùi/động mạch xa quỹ đạo lưỡi dao để tránh chấn thương nghiêm trọng cần gọi 112.',
    ],
    relatedRecipeIds: [
      'day_ben_hai_tao_xoan_nguoc',
      'xu_ly_day_leo_may_buoc_khung',
      'bo_coc_leu_vat_nganh_chong_tuot',
      'kieng_ba_chan_tripod_treo_ca_inox',
      'khung_ba_lo_cang_da_chien_tre',
      'moi_noi_quan_day_gia_co_nhua',
    ],
    relatedTagIds: [
      'xo_soi_ben_dai',
      'day_leo_deo',
      'ong_tre_nua',
      'nhua_chong_tham',
    ],
    emergencyNumber: '112',
    sources: [
      {
        title: '325 Nút Dây — Giáo trình kỹ năng Hướng đạo Việt Nam',
        author: 'Phạm Văn Nhân',
        url: 'https://hdvn.info/wp-content/uploads/2023/05/325-Nut-Day-Pham-Van-Nhan.pdf',
        licenseTag: 'academic-only',
        accessedAt: REVIEW_ACCESSED_AT,
      },
      {
        title: 'Bushcraft 101: A Field Guide to the Art of Wilderness Survival — Cordage & Knots',
        author: 'Dave Canterbury (Adams Media, 2014, ISBN 978-1440579776)',
        licenseTag: 'academic-only',
        accessedAt: REVIEW_ACCESSED_AT,
      },
    ],
    licenseTag: 'self-authored',
  },
  {
    id: 'guide_shelter_and_thermoregulation',
    pillar: 'shelter_and_thermoregulation',
    titleVi: 'Lán trú ẩn, cách nhiệt nền đất & Phòng hạ thân nhiệt',
    summaryVi:
      'Nguyên lý tạo vi khí hậu an toàn ngoài trời: chọn vị trí tránh lũ quét và cành mục, ngăn mất nhiệt do dẫn truyền xuống mặt đất ẩm, dựng mái nghiêng hoặc bạt chữ A và ứng dụng vách phản xạ nhiệt.',
    keyPrinciplesVi: [
      'Chống mất nhiệt qua mặt đất trước tiên: xây lớp đệm lá khô/cỏ khô dày tối thiểu 15–20 cm sau khi nén trước khi đầu tư thời gian vào mái che.',
      'Kiểm tra an toàn điểm dựng lán: nhìn lên trên loại trừ cành khô mục dễ gãy (widowmakers), nhìn xung quanh tránh dòng chảy tạm/suối cạn lũ quét, kiến lửa và tổ ong.',
      'Khi lợp lá bản rộng trên mái nghiêng (lean-to), xếp lá theo kiểu vảy cá từ thấp lên cao, chồng mép tối thiểu 50% để dẫn nước mưa ra ngoài.',
      'Giữ không gian lán đủ gọn để nhiệt cơ thể làm ấm không khí bên trong, đồng thời đảm bảo khe thông gió nhỏ khi trời lạnh tránh tích tụ hơi ẩm ngưng tụ.',
      'Đặt vách chắn gió phản xạ nhiệt ở phía đối diện lán qua bếp lửa, cách mép lán tối thiểu 1.2–1.5 m để phản chiếu bức xạ nhiệt mà không gây bén lửa.',
    ],
    fieldWarningsVi: [
      'Không bao giờ đốt lửa mở bên trong lán bạt kín hoặc dưới mái lá khô thấp — nguy cơ cháy lan và ngộ độc khí CO rất cao.',
      'Tránh sử dụng tàu lá có nhựa độc/gây ngứa (lá ráy, trúc đào) làm vật liệu lót nằm trực tiếp dưới da.',
      'Nếu thành viên có dấu hiệu run rẩy mất kiểm soát, lú lẫn, nói ngọng (nghi hạ thân nhiệt), cách ẩm ngay, thay đồ khô, ủ ấm và liên hệ cứu hộ 112.',
    ],
    relatedRecipeIds: [
      'mai_che_nghieng_lean_to_lop_la',
      'dem_cach_nhiet_chong_am_mat_dat',
      'cang_bat_chu_a_chong_bao',
      'keo_nhua_cay_bot_than_chong_tham',
      'vach_chan_gio_phan_xa_nhiet',
      'tam_che_mua_ba_lo_khan_cap_la_lon',
    ],
    relatedTagIds: [
      'la_ban_to_che_mua',
      'day_leo_deo',
      'xo_kho_de_chay',
      'nhua_chong_tham',
      'than_hoat_tinh_loc',
    ],
    emergencyNumber: '112',
    sources: [
      {
        title: 'FM 3-05.70 (FM 21-76) U.S. Army Survival Manual — Shelters',
        author: 'U.S. Department of the Army',
        url: 'https://commons.wikimedia.org/wiki/File:FM_3-05.70_(FM_21-76)_Survival_-_May_2002.pdf',
        licenseTag: 'CC0',
        accessedAt: REVIEW_ACCESSED_AT,
      },
      {
        title: 'SAS Survival Handbook (3rd ed.) — Camp Craft & Shelters',
        author: 'John "Lofty" Wiseman (HarperCollins, 2014, ISBN 978-0062378071)',
        licenseTag: 'academic-only',
        accessedAt: REVIEW_ACCESSED_AT,
      },
    ],
    licenseTag: 'self-authored',
  },
  {
    id: 'guide_insect_and_hazard_defense',
    pillar: 'insect_and_hazard_defense',
    titleVi: 'Phòng chống côn trùng, vắt & Thực vật/Nấm độc',
    summaryVi:
      'Biện pháp phòng vệ sinh học nhiều lớp tại rừng nhiệt đới Việt Nam: hạn chế muỗi, dĩn, vắt và kiến bằng che chắn cơ học, thảo mộc an toàn ngoài da/hun khói thoáng khí, đồng thời nhận diện nguyên tắc tránh xa thực vật độc và nấm hoang dã.',
    keyPrinciplesVi: [
      'Ưu tiên phòng vệ cơ học trước: mặc quần áo dài tay sáng màu dễ phát hiện vắt/ve, sơ vin ống quần vào tất và giũ sạch giày, võng trước khi sử dụng.',
      'Đặt bó thảo mộc hun khói ở đầu gió tại không gian thoáng khí hoặc vành đai tro nguội quanh chân lều để xua muỗi, dĩn và kiến bò.',
      'Với tinh dầu thảo mộc đập dập (sả, tràm gió, bạch đàn, bạc hà), ưu tiên xát lên mép giày, ống quần hoặc thử phản ứng kích ứng trên vùng da nhỏ trước.',
      'Duy trì vệ sinh khu bếp và cọ rửa ca inox sạch mùi thức ăn để không thu hút kiến, ruồi nhặng và động vật hoang dã vào đêm.',
      'Tuân thủ quy tắc "không chắc chắn thì không chạm, không ăn": tránh tuyệt đối nấm mọc hoang, nhựa cây trắng/vàng lạ và không dùng cành cây không rõ loài làm xiên nướng.',
    ],
    fieldWarningsVi: [
      'Chặn cứng nấm hoang dã: KHÔNG thu hái, không nếm thử và không sử dụng bất kỳ nấm hoang dã nào trong sinh tồn thực địa (Rule 3).',
      'Tránh xa các loài kịch độc phổ biến ở Việt Nam: lá ngón, trúc đào, mã tiền, mướp xác, thầu dầu, ráy — không bẻ nhựa dính mắt, không hun khói và không làm dụng cụ ăn uống.',
      'Nếu bị côn trùng/rắn độc cắn, dị ứng nặng (sưng mặt, khó thở) hoặc nghi ngộ độc, giữ nạn nhân nằm yên, không rạch hút độc, ghi nhớ thời điểm và gọi ngay 112 (liên thông 115).',
    ],
    relatedRecipeIds: [
      'bo_thao_moc_hun_khoi_xua_muoi',
      'tinh_dau_thao_moc_xat_ong_quan',
      'o_than_khoi_am_i_duoi_vong',
      'vanh_dai_tro_than_chong_kien',
      'co_rua_ca_inox_xo_soi_cat_suoi',
      'vi_kep_nuong_tre_tuoi_an_toan',
    ],
    relatedTagIds: [
      'khoi_thao_moc_xua_muoi',
      'tinh_dau_xua_con_trung',
      'than_hoat_tinh_loc',
      'ong_tre_nua',
    ],
    emergencyNumber: '112',
    sources: [
      {
        title: 'SAS Survival Handbook (3rd ed.) — Tropical Hazards & Health',
        author: 'John "Lofty" Wiseman (HarperCollins, 2014, ISBN 978-0062378071)',
        licenseTag: 'academic-only',
        accessedAt: REVIEW_ACCESSED_AT,
      },
      {
        title: 'ATP 3-50.21 Survival — Environmental & Biological Hazards',
        author: 'U.S. Department of the Army',
        url: 'https://offlinesurvivalhub.com/library/atp-3-50-21-survival',
        licenseTag: 'CC0',
        accessedAt: REVIEW_ACCESSED_AT,
      },
    ],
    licenseTag: 'self-authored',
  },
  {
    id: 'guide_leave_no_trace_and_ethics',
    pillar: 'leave_no_trace_and_ethics',
    titleVi: '7 nguyên tắc Leave No Trace & Đạo đức bảo tồn thực địa',
    summaryVi:
      'Quy chuẩn ứng xử thân thiện với hệ sinh thái rừng khi thực hành bushcraft: giảm thiểu chặt phá cây sống, bảo vệ loài quý hiếm thuộc Sách Đỏ, quản lý chất thải, nước rửa và trả lại nguyên trạng bãi trại sau chuyến đi.',
    keyPrinciplesVi: [
      'Lập kế hoạch trước (Plan Ahead & Prepare) và chỉ di chuyển/cắm trại trên bề mặt bền vững như đá, sỏi hoặc bãi trại đã có sẵn.',
      'Ưu tiên nhặt cành khô gãy tự nhiên và sử dụng nguyên liệu phổ biến không thuộc diện bảo tồn; tuyệt đối không chặt phá cây gỗ quý hoặc bóc vòng vỏ cây sống.',
      'Mang về toàn bộ rác thải không phân huỷ (kể cả bao bì nhỏ, dây dù thừa, mẩu nhôm); cọ rửa dụng cụ ăn uống bằng cát sạch và xơ sợi cách nguồn nước tự nhiên tối thiểu 60 m.',
      'Tối giản dấu vết lửa trại: dùng lại vòng lửa cũ nếu có, dập tắt bằng nước cho đến khi tro nguội hoàn toàn và rải trả lại tự nhiên khi được phép.',
      'Tôn trọng động vật hoang dã (không cho ăn, không tiếp cận tổ) và giữ yên lặng bảo vệ trải nghiệm chung của cộng đồng đi rừng.',
    ],
    fieldWarningsVi: [
      'Không thu hái, bẻ cành hoặc làm mất dấu môi trường sống của loài thuộc diện bảo tồn/Sách Đỏ Việt Nam (Rule 5).',
      'Không đổ trực tiếp nước thừa có dầu mỡ, tro kiềm đặc hoặc chất tẩy rửa xuống sông suối đầu nguồn để bảo vệ hệ thuỷ sinh và người sử dụng hạ lưu.',
      'Báo ngay 112 hoặc lực lượng kiểm lâm địa phương nếu phát hiện cháy rừng, bẫy thú trái phép hoặc người gặp nạn trong rừng.',
    ],
    relatedRecipeIds: [
      'co_rua_ca_inox_xo_soi_cat_suoi',
      'bep_ho_dakota_kin_gio',
      'dua_kep_gap_than_tre_cat',
      'muoi_khay_dung_giong_tre_che_doi',
      'gian_hong_kho_cui_am_canh_bep',
    ],
    relatedTagIds: [
      'ong_tre_nua',
      'xo_soi_ben_dai',
      'cat_soi_loc_tho',
      'go_kho_nhom_lua',
    ],
    emergencyNumber: '112',
    sources: [
      {
        title: 'The 7 Principles of Leave No Trace',
        author: 'Leave No Trace Center for Outdoor Ethics',
        url: 'https://lnt.org/why/7-principles/',
        licenseTag: 'academic-only',
        accessedAt: REVIEW_ACCESSED_AT,
      },
      {
        title: 'Leave No Trace Seven Principles',
        author: 'U.S. National Park Service (NPS)',
        url: 'https://www.nps.gov/articles/leave-no-trace-seven-principles.htm',
        licenseTag: 'CC0',
        accessedAt: REVIEW_ACCESSED_AT,
      },
    ],
    licenseTag: 'self-authored',
  },
];
