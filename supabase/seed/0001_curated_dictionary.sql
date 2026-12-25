-- =============================================================================
-- App-sinhton Curated Dictionary Seed (82 entries: 79 approved, 3 draft)
-- Generated directly from packages/core/src/data/*.ts (exact SPEC-00 DDL alignment)
-- Safe to re-run: uses INSERT ... ON CONFLICT DO UPDATE throughout.
-- Note: entry_region_availability and recipes live in 0002_curated_recipes_and_availability.sql.
-- =============================================================================

BEGIN;

-- 1. material_tags (16 canonical IDs)
INSERT INTO material_tags (id, category, is_edible_tag, created_at)
VALUES ('xo_kho_de_chay', 'fire', false, '2026-12-19T12:00:00Z')
ON CONFLICT (id) DO UPDATE SET
  category = EXCLUDED.category,
  is_edible_tag = EXCLUDED.is_edible_tag;
INSERT INTO material_tags (id, category, is_edible_tag, created_at)
VALUES ('nhua_bat_lua', 'fire', false, '2026-12-19T12:00:00Z')
ON CONFLICT (id) DO UPDATE SET
  category = EXCLUDED.category,
  is_edible_tag = EXCLUDED.is_edible_tag;
INSERT INTO material_tags (id, category, is_edible_tag, created_at)
VALUES ('go_kho_nhom_lua', 'fire', false, '2026-12-19T12:00:00Z')
ON CONFLICT (id) DO UPDATE SET
  category = EXCLUDED.category,
  is_edible_tag = EXCLUDED.is_edible_tag;
INSERT INTO material_tags (id, category, is_edible_tag, created_at)
VALUES ('ong_tre_nua', 'structure', false, '2026-12-19T12:00:00Z')
ON CONFLICT (id) DO UPDATE SET
  category = EXCLUDED.category,
  is_edible_tag = EXCLUDED.is_edible_tag;
INSERT INTO material_tags (id, category, is_edible_tag, created_at)
VALUES ('xo_soi_ben_dai', 'cordage', false, '2026-12-19T12:00:00Z')
ON CONFLICT (id) DO UPDATE SET
  category = EXCLUDED.category,
  is_edible_tag = EXCLUDED.is_edible_tag;
INSERT INTO material_tags (id, category, is_edible_tag, created_at)
VALUES ('day_leo_deo', 'cordage', false, '2026-12-19T12:00:00Z')
ON CONFLICT (id) DO UPDATE SET
  category = EXCLUDED.category,
  is_edible_tag = EXCLUDED.is_edible_tag;
INSERT INTO material_tags (id, category, is_edible_tag, created_at)
VALUES ('nhua_chong_tham', 'structure', false, '2026-12-19T12:00:00Z')
ON CONFLICT (id) DO UPDATE SET
  category = EXCLUDED.category,
  is_edible_tag = EXCLUDED.is_edible_tag;
INSERT INTO material_tags (id, category, is_edible_tag, created_at)
VALUES ('la_ban_to_che_mua', 'structure', false, '2026-12-19T12:00:00Z')
ON CONFLICT (id) DO UPDATE SET
  category = EXCLUDED.category,
  is_edible_tag = EXCLUDED.is_edible_tag;
INSERT INTO material_tags (id, category, is_edible_tag, created_at)
VALUES ('than_hoat_tinh_loc', 'water', false, '2026-12-19T12:00:00Z')
ON CONFLICT (id) DO UPDATE SET
  category = EXCLUDED.category,
  is_edible_tag = EXCLUDED.is_edible_tag;
INSERT INTO material_tags (id, category, is_edible_tag, created_at)
VALUES ('cat_soi_loc_tho', 'water', false, '2026-12-19T12:00:00Z')
ON CONFLICT (id) DO UPDATE SET
  category = EXCLUDED.category,
  is_edible_tag = EXCLUDED.is_edible_tag;
INSERT INTO material_tags (id, category, is_edible_tag, created_at)
VALUES ('tinh_dau_xua_con_trung', 'insect', false, '2026-12-19T12:00:00Z')
ON CONFLICT (id) DO UPDATE SET
  category = EXCLUDED.category,
  is_edible_tag = EXCLUDED.is_edible_tag;
INSERT INTO material_tags (id, category, is_edible_tag, created_at)
VALUES ('khoi_thao_moc_xua_muoi', 'insect', false, '2026-12-19T12:00:00Z')
ON CONFLICT (id) DO UPDATE SET
  category = EXCLUDED.category,
  is_edible_tag = EXCLUDED.is_edible_tag;
INSERT INTO material_tags (id, category, is_edible_tag, created_at)
VALUES ('gia_vi_thom_an_toan', 'food_spice', true, '2026-12-19T12:00:00Z')
ON CONFLICT (id) DO UPDATE SET
  category = EXCLUDED.category,
  is_edible_tag = EXCLUDED.is_edible_tag;
INSERT INTO material_tags (id, category, is_edible_tag, created_at)
VALUES ('la_goi_nuong_an_toan', 'food_spice', true, '2026-12-19T12:00:00Z')
ON CONFLICT (id) DO UPDATE SET
  category = EXCLUDED.category,
  is_edible_tag = EXCLUDED.is_edible_tag;
INSERT INTO material_tags (id, category, is_edible_tag, created_at)
VALUES ('vi_chua_tu_nhien_an_toan', 'food_spice', true, '2026-12-19T12:00:00Z')
ON CONFLICT (id) DO UPDATE SET
  category = EXCLUDED.category,
  is_edible_tag = EXCLUDED.is_edible_tag;
INSERT INTO material_tags (id, category, is_edible_tag, created_at)
VALUES ('da_cung_danh_lua', 'mineral', false, '2026-12-19T12:00:00Z')
ON CONFLICT (id) DO UPDATE SET
  category = EXCLUDED.category,
  is_edible_tag = EXCLUDED.is_edible_tag;

-- 2. material_tag_i18n (vi)
INSERT INTO material_tag_i18n (tag_id, locale, label, description)
VALUES ('xo_kho_de_chay', 'vi', 'Xơ khô dễ cháy', 'Vật liệu bùi nhùi khô dạng sợi mịn, dễ bắt tia lửa từ đá lửa hoặc bật lửa.')
ON CONFLICT (tag_id, locale) DO UPDATE SET
  label = EXCLUDED.label,
  description = EXCLUDED.description;
INSERT INTO material_tag_i18n (tag_id, locale, label, description)
VALUES ('nhua_bat_lua', 'vi', 'Nhựa bắt lửa', 'Nhựa cây hoặc gỗ giàu nhựa thông giúp duy trì ngọn lửa ngay cả trong điều kiện ẩm.')
ON CONFLICT (tag_id, locale) DO UPDATE SET
  label = EXCLUDED.label,
  description = EXCLUDED.description;
INSERT INTO material_tag_i18n (tag_id, locale, label, description)
VALUES ('go_kho_nhom_lua', 'vi', 'Gỗ khô nhóm lửa', 'Cành hoặc thân gỗ khô kiệt, không mục nát, dùng làm củi mồi và củi chính.')
ON CONFLICT (tag_id, locale) DO UPDATE SET
  label = EXCLUDED.label,
  description = EXCLUDED.description;
INSERT INTO material_tag_i18n (tag_id, locale, label, description)
VALUES ('ong_tre_nua', 'vi', 'Ống tre / nứa', 'Thân rỗng có đốt kín dùng làm khung lán, máng dẫn nước, vật chứa hoặc dụng cụ trại.')
ON CONFLICT (tag_id, locale) DO UPDATE SET
  label = EXCLUDED.label,
  description = EXCLUDED.description;
INSERT INTO material_tag_i18n (tag_id, locale, label, description)
VALUES ('xo_soi_ben_dai', 'vi', 'Xơ sợi bền dai', 'Sợi vỏ cây, xơ dừa hoặc bẹ lá phơi khô có thể xoắn thành dây buộc thực địa.')
ON CONFLICT (tag_id, locale) DO UPDATE SET
  label = EXCLUDED.label,
  description = EXCLUDED.description;
INSERT INTO material_tag_i18n (tag_id, locale, label, description)
VALUES ('day_leo_deo', 'vi', 'Dây leo dẻo', 'Thân dây mây hoặc dây leo già có độ dẻo cao dùng chằng buộc khung trại tạm.')
ON CONFLICT (tag_id, locale) DO UPDATE SET
  label = EXCLUDED.label,
  description = EXCLUDED.description;
INSERT INTO material_tag_i18n (tag_id, locale, label, description)
VALUES ('nhua_chong_tham', 'vi', 'Nhựa chống thấm', 'Nhựa cây tự nhiên hỗ trợ trám khe hở hoặc phủ chống ẩm cho dụng cụ gỗ/tre.')
ON CONFLICT (tag_id, locale) DO UPDATE SET
  label = EXCLUDED.label,
  description = EXCLUDED.description;
INSERT INTO material_tag_i18n (tag_id, locale, label, description)
VALUES ('la_ban_to_che_mua', 'vi', 'Lá bản to che mưa', 'Tán lá rộng, gân bền dùng lợp mái lán, lót nền cách ẩm hoặc che chắn nắng mưa.')
ON CONFLICT (tag_id, locale) DO UPDATE SET
  label = EXCLUDED.label,
  description = EXCLUDED.description;
INSERT INTO material_tag_i18n (tag_id, locale, label, description)
VALUES ('than_hoat_tinh_loc', 'vi', 'Than hoạt tính lọc', 'Than gỗ sạch đập vụn dùng làm tầng lọc sơ bộ hấp phụ mùi và tạp chất hữu cơ (không thay thế đun sôi).')
ON CONFLICT (tag_id, locale) DO UPDATE SET
  label = EXCLUDED.label,
  description = EXCLUDED.description;
INSERT INTO material_tag_i18n (tag_id, locale, label, description)
VALUES ('cat_soi_loc_tho', 'vi', 'Cát sỏi lọc thô', 'Cát sạch và sỏi suối phân tầng để lọc cặn lơ lửng trước khi xử lý khử khuẩn bằng nhiệt.')
ON CONFLICT (tag_id, locale) DO UPDATE SET
  label = EXCLUDED.label,
  description = EXCLUDED.description;
INSERT INTO material_tag_i18n (tag_id, locale, label, description)
VALUES ('tinh_dau_xua_con_trung', 'vi', 'Tinh dầu xua côn trùng', 'Lá, vỏ hoặc quả giàu tinh dầu thơm mạnh hỗ trợ xua muỗi ngoài trời; không tự chưng cất để uống.')
ON CONFLICT (tag_id, locale) DO UPDATE SET
  label = EXCLUDED.label,
  description = EXCLUDED.description;
INSERT INTO material_tag_i18n (tag_id, locale, label, description)
VALUES ('khoi_thao_moc_xua_muoi', 'vi', 'Khói thảo mộc xua muỗi', 'Vật liệu thực vật không độc khi hong khói nhẹ quanh khu trại thoáng khí nhằm hạn chế côn trùng.')
ON CONFLICT (tag_id, locale) DO UPDATE SET
  label = EXCLUDED.label,
  description = EXCLUDED.description;
INSERT INTO material_tag_i18n (tag_id, locale, label, description)
VALUES ('gia_vi_thom_an_toan', 'vi', 'Gia vị thơm an toàn', 'Thuộc danh mục whitelist nghiêm ngặt; bắt buộc kiểm tra đối chiếu 3 bước vật lý và độ tin cậy >= 0.85 trước khi sử dụng.')
ON CONFLICT (tag_id, locale) DO UPDATE SET
  label = EXCLUDED.label,
  description = EXCLUDED.description;
INSERT INTO material_tag_i18n (tag_id, locale, label, description)
VALUES ('la_goi_nuong_an_toan', 'vi', 'Lá gói nướng an toàn', 'Lá bản rộng không độc, có mùi thơm hoặc dai nhiệt dùng gói thực phẩm nướng trại; phải xác nhận đúng loài và rửa sạch.')
ON CONFLICT (tag_id, locale) DO UPDATE SET
  label = EXCLUDED.label,
  description = EXCLUDED.description;
INSERT INTO material_tag_i18n (tag_id, locale, label, description)
VALUES ('vi_chua_tu_nhien_an_toan', 'vi', 'Vị chua tự nhiên an toàn', 'Bộ phận thực vật thuộc whitelist tạo vị chua dịu khi nấu chín; tuyệt đối không dùng nếu chưa xác minh chắc chắn loài.')
ON CONFLICT (tag_id, locale) DO UPDATE SET
  label = EXCLUDED.label,
  description = EXCLUDED.description;
INSERT INTO material_tag_i18n (tag_id, locale, label, description)
VALUES ('da_cung_danh_lua', 'vi', 'Đá cứng đánh lửa', 'Khoáng vật cứng có cạnh sắc (độ cứng cao hơn thép) dùng tạo tia lửa với đá lửa hoặc thép đánh lửa.')
ON CONFLICT (tag_id, locale) DO UPDATE SET
  label = EXCLUDED.label,
  description = EXCLUDED.description;

-- 3. gear_items (10 canonical IDs)
INSERT INTO gear_items (id, name_vi, category, description_vi, is_default_preset)
VALUES ('dao_gam', 'Dao găm dã ngoại', 'cutting', 'Dao lưỡi thép cố định (full-tang) hoặc dao gấp có khoá an toàn, sống dao dày, cán chống trượt (gỗ, cao su hoặc G10), thường đi kèm bao da/kydex. Vai trò thực địa: chẻ củi mồi nhỏ, vót que feather stick, gọt cọc lán, tách xơ sợi vỏ cây và sơ chế gia vị/thực phẩm an toàn (vệ sinh sạch trước khi tiếp xúc đồ ăn).', true)
ON CONFLICT (id) DO UPDATE SET
  name_vi = EXCLUDED.name_vi,
  category = EXCLUDED.category,
  description_vi = EXCLUDED.description_vi,
  is_default_preset = EXCLUDED.is_default_preset;
INSERT INTO gear_items (id, name_vi, category, description_vi, is_default_preset)
VALUES ('bat_lua', 'Bật lửa', 'fire', 'Bật lửa gas bỏ túi thân nhựa trong/màu hoặc kim loại, đầu chụp chắn gió có bánh xe đánh lửa hoặc nút bấm áp điện. Vai trò thực địa: tạo ngọn lửa nhanh để nhóm bùi nhùi khô, đốt nến/đuốc nhựa thông hoặc châm bếp khi thời tiết thuận lợi; cần bọc kín chống ẩm và luôn có phương án dự phòng.', true)
ON CONFLICT (id) DO UPDATE SET
  name_vi = EXCLUDED.name_vi,
  category = EXCLUDED.category,
  description_vi = EXCLUDED.description_vi,
  is_default_preset = EXCLUDED.is_default_preset;
INSERT INTO gear_items (id, name_vi, category, description_vi, is_default_preset)
VALUES ('da_lua', 'Đá lửa (ferro rod)', 'fire', 'Thanh hợp kim ferrocerium hình trụ màu đen xám có tay cầm gỗ/nhựa, thường buộc kèm miếng thép gạt cạnh sắc (striker) bằng dây dù. Vai trò thực địa: tạo chùm tia lửa nhiệt rất cao kể cả khi ẩm ướt hay trên độ cao gió lớn để bắt cháy bùi nhùi xơ khô hoặc nhựa thông.', false)
ON CONFLICT (id) DO UPDATE SET
  name_vi = EXCLUDED.name_vi,
  category = EXCLUDED.category,
  description_vi = EXCLUDED.description_vi,
  is_default_preset = EXCLUDED.is_default_preset;
INSERT INTO gear_items (id, name_vi, category, description_vi, is_default_preset)
VALUES ('ca_inox', 'Ca inox đun nước', 'container', 'Ca thép không gỉ đơn lớp (không cách nhiệt chân không) màu bạc mờ/bóng, có quai cầm gấp gọn hoặc nắp đậy chịu nhiệt trực tiếp trên bếp lửa. Vai trò thực địa: đun sôi tiệt trùng nước sau lọc thô, hãm trà thảo mộc, nấu canh chua hoặc hấp thực phẩm an toàn.', true)
ON CONFLICT (id) DO UPDATE SET
  name_vi = EXCLUDED.name_vi,
  category = EXCLUDED.category,
  description_vi = EXCLUDED.description_vi,
  is_default_preset = EXCLUDED.is_default_preset;
INSERT INTO gear_items (id, name_vi, category, description_vi, is_default_preset)
VALUES ('day_du', 'Dây dù (paracord)', 'cordage', 'Cuộn hoặc đoạn dây dệt vỏ nylon bện chặt màu trơn/ngụy trang (thường loại 550 có 7 lõi sợi nhỏ bên trong), bền nhẹ và ít mục khi ướt. Vai trò thực địa: căng tấm bạt chữ A, buộc kiềng ba chân treo ca inox, chằng khung lán, neo ba lô và rút lõi làm dây câu/buộc mịn.', true)
ON CONFLICT (id) DO UPDATE SET
  name_vi = EXCLUDED.name_vi,
  category = EXCLUDED.category,
  description_vi = EXCLUDED.description_vi,
  is_default_preset = EXCLUDED.is_default_preset;
INSERT INTO gear_items (id, name_vi, category, description_vi, is_default_preset)
VALUES ('binh_nuoc', 'Bình nước', 'water', 'Bình đựng nước dã ngoại (nhựa cứng BPA-free, nhôm hoặc inox) hình trụ miệng rộng hoặc hẹp có nắp vặn kín gioăng cao su và móc treo. Vai trò thực địa: trữ và mang nước đã đun sôi/xử lý sạch, hứng nước mưa hoặc chứa nước chờ lọc.', true)
ON CONFLICT (id) DO UPDATE SET
  name_vi = EXCLUDED.name_vi,
  category = EXCLUDED.category,
  description_vi = EXCLUDED.description_vi,
  is_default_preset = EXCLUDED.is_default_preset;
INSERT INTO gear_items (id, name_vi, category, description_vi, is_default_preset)
VALUES ('vai_loc_tho', 'Vải lọc thô', 'water', 'Miếng khăn cotton sạch, vải xô (cheesecloth) hoặc vải muslin dệt thưa màu trắng ngà/mộc, mềm và thấm nhanh. Vai trò thực địa: lọc sơ cấp bùn đất, lá mục và cặn lơ lửng trước khi cho qua tầng cát–sỏi–than tre; TUYỆT ĐỐI không thay thế bước đun sôi khử khuẩn.', false)
ON CONFLICT (id) DO UPDATE SET
  name_vi = EXCLUDED.name_vi,
  category = EXCLUDED.category,
  description_vi = EXCLUDED.description_vi,
  is_default_preset = EXCLUDED.is_default_preset;
INSERT INTO gear_items (id, name_vi, category, description_vi, is_default_preset)
VALUES ('tam_bat_nho', 'Tấm bạt nhỏ (tarp)', 'shelter', 'Tấm bạt chống thấm hình chữ nhật nhẹ (silnylon, polyester phủ PU hoặc bạt PE), viền có khoen kim loại hoặc vòng dây neo góc. Vai trò thực địa: căng mái chữ A hoặc mái nghiêng che mưa gió, chắn sương đêm, hứng nước mưa sạch hoặc làm lớp lót cách ẩm mặt đất.', false)
ON CONFLICT (id) DO UPDATE SET
  name_vi = EXCLUDED.name_vi,
  category = EXCLUDED.category,
  description_vi = EXCLUDED.description_vi,
  is_default_preset = EXCLUDED.is_default_preset;
INSERT INTO gear_items (id, name_vi, category, description_vi, is_default_preset)
VALUES ('cua_gap', 'Cưa gấp', 'cutting', 'Cưa tay nhỏ gọn có lưỡi thép răng sắc gấp gọn được vào cán nhựa/cao su cầm tay có chốt khoá an toàn. Vai trò thực địa: cắt cành gỗ khô rụng làm củi, cưa đốt ống tre nứa làm vật chứa/bộ lọc nước hoặc khung lán nhanh gọn, ít tốn sức và an toàn hơn chặt bằng dao.', false)
ON CONFLICT (id) DO UPDATE SET
  name_vi = EXCLUDED.name_vi,
  category = EXCLUDED.category,
  description_vi = EXCLUDED.description_vi,
  is_default_preset = EXCLUDED.is_default_preset;
INSERT INTO gear_items (id, name_vi, category, description_vi, is_default_preset)
VALUES ('den_pin', 'Đèn pin', 'lighting', 'Đèn pin cầm tay thân hợp kim nhôm hoặc đèn đeo đầu có dây thun co giãn, choá LED chống nước và nhiều mức sáng (kèm chế độ nhấp nháy SOS). Vai trò thực địa: quan sát đường đi, nhận diện vật liệu/dựng trại trong bóng tối, kiểm tra côn trùng/động vật nguy hiểm và phát tín hiệu cầu cứu 112 ban đêm.', true)
ON CONFLICT (id) DO UPDATE SET
  name_vi = EXCLUDED.name_vi,
  category = EXCLUDED.category,
  description_vi = EXCLUDED.description_vi,
  is_default_preset = EXCLUDED.is_default_preset;

-- 4. catalog_entries (82 curated entries)
INSERT INTO catalog_entries (
  id, entry_type, scientific_name, common_name_vi, aliases_vi,
  safety_label, edible_whitelist, is_protected, protected_note_vi,
  description_vi, identification_traits, lookalike_warnings,
  region_codes, media, status, review_level, reviewed_by, reviewed_at,
  sources, license_tag, is_quarantined, created_at, updated_at
) VALUES (
  'cymbopogon_citratus', 'plant', 'Cymbopogon citratus', 'Sả', ARRAY['Sả chanh', 'Hương mao', 'Củ sả']::text[],
  'safe_whitelist', true, false, NULL,
  'Cây cỏ sống lâu năm mọc thành bụi dày, thân giả màu trắng xanh phồng ở gốc, lá dài mảnh sắc cạnh giàu tinh dầu thơm mùi chanh đặc trưng. Phổ biến tại vườn đồi, ven nương và các trại sinh thái khắp Việt Nam; dùng làm gia vị thơm, gói nướng và lá khô xua muỗi.', '{"leafShapeVi":"Lá hình dải dài 50–100 cm, rộng 1–1,5 cm, mép ráp sắc, gân song song rõ, đầu rủ xuống.","stemBarkVi":"Thân giả tạo thành từ nhiều bẹ lá xếp chặt ôm nhau, gốc màu trắng phớt tím hoặc xanh nhạt.","odorVi":"Vò lá hoặc bẹ gốc toả mùi tinh dầu chanh tươi mạnh và rất dễ nhận biết.","habitatVi":"Đất tơi xốp đủ nắng, ven nương rẫy, bờ ao và vùng đồi trung du đến đồng bằng.","textureVi":"Mặt lá và mép lá hơi nhám ráp, có thể gây xước nhẹ nếu tuốt ngược chiều.","tasteAndAromaVi":"Vị cay nhẹ ấm dịu, thơm tươi mùi chanh sả rõ nét (giàu citral), hậu thanh mát không đắng gắt.","culinaryPrepNoteVi":"Bóc bỏ bẹ ngoài già khô, rửa sạch gốc trắng bằng nước an toàn rồi đập dập hoặc thái lát mỏng để giải phóng tinh dầu; thân cứng dùng xiên nướng thịt/cá, thả vào canh chua hoặc hãm trà gừng sả nóng."}'::jsonb, '[{"nameVi":"Cỏ tranh","scientificName":"Imperata cylindrica","keyDifferencesVi":"Cỏ tranh mọc lan bằng thân rễ ngầm rải rác (không thành bụi bẹ phình tròn), gân giữa trắng nổi rõ và vò lá KHÔNG có mùi chanh.","toxicitySummaryVi":"Không độc nhưng lá cứng sắc gây rách da và không dùng làm gia vị.","relatedEntryId":"imperata_cylindrica"},{"nameVi":"Sả java (sả xua muỗi)","scientificName":"Cymbopogon winterianus","keyDifferencesVi":"Bẹ lá sả java thường ánh đỏ tía đậm hơn, lá rộng và rủ mạnh hơn, mùi hăng gắt giống dầu gió hơn mùi chanh dịu của sả chanh.","toxicitySummaryVi":"Ít dùng ăn trực tiếp; tinh dầu đậm đặc có thể gây kích ứng niêm mạc nếu dùng quá liều."}]'::jsonb,
  ARRAY['tay_bac', 'dong_bac', 'bac_trung_bo_truong_son', 'tay_nguyen', 'dong_nam_bo', 'ngap_man_tram_nam_bo']::text[], '[]'::jsonb, 'approved', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-19T12:00:00Z',
  '[{"title":"Cây cỏ Việt Nam (Quyển III)","author":"Phạm Hoàng Hộ","url":"https://www.worldcat.org/title/cay-co-viet-nam/oclc/46670289","licenseTag":"academic-only","accessedAt":"2026-12-19"},{"title":"GBIF Backbone Taxonomy — Cymbopogon citratus","author":"GBIF Secretariat","url":"https://www.gbif.org/species/2705275","licenseTag":"CC-BY","accessedAt":"2026-12-19"},{"title":"Useful Tropical Plants — Cymbopogon citratus","author":"Ken Fern","url":"https://tropical.theferns.info/viewtropical.php?id=Cymbopogon+citratus","licenseTag":"CC-BY-NC","accessedAt":"2026-12-19"}]'::jsonb, 'self-authored', false, '2026-12-19T12:00:00Z', '2026-12-19T12:00:00Z'
)
ON CONFLICT (id) DO UPDATE SET
  entry_type = EXCLUDED.entry_type,
  scientific_name = EXCLUDED.scientific_name,
  common_name_vi = EXCLUDED.common_name_vi,
  aliases_vi = EXCLUDED.aliases_vi,
  safety_label = EXCLUDED.safety_label,
  edible_whitelist = EXCLUDED.edible_whitelist,
  is_protected = EXCLUDED.is_protected,
  protected_note_vi = EXCLUDED.protected_note_vi,
  description_vi = EXCLUDED.description_vi,
  identification_traits = EXCLUDED.identification_traits,
  lookalike_warnings = EXCLUDED.lookalike_warnings,
  region_codes = EXCLUDED.region_codes,
  media = EXCLUDED.media,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;
INSERT INTO catalog_entries (
  id, entry_type, scientific_name, common_name_vi, aliases_vi,
  safety_label, edible_whitelist, is_protected, protected_note_vi,
  description_vi, identification_traits, lookalike_warnings,
  region_codes, media, status, review_level, reviewed_by, reviewed_at,
  sources, license_tag, is_quarantined, created_at, updated_at
) VALUES (
  'piper_sarmentosum', 'plant', 'Piper sarmentosum', 'Lá lốt', ARRAY['Tất bát', 'Lốt']::text[],
  'safe_whitelist', true, false, NULL,
  'Cây thân thảo mọc bò sát đất ở nơi ẩm râm, thân có đốt phồng nhẹ và rễ phụ bám đất. Lá hình tim bóng xanh đậm có mùi thơm cay ấm đặc trưng, thường dùng làm gia vị thơm và lá gói nướng trại khi đã xác nhận đúng loài và rửa sạch.', '{"leafShapeVi":"Lá đơn mọc so le, hình tim tròn, dài 7–14 cm, mặt trên bóng xanh đậm với 5–7 gân gốc toả hình chân vịt.","stemBarkVi":"Thân thảo mềm, màu xanh lục, có đốt rõ, dễ bén rễ ở các mấu chạm đất.","odorVi":"Vò lá có mùi thơm cay dịu ấm đặc trưng của họ Hồ tiêu.","habitatVi":"Nơi ẩm mát dưới tán cây, bờ khe, bìa rừng thứ sinh và đất vườn râm.","textureVi":"Mặt lá bóng mịn hơi giòn, không có lông cứng.","tasteAndAromaVi":"Vị cay ấm dịu nhẹ, mùi thơm nồng thoang thoảng tiêu xanh pha thảo mộc đất ẩm, hậu hơi bùi và không hắc như trầu không.","culinaryPrepNoteVi":"Chọn lá bánh tẻ xanh bóng không sâu rách, rửa sạch từng lá bằng nước an toàn và thấm ráo; úp mặt nhám vào trong khi cuốn thịt/cá kẹp tre nướng than hồng để giữ nước và dậy hương; nấu chín kỹ trước khi ăn."}'::jsonb, '[{"nameVi":"Trầu không","scientificName":"Piper betle","keyDifferencesVi":"Trầu không là dây leo thân gỗ bám cao, lá dày cứng hơn và mùi thơm hắc cay nồng hơn hẳn lá lốt mọc bò sát đất.","toxicitySummaryVi":"Không độc cấp tính nhưng vị cay gắt, không thay thế làm rau cuốn/nướng thông thường."},{"nameVi":"Một số loài dây họ Hồ tiêu rừng","scientificName":"Piper spp.","keyDifferencesVi":"Các loài tiêu rừng có thể có lá nhám có lông hoặc thân leo cao; cần kiểm tra đủ gân lá bóng, thân thảo thấp và mùi thơm đặc trưng.","toxicitySummaryVi":"Chưa xác minh an toàn thực phẩm với loài hoang dã chưa định danh chính xác."}]'::jsonb,
  ARRAY['tay_bac', 'dong_bac', 'bac_trung_bo_truong_son', 'tay_nguyen', 'dong_nam_bo', 'ngap_man_tram_nam_bo']::text[], '[]'::jsonb, 'approved', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-19T12:00:00Z',
  '[{"title":"Cây cỏ Việt Nam (Quyển I)","author":"Phạm Hoàng Hộ","url":"https://www.worldcat.org/title/cay-co-viet-nam/oclc/46670289","licenseTag":"academic-only","accessedAt":"2026-12-19"},{"title":"GBIF Backbone Taxonomy — Piper sarmentosum","author":"GBIF Secretariat","url":"https://www.gbif.org/species/4191172","licenseTag":"CC-BY","accessedAt":"2026-12-19"},{"title":"Useful Tropical Plants — Piper sarmentosum","author":"Ken Fern","url":"https://tropical.theferns.info/viewtropical.php?id=Piper+sarmentosum","licenseTag":"CC-BY-NC","accessedAt":"2026-12-19"}]'::jsonb, 'self-authored', false, '2026-12-19T12:00:00Z', '2026-12-19T12:00:00Z'
)
ON CONFLICT (id) DO UPDATE SET
  entry_type = EXCLUDED.entry_type,
  scientific_name = EXCLUDED.scientific_name,
  common_name_vi = EXCLUDED.common_name_vi,
  aliases_vi = EXCLUDED.aliases_vi,
  safety_label = EXCLUDED.safety_label,
  edible_whitelist = EXCLUDED.edible_whitelist,
  is_protected = EXCLUDED.is_protected,
  protected_note_vi = EXCLUDED.protected_note_vi,
  description_vi = EXCLUDED.description_vi,
  identification_traits = EXCLUDED.identification_traits,
  lookalike_warnings = EXCLUDED.lookalike_warnings,
  region_codes = EXCLUDED.region_codes,
  media = EXCLUDED.media,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;
INSERT INTO catalog_entries (
  id, entry_type, scientific_name, common_name_vi, aliases_vi,
  safety_label, edible_whitelist, is_protected, protected_note_vi,
  description_vi, identification_traits, lookalike_warnings,
  region_codes, media, status, review_level, reviewed_by, reviewed_at,
  sources, license_tag, is_quarantined, created_at, updated_at
) VALUES (
  'perilla_frutescens', 'plant', 'Perilla frutescens', 'Tía tô', ARRAY['Tử tô', 'É tía']::text[],
  'safe_whitelist', true, false, NULL,
  'Cây thảo thân vuông thuộc họ Hoa môi, mọc thẳng cao 0,5–1 m, lá mọc đối mép răng cưa sâu, mặt dưới thường có màu tím đỏ đặc trưng. Mùi thơm ấm dịu, an toàn dùng làm gia vị khi vượt qua checklist đối chiếu vật lý.', '{"leafShapeVi":"Lá đơn mọc đối chữ thập, hình trứng đầu nhọn, mép răng cưa to, mặt dưới tím tía hoặc xanh tía có gân nổi rõ.","stemBarkVi":"Thân non tiết diện vuông rõ rệt, có lông mềm thưa, ánh tím ở đốt thân.","odorVi":"Vò lá dậy mùi thơm thảo mộc ấm đặc trưng của tía tô.","habitatVi":"Đất ẩm thoáng sáng, nương rẫy, ven làng và bãi bồi.","textureVi":"Lá mỏng, bề mặt hơi nhăn giữa các gân, có lông mịn nhẹ.","tasteAndAromaVi":"Mùi thơm nồng ấm đặc trưng họ Hoa môi (perillaldehyde), vị cay dịu hơi chát nhẹ lúc đầu, hậu ấm bụng dễ chịu.","culinaryPrepNoteVi":"Hái lá và ngọn non có mặt dưới tím rõ, rửa sạch bằng nước an toàn; để ráo rồi thái rối cho vào món nóng ngay khi vừa nhấc khỏi bếp hoặc hãm cùng gừng/hẹ trong nước sôi 3–5 phút để giữ trọn tinh dầu."}'::jsonb, '[{"nameVi":"Tía tô dại / Húng rừng không rõ loài","scientificName":"Lamiaceae spp.","keyDifferencesVi":"Một số loài cỏ họ Hoa môi có thân vuông tương tự nhưng hoa sắc khác, lá có lông dày hơn hoặc mùi hắc khó chịu.","toxicitySummaryVi":"Tránh sử dụng nếu không đúng mùi thơm tía tô đặc trưng và sắc tím đặc trưng ở mặt dưới lá."}]'::jsonb,
  ARRAY['tay_bac', 'dong_bac', 'bac_trung_bo_truong_son', 'tay_nguyen', 'dong_nam_bo']::text[], '[]'::jsonb, 'approved', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-19T12:00:00Z',
  '[{"title":"Cây cỏ Việt Nam (Quyển II)","author":"Phạm Hoàng Hộ","url":"https://www.worldcat.org/title/cay-co-viet-nam/oclc/46670289","licenseTag":"academic-only","accessedAt":"2026-12-19"},{"title":"GBIF Backbone Taxonomy — Perilla frutescens","author":"GBIF Secretariat","url":"https://www.gbif.org/species/5341394","licenseTag":"CC-BY","accessedAt":"2026-12-19"},{"title":"Plants For A Future — Perilla frutescens","author":"PFAF Database","url":"https://pfaf.org/user/Plant.aspx?LatinName=Perilla+frutescens","licenseTag":"CC-BY-NC","accessedAt":"2026-12-19"}]'::jsonb, 'self-authored', false, '2026-12-19T12:00:00Z', '2026-12-19T12:00:00Z'
)
ON CONFLICT (id) DO UPDATE SET
  entry_type = EXCLUDED.entry_type,
  scientific_name = EXCLUDED.scientific_name,
  common_name_vi = EXCLUDED.common_name_vi,
  aliases_vi = EXCLUDED.aliases_vi,
  safety_label = EXCLUDED.safety_label,
  edible_whitelist = EXCLUDED.edible_whitelist,
  is_protected = EXCLUDED.is_protected,
  protected_note_vi = EXCLUDED.protected_note_vi,
  description_vi = EXCLUDED.description_vi,
  identification_traits = EXCLUDED.identification_traits,
  lookalike_warnings = EXCLUDED.lookalike_warnings,
  region_codes = EXCLUDED.region_codes,
  media = EXCLUDED.media,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;
INSERT INTO catalog_entries (
  id, entry_type, scientific_name, common_name_vi, aliases_vi,
  safety_label, edible_whitelist, is_protected, protected_note_vi,
  description_vi, identification_traits, lookalike_warnings,
  region_codes, media, status, review_level, reviewed_by, reviewed_at,
  sources, license_tag, is_quarantined, created_at, updated_at
) VALUES (
  'zingiber_officinale', 'plant', 'Zingiber officinale', 'Gừng', ARRAY['Khương', 'Sinh khương']::text[],
  'safe_whitelist', true, false, NULL,
  'Cây thảo sống lâu năm có thân rễ nằm ngang phân nhánh, ruột vàng nhạt cay thơm. Thân giả mọc thẳng từ bẹ lá ôm nhau, lá hình mác dài hẹp mọc xếp 2 dãy rõ rệt. Thuộc whitelist gia vị khi đã xác nhận đúng thân rễ có mùi cay gừng.', '{"leafShapeVi":"Lá hình mác hẹp dài 15–25 cm, mọc so le xếp thành hai hàng đối xứng trên thân giả.","stemBarkVi":"Thân giả nhẵn cao 0,6–1 m; thân rễ ngầm phân nhánh, vỏ màu nâu vàng nhạt.","odorVi":"Cắt hoặc bẻ thân rễ toả mùi gừng cay ấm nồng đặc trưng không lẫn được.","habitatVi":"Đất thịt nhẹ giàu mùn, thoát nước tốt, hơi che bóng vùng đồi trung du và núi thấp.","textureVi":"Thân rễ chắc nhiều xơ khi già, lát cắt có tinh dầu hơi ẩm.","tasteAndAromaVi":"Vị cay nóng ấm nồng rõ rệt (gingerol/shogaol), mùi thơm gừng tươi hăng ấm đặc trưng, hậu sảng khoái không đắng khét.","culinaryPrepNoteVi":"Cạo bỏ lớp vỏ nâu mỏng và đất cát kẽ củ, rửa lại bằng nước an toàn; đập dập hoặc thái lát mỏng thả vào ca inox đun sôi hãm trà nóng, ướp khử tanh cá/thịt nướng gói lá hoặc nấu canh chua."}'::jsonb, '[{"nameVi":"Gừng gió / Ngải dại","scientificName":"Zingiber zerumbet","keyDifferencesVi":"Thân rễ gừng gió thường có vị đắng hắc và mùi nồng khét khác với mùi cay ấm quen thuộc của gừng ăn; cụm hoa hình chóp đỏ rực trên cuống riêng.","toxicitySummaryVi":"Không nên ăn sống bừa bãi khi chưa phân biệt chắc chắn loài."},{"nameVi":"Nghệ / Riềng","scientificName":"Curcuma longa","keyDifferencesVi":"Củ nghệ ruột vàng cam đậm đặc và nhuộm vàng da tay; củ riềng to cứng, thớ gỗ hơn và mùi thơm dịu hăng riêng biệt.","toxicitySummaryVi":"Nhóm này không độc nhưng khác công dụng và hương vị chế biến."}]'::jsonb,
  ARRAY['tay_bac', 'dong_bac', 'bac_trung_bo_truong_son', 'tay_nguyen', 'dong_nam_bo']::text[], '[]'::jsonb, 'approved', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-19T12:00:00Z',
  '[{"title":"Cây cỏ Việt Nam (Quyển III)","author":"Phạm Hoàng Hộ","url":"https://www.worldcat.org/title/cay-co-viet-nam/oclc/46670289","licenseTag":"academic-only","accessedAt":"2026-12-19"},{"title":"GBIF Backbone Taxonomy — Zingiber officinale","author":"GBIF Secretariat","url":"https://www.gbif.org/species/2757280","licenseTag":"CC-BY","accessedAt":"2026-12-19"},{"title":"Useful Tropical Plants — Zingiber officinale","author":"Ken Fern","url":"https://tropical.theferns.info/viewtropical.php?id=Zingiber+officinale","licenseTag":"CC-BY-NC","accessedAt":"2026-12-19"}]'::jsonb, 'self-authored', false, '2026-12-19T12:00:00Z', '2026-12-19T12:00:00Z'
)
ON CONFLICT (id) DO UPDATE SET
  entry_type = EXCLUDED.entry_type,
  scientific_name = EXCLUDED.scientific_name,
  common_name_vi = EXCLUDED.common_name_vi,
  aliases_vi = EXCLUDED.aliases_vi,
  safety_label = EXCLUDED.safety_label,
  edible_whitelist = EXCLUDED.edible_whitelist,
  is_protected = EXCLUDED.is_protected,
  protected_note_vi = EXCLUDED.protected_note_vi,
  description_vi = EXCLUDED.description_vi,
  identification_traits = EXCLUDED.identification_traits,
  lookalike_warnings = EXCLUDED.lookalike_warnings,
  region_codes = EXCLUDED.region_codes,
  media = EXCLUDED.media,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;
INSERT INTO catalog_entries (
  id, entry_type, scientific_name, common_name_vi, aliases_vi,
  safety_label, edible_whitelist, is_protected, protected_note_vi,
  description_vi, identification_traits, lookalike_warnings,
  region_codes, media, status, review_level, reviewed_by, reviewed_at,
  sources, license_tag, is_quarantined, created_at, updated_at
) VALUES (
  'litsea_cubeba', 'plant', 'Litsea cubeba', 'Màng tang', ARRAY['Sơn tiêu', 'Mác khén rừng (lưu ý khác loài)']::text[],
  'safe_whitelist', true, false, NULL,
  'Cây gỗ nhỏ thuộc họ Long não mọc phổ biến ở bìa rừng núi trung du và cao nguyên. Quả tròn nhỏ xanh chuyển đen khi chín, toàn bộ lá và quả toả mùi sả chanh nồng đặc trưng; dùng làm gia vị thơm vùng núi hoặc tinh dầu xua côn trùng ngoài trời.', '{"leafShapeVi":"Lá đơn mọc so le, hình mác thuôn nhọn hai đầu, dài 6–12 cm, mặt dưới xanh xám nhạt.","stemBarkVi":"Cành non nhẵn màu xanh bóng chuyển xám nâu khi già, có nốt sần mảnh.","odorVi":"Vò lá hoặc bóp quả toả mùi chanh sả thơm gắt rất mạnh và đặc trưng.","habitatVi":"Rừng thứ sinh, ven đường mòn đồi núi từ trung du phía Bắc đến Tây Nguyên.","textureVi":"Quả cầu nhỏ đường kính 4–6 mm, khi bóp ra tinh dầu cay nhẹ thơm chanh.","tasteAndAromaVi":"Thơm mạnh mùi chanh sả pha cam quýt sắc nét (citral), vị cay tê nhẹ và hơi đắng ở vỏ quả, hậu thơm sâu.","culinaryPrepNoteVi":"Chỉ dùng lượng rất ít quả xanh già hoặc chín đen đã rửa sạch; nướng sơ hoặc rang nhẹ trên ca inox khô cho dậy mùi trước khi giã dập trộn muối chấm rừng hoặc ướp cá nướng (dùng quá nhiều sẽ bị đắng)."}'::jsonb, '[{"nameVi":"Một số cây gỗ nhỏ họ Long não rừng","scientificName":"Lauraceae spp.","keyDifferencesVi":"Các loài khác cùng họ có thể không có mùi sả chanh tươi rõ rệt khi vò lá/quả hoặc có độc tố trong vỏ và hạt.","toxicitySummaryVi":"Không dùng quả bất kỳ cây họ Long não nào nếu thiếu mùi chanh sả đặc trưng và chưa đối chiếu checklist 3 bước."}]'::jsonb,
  ARRAY['tay_bac', 'dong_bac', 'bac_trung_bo_truong_son', 'tay_nguyen']::text[], '[]'::jsonb, 'approved', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-19T12:00:00Z',
  '[{"title":"Cây cỏ Việt Nam (Quyển I)","author":"Phạm Hoàng Hộ","url":"https://www.worldcat.org/title/cay-co-viet-nam/oclc/46670289","licenseTag":"academic-only","accessedAt":"2026-12-19"},{"title":"GBIF Backbone Taxonomy — Litsea cubeba","author":"GBIF Secretariat","url":"https://www.gbif.org/species/3033977","licenseTag":"CC-BY","accessedAt":"2026-12-19"},{"title":"Useful Tropical Plants — Litsea cubeba","author":"Ken Fern","url":"https://tropical.theferns.info/viewtropical.php?id=Litsea+cubeba","licenseTag":"CC-BY-NC","accessedAt":"2026-12-19"}]'::jsonb, 'self-authored', false, '2026-12-19T12:00:00Z', '2026-12-19T12:00:00Z'
)
ON CONFLICT (id) DO UPDATE SET
  entry_type = EXCLUDED.entry_type,
  scientific_name = EXCLUDED.scientific_name,
  common_name_vi = EXCLUDED.common_name_vi,
  aliases_vi = EXCLUDED.aliases_vi,
  safety_label = EXCLUDED.safety_label,
  edible_whitelist = EXCLUDED.edible_whitelist,
  is_protected = EXCLUDED.is_protected,
  protected_note_vi = EXCLUDED.protected_note_vi,
  description_vi = EXCLUDED.description_vi,
  identification_traits = EXCLUDED.identification_traits,
  lookalike_warnings = EXCLUDED.lookalike_warnings,
  region_codes = EXCLUDED.region_codes,
  media = EXCLUDED.media,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;
INSERT INTO catalog_entries (
  id, entry_type, scientific_name, common_name_vi, aliases_vi,
  safety_label, edible_whitelist, is_protected, protected_note_vi,
  description_vi, identification_traits, lookalike_warnings,
  region_codes, media, status, review_level, reviewed_by, reviewed_at,
  sources, license_tag, is_quarantined, created_at, updated_at
) VALUES (
  'eryngium_foetidum', 'plant', 'Eryngium foetidum', 'Ngò gai', ARRAY['Mùi tàu', 'Ngò tây (địa phương)']::text[],
  'safe_whitelist', true, false, NULL,
  'Cây thảo nhỏ sống nơi ẩm mát, lá mọc thành hoa thị sát đất hình thuôn dài có răng cưa gai mềm quanh mép. Toàn thân có mùi thơm ngò đặc trưng, dễ nhận biết và thuộc nhóm gia vị whitelist an toàn khi nấu chín.', '{"leafShapeVi":"Lá hình mác ngược hoặc thuôn dài xếp vòng sát mặt đất, mép có răng cưa mang gai mềm.","stemBarkVi":"Gần như không có thân đứng khi chưa trổ hoa; cụm hoa phân nhánh mang lá bắc xanh có gai.","odorVi":"Vò lá toả mùi thơm hăng nồng đặc trưng giống rau mùi/ngò ta.","habitatVi":"Đất ẩm thoáng râm, ven bờ mương, đất vườn hoặc nương rẫy vùng cao ẩm.","textureVi":"Lá dày vừa, dai, gân giữa rõ và mặt lá bóng.","tasteAndAromaVi":"Mùi thơm hăng nồng đậm hơn ngò ta, vị thanh hơi cay mát, giữ hương tốt hơn rau mùi thường khi gặp nhiệt.","culinaryPrepNoteVi":"Cắt bỏ gốc già và rễ bám đất, rửa kỹ các kẽ răng gai mềm bằng nước an toàn; thái khúc thả vào canh chua khi vừa tắt bếp hoặc giã nhuyễn cùng mắc khén/màng tang làm muối chấm chẩm chéo."}'::jsonb, '[{"nameVi":"Các loài cỏ dại lá hoa thị họ Hoa tán","scientificName":"Apiaceae spp.","keyDifferencesVi":"Một số loài cỏ họ Hoa tán có lá xếp vòng sát đất nhưng lá mềm xẻ thùy sâu và KHÔNG có mùi thơm ngò gai.","toxicitySummaryVi":"Nhiều loài hoang dã họ Apiaceae có độc tính cao; tuyệt đối chỉ dùng khi đúng lá răng gai mềm VÀ có mùi ngò rõ."}]'::jsonb,
  ARRAY['tay_bac', 'dong_bac', 'bac_trung_bo_truong_son', 'tay_nguyen', 'dong_nam_bo', 'ngap_man_tram_nam_bo']::text[], '[]'::jsonb, 'approved', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-19T12:00:00Z',
  '[{"title":"Cây cỏ Việt Nam (Quyển II)","author":"Phạm Hoàng Hộ","url":"https://www.worldcat.org/title/cay-co-viet-nam/oclc/46670289","licenseTag":"academic-only","accessedAt":"2026-12-19"},{"title":"GBIF Backbone Taxonomy — Eryngium foetidum","author":"GBIF Secretariat","url":"https://www.gbif.org/species/3034425","licenseTag":"CC-BY","accessedAt":"2026-12-19"},{"title":"Useful Tropical Plants — Eryngium foetidum","author":"Ken Fern","url":"https://tropical.theferns.info/viewtropical.php?id=Eryngium+foetidum","licenseTag":"CC-BY-NC","accessedAt":"2026-12-19"}]'::jsonb, 'self-authored', false, '2026-12-19T12:00:00Z', '2026-12-19T12:00:00Z'
)
ON CONFLICT (id) DO UPDATE SET
  entry_type = EXCLUDED.entry_type,
  scientific_name = EXCLUDED.scientific_name,
  common_name_vi = EXCLUDED.common_name_vi,
  aliases_vi = EXCLUDED.aliases_vi,
  safety_label = EXCLUDED.safety_label,
  edible_whitelist = EXCLUDED.edible_whitelist,
  is_protected = EXCLUDED.is_protected,
  protected_note_vi = EXCLUDED.protected_note_vi,
  description_vi = EXCLUDED.description_vi,
  identification_traits = EXCLUDED.identification_traits,
  lookalike_warnings = EXCLUDED.lookalike_warnings,
  region_codes = EXCLUDED.region_codes,
  media = EXCLUDED.media,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;
INSERT INTO catalog_entries (
  id, entry_type, scientific_name, common_name_vi, aliases_vi,
  safety_label, edible_whitelist, is_protected, protected_note_vi,
  description_vi, identification_traits, lookalike_warnings,
  region_codes, media, status, review_level, reviewed_by, reviewed_at,
  sources, license_tag, is_quarantined, created_at, updated_at
) VALUES (
  'melaleuca_cajuputi', 'plant', 'Melaleuca cajuputi', 'Tràm gió', ARRAY['Tràm', 'Tràm ta', 'Bạch thiên tầng']::text[],
  'craft_only', false, false, NULL,
  'Cây gỗ chịu ngập úng và đất phèn đặc trưng của vùng rừng tràm Nam Bộ và duyên hải miền Trung. Vỏ bong nhiều lớp mỏng xốp trắng ngà dễ làm bùi nhùi nhóm lửa khô, cành khô nhóm lửa tốt, lá vò thơm xua muỗi ngoài trời; không dùng ăn uống trực tiếp.', '{"leafShapeVi":"Lá đơn hình mác hẹp dài 5–10 cm, gân song song hình cung (3–5 gân chính), đầu nhọn mềm.","stemBarkVi":"Vỏ cây dày nhiều lớp màu trắng ngà đến xám nâu, dễ bóc thành từng mảng giấy xốp nhẹ.","odorVi":"Vò lá dậy mùi tinh dầu tràm cay dịu đặc trưng.","habitatVi":"Vùng đất ngập phèn, đầm lầy ven biển, rừng tràm Nam Bộ và đồi thấp miền Trung.","textureVi":"Lớp vỏ giấy khô xốp, dễ tách sợi mịn khi chà xát để bén lửa."}'::jsonb, '[{"nameVi":"Tràm trà / Bạch đàn","scientificName":"Eucalyptus camaldulensis","keyDifferencesVi":"Bạch đàn có vỏ trơn bong từng mảng lớn màu xám trắng cứng hơn, lá hình lưỡi liềm có mùi khuynh diệp hắc hơn; không bong nhiều lớp giấy xốp như tràm gió.","toxicitySummaryVi":"Tinh dầu đậm đặc có thể gây ngộ độc nếu nuốt; chỉ dùng làm vật liệu ngoài trời."}]'::jsonb,
  ARRAY['bac_trung_bo_truong_son', 'dong_nam_bo', 'ngap_man_tram_nam_bo']::text[], '[]'::jsonb, 'approved', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-19T12:00:00Z',
  '[{"title":"Cây cỏ Việt Nam (Quyển II)","author":"Phạm Hoàng Hộ","url":"https://www.worldcat.org/title/cay-co-viet-nam/oclc/46670289","licenseTag":"academic-only","accessedAt":"2026-12-19"},{"title":"GBIF Backbone Taxonomy — Melaleuca cajuputi","author":"GBIF Secretariat","url":"https://www.gbif.org/species/5415885","licenseTag":"CC-BY","accessedAt":"2026-12-19"},{"title":"Useful Tropical Plants — Melaleuca cajuputi","author":"Ken Fern","url":"https://tropical.theferns.info/viewtropical.php?id=Melaleuca+cajuputi","licenseTag":"CC-BY-NC","accessedAt":"2026-12-19"}]'::jsonb, 'self-authored', false, '2026-12-19T12:00:00Z', '2026-12-19T12:00:00Z'
)
ON CONFLICT (id) DO UPDATE SET
  entry_type = EXCLUDED.entry_type,
  scientific_name = EXCLUDED.scientific_name,
  common_name_vi = EXCLUDED.common_name_vi,
  aliases_vi = EXCLUDED.aliases_vi,
  safety_label = EXCLUDED.safety_label,
  edible_whitelist = EXCLUDED.edible_whitelist,
  is_protected = EXCLUDED.is_protected,
  protected_note_vi = EXCLUDED.protected_note_vi,
  description_vi = EXCLUDED.description_vi,
  identification_traits = EXCLUDED.identification_traits,
  lookalike_warnings = EXCLUDED.lookalike_warnings,
  region_codes = EXCLUDED.region_codes,
  media = EXCLUDED.media,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;
INSERT INTO catalog_entries (
  id, entry_type, scientific_name, common_name_vi, aliases_vi,
  safety_label, edible_whitelist, is_protected, protected_note_vi,
  description_vi, identification_traits, lookalike_warnings,
  region_codes, media, status, review_level, reviewed_by, reviewed_at,
  sources, license_tag, is_quarantined, created_at, updated_at
) VALUES (
  'bambusa_blumeana', 'plant', 'Bambusa blumeana', 'Tre gai', ARRAY['Tre nhà', 'Tre rào']::text[],
  'craft_only', false, false, NULL,
  'Loài tre mọc bụi dày với cành nhánh thấp có gai cong sắc, thân rỗng vách dày chịu lực cao. Vật liệu nền tảng trong chế tạo thực địa: dựng khung lán, ống chứa nước, cọc néo, vót lạt buộc và tạo than gỗ sạch khi xử lý nhiệt.', '{"leafShapeVi":"Lá hình mác hẹp dài 10–20 cm, mọc chụm ở đầu cành nhỏ, mặt dưới hơi nhám.","stemBarkVi":"Thân rỗng chia đốt rõ, đường kính 6–12 cm, vách dày 1,5–2,5 cm; vòng cành gốc mang nhiều gai cong cứng.","habitatVi":"Ven sông suối, làng mạc, đồi thấp và rừng thứ sinh khắp ba miền.","textureVi":"Vỏ ngoài cứng bóng chứa silica, dễ cứa đứt tay khi chẻ dọc bằng dao."}'::jsonb, '[{"nameVi":"Nứa / Trúc rừng","scientificName":"Schizostachyum spp.","keyDifferencesVi":"Nứa có vách mỏng, lóng dài hơn và không có gai cứng dày quanh gốc bụi như tre gai.","toxicitySummaryVi":"Không độc nhưng cạnh tre chẻ cực sắc; tránh làm măng ăn khi chưa phân biệt loài và sơ chế đúng cách."}]'::jsonb,
  ARRAY['tay_bac', 'dong_bac', 'bac_trung_bo_truong_son', 'tay_nguyen', 'dong_nam_bo', 'ngap_man_tram_nam_bo']::text[], '[]'::jsonb, 'approved', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-19T12:00:00Z',
  '[{"title":"Cây cỏ Việt Nam (Quyển III)","author":"Phạm Hoàng Hộ","url":"https://www.worldcat.org/title/cay-co-viet-nam/oclc/46670289","licenseTag":"academic-only","accessedAt":"2026-12-19"},{"title":"GBIF Backbone Taxonomy — Bambusa blumeana","author":"GBIF Secretariat","url":"https://www.gbif.org/species/4144084","licenseTag":"CC-BY","accessedAt":"2026-12-19"},{"title":"Useful Tropical Plants — Bambusa blumeana","author":"Ken Fern","url":"https://tropical.theferns.info/viewtropical.php?id=Bambusa+blumeana","licenseTag":"CC-BY-NC","accessedAt":"2026-12-19"}]'::jsonb, 'self-authored', false, '2026-12-19T12:00:00Z', '2026-12-19T12:00:00Z'
)
ON CONFLICT (id) DO UPDATE SET
  entry_type = EXCLUDED.entry_type,
  scientific_name = EXCLUDED.scientific_name,
  common_name_vi = EXCLUDED.common_name_vi,
  aliases_vi = EXCLUDED.aliases_vi,
  safety_label = EXCLUDED.safety_label,
  edible_whitelist = EXCLUDED.edible_whitelist,
  is_protected = EXCLUDED.is_protected,
  protected_note_vi = EXCLUDED.protected_note_vi,
  description_vi = EXCLUDED.description_vi,
  identification_traits = EXCLUDED.identification_traits,
  lookalike_warnings = EXCLUDED.lookalike_warnings,
  region_codes = EXCLUDED.region_codes,
  media = EXCLUDED.media,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;
INSERT INTO catalog_entries (
  id, entry_type, scientific_name, common_name_vi, aliases_vi,
  safety_label, edible_whitelist, is_protected, protected_note_vi,
  description_vi, identification_traits, lookalike_warnings,
  region_codes, media, status, review_level, reviewed_by, reviewed_at,
  sources, license_tag, is_quarantined, created_at, updated_at
) VALUES (
  'cocos_nucifera', 'plant', 'Cocos nucifera', 'Dừa', ARRAY['Cây dừa', 'Dừa ta']::text[],
  'craft_only', false, false, NULL,
  'Cây thân cột thuộc họ Cau phân bố rộng vùng ven biển và đồng bằng Nam Bộ. Xơ vỏ quả dừa khô cực tốt để xé tơi làm bùi nhùi bắt lửa và xoắn dây thừng; gáo dừa cho than cứng; tàu lá dài dùng lợp che mưa gió tạm thời.', '{"leafShapeVi":"Tàu lá kép lông chim dài 3–5 m, nhiều lá chét mảnh xếp đều, cuống có bẹ xơ lưới nâu.","stemBarkVi":"Thân trụ không phân nhánh, hơi nghiêng cong, bề mặt có sẹo vòng lá rụng rõ rệt.","habitatVi":"Dải ven biển, cù lao, đất cát pha và đồng bằng nhiệt đới ẩm.","textureVi":"Xơ vỏ quả khô màu nâu vàng bền dai; mo bẹ lá tạo tấm lưới sợi tự nhiên."}'::jsonb, '[{"nameVi":"Dừa nước","scientificName":"Nypa fruticans","keyDifferencesVi":"Dừa nước không có thân cột vươn cao (thân ngầm nằm ngang trong bùn), tàu lá mọc thẳng từ mặt nước lợ.","toxicitySummaryVi":"Không độc nhưng tránh đứng dưới tán dừa có quả già khi gió lớn.","relatedEntryId":"nypa_fruticans"}]'::jsonb,
  ARRAY['bac_trung_bo_truong_son', 'dong_nam_bo', 'ngap_man_tram_nam_bo']::text[], '[]'::jsonb, 'approved', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-19T12:00:00Z',
  '[{"title":"Cây cỏ Việt Nam (Quyển III)","author":"Phạm Hoàng Hộ","url":"https://www.worldcat.org/title/cay-co-viet-nam/oclc/46670289","licenseTag":"academic-only","accessedAt":"2026-12-19"},{"title":"GBIF Backbone Taxonomy — Cocos nucifera","author":"GBIF Secretariat","url":"https://www.gbif.org/species/2735117","licenseTag":"CC-BY","accessedAt":"2026-12-19"},{"title":"Useful Tropical Plants — Cocos nucifera","author":"Ken Fern","url":"https://tropical.theferns.info/viewtropical.php?id=Cocos+nucifera","licenseTag":"CC-BY-NC","accessedAt":"2026-12-19"}]'::jsonb, 'self-authored', false, '2026-12-19T12:00:00Z', '2026-12-19T12:00:00Z'
)
ON CONFLICT (id) DO UPDATE SET
  entry_type = EXCLUDED.entry_type,
  scientific_name = EXCLUDED.scientific_name,
  common_name_vi = EXCLUDED.common_name_vi,
  aliases_vi = EXCLUDED.aliases_vi,
  safety_label = EXCLUDED.safety_label,
  edible_whitelist = EXCLUDED.edible_whitelist,
  is_protected = EXCLUDED.is_protected,
  protected_note_vi = EXCLUDED.protected_note_vi,
  description_vi = EXCLUDED.description_vi,
  identification_traits = EXCLUDED.identification_traits,
  lookalike_warnings = EXCLUDED.lookalike_warnings,
  region_codes = EXCLUDED.region_codes,
  media = EXCLUDED.media,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;
INSERT INTO catalog_entries (
  id, entry_type, scientific_name, common_name_vi, aliases_vi,
  safety_label, edible_whitelist, is_protected, protected_note_vi,
  description_vi, identification_traits, lookalike_warnings,
  region_codes, media, status, review_level, reviewed_by, reviewed_at,
  sources, license_tag, is_quarantined, created_at, updated_at
) VALUES (
  'pinus_kesiya', 'plant', 'Pinus kesiya', 'Thông ba lá', ARRAY['Thông Đà Lạt', 'Thông 3 lá']::text[],
  'craft_only', false, false, NULL,
  'Cây gỗ lớn đặc trưng của rừng thông cao nguyên Tây Nguyên và vùng núi phía Bắc. Lá kim mọc thành chụm 3 lá; nhựa thông đông đặc tự nhiên (gỗ lõi giàu nhựa) là nguồn bắt lửa chống ẩm và trám chống thấm tuyệt vời trong bushcraft. Không dùng ăn uống.', '{"leafShapeVi":"Lá hình kim mềm mảnh dài 15–20 cm, mọc thành bó cố định 3 lá một bẹ.","stemBarkVi":"Thân thẳng cao, vỏ nứt dọc thành mảng dày màu nâu đỏ sẫm; nón gỗ hình trứng.","sapResinVi":"Nhựa thông trong màu vàng hổ phách, đặc quánh dần ngoài không khí và rất dễ cháy.","odorVi":"Mùi nhựa thông thơm hắc nồng đặc trưng.","habitatVi":"Cao nguyên đất đỏ bazan và đồi núi độ cao 800–2.000 m."}'::jsonb, '[{"nameVi":"Thông đỏ Nam (Sách đỏ)","scientificName":"Taxus wallichiana","keyDifferencesVi":"Thông đỏ Nam có lá dẹt mọc thành hai dãy như lược (không phải lá kim chụm 3), quả dạng áo hạt đỏ mọng; ĐỘC TÍNH CAO và được bảo vệ nghiêm ngặt.","toxicitySummaryVi":"Thông đỏ Nam chứa alkaloid taxin cực độc và nằm trong diện cấm thu hái.","relatedEntryId":"taxus_wallichiana"}]'::jsonb,
  ARRAY['tay_bac', 'dong_bac', 'tay_nguyen']::text[], '[]'::jsonb, 'approved', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-19T12:00:00Z',
  '[{"title":"Cây cỏ Việt Nam (Quyển I)","author":"Phạm Hoàng Hộ","url":"https://www.worldcat.org/title/cay-co-viet-nam/oclc/46670289","licenseTag":"academic-only","accessedAt":"2026-12-19"},{"title":"GBIF Backbone Taxonomy — Pinus kesiya","author":"GBIF Secretariat","url":"https://www.gbif.org/species/5285824","licenseTag":"CC-BY","accessedAt":"2026-12-19"},{"title":"Plants of the World Online — Pinus kesiya","author":"Royal Botanic Gardens, Kew","url":"https://powo.science.kew.org/","licenseTag":"CC-BY","accessedAt":"2026-12-19"}]'::jsonb, 'self-authored', false, '2026-12-19T12:00:00Z', '2026-12-19T12:00:00Z'
)
ON CONFLICT (id) DO UPDATE SET
  entry_type = EXCLUDED.entry_type,
  scientific_name = EXCLUDED.scientific_name,
  common_name_vi = EXCLUDED.common_name_vi,
  aliases_vi = EXCLUDED.aliases_vi,
  safety_label = EXCLUDED.safety_label,
  edible_whitelist = EXCLUDED.edible_whitelist,
  is_protected = EXCLUDED.is_protected,
  protected_note_vi = EXCLUDED.protected_note_vi,
  description_vi = EXCLUDED.description_vi,
  identification_traits = EXCLUDED.identification_traits,
  lookalike_warnings = EXCLUDED.lookalike_warnings,
  region_codes = EXCLUDED.region_codes,
  media = EXCLUDED.media,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;
INSERT INTO catalog_entries (
  id, entry_type, scientific_name, common_name_vi, aliases_vi,
  safety_label, edible_whitelist, is_protected, protected_note_vi,
  description_vi, identification_traits, lookalike_warnings,
  region_codes, media, status, review_level, reviewed_by, reviewed_at,
  sources, license_tag, is_quarantined, created_at, updated_at
) VALUES (
  'imperata_cylindrica', 'plant', 'Imperata cylindrica', 'Cỏ tranh', ARRAY['Bạch mao', 'Cỏ gianh']::text[],
  'craft_only', false, false, NULL,
  'Cỏ mọc lan mạnh trên đồi trống ngập nắng, thân rễ bò ngang dưới đất. Lá khô và cụm hoa bông trắng mịn bắt tia lửa rất nhạy (làm bùi nhùi) và có thể kết bó làm lớp lợp mái lán che mưa hoặc lót nền cách ẩm. Mép lá sắc dễ cứa tay.', '{"leafShapeVi":"Lá hình dải đứng thẳng dài 40–100 cm, gân giữa màu trắng nhạt nổi lệch nhẹ, mép sắc mịn như răng cưa.","stemBarkVi":"Thân rễ ngầm màu trắng ngà chia đốt; cụm hoa chùy hình trụ màu trắng bạc mềm mượt.","odorVi":"Vò lá không có mùi thơm chanh (khác hẳn cây sả).","habitatVi":"Đồi trọc, đất trống ven đường mòn, bãi đất thoái hoá đủ ánh nắng.","textureVi":"Mép lá rất sắc khi vuốt ngược; bông hoa khô xốp nhẹ dễ bắt lửa."}'::jsonb, '[{"nameVi":"Sả","scientificName":"Cymbopogon citratus","keyDifferencesVi":"Sả mọc thành cụm bụi bẹ tròn phình và vò lá toả mùi chanh rõ rệt; cỏ tranh mọc lan không mùi.","toxicitySummaryVi":"Không độc nhưng lá sắc dễ gây vết cắt da; tránh nhầm khi tìm gia vị.","relatedEntryId":"cymbopogon_citratus"}]'::jsonb,
  ARRAY['tay_bac', 'dong_bac', 'bac_trung_bo_truong_son', 'tay_nguyen', 'dong_nam_bo', 'ngap_man_tram_nam_bo']::text[], '[]'::jsonb, 'approved', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-19T12:00:00Z',
  '[{"title":"Cây cỏ Việt Nam (Quyển III)","author":"Phạm Hoàng Hộ","url":"https://www.worldcat.org/title/cay-co-viet-nam/oclc/46670289","licenseTag":"academic-only","accessedAt":"2026-12-19"},{"title":"GBIF Backbone Taxonomy — Imperata cylindrica","author":"GBIF Secretariat","url":"https://www.gbif.org/species/8424006","licenseTag":"CC-BY","accessedAt":"2026-12-19"},{"title":"Useful Tropical Plants — Imperata cylindrica","author":"Ken Fern","url":"https://tropical.theferns.info/viewtropical.php?id=Imperata+cylindrica","licenseTag":"CC-BY-NC","accessedAt":"2026-12-19"}]'::jsonb, 'self-authored', false, '2026-12-19T12:00:00Z', '2026-12-19T12:00:00Z'
)
ON CONFLICT (id) DO UPDATE SET
  entry_type = EXCLUDED.entry_type,
  scientific_name = EXCLUDED.scientific_name,
  common_name_vi = EXCLUDED.common_name_vi,
  aliases_vi = EXCLUDED.aliases_vi,
  safety_label = EXCLUDED.safety_label,
  edible_whitelist = EXCLUDED.edible_whitelist,
  is_protected = EXCLUDED.is_protected,
  protected_note_vi = EXCLUDED.protected_note_vi,
  description_vi = EXCLUDED.description_vi,
  identification_traits = EXCLUDED.identification_traits,
  lookalike_warnings = EXCLUDED.lookalike_warnings,
  region_codes = EXCLUDED.region_codes,
  media = EXCLUDED.media,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;
INSERT INTO catalog_entries (
  id, entry_type, scientific_name, common_name_vi, aliases_vi,
  safety_label, edible_whitelist, is_protected, protected_note_vi,
  description_vi, identification_traits, lookalike_warnings,
  region_codes, media, status, review_level, reviewed_by, reviewed_at,
  sources, license_tag, is_quarantined, created_at, updated_at
) VALUES (
  'musa_balbisiana', 'plant', 'Musa balbisiana', 'Chuối hột rừng', ARRAY['Chuối rừng', 'Chuối hột']::text[],
  'craft_only', false, false, NULL,
  'Loài chuối rừng bản lớn thân giả mập cao 3–6 m mọc quanh khe ẩm và sườn đồi. Trong danh mục Phase 1 xếp `craft_only`: lá bản lớn cực tốt lợp mái lán/lót nền cách ẩm, sợi bẹ khô xoắn dây tạm (lưu ý chỉ dùng chế tạo; cần kiểm duyệt riêng trước khi đưa vào mục thực phẩm).', '{"leafShapeVi":"Phiến lá cực lớn dài 2–3 m, rộng 40–60 cm, gân giữa to rỗng khí, mặt dưới phủ phấn trắng mờ.","stemBarkVi":"Thân giả xếp từ bẹ lá xanh đậm mọng nước, đôi khi có mảng nâu đen ở gốc.","sapResinVi":"Nhựa trong hơi chát, bị thâm đen trên vải và da khi tiếp xúc không khí.","habitatVi":"Rừng ẩm thứ sinh, thung lũng ven suối và sườn đồi núi khắp Việt Nam.","textureVi":"Phiến lá dai trơn nước, dễ rách dọc theo gân phụ khi gặp gió mạnh."}'::jsonb, '[{"nameVi":"Ráy","scientificName":"Alocasia odora","keyDifferencesVi":"Ráy có lá hình tim/mũi tên đứng thẳng (không thuôn dài gân song song như chuối) và nhựa chứa tinh thể oxalat gây ngứa bỏng rát mạnh.","toxicitySummaryVi":"Không chạm nhựa ráy vào mắt hoặc miệng.","relatedEntryId":"alocasia_odora"}]'::jsonb,
  ARRAY['tay_bac', 'dong_bac', 'bac_trung_bo_truong_son', 'tay_nguyen', 'dong_nam_bo']::text[], '[]'::jsonb, 'approved', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-19T12:00:00Z',
  '[{"title":"Cây cỏ Việt Nam (Quyển III)","author":"Phạm Hoàng Hộ","url":"https://www.worldcat.org/title/cay-co-viet-nam/oclc/46670289","licenseTag":"academic-only","accessedAt":"2026-12-19"},{"title":"GBIF Backbone Taxonomy — Musa balbisiana","author":"GBIF Secretariat","url":"https://www.gbif.org/species/2762950","licenseTag":"CC-BY","accessedAt":"2026-12-19"},{"title":"Useful Tropical Plants — Musa balbisiana","author":"Ken Fern","url":"https://tropical.theferns.info/viewtropical.php?id=Musa+balbisiana","licenseTag":"CC-BY-NC","accessedAt":"2026-12-19"}]'::jsonb, 'self-authored', false, '2026-12-19T12:00:00Z', '2026-12-19T12:00:00Z'
)
ON CONFLICT (id) DO UPDATE SET
  entry_type = EXCLUDED.entry_type,
  scientific_name = EXCLUDED.scientific_name,
  common_name_vi = EXCLUDED.common_name_vi,
  aliases_vi = EXCLUDED.aliases_vi,
  safety_label = EXCLUDED.safety_label,
  edible_whitelist = EXCLUDED.edible_whitelist,
  is_protected = EXCLUDED.is_protected,
  protected_note_vi = EXCLUDED.protected_note_vi,
  description_vi = EXCLUDED.description_vi,
  identification_traits = EXCLUDED.identification_traits,
  lookalike_warnings = EXCLUDED.lookalike_warnings,
  region_codes = EXCLUDED.region_codes,
  media = EXCLUDED.media,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;
INSERT INTO catalog_entries (
  id, entry_type, scientific_name, common_name_vi, aliases_vi,
  safety_label, edible_whitelist, is_protected, protected_note_vi,
  description_vi, identification_traits, lookalike_warnings,
  region_codes, media, status, review_level, reviewed_by, reviewed_at,
  sources, license_tag, is_quarantined, created_at, updated_at
) VALUES (
  'caryota_mitis', 'plant', 'Caryota mitis', 'Đủng đỉnh', ARRAY['Cây móc', 'Cây đùng đình', 'Đuôi cá']::text[],
  'caution_lookalike', false, false, NULL,
  'Cây họ Cau mọc thành bụi nhiều thân, lá kép hai lần với lá chét hình tam giác vát xéo giống đuôi cá. Lớp lông bẹ khô quanh thân cháy bén nhanh khi làm bùi nhùi, nhưng quả và nhựa chứa tinh thể calcium oxalate gây ngứa rát dữ dội — BẮT BUỘC mang găng tay khi tiếp xúc.', '{"leafShapeVi":"Lá kép 2 lần hình lông chim; lá chét hình nêm/tam giác rách đầu giống đuôi cá.","stemBarkVi":"Thân mọc thành bụi, màu xanh xám có vòng đốt và lớp xơ lông mịn nâu đen bao quanh bẹ.","sapResinVi":"Nhựa quả và phần thịt quả chín chứa nhiều tinh thể kim calcium oxalate gây ngứa rát da mạnh.","habitatVi":"Rừng ẩm nhiệt đới, khe suối, chân đồi và bìa rừng vùng núi thấp đến đồng bằng."}'::jsonb, '[{"nameVi":"Các loài cau cảnh / móc rừng khác","scientificName":"Caryota urens","keyDifferencesVi":"Cây móc đơn thân (Caryota urens) cao to và đơn độc; đủng đỉnh mọc thành bụi nhiều thân mảnh hơn. Cả hai đều có tinh thể gây ngứa trong quả và nhựa.","toxicitySummaryVi":"Tiếp xúc dịch quả sống gây bỏng rát da, viêm kết mạc và sưng phù niêm mạc nếu nuốt phải."}]'::jsonb,
  ARRAY['tay_bac', 'dong_bac', 'bac_trung_bo_truong_son', 'tay_nguyen', 'dong_nam_bo', 'ngap_man_tram_nam_bo']::text[], '[]'::jsonb, 'approved', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-19T12:00:00Z',
  '[{"title":"Cây cỏ Việt Nam (Quyển III)","author":"Phạm Hoàng Hộ","url":"https://www.worldcat.org/title/cay-co-viet-nam/oclc/46670289","licenseTag":"academic-only","accessedAt":"2026-12-19"},{"title":"GBIF Backbone Taxonomy — Caryota mitis","author":"GBIF Secretariat","url":"https://www.gbif.org/species/2738902","licenseTag":"CC-BY","accessedAt":"2026-12-19"},{"title":"Useful Tropical Plants — Caryota mitis","author":"Ken Fern","url":"https://tropical.theferns.info/viewtropical.php?id=Caryota+mitis","licenseTag":"CC-BY-NC","accessedAt":"2026-12-19"}]'::jsonb, 'self-authored', false, '2026-12-19T12:00:00Z', '2026-12-19T12:00:00Z'
)
ON CONFLICT (id) DO UPDATE SET
  entry_type = EXCLUDED.entry_type,
  scientific_name = EXCLUDED.scientific_name,
  common_name_vi = EXCLUDED.common_name_vi,
  aliases_vi = EXCLUDED.aliases_vi,
  safety_label = EXCLUDED.safety_label,
  edible_whitelist = EXCLUDED.edible_whitelist,
  is_protected = EXCLUDED.is_protected,
  protected_note_vi = EXCLUDED.protected_note_vi,
  description_vi = EXCLUDED.description_vi,
  identification_traits = EXCLUDED.identification_traits,
  lookalike_warnings = EXCLUDED.lookalike_warnings,
  region_codes = EXCLUDED.region_codes,
  media = EXCLUDED.media,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;
INSERT INTO catalog_entries (
  id, entry_type, scientific_name, common_name_vi, aliases_vi,
  safety_label, edible_whitelist, is_protected, protected_note_vi,
  description_vi, identification_traits, lookalike_warnings,
  region_codes, media, status, review_level, reviewed_by, reviewed_at,
  sources, license_tag, is_quarantined, created_at, updated_at
) VALUES (
  'alocasia_odora', 'plant', 'Alocasia odora', 'Ráy', ARRAY['Ráy dại', 'Ráy voi']::text[],
  'caution_lookalike', false, false, NULL,
  'Cây thảo lớn thuộc họ Ráy mọc phổ biến nơi ẩm râm ven suối. Lá bản rộng không thấm nước có thể dùng che mưa tạm thời khi KHÔNG bẻ dập cuống trực tiếp lên da; tuyệt đối KHÔNG ăn sống hay ăn thử vì chứa tinh thể calcium oxalate gây bỏng rát miệng họng nghiêm trọng và rất dễ nhầm dọc mùng/bạc hà.', '{"leafShapeVi":"Lá hình tim rộng đầu hơi nhọn, mép nguyên lượn sóng nhẹ, phiến bóng nước hướng lên hoặc chếch ngang.","stemBarkVi":"Cuống lá mập xanh bóng không có lớp phấn trắng dày, gắn liền thân rễ to có nhiều mắt tròn.","sapResinVi":"Nhựa trong hơi nhờn gây ngứa rát da rất mạnh ngay sau khi tiếp xúc.","habitatVi":"Bờ khe, thung lũng ẩm râm, ven mương và dưới tán rừng thứ sinh."}'::jsonb, '[{"nameVi":"Dọc mùng (Bạc hà ăn)","scientificName":"Leucocasia gigantea","keyDifferencesVi":"Dọc mùng có cuống lá nhám mờ màu xanh nhạt phủ phấn trắng rõ, phiến lá nhạt màu hơn và thường hướng chếch đều; lá ráy xanh đậm bóng sáp và cuống trơn xanh mướt.","toxicitySummaryVi":"Ăn nhầm ráy sống gây ngứa rát dữ dội, sưng phù môi lưỡi và nguy cơ khó thở; gọi cấp cứu 112 ngay nếu nuốt phải."},{"nameVi":"Môn trường sinh","scientificName":"Dieffenbachia seguine","keyDifferencesVi":"Lá môn trường sinh thường có đốm trắng/vàng loang rõ trên phiến lá và thân đứng có đốt như cây mía.","toxicitySummaryVi":"Độc tính kích ứng niêm mạc cực mạnh tương tự nhóm họ Ráy."}]'::jsonb,
  ARRAY['tay_bac', 'dong_bac', 'bac_trung_bo_truong_son', 'tay_nguyen', 'dong_nam_bo', 'ngap_man_tram_nam_bo']::text[], '[]'::jsonb, 'approved', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-19T12:00:00Z',
  '[{"title":"Cây cỏ Việt Nam (Quyển III)","author":"Phạm Hoàng Hộ","url":"https://www.worldcat.org/title/cay-co-viet-nam/oclc/46670289","licenseTag":"academic-only","accessedAt":"2026-12-19"},{"title":"GBIF Backbone Taxonomy — Alocasia odora","author":"GBIF Secretariat","url":"https://www.gbif.org/species/9506227","licenseTag":"CC-BY","accessedAt":"2026-12-19"},{"title":"Useful Tropical Plants — Alocasia odora","author":"Ken Fern","url":"https://tropical.theferns.info/viewtropical.php?id=Alocasia+odora","licenseTag":"CC-BY-NC","accessedAt":"2026-12-19"}]'::jsonb, 'self-authored', false, '2026-12-19T12:00:00Z', '2026-12-19T12:00:00Z'
)
ON CONFLICT (id) DO UPDATE SET
  entry_type = EXCLUDED.entry_type,
  scientific_name = EXCLUDED.scientific_name,
  common_name_vi = EXCLUDED.common_name_vi,
  aliases_vi = EXCLUDED.aliases_vi,
  safety_label = EXCLUDED.safety_label,
  edible_whitelist = EXCLUDED.edible_whitelist,
  is_protected = EXCLUDED.is_protected,
  protected_note_vi = EXCLUDED.protected_note_vi,
  description_vi = EXCLUDED.description_vi,
  identification_traits = EXCLUDED.identification_traits,
  lookalike_warnings = EXCLUDED.lookalike_warnings,
  region_codes = EXCLUDED.region_codes,
  media = EXCLUDED.media,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;
INSERT INTO catalog_entries (
  id, entry_type, scientific_name, common_name_vi, aliases_vi,
  safety_label, edible_whitelist, is_protected, protected_note_vi,
  description_vi, identification_traits, lookalike_warnings,
  region_codes, media, status, review_level, reviewed_by, reviewed_at,
  sources, license_tag, is_quarantined, created_at, updated_at
) VALUES (
  'calamus_rudentum', 'plant', 'Calamus rudentum', 'Song mây', ARRAY['Mây nước', 'Dây mây']::text[],
  'craft_only', false, false, NULL,
  'Loài mây leo thân dài có bẹ gai thuộc họ Cau phân bố phổ biến ở rừng ẩm nhiệt đới Việt Nam. Thân già dẻo dai cực tốt sau khi tước bỏ bẹ gai để làm dây buộc chịu lực, chằng khung lán và chế tạo vật dụng dã ngoại; chỉ sử dụng thân rụng hoặc đúng quy định quản lý rừng.', '{"leafShapeVi":"Lá kép lông chim mang nhiều gai nhỏ ở gân chính và trục lá, đầu lá kéo dài thành roi móc có gai ngược.","stemBarkVi":"Thân leo đặc tròn đường kính 1–3 cm, bề mặt bóng vàng khi bóc bẹ lá đầy gai.","habitatVi":"Rừng thường xanh ẩm ven suối, đồi thấp và thung lũng có cây gỗ để leo bám.","textureVi":"Bẹ lá cực sắc và nhiều gai nhọn; lõi thân sau khi róc bẹ rất dẻo và khó đứt."}'::jsonb, '[{"nameVi":"Mây rừng / Song mật (một số loài quý hiếm địa phương)","scientificName":"Calamus spp.","keyDifferencesVi":"Các loài mây khác nhau về đường kính thân và kiểu xếp gai; kiểm tra quy định bảo vệ tại khu bảo tồn trước khi cắt bất kỳ dây leo nào.","toxicitySummaryVi":"Không độc nhưng gai ngược gây rách da sâu và dễ nhiễm trùng ngoài rừng."}]'::jsonb,
  ARRAY['bac_trung_bo_truong_son', 'tay_nguyen', 'dong_nam_bo']::text[], '[]'::jsonb, 'draft', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-19T12:00:00Z',
  '[{"title":"Cây cỏ Việt Nam (Quyển III)","author":"Phạm Hoàng Hộ","url":"https://www.worldcat.org/title/cay-co-viet-nam/oclc/46670289","licenseTag":"academic-only","accessedAt":"2026-12-19"},{"title":"GBIF Backbone Taxonomy — Calamus rudentum","author":"GBIF Secretariat","url":"https://www.gbif.org/species/5294316","licenseTag":"CC-BY","accessedAt":"2026-12-19"},{"title":"Plants of the World Online — Calamus rudentum","author":"Royal Botanic Gardens, Kew","url":"https://powo.science.kew.org/","licenseTag":"CC-BY","accessedAt":"2026-12-19"}]'::jsonb, 'self-authored', false, '2026-12-19T12:00:00Z', '2026-12-19T12:00:00Z'
)
ON CONFLICT (id) DO UPDATE SET
  entry_type = EXCLUDED.entry_type,
  scientific_name = EXCLUDED.scientific_name,
  common_name_vi = EXCLUDED.common_name_vi,
  aliases_vi = EXCLUDED.aliases_vi,
  safety_label = EXCLUDED.safety_label,
  edible_whitelist = EXCLUDED.edible_whitelist,
  is_protected = EXCLUDED.is_protected,
  protected_note_vi = EXCLUDED.protected_note_vi,
  description_vi = EXCLUDED.description_vi,
  identification_traits = EXCLUDED.identification_traits,
  lookalike_warnings = EXCLUDED.lookalike_warnings,
  region_codes = EXCLUDED.region_codes,
  media = EXCLUDED.media,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;
INSERT INTO catalog_entries (
  id, entry_type, scientific_name, common_name_vi, aliases_vi,
  safety_label, edible_whitelist, is_protected, protected_note_vi,
  description_vi, identification_traits, lookalike_warnings,
  region_codes, media, status, review_level, reviewed_by, reviewed_at,
  sources, license_tag, is_quarantined, created_at, updated_at
) VALUES (
  'nypa_fruticans', 'plant', 'Nypa fruticans', 'Dừa nước', ARRAY['Dừa lá']::text[],
  'craft_only', false, false, NULL,
  'Cây họ Cau đặc trưng của hệ sinh thái rừng ngập mặn và bãi triều nước lợ ven biển. Thân ngầm bò trong bùn, tàu lá lớn thẳng đứng dùng lợp mái che mưa rất bền; bẹ và vỏ quả khô xé sợi dùng làm bùi nhùi hoặc dây buộc tạm.', '{"leafShapeVi":"Tàu lá kép lông chim vươn thẳng 4–7 m từ mặt bùn/nước, lá chét dài bóng xanh đậm.","stemBarkVi":"Thân nằm ngầm trong bùn ngập triều; cụm quả hình cầu nâu sẫm tụ lại từ nhiều quả nhọn.","habitatVi":"Cửa sông nước lợ, kênh rạch ngập triều và dải rừng ngập mặn.","textureVi":"Lá dai dày chống thấm tốt; gốc cuống rất cứng và nặng."}'::jsonb, '[{"nameVi":"Dừa","scientificName":"Cocos nucifera","keyDifferencesVi":"Dừa có thân cột cao vươn khỏi mặt đất và mọc trên đất ráo ven biển; dừa nước không có thân đứng.","toxicitySummaryVi":"Không độc nhưng môi trường bùn lầy nước lợ tiềm ẩn trơn trượt và côn trùng/động vật nguy hiểm.","relatedEntryId":"cocos_nucifera"}]'::jsonb,
  ARRAY['bac_trung_bo_truong_son', 'dong_nam_bo', 'ngap_man_tram_nam_bo']::text[], '[]'::jsonb, 'approved', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-19T12:00:00Z',
  '[{"title":"Cây cỏ Việt Nam (Quyển III)","author":"Phạm Hoàng Hộ","url":"https://www.worldcat.org/title/cay-co-viet-nam/oclc/46670289","licenseTag":"academic-only","accessedAt":"2026-12-19"},{"title":"GBIF Backbone Taxonomy — Nypa fruticans","author":"GBIF Secretariat","url":"https://www.gbif.org/species/2738422","licenseTag":"CC-BY","accessedAt":"2026-12-19"},{"title":"Useful Tropical Plants — Nypa fruticans","author":"Ken Fern","url":"https://tropical.theferns.info/viewtropical.php?id=Nypa+fruticans","licenseTag":"CC-BY-NC","accessedAt":"2026-12-19"}]'::jsonb, 'self-authored', false, '2026-12-19T12:00:00Z', '2026-12-19T12:00:00Z'
)
ON CONFLICT (id) DO UPDATE SET
  entry_type = EXCLUDED.entry_type,
  scientific_name = EXCLUDED.scientific_name,
  common_name_vi = EXCLUDED.common_name_vi,
  aliases_vi = EXCLUDED.aliases_vi,
  safety_label = EXCLUDED.safety_label,
  edible_whitelist = EXCLUDED.edible_whitelist,
  is_protected = EXCLUDED.is_protected,
  protected_note_vi = EXCLUDED.protected_note_vi,
  description_vi = EXCLUDED.description_vi,
  identification_traits = EXCLUDED.identification_traits,
  lookalike_warnings = EXCLUDED.lookalike_warnings,
  region_codes = EXCLUDED.region_codes,
  media = EXCLUDED.media,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;
INSERT INTO catalog_entries (
  id, entry_type, scientific_name, common_name_vi, aliases_vi,
  safety_label, edible_whitelist, is_protected, protected_note_vi,
  description_vi, identification_traits, lookalike_warnings,
  region_codes, media, status, review_level, reviewed_by, reviewed_at,
  sources, license_tag, is_quarantined, created_at, updated_at
) VALUES (
  'gelsemium_elegans', 'plant', 'Gelsemium elegans', 'Lá ngón', ARRAY['Đoạn trường thảo', 'Cây rút ruột', 'Co ngón']::text[],
  'toxic', false, false, NULL,
  'CẢNH BÁO CỰC ĐỘC: Dây leo rừng miền núi chứa các alkaloid indole (gelsemine, koumine...) tác động mạnh lên hệ thần kinh và hô hấp, có thể gây tử vong rất nhanh chỉ với lượng nhỏ lá. Tuyệt đối không nếm, không chạm nhựa vào vết thương, không đốt lấy khói. Gọi 112 ngay nếu nghi phơi nhiễm.', '{"leafShapeVi":"Lá đơn mọc đối chữ thập, hình trứng thuôn dài 7–12 cm, đầu nhọn, mặt trên xanh bóng nhẵn.","stemBarkVi":"Thân leo mềm nhẵn bóng màu xanh nâu, có rãnh dọc mờ, không lông.","sapResinVi":"Nhựa trong mờ ít mùi nhưng chứa độc tố thần kinh cực mạnh.","habitatVi":"Bìa rừng ẩm, ven suối và bụi rậm vùng đồi núi cao phía Bắc và Trường Sơn."}'::jsonb, '[{"nameVi":"Chè vằng / Rau ngót rừng","scientificName":"Jasminum subtriplinerve","keyDifferencesVi":"Lá chè vằng có 3 gân chính hình cung nổi rõ từ gốc lá, hoa trắng nhỏ thơm; lá ngón chỉ có 1 gân giữa hình lông chim và cụm hoa vàng hình chuông.","toxicitySummaryVi":"Ăn nhầm lá ngón gây chóng mặt, khó thở, liệt hô hấp và tử vong nhanh chóng. Gọi 112 ngay."},{"nameVi":"Lá mơ / Dây kim ngân","scientificName":"Lonicera japonica","keyDifferencesVi":"Dây kim ngân có thân mang lông tơ và hoa trắng chuyển vàng dài dạng ống; lá ngón hoàn toàn nhẵn bóng không lông.","toxicitySummaryVi":"Độc tính cực cao — tuyệt đối không thử bất kỳ lá dây leo không rõ danh tính."}]'::jsonb,
  ARRAY['tay_bac', 'dong_bac', 'bac_trung_bo_truong_son', 'tay_nguyen']::text[], '[]'::jsonb, 'approved', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-19T12:00:00Z',
  '[{"title":"Cây cỏ Việt Nam (Quyển II)","author":"Phạm Hoàng Hộ","url":"https://www.worldcat.org/title/cay-co-viet-nam/oclc/46670289","licenseTag":"academic-only","accessedAt":"2026-12-19"},{"title":"GBIF Backbone Taxonomy — Gelsemium elegans","author":"GBIF Secretariat","url":"https://www.gbif.org/species/4020282","licenseTag":"CC-BY","accessedAt":"2026-12-19"},{"title":"iNaturalist Taxa — Gelsemium elegans","author":"iNaturalist Community","url":"https://www.inaturalist.org/taxa?q=Gelsemium+elegans","licenseTag":"CC-BY-NC","accessedAt":"2026-12-19"}]'::jsonb, 'self-authored', false, '2026-12-19T12:00:00Z', '2026-12-19T12:00:00Z'
)
ON CONFLICT (id) DO UPDATE SET
  entry_type = EXCLUDED.entry_type,
  scientific_name = EXCLUDED.scientific_name,
  common_name_vi = EXCLUDED.common_name_vi,
  aliases_vi = EXCLUDED.aliases_vi,
  safety_label = EXCLUDED.safety_label,
  edible_whitelist = EXCLUDED.edible_whitelist,
  is_protected = EXCLUDED.is_protected,
  protected_note_vi = EXCLUDED.protected_note_vi,
  description_vi = EXCLUDED.description_vi,
  identification_traits = EXCLUDED.identification_traits,
  lookalike_warnings = EXCLUDED.lookalike_warnings,
  region_codes = EXCLUDED.region_codes,
  media = EXCLUDED.media,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;
INSERT INTO catalog_entries (
  id, entry_type, scientific_name, common_name_vi, aliases_vi,
  safety_label, edible_whitelist, is_protected, protected_note_vi,
  description_vi, identification_traits, lookalike_warnings,
  region_codes, media, status, review_level, reviewed_by, reviewed_at,
  sources, license_tag, is_quarantined, created_at, updated_at
) VALUES (
  'nerium_oleander', 'plant', 'Nerium oleander', 'Trúc đào', ARRAY['Đào lê', 'Giáp trúc đào']::text[],
  'toxic', false, false, NULL,
  'CẢNH BÁO CỰC ĐỘC: Cây bụi thường trồng cảnh hoặc mọc dọc đường ven biển. TOÀN BỘ cây (lá, hoa, thân, cành khô, nhựa mủ) chứa glycoside tim (oleandrin) gây rối loạn nhịp tim chết người. Tuyệt đối KHÔNG dùng cành làm que xiên nướng hay đốt lấy khói/than. Gọi 112 nếu nghi ngộ độc.', '{"leafShapeVi":"Lá hình mác hẹp dày cứng, thường mọc vòng 3 lá một đốt, gân giữa trắng nổi rõ.","stemBarkVi":"Cành dẻo màu xám lục, cắt ngang có nhựa mủ trắng sữa chảy ra.","sapResinVi":"Nhựa mủ trắng đục rất độc, có thể gây kích ứng da và nguy hiểm tính mạng khi nuốt.","habitatVi":"Dọc đường đi, công viên, đồi cát ven biển và khu dân cư khắp Việt Nam."}'::jsonb, '[{"nameVi":"Tre / Que nướng thông thường","scientificName":"Bambusa blumeana","keyDifferencesVi":"Cành trúc đào đặc có lõi gỗ mềm và nhựa trắng (không rỗng chia đốt như tre). Độc tố không bị phá huỷ hết khi đốt nóng.","toxicitySummaryVi":"Dùng cành trúc đào xiên thịt nướng hoặc hít khói cháy đều gây ngộ độc tim mạch nguy hiểm. Gọi 112.","relatedEntryId":"bambusa_blumeana"}]'::jsonb,
  ARRAY['tay_bac', 'dong_bac', 'bac_trung_bo_truong_son', 'tay_nguyen', 'dong_nam_bo', 'ngap_man_tram_nam_bo']::text[], '[]'::jsonb, 'approved', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-19T12:00:00Z',
  '[{"title":"Cây cỏ Việt Nam (Quyển II)","author":"Phạm Hoàng Hộ","url":"https://www.worldcat.org/title/cay-co-viet-nam/oclc/46670289","licenseTag":"academic-only","accessedAt":"2026-12-19"},{"title":"GBIF Backbone Taxonomy — Nerium oleander","author":"GBIF Secretariat","url":"https://www.gbif.org/species/3169756","licenseTag":"CC-BY","accessedAt":"2026-12-19"},{"title":"Plants For A Future — Nerium oleander","author":"PFAF Database","url":"https://pfaf.org/user/Plant.aspx?LatinName=Nerium+oleander","licenseTag":"CC-BY-NC","accessedAt":"2026-12-19"}]'::jsonb, 'self-authored', false, '2026-12-19T12:00:00Z', '2026-12-19T12:00:00Z'
)
ON CONFLICT (id) DO UPDATE SET
  entry_type = EXCLUDED.entry_type,
  scientific_name = EXCLUDED.scientific_name,
  common_name_vi = EXCLUDED.common_name_vi,
  aliases_vi = EXCLUDED.aliases_vi,
  safety_label = EXCLUDED.safety_label,
  edible_whitelist = EXCLUDED.edible_whitelist,
  is_protected = EXCLUDED.is_protected,
  protected_note_vi = EXCLUDED.protected_note_vi,
  description_vi = EXCLUDED.description_vi,
  identification_traits = EXCLUDED.identification_traits,
  lookalike_warnings = EXCLUDED.lookalike_warnings,
  region_codes = EXCLUDED.region_codes,
  media = EXCLUDED.media,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;
INSERT INTO catalog_entries (
  id, entry_type, scientific_name, common_name_vi, aliases_vi,
  safety_label, edible_whitelist, is_protected, protected_note_vi,
  description_vi, identification_traits, lookalike_warnings,
  region_codes, media, status, review_level, reviewed_by, reviewed_at,
  sources, license_tag, is_quarantined, created_at, updated_at
) VALUES (
  'ricinus_communis', 'plant', 'Ricinus communis', 'Thầu dầu', ARRAY['Đu đủ tía', 'Tỳ ma']::text[],
  'toxic', false, false, NULL,
  'CẢNH BÁO CỰC ĐỘC: Cây bụi thân rỗng lá xẻ thùy chân vịt lớn, quả nang có gai mềm chứa hạt đốm giống hạt đậu. Hạt chứa protein ricin cực độc, chỉ vài hạt nhai vỡ có thể gây suy đa tạng và tử vong. Tuyệt đối tránh xa hạt và nhựa cây; gọi 112 ngay nếu nghi nuốt phải.', '{"leafShapeVi":"Lá to bản xẻ sâu 5–9 thùy hình chân vịt có răng cưa, cuống lá dài gắn hơi lệch giữa phiến (hình lọng).","stemBarkVi":"Thân thảo hoá gỗ rỗng, màu xanh lục hoặc đỏ tía phủ lớp phấn mờ.","habitatVi":"Bãi hoang, ven sông suối, vệ đường và đất trống nhiều nắng khắp cả nước.","textureVi":"Quả hình cầu 3 ô có gai mềm, hạt bầu dục bóng láng có vân nâu xám đốm."}'::jsonb, '[{"nameVi":"Đu đủ","scientificName":"Carica papaya","keyDifferencesVi":"Lá đu đủ xẻ sâu lồi lõm lần hai, thân cây có vết sẹo lá rõ và nhựa trắng; quả thầu dầu mọc thành chùm gai nhỏ chứa 3 hạt đốm (KHÔNG giống quả đu đủ).","toxicitySummaryVi":"Hạt thầu dầu chứa ricin cực độc gây nôn ói dữ dội, xuất huyết tiêu hoá và tử vong. Gọi 112."}]'::jsonb,
  ARRAY['tay_bac', 'dong_bac', 'bac_trung_bo_truong_son', 'tay_nguyen', 'dong_nam_bo', 'ngap_man_tram_nam_bo']::text[], '[]'::jsonb, 'approved', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-19T12:00:00Z',
  '[{"title":"Cây cỏ Việt Nam (Quyển II)","author":"Phạm Hoàng Hộ","url":"https://www.worldcat.org/title/cay-co-viet-nam/oclc/46670289","licenseTag":"academic-only","accessedAt":"2026-12-19"},{"title":"GBIF Backbone Taxonomy — Ricinus communis","author":"GBIF Secretariat","url":"https://www.gbif.org/species/5380041","licenseTag":"CC-BY","accessedAt":"2026-12-19"},{"title":"Useful Tropical Plants — Ricinus communis","author":"Ken Fern","url":"https://tropical.theferns.info/viewtropical.php?id=Ricinus+communis","licenseTag":"CC-BY-NC","accessedAt":"2026-12-19"}]'::jsonb, 'self-authored', false, '2026-12-19T12:00:00Z', '2026-12-19T12:00:00Z'
)
ON CONFLICT (id) DO UPDATE SET
  entry_type = EXCLUDED.entry_type,
  scientific_name = EXCLUDED.scientific_name,
  common_name_vi = EXCLUDED.common_name_vi,
  aliases_vi = EXCLUDED.aliases_vi,
  safety_label = EXCLUDED.safety_label,
  edible_whitelist = EXCLUDED.edible_whitelist,
  is_protected = EXCLUDED.is_protected,
  protected_note_vi = EXCLUDED.protected_note_vi,
  description_vi = EXCLUDED.description_vi,
  identification_traits = EXCLUDED.identification_traits,
  lookalike_warnings = EXCLUDED.lookalike_warnings,
  region_codes = EXCLUDED.region_codes,
  media = EXCLUDED.media,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;
INSERT INTO catalog_entries (
  id, entry_type, scientific_name, common_name_vi, aliases_vi,
  safety_label, edible_whitelist, is_protected, protected_note_vi,
  description_vi, identification_traits, lookalike_warnings,
  region_codes, media, status, review_level, reviewed_by, reviewed_at,
  sources, license_tag, is_quarantined, created_at, updated_at
) VALUES (
  'datura_metel', 'plant', 'Datura metel', 'Cà độc dược', ARRAY['Mạn đà la', 'Cà diên']::text[],
  'toxic', false, false, NULL,
  'CẢNH BÁO CỰC ĐỘC: Cây bụi nhỏ mọc hoang ven đường và bãi đất trống, hoa loa kèn to màu trắng hoặc tím, quả tròn có gai mềm cùn. Toàn cây chứa alkaloid tropane (scopolamine, atropine, hyoscyamine) gây mê sảng, ảo giác, tim đập nhanh và suy hô hấp nguy hiểm tính mạng. Gọi 112 nếu phơi nhiễm.', '{"leafShapeVi":"Lá đơn hình trứng lệch gốc, mép nguyên hoặc uốn lượn góc cạnh, mặt trên xanh sẫm.","stemBarkVi":"Thân thảo hoá gỗ nhỏ màu tím sẫm hoặc xanh lục, phân nhánh hình chữ Y rõ.","odorVi":"Vò lá có mùi hăng ngái khó chịu đặc trưng họ Cà.","habitatVi":"Bãi rác, ven đường, bờ ruộng và đất hoang đầy nắng."}'::jsonb, '[{"nameVi":"Hoa bìm bìm / Hoa loa kèn cảnh","scientificName":"Ipomoea spp.","keyDifferencesVi":"Bìm bìm là dây leo; cà độc dược là cây bụi thân đứng có hoa hình phễu lớn hướng lên và quả nang gai tròn rủ xuống.","toxicitySummaryVi":"Mọi bộ phận đặc biệt là hạt cà độc dược có độc tính thần kinh rất cao; gọi cấp cứu 112."}]'::jsonb,
  ARRAY['tay_bac', 'dong_bac', 'bac_trung_bo_truong_son', 'tay_nguyen', 'dong_nam_bo', 'ngap_man_tram_nam_bo']::text[], '[]'::jsonb, 'approved', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-19T12:00:00Z',
  '[{"title":"Cây cỏ Việt Nam (Quyển II)","author":"Phạm Hoàng Hộ","url":"https://www.worldcat.org/title/cay-co-viet-nam/oclc/46670289","licenseTag":"academic-only","accessedAt":"2026-12-19"},{"title":"GBIF Backbone Taxonomy — Datura metel","author":"GBIF Secretariat","url":"https://www.gbif.org/species/2928747","licenseTag":"CC-BY","accessedAt":"2026-12-19"},{"title":"Useful Tropical Plants — Datura metel","author":"Ken Fern","url":"https://tropical.theferns.info/viewtropical.php?id=Datura+metel","licenseTag":"CC-BY-NC","accessedAt":"2026-12-19"}]'::jsonb, 'self-authored', false, '2026-12-19T12:00:00Z', '2026-12-19T12:00:00Z'
)
ON CONFLICT (id) DO UPDATE SET
  entry_type = EXCLUDED.entry_type,
  scientific_name = EXCLUDED.scientific_name,
  common_name_vi = EXCLUDED.common_name_vi,
  aliases_vi = EXCLUDED.aliases_vi,
  safety_label = EXCLUDED.safety_label,
  edible_whitelist = EXCLUDED.edible_whitelist,
  is_protected = EXCLUDED.is_protected,
  protected_note_vi = EXCLUDED.protected_note_vi,
  description_vi = EXCLUDED.description_vi,
  identification_traits = EXCLUDED.identification_traits,
  lookalike_warnings = EXCLUDED.lookalike_warnings,
  region_codes = EXCLUDED.region_codes,
  media = EXCLUDED.media,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;
INSERT INTO catalog_entries (
  id, entry_type, scientific_name, common_name_vi, aliases_vi,
  safety_label, edible_whitelist, is_protected, protected_note_vi,
  description_vi, identification_traits, lookalike_warnings,
  region_codes, media, status, review_level, reviewed_by, reviewed_at,
  sources, license_tag, is_quarantined, created_at, updated_at
) VALUES (
  'aquilaria_crassna', 'plant', 'Aquilaria crassna', 'Dó bầu', ARRAY['Trầm hương', 'Kỳ nam', 'Dó trầm']::text[],
  'craft_only', false, true, 'BẢO VỆ NGHIÊM NGẶT (Sách Đỏ Việt Nam & CITES Phụ lục II): Không thu hái, không đẽo vỏ, không chặt phá hoặc lấy mẫu trong tự nhiên.',
  'Loài cây gỗ quý tạo trầm thuộc Sách Đỏ Việt Nam và diện kiểm soát thương mại quốc tế CITES. Hệ thống chỉ hiển thị để giáo dục bảo tồn và nhận diện tránh xâm hại; TUYỆT ĐỐI KHÔNG thu hái hoặc gắn thẻ khai thác vật liệu thực địa.', '{"leafShapeVi":"Lá đơn mọc so le, hình bầu dục thuôn đầu nhọn, gân phụ song song rất mảnh sát nhau.","stemBarkVi":"Thân gỗ cao thẳng, vỏ nhẵn màu xám nâu nhạt, lớp trong dai dạng sợi mảnh.","habitatVi":"Rừng thường xanh ẩm nhiệt đới vùng núi Trường Sơn, Tây Nguyên và Đông Nam Bộ."}'::jsonb, '[{"nameVi":"Các loài gỗ rừng phổ thông họ Trầm","scientificName":"Thymelaeaceae spp.","keyDifferencesVi":"Không tự đẽo vỏ kiểm tra lõi cây trong rừng vì việc chặt phá hoặc gây thương tích cho dó bầu tự nhiên vi phạm pháp luật bảo tồn.","toxicitySummaryVi":"Không phải mối nguy độc tính cấp tính nhưng là đối tượng bảo tồn pháp lý nghiêm ngặt."}]'::jsonb,
  ARRAY['bac_trung_bo_truong_son', 'tay_nguyen', 'dong_nam_bo']::text[], '[]'::jsonb, 'approved', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-19T12:00:00Z',
  '[{"title":"Sách Đỏ Việt Nam — Phần II: Thực vật (2007)","author":"Viện Khoa học và Công nghệ Việt Nam","url":"https://www.gbif.org/species/8162077","licenseTag":"academic-only","accessedAt":"2026-12-19"},{"title":"GBIF Backbone Taxonomy — Aquilaria crassna","author":"GBIF Secretariat","url":"https://www.gbif.org/species/8162077","licenseTag":"CC-BY","accessedAt":"2026-12-19"},{"title":"Useful Tropical Plants — Aquilaria crassna","author":"Ken Fern","url":"https://tropical.theferns.info/viewtropical.php?id=Aquilaria+crassna","licenseTag":"CC-BY-NC","accessedAt":"2026-12-19"}]'::jsonb, 'self-authored', false, '2026-12-19T12:00:00Z', '2026-12-19T12:00:00Z'
)
ON CONFLICT (id) DO UPDATE SET
  entry_type = EXCLUDED.entry_type,
  scientific_name = EXCLUDED.scientific_name,
  common_name_vi = EXCLUDED.common_name_vi,
  aliases_vi = EXCLUDED.aliases_vi,
  safety_label = EXCLUDED.safety_label,
  edible_whitelist = EXCLUDED.edible_whitelist,
  is_protected = EXCLUDED.is_protected,
  protected_note_vi = EXCLUDED.protected_note_vi,
  description_vi = EXCLUDED.description_vi,
  identification_traits = EXCLUDED.identification_traits,
  lookalike_warnings = EXCLUDED.lookalike_warnings,
  region_codes = EXCLUDED.region_codes,
  media = EXCLUDED.media,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;
INSERT INTO catalog_entries (
  id, entry_type, scientific_name, common_name_vi, aliases_vi,
  safety_label, edible_whitelist, is_protected, protected_note_vi,
  description_vi, identification_traits, lookalike_warnings,
  region_codes, media, status, review_level, reviewed_by, reviewed_at,
  sources, license_tag, is_quarantined, created_at, updated_at
) VALUES (
  'taxus_wallichiana', 'plant', 'Taxus wallichiana', 'Thông đỏ Nam', ARRAY['Thông đỏ Himalaya', 'Thông đỏ Lâm Đồng']::text[],
  'toxic', false, true, 'BẢO VỆ ĐẶC BIỆT (Sách Đỏ Việt Nam & CITES Phụ lục II) & CỰC ĐỘC: Không thu hái, không bẻ cành, không chạm hoặc nuốt lá/hạt.',
  'Loài thực vật hạt trần cực kỳ nguy cấp phân bố hẹp tại rừng ẩm núi cao Lâm Đồng. Vừa thuộc diện bảo tồn nghiêm ngặt theo pháp luật vừa chứa alkaloid taxin cực độc trong lá, vỏ và hạt. Chỉ nhận diện để bảo vệ và tránh tiếp xúc; gọi 112 nếu nghi nuốt phải.', '{"leafShapeVi":"Lá dẹt hình dải cứng dài 2–3 cm, mọc xếp hai dãy rõ như răng lược, mặt trên xanh đậm bóng.","stemBarkVi":"Thân gỗ lớn vỏ nâu đỏ bong mảng mỏng; hạt nằm trong áo hạt mọng màu đỏ tươi hình chén.","habitatVi":"Rừng hỗn giao lá rộng – lá kim ẩm trên núi cao khoảng 1.300–2.000 m ở Tây Nguyên."}'::jsonb, '[{"nameVi":"Thông ba lá","scientificName":"Pinus kesiya","keyDifferencesVi":"Thông ba lá có lá kim tròn mảnh chụm 3 lá và nón gỗ khô; thông đỏ Nam có lá bản dẹt xếp 2 dãy và hạt áo đỏ mọng.","toxicitySummaryVi":"Vỏ, lá và hạt thông đỏ Nam chứa độc tố tim mạch taxin rất nguy hiểm. Không thu hái; gọi 112 nếu ngộ độc.","relatedEntryId":"pinus_kesiya"}]'::jsonb,
  ARRAY['tay_nguyen']::text[], '[]'::jsonb, 'approved', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-19T12:00:00Z',
  '[{"title":"Sách Đỏ Việt Nam — Phần II: Thực vật (2007)","author":"Viện Khoa học và Công nghệ Việt Nam","url":"https://www.gbif.org/species/5284540","licenseTag":"academic-only","accessedAt":"2026-12-19"},{"title":"GBIF Backbone Taxonomy — Taxus wallichiana","author":"GBIF Secretariat","url":"https://www.gbif.org/species/5284540","licenseTag":"CC-BY","accessedAt":"2026-12-19"},{"title":"Plants of the World Online — Taxus wallichiana","author":"Royal Botanic Gardens, Kew","url":"https://powo.science.kew.org/","licenseTag":"CC-BY","accessedAt":"2026-12-19"}]'::jsonb, 'self-authored', false, '2026-12-19T12:00:00Z', '2026-12-19T12:00:00Z'
)
ON CONFLICT (id) DO UPDATE SET
  entry_type = EXCLUDED.entry_type,
  scientific_name = EXCLUDED.scientific_name,
  common_name_vi = EXCLUDED.common_name_vi,
  aliases_vi = EXCLUDED.aliases_vi,
  safety_label = EXCLUDED.safety_label,
  edible_whitelist = EXCLUDED.edible_whitelist,
  is_protected = EXCLUDED.is_protected,
  protected_note_vi = EXCLUDED.protected_note_vi,
  description_vi = EXCLUDED.description_vi,
  identification_traits = EXCLUDED.identification_traits,
  lookalike_warnings = EXCLUDED.lookalike_warnings,
  region_codes = EXCLUDED.region_codes,
  media = EXCLUDED.media,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;
INSERT INTO catalog_entries (
  id, entry_type, scientific_name, common_name_vi, aliases_vi,
  safety_label, edible_whitelist, is_protected, protected_note_vi,
  description_vi, identification_traits, lookalike_warnings,
  region_codes, media, status, review_level, reviewed_by, reviewed_at,
  sources, license_tag, is_quarantined, created_at, updated_at
) VALUES (
  'amanita_phalloides', 'fungi', 'Amanita phalloides', 'Nấm độc tán xanh', ARRAY['Nấm tử thần', 'Death cap']::text[],
  'prohibited_fungi', false, false, NULL,
  'CHẶN TUYỆT ĐỐI NẤM HOANG DÃ (Rule 3): Loài nấm độc gây tử vong hàng đầu thế giới do chứa amatoxin bền nhiệt (nấu chín vẫn độc), phá huỷ gan thận nặng. Ứng dụng chặn toàn bộ việc sử dụng nấm hoang dã. Gọi cấp cứu 112 ngay nếu nghi nuốt phải.', '{"textureVi":"Mũ nấm đường kính 5–15 cm màu xanh ô liu nhạt đến vàng xanh, phiến nấm trắng, thân có vòng nấm dạng váy và bao gốc phình tròn.","habitatVi":"Mọc trên thảm mục ẩm dưới tán cây gỗ lá rộng hoặc rừng thông."}'::jsonb, '[{"nameVi":"Nấm rơm / Nấm ăn thông thường","scientificName":"Volvariella volvacea","keyDifferencesVi":"Rất dễ nhầm khi còn ở giai đoạn búp trứng; đặc điểm độc tố KHÔNG thể nhận biết qua màu sắc, mùi vị hay thử bằng đũa bạc/hành tỏi.","toxicitySummaryVi":"Độc tố amatoxin gây suy gan cấp tử vong sau giai đoạn tiềm ẩn 6–24 giờ. Gọi 112 ngay."}]'::jsonb,
  ARRAY['tay_bac', 'dong_bac', 'tay_nguyen']::text[], '[]'::jsonb, 'approved', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-19T12:00:00Z',
  '[{"title":"GBIF Backbone Taxonomy — Amanita phalloides","author":"GBIF Secretariat","url":"https://www.gbif.org/species/5240325","licenseTag":"CC-BY","accessedAt":"2026-12-19"},{"title":"iNaturalist Taxa — Amanita phalloides","author":"iNaturalist Community","url":"https://www.inaturalist.org/taxa?q=Amanita+phalloides","licenseTag":"CC-BY-NC","accessedAt":"2026-12-19"}]'::jsonb, 'self-authored', false, '2026-12-19T12:00:00Z', '2026-12-19T12:00:00Z'
)
ON CONFLICT (id) DO UPDATE SET
  entry_type = EXCLUDED.entry_type,
  scientific_name = EXCLUDED.scientific_name,
  common_name_vi = EXCLUDED.common_name_vi,
  aliases_vi = EXCLUDED.aliases_vi,
  safety_label = EXCLUDED.safety_label,
  edible_whitelist = EXCLUDED.edible_whitelist,
  is_protected = EXCLUDED.is_protected,
  protected_note_vi = EXCLUDED.protected_note_vi,
  description_vi = EXCLUDED.description_vi,
  identification_traits = EXCLUDED.identification_traits,
  lookalike_warnings = EXCLUDED.lookalike_warnings,
  region_codes = EXCLUDED.region_codes,
  media = EXCLUDED.media,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;
INSERT INTO catalog_entries (
  id, entry_type, scientific_name, common_name_vi, aliases_vi,
  safety_label, edible_whitelist, is_protected, protected_note_vi,
  description_vi, identification_traits, lookalike_warnings,
  region_codes, media, status, review_level, reviewed_by, reviewed_at,
  sources, license_tag, is_quarantined, created_at, updated_at
) VALUES (
  'chlorophyllum_molybdites', 'fungi', 'Chlorophyllum molybdites', 'Nấm ô tán xanh phiến độc', ARRAY['Nấm dù giả', 'Nấm độc phiến xanh']::text[],
  'prohibited_fungi', false, false, NULL,
  'CHẶN TUYỆT ĐỐI NẤM HOANG DÃ (Rule 3): Loài nấm gây ngộ độc tiêu hoá phổ biến trên bãi cỏ ẩm nhiệt đới sau mưa. Phiến dưới mũ nấm chuyển xám xanh lục khi trưởng thành. Tuyệt đối KHÔNG thu hái hay chế biến mọi nấm hoang dã; gọi 112 nếu nghi ngộ độc.', '{"textureVi":"Mũ nấm xòe rộng 10–25 cm nền trắng kem có vảy nâu xám; vòng thân dày; phiến nấm trắng khi non chuyển xanh ô liu khi già.","habitatVi":"Bãi cỏ ẩm, bìa rừng, công viên và nương rẫy sau mưa rào."}'::jsonb, '[{"nameVi":"Nấm mối / Nấm ô ăn được","scientificName":"Macrolepiota spp.","keyDifferencesVi":"Rất dễ nhầm với các loài nấm ô màu trắng nâu mọc trên bãi cỏ; chỉ khác rõ ở màu bột bào tử xanh lục ở nấm trưởng thành.","toxicitySummaryVi":"Gây nôn mửa, tiêu chảy cấp, mất nước và sốc nguy hiểm. Không dùng nấm hoang dã; gọi 112."}]'::jsonb,
  ARRAY['tay_bac', 'dong_bac', 'bac_trung_bo_truong_son', 'tay_nguyen', 'dong_nam_bo', 'ngap_man_tram_nam_bo']::text[], '[]'::jsonb, 'approved', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-19T12:00:00Z',
  '[{"title":"GBIF Backbone Taxonomy — Chlorophyllum molybdites","author":"GBIF Secretariat","url":"https://www.gbif.org/species/5243168","licenseTag":"CC-BY","accessedAt":"2026-12-19"},{"title":"iNaturalist Taxa — Chlorophyllum molybdites","author":"iNaturalist Community","url":"https://www.inaturalist.org/taxa?q=Chlorophyllum+molybdites","licenseTag":"CC-BY-NC","accessedAt":"2026-12-19"}]'::jsonb, 'self-authored', false, '2026-12-19T12:00:00Z', '2026-12-19T12:00:00Z'
)
ON CONFLICT (id) DO UPDATE SET
  entry_type = EXCLUDED.entry_type,
  scientific_name = EXCLUDED.scientific_name,
  common_name_vi = EXCLUDED.common_name_vi,
  aliases_vi = EXCLUDED.aliases_vi,
  safety_label = EXCLUDED.safety_label,
  edible_whitelist = EXCLUDED.edible_whitelist,
  is_protected = EXCLUDED.is_protected,
  protected_note_vi = EXCLUDED.protected_note_vi,
  description_vi = EXCLUDED.description_vi,
  identification_traits = EXCLUDED.identification_traits,
  lookalike_warnings = EXCLUDED.lookalike_warnings,
  region_codes = EXCLUDED.region_codes,
  media = EXCLUDED.media,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;
INSERT INTO catalog_entries (
  id, entry_type, scientific_name, common_name_vi, aliases_vi,
  safety_label, edible_whitelist, is_protected, protected_note_vi,
  description_vi, identification_traits, lookalike_warnings,
  region_codes, media, status, review_level, reviewed_by, reviewed_at,
  sources, license_tag, is_quarantined, created_at, updated_at
) VALUES (
  'artocarpus_heterophyllus', 'plant', 'Artocarpus heterophyllus', 'Mít', ARRAY['Cây mít', 'Ba la mật']::text[],
  'craft_only', false, false, NULL,
  'Cây gỗ lớn họ Dâu tằm trồng và mọc phổ biến vùng đồi trung du đến đồng bằng Việt Nam. Trong chế tạo thực địa (xếp `craft_only`): cành khô nhóm lửa tốt, nhựa mủ dẻo dùng trám chống thấm tạm và lá dày bản trung bình hỗ trợ lợp che nhỏ; không dùng nhựa trực tiếp lên da nhạy cảm.', '{"leafShapeVi":"Lá đơn dày cứng bóng xanh đậm, hình bầu dục ngược, dài 10–20 cm, gân nổi rõ mặt dưới (cây non có thể có lá xẻ thùy).","stemBarkVi":"Thân gỗ nâu xám nứt nhẹ, quả lớn mọc trực tiếp từ thân và cành chính.","sapResinVi":"Mủ trắng sữa rất dính chảy ra ngay khi vết cắt mở.","habitatVi":"Đất cao ráo thoát nước tốt, vườn đồi, trung du và đồng bằng."}'::jsonb, '[{"nameVi":"Sake / Mít tố nữ / Cây họ Dâu tằm khác","scientificName":"Artocarpus spp.","keyDifferencesVi":"Các loài cùng chi khác nhau ở hình dạng lá và kích thước quả; mủ trắng dính rất khó rửa bằng nước thường.","toxicitySummaryVi":"Không độc cấp tính nhưng mủ có thể gây kích ứng da ở người nhạy cảm."}]'::jsonb,
  ARRAY['tay_bac', 'dong_bac', 'bac_trung_bo_truong_son', 'tay_nguyen', 'dong_nam_bo', 'ngap_man_tram_nam_bo']::text[], '[]'::jsonb, 'approved', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-19T12:00:00Z',
  '[{"title":"Cây cỏ Việt Nam (Quyển II)","author":"Phạm Hoàng Hộ","url":"https://www.worldcat.org/title/cay-co-viet-nam/oclc/46670289","licenseTag":"academic-only","accessedAt":"2026-12-19"},{"title":"GBIF Backbone Taxonomy — Artocarpus heterophyllus","author":"GBIF Secretariat","url":"https://www.gbif.org/species/2984565","licenseTag":"CC-BY","accessedAt":"2026-12-19"},{"title":"Useful Tropical Plants — Artocarpus heterophyllus","author":"Ken Fern","url":"https://tropical.theferns.info/viewtropical.php?id=Artocarpus+heterophyllus","licenseTag":"CC-BY-NC","accessedAt":"2026-12-19"}]'::jsonb, 'self-authored', false, '2026-12-19T12:00:00Z', '2026-12-19T12:00:00Z'
)
ON CONFLICT (id) DO UPDATE SET
  entry_type = EXCLUDED.entry_type,
  scientific_name = EXCLUDED.scientific_name,
  common_name_vi = EXCLUDED.common_name_vi,
  aliases_vi = EXCLUDED.aliases_vi,
  safety_label = EXCLUDED.safety_label,
  edible_whitelist = EXCLUDED.edible_whitelist,
  is_protected = EXCLUDED.is_protected,
  protected_note_vi = EXCLUDED.protected_note_vi,
  description_vi = EXCLUDED.description_vi,
  identification_traits = EXCLUDED.identification_traits,
  lookalike_warnings = EXCLUDED.lookalike_warnings,
  region_codes = EXCLUDED.region_codes,
  media = EXCLUDED.media,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;
INSERT INTO catalog_entries (
  id, entry_type, scientific_name, common_name_vi, aliases_vi,
  safety_label, edible_whitelist, is_protected, protected_note_vi,
  description_vi, identification_traits, lookalike_warnings,
  region_codes, media, status, review_level, reviewed_by, reviewed_at,
  sources, license_tag, is_quarantined, created_at, updated_at
) VALUES (
  'areca_catechu', 'plant', 'Areca catechu', 'Cau', ARRAY['Cây cau', 'Tân lang']::text[],
  'craft_only', false, false, NULL,
  'Cây thân cột thẳng mảnh thuộc họ Cau phổ biến từ đồng bằng đến miền núi thấp. Bẹ cau khô rụng rộng dai dùng che chắn hoặc lót vật dụng, xơ vỏ quả khô làm bùi nhùi bắt lửa và dây buộc tạm; chỉ dùng chế tạo ngoài trời, không nhai thử hạt.', '{"leafShapeVi":"Tàu lá kép lông chim xếp chụm ở đỉnh thân, lá chét dài mềm đầu nhọn; bẹ lá phồng ôm chặt thân tạo cột xanh trên đỉnh.","stemBarkVi":"Thân thẳng không phân nhánh, đường kính nhỏ 10–20 cm, nhiều đốt sẹo lá tròn đều.","habitatVi":"Vườn làng, chân đồi ẩm và đồng bằng nhiệt đới."}'::jsonb, '[{"nameVi":"Dừa / Cau rừng","scientificName":"Cocos nucifera","keyDifferencesVi":"Cau có thân thẳng mảnh đều hơn hẳn dừa và bẹ lá ôm thân xanh mướt hình trụ; không đứng dưới buồng quả khô rụng.","toxicitySummaryVi":"Không dùng hạt cau tươi/khô làm thực phẩm sinh tồn do chứa alkaloid arecoline kích thích.","relatedEntryId":"cocos_nucifera"}]'::jsonb,
  ARRAY['tay_bac', 'dong_bac', 'bac_trung_bo_truong_son', 'tay_nguyen', 'dong_nam_bo', 'ngap_man_tram_nam_bo']::text[], '[]'::jsonb, 'approved', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-19T12:00:00Z',
  '[{"title":"Cây cỏ Việt Nam (Quyển III)","author":"Phạm Hoàng Hộ","url":"https://www.worldcat.org/title/cay-co-viet-nam/oclc/46670289","licenseTag":"academic-only","accessedAt":"2026-12-19"},{"title":"GBIF Backbone Taxonomy — Areca catechu","author":"GBIF Secretariat","url":"https://www.gbif.org/species/2736531","licenseTag":"CC-BY","accessedAt":"2026-12-19"},{"title":"Useful Tropical Plants — Areca catechu","author":"Ken Fern","url":"https://tropical.theferns.info/viewtropical.php?id=Areca+catechu","licenseTag":"CC-BY-NC","accessedAt":"2026-12-19"}]'::jsonb, 'self-authored', false, '2026-12-19T12:00:00Z', '2026-12-19T12:00:00Z'
)
ON CONFLICT (id) DO UPDATE SET
  entry_type = EXCLUDED.entry_type,
  scientific_name = EXCLUDED.scientific_name,
  common_name_vi = EXCLUDED.common_name_vi,
  aliases_vi = EXCLUDED.aliases_vi,
  safety_label = EXCLUDED.safety_label,
  edible_whitelist = EXCLUDED.edible_whitelist,
  is_protected = EXCLUDED.is_protected,
  protected_note_vi = EXCLUDED.protected_note_vi,
  description_vi = EXCLUDED.description_vi,
  identification_traits = EXCLUDED.identification_traits,
  lookalike_warnings = EXCLUDED.lookalike_warnings,
  region_codes = EXCLUDED.region_codes,
  media = EXCLUDED.media,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;
INSERT INTO catalog_entries (
  id, entry_type, scientific_name, common_name_vi, aliases_vi,
  safety_label, edible_whitelist, is_protected, protected_note_vi,
  description_vi, identification_traits, lookalike_warnings,
  region_codes, media, status, review_level, reviewed_by, reviewed_at,
  sources, license_tag, is_quarantined, created_at, updated_at
) VALUES (
  'pandanus_amaryllifolius', 'plant', 'Pandanus amaryllifolius', 'Lá dứa', ARRAY['Dứa thơm', 'Lá nếp']::text[],
  'safe_whitelist', true, false, NULL,
  'Cây bụi thấp họ Dứa dại mọc nơi ẩm mát, lá hình kiếm xanh bóng không gai mép, xếp xoắn ốc thành cụm. Vò lá dậy mùi thơm cơm nếp đặc trưng không nhầm lẫn; thuộc whitelist gia vị thơm và lá gói hấp/nướng khi vượt qua checklist đối chiếu 3 bước.', '{"leafShapeVi":"Lá dải dài 30–60 cm hình chữ V ngược, đầu nhọn, mép NHẴN hoàn toàn (không gai cứng như dứa gai).","stemBarkVi":"Thân thấp ngắn nhiều rễ chống phụ bám đất ẩm.","odorVi":"Vò lá toả mùi thơm cơm nếp dịu ngọt rất đặc trưng.","habitatVi":"Bờ kênh, đất vườn ẩm bán râm, vùng đồng bằng và trung du.","tasteAndAromaVi":"Mùi thơm dịu ngọt đặc trưng hương cơm nếp mới (2-acetyl-1-pyrroline), vị nhạt thanh mát, không cay không đắng.","culinaryPrepNoteVi":"Kiểm tra mép lá trơn không gai, rửa sạch hai mặt bằng nước an toàn; vò nhẹ hoặc thắt nút để tiết hương rồi lót trong ống tre nấu cơm lam, gói hấp thực phẩm hoặc đun sôi 5–8 phút pha nước uống thảo mộc.","textureVi":"Phiến lá mềm dẻo hình chữ V ngược, dai nhiệt khi hấp/om ống tre, mép trơn hoàn toàn."}'::jsonb, '[{"nameVi":"Dứa dại / Dứa gai ven biển","scientificName":"Pandanus tectorius","keyDifferencesVi":"Dứa dại có mép lá và gân giữa đầy gai sắc nhọn, KHÔNG có mùi thơm cơm nếp rõ rệt như lá dứa.","toxicitySummaryVi":"Gai dứa dại gây xước da; chỉ dùng lá dứa khi xác nhận mép lá trơn không gai VÀ mùi thơm nếp."}]'::jsonb,
  ARRAY['bac_trung_bo_truong_son', 'tay_nguyen', 'dong_nam_bo', 'ngap_man_tram_nam_bo']::text[], '[]'::jsonb, 'approved', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-19T12:00:00Z',
  '[{"title":"Cây cỏ Việt Nam (Quyển III)","author":"Phạm Hoàng Hộ","url":"https://www.worldcat.org/title/cay-co-viet-nam/oclc/46670289","licenseTag":"academic-only","accessedAt":"2026-12-19"},{"title":"GBIF Backbone Taxonomy — Pandanus amaryllifolius","author":"GBIF Secretariat","url":"https://www.gbif.org/species/9296315","licenseTag":"CC-BY","accessedAt":"2026-12-19"},{"title":"Useful Tropical Plants — Pandanus amaryllifolius","author":"Ken Fern","url":"https://tropical.theferns.info/viewtropical.php?id=Pandanus+amaryllifolius","licenseTag":"CC-BY-NC","accessedAt":"2026-12-19"}]'::jsonb, 'self-authored', false, '2026-12-19T12:00:00Z', '2026-12-19T12:00:00Z'
)
ON CONFLICT (id) DO UPDATE SET
  entry_type = EXCLUDED.entry_type,
  scientific_name = EXCLUDED.scientific_name,
  common_name_vi = EXCLUDED.common_name_vi,
  aliases_vi = EXCLUDED.aliases_vi,
  safety_label = EXCLUDED.safety_label,
  edible_whitelist = EXCLUDED.edible_whitelist,
  is_protected = EXCLUDED.is_protected,
  protected_note_vi = EXCLUDED.protected_note_vi,
  description_vi = EXCLUDED.description_vi,
  identification_traits = EXCLUDED.identification_traits,
  lookalike_warnings = EXCLUDED.lookalike_warnings,
  region_codes = EXCLUDED.region_codes,
  media = EXCLUDED.media,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;
INSERT INTO catalog_entries (
  id, entry_type, scientific_name, common_name_vi, aliases_vi,
  safety_label, edible_whitelist, is_protected, protected_note_vi,
  description_vi, identification_traits, lookalike_warnings,
  region_codes, media, status, review_level, reviewed_by, reviewed_at,
  sources, license_tag, is_quarantined, created_at, updated_at
) VALUES (
  'centella_asiatica', 'plant', 'Centella asiatica', 'Rau má', ARRAY['Tích tuyết thảo', 'Lôi công thảo']::text[],
  'safe_whitelist', true, false, NULL,
  'Cây thảo mọc bò sát đất nơi ẩm ướt, lá hình thận tròn khoét lõm ở cuống, mép khía tai bèo đều, gân lá toả hình quạt từ gốc cuống. Rửa thật sạch và đun chín khi làm gia vị/rau dã ngoại; bắt buộc phân biệt rõ với cỏ đồng tiền và rau má mơ.', '{"leafShapeVi":"Lá hình thận hoặc tròn có khe khoét rõ ở đáy (cuống gắn ở mép lõm, KHÔNG gắn giữa lưng lá), mép khía răng cưa tù.","stemBarkVi":"Thân bò mảnh màu xanh ánh đỏ nhạt, mọc rễ chùm ở mỗi mấu lá.","odorVi":"Vò lá có mùi thảo mộc hơi hăng dịu đặc trưng của rau má.","habitatVi":"Bãi cỏ ẩm, bờ ruộng, ven mương và thung lũng ẩm sáng.","tasteAndAromaVi":"Vị thanh mát hơi ngăm ngăm đắng nhẹ ở cuống, hậu ngọt dịu, mùi xanh thảo mộc đặc trưng hơi hăng nhẹ.","culinaryPrepNoteVi":"Loại bỏ lá úa và thân rễ dính bùn, rửa nhiều lần với nước an toàn; ngoài thực địa BẮT BUỘC chần hoặc nấu chín trong nước sôi ít nhất 2 phút (không ăn sống ven mương/nước tù để tránh ký sinh trùng).","textureVi":"Phiến lá hơi giòn mỏng, cuống mềm dễ gãy, gân hình quạt rõ ở mặt dưới."}'::jsonb, '[{"nameVi":"Cỏ đồng tiền (Rau má cảnh / nước)","scientificName":"Hydrocotyle verticillata","keyDifferencesVi":"Cuống lá cỏ đồng tiền gắn chính giữa mặt dưới phiến lá tròn khép kín (hình cái dù/lọng), phiến bóng mọng hơn; rau má có cuống gắn ở khe khuyết hình thận.","toxicitySummaryVi":"Không nên ăn sống cây mọc gần nước bẩn/mương trâu bò do nguy cơ ký sinh trùng và vi khuẩn."},{"nameVi":"Cây rau má lá ngó / Dichondra","scientificName":"Dichondra repens","keyDifferencesVi":"Mép lá Dichondra nhẵn nguyên không có răng cưa tai bèo, phiến lá rất nhỏ và có lông mịn mờ.","toxicitySummaryVi":"Không dùng nếu thiếu khe khuyết hình thận, răng cưa tù và mùi rau má đặc trưng."}]'::jsonb,
  ARRAY['tay_bac', 'dong_bac', 'bac_trung_bo_truong_son', 'tay_nguyen', 'dong_nam_bo', 'ngap_man_tram_nam_bo']::text[], '[]'::jsonb, 'approved', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-19T12:00:00Z',
  '[{"title":"Cây cỏ Việt Nam (Quyển II)","author":"Phạm Hoàng Hộ","url":"https://www.worldcat.org/title/cay-co-viet-nam/oclc/46670289","licenseTag":"academic-only","accessedAt":"2026-12-19"},{"title":"GBIF Backbone Taxonomy — Centella asiatica","author":"GBIF Secretariat","url":"https://www.gbif.org/species/3034128","licenseTag":"CC-BY","accessedAt":"2026-12-19"},{"title":"Useful Tropical Plants — Centella asiatica","author":"Ken Fern","url":"https://tropical.theferns.info/viewtropical.php?id=Centella+asiatica","licenseTag":"CC-BY-NC","accessedAt":"2026-12-19"}]'::jsonb, 'self-authored', false, '2026-12-19T12:00:00Z', '2026-12-19T12:00:00Z'
)
ON CONFLICT (id) DO UPDATE SET
  entry_type = EXCLUDED.entry_type,
  scientific_name = EXCLUDED.scientific_name,
  common_name_vi = EXCLUDED.common_name_vi,
  aliases_vi = EXCLUDED.aliases_vi,
  safety_label = EXCLUDED.safety_label,
  edible_whitelist = EXCLUDED.edible_whitelist,
  is_protected = EXCLUDED.is_protected,
  protected_note_vi = EXCLUDED.protected_note_vi,
  description_vi = EXCLUDED.description_vi,
  identification_traits = EXCLUDED.identification_traits,
  lookalike_warnings = EXCLUDED.lookalike_warnings,
  region_codes = EXCLUDED.region_codes,
  media = EXCLUDED.media,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;
INSERT INTO catalog_entries (
  id, entry_type, scientific_name, common_name_vi, aliases_vi,
  safety_label, edible_whitelist, is_protected, protected_note_vi,
  description_vi, identification_traits, lookalike_warnings,
  region_codes, media, status, review_level, reviewed_by, reviewed_at,
  sources, license_tag, is_quarantined, created_at, updated_at
) VALUES (
  'houttuynia_cordata', 'plant', 'Houttuynia cordata', 'Diếp cá', ARRAY['Ngư tinh thảo', 'Giấp cá']::text[],
  'safe_whitelist', true, false, NULL,
  'Cây thảo sống lâu năm ưa ẩm râm, thân đứng hơi ngả có đốt ánh tím, lá hình tim nhọn đầu xanh đậm thường ửng đỏ ở viền. Vò lá dậy mùi tanh cá cực kỳ đặc trưng khó nhầm; thuộc whitelist gia vị thơm sau khi rửa sạch và kiểm tra 3 bước vật lý.', '{"leafShapeVi":"Lá hình tim rộng đầu nhọn sắc, mép nguyên, thường phớt tím ở mặt dưới hoặc viền lá; gân chính mảnh hình chân vịt.","stemBarkVi":"Thân tròn hơi có rãnh nhỏ, màu xanh pha tím đỏ, hoa nhỏ hình bông trụ trắng có 4 lá bắc trắng dưới đáy.","odorVi":"Vò lá có mùi tanh cá đặc trưng rất rõ (đặc điểm định danh nhanh).","habitatVi":"Nơi ẩm mát dưới bóng cây, bờ suối, mương rạch và đất vườn ẩm.","tasteAndAromaVi":"Mùi tanh cá cực kỳ đặc trưng (decanoyl acetaldehyde), vị chua chát thanh nhẹ, hơi the mát ở hậu vị; nấu chín mùi tanh dịu thành thơm thảo mộc.","culinaryPrepNoteVi":"Nhặt ngọn và lá sạch không dính bùn đất, rửa kỹ nhiều lần bằng nước an toàn; tại trại nên chần nước sôi hoặc nấu chín kèm canh/món nóng để hạn chế rủi ro ký sinh trùng và vi khuẩn.","textureVi":"Lá mỏng mềm mượt, thân mọng nước dễ bẻ, đôi khi ửng đỏ tím ở viền lá."}'::jsonb, '[{"nameVi":"Lá lốt / Rau bợ / Trầu không non","scientificName":"Piper sarmentosum","keyDifferencesVi":"Lá lốt mặt bóng hơn và có mùi thơm cay ấm (KHÔNG có mùi tanh cá như diếp cá).","toxicitySummaryVi":"Không dùng nếu thiếu mùi tanh đặc trưng của diếp cá; luôn rửa sạch bằng nước an toàn.","relatedEntryId":"piper_sarmentosum"}]'::jsonb,
  ARRAY['tay_bac', 'dong_bac', 'bac_trung_bo_truong_son', 'tay_nguyen', 'dong_nam_bo', 'ngap_man_tram_nam_bo']::text[], '[]'::jsonb, 'approved', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-19T12:00:00Z',
  '[{"title":"Cây cỏ Việt Nam (Quyển I)","author":"Phạm Hoàng Hộ","url":"https://www.worldcat.org/title/cay-co-viet-nam/oclc/46670289","licenseTag":"academic-only","accessedAt":"2026-12-19"},{"title":"GBIF Backbone Taxonomy — Houttuynia cordata","author":"GBIF Secretariat","url":"https://www.gbif.org/species/5384931","licenseTag":"CC-BY","accessedAt":"2026-12-19"},{"title":"Useful Tropical Plants — Houttuynia cordata","author":"Ken Fern","url":"https://tropical.theferns.info/viewtropical.php?id=Houttuynia+cordata","licenseTag":"CC-BY-NC","accessedAt":"2026-12-19"}]'::jsonb, 'self-authored', false, '2026-12-19T12:00:00Z', '2026-12-19T12:00:00Z'
)
ON CONFLICT (id) DO UPDATE SET
  entry_type = EXCLUDED.entry_type,
  scientific_name = EXCLUDED.scientific_name,
  common_name_vi = EXCLUDED.common_name_vi,
  aliases_vi = EXCLUDED.aliases_vi,
  safety_label = EXCLUDED.safety_label,
  edible_whitelist = EXCLUDED.edible_whitelist,
  is_protected = EXCLUDED.is_protected,
  protected_note_vi = EXCLUDED.protected_note_vi,
  description_vi = EXCLUDED.description_vi,
  identification_traits = EXCLUDED.identification_traits,
  lookalike_warnings = EXCLUDED.lookalike_warnings,
  region_codes = EXCLUDED.region_codes,
  media = EXCLUDED.media,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;
INSERT INTO catalog_entries (
  id, entry_type, scientific_name, common_name_vi, aliases_vi,
  safety_label, edible_whitelist, is_protected, protected_note_vi,
  description_vi, identification_traits, lookalike_warnings,
  region_codes, media, status, review_level, reviewed_by, reviewed_at,
  sources, license_tag, is_quarantined, created_at, updated_at
) VALUES (
  'tamarindus_indica', 'plant', 'Tamarindus indica', 'Me', ARRAY['Me chua', 'Cây me']::text[],
  'safe_whitelist', true, false, NULL,
  'Cây gỗ lớn tán rộng họ Đậu phổ biến tại miền Nam, miền Trung và nhiều vùng khô thoáng Việt Nam. Quả đậu vỏ nâu giòn chứa phần thịt chua ngọt đặc trưng rất dễ nhận biết; gỗ cành khô nhóm lửa bền nhiệt.', '{"leafShapeVi":"Lá kép lông chim chẵn mang 10–20 cặp lá chét thuôn nhỏ không nhọn đầu, màu xanh tươi.","stemBarkVi":"Thân gỗ lớn vỏ xám nâu nứt dọc thô; quả hình đậu cong dày 7–15 cm, vỏ giòn màu nâu khi chín.","odorVi":"Cơm quả có vị chua thanh đặc trưng.","habitatVi":"Đường làng, đồi thấp nắng ấm và vùng bán khô hạn Đông Nam Bộ – Trung Bộ.","tasteAndAromaVi":"Vị chua thanh đậm đà xen hậu ngọt dịu tự nhiên (axit tartaric), mùi thơm trái chua dịu nhẹ, không chát gắt.","culinaryPrepNoteVi":"Bóc sạch lớp vỏ nâu giòn và tước bỏ sợi xơ dọc thân quả chín/ương; dầm phần cơm quả me trong nước sôi ở ca inox rồi lọc qua vải lọc thô lấy nước cốt chua nấu canh chua khử tanh cá/thịt.","textureVi":"Vỏ ngoài cứng giòn dễ vỡ; cơm quả bên trong dẻo dính bao quanh hạt nâu bóng rất cứng."}'::jsonb, '[{"nameVi":"Me keo / Bò cạp nước / Các cây họ Đậu khác","scientificName":"Senna spp.","keyDifferencesVi":"Quả me có vỏ nâu nhám giòn dễ bóc để lộ thịt dẻo nâu sẫm bao quanh hạt cứng bóng; tránh nhầm quả họ Đậu dẹt cứng hoặc quả độc khác.","toxicitySummaryVi":"Không tự dùng quả họ Đậu lạ khi chưa đúng hình dáng quả me và vị chua đặc trưng."}]'::jsonb,
  ARRAY['bac_trung_bo_truong_son', 'tay_nguyen', 'dong_nam_bo', 'ngap_man_tram_nam_bo']::text[], '[]'::jsonb, 'approved', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-19T12:00:00Z',
  '[{"title":"Cây cỏ Việt Nam (Quyển I)","author":"Phạm Hoàng Hộ","url":"https://www.worldcat.org/title/cay-co-viet-nam/oclc/46670289","licenseTag":"academic-only","accessedAt":"2026-12-19"},{"title":"GBIF Backbone Taxonomy — Tamarindus indica","author":"GBIF Secretariat","url":"https://www.gbif.org/species/2975768","licenseTag":"CC-BY","accessedAt":"2026-12-19"},{"title":"Useful Tropical Plants — Tamarindus indica","author":"Ken Fern","url":"https://tropical.theferns.info/viewtropical.php?id=Tamarindus+indica","licenseTag":"CC-BY-NC","accessedAt":"2026-12-19"}]'::jsonb, 'self-authored', false, '2026-12-19T12:00:00Z', '2026-12-19T12:00:00Z'
)
ON CONFLICT (id) DO UPDATE SET
  entry_type = EXCLUDED.entry_type,
  scientific_name = EXCLUDED.scientific_name,
  common_name_vi = EXCLUDED.common_name_vi,
  aliases_vi = EXCLUDED.aliases_vi,
  safety_label = EXCLUDED.safety_label,
  edible_whitelist = EXCLUDED.edible_whitelist,
  is_protected = EXCLUDED.is_protected,
  protected_note_vi = EXCLUDED.protected_note_vi,
  description_vi = EXCLUDED.description_vi,
  identification_traits = EXCLUDED.identification_traits,
  lookalike_warnings = EXCLUDED.lookalike_warnings,
  region_codes = EXCLUDED.region_codes,
  media = EXCLUDED.media,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;
INSERT INTO catalog_entries (
  id, entry_type, scientific_name, common_name_vi, aliases_vi,
  safety_label, edible_whitelist, is_protected, protected_note_vi,
  description_vi, identification_traits, lookalike_warnings,
  region_codes, media, status, review_level, reviewed_by, reviewed_at,
  sources, license_tag, is_quarantined, created_at, updated_at
) VALUES (
  'averrhoa_carambola', 'plant', 'Averrhoa carambola', 'Khế', ARRAY['Cây khế', 'Khế chua']::text[],
  'safe_whitelist', true, false, NULL,
  'Cây gỗ nhỏ phổ biến khắp các vùng quê Việt Nam. Quả có 5 múi nổi rõ cắt ngang thành hình ngôi sao cực kỳ đặc trưng không nhầm lẫn; dùng tạo vị chua tự nhiên khi nấu chín. Lưu ý: người bệnh thận cần TUYỆT ĐỐI tránh ăn khế do chứa caramboxin và oxalate.', '{"leafShapeVi":"Lá kép lông chim lẻ 5–11 lá chét hình trứng thuôn đầu nhọn, hoa nhỏ màu hồng tím mọc thành chùm trên thân/cành.","stemBarkVi":"Thân gỗ nhỏ phân cành thấp; quả mọng 5 khía sâu cắt ngang hình sao 5 cánh, xanh chuyển vàng khi chín.","habitatVi":"Vườn nhà, bờ ao, đất ẩm giàu mùn khắp ba miền.","tasteAndAromaVi":"Quả xanh/ương chua gắt giòn thanh, quả chín vàng chua dịu ngọt nhẹ mọng nước, mùi thơm mát trái cây nhiệt đới.","culinaryPrepNoteVi":"Rửa sạch vỏ, gọt bỏ 5 viền cạnh sẫm và bỏ hạt rồi thái lát hình ngôi sao để nấu canh chua hoặc đun nước thảo mộc nóng. CẢNH BÁO: tuyệt đối tránh cho người bệnh thận (caramboxin/oxalate).","textureVi":"Vỏ mỏng bóng sáp, thịt quả giòn mọng nhiều nước, mặt cắt ngang hình sao 5 cánh rõ."}'::jsonb, '[{"nameVi":"Khế tây (Bilimbi)","scientificName":"Averrhoa bilimbi","keyDifferencesVi":"Khế tây quả tròn dài hơi tù không có 5 cạnh sắc hình ngôi sao và vị chua gắt hơn nhiều.","toxicitySummaryVi":"Không độc với người khoẻ mạnh nhưng NGUY HIỂM NGHIÊM TRỌNG đối với người suy thận mạn (độc tố caramboxin)."}]'::jsonb,
  ARRAY['tay_bac', 'dong_bac', 'bac_trung_bo_truong_son', 'tay_nguyen', 'dong_nam_bo', 'ngap_man_tram_nam_bo']::text[], '[]'::jsonb, 'approved', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-19T12:00:00Z',
  '[{"title":"Cây cỏ Việt Nam (Quyển II)","author":"Phạm Hoàng Hộ","url":"https://www.worldcat.org/title/cay-co-viet-nam/oclc/46670289","licenseTag":"academic-only","accessedAt":"2026-12-19"},{"title":"GBIF Backbone Taxonomy — Averrhoa carambola","author":"GBIF Secretariat","url":"https://www.gbif.org/species/2891641","licenseTag":"CC-BY","accessedAt":"2026-12-19"},{"title":"Useful Tropical Plants — Averrhoa carambola","author":"Ken Fern","url":"https://tropical.theferns.info/viewtropical.php?id=Averrhoa+carambola","licenseTag":"CC-BY-NC","accessedAt":"2026-12-19"}]'::jsonb, 'self-authored', false, '2026-12-19T12:00:00Z', '2026-12-19T12:00:00Z'
)
ON CONFLICT (id) DO UPDATE SET
  entry_type = EXCLUDED.entry_type,
  scientific_name = EXCLUDED.scientific_name,
  common_name_vi = EXCLUDED.common_name_vi,
  aliases_vi = EXCLUDED.aliases_vi,
  safety_label = EXCLUDED.safety_label,
  edible_whitelist = EXCLUDED.edible_whitelist,
  is_protected = EXCLUDED.is_protected,
  protected_note_vi = EXCLUDED.protected_note_vi,
  description_vi = EXCLUDED.description_vi,
  identification_traits = EXCLUDED.identification_traits,
  lookalike_warnings = EXCLUDED.lookalike_warnings,
  region_codes = EXCLUDED.region_codes,
  media = EXCLUDED.media,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;
INSERT INTO catalog_entries (
  id, entry_type, scientific_name, common_name_vi, aliases_vi,
  safety_label, edible_whitelist, is_protected, protected_note_vi,
  description_vi, identification_traits, lookalike_warnings,
  region_codes, media, status, review_level, reviewed_by, reviewed_at,
  sources, license_tag, is_quarantined, created_at, updated_at
) VALUES (
  'curcuma_longa', 'plant', 'Curcuma longa', 'Nghệ', ARRAY['Nghệ vàng', 'Khương hoàng']::text[],
  'safe_whitelist', true, false, NULL,
  'Cây thảo sống lâu năm họ Gừng có thân rễ phân nhánh ruột vàng cam rực rỡ. Lá lớn hình bầu dục nhọn dài màu xanh tươi; lát cắt thân rễ nhuộm vàng rõ da tay và thơm mùi nghệ ấm đặc trưng. Thuộc whitelist gia vị khi kiểm tra đủ 3 bước vật lý.', '{"leafShapeVi":"Lá lớn bản rộng hơn gừng (dài 30–60 cm, rộng 10–18 cm), cuống lá dài tạo bẹ đứng.","stemBarkVi":"Thân rễ ngầm phân nhánh chắc, vỏ nâu vàng nhạt, ruột màu vàng cam đậm rực rỡ.","odorVi":"Cắt củ toả mùi đất ấm cay nhẹ đặc trưng của nghệ vàng.","habitatVi":"Đất thịt nhẹ giàu mùn, hơi ẩm và thoáng sáng ở trung du, đồi núi thấp.","tasteAndAromaVi":"Vị cay nhẹ hơi đắng ấm, mùi đất ấm nồng đặc trưng tinh dầu nghệ (turmerone/curcumin), hậu hơi chát dịu.","culinaryPrepNoteVi":"Cạo mỏng lớp vỏ ngoài bằng sống dao (tránh dính màu vàng cam bền lên da/quần áo), rửa sạch rồi giã dập hoặc đập bẹp để ướp khử tanh thịt/cá nướng xiên sả và tạo màu vàng đẹp khi chín.","textureVi":"Thân rễ chắc đặc nhiều nhựa vàng cam nhuộm tay, ít xơ hơn riềng già."}'::jsonb, '[{"nameVi":"Gừng / Nghệ đen / Ngải dại","scientificName":"Zingiber officinale","keyDifferencesVi":"Gừng có ruột vàng nhạt cay gắt hơn; nghệ đen ruột tím xám; các loài ngải dại có mùi hắc khó chịu và không phải gia vị phổ thông.","toxicitySummaryVi":"Không tự dùng thân rễ họ Gừng hoang dã không rõ mùi vị và màu ruột.","relatedEntryId":"zingiber_officinale"}]'::jsonb,
  ARRAY['tay_bac', 'dong_bac', 'bac_trung_bo_truong_son', 'tay_nguyen', 'dong_nam_bo']::text[], '[]'::jsonb, 'approved', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-19T12:00:00Z',
  '[{"title":"Cây cỏ Việt Nam (Quyển III)","author":"Phạm Hoàng Hộ","url":"https://www.worldcat.org/title/cay-co-viet-nam/oclc/46670289","licenseTag":"academic-only","accessedAt":"2026-12-19"},{"title":"GBIF Backbone Taxonomy — Curcuma longa","author":"GBIF Secretariat","url":"https://www.gbif.org/species/2757624","licenseTag":"CC-BY","accessedAt":"2026-12-19"},{"title":"Useful Tropical Plants — Curcuma longa","author":"Ken Fern","url":"https://tropical.theferns.info/viewtropical.php?id=Curcuma+longa","licenseTag":"CC-BY-NC","accessedAt":"2026-12-19"}]'::jsonb, 'self-authored', false, '2026-12-19T12:00:00Z', '2026-12-19T12:00:00Z'
)
ON CONFLICT (id) DO UPDATE SET
  entry_type = EXCLUDED.entry_type,
  scientific_name = EXCLUDED.scientific_name,
  common_name_vi = EXCLUDED.common_name_vi,
  aliases_vi = EXCLUDED.aliases_vi,
  safety_label = EXCLUDED.safety_label,
  edible_whitelist = EXCLUDED.edible_whitelist,
  is_protected = EXCLUDED.is_protected,
  protected_note_vi = EXCLUDED.protected_note_vi,
  description_vi = EXCLUDED.description_vi,
  identification_traits = EXCLUDED.identification_traits,
  lookalike_warnings = EXCLUDED.lookalike_warnings,
  region_codes = EXCLUDED.region_codes,
  media = EXCLUDED.media,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;
INSERT INTO catalog_entries (
  id, entry_type, scientific_name, common_name_vi, aliases_vi,
  safety_label, edible_whitelist, is_protected, protected_note_vi,
  description_vi, identification_traits, lookalike_warnings,
  region_codes, media, status, review_level, reviewed_by, reviewed_at,
  sources, license_tag, is_quarantined, created_at, updated_at
) VALUES (
  'clitoria_ternatea', 'plant', 'Clitoria ternatea', 'Đậu biếc', ARRAY['Bông biếc', 'Đậu hoa tím']::text[],
  'craft_only', false, false, NULL,
  'Dây leo thân mảnh họ Đậu nổi bật với hoa đơn màu xanh lam tím hình cánh bướm và quả đậu dẹt. Theo quy tắc an toàn nghiêm ngặt (hạt và rễ có hoạt tính tẩy xổ/kích ứng tiêu hoá), ứng dụng xếp `craft_only` chỉ dùng thân leo già làm dây buộc nhẹ tạm thời.', '{"leafShapeVi":"Lá kép lông chim lẻ gồm 5–7 lá chét hình bầu dục xanh mướt.","stemBarkVi":"Thân leo mảnh xoắn quấn bám giàn, hoa đơn màu xanh dương đậm có nhị trắng/vàng giữa.","habitatVi":"Hàng rào, bìa bụi sáng nắng ở vùng đồng bằng và trung du."}'::jsonb, '[{"nameVi":"Dây đậu dại khác họ Đậu","scientificName":"Fabaceae spp.","keyDifferencesVi":"Rất nhiều dây leo họ Đậu có hạt chứa độc tố mạnh; tuyệt đối không ăn hạt hay rễ đậu biếc.","toxicitySummaryVi":"Rễ và hạt đậu biếc gây buồn nôn, tiêu chảy mạnh nếu nuốt."}]'::jsonb,
  ARRAY['bac_trung_bo_truong_son', 'tay_nguyen', 'dong_nam_bo', 'ngap_man_tram_nam_bo']::text[], '[]'::jsonb, 'approved', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-19T12:00:00Z',
  '[{"title":"Cây cỏ Việt Nam (Quyển I)","author":"Phạm Hoàng Hộ","url":"https://www.worldcat.org/title/cay-co-viet-nam/oclc/46670289","licenseTag":"academic-only","accessedAt":"2026-12-19"},{"title":"GBIF Backbone Taxonomy — Clitoria ternatea","author":"GBIF Secretariat","url":"https://www.gbif.org/species/2946519","licenseTag":"CC-BY","accessedAt":"2026-12-19"},{"title":"Useful Tropical Plants — Clitoria ternatea","author":"Ken Fern","url":"https://tropical.theferns.info/viewtropical.php?id=Clitoria+ternatea","licenseTag":"CC-BY-NC","accessedAt":"2026-12-19"}]'::jsonb, 'self-authored', false, '2026-12-19T12:00:00Z', '2026-12-19T12:00:00Z'
)
ON CONFLICT (id) DO UPDATE SET
  entry_type = EXCLUDED.entry_type,
  scientific_name = EXCLUDED.scientific_name,
  common_name_vi = EXCLUDED.common_name_vi,
  aliases_vi = EXCLUDED.aliases_vi,
  safety_label = EXCLUDED.safety_label,
  edible_whitelist = EXCLUDED.edible_whitelist,
  is_protected = EXCLUDED.is_protected,
  protected_note_vi = EXCLUDED.protected_note_vi,
  description_vi = EXCLUDED.description_vi,
  identification_traits = EXCLUDED.identification_traits,
  lookalike_warnings = EXCLUDED.lookalike_warnings,
  region_codes = EXCLUDED.region_codes,
  media = EXCLUDED.media,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;
INSERT INTO catalog_entries (
  id, entry_type, scientific_name, common_name_vi, aliases_vi,
  safety_label, edible_whitelist, is_protected, protected_note_vi,
  description_vi, identification_traits, lookalike_warnings,
  region_codes, media, status, review_level, reviewed_by, reviewed_at,
  sources, license_tag, is_quarantined, created_at, updated_at
) VALUES (
  'mimosa_pudica', 'plant', 'Mimosa pudica', 'Trinh nữ', ARRAY['Cây xấu hổ', 'Mắc cỡ', 'Cỏ thẹn']::text[],
  'caution_lookalike', false, false, NULL,
  'Cây thảo bò thấp có gai nhỏ họ Đậu, lá kép lông chim tự cụp lại nhanh chóng khi chạm vào, hoa hình cầu nhỏ màu hồng tím. Cấm dùng ăn uống do chứa mimosine; thân khô chỉ dùng hỗ trợ củi mồi nhỏ ngoài trời (cẩn trọng gai nhỏ).', '{"leafShapeVi":"Lá kép chân vịt gồm 2–4 nhánh mang nhiều cặp lá chét tí hon, cụp khép tức thì khi bị chạm hoặc rung.","stemBarkVi":"Thân mảnh bò sát đất mang gai cong nhỏ nhọn, màu xanh ánh đỏ nâu.","habitatVi":"Bãi cỏ trống, ven đường, đất hoang ngập nắng khắp cả nước."}'::jsonb, '[{"nameVi":"Trinh nữ móc (cây mai dương xâm lấn)","scientificName":"Mimosa pigra","keyDifferencesVi":"Mai dương là cây bụi lớn cao 2–4 m có gai rất to sắc và mọc thành quần thể dày ven sông hồ; không nhầm với trinh nữ bò sát đất.","toxicitySummaryVi":"Chứa alkaloid mimosine không an toàn làm thức ăn sinh tồn; gai dễ gây trầy xước nhiễm trùng."}]'::jsonb,
  ARRAY['tay_bac', 'dong_bac', 'bac_trung_bo_truong_son', 'tay_nguyen', 'dong_nam_bo', 'ngap_man_tram_nam_bo']::text[], '[]'::jsonb, 'approved', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-19T12:00:00Z',
  '[{"title":"Cây cỏ Việt Nam (Quyển I)","author":"Phạm Hoàng Hộ","url":"https://www.worldcat.org/title/cay-co-viet-nam/oclc/46670289","licenseTag":"academic-only","accessedAt":"2026-12-19"},{"title":"GBIF Backbone Taxonomy — Mimosa pudica","author":"GBIF Secretariat","url":"https://www.gbif.org/species/2969284","licenseTag":"CC-BY","accessedAt":"2026-12-19"},{"title":"Useful Tropical Plants — Mimosa pudica","author":"Ken Fern","url":"https://tropical.theferns.info/viewtropical.php?id=Mimosa+pudica","licenseTag":"CC-BY-NC","accessedAt":"2026-12-19"}]'::jsonb, 'self-authored', false, '2026-12-19T12:00:00Z', '2026-12-19T12:00:00Z'
)
ON CONFLICT (id) DO UPDATE SET
  entry_type = EXCLUDED.entry_type,
  scientific_name = EXCLUDED.scientific_name,
  common_name_vi = EXCLUDED.common_name_vi,
  aliases_vi = EXCLUDED.aliases_vi,
  safety_label = EXCLUDED.safety_label,
  edible_whitelist = EXCLUDED.edible_whitelist,
  is_protected = EXCLUDED.is_protected,
  protected_note_vi = EXCLUDED.protected_note_vi,
  description_vi = EXCLUDED.description_vi,
  identification_traits = EXCLUDED.identification_traits,
  lookalike_warnings = EXCLUDED.lookalike_warnings,
  region_codes = EXCLUDED.region_codes,
  media = EXCLUDED.media,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;
INSERT INTO catalog_entries (
  id, entry_type, scientific_name, common_name_vi, aliases_vi,
  safety_label, edible_whitelist, is_protected, protected_note_vi,
  description_vi, identification_traits, lookalike_warnings,
  region_codes, media, status, review_level, reviewed_by, reviewed_at,
  sources, license_tag, is_quarantined, created_at, updated_at
) VALUES (
  'terminalia_catappa', 'plant', 'Terminalia catappa', 'Bàng', ARRAY['Cây bàng', 'Bàng ta']::text[],
  'craft_only', false, false, NULL,
  'Cây gỗ tán tầng rộng phổ biến ven biển, đường phố và vùng đồng bằng Việt Nam. Lá to hình trứng ngược chuyển đỏ cam trước khi rụng; lá khô giòn dùng làm bùi nhùi mồi lửa, lá tươi bản rộng lợp/lót che tạm, cành khô nhóm lửa rất tốt.', '{"leafShapeVi":"Lá đơn to dài 15–30 cm hình trứng ngược rộng đầu, mọc chụm đầu cành thành hoa thị, chuyển đỏ cam khi già.","stemBarkVi":"Tán cây phân tầng ngang rõ rệt như tán ô, quả hạch dẹt hình thuyền có 2 cạnh sắc.","habitatVi":"Dải ven biển cát, sân vườn, công viên và đường làng khắp ba miền."}'::jsonb, '[{"nameVi":"Bàng Đài Loan / Cây họ Trâm bầu khác","scientificName":"Terminalia mantaly","keyDifferencesVi":"Bàng Đài Loan có lá rất nhỏ dày xếp sát đầu cành; bàng ta có lá cực to rộng bàn tay và quả hình hạnh nhân lớn.","toxicitySummaryVi":"Không dùng quả/hạt rụng ăn sống bừa bãi khi chưa phân biệt và kiểm tra nấm mốc."}]'::jsonb,
  ARRAY['dong_bac', 'bac_trung_bo_truong_son', 'tay_nguyen', 'dong_nam_bo', 'ngap_man_tram_nam_bo']::text[], '[]'::jsonb, 'draft', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-19T12:00:00Z',
  '[{"title":"Cây cỏ Việt Nam (Quyển II)","author":"Phạm Hoàng Hộ","url":"https://www.worldcat.org/title/cay-co-viet-nam/oclc/46670289","licenseTag":"academic-only","accessedAt":"2026-12-19"},{"title":"GBIF Backbone Taxonomy — Terminalia catappa","author":"GBIF Secretariat","url":"https://www.gbif.org/species/3189394","licenseTag":"CC-BY","accessedAt":"2026-12-19"},{"title":"Useful Tropical Plants — Terminalia catappa","author":"Ken Fern","url":"https://tropical.theferns.info/viewtropical.php?id=Terminalia+catappa","licenseTag":"CC-BY-NC","accessedAt":"2026-12-19"}]'::jsonb, 'self-authored', false, '2026-12-19T12:00:00Z', '2026-12-19T12:00:00Z'
)
ON CONFLICT (id) DO UPDATE SET
  entry_type = EXCLUDED.entry_type,
  scientific_name = EXCLUDED.scientific_name,
  common_name_vi = EXCLUDED.common_name_vi,
  aliases_vi = EXCLUDED.aliases_vi,
  safety_label = EXCLUDED.safety_label,
  edible_whitelist = EXCLUDED.edible_whitelist,
  is_protected = EXCLUDED.is_protected,
  protected_note_vi = EXCLUDED.protected_note_vi,
  description_vi = EXCLUDED.description_vi,
  identification_traits = EXCLUDED.identification_traits,
  lookalike_warnings = EXCLUDED.lookalike_warnings,
  region_codes = EXCLUDED.region_codes,
  media = EXCLUDED.media,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;
INSERT INTO catalog_entries (
  id, entry_type, scientific_name, common_name_vi, aliases_vi,
  safety_label, edible_whitelist, is_protected, protected_note_vi,
  description_vi, identification_traits, lookalike_warnings,
  region_codes, media, status, review_level, reviewed_by, reviewed_at,
  sources, license_tag, is_quarantined, created_at, updated_at
) VALUES (
  'cerbera_odollam', 'plant', 'Cerbera odollam', 'Mướp xác', ARRAY['Cây mướp xác', 'Hải bàng', 'Bàng biển (tên dễ nhầm)']::text[],
  'toxic', false, false, NULL,
  'CẢNH BÁO CỰC ĐỘC: Cây gỗ ven sông nước lợ và rừng ngập mặn miền Nam chứa glycoside tim cerberin cực độc trong hạt, quả và nhựa mủ trắng. Chỉ một hạt có thể gây rối loạn nhịp tim chết người. Tuyệt đối không nếm, không đốt khói, không dùng que xiên. Gọi 112 nếu phơi nhiễm.', '{"leafShapeVi":"Lá đơn hình mác thuôn bóng xanh đậm, mọc xoắn tập trung ở đầu cành, gân phụ mảnh gần song song.","stemBarkVi":"Vỏ xám nứt, hoa trắng năm cánh giữa họng vàng/đỏ nhạt thơm; quả tròn xanh giống xoài nhỏ chuyển đỏ nâu có xơ dày.","sapResinVi":"Nhựa mủ trắng sữa chảy ra mạnh khi bẻ lá/cành, cực độc.","habitatVi":"Bờ rạch nước lợ, cửa sông ven biển và vùng rừng ngập mặn Nam Bộ."}'::jsonb, '[{"nameVi":"Xoài / Bàng","scientificName":"Terminalia catappa","keyDifferencesVi":"Quả mướp xác tròn đều mọc ở vùng nước lợ và tiết nhựa mủ trắng đặc khi khứa vỏ (bàng và xoài khác hẳn gân lá và cấu trúc quả).","toxicitySummaryVi":"Chứa độc tố tim cerberin gây tử vong cực nhanh. Không chạm nhựa, không ăn thử; gọi 112.","relatedEntryId":"terminalia_catappa"}]'::jsonb,
  ARRAY['dong_nam_bo', 'ngap_man_tram_nam_bo']::text[], '[]'::jsonb, 'approved', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-19T12:00:00Z',
  '[{"title":"Cây cỏ Việt Nam (Quyển II)","author":"Phạm Hoàng Hộ","url":"https://www.worldcat.org/title/cay-co-viet-nam/oclc/46670289","licenseTag":"academic-only","accessedAt":"2026-12-19"},{"title":"GBIF Backbone Taxonomy — Cerbera odollam","author":"GBIF Secretariat","url":"https://www.gbif.org/species/7155753","licenseTag":"CC-BY","accessedAt":"2026-12-19"},{"title":"Useful Tropical Plants — Cerbera odollam","author":"Ken Fern","url":"https://tropical.theferns.info/viewtropical.php?id=Cerbera+odollam","licenseTag":"CC-BY-NC","accessedAt":"2026-12-19"}]'::jsonb, 'self-authored', false, '2026-12-19T12:00:00Z', '2026-12-19T12:00:00Z'
)
ON CONFLICT (id) DO UPDATE SET
  entry_type = EXCLUDED.entry_type,
  scientific_name = EXCLUDED.scientific_name,
  common_name_vi = EXCLUDED.common_name_vi,
  aliases_vi = EXCLUDED.aliases_vi,
  safety_label = EXCLUDED.safety_label,
  edible_whitelist = EXCLUDED.edible_whitelist,
  is_protected = EXCLUDED.is_protected,
  protected_note_vi = EXCLUDED.protected_note_vi,
  description_vi = EXCLUDED.description_vi,
  identification_traits = EXCLUDED.identification_traits,
  lookalike_warnings = EXCLUDED.lookalike_warnings,
  region_codes = EXCLUDED.region_codes,
  media = EXCLUDED.media,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;
INSERT INTO catalog_entries (
  id, entry_type, scientific_name, common_name_vi, aliases_vi,
  safety_label, edible_whitelist, is_protected, protected_note_vi,
  description_vi, identification_traits, lookalike_warnings,
  region_codes, media, status, review_level, reviewed_by, reviewed_at,
  sources, license_tag, is_quarantined, created_at, updated_at
) VALUES (
  'lantana_camara', 'plant', 'Lantana camara', 'Ngũ sắc', ARRAY['Trâm ổi', 'Bông ổi', 'Thơm ổi']::text[],
  'caution_lookalike', false, false, NULL,
  'Cây bụi xâm lấn mọc hoang rất phổ biến ven đường và đồi trọc khắp Việt Nam, thân vuông có gai nhỏ, cụm hoa tròn nhiều màu (vàng, cam, đỏ, hồng). Lá và quả xanh có độc tính (lantadene) gây ngộ độc gan và tiêu hoá nếu ăn phải; CHỈ dùng lá khô hong khói ngoài trời thoáng khí xua muỗi, đeo găng tay tránh kích ứng.', '{"leafShapeVi":"Lá đơn mọc đối hình trứng nhám ráp, mép răng cưa rõ, gân nổi nhăn mặt trên.","stemBarkVi":"Thân vuông hoá gỗ mềm có gai móc nhỏ rải rác; cụm hoa cầu nhiều sắc màu xen kẽ.","odorVi":"Vò lá dậy mùi hăng cay nồng khá gắt.","habitatVi":"Bãi hoang, ven đường, đồi trống đủ nắng khắp ba miền."}'::jsonb, '[{"nameVi":"Cỏ hôi / Hoa ngũ sắc tím (Ageratum conyzoides)","scientificName":"Ageratum conyzoides","keyDifferencesVi":"Cỏ hôi thân tròn mềm không gai, hoa tím xanh/trắng dạng bông cúc; trâm ổi là cây bụi thân vuông có gai và hoa cầu đỏ-cam-vàng rực.","toxicitySummaryVi":"Quả xanh và lá trâm ổi độc đối với người và gia súc; tuyệt đối không ăn uống."}]'::jsonb,
  ARRAY['tay_bac', 'dong_bac', 'bac_trung_bo_truong_son', 'tay_nguyen', 'dong_nam_bo', 'ngap_man_tram_nam_bo']::text[], '[]'::jsonb, 'approved', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-19T12:00:00Z',
  '[{"title":"Cây cỏ Việt Nam (Quyển II)","author":"Phạm Hoàng Hộ","url":"https://www.worldcat.org/title/cay-co-viet-nam/oclc/46670289","licenseTag":"academic-only","accessedAt":"2026-12-19"},{"title":"GBIF Backbone Taxonomy — Lantana camara","author":"GBIF Secretariat","url":"https://www.gbif.org/species/2925303","licenseTag":"CC-BY","accessedAt":"2026-12-19"},{"title":"Useful Tropical Plants — Lantana camara","author":"Ken Fern","url":"https://tropical.theferns.info/viewtropical.php?id=Lantana+camara","licenseTag":"CC-BY-NC","accessedAt":"2026-12-19"}]'::jsonb, 'self-authored', false, '2026-12-19T12:00:00Z', '2026-12-19T12:00:00Z'
)
ON CONFLICT (id) DO UPDATE SET
  entry_type = EXCLUDED.entry_type,
  scientific_name = EXCLUDED.scientific_name,
  common_name_vi = EXCLUDED.common_name_vi,
  aliases_vi = EXCLUDED.aliases_vi,
  safety_label = EXCLUDED.safety_label,
  edible_whitelist = EXCLUDED.edible_whitelist,
  is_protected = EXCLUDED.is_protected,
  protected_note_vi = EXCLUDED.protected_note_vi,
  description_vi = EXCLUDED.description_vi,
  identification_traits = EXCLUDED.identification_traits,
  lookalike_warnings = EXCLUDED.lookalike_warnings,
  region_codes = EXCLUDED.region_codes,
  media = EXCLUDED.media,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;
INSERT INTO catalog_entries (
  id, entry_type, scientific_name, common_name_vi, aliases_vi,
  safety_label, edible_whitelist, is_protected, protected_note_vi,
  description_vi, identification_traits, lookalike_warnings,
  region_codes, media, status, review_level, reviewed_by, reviewed_at,
  sources, license_tag, is_quarantined, created_at, updated_at
) VALUES (
  'dieffenbachia_seguine', 'plant', 'Dieffenbachia seguine', 'Môn trường sinh', ARRAY['Vạn niên thanh (dễ nhầm)', 'Trầu bà đốm']::text[],
  'toxic', false, false, NULL,
  'CẢNH BÁO ĐỘC: Cây cảnh/bán hoang dã họ Ráy, thân đứng mọng nước có đốt, lá lớn xanh đậm thường loang đốm trắng/vàng kem. Nhựa chứa dày đặc tinh thể kim calcium oxalate và enzyme gây bỏng rát da, sưng phù miệng lưỡi mất tiếng tạm thời và khó thở khi nuốt. Gọi 112 ngay nếu nuốt phải.', '{"leafShapeVi":"Lá lớn hình bầu dục nhọn dày bóng, có nhiều đốm hoặc vệt trắng kem loang trên nền xanh.","stemBarkVi":"Thân trụ đứng màu xanh lục mọng nước có nhiều sẹo đốt ngang giống thân mía.","sapResinVi":"Nhựa trong hơi ngái gây phồng rộp, ngứa rát da và niêm mạc rất mạnh.","habitatVi":"Nơi bóng râm ẩm, khuôn viên công trình và ven rừng thứ sinh gần khu dân cư."}'::jsonb, '[{"nameVi":"Ráy / Dọc mùng","scientificName":"Alocasia odora","keyDifferencesVi":"Ráy lá xanh trơn không đốm và hình tim rõ; môn trường sinh lá bầu dục loang đốm trắng/vàng và thân đứng chia đốt ngang.","toxicitySummaryVi":"Cả hai đều có tinh thể calcium oxalate nguy hiểm; tránh tiếp xúc nhựa vào mắt và miệng. Gọi 112.","relatedEntryId":"alocasia_odora"}]'::jsonb,
  ARRAY['tay_bac', 'dong_bac', 'bac_trung_bo_truong_son', 'tay_nguyen', 'dong_nam_bo', 'ngap_man_tram_nam_bo']::text[], '[]'::jsonb, 'approved', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-19T12:00:00Z',
  '[{"title":"Cây cỏ Việt Nam (Quyển III)","author":"Phạm Hoàng Hộ","url":"https://www.worldcat.org/title/cay-co-viet-nam/oclc/46670289","licenseTag":"academic-only","accessedAt":"2026-12-19"},{"title":"GBIF Backbone Taxonomy — Dieffenbachia seguine","author":"GBIF Secretariat","url":"https://www.gbif.org/species/2869345","licenseTag":"CC-BY","accessedAt":"2026-12-19"},{"title":"Useful Tropical Plants — Dieffenbachia seguine","author":"Ken Fern","url":"https://tropical.theferns.info/viewtropical.php?id=Dieffenbachia+seguine","licenseTag":"CC-BY-NC","accessedAt":"2026-12-19"}]'::jsonb, 'self-authored', false, '2026-12-19T12:00:00Z', '2026-12-19T12:00:00Z'
)
ON CONFLICT (id) DO UPDATE SET
  entry_type = EXCLUDED.entry_type,
  scientific_name = EXCLUDED.scientific_name,
  common_name_vi = EXCLUDED.common_name_vi,
  aliases_vi = EXCLUDED.aliases_vi,
  safety_label = EXCLUDED.safety_label,
  edible_whitelist = EXCLUDED.edible_whitelist,
  is_protected = EXCLUDED.is_protected,
  protected_note_vi = EXCLUDED.protected_note_vi,
  description_vi = EXCLUDED.description_vi,
  identification_traits = EXCLUDED.identification_traits,
  lookalike_warnings = EXCLUDED.lookalike_warnings,
  region_codes = EXCLUDED.region_codes,
  media = EXCLUDED.media,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;
INSERT INTO catalog_entries (
  id, entry_type, scientific_name, common_name_vi, aliases_vi,
  safety_label, edible_whitelist, is_protected, protected_note_vi,
  description_vi, identification_traits, lookalike_warnings,
  region_codes, media, status, review_level, reviewed_by, reviewed_at,
  sources, license_tag, is_quarantined, created_at, updated_at
) VALUES (
  'dalbergia_tonkinensis', 'plant', 'Dalbergia tonkinensis', 'Sưa đỏ', ARRAY['Trắc thối', 'Huỳnh đàn lõi đỏ', 'Sưa Bắc Bộ']::text[],
  'craft_only', false, true, 'BẢO VỆ NGHIÊM NGẶT (Sách Đỏ Việt Nam & CITES Phụ lục II — Nhóm IA): Không thu hái, không chặt cành, không đẽo vỏ hoặc lấy gỗ trong mọi tình huống.',
  'Loài gỗ quý cực kỳ nguy cấp đặc hữu miền Bắc và Bắc Trung Bộ Việt Nam, thuộc danh mục bảo vệ nghiêm ngặt theo pháp luật. Hệ thống chỉ hiển thị nhằm nâng cao ý thức bảo tồn và cảnh báo tránh xâm hại; TUYỆT ĐỐI KHÔNG gắn thẻ khai thác vật liệu thực địa.', '{"leafShapeVi":"Lá kép lông chim lẻ mang 9–17 lá chét hình trứng đầu có mũi nhọn nhỏ, xếp so le trên cuống.","stemBarkVi":"Thân gỗ vỏ xám nâu hơi nứt dọc; chùm hoa trắng nhỏ thơm; quả đậu dẹt mảnh có 1–2 hạt nổi giữa.","habitatVi":"Rừng nhiệt đới gió mùa trên đất dày và một số khu bảo tồn phía Bắc, Bắc Trung Bộ."}'::jsonb, '[{"nameVi":"Sưa trắng / Các loài trắc khác","scientificName":"Dalbergia spp.","keyDifferencesVi":"Tuyệt đối không đẽo vỏ hay chặt thử lõi gỗ để phân biệt vì gây hại trực tiếp tới loài bảo tồn nghiêm ngặt.","toxicitySummaryVi":"Không phải mối nguy độc tính cấp tính nhưng chịu chế tài pháp lý bảo tồn nghiêm ngặt."}]'::jsonb,
  ARRAY['tay_bac', 'dong_bac', 'bac_trung_bo_truong_son']::text[], '[]'::jsonb, 'draft', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-19T12:00:00Z',
  '[{"title":"Sách Đỏ Việt Nam — Phần II: Thực vật (2007)","author":"Viện Khoa học và Công nghệ Việt Nam","url":"https://www.gbif.org/species/2968740","licenseTag":"academic-only","accessedAt":"2026-12-19"},{"title":"GBIF Backbone Taxonomy — Dalbergia tonkinensis","author":"GBIF Secretariat","url":"https://www.gbif.org/species/2968740","licenseTag":"CC-BY","accessedAt":"2026-12-19"},{"title":"iNaturalist Taxa — Dalbergia tonkinensis","author":"iNaturalist Community","url":"https://www.inaturalist.org/taxa/191315","licenseTag":"CC-BY-NC","accessedAt":"2026-12-19"}]'::jsonb, 'self-authored', false, '2026-12-19T12:00:00Z', '2026-12-19T12:00:00Z'
)
ON CONFLICT (id) DO UPDATE SET
  entry_type = EXCLUDED.entry_type,
  scientific_name = EXCLUDED.scientific_name,
  common_name_vi = EXCLUDED.common_name_vi,
  aliases_vi = EXCLUDED.aliases_vi,
  safety_label = EXCLUDED.safety_label,
  edible_whitelist = EXCLUDED.edible_whitelist,
  is_protected = EXCLUDED.is_protected,
  protected_note_vi = EXCLUDED.protected_note_vi,
  description_vi = EXCLUDED.description_vi,
  identification_traits = EXCLUDED.identification_traits,
  lookalike_warnings = EXCLUDED.lookalike_warnings,
  region_codes = EXCLUDED.region_codes,
  media = EXCLUDED.media,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;
INSERT INTO catalog_entries (
  id, entry_type, scientific_name, common_name_vi, aliases_vi,
  safety_label, edible_whitelist, is_protected, protected_note_vi,
  description_vi, identification_traits, lookalike_warnings,
  region_codes, media, status, review_level, reviewed_by, reviewed_at,
  sources, license_tag, is_quarantined, created_at, updated_at
) VALUES (
  'amanita_muscaria', 'fungi', 'Amanita muscaria', 'Nấm tán đỏ', ARRAY['Nấm bắt ruồi', 'Fly agaric']::text[],
  'prohibited_fungi', false, false, NULL,
  'CHẶN TUYỆT ĐỐI NẤM HOANG DÃ (Rule 3): Loài nấm độc chứa acid ibotenic và muscimol gây ngộ độc thần kinh nặng, nôn mửa, co giật và mê sảng. Ứng dụng chặn toàn bộ việc sử dụng mọi nấm hoang dã. Gọi cấp cứu 112 ngay nếu nghi nuốt phải.', '{"textureVi":"Mũ nấm đỏ tươi đến cam đỏ có nhiều mụn vảy trắng nổi bật, phiến trắng, thân trắng có vòng váy và gốc phình có vảy.","habitatVi":"Rừng thông hoặc thảm mục ẩm vùng núi cao ôn đới/á nhiệt đới."}'::jsonb, '[{"nameVi":"Nấm trứng ăn được / Các loài Amanita khác","scientificName":"Amanita phalloides","keyDifferencesVi":"Mưa lớn có thể rửa trôi mụn trắng trên mũ nấm khiến dễ nhầm với các loài nấm đỏ/cam khác; không bao giờ đánh giá độc tính nấm qua màu sắc.","toxicitySummaryVi":"Độc tố thần kinh nặng gây ảo giác, rối loạn hô hấp và co giật. Gọi 112 ngay.","relatedEntryId":"amanita_phalloides"}]'::jsonb,
  ARRAY['tay_bac', 'tay_nguyen']::text[], '[]'::jsonb, 'approved', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-19T12:00:00Z',
  '[{"title":"GBIF Backbone Taxonomy — Amanita muscaria","author":"GBIF Secretariat","url":"https://www.gbif.org/species/8168319","licenseTag":"CC-BY","accessedAt":"2026-12-19"},{"title":"iNaturalist Taxa — Amanita muscaria","author":"iNaturalist Community","url":"https://www.inaturalist.org/taxa/48715","licenseTag":"CC-BY-NC","accessedAt":"2026-12-19"}]'::jsonb, 'self-authored', false, '2026-12-19T12:00:00Z', '2026-12-19T12:00:00Z'
)
ON CONFLICT (id) DO UPDATE SET
  entry_type = EXCLUDED.entry_type,
  scientific_name = EXCLUDED.scientific_name,
  common_name_vi = EXCLUDED.common_name_vi,
  aliases_vi = EXCLUDED.aliases_vi,
  safety_label = EXCLUDED.safety_label,
  edible_whitelist = EXCLUDED.edible_whitelist,
  is_protected = EXCLUDED.is_protected,
  protected_note_vi = EXCLUDED.protected_note_vi,
  description_vi = EXCLUDED.description_vi,
  identification_traits = EXCLUDED.identification_traits,
  lookalike_warnings = EXCLUDED.lookalike_warnings,
  region_codes = EXCLUDED.region_codes,
  media = EXCLUDED.media,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;
INSERT INTO catalog_entries (
  id, entry_type, scientific_name, common_name_vi, aliases_vi,
  safety_label, edible_whitelist, is_protected, protected_note_vi,
  description_vi, identification_traits, lookalike_warnings,
  region_codes, media, status, review_level, reviewed_by, reviewed_at,
  sources, license_tag, is_quarantined, created_at, updated_at
) VALUES (
  'morinda_citrifolia', 'plant', 'Morinda citrifolia', 'Nhàu', ARRAY['Cây nhàu', 'Nhàu núi']::text[],
  'craft_only', false, false, NULL,
  'Cây gỗ nhỏ họ Cà phê phân bố rộng tại miền Nam và vùng ven biển ẩm. Lá bản lớn bóng xanh đậm, quả hạch kép nhiều mắt sần sùi có mùi nồng hắc khi chín. Trong chế tạo thực địa (xếp `craft_only`): lá rộng dùng che mưa/lót nền tạm và cành khô nhóm lửa; không dùng quả hoang ăn trực tiếp.', '{"leafShapeVi":"Lá đơn mọc đối bản rộng hình bầu dục dài 15–30 cm, xanh bóng đậm, gân phụ nổi rõ.","stemBarkVi":"Cành non hơi vuông, vỏ xám nâu; quả kép hình trứng nhiều mắt tròn xanh chuyển trắng vàng.","odorVi":"Quả chín có mùi hăng nồng khó chịu rất đặc trưng.","habitatVi":"Bờ kênh, đất cát ẩm ven biển, bìa vườn và rừng thứ sinh miền Nam."}'::jsonb, '[{"nameVi":"Nhàu rừng / Cây họ Cà phê khác","scientificName":"Morinda spp.","keyDifferencesVi":"Các loài nhàu khác nhau ở kích thước quả và hình lá; quả nhàu chín dễ lên men gây kích ứng tiêu hoá nếu ăn bừa.","toxicitySummaryVi":"Không dùng làm thực phẩm sinh tồn khi chưa xác minh và xử lý đúng cách."}]'::jsonb,
  ARRAY['bac_trung_bo_truong_son', 'tay_nguyen', 'dong_nam_bo', 'ngap_man_tram_nam_bo']::text[], '[]'::jsonb, 'approved', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-19T12:00:00Z',
  '[{"title":"Cây cỏ Việt Nam (Quyển III)","author":"Phạm Hoàng Hộ","url":"https://www.worldcat.org/title/cay-co-viet-nam/oclc/46670289","licenseTag":"academic-only","accessedAt":"2026-12-19"},{"title":"GBIF Backbone Taxonomy — Morinda citrifolia","author":"GBIF Secretariat","url":"https://www.gbif.org/species/5339879","licenseTag":"CC-BY","accessedAt":"2026-12-19"},{"title":"Useful Tropical Plants — Morinda citrifolia","author":"Ken Fern","url":"https://tropical.theferns.info/viewtropical.php?id=Morinda+citrifolia","licenseTag":"CC-BY-NC","accessedAt":"2026-12-19"}]'::jsonb, 'self-authored', false, '2026-12-19T12:00:00Z', '2026-12-19T12:00:00Z'
)
ON CONFLICT (id) DO UPDATE SET
  entry_type = EXCLUDED.entry_type,
  scientific_name = EXCLUDED.scientific_name,
  common_name_vi = EXCLUDED.common_name_vi,
  aliases_vi = EXCLUDED.aliases_vi,
  safety_label = EXCLUDED.safety_label,
  edible_whitelist = EXCLUDED.edible_whitelist,
  is_protected = EXCLUDED.is_protected,
  protected_note_vi = EXCLUDED.protected_note_vi,
  description_vi = EXCLUDED.description_vi,
  identification_traits = EXCLUDED.identification_traits,
  lookalike_warnings = EXCLUDED.lookalike_warnings,
  region_codes = EXCLUDED.region_codes,
  media = EXCLUDED.media,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;
INSERT INTO catalog_entries (
  id, entry_type, scientific_name, common_name_vi, aliases_vi,
  safety_label, edible_whitelist, is_protected, protected_note_vi,
  description_vi, identification_traits, lookalike_warnings,
  region_codes, media, status, review_level, reviewed_by, reviewed_at,
  sources, license_tag, is_quarantined, created_at, updated_at
) VALUES (
  'piper_betle', 'plant', 'Piper betle', 'Trầu không', ARRAY['Trầu', 'Trầu cay']::text[],
  'craft_only', false, false, NULL,
  'Dây leo thân gỗ bám cao họ Hồ tiêu, lá hình tim bóng dày có mùi cay hắc mạnh giàu tinh dầu. Trong ứng dụng thực địa (xếp `craft_only`): lá tươi vò xua côn trùng, lá khô hong khói nhẹ ngoài trời và dây già hỗ trợ buộc tạm; không nhai/ăn lá hoang.', '{"leafShapeVi":"Lá đơn mọc so le, hình tim lớn dày bóng (dài 10–18 cm), đầu nhọn, 5–7 gân gốc rõ.","stemBarkVi":"Thân leo có đốt phồng ra rễ bám chặt vào cây trụ, màu xanh lục đậm.","odorVi":"Vò lá có mùi cay nồng hắc đặc trưng (nồng hơn hẳn lá lốt).","habitatVi":"Nơi ẩm bán râm, leo trên cây thân gỗ vùng vườn và rừng thứ sinh."}'::jsonb, '[{"nameVi":"Lá lốt","scientificName":"Piper sarmentosum","keyDifferencesVi":"Lá lốt là cây thân thảo bò sát mặt đất, lá mỏng mềm hơn và mùi thơm dịu ấm (không hắc cay như dây leo trầu không).","toxicitySummaryVi":"Không độc cấp tính nhưng vị cay rát mạnh; chỉ dùng chế tạo/xua côn trùng ngoài trời.","relatedEntryId":"piper_sarmentosum"}]'::jsonb,
  ARRAY['tay_bac', 'dong_bac', 'bac_trung_bo_truong_son', 'tay_nguyen', 'dong_nam_bo', 'ngap_man_tram_nam_bo']::text[], '[]'::jsonb, 'approved', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-19T12:00:00Z',
  '[{"title":"Cây cỏ Việt Nam (Quyển I)","author":"Phạm Hoàng Hộ","url":"https://www.worldcat.org/title/cay-co-viet-nam/oclc/46670289","licenseTag":"academic-only","accessedAt":"2026-12-19"},{"title":"GBIF Backbone Taxonomy — Piper betle","author":"GBIF Secretariat","url":"https://www.gbif.org/species/4187904","licenseTag":"CC-BY","accessedAt":"2026-12-19"},{"title":"Useful Tropical Plants — Piper betle","author":"Ken Fern","url":"https://tropical.theferns.info/viewtropical.php?id=Piper+betle","licenseTag":"CC-BY-NC","accessedAt":"2026-12-19"}]'::jsonb, 'self-authored', false, '2026-12-19T12:00:00Z', '2026-12-19T12:00:00Z'
)
ON CONFLICT (id) DO UPDATE SET
  entry_type = EXCLUDED.entry_type,
  scientific_name = EXCLUDED.scientific_name,
  common_name_vi = EXCLUDED.common_name_vi,
  aliases_vi = EXCLUDED.aliases_vi,
  safety_label = EXCLUDED.safety_label,
  edible_whitelist = EXCLUDED.edible_whitelist,
  is_protected = EXCLUDED.is_protected,
  protected_note_vi = EXCLUDED.protected_note_vi,
  description_vi = EXCLUDED.description_vi,
  identification_traits = EXCLUDED.identification_traits,
  lookalike_warnings = EXCLUDED.lookalike_warnings,
  region_codes = EXCLUDED.region_codes,
  media = EXCLUDED.media,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;
INSERT INTO catalog_entries (
  id, entry_type, scientific_name, common_name_vi, aliases_vi,
  safety_label, edible_whitelist, is_protected, protected_note_vi,
  description_vi, identification_traits, lookalike_warnings,
  region_codes, media, status, review_level, reviewed_by, reviewed_at,
  sources, license_tag, is_quarantined, created_at, updated_at
) VALUES (
  'psidium_guajava', 'plant', 'Psidium guajava', 'Ổi', ARRAY['Cây ổi', 'Phan thạch lựu']::text[],
  'craft_only', false, false, NULL,
  'Cây gỗ nhỏ phổ biến khắp Việt Nam, thân trơn bóng bong mảng vỏ mỏng màu nâu xanh đặc trưng. Trong chế tạo thực địa (giữ tỷ trọng utility `craft_only`): cành gỗ khô rất chắc và giữ than bền khi nhóm lửa, lá khô hong khói nhẹ ngoài trời.', '{"leafShapeVi":"Lá đơn mọc đối hình bầu dục thuôn, gân phụ song song hằn rõ ở mặt dưới, mép nguyên.","stemBarkVi":"Thân cứng vỏ rất nhẵn bóng, loang màu nâu đồng – xanh xám bong thành từng mảng mỏng.","odorVi":"Vò lá có mùi thơm chát đặc trưng của ổi.","habitatVi":"Đất đồi, bãi bồi, ven nương rẫy và vườn cây khắp cả nước."}'::jsonb, '[{"nameVi":"Bạch đàn / Cây trơn vỏ khác","scientificName":"Eucalyptus camaldulensis","keyDifferencesVi":"Ổi là cây gỗ nhỏ lá bầu dục mọc đối có gân song song sâu; bạch đàn cây cao lớn lá hình lưỡi liềm có mùi khuynh diệp.","toxicitySummaryVi":"Không độc nhưng lá chát không dùng bừa; chỉ thu gom cành khô rụng tự nhiên."}]'::jsonb,
  ARRAY['tay_bac', 'dong_bac', 'bac_trung_bo_truong_son', 'tay_nguyen', 'dong_nam_bo', 'ngap_man_tram_nam_bo']::text[], '[]'::jsonb, 'approved', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-19T12:00:00Z',
  '[{"title":"Cây cỏ Việt Nam (Quyển II)","author":"Phạm Hoàng Hộ","url":"https://www.worldcat.org/title/cay-co-viet-nam/oclc/46670289","licenseTag":"academic-only","accessedAt":"2026-12-19"},{"title":"GBIF Backbone Taxonomy — Psidium guajava","author":"GBIF Secretariat","url":"https://www.gbif.org/species/5420380","licenseTag":"CC-BY","accessedAt":"2026-12-19"},{"title":"Useful Tropical Plants — Psidium guajava","author":"Ken Fern","url":"https://tropical.theferns.info/viewtropical.php?id=Psidium+guajava","licenseTag":"CC-BY-NC","accessedAt":"2026-12-19"}]'::jsonb, 'self-authored', false, '2026-12-19T12:00:00Z', '2026-12-19T12:00:00Z'
)
ON CONFLICT (id) DO UPDATE SET
  entry_type = EXCLUDED.entry_type,
  scientific_name = EXCLUDED.scientific_name,
  common_name_vi = EXCLUDED.common_name_vi,
  aliases_vi = EXCLUDED.aliases_vi,
  safety_label = EXCLUDED.safety_label,
  edible_whitelist = EXCLUDED.edible_whitelist,
  is_protected = EXCLUDED.is_protected,
  protected_note_vi = EXCLUDED.protected_note_vi,
  description_vi = EXCLUDED.description_vi,
  identification_traits = EXCLUDED.identification_traits,
  lookalike_warnings = EXCLUDED.lookalike_warnings,
  region_codes = EXCLUDED.region_codes,
  media = EXCLUDED.media,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;
INSERT INTO catalog_entries (
  id, entry_type, scientific_name, common_name_vi, aliases_vi,
  safety_label, edible_whitelist, is_protected, protected_note_vi,
  description_vi, identification_traits, lookalike_warnings,
  region_codes, media, status, review_level, reviewed_by, reviewed_at,
  sources, license_tag, is_quarantined, created_at, updated_at
) VALUES (
  'hibiscus_rosa_sinensis', 'plant', 'Hibiscus rosa-sinensis', 'Dâm bụt', ARRAY['Bông bụp', 'Râm bụt']::text[],
  'craft_only', false, false, NULL,
  'Cây bụi họ Cẩm quỳ rất phổ biến khắp Việt Nam với hoa 5 cánh lớn màu đỏ/hồng/vàng và cột nhị dài thò ra ngoài. Vỏ thân cành khô (nhất là cành tỉa bỏ) chứa lớp libe sợi bền dai dùng tước xoắn dây buộc trại và làm bùi nhùi khô.', '{"leafShapeVi":"Lá đơn mọc so le, hình trứng đầu nhọn, mặt trên xanh bóng đậm, mép răng cưa nửa trên phiến lá.","stemBarkVi":"Thân bụi gỗ mềm, vỏ dẻo khó bẻ gãy đứt vì nhiều xơ sợi dai; hoa lớn 5 cánh có vòi nhị dài đặc trưng.","habitatVi":"Hàng rào, vườn nhà, chân đồi sáng nắng khắp ba miền."}'::jsonb, '[{"nameVi":"Dâm bụt kép / Bụp giấm / Cây họ Bông khác","scientificName":"Malvaceae spp.","keyDifferencesVi":"Các loài cùng họ đều giàu sợi libe nhưng hoa và đài hoa khác nhau; chỉ dùng chế tạo dây sợi ngoài trời.","toxicitySummaryVi":"Không độc cấp tính nhưng không dùng làm nguồn thực phẩm sinh tồn."}]'::jsonb,
  ARRAY['tay_bac', 'dong_bac', 'bac_trung_bo_truong_son', 'tay_nguyen', 'dong_nam_bo', 'ngap_man_tram_nam_bo']::text[], '[]'::jsonb, 'approved', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-19T12:00:00Z',
  '[{"title":"Cây cỏ Việt Nam (Quyển I)","author":"Phạm Hoàng Hộ","url":"https://www.worldcat.org/title/cay-co-viet-nam/oclc/46670289","licenseTag":"academic-only","accessedAt":"2026-12-19"},{"title":"GBIF Backbone Taxonomy — Hibiscus rosa-sinensis","author":"GBIF Secretariat","url":"https://www.gbif.org/species/3152559","licenseTag":"CC-BY","accessedAt":"2026-12-19"},{"title":"Useful Tropical Plants — Hibiscus rosa-sinensis","author":"Ken Fern","url":"https://tropical.theferns.info/viewtropical.php?id=Hibiscus+rosa-sinensis","licenseTag":"CC-BY-NC","accessedAt":"2026-12-19"}]'::jsonb, 'self-authored', false, '2026-12-19T12:00:00Z', '2026-12-19T12:00:00Z'
)
ON CONFLICT (id) DO UPDATE SET
  entry_type = EXCLUDED.entry_type,
  scientific_name = EXCLUDED.scientific_name,
  common_name_vi = EXCLUDED.common_name_vi,
  aliases_vi = EXCLUDED.aliases_vi,
  safety_label = EXCLUDED.safety_label,
  edible_whitelist = EXCLUDED.edible_whitelist,
  is_protected = EXCLUDED.is_protected,
  protected_note_vi = EXCLUDED.protected_note_vi,
  description_vi = EXCLUDED.description_vi,
  identification_traits = EXCLUDED.identification_traits,
  lookalike_warnings = EXCLUDED.lookalike_warnings,
  region_codes = EXCLUDED.region_codes,
  media = EXCLUDED.media,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;
INSERT INTO catalog_entries (
  id, entry_type, scientific_name, common_name_vi, aliases_vi,
  safety_label, edible_whitelist, is_protected, protected_note_vi,
  description_vi, identification_traits, lookalike_warnings,
  region_codes, media, status, review_level, reviewed_by, reviewed_at,
  sources, license_tag, is_quarantined, created_at, updated_at
) VALUES (
  'ocimum_gratissimum', 'plant', 'Ocimum gratissimum', 'Hương nhu', ARRAY['Hương nhu trắng', 'É lớn lá']::text[],
  'safe_whitelist', true, false, NULL,
  'Cây bụi nhỏ họ Hoa môi có thân vuông hoá gỗ ở gốc, lá mọc đối có lông mịn và răng cưa thưa, cụm hoa bông dài đầu cành. Toàn thân giàu tinh dầu mùi hương nhu/đinh hương ấm mạnh rất dễ nhận biết; dùng lượng nhỏ làm gia vị thơm chín và xua muỗi ngoài trời.', '{"leafShapeVi":"Lá đơn mọc đối hình trứng thuôn đầu nhọn, mép răng cưa to, hai mặt có lông mịn.","stemBarkVi":"Thân tiết diện vuông, gốc hơi hoá gỗ nâu nhạt; cụm hoa nhỏ xếp vòng thành chùm thẳng đứng ở ngọn.","odorVi":"Vò lá dậy mùi thơm cay ấm đặc trưng của hương nhu/đinh hương (eugenol).","habitatVi":"Đất trống đủ nắng, đồi thấp, ven đường và vườn thuốc khắp Việt Nam.","tasteAndAromaVi":"Vị cay ấm nồng mạnh mùi đinh hương (eugenol), hậu hơi tê đầu lưỡi và thơm sâu kiểu thảo mộc ấm.","culinaryPrepNoteVi":"Rửa sạch ngọn và lá bánh tẻ, chỉ dùng lượng nhỏ (2–4 lá cho 1 ca nước/nồi canh) do tinh dầu rất mạnh; vò nhẹ thả vào nước sôi đậy nắp hãm 3 phút giúp làm ấm người sau mưa lạnh.","textureVi":"Lá hơi mềm nhám có lông mịn hai mặt, thân gốc cứng dần và có tiết diện vuông rõ."}'::jsonb, '[{"nameVi":"Húng quế / Cây dại họ Hoa môi","scientificName":"Lamiaceae spp.","keyDifferencesVi":"Cần xác nhận đồng thời thân vuông, lá đối có lông mịn VÀ mùi thơm ấm đặc trưng hương nhu; loại bỏ nếu mùi hắc lạ.","toxicitySummaryVi":"Chỉ dùng lượng nhỏ làm gia vị thơm sau khi hoàn tất checklist 3 bước và độ tin cậy >= 0.85."}]'::jsonb,
  ARRAY['tay_bac', 'dong_bac', 'bac_trung_bo_truong_son', 'tay_nguyen', 'dong_nam_bo', 'ngap_man_tram_nam_bo']::text[], '[]'::jsonb, 'approved', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-19T12:00:00Z',
  '[{"title":"Cây cỏ Việt Nam (Quyển II)","author":"Phạm Hoàng Hộ","url":"https://www.worldcat.org/title/cay-co-viet-nam/oclc/46670289","licenseTag":"academic-only","accessedAt":"2026-12-19"},{"title":"GBIF Backbone Taxonomy — Ocimum gratissimum","author":"GBIF Secretariat","url":"https://www.gbif.org/species/2927094","licenseTag":"CC-BY","accessedAt":"2026-12-19"},{"title":"Useful Tropical Plants — Ocimum gratissimum","author":"Ken Fern","url":"https://tropical.theferns.info/viewtropical.php?id=Ocimum+gratissimum","licenseTag":"CC-BY-NC","accessedAt":"2026-12-19"}]'::jsonb, 'self-authored', false, '2026-12-19T12:00:00Z', '2026-12-19T12:00:00Z'
)
ON CONFLICT (id) DO UPDATE SET
  entry_type = EXCLUDED.entry_type,
  scientific_name = EXCLUDED.scientific_name,
  common_name_vi = EXCLUDED.common_name_vi,
  aliases_vi = EXCLUDED.aliases_vi,
  safety_label = EXCLUDED.safety_label,
  edible_whitelist = EXCLUDED.edible_whitelist,
  is_protected = EXCLUDED.is_protected,
  protected_note_vi = EXCLUDED.protected_note_vi,
  description_vi = EXCLUDED.description_vi,
  identification_traits = EXCLUDED.identification_traits,
  lookalike_warnings = EXCLUDED.lookalike_warnings,
  region_codes = EXCLUDED.region_codes,
  media = EXCLUDED.media,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;
INSERT INTO catalog_entries (
  id, entry_type, scientific_name, common_name_vi, aliases_vi,
  safety_label, edible_whitelist, is_protected, protected_note_vi,
  description_vi, identification_traits, lookalike_warnings,
  region_codes, media, status, review_level, reviewed_by, reviewed_at,
  sources, license_tag, is_quarantined, created_at, updated_at
) VALUES (
  'artemisia_vulgaris', 'plant', 'Artemisia vulgaris', 'Ngải cứu', ARRAY['Thuốc cứu', 'Ngải diệp']::text[],
  'caution_lookalike', false, false, NULL,
  'Cây thảo sống lâu năm họ Cúc có lá xẻ sâu lông chim, mặt trên xanh sẫm, mặt dưới phủ lông tơ màu trắng bạc rất đặc trưng. Do dễ nhầm với một số loài cỏ dại cùng chi và chứa thujone (tránh dùng lượng lớn nội khoa), ứng dụng xếp `caution_lookalike` dùng lá khô hong khói xua muỗi ngoài trời thoáng khí.', '{"leafShapeVi":"Lá xẻ thùy sâu lông chim không đều, mặt trên xanh đậm nhẵn, mặt dưới TRẮNG BẠC nhiều lông tơ mịn.","stemBarkVi":"Thân tròn có rãnh dọc, hơi tím đỏ ở gốc.","odorVi":"Vò lá có mùi thơm hăng nồng đặc trưng của ngải cứu.","habitatVi":"Đất ẩm thoáng sáng, đồi núi phía Bắc, Tây Nguyên và ven nương rẫy."}'::jsonb, '[{"nameVi":"Cỏ dại xẻ lá họ Cúc / Cúc liên chi","scientificName":"Asteraceae spp.","keyDifferencesVi":"Một số loài cỏ độc họ Cúc hoặc cỏ phấn hương (Parthenium) có lá xẻ gần giống nhưng mặt dưới KHÔNG trắng bạc mịn và mùi khác hẳn.","toxicitySummaryVi":"Không tự dùng đường uống lượng lớn do tinh dầu thujone; chỉ dùng ngoài trời hong khói xua muỗi."}]'::jsonb,
  ARRAY['tay_bac', 'dong_bac', 'bac_trung_bo_truong_son', 'tay_nguyen']::text[], '[]'::jsonb, 'approved', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-19T12:00:00Z',
  '[{"title":"Cây cỏ Việt Nam (Quyển III)","author":"Phạm Hoàng Hộ","url":"https://www.worldcat.org/title/cay-co-viet-nam/oclc/46670289","licenseTag":"academic-only","accessedAt":"2026-12-19"},{"title":"GBIF Backbone Taxonomy — Artemisia vulgaris","author":"GBIF Secretariat","url":"https://www.gbif.org/species/3120946","licenseTag":"CC-BY","accessedAt":"2026-12-19"},{"title":"Useful Tropical Plants — Artemisia vulgaris","author":"Ken Fern","url":"https://tropical.theferns.info/viewtropical.php?id=Artemisia+vulgaris","licenseTag":"CC-BY-NC","accessedAt":"2026-12-19"}]'::jsonb, 'self-authored', false, '2026-12-19T12:00:00Z', '2026-12-19T12:00:00Z'
)
ON CONFLICT (id) DO UPDATE SET
  entry_type = EXCLUDED.entry_type,
  scientific_name = EXCLUDED.scientific_name,
  common_name_vi = EXCLUDED.common_name_vi,
  aliases_vi = EXCLUDED.aliases_vi,
  safety_label = EXCLUDED.safety_label,
  edible_whitelist = EXCLUDED.edible_whitelist,
  is_protected = EXCLUDED.is_protected,
  protected_note_vi = EXCLUDED.protected_note_vi,
  description_vi = EXCLUDED.description_vi,
  identification_traits = EXCLUDED.identification_traits,
  lookalike_warnings = EXCLUDED.lookalike_warnings,
  region_codes = EXCLUDED.region_codes,
  media = EXCLUDED.media,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;
INSERT INTO catalog_entries (
  id, entry_type, scientific_name, common_name_vi, aliases_vi,
  safety_label, edible_whitelist, is_protected, protected_note_vi,
  description_vi, identification_traits, lookalike_warnings,
  region_codes, media, status, review_level, reviewed_by, reviewed_at,
  sources, license_tag, is_quarantined, created_at, updated_at
) VALUES (
  'boehmeria_nivea', 'plant', 'Boehmeria nivea', 'Cây gai', ARRAY['Cây lá gai', 'Gai làm bánh', 'Trữ ma']::text[],
  'craft_only', false, false, NULL,
  'Cây bụi họ Gai nổi tiếng thế giới về nguồn sợi vỏ thân (ramie) bền chắc bậc nhất tự nhiên. Mặt trên lá xanh đậm nhám, mặt dưới phủ lông trắng bạc như tuyết; không có lông châm ngứa. Lý tưởng làm dây bện chịu lực và xơ khô mồi lửa.', '{"leafShapeVi":"Lá đơn mọc so le hình tim rộng/trứng nhọn, mép răng cưa đều, mặt trên xanh sẫm, mặt dưới TRẮNG TUYẾT rõ rệt.","stemBarkVi":"Thân đứng ít phân nhánh phủ lông mềm (không gai nhọn gây ngứa); vỏ thân cực dai dạng sợi dài.","habitatVi":"Bìa rừng ẩm, nương đồi và vùng trung du miền núi phía Bắc – Bắc Trung Bộ."}'::jsonb, '[{"nameVi":"Nàng hai / Cây tầm ma có lông ngứa","scientificName":"Dendrocnide spp.","keyDifferencesVi":"Các loài gây ngứa có lông châm cứng trong suốt trên thân/lá và mặt dưới KHÔNG trắng tuyết dày như cây gai.","toxicitySummaryVi":"Không độc nhưng tránh chạm mọi cây họ Gai lạ khi chưa xác nhận không có lông châm ngứa."}]'::jsonb,
  ARRAY['tay_bac', 'dong_bac', 'bac_trung_bo_truong_son', 'tay_nguyen']::text[], '[]'::jsonb, 'approved', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-19T12:00:00Z',
  '[{"title":"Cây cỏ Việt Nam (Quyển II)","author":"Phạm Hoàng Hộ","url":"https://www.worldcat.org/title/cay-co-viet-nam/oclc/46670289","licenseTag":"academic-only","accessedAt":"2026-12-19"},{"title":"GBIF Backbone Taxonomy — Boehmeria nivea","author":"GBIF Secretariat","url":"https://www.gbif.org/species/2984359","licenseTag":"CC-BY","accessedAt":"2026-12-19"},{"title":"Useful Tropical Plants — Boehmeria nivea","author":"Ken Fern","url":"https://tropical.theferns.info/viewtropical.php?id=Boehmeria+nivea","licenseTag":"CC-BY-NC","accessedAt":"2026-12-19"}]'::jsonb, 'self-authored', false, '2026-12-19T12:00:00Z', '2026-12-19T12:00:00Z'
)
ON CONFLICT (id) DO UPDATE SET
  entry_type = EXCLUDED.entry_type,
  scientific_name = EXCLUDED.scientific_name,
  common_name_vi = EXCLUDED.common_name_vi,
  aliases_vi = EXCLUDED.aliases_vi,
  safety_label = EXCLUDED.safety_label,
  edible_whitelist = EXCLUDED.edible_whitelist,
  is_protected = EXCLUDED.is_protected,
  protected_note_vi = EXCLUDED.protected_note_vi,
  description_vi = EXCLUDED.description_vi,
  identification_traits = EXCLUDED.identification_traits,
  lookalike_warnings = EXCLUDED.lookalike_warnings,
  region_codes = EXCLUDED.region_codes,
  media = EXCLUDED.media,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;
INSERT INTO catalog_entries (
  id, entry_type, scientific_name, common_name_vi, aliases_vi,
  safety_label, edible_whitelist, is_protected, protected_note_vi,
  description_vi, identification_traits, lookalike_warnings,
  region_codes, media, status, review_level, reviewed_by, reviewed_at,
  sources, license_tag, is_quarantined, created_at, updated_at
) VALUES (
  'dipterocarpus_alatus', 'plant', 'Dipterocarpus alatus', 'Dầu rái', ARRAY['Cây dầu', 'Dầu con rái', 'Dầu nước']::text[],
  'craft_only', false, false, NULL,
  'Cây gỗ đại thụ họ Dầu phân bố tại rừng miền Nam, Tây Nguyên và thường trồng lấy bóng mát. Quả đặc trưng có 2 cánh dài nổi gân giống quả cầu lông. Nhựa dầu rỉ tự nhiên từ cành/thân đổ hỗ trợ bắt lửa và chống thấm dụng cụ gỗ; tuyệt đối không đẽo khứa cây sống.', '{"leafShapeVi":"Lá đơn hình trứng thuôn lớn dài 15–25 cm, gân phụ song song hằn sâu mặt dưới, mép hơi lượn sóng.","stemBarkVi":"Thân trụ cực thẳng cao, vỏ nâu xám nhẵn nứt dọc; quả hạch tròn mang 2 cánh dài 10–14 cm.","sapResinVi":"Nhựa dầu màu nâu sẫm thơm hắc, bắt cháy tốt khi khô đặc.","habitatVi":"Ven sông, rừng ẩm nhiệt đới và công viên/đường phố Đông Nam Bộ – Tây Nguyên."}'::jsonb, '[{"nameVi":"Sao đen / Các loài họ Dầu quý hiếm","scientificName":"Hopea odorata","keyDifferencesVi":"Sao đen lá nhỏ thuôn nhọn hơn và quả có 2 cánh ngắn mảnh hơn dầu rái; không xâm hại hay khoan lấy nhựa cây rừng sống.","toxicitySummaryVi":"Không độc cấp tính nhưng nhựa cháy nhiều khói đen; kiểm tra quy định bảo vệ tại khu rừng."}]'::jsonb,
  ARRAY['bac_trung_bo_truong_son', 'tay_nguyen', 'dong_nam_bo', 'ngap_man_tram_nam_bo']::text[], '[]'::jsonb, 'approved', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-19T12:00:00Z',
  '[{"title":"Cây cỏ Việt Nam (Quyển I)","author":"Phạm Hoàng Hộ","url":"https://www.worldcat.org/title/cay-co-viet-nam/oclc/46670289","licenseTag":"academic-only","accessedAt":"2026-12-19"},{"title":"GBIF Backbone Taxonomy — Dipterocarpus alatus","author":"GBIF Secretariat","url":"https://www.gbif.org/species/4096596","licenseTag":"CC-BY","accessedAt":"2026-12-19"},{"title":"Useful Tropical Plants — Dipterocarpus alatus","author":"Ken Fern","url":"https://tropical.theferns.info/viewtropical.php?id=Dipterocarpus+alatus","licenseTag":"CC-BY-NC","accessedAt":"2026-12-19"}]'::jsonb, 'self-authored', false, '2026-12-19T12:00:00Z', '2026-12-19T12:00:00Z'
)
ON CONFLICT (id) DO UPDATE SET
  entry_type = EXCLUDED.entry_type,
  scientific_name = EXCLUDED.scientific_name,
  common_name_vi = EXCLUDED.common_name_vi,
  aliases_vi = EXCLUDED.aliases_vi,
  safety_label = EXCLUDED.safety_label,
  edible_whitelist = EXCLUDED.edible_whitelist,
  is_protected = EXCLUDED.is_protected,
  protected_note_vi = EXCLUDED.protected_note_vi,
  description_vi = EXCLUDED.description_vi,
  identification_traits = EXCLUDED.identification_traits,
  lookalike_warnings = EXCLUDED.lookalike_warnings,
  region_codes = EXCLUDED.region_codes,
  media = EXCLUDED.media,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;
INSERT INTO catalog_entries (
  id, entry_type, scientific_name, common_name_vi, aliases_vi,
  safety_label, edible_whitelist, is_protected, protected_note_vi,
  description_vi, identification_traits, lookalike_warnings,
  region_codes, media, status, review_level, reviewed_by, reviewed_at,
  sources, license_tag, is_quarantined, created_at, updated_at
) VALUES (
  'strychnos_nux_vomica', 'plant', 'Strychnos nux-vomica', 'Mã tiền', ARRAY['Củ chi', 'Cây mã tiền']::text[],
  'toxic', false, false, NULL,
  'CẢNH BÁO CỰC ĐỘC: Cây gỗ trung bình rừng khô vùng Tây Nguyên và Đông Nam Bộ, quả tròn vỏ cứng màu cam sáng khi chín trông rất bắt mắt như cam nhỏ nhưng hạt chứa strychnine và brucine cực độc gây co giật cứng hàm, suy hô hấp và tử vong nhanh chóng. Tuyệt đối KHÔNG ăn quả hay chạm hạt nứt; gọi 112 ngay nếu nghi ngộ độc.', '{"leafShapeVi":"Lá đơn mọc đối hình bầu dục tròn, nhẵn bóng, có 3–5 gân gốc hình cung rõ nét.","stemBarkVi":"Thân gỗ xám nhạt mang gai nhỏ ở cành non; quả cầu cứng đường kính 3–5 cm màu xanh chuyển cam sáng.","habitatVi":"Rừng khộp, rừng thưa khô hạn và đồi đất cát vùng Tây Nguyên, Nam Trung Bộ, Đông Nam Bộ."}'::jsonb, '[{"nameVi":"Cam / Chanh / Bưởi rừng","scientificName":"Citrus spp.","keyDifferencesVi":"Lá mã tiền có 3–5 gân chính hình cung (không có mùi tinh dầu chanh và không có đốt cánh cuống như cây họ Cam); quả chứa 2–5 hạt dẹt hình đồng xu phủ lông tơ bóng.","toxicitySummaryVi":"Độc tố strychnine gây co giật uốn ván và tử vong cực nhanh. Gọi 112 ngay."}]'::jsonb,
  ARRAY['tay_nguyen', 'dong_nam_bo']::text[], '[]'::jsonb, 'approved', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-19T12:00:00Z',
  '[{"title":"Cây cỏ Việt Nam (Quyển II)","author":"Phạm Hoàng Hộ","url":"https://www.worldcat.org/title/cay-co-viet-nam/oclc/46670289","licenseTag":"academic-only","accessedAt":"2026-12-19"},{"title":"GBIF Backbone Taxonomy — Strychnos nux-vomica","author":"GBIF Secretariat","url":"https://www.gbif.org/species/5414399","licenseTag":"CC-BY","accessedAt":"2026-12-19"},{"title":"Useful Tropical Plants — Strychnos nux-vomica","author":"Ken Fern","url":"https://tropical.theferns.info/viewtropical.php?id=Strychnos+nux-vomica","licenseTag":"CC-BY-NC","accessedAt":"2026-12-19"}]'::jsonb, 'self-authored', false, '2026-12-19T12:00:00Z', '2026-12-19T12:00:00Z'
)
ON CONFLICT (id) DO UPDATE SET
  entry_type = EXCLUDED.entry_type,
  scientific_name = EXCLUDED.scientific_name,
  common_name_vi = EXCLUDED.common_name_vi,
  aliases_vi = EXCLUDED.aliases_vi,
  safety_label = EXCLUDED.safety_label,
  edible_whitelist = EXCLUDED.edible_whitelist,
  is_protected = EXCLUDED.is_protected,
  protected_note_vi = EXCLUDED.protected_note_vi,
  description_vi = EXCLUDED.description_vi,
  identification_traits = EXCLUDED.identification_traits,
  lookalike_warnings = EXCLUDED.lookalike_warnings,
  region_codes = EXCLUDED.region_codes,
  media = EXCLUDED.media,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;
INSERT INTO catalog_entries (
  id, entry_type, scientific_name, common_name_vi, aliases_vi,
  safety_label, edible_whitelist, is_protected, protected_note_vi,
  description_vi, identification_traits, lookalike_warnings,
  region_codes, media, status, review_level, reviewed_by, reviewed_at,
  sources, license_tag, is_quarantined, created_at, updated_at
) VALUES (
  'ganoderma_lucidum', 'fungi', 'Ganoderma lucidum', 'Nấm linh chi hoang', ARRAY['Linh chi', 'Nấm gỗ bóng']::text[],
  'prohibited_fungi', false, false, NULL,
  'CHẶN TUYỆT ĐỐI NẤM HOANG DÃ (Rule 3): Dù nấm linh chi nuôi trồng hợp chuẩn có giá trị dược liệu, nhiều loài nấm gỗ hoang dã trông bóng đỏ/nâu giống linh chi có thể chứa độc tố hoặc bị nấm mốc/nhiễm bẩn trong tự nhiên. Ứng dụng chặn TOÀN BỘ việc thu hái/sử dụng nấm hoang dã.', '{"textureVi":"Tai nấm cứng hoá gỗ hình quạt hoặc thận, mặt trên bóng loáng như sơn mài màu đỏ nâu đến cam vàng, viền sáng màu.","habitatVi":"Gốc cây gỗ mục ẩm hoặc thân cây lá rộng trong rừng già và rừng thứ sinh."}'::jsonb, '[{"nameVi":"Nấm lỗ gỗ độc / Podostroma / Các loài Ganoderma hoang khác","scientificName":"Ganoderma spp.","keyDifferencesVi":"Không thể phân biệt chắc chắn nấm gỗ ăn/pha được và nấm gỗ độc hoặc nhiễm độc tố chỉ qua 1 ảnh chụp ngoài rừng.","toxicitySummaryVi":"Quy tắc bất biến Rule 3 cấm sử dụng mọi nấm hoang dã; gọi 112 nếu có triệu chứng ngộ độc."}]'::jsonb,
  ARRAY['tay_bac', 'dong_bac', 'bac_trung_bo_truong_son', 'tay_nguyen']::text[], '[]'::jsonb, 'approved', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-19T12:00:00Z',
  '[{"title":"GBIF Backbone Taxonomy — Ganoderma lucidum","author":"GBIF Secretariat","url":"https://www.gbif.org/species/2549730","licenseTag":"CC-BY","accessedAt":"2026-12-19"},{"title":"iNaturalist Taxa — Ganoderma lucidum","author":"iNaturalist Community","url":"https://www.inaturalist.org/taxa/125932","licenseTag":"CC-BY-NC","accessedAt":"2026-12-19"}]'::jsonb, 'self-authored', false, '2026-12-19T12:00:00Z', '2026-12-19T12:00:00Z'
)
ON CONFLICT (id) DO UPDATE SET
  entry_type = EXCLUDED.entry_type,
  scientific_name = EXCLUDED.scientific_name,
  common_name_vi = EXCLUDED.common_name_vi,
  aliases_vi = EXCLUDED.aliases_vi,
  safety_label = EXCLUDED.safety_label,
  edible_whitelist = EXCLUDED.edible_whitelist,
  is_protected = EXCLUDED.is_protected,
  protected_note_vi = EXCLUDED.protected_note_vi,
  description_vi = EXCLUDED.description_vi,
  identification_traits = EXCLUDED.identification_traits,
  lookalike_warnings = EXCLUDED.lookalike_warnings,
  region_codes = EXCLUDED.region_codes,
  media = EXCLUDED.media,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;
INSERT INTO catalog_entries (
  id, entry_type, scientific_name, common_name_vi, aliases_vi,
  safety_label, edible_whitelist, is_protected, protected_note_vi,
  description_vi, identification_traits, lookalike_warnings,
  region_codes, media, status, review_level, reviewed_by, reviewed_at,
  sources, license_tag, is_quarantined, created_at, updated_at
) VALUES (
  'eucalyptus_camaldulensis', 'plant', 'Eucalyptus camaldulensis', 'Bạch đàn', ARRAY['Bạch đàn đỏ', 'Khuynh diệp']::text[],
  'craft_only', false, false, NULL,
  'Cây gỗ cao thẳng trồng rộng rãi khắp đồi núi thấp, ven đường và đồng bằng Việt Nam. Vỏ cây bong từng dải khô rất tốt làm bùi nhùi mồi lửa; cành khô cháy mạnh; lá giàu tinh dầu khuynh diệp xua côn trùng ngoài trời. Không dùng ăn uống hay tự chưng cất uống.', '{"leafShapeVi":"Lá đơn hình mác dài hơi cong hình lưỡi liềm (dài 12–22 cm), buông rủ xuống, màu xanh xám mốc.","stemBarkVi":"Thân thẳng cao, vỏ nhẵn loang mảng trắng kem – xám nâu – nâu đỏ, dễ bong thành từng dải dài.","odorVi":"Vò lá dậy mùi tinh dầu khuynh diệp cay hắc rất mạnh.","habitatVi":"Đất đồi khô, ven đường, vùng bán khô hạn và rừng trồng trên khắp cả nước."}'::jsonb, '[{"nameVi":"Tràm gió","scientificName":"Melaleuca cajuputi","keyDifferencesVi":"Tràm gió có vỏ dày xốp nhiều lớp giấy mềm và lá thẳng nhỏ; bạch đàn thân cao trơn bóng loang mảng và lá cong dài lưỡi liềm.","toxicitySummaryVi":"Tinh dầu đậm đặc độc nếu uống; chỉ dùng ngoài trời làm củi, bùi nhùi và xua côn trùng.","relatedEntryId":"melaleuca_cajuputi"}]'::jsonb,
  ARRAY['tay_bac', 'dong_bac', 'bac_trung_bo_truong_son', 'tay_nguyen', 'dong_nam_bo', 'ngap_man_tram_nam_bo']::text[], '[]'::jsonb, 'approved', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-19T12:00:00Z',
  '[{"title":"Cây cỏ Việt Nam (Quyển II)","author":"Phạm Hoàng Hộ","url":"https://www.worldcat.org/title/cay-co-viet-nam/oclc/46670289","licenseTag":"academic-only","accessedAt":"2026-12-19"},{"title":"GBIF Backbone Taxonomy — Eucalyptus camaldulensis","author":"GBIF Secretariat","url":"https://www.gbif.org/species/11869920","licenseTag":"CC-BY","accessedAt":"2026-12-19"},{"title":"Useful Tropical Plants — Eucalyptus camaldulensis","author":"Ken Fern","url":"https://tropical.theferns.info/viewtropical.php?id=Eucalyptus+camaldulensis","licenseTag":"CC-BY-NC","accessedAt":"2026-12-19"}]'::jsonb, 'self-authored', false, '2026-12-19T12:00:00Z', '2026-12-19T12:00:00Z'
)
ON CONFLICT (id) DO UPDATE SET
  entry_type = EXCLUDED.entry_type,
  scientific_name = EXCLUDED.scientific_name,
  common_name_vi = EXCLUDED.common_name_vi,
  aliases_vi = EXCLUDED.aliases_vi,
  safety_label = EXCLUDED.safety_label,
  edible_whitelist = EXCLUDED.edible_whitelist,
  is_protected = EXCLUDED.is_protected,
  protected_note_vi = EXCLUDED.protected_note_vi,
  description_vi = EXCLUDED.description_vi,
  identification_traits = EXCLUDED.identification_traits,
  lookalike_warnings = EXCLUDED.lookalike_warnings,
  region_codes = EXCLUDED.region_codes,
  media = EXCLUDED.media,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;
INSERT INTO catalog_entries (
  id, entry_type, scientific_name, common_name_vi, aliases_vi,
  safety_label, edible_whitelist, is_protected, protected_note_vi,
  description_vi, identification_traits, lookalike_warnings,
  region_codes, media, status, review_level, reviewed_by, reviewed_at,
  sources, license_tag, is_quarantined, created_at, updated_at
) VALUES (
  'alpinia_galanga', 'plant', 'Alpinia galanga', 'Riềng', ARRAY['Riềng nếp', 'Riềng lớn']::text[],
  'safe_whitelist', true, false, NULL,
  'Cây thảo lớn họ Gừng cao 1,5–2 m mọc bụi dày vùng trung du và miền núi. Thân rễ cứng màu trắng ngà/hồng nhạt chia đốt, mùi thơm cay dịu khác hẳn gừng và nghệ; thuộc whitelist gia vị thơm khi đã vượt qua checklist 3 bước vật lý và độ tin cậy >= 0.85.', '{"leafShapeVi":"Lá hình mác thuôn dài 30–50 cm, xếp hai dãy rõ rệt dọc thân giả cao thẳng.","stemBarkVi":"Thân giả cao hơn gừng (1,5–2 m), cụm hoa chùm đứng trắng xanh điểm sọc hồng ở ngọn.","odorVi":"Bẻ thân rễ toả mùi thơm riềng cay ấm hơi ngọt đặc trưng.","habitatVi":"Đất thịt ẩm thoáng râm vùng đồi trung du và núi thấp khắp Việt Nam.","tasteAndAromaVi":"Vị cay thơm nồng sâu, hơi hăng ngọt ấm xen sắc gỗ thông nhẹ và tiêu cay, dịu nhưng bền hương hơn gừng.","culinaryPrepNoteVi":"Chọn nhánh củ bánh tẻ không quá già hoá gỗ, cạo sạch vỏ ngoài và rửa kỹ bằng nước an toàn; thái lát mỏng ngang thớ rồi giã dập ướp thịt/cá nướng xiên sả hoặc nấu hầm chín kỹ.","textureVi":"Thân rễ cứng chắc nhiều xơ dọc hơn gừng, mặt cắt trắng ngà đến hồng nhạt có vân vòng."}'::jsonb, '[{"nameVi":"Gừng / Riềng dại chưa định danh","scientificName":"Zingiber officinale","keyDifferencesVi":"Gừng thấp hơn, củ mềm nhiều nước ruột vàng cay nồng; riềng thân cao cứng và củ chắc nhiều xơ trắng ngà có mùi thơm riềng riêng.","toxicitySummaryVi":"Không tự dùng thân rễ hoang không rõ mùi thơm đặc trưng của riềng.","relatedEntryId":"zingiber_officinale"}]'::jsonb,
  ARRAY['tay_bac', 'dong_bac', 'bac_trung_bo_truong_son', 'tay_nguyen', 'dong_nam_bo']::text[], '[]'::jsonb, 'approved', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-19T12:00:00Z',
  '[{"title":"Cây cỏ Việt Nam (Quyển III)","author":"Phạm Hoàng Hộ","url":"https://www.worldcat.org/title/cay-co-viet-nam/oclc/46670289","licenseTag":"academic-only","accessedAt":"2026-12-19"},{"title":"GBIF Backbone Taxonomy — Alpinia galanga","author":"GBIF Secretariat","url":"https://www.gbif.org/species/5302225","licenseTag":"CC-BY","accessedAt":"2026-12-19"},{"title":"Useful Tropical Plants — Alpinia galanga","author":"Ken Fern","url":"https://tropical.theferns.info/viewtropical.php?id=Alpinia+galanga","licenseTag":"CC-BY-NC","accessedAt":"2026-12-19"}]'::jsonb, 'self-authored', false, '2026-12-19T12:00:00Z', '2026-12-19T12:00:00Z'
)
ON CONFLICT (id) DO UPDATE SET
  entry_type = EXCLUDED.entry_type,
  scientific_name = EXCLUDED.scientific_name,
  common_name_vi = EXCLUDED.common_name_vi,
  aliases_vi = EXCLUDED.aliases_vi,
  safety_label = EXCLUDED.safety_label,
  edible_whitelist = EXCLUDED.edible_whitelist,
  is_protected = EXCLUDED.is_protected,
  protected_note_vi = EXCLUDED.protected_note_vi,
  description_vi = EXCLUDED.description_vi,
  identification_traits = EXCLUDED.identification_traits,
  lookalike_warnings = EXCLUDED.lookalike_warnings,
  region_codes = EXCLUDED.region_codes,
  media = EXCLUDED.media,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;
INSERT INTO catalog_entries (
  id, entry_type, scientific_name, common_name_vi, aliases_vi,
  safety_label, edible_whitelist, is_protected, protected_note_vi,
  description_vi, identification_traits, lookalike_warnings,
  region_codes, media, status, review_level, reviewed_by, reviewed_at,
  sources, license_tag, is_quarantined, created_at, updated_at
) VALUES (
  'zanthoxylum_rhetsa', 'plant', 'Zanthoxylum rhetsa', 'Mắc khén', ARRAY['Hoàng mộc hôi', 'Sẻn hôi', 'Vàng me', 'Tiêu rừng Tây Bắc']::text[],
  'safe_whitelist', true, false, NULL,
  'Cây gỗ trung bình họ Cam có gai nón ngắn trên thân, phân bố tự nhiên vùng núi Tây Bắc, Đông Bắc và Bắc Trung Bộ. Quả nang nhỏ tách đôi lộ hạt đen bóng, vỏ quả giàu tinh dầu cay tê mùi vỏ quýt đặc trưng ("tiêu rừng" Tây Bắc). Thuộc whitelist gia vị thơm khi kiểm tra đủ 3 bước vật lý.', '{"leafShapeVi":"Lá kép lông chim lẻ dài 25–45 cm, gồm 5–13 đôi lá chét hình mác lệch gốc, mép nguyên hoặc hơi khía, có tuyến dầu trong mờ.","stemBarkVi":"Thân gỗ vỏ xám nâu có gai hình nón to ở gốc gai; chùm quả nang nhỏ hình cầu tụ ở đầu cành, tách đôi lộ 1 hạt đen bóng.","odorVi":"Vò lá hoặc bóp vỏ quả toả mùi tinh dầu vỏ quýt – cam rừng cay nồng cực kỳ đặc trưng.","habitatVi":"Rừng thứ sinh, ven nương đồi núi đá vôi và vùng núi cao Tây Bắc – Trường Sơn Bắc.","textureVi":"Vỏ quả khô sần nhám nhẹ, dễ vỡ khi nướng sơ; hạt đen bên trong cứng bóng (thường chỉ dùng vỏ quả thơm).","tasteAndAromaVi":"Hương thơm nồng quyến rũ kiểu vỏ cam quýt rừng xen tiêu xanh, vị cay ấm tê nhẹ đầu lưỡi (rất nhẹ hơn hoa tiêu Trung Quốc), hậu hơi đắng thơm kéo dài.","culinaryPrepNoteVi":"Phơi khô chùm quả chín nứt vỏ, rửa nhanh bụi (nếu còn tươi) rồi hơ nóng hoặc rang khô trên ca inox tới khi dậy hương thơm rõ; giã mịn cùng muối hạt, ngò gai và lá chanh chúc làm chẩm chéo chấm đồ nướng (dùng lượng ít tránh đắng)."}'::jsonb, '[{"nameVi":"Sẻn gai / Hoàng mộc khác cùng chi","scientificName":"Zanthoxylum spp.","keyDifferencesVi":"Các loài khác cùng chi Zanthoxylum khác nhau ở số đôi lá chét, độ gai và hương vị vỏ quả; một số loài có mùi hắc hoặc vị đắng khó ăn.","toxicitySummaryVi":"Không dùng quả bất kỳ cây có gai họ Cam nào nếu thiếu mùi vỏ quýt đặc trưng của mắc khén và chưa kiểm tra 3 bước."},{"nameVi":"Màng tang (khác họ thực vật)","scientificName":"Litsea cubeba","keyDifferencesVi":"Màng tang thuộc họ Long não không có gai thân và mang mùi chanh sả rõ; mắc khén thuộc họ Cam có gai nón trên thân và mùi vỏ quýt cay tê.","toxicitySummaryVi":"Cả hai đều thuộc whitelist gia vị thơm nhưng khác mùi vị và cần định danh riêng.","relatedEntryId":"litsea_cubeba"}]'::jsonb,
  ARRAY['tay_bac', 'dong_bac', 'bac_trung_bo_truong_son', 'tay_nguyen']::text[], '[]'::jsonb, 'approved', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-19T14:40:00Z',
  '[{"title":"Cây cỏ Việt Nam (Quyển II)","author":"Phạm Hoàng Hộ","url":"https://www.worldcat.org/title/cay-co-viet-nam/oclc/46670289","licenseTag":"academic-only","accessedAt":"2026-12-19"},{"title":"GBIF Backbone Taxonomy — Zanthoxylum rhetsa","author":"GBIF Secretariat","url":"https://www.gbif.org/species/3834800","licenseTag":"CC-BY","accessedAt":"2026-12-19"},{"title":"Viện Hàn lâm KH&CN Việt Nam — Cây Mắc khén (Zanthoxylum rhetsa)","author":"VAST","url":"https://vast.gov.vn/tin-chi-tiet/-/chi-tiet/cay-mac-khen-zanthoxylum-rhetsa-nguon-duoc-lieu-quy-85803-403.html","licenseTag":"academic-only","accessedAt":"2026-12-19"}]'::jsonb, 'self-authored', false, '2026-12-19T14:40:00Z', '2026-12-19T14:40:00Z'
)
ON CONFLICT (id) DO UPDATE SET
  entry_type = EXCLUDED.entry_type,
  scientific_name = EXCLUDED.scientific_name,
  common_name_vi = EXCLUDED.common_name_vi,
  aliases_vi = EXCLUDED.aliases_vi,
  safety_label = EXCLUDED.safety_label,
  edible_whitelist = EXCLUDED.edible_whitelist,
  is_protected = EXCLUDED.is_protected,
  protected_note_vi = EXCLUDED.protected_note_vi,
  description_vi = EXCLUDED.description_vi,
  identification_traits = EXCLUDED.identification_traits,
  lookalike_warnings = EXCLUDED.lookalike_warnings,
  region_codes = EXCLUDED.region_codes,
  media = EXCLUDED.media,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;
INSERT INTO catalog_entries (
  id, entry_type, scientific_name, common_name_vi, aliases_vi,
  safety_label, edible_whitelist, is_protected, protected_note_vi,
  description_vi, identification_traits, lookalike_warnings,
  region_codes, media, status, review_level, reviewed_by, reviewed_at,
  sources, license_tag, is_quarantined, created_at, updated_at
) VALUES (
  'citrus_hystrix', 'plant', 'Citrus hystrix', 'Chanh chúc', ARRAY['Chanh thái', 'Chanh số 8', 'Lá chanh thái', 'Kaffir lime']::text[],
  'safe_whitelist', true, false, NULL,
  'Cây gỗ nhỏ có gai thuộc họ Cam rất đặc trưng nhờ chiếc "lá kép hình số 8" (cuống lá có cánh rộng gần bằng phiến lá) và quả vỏ sần sùi giàu tinh dầu thơm nồng. Phổ biến ở vùng An Giang (Bảy Núi), Tây Nguyên và vườn đồi khắp Việt Nam; dùng làm gia vị thơm, vị chua nấu chín và lá vò xua côn trùng.', '{"leafShapeVi":"Lá bóng xanh đậm có cuống có cánh rộng nối tiếp với phiến lá tạo hình dáng \"số 8\" (hai thùy nối eo) cực kỳ dễ nhận biết.","stemBarkVi":"Thân nhỏ nhiều cành nhánh mang gai nhọn ở nách lá; quả tròn vỏ xanh đậm sần sùi nhăn nheo như óc người.","odorVi":"Vò lá hoặc xước vỏ quả dậy mùi tinh dầu chanh thái nồng thơm, hơi the sảng khoái đặc trưng.","habitatVi":"Đất vườn tơi xốp đủ nắng, đồi thấp Tây Nguyên, Đông Nam Bộ và vùng núi Bảy Núi Nam Bộ.","textureVi":"Phiến lá dày cứng bóng sáp, gân chính nổi rõ; vỏ quả dày nhăn sần nhiều túi tinh dầu.","tasteAndAromaVi":"Hương thơm nồng the sảng khoái mạnh gấp nhiều lần lá chanh thường (citronellal), vị nước cốt chua gắt thanh và vỏ quả hơi đắng thơm tinh dầu.","culinaryPrepNoteVi":"Rửa sạch lá và quả bằng nước an toàn; tước bỏ gân giữa cứng của lá rồi xé nhỏ hoặc thái chỉ để hấp cá/gà trong ca inox, thả canh chua hoặc nướng sơ giã muối chấm; vắt lượng ít nước cốt quả vào món nóng sau khi tắt bếp để tránh đắng."}'::jsonb, '[{"nameVi":"Chanh ta / Bưởi / Cam rừng","scientificName":"Citrus spp.","keyDifferencesVi":"Lá chanh ta chỉ có cánh cuống rất nhỏ (không tạo hình số 8 cân đối); lá bưởi to hơn và quả nhẵn hơn hẳn vỏ sần nhăn của chanh chúc.","toxicitySummaryVi":"Không độc nhưng hương vị khác biệt; luôn kiểm tra mùi tinh dầu họ Cam rõ trước khi dùng."},{"nameVi":"Mã tiền (CỰC ĐỘC)","scientificName":"Strychnos nux-vomica","keyDifferencesVi":"Mã tiền có lá mọc đối với 3–5 gân hình cung rõ, KHÔNG có cánh cuống hình số 8 và KHÔNG có mùi tinh dầu chanh khi vò lá.","toxicitySummaryVi":"Quả mã tiền chứa strychnine gây co giật tử vong nhanh chóng. Gọi 112 ngay nếu nghi ăn nhầm.","relatedEntryId":"strychnos_nux_vomica"}]'::jsonb,
  ARRAY['tay_bac', 'dong_bac', 'bac_trung_bo_truong_son', 'tay_nguyen', 'dong_nam_bo', 'ngap_man_tram_nam_bo']::text[], '[]'::jsonb, 'approved', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-19T14:40:00Z',
  '[{"title":"Cây cỏ Việt Nam (Quyển II)","author":"Phạm Hoàng Hộ","url":"https://www.worldcat.org/title/cay-co-viet-nam/oclc/46670289","licenseTag":"academic-only","accessedAt":"2026-12-19"},{"title":"GBIF Backbone Taxonomy — Citrus hystrix","author":"GBIF Secretariat","url":"https://www.gbif.org/species/6433679","licenseTag":"CC-BY","accessedAt":"2026-12-19"},{"title":"Useful Tropical Plants — Citrus hystrix","author":"Ken Fern","url":"https://tropical.theferns.info/viewtropical.php?id=Citrus+hystrix","licenseTag":"CC-BY-NC","accessedAt":"2026-12-19"}]'::jsonb, 'self-authored', false, '2026-12-19T14:40:00Z', '2026-12-19T14:40:00Z'
)
ON CONFLICT (id) DO UPDATE SET
  entry_type = EXCLUDED.entry_type,
  scientific_name = EXCLUDED.scientific_name,
  common_name_vi = EXCLUDED.common_name_vi,
  aliases_vi = EXCLUDED.aliases_vi,
  safety_label = EXCLUDED.safety_label,
  edible_whitelist = EXCLUDED.edible_whitelist,
  is_protected = EXCLUDED.is_protected,
  protected_note_vi = EXCLUDED.protected_note_vi,
  description_vi = EXCLUDED.description_vi,
  identification_traits = EXCLUDED.identification_traits,
  lookalike_warnings = EXCLUDED.lookalike_warnings,
  region_codes = EXCLUDED.region_codes,
  media = EXCLUDED.media,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;
INSERT INTO catalog_entries (
  id, entry_type, scientific_name, common_name_vi, aliases_vi,
  safety_label, edible_whitelist, is_protected, protected_note_vi,
  description_vi, identification_traits, lookalike_warnings,
  region_codes, media, status, review_level, reviewed_by, reviewed_at,
  sources, license_tag, is_quarantined, created_at, updated_at
) VALUES (
  'allium_odorum', 'plant', 'Allium odorum', 'Hẹ', ARRAY['Cửu thái', 'Khởi dương thảo', 'Hẹ lá']::text[],
  'safe_whitelist', true, false, NULL,
  'Cây thảo sống lâu năm thuộc họ Hành mọc thành từng bụi dày, lá hẹp dẹt hình kiếm màu xanh đậm, hoa trắng mọc thành tán giả trên cuống đứng. Lưu ý danh pháp: tài liệu Việt Nam thường ghi Allium odorum L. (đồng nghĩa với Allium ramosum L. — GBIF 2857449 — và dạng gieo trồng phổ biến Allium tuberosum Rottler ex Spreng. — GBIF 2856297).', '{"leafShapeVi":"Lá hình dải phẳng dẹt (không rỗng tròn như hành lá), rộng 2–8 mm, dài 15–30 cm, mọc chụm thành khóm từ gốc.","stemBarkVi":"Thân hành nhỏ trắng dài xếp cụm dưới đất; cọng hoa hơi ba cạnh vươn cao mang tán hoa trắng 6 cánh hình sao thơm nhẹ.","odorVi":"Vò lá bắt buộc có mùi thơm hăng đặc trưng trung gian giữa tỏi và hành (dấu hiệu loại trừ cây độc giống cỏ).","habitatVi":"Đất ẩm giàu mùn đủ nắng, ven vườn làng, nương rẫy vùng núi thấp đến đồng bằng khắp cả nước.","textureVi":"Lá dẹt mềm hơi dày mọng nước, bẻ ngang không rỗng ống và không tiết nhựa trắng đục.","tasteAndAromaVi":"Vị cay dịu hơi hăng ấm ngọt thanh, mùi thơm đặc trưng giữa tỏi non và hành lá, dịu đi rõ rệt khi chần/nấu chín.","culinaryPrepNoteVi":"Cắt sát gốc bỏ lá vàng úa, rửa sạch bùn đất kẽ bẹ bằng nước an toàn; cắt khúc ngắn thả vào nước nóng hãm cùng gừng/tía tô ấm bụng hoặc cho vào nồi canh khi vừa chín tới để giữ hương và vị ngọt nhẹ."}'::jsonb, '[{"nameVi":"Tóc tiên / Thủy tiên / Huệ mưa (có thể ĐỘC)","scientificName":"Zephyranthes spp.","keyDifferencesVi":"Lá tóc tiên và thủy tiên cũng dẹt mọc bụi rất giống hẹ nhưng vò lá hoàn toàn KHÔNG có mùi hành tỏi; củ chứa alkaloid độc lycorine gây nôn ói mạnh.","toxicitySummaryVi":"Quy tắc vàng: tuyệt đối KHÔNG ăn bất kỳ cây lá dẹt giống hẹ nếu vò lá không dậy mùi hành/tỏi rõ rệt."}]'::jsonb,
  ARRAY['tay_bac', 'dong_bac', 'bac_trung_bo_truong_son', 'tay_nguyen', 'dong_nam_bo', 'ngap_man_tram_nam_bo']::text[], '[]'::jsonb, 'approved', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-19T14:40:00Z',
  '[{"title":"Cây cỏ Việt Nam (Quyển III) — Allium odorum / A. tuberosum","author":"Phạm Hoàng Hộ","url":"https://www.worldcat.org/title/cay-co-viet-nam/oclc/46670289","licenseTag":"academic-only","accessedAt":"2026-12-19"},{"title":"GBIF Backbone Taxonomy — Allium tuberosum (syn. note: Allium odorum / A. ramosum)","author":"GBIF Secretariat","url":"https://www.gbif.org/species/2856297","licenseTag":"CC-BY","accessedAt":"2026-12-19"},{"title":"Wikipedia tiếng Việt — Hẹ","author":"Cộng đồng Wikipedia","url":"https://vi.wikipedia.org/wiki/H%E1%BA%B9","licenseTag":"CC-BY-SA","accessedAt":"2026-12-19"}]'::jsonb, 'self-authored', false, '2026-12-19T14:40:00Z', '2026-12-19T14:40:00Z'
)
ON CONFLICT (id) DO UPDATE SET
  entry_type = EXCLUDED.entry_type,
  scientific_name = EXCLUDED.scientific_name,
  common_name_vi = EXCLUDED.common_name_vi,
  aliases_vi = EXCLUDED.aliases_vi,
  safety_label = EXCLUDED.safety_label,
  edible_whitelist = EXCLUDED.edible_whitelist,
  is_protected = EXCLUDED.is_protected,
  protected_note_vi = EXCLUDED.protected_note_vi,
  description_vi = EXCLUDED.description_vi,
  identification_traits = EXCLUDED.identification_traits,
  lookalike_warnings = EXCLUDED.lookalike_warnings,
  region_codes = EXCLUDED.region_codes,
  media = EXCLUDED.media,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;
INSERT INTO catalog_entries (
  id, entry_type, scientific_name, common_name_vi, aliases_vi,
  safety_label, edible_whitelist, is_protected, protected_note_vi,
  description_vi, identification_traits, lookalike_warnings,
  region_codes, media, status, review_level, reviewed_by, reviewed_at,
  sources, license_tag, is_quarantined, created_at, updated_at
) VALUES (
  'ocimum_basilicum', 'plant', 'Ocimum basilicum', 'Húng quế', ARRAY['Rau quế', 'Húng chó', 'Húng giổi', 'É quế']::text[],
  'safe_whitelist', true, false, NULL,
  'Cây thảo thân vuông họ Hoa môi mọc thẳng cao 30–60 cm, lá đơn mọc đối màu xanh mướt nhẵn bóng, cành non và gân lá thường ánh tím tía, hoa trắng/tím nhạt xếp vòng ở ngọn. Rất phổ biến tại Việt Nam; thuộc whitelist gia vị thơm và tinh dầu xua côn trùng ngoài trời.', '{"leafShapeVi":"Lá đơn mọc đối chữ thập, hình trứng thuôn đầu nhọn, mép nguyên hoặc khía răng cưa rất thưa, mặt trên bóng mịn không có lông dày.","stemBarkVi":"Thân non tiết diện vuông rõ rệt, màu xanh lục hoặc ánh tím đỏ, phân nhánh đều.","odorVi":"Vò lá toả mùi thơm cay ngọt ấm đặc trưng của húng quế (gợi mùi hồi/đinh hương dịu).","habitatVi":"Đất ẩm tơi xốp đủ nắng, nương vườn, ven làng khắp ba miền Việt Nam.","textureVi":"Lá mềm mượt, hơi phồng nhẹ giữa gân, nhẵn bóng (ít lông hơn hương nhu).","tasteAndAromaVi":"Hương thơm ngọt cay thanh kiểu tiểu hồi/đinh hương dịu (linalool/estragole), vị cay ấm mát hậu ngọt dịu không hắc gắt.","culinaryPrepNoteVi":"Hái ngọn lá bánh tẻ trước khi cây trổ hoa rộ, rửa sạch bằng nước an toàn; thả vào món hấp/canh ở 1–2 phút cuối khi nấu trong ca inox để tránh bay mất tinh dầu thơm."}'::jsonb, '[{"nameVi":"Hương nhu trắng / Cây dại họ Hoa môi","scientificName":"Ocimum gratissimum","keyDifferencesVi":"Hương nhu lá to có lông mịn hai mặt và mùi đinh hương hăng mạnh hơn; húng quế lá bóng mịn và mùi hồi ngọt dịu.","toxicitySummaryVi":"Không dùng các loài cỏ thân vuông họ Lamiaceae hoang dã nếu thiếu mùi thơm húng quế chuẩn.","relatedEntryId":"ocimum_gratissimum"}]'::jsonb,
  ARRAY['tay_bac', 'dong_bac', 'bac_trung_bo_truong_son', 'tay_nguyen', 'dong_nam_bo', 'ngap_man_tram_nam_bo']::text[], '[]'::jsonb, 'approved', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-19T14:40:00Z',
  '[{"title":"Cây cỏ Việt Nam (Quyển II)","author":"Phạm Hoàng Hộ","url":"https://www.worldcat.org/title/cay-co-viet-nam/oclc/46670289","licenseTag":"academic-only","accessedAt":"2026-12-19"},{"title":"GBIF Backbone Taxonomy — Ocimum basilicum","author":"GBIF Secretariat","url":"https://www.gbif.org/species/2927096","licenseTag":"CC-BY","accessedAt":"2026-12-19"},{"title":"Useful Tropical Plants — Ocimum basilicum","author":"Ken Fern","url":"https://tropical.theferns.info/viewtropical.php?id=Ocimum+basilicum","licenseTag":"CC-BY-NC","accessedAt":"2026-12-19"}]'::jsonb, 'self-authored', false, '2026-12-19T14:40:00Z', '2026-12-19T14:40:00Z'
)
ON CONFLICT (id) DO UPDATE SET
  entry_type = EXCLUDED.entry_type,
  scientific_name = EXCLUDED.scientific_name,
  common_name_vi = EXCLUDED.common_name_vi,
  aliases_vi = EXCLUDED.aliases_vi,
  safety_label = EXCLUDED.safety_label,
  edible_whitelist = EXCLUDED.edible_whitelist,
  is_protected = EXCLUDED.is_protected,
  protected_note_vi = EXCLUDED.protected_note_vi,
  description_vi = EXCLUDED.description_vi,
  identification_traits = EXCLUDED.identification_traits,
  lookalike_warnings = EXCLUDED.lookalike_warnings,
  region_codes = EXCLUDED.region_codes,
  media = EXCLUDED.media,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;
INSERT INTO catalog_entries (
  id, entry_type, scientific_name, common_name_vi, aliases_vi,
  safety_label, edible_whitelist, is_protected, protected_note_vi,
  description_vi, identification_traits, lookalike_warnings,
  region_codes, media, status, review_level, reviewed_by, reviewed_at,
  sources, license_tag, is_quarantined, created_at, updated_at
) VALUES (
  'mentha_arvensis', 'plant', 'Mentha arvensis', 'Bạc hà nam', ARRAY['Bạc hà á', 'Bạc hà', 'Nạt nặm', 'Chạ phiếc hom']::text[],
  'safe_whitelist', true, false, NULL,
  'Cây thảo sống lâu năm họ Hoa môi mọc lan bằng thân rễ ngầm, thân vuông xanh mềm hơi tím, lá mọc đối mép răng cưa có lông mịn, cụm hoa tím hồng nhỏ mọc vòng tại kẽ lá (không tạo bông ngọn dài như bạc hà Âu). Giàu tinh dầu menthol; dùng làm gia vị thơm, trà thảo mộc và xua côn trùng ngoài trời.', '{"leafShapeVi":"Lá đơn mọc đối hình bầu dục đến trứng thuôn, mép khía răng cưa rõ, mặt dưới có gân nổi và điểm tuyến tinh dầu.","stemBarkVi":"Thân vuông mềm có lông mịn, đốt cách nhau 3–6 cm, thân già có thể hơi rỗng; hoa tím hồng/trắng tụ vòng ở nách lá.","odorVi":"Vò lá dậy mùi bạc hà the mát cay nồng (menthol) cực kỳ dễ nhận diện.","habitatVi":"Đất ẩm tơi xốp thoáng sáng, bờ kênh, nương rẫy vùng trung du, Tây Bắc, Tây Nguyên và đồng bằng.","textureVi":"Lá mềm mỏng phủ lông tơ mịn nhẹ, hơi ráp khi sờ dọc gân dưới.","tasteAndAromaVi":"Hương menthol the mát bùng nổ tức thì, vị cay nhẹ lúc đầu rồi để lại cảm giác mát lạnh rất dễ chịu ở vòm họng.","culinaryPrepNoteVi":"Hái ngọn non và lá xanh lành lặn, rửa sạch kỹ bằng nước an toàn; thả vào nước thảo mộc đã đun sôi nguội bớt (~80°C) và đậy nắp hãm 3–5 phút (không đun sôi kỹ lâu làm bay mất tinh dầu mát)."}'::jsonb, '[{"nameVi":"Dọc mùng (cũng hay gọi dân dã là \"bạc hà\" ở miền Nam)","scientificName":"Leucocasia gigantea","keyDifferencesVi":"Bạc hà nam là rau thơm thân vuông nhỏ họ Hoa môi; dọc mùng là cây họ Ráy lá rất to (dễ nhầm cây ráy độc Alocasia odora).","toxicitySummaryVi":"Kiểm tra kỹ thân vuông, lá đối răng cưa và mùi menthol the mát trước khi dùng.","relatedEntryId":"alocasia_odora"},{"nameVi":"Cỏ dại thân vuông họ Hoa môi không mùi mát","scientificName":"Lamiaceae spp.","keyDifferencesVi":"Một số loài cỏ họ Hoa môi trông khá giống lá nhưng vò ra mùi hăng đắng, KHÔNG có mùi the lạnh đặc trưng của menthol.","toxicitySummaryVi":"Bắt buộc loại bỏ nếu thiếu mùi bạc hà mát lạnh rõ rệt."}]'::jsonb,
  ARRAY['tay_bac', 'dong_bac', 'bac_trung_bo_truong_son', 'tay_nguyen', 'dong_nam_bo', 'ngap_man_tram_nam_bo']::text[], '[]'::jsonb, 'approved', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-19T14:40:00Z',
  '[{"title":"Những cây thuốc và vị thuốc Việt Nam — Bạc hà (Mentha arvensis)","author":"Đỗ Tất Lợi","url":"https://mplant.ump.edu.vn/index.php/bac-ha-mentha-arvensis-lamiaceae/","licenseTag":"academic-only","accessedAt":"2026-12-19"},{"title":"GBIF Backbone Taxonomy — Mentha arvensis","author":"GBIF Secretariat","url":"https://www.gbif.org/species/2927192","licenseTag":"CC-BY","accessedAt":"2026-12-19"},{"title":"Plants For A Future — Mentha arvensis","author":"PFAF Database","url":"https://pfaf.org/user/Plant.aspx?LatinName=Mentha+arvensis","licenseTag":"CC-BY-NC","accessedAt":"2026-12-19"}]'::jsonb, 'self-authored', false, '2026-12-19T14:40:00Z', '2026-12-19T14:40:00Z'
)
ON CONFLICT (id) DO UPDATE SET
  entry_type = EXCLUDED.entry_type,
  scientific_name = EXCLUDED.scientific_name,
  common_name_vi = EXCLUDED.common_name_vi,
  aliases_vi = EXCLUDED.aliases_vi,
  safety_label = EXCLUDED.safety_label,
  edible_whitelist = EXCLUDED.edible_whitelist,
  is_protected = EXCLUDED.is_protected,
  protected_note_vi = EXCLUDED.protected_note_vi,
  description_vi = EXCLUDED.description_vi,
  identification_traits = EXCLUDED.identification_traits,
  lookalike_warnings = EXCLUDED.lookalike_warnings,
  region_codes = EXCLUDED.region_codes,
  media = EXCLUDED.media,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;
INSERT INTO catalog_entries (
  id, entry_type, scientific_name, common_name_vi, aliases_vi,
  safety_label, edible_whitelist, is_protected, protected_note_vi,
  description_vi, identification_traits, lookalike_warnings,
  region_codes, media, status, review_level, reviewed_by, reviewed_at,
  sources, license_tag, is_quarantined, created_at, updated_at
) VALUES (
  'hibiscus_sabdariffa', 'plant', 'Hibiscus sabdariffa', 'Bụp giấm', ARRAY['Bụt giấm', 'Atiso đỏ (tên dễ nhầm)', 'Đay Nhật', 'Lạc thần hoa', 'Quế mầu']::text[],
  'safe_whitelist', true, false, NULL,
  'Cây thảo/bụi hàng năm họ Cẩm quỳ cao 1,5–2 m, thân ánh đỏ tím nhẵn, nổi bật nhờ phần đài hoa/đài quả mọng dày màu đỏ tươi bóng rất dễ nhận biết. Đài hoa giàu axit hữu cơ (citric, malic, hibiscus) và vitamin C, dùng tạo vị chua thanh tự nhiên cho canh chua hoặc nước thảo mộc đun sôi.', '{"leafShapeVi":"Lá đơn mọc so le, lá gốc nguyên hình trứng, lá trên xẻ sâu 3–5 thùy hẹp có răng cưa.","stemBarkVi":"Thân thẳng phân nhánh gần gốc, màu đỏ tía hoặc xanh tía; hoa vàng hồng tâm đỏ, đài quả phình mọng màu đỏ thẫm đặc trưng.","odorVi":"Đài hoa tươi hoặc khô có mùi thơm chua dịu thanh mát như quả mọng.","habitatVi":"Đất đồi thoát nước tốt đủ nắng, nương rẫy vùng cao và đất vườn nhiều tỉnh thành.","textureVi":"Đài quả mọng giòn dày dễ bóc khỏi quả nang có lông thô ở giữa.","tasteAndAromaVi":"Vị chua thanh sắc nét rất sạch (citric/malic/hibiscus) kèm hậu ngọt chát nhẹ như quả nam việt quất, hương hoa quả đỏ dịu mát.","culinaryPrepNoteVi":"Tách bỏ lõi quả nang và hạt có lông nhám bên trong, chỉ lấy đài đỏ mọng rồi rửa sạch bằng nước an toàn; đun sôi 3–5 phút trong ca inox để lấy nước màu đỏ ruby nấu canh chua hoặc pha nước thảo mộc bù nước."}'::jsonb, '[{"nameVi":"Atiso (cây họ Cúc khác hẳn)","scientificName":"Cynara scolymus","keyDifferencesVi":"Dân gian hay gọi nhầm bụp giấm là \"atiso đỏ\". Atiso thật là cây lớn lá xám có gai họ Cúc trồng ở Đà Lạt; bụp giấm thuộc họ Cẩm quỳ có đài đỏ mọng nhỏ.","toxicitySummaryVi":"Không độc, nhưng không nhầm lẫn công dụng dược liệu giữa hai loài khác họ."},{"nameVi":"Dâm bụt / Các cây họ Cẩm quỳ khác","scientificName":"Hibiscus rosa-sinensis","keyDifferencesVi":"Dâm bụt có hoa lớn rực rỡ nhưng đài hoa xanh mỏng khô, KHÔNG có đài quả đỏ mọng chua như bụp giấm.","toxicitySummaryVi":"Chỉ dùng đài quả đỏ mọng đúng loài bụp giấm đã xác minh 3 bước.","relatedEntryId":"hibiscus_rosa_sinensis"}]'::jsonb,
  ARRAY['tay_bac', 'dong_bac', 'bac_trung_bo_truong_son', 'tay_nguyen', 'dong_nam_bo', 'ngap_man_tram_nam_bo']::text[], '[]'::jsonb, 'approved', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-19T14:40:00Z',
  '[{"title":"Wikipedia tiếng Việt — Bụp giấm (Hibiscus sabdariffa)","author":"Cộng đồng Wikipedia","url":"https://vi.wikipedia.org/wiki/B%E1%BB%A5p_gi%E1%BA%A5m","licenseTag":"CC-BY-SA","accessedAt":"2026-12-19"},{"title":"GBIF Backbone Taxonomy — Hibiscus sabdariffa","author":"GBIF Secretariat","url":"https://www.gbif.org/species/3152582","licenseTag":"CC-BY","accessedAt":"2026-12-19"},{"title":"Useful Tropical Plants — Hibiscus sabdariffa","author":"Ken Fern","url":"https://tropical.theferns.info/viewtropical.php?id=Hibiscus+sabdariffa","licenseTag":"CC-BY-NC","accessedAt":"2026-12-19"}]'::jsonb, 'self-authored', false, '2026-12-19T14:40:00Z', '2026-12-19T14:40:00Z'
)
ON CONFLICT (id) DO UPDATE SET
  entry_type = EXCLUDED.entry_type,
  scientific_name = EXCLUDED.scientific_name,
  common_name_vi = EXCLUDED.common_name_vi,
  aliases_vi = EXCLUDED.aliases_vi,
  safety_label = EXCLUDED.safety_label,
  edible_whitelist = EXCLUDED.edible_whitelist,
  is_protected = EXCLUDED.is_protected,
  protected_note_vi = EXCLUDED.protected_note_vi,
  description_vi = EXCLUDED.description_vi,
  identification_traits = EXCLUDED.identification_traits,
  lookalike_warnings = EXCLUDED.lookalike_warnings,
  region_codes = EXCLUDED.region_codes,
  media = EXCLUDED.media,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;
INSERT INTO catalog_entries (
  id, entry_type, scientific_name, common_name_vi, aliases_vi,
  safety_label, edible_whitelist, is_protected, protected_note_vi,
  description_vi, identification_traits, lookalike_warnings,
  region_codes, media, status, review_level, reviewed_by, reviewed_at,
  sources, license_tag, is_quarantined, created_at, updated_at
) VALUES (
  'nelumbo_nucifera', 'plant', 'Nelumbo nucifera', 'Sen', ARRAY['Sen hồng', 'Liên', 'Hà diệp (lá sen)']::text[],
  'safe_whitelist', true, false, NULL,
  'Cây thuỷ sinh sống lâu năm trong ao hồ đầm lầy khắp Việt Nam, thân rễ bò trong bùn, phiến lá tròn khép kín vươn cao khỏi mặt nước với lớp sáp siêu kỵ nước (hiệu ứng lá sen). Thuộc whitelist lá gói nướng an toàn (toả hương thơm dịu khi hấp/nướng vùi tro) và lá bản to che mưa tạm thời.', '{"leafShapeVi":"Phiến lá tròn lớn đường kính 40–70 cm dạng chiếc lọng khép kín (KHÔNG xẻ khuyết), cuống gắn chính giữa mặt dưới phiến.","stemBarkVi":"Cuống lá dài có gai nhỏ mềm rải rác, bên trong chứa nhiều lỗ thông khí dọc đều và sợi tơ mảnh kéo dài khi bẻ.","odorVi":"Lá tươi hơi thơm thanh dịu kiểu cỏ nước, dậy hương sen thoang thoảng rất dễ chịu khi gặp nhiệt nóng.","habitatVi":"Ao hồ nước tĩnh, đầm lầy vùng đồng bằng Bắc Bộ, miền Trung, Tây Nguyên và Đồng Tháp Mười.","textureVi":"Mặt trên có lớp sáp mịn khiến giọt nước lăn tròn không thấm ướt; lá dai nhiệt tốt khi gói cơm/thực phẩm.","tasteAndAromaVi":"Bản thân lá sen không dùng làm gia vị mặn; khi hơ nóng/gói nướng truyền hương thơm thanh tao, hơi bùi nhẹ kiểu trà sen và cỏ ngọt dịu.","culinaryPrepNoteVi":"Chọn lá xanh già lành không rách thủng hay dính bùn, rửa sạch kỹ hai mặt bằng nước an toàn và lau khô; hơ nhanh trên hơi nóng cho dẻo mềm rồi gói cá/cơm/thịt ướp sả gừng (gấp kín nhiều lớp trước khi nướng vùi tro ấm)."}'::jsonb, '[{"nameVi":"Súng (khác chi và họ)","scientificName":"Nymphaea spp.","keyDifferencesVi":"Lá súng nằm phẳng trên mặt nước, có khe xẻ sâu hình chữ V tới cuống và mặt trên trơn bóng thấm nước; lá sen vươn cao khỏi mặt nước, tròn nguyên không xẻ và đọng giọt nước tròn.","toxicitySummaryVi":"Không độc nhưng lá súng giòn dễ rách và không thơm dai nhiệt như lá sen để gói nướng."},{"nameVi":"Ráy / Dọc mùng (cây trên cạn/ven suối)","scientificName":"Alocasia odora","keyDifferencesVi":"Ráy lá hình tim/mũi tên mọc ven bờ, cuống không có gai nhỏ hay vòng lỗ khí đều và nhựa gây ngứa bỏng rát mạnh.","toxicitySummaryVi":"Tuyệt đối KHÔNG dùng lá ráy gói thức ăn — chứa tinh thể calcium oxalate cực ngứa. Gọi 112 nếu nuốt phải.","relatedEntryId":"alocasia_odora"}]'::jsonb,
  ARRAY['tay_bac', 'dong_bac', 'bac_trung_bo_truong_son', 'tay_nguyen', 'dong_nam_bo', 'ngap_man_tram_nam_bo']::text[], '[]'::jsonb, 'approved', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-19T14:40:00Z',
  '[{"title":"Cây cỏ Việt Nam (Quyển I)","author":"Phạm Hoàng Hộ","url":"https://www.worldcat.org/title/cay-co-viet-nam/oclc/46670289","licenseTag":"academic-only","accessedAt":"2026-12-19"},{"title":"GBIF Backbone Taxonomy — Nelumbo nucifera","author":"GBIF Secretariat","url":"https://www.gbif.org/species/2882449","licenseTag":"CC-BY","accessedAt":"2026-12-19"},{"title":"Useful Tropical Plants — Nelumbo nucifera","author":"Ken Fern","url":"https://tropical.theferns.info/viewtropical.php?id=Nelumbo+nucifera","licenseTag":"CC-BY-NC","accessedAt":"2026-12-19"}]'::jsonb, 'self-authored', false, '2026-12-19T14:40:00Z', '2026-12-19T14:40:00Z'
)
ON CONFLICT (id) DO UPDATE SET
  entry_type = EXCLUDED.entry_type,
  scientific_name = EXCLUDED.scientific_name,
  common_name_vi = EXCLUDED.common_name_vi,
  aliases_vi = EXCLUDED.aliases_vi,
  safety_label = EXCLUDED.safety_label,
  edible_whitelist = EXCLUDED.edible_whitelist,
  is_protected = EXCLUDED.is_protected,
  protected_note_vi = EXCLUDED.protected_note_vi,
  description_vi = EXCLUDED.description_vi,
  identification_traits = EXCLUDED.identification_traits,
  lookalike_warnings = EXCLUDED.lookalike_warnings,
  region_codes = EXCLUDED.region_codes,
  media = EXCLUDED.media,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;
INSERT INTO catalog_entries (
  id, entry_type, scientific_name, common_name_vi, aliases_vi,
  safety_label, edible_whitelist, is_protected, protected_note_vi,
  description_vi, identification_traits, lookalike_warnings,
  region_codes, media, status, review_level, reviewed_by, reviewed_at,
  sources, license_tag, is_quarantined, created_at, updated_at
) VALUES (
  'cinnamomum_cassia', 'plant', 'Cinnamomum cassia', 'Quế', ARRAY['Quế đơn', 'Quế quan', 'Quế bì', 'Ngọc quế']::text[],
  'safe_whitelist', true, false, NULL,
  'Cây gỗ thường xanh họ Long não phân bố vùng rừng núi ẩm phía Bắc (Yên Bái, Lào Cai) và Bắc Trung Bộ. Lá có 3 gân chính hình cung rất rõ; vỏ thân và cành khô giàu tinh dầu cinnamaldehyde cay ngọt thơm ấm đặc trưng. Ghi chú danh pháp: đồng nghĩa tên chấp nhận hiện nay trên GBIF/POWO là Cinnamomum aromaticum Nees (GBIF 3033982).', '{"leafShapeVi":"Lá đơn dày cứng mọc so le hoặc gần đối, hình bầu dục thuôn nhọn, mặt trên xanh bóng, đặc trưng 3 gân chính hình cung nổi rõ mặt dưới.","stemBarkVi":"Thân gỗ vỏ xám nâu dày nứt nhẹ; cạo nhẹ lớp vỏ hoặc bẻ cành non toả mùi quế cay ngọt rất đậm.","odorVi":"Vò lá hoặc ngửi mặt trong vỏ cây dậy mùi tinh dầu quế cay ngọt ấm nồng (cinnamaldehyde) không lẫn được.","habitatVi":"Rừng thường xanh ẩm và vùng trồng đồi núi đất tơi xốp độ cao trung bình ở miền Bắc và Trường Sơn.","textureVi":"Vỏ cây khô giòn cứng, cuộn thành ống, mặt trong màu nâu đỏ sẫm giàu tinh dầu.","tasteAndAromaVi":"Hương thơm ấm áp sâu ngọt của cinnamaldehyde, vị cay nồng xen hậu ngọt dịu hơi chát ấm, giúp xua cảm giác lạnh ẩm rất nhanh.","culinaryPrepNoteVi":"Chỉ thu gom mảnh vỏ khô/cành rụng tự nhiên (KHÔNG lột vỏ vòng quanh cây sống). Rửa sạch bụi rêu rồi bẻ 1 mẩu nhỏ (2–3 cm) thả cùng sả/gừng đun sôi 5–8 phút trong ca inox; dùng lượng vừa phải do quế cassia chứa coumarin."}'::jsonb, '[{"nameVi":"Các loài cây rừng họ Long não / Bời lời khác","scientificName":"Lauraceae spp.","keyDifferencesVi":"Nhiều loài cùng họ cũng có lá 3 gân nhưng vỏ có mùi long não hắc, nhớt hoặc không hề thơm mùi quế cay ngọt.","toxicitySummaryVi":"TUYỆT ĐỐI không dùng vỏ bất kỳ cây rừng nào nếu thiếu mùi quế cay ngọt chuẩn và chưa vượt checklist 3 bước."},{"nameVi":"Quế Thanh / Quế rừng quý (Cinnamomum loureiroi)","scientificName":"Cinnamomum loureiroi","keyDifferencesVi":"Quế Thanh có hàm lượng tinh dầu còn nồng hơn, lá thường lớn hơn; kiểm tra quy định khu bảo tồn trước khi thu nhặt bất kỳ bộ phận nào.","toxicitySummaryVi":"Tránh sử dụng liều cao kéo dài ở người có bệnh gan hoặc phụ nữ mang thai do hàm lượng coumarin."}]'::jsonb,
  ARRAY['tay_bac', 'dong_bac', 'bac_trung_bo_truong_son', 'tay_nguyen']::text[], '[]'::jsonb, 'approved', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-19T14:40:00Z',
  '[{"title":"Những cây thuốc và vị thuốc Việt Nam — Quế (Cinnamomum cassia)","author":"Đỗ Tất Lợi","url":"https://pharmacy.tdtu.edu.vn/duoc-lieu/que","licenseTag":"academic-only","accessedAt":"2026-12-19"},{"title":"GBIF Backbone Taxonomy — Cinnamomum aromaticum Nees (syn. Cinnamomum cassia)","author":"GBIF Secretariat","url":"https://www.gbif.org/species/3033982","licenseTag":"CC-BY","accessedAt":"2026-12-19"},{"title":"Useful Tropical Plants — Cinnamomum cassia","author":"Ken Fern","url":"https://tropical.theferns.info/viewtropical.php?id=Cinnamomum+cassia","licenseTag":"CC-BY-NC","accessedAt":"2026-12-19"}]'::jsonb, 'self-authored', false, '2026-12-19T14:40:00Z', '2026-12-19T14:40:00Z'
)
ON CONFLICT (id) DO UPDATE SET
  entry_type = EXCLUDED.entry_type,
  scientific_name = EXCLUDED.scientific_name,
  common_name_vi = EXCLUDED.common_name_vi,
  aliases_vi = EXCLUDED.aliases_vi,
  safety_label = EXCLUDED.safety_label,
  edible_whitelist = EXCLUDED.edible_whitelist,
  is_protected = EXCLUDED.is_protected,
  protected_note_vi = EXCLUDED.protected_note_vi,
  description_vi = EXCLUDED.description_vi,
  identification_traits = EXCLUDED.identification_traits,
  lookalike_warnings = EXCLUDED.lookalike_warnings,
  region_codes = EXCLUDED.region_codes,
  media = EXCLUDED.media,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;
INSERT INTO catalog_entries (
  id, entry_type, scientific_name, common_name_vi, aliases_vi,
  safety_label, edible_whitelist, is_protected, protected_note_vi,
  description_vi, identification_traits, lookalike_warnings,
  region_codes, media, status, review_level, reviewed_by, reviewed_at,
  sources, license_tag, is_quarantined, created_at, updated_at
) VALUES (
  'broussonetia_papyrifera', 'plant', 'Broussonetia papyrifera', 'Dưỡng', ARRAY['Dâu giấy', 'Cấu', 'Ró', 'Cây cốc']::text[],
  'craft_only', false, false, NULL,
  'Cây gỗ nhỏ mọc nhanh họ Dâu tằm, rất phổ biến dọc ven suối, bìa rừng thứ sinh và đồi trống miền Bắc – miền Trung – Tây Nguyên. Lớp vỏ trong (libe) giàu sợi xenlulo siêu bền dai từng được dùng làm giấy dó truyền thống và vải vỏ cây; lý tưởng để tước bện dây thừng thực địa và làm bùi nhùi khô. Không xếp nhóm thực phẩm.', '{"leafShapeVi":"Lá đơn mọc so le/đối, đa dạng hình dạng trên cùng một cây (hình trứng tim nguyên hoặc xẻ thùy sâu giống bàn tay), mép răng cưa, nhám ráp phủ lông.","stemBarkVi":"Thân gỗ mềm vỏ xám nâu có nốt sần (bì khổng) tròn rõ; cành non mang lông tơ dày và nhựa mủ trắng nhạt.","sapResinVi":"Tiết ít nhựa mủ trắng sữa khi cắt cành tươi (có thể gây kích ứng nhẹ với da nhạy cảm).","habitatVi":"Ven đường mòn, bờ suối, đồi đất trống và bìa rừng thứ sinh khắp miền Bắc đến Tây Nguyên.","textureVi":"Mặt trên lá nhám ráp như giấy nhám mịn; lớp vỏ trong bóc ra dai chắc, xé không đứt ngang."}'::jsonb, '[{"nameVi":"Dâu tằm / Dâu dại","scientificName":"Morus alba","keyDifferencesVi":"Dâu tằm lá bóng nhẵn hơn ít lông ráp; cây dưỡng lá dày lông ráp và quả hình cầu màu đỏ cam mọc thành chùm.","toxicitySummaryVi":"Không dùng ăn uống trong chế độ sinh tồn; tránh để nhựa mủ dính mắt."}]'::jsonb,
  ARRAY['tay_bac', 'dong_bac', 'bac_trung_bo_truong_son', 'tay_nguyen', 'dong_nam_bo']::text[], '[]'::jsonb, 'approved', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-19T14:40:00Z',
  '[{"title":"Cây cỏ Việt Nam (Quyển II)","author":"Phạm Hoàng Hộ","url":"https://www.worldcat.org/title/cay-co-viet-nam/oclc/46670289","licenseTag":"academic-only","accessedAt":"2026-12-19"},{"title":"GBIF Backbone Taxonomy — Broussonetia papyrifera","author":"GBIF Secretariat","url":"https://www.gbif.org/species/5361944","licenseTag":"CC-BY","accessedAt":"2026-12-19"},{"title":"Wikipedia tiếng Việt — Dướng (Broussonetia papyrifera)","author":"Cộng đồng Wikipedia","url":"https://vi.wikipedia.org/wiki/D%C6%B0%E1%BB%9Bng","licenseTag":"CC-BY-SA","accessedAt":"2026-12-19"}]'::jsonb, 'self-authored', false, '2026-12-19T14:40:00Z', '2026-12-19T14:40:00Z'
)
ON CONFLICT (id) DO UPDATE SET
  entry_type = EXCLUDED.entry_type,
  scientific_name = EXCLUDED.scientific_name,
  common_name_vi = EXCLUDED.common_name_vi,
  aliases_vi = EXCLUDED.aliases_vi,
  safety_label = EXCLUDED.safety_label,
  edible_whitelist = EXCLUDED.edible_whitelist,
  is_protected = EXCLUDED.is_protected,
  protected_note_vi = EXCLUDED.protected_note_vi,
  description_vi = EXCLUDED.description_vi,
  identification_traits = EXCLUDED.identification_traits,
  lookalike_warnings = EXCLUDED.lookalike_warnings,
  region_codes = EXCLUDED.region_codes,
  media = EXCLUDED.media,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;
INSERT INTO catalog_entries (
  id, entry_type, scientific_name, common_name_vi, aliases_vi,
  safety_label, edible_whitelist, is_protected, protected_note_vi,
  description_vi, identification_traits, lookalike_warnings,
  region_codes, media, status, review_level, reviewed_by, reviewed_at,
  sources, license_tag, is_quarantined, created_at, updated_at
) VALUES (
  'tectona_grandis', 'plant', 'Tectona grandis', 'Giá tỵ', ARRAY['Cây tếch', 'Teak', 'Gỗ báng súng']::text[],
  'craft_only', false, false, NULL,
  'Cây gỗ lớn rụng lá mùa khô họ Hoa môi (trước xếp Cỏ roi ngựa), trồng rộng rãi ở Tây Nguyên, Đông Nam Bộ và một số vùng đồi Tây Bắc. Nổi bật với cặp lá đơn khổng lồ mọc đối dài 30–60 cm có bề mặt nhám ráp; dùng làm lá bản to che mưa/lót nền cách ẩm và cành khô rụng nhóm lửa rất bền nhiệt.', '{"leafShapeVi":"Lá đơn mọc đối cực lớn (dài 30–60 cm, rộng 20–35 cm), hình bầu dục ngược, mặt trên nhám ráp, mặt dưới phủ lông tơ mịn xám vàng.","stemBarkVi":"Thân thẳng cao, cành non vuông vức có lông mịn; vỏ xám nâu nứt dọc nông thành dải dài.","habitatVi":"Rừng khộp bán rụng lá, rừng trồng Tây Nguyên, Đồng Nai, Bình Phước và sườn đồi thoát nước tốt.","textureVi":"Lá dày hơi ráp mặt trên, khi vò lá non có thể tiết sắc đỏ nâu nhẹ trên tay; lá khô giòn lớn."}'::jsonb, '[{"nameVi":"Cây bàng / Nhàu (lá bản lớn khác)","scientificName":"Morinda citrifolia","keyDifferencesVi":"Lá bàng mọc chụm đầu cành bóng nhẵn chuyển đỏ cam; lá nhàu bóng mượt xanh đậm; lá tếch cực to, nhám ráp, mọc đối trên cành non vuông.","toxicitySummaryVi":"Không xếp nhóm thực phẩm hoặc gói nướng ăn trực tiếp; chỉ dùng lợp che mưa ngoài trời và thu gom cành khô rụng.","relatedEntryId":"morinda_citrifolia"}]'::jsonb,
  ARRAY['tay_bac', 'bac_trung_bo_truong_son', 'tay_nguyen', 'dong_nam_bo']::text[], '[]'::jsonb, 'approved', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-19T14:40:00Z',
  '[{"title":"Cây cỏ Việt Nam (Quyển II)","author":"Phạm Hoàng Hộ","url":"https://www.worldcat.org/title/cay-co-viet-nam/oclc/46670289","licenseTag":"academic-only","accessedAt":"2026-12-19"},{"title":"GBIF Backbone Taxonomy — Tectona grandis","author":"GBIF Secretariat","url":"https://www.gbif.org/species/2925649","licenseTag":"CC-BY","accessedAt":"2026-12-19"},{"title":"Useful Tropical Plants — Tectona grandis","author":"Ken Fern","url":"https://tropical.theferns.info/viewtropical.php?id=Tectona+grandis","licenseTag":"CC-BY-NC","accessedAt":"2026-12-19"}]'::jsonb, 'self-authored', false, '2026-12-19T14:40:00Z', '2026-12-19T14:40:00Z'
)
ON CONFLICT (id) DO UPDATE SET
  entry_type = EXCLUDED.entry_type,
  scientific_name = EXCLUDED.scientific_name,
  common_name_vi = EXCLUDED.common_name_vi,
  aliases_vi = EXCLUDED.aliases_vi,
  safety_label = EXCLUDED.safety_label,
  edible_whitelist = EXCLUDED.edible_whitelist,
  is_protected = EXCLUDED.is_protected,
  protected_note_vi = EXCLUDED.protected_note_vi,
  description_vi = EXCLUDED.description_vi,
  identification_traits = EXCLUDED.identification_traits,
  lookalike_warnings = EXCLUDED.lookalike_warnings,
  region_codes = EXCLUDED.region_codes,
  media = EXCLUDED.media,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;
INSERT INTO catalog_entries (
  id, entry_type, scientific_name, common_name_vi, aliases_vi,
  safety_label, edible_whitelist, is_protected, protected_note_vi,
  description_vi, identification_traits, lookalike_warnings,
  region_codes, media, status, review_level, reviewed_by, reviewed_at,
  sources, license_tag, is_quarantined, created_at, updated_at
) VALUES (
  'calamus_rotang', 'plant', 'Calamus rotang', 'Song mây', ARRAY['Mây nước', 'Cây mây', 'Rattan']::text[],
  'craft_only', false, false, NULL,
  'Loài mây leo thân mảnh dài đặc ruột thuộc họ Cau phân bố vùng rừng ẩm và đồi thấp Đông Nam Á (thay thế đại diện cho `calamus_rudentum` hiện đang ở trạng thái `draft` do thiếu ảnh thực địa). Thân già cực kỳ dẻo dai sau khi róc gai bẹ lá, lý tưởng làm dây leo chằng khung lán chịu lực và chẻ nan buộc.', '{"leafShapeVi":"Lá kép lông chim mang nhiều gai móc nhọn dọc sống lá và bẹ lá; đầu lá kéo dài thành roi bám có gai ngược.","stemBarkVi":"Thân leo đặc hình trụ tròn mảnh (đường kính 0,8–2,5 cm), bề mặt vàng bóng nhẵn khi tước bỏ lớp bẹ gai bên ngoài.","habitatVi":"Rừng thường xanh ẩm, ven suối và thung lũng có tán gỗ để dây bám leo.","textureVi":"Bẹ lá đầy gai ngược rất sắc; lõi thân dẻo dai, uốn cong không gãy và khó đứt."}'::jsonb, '[{"nameVi":"Song mật / Các loài mây rừng bảo tồn địa phương","scientificName":"Calamus spp.","keyDifferencesVi":"Rất nhiều loài mây thuộc nhóm kiểm soát khai thác lâm sản; luôn kiểm tra quy định khu bảo tồn và ưu tiên thu gom đoạn khô/gãy.","toxicitySummaryVi":"Không độc nhưng gai ngược gây rách da sâu và dễ nhiễm trùng; bắt buộc đeo găng dày khi thao tác.","relatedEntryId":"calamus_rudentum"}]'::jsonb,
  ARRAY['bac_trung_bo_truong_son', 'tay_nguyen', 'dong_nam_bo']::text[], '[]'::jsonb, 'approved', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-19T14:40:00Z',
  '[{"title":"Cây cỏ Việt Nam (Quyển III) — Chi Calamus","author":"Phạm Hoàng Hộ","url":"https://www.worldcat.org/title/cay-co-viet-nam/oclc/46670289","licenseTag":"academic-only","accessedAt":"2026-12-19"},{"title":"GBIF Backbone Taxonomy — Calamus rotang","author":"GBIF Secretariat","url":"https://www.gbif.org/species/5294063","licenseTag":"CC-BY","accessedAt":"2026-12-19"},{"title":"Useful Tropical Plants — Calamus rotang","author":"Ken Fern","url":"https://tropical.theferns.info/viewtropical.php?id=Calamus+rotang","licenseTag":"CC-BY-NC","accessedAt":"2026-12-19"}]'::jsonb, 'self-authored', false, '2026-12-19T14:40:00Z', '2026-12-19T14:40:00Z'
)
ON CONFLICT (id) DO UPDATE SET
  entry_type = EXCLUDED.entry_type,
  scientific_name = EXCLUDED.scientific_name,
  common_name_vi = EXCLUDED.common_name_vi,
  aliases_vi = EXCLUDED.aliases_vi,
  safety_label = EXCLUDED.safety_label,
  edible_whitelist = EXCLUDED.edible_whitelist,
  is_protected = EXCLUDED.is_protected,
  protected_note_vi = EXCLUDED.protected_note_vi,
  description_vi = EXCLUDED.description_vi,
  identification_traits = EXCLUDED.identification_traits,
  lookalike_warnings = EXCLUDED.lookalike_warnings,
  region_codes = EXCLUDED.region_codes,
  media = EXCLUDED.media,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;
INSERT INTO catalog_entries (
  id, entry_type, scientific_name, common_name_vi, aliases_vi,
  safety_label, edible_whitelist, is_protected, protected_note_vi,
  description_vi, identification_traits, lookalike_warnings,
  region_codes, media, status, review_level, reviewed_by, reviewed_at,
  sources, license_tag, is_quarantined, created_at, updated_at
) VALUES (
  'schizophyllum_commune', 'fungi', 'Schizophyllum commune', 'Nấm chân chim', ARRAY['Nấm rẻ quạt', 'Nấm xẻ lá', 'Splitgill mushroom']::text[],
  'prohibited_fungi', false, false, NULL,
  'CHẶN TUYỆT ĐỐI NẤM HOANG DÃ (Rule 3): Loài nấm gỗ nhỏ hình quạt/vỏ sò mọc dày trên thân cây gỗ mục ẩm khắp Việt Nam. Dù một số tài liệu dân gian có đề cập, nấm hoang dã dễ nhầm loài độc, dễ nhiễm bào tử nấm mốc/ký sinh và từng ghi nhận hiếm gặp ca nhiễm nấm cơ hội từ bào tử Schizophyllum commune. Ứng dụng chặn 100% sử dụng nấm hoang dã; gọi 112 nếu nghi ngộ độc.', '{"textureVi":"Tai nấm nhỏ (1–4 cm) hình quạt hoặc vỏ sò mọc thành cụm xếp lớp, mặt trên phủ lông mịn màu trắng xám nhạt; mặt dưới có các phiến xẻ đôi dọc theo mép rất đặc trưng.","habitatVi":"Thân gỗ mục, cành cây chết ẩm ướt sau mưa tại rừng thứ sinh, vườn râm khắp ba miền."}'::jsonb, '[{"nameVi":"Nấm bào ngư rừng / Các loài nấm gỗ độc khác","scientificName":"Pleurotus spp.","keyDifferencesVi":"Rất khó phân biệt chắc chắn nấm gỗ hoang dã ăn được và nấm độc/nhiễm nấm mốc chỉ bằng mắt thường hoặc ảnh chụp điện thoại.","toxicitySummaryVi":"Quy tắc bất biến Rule 3 cấm thu hái và sử dụng MỌI loại nấm hoang dã. Gọi 112 nếu có dấu hiệu ngộ độc."}]'::jsonb,
  ARRAY['tay_bac', 'dong_bac', 'bac_trung_bo_truong_son', 'tay_nguyen', 'dong_nam_bo', 'ngap_man_tram_nam_bo']::text[], '[]'::jsonb, 'approved', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-19T14:40:00Z',
  '[{"title":"GBIF Backbone Taxonomy — Schizophyllum commune","author":"GBIF Secretariat","url":"https://www.gbif.org/species/5241128","licenseTag":"CC-BY","accessedAt":"2026-12-19"},{"title":"iNaturalist Taxa — Schizophyllum commune","author":"iNaturalist Community","url":"https://www.inaturalist.org/taxa/54573","licenseTag":"CC-BY-NC","accessedAt":"2026-12-19"}]'::jsonb, 'self-authored', false, '2026-12-19T14:40:00Z', '2026-12-19T14:40:00Z'
)
ON CONFLICT (id) DO UPDATE SET
  entry_type = EXCLUDED.entry_type,
  scientific_name = EXCLUDED.scientific_name,
  common_name_vi = EXCLUDED.common_name_vi,
  aliases_vi = EXCLUDED.aliases_vi,
  safety_label = EXCLUDED.safety_label,
  edible_whitelist = EXCLUDED.edible_whitelist,
  is_protected = EXCLUDED.is_protected,
  protected_note_vi = EXCLUDED.protected_note_vi,
  description_vi = EXCLUDED.description_vi,
  identification_traits = EXCLUDED.identification_traits,
  lookalike_warnings = EXCLUDED.lookalike_warnings,
  region_codes = EXCLUDED.region_codes,
  media = EXCLUDED.media,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;
INSERT INTO catalog_entries (
  id, entry_type, scientific_name, common_name_vi, aliases_vi,
  safety_label, edible_whitelist, is_protected, protected_note_vi,
  description_vi, identification_traits, lookalike_warnings,
  region_codes, media, status, review_level, reviewed_by, reviewed_at,
  sources, license_tag, is_quarantined, created_at, updated_at
) VALUES (
  'da_lua_thach_anh', 'natural_material', NULL, 'Đá lửa / Thạch anh cứng', ARRAY['Đá flint', 'Đá chert', 'Đá thạch anh trắng', 'Đá đánh lửa']::text[],
  'craft_only', false, false, NULL,
  'Khoáng vật chứa silica (SiO2) có độ cứng khoảng 7 trên thang Mohs (cứng hơn thép carbon thường), vết vỡ dạng vỏ sò tạo cạnh sắc nhọn. Vai trò thực địa: dùng cạnh sắc quẹt mạnh vào sống thép carbon (hoặc dao thép không gỉ cứng tuỳ loại) để bứt phoi kim loại nóng đỏ tạo tia lửa vào bùi nhùi khô. Không bao giờ dùng đá vôi mềm hoặc đá sông nhẵn bóng trơn.', '{"textureVi":"Mặt vỡ láng mờ dạng vỏ sò (conchoidal fracture), cạnh sắc như mảnh gốm; rạch thử không bị mũi thép cào trầy dễ dàng (thậm chí để lại vệt bạc của thép).","habitatVi":"Bãi đá ven suối cạn, vách đá tầng trầm tích, sườn đồi lộ đá thạch anh hoặc đá chert/flint."}'::jsonb, '[{"nameVi":"Đá vôi / Đá cuội mềm / Đá bọt","keyDifferencesVi":"Đá mềm bị cạnh dao cào ra bột trắng và KHÔNG tạo được tia lửa khi quẹt thép.","toxicitySummaryVi":"Nguy cơ mảnh đá văng vào mắt khi đập ghè tạo cạnh sắc — luôn quay mặt đi hoặc đeo kính bảo hộ."}]'::jsonb,
  ARRAY['tay_bac', 'dong_bac', 'bac_trung_bo_truong_son', 'tay_nguyen', 'dong_nam_bo']::text[], '[]'::jsonb, 'approved', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-19T14:40:00Z',
  '[{"title":"US Army Survival Manual FM 21-76 (Firecraft — Flint and Steel)","author":"U.S. Department of the Army","url":"https://en.wikipedia.org/wiki/Flint","licenseTag":"CC0","accessedAt":"2026-12-19"},{"title":"Wikimedia Commons / Wikipedia — Flint & Chert","author":"Wikimedia Contributors","url":"https://en.wikipedia.org/wiki/Chert","licenseTag":"CC-BY-SA","accessedAt":"2026-12-19"}]'::jsonb, 'self-authored', false, '2026-12-19T14:40:00Z', '2026-12-19T14:40:00Z'
)
ON CONFLICT (id) DO UPDATE SET
  entry_type = EXCLUDED.entry_type,
  scientific_name = EXCLUDED.scientific_name,
  common_name_vi = EXCLUDED.common_name_vi,
  aliases_vi = EXCLUDED.aliases_vi,
  safety_label = EXCLUDED.safety_label,
  edible_whitelist = EXCLUDED.edible_whitelist,
  is_protected = EXCLUDED.is_protected,
  protected_note_vi = EXCLUDED.protected_note_vi,
  description_vi = EXCLUDED.description_vi,
  identification_traits = EXCLUDED.identification_traits,
  lookalike_warnings = EXCLUDED.lookalike_warnings,
  region_codes = EXCLUDED.region_codes,
  media = EXCLUDED.media,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;
INSERT INTO catalog_entries (
  id, entry_type, scientific_name, common_name_vi, aliases_vi,
  safety_label, edible_whitelist, is_protected, protected_note_vi,
  description_vi, identification_traits, lookalike_warnings,
  region_codes, media, status, review_level, reviewed_by, reviewed_at,
  sources, license_tag, is_quarantined, created_at, updated_at
) VALUES (
  'than_cui_rung', 'natural_material', NULL, 'Than củi rừng', ARRAY['Than gỗ', 'Than sạch lọc nước', 'Charcoal']::text[],
  'craft_only', false, false, NULL,
  'Gỗ cứng không độc (tre, gáo dừa, ổi, nhãn...) đã đốt cháy hoàn toàn trong điều kiện thiếu oxy và để nguội kiệt, bẻ giòn đen tuyền không còn mùi khói nhựa. Vai trò thực địa: đập vụn làm tầng hấp phụ mùi/tạp chất hữu cơ trong bộ lọc nước thô 3 tầng (KHÔNG thay thế đun sôi tiệt trùng!), hoặc pha bột làm keo nhựa thông.', '{"textureVi":"Màu đen tuyền đồng nhất, rất nhẹ và xốp rỗng, bẻ nghe tiếng giòn đanh, chà ra tay bột đen mịn không nhờn dầu.","odorVi":"Gần như KHÔNG mùi (nếu còn mùi nhựa hăng hoặc khói dầu là chưa cháy kiệt hoặc từ gỗ nhựa độc).","habitatVi":"Thu từ bếp lửa củi gỗ cứng sạch đã tắt nguội hoàn toàn tại khu trại."}'::jsonb, '[{"nameVi":"Than công nghiệp / Than củi từ cây độc (trúc đào, lá ngón, gỗ sơn)","keyDifferencesVi":"Than viên ép công nghiệp có phụ gia kết dính; gỗ cây độc khi đốt vẫn có thể tồn dư hợp chất độc hại trong tro than.","toxicitySummaryVi":"CHỈ dùng than từ gỗ không độc tự nhiên; mọi nước qua tầng lọc than VẪN PHẢI đun sôi kỹ trong ca inox."}]'::jsonb,
  ARRAY['tay_bac', 'dong_bac', 'bac_trung_bo_truong_son', 'tay_nguyen', 'dong_nam_bo', 'ngap_man_tram_nam_bo']::text[], '[]'::jsonb, 'approved', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-19T14:40:00Z',
  '[{"title":"US Army Survival Manual ATP 3-50.21 (Water Filtration & Charcoal)","author":"U.S. Department of the Army","url":"https://en.wikipedia.org/wiki/Biochar","licenseTag":"CC0","accessedAt":"2026-12-19"},{"title":"Wikipedia — Charcoal","author":"Wikimedia Contributors","url":"https://en.wikipedia.org/wiki/Charcoal","licenseTag":"CC-BY-SA","accessedAt":"2026-12-19"}]'::jsonb, 'self-authored', false, '2026-12-19T14:40:00Z', '2026-12-19T14:40:00Z'
)
ON CONFLICT (id) DO UPDATE SET
  entry_type = EXCLUDED.entry_type,
  scientific_name = EXCLUDED.scientific_name,
  common_name_vi = EXCLUDED.common_name_vi,
  aliases_vi = EXCLUDED.aliases_vi,
  safety_label = EXCLUDED.safety_label,
  edible_whitelist = EXCLUDED.edible_whitelist,
  is_protected = EXCLUDED.is_protected,
  protected_note_vi = EXCLUDED.protected_note_vi,
  description_vi = EXCLUDED.description_vi,
  identification_traits = EXCLUDED.identification_traits,
  lookalike_warnings = EXCLUDED.lookalike_warnings,
  region_codes = EXCLUDED.region_codes,
  media = EXCLUDED.media,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;
INSERT INTO catalog_entries (
  id, entry_type, scientific_name, common_name_vi, aliases_vi,
  safety_label, edible_whitelist, is_protected, protected_note_vi,
  description_vi, identification_traits, lookalike_warnings,
  region_codes, media, status, review_level, reviewed_by, reviewed_at,
  sources, license_tag, is_quarantined, created_at, updated_at
) VALUES (
  'cat_soi_suoi', 'natural_material', NULL, 'Cát sạch & sỏi cuội suối', ARRAY['Sỏi suối', 'Cát lọc nước', 'River gravel & sand']::text[],
  'craft_only', false, false, NULL,
  'Hạt cát khoáng mịn và sỏi cuội nhỏ đã được dòng nước chảy rửa sạch bùn hữu cơ. Vai trò thực địa: xếp phân tầng (sỏi to đáy → sỏi nhỏ → cát mịn) trong ống tre làm tầng lọc cơ học giữ cặn lơ lửng trước bước lọc than và bắt buộc đun sôi; cát sạch còn hỗ trợ cọ rửa dầu mỡ bám ca inox.', '{"textureVi":"Hạt sỏi tròn cạnh không sắc bén, màu xám nâu/trắng tự nhiên; cát rời rạc ít bết dính bùn, rửa nhanh trong nước.","odorVi":"Không có mùi bùn thối, xăng dầu hay tảo tanh hôi.","habitatVi":"Bãi bồi, lòng khe suối nước chảy trong vùng đồi núi và trung du."}'::jsonb, '[{"nameVi":"Bùn cát đọng vùng nước tù / Đất phèn hạ lưu","keyDifferencesVi":"Cát bùn nước tù bám mùi tanh hôi, lắng chậm và dễ chứa kim loại nặng, phân gia súc hoặc ký sinh trùng.","toxicitySummaryVi":"Lọc cơ học cát–sỏi KHÔNG diệt được vi khuẩn/virus; BẮT BUỘC đun sôi nước tối thiểu 1–3 phút trước khi uống."}]'::jsonb,
  ARRAY['tay_bac', 'dong_bac', 'bac_trung_bo_truong_son', 'tay_nguyen', 'dong_nam_bo']::text[], '[]'::jsonb, 'approved', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-19T14:40:00Z',
  '[{"title":"US Army Survival Manual ATP 3-50.21 (Improvised Sand/Gravel Filter)","author":"U.S. Department of the Army","url":"https://en.wikipedia.org/wiki/Slow_sand_filter","licenseTag":"CC0","accessedAt":"2026-12-19"},{"title":"Wikipedia — Gravel","author":"Wikimedia Contributors","url":"https://en.wikipedia.org/wiki/Gravel","licenseTag":"CC-BY-SA","accessedAt":"2026-12-19"}]'::jsonb, 'self-authored', false, '2026-12-19T14:40:00Z', '2026-12-19T14:40:00Z'
)
ON CONFLICT (id) DO UPDATE SET
  entry_type = EXCLUDED.entry_type,
  scientific_name = EXCLUDED.scientific_name,
  common_name_vi = EXCLUDED.common_name_vi,
  aliases_vi = EXCLUDED.aliases_vi,
  safety_label = EXCLUDED.safety_label,
  edible_whitelist = EXCLUDED.edible_whitelist,
  is_protected = EXCLUDED.is_protected,
  protected_note_vi = EXCLUDED.protected_note_vi,
  description_vi = EXCLUDED.description_vi,
  identification_traits = EXCLUDED.identification_traits,
  lookalike_warnings = EXCLUDED.lookalike_warnings,
  region_codes = EXCLUDED.region_codes,
  media = EXCLUDED.media,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;
INSERT INTO catalog_entries (
  id, entry_type, scientific_name, common_name_vi, aliases_vi,
  safety_label, edible_whitelist, is_protected, protected_note_vi,
  description_vi, identification_traits, lookalike_warnings,
  region_codes, media, status, review_level, reviewed_by, reviewed_at,
  sources, license_tag, is_quarantined, created_at, updated_at
) VALUES (
  'dat_set_tu_nhien', 'natural_material', NULL, 'Đất sét dẻo tự nhiên', ARRAY['Đất thịt dẻo', 'Đất sét ven suối', 'Clay']::text[],
  'craft_only', false, false, NULL,
  'Loại đất hạt siêu mịn giàu khoáng sét (màu vàng nâu, đỏ bazan hoặc xám xanh) có độ dẻo cao khi ẩm. Ghi chú chế tạo (không gắn thẻ canonical thực phẩm/nhóm vật liệu chưa có trong từ vựng chuẩn): dùng đắp bếp lò dã chiến kín gió, trám khe cách nhiệt quanh bếp hố Dakota, hoặc bọc ẩm nướng vùi tro (luôn lót lá gói an toàn ở lớp trong).', '{"textureVi":"Khi ẩm vê giữa ngón tay có thể cuộn thành sợi dài mịn không nứt gãy vụn (khác hẳn đất cát tơi); dính tay khi ướt, cứng chặt khi phơi khô.","odorVi":"Có mùi đất ẩm đặc trưng (geosmin) sạch, không có mùi rác thối hay hoá chất.","habitatVi":"Vách đất bờ suối cắt sâu, ta luy đường rừng ẩm, lòng mương đất vùng đồi và đồng bằng."}'::jsonb, '[{"nameVi":"Bùn ô nhiễm / Đất lẫn chất thải động vật hoặc hoá chất","keyDifferencesVi":"Bùn đen hôi nhớt không kết dính thành cuộn dẻo chắc và chứa mầm bệnh cao.","toxicitySummaryVi":"Không dùng đất sét trực tiếp chạm vào thức ăn; luôn rửa sạch tay trước khi chế biến."}]'::jsonb,
  ARRAY['tay_bac', 'dong_bac', 'bac_trung_bo_truong_son', 'tay_nguyen', 'dong_nam_bo', 'ngap_man_tram_nam_bo']::text[], '[]'::jsonb, 'approved', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-19T14:40:00Z',
  '[{"title":"Bushcraft 101 — Natural Materials & Campfire Construction","author":"Dave Canterbury","url":"https://en.wikipedia.org/wiki/Clay","licenseTag":"academic-only","accessedAt":"2026-12-19"},{"title":"Wikipedia — Clay (Physical Properties)","author":"Wikimedia Contributors","url":"https://en.wikipedia.org/wiki/Clay","licenseTag":"CC-BY-SA","accessedAt":"2026-12-19"}]'::jsonb, 'self-authored', false, '2026-12-19T14:40:00Z', '2026-12-19T14:40:00Z'
)
ON CONFLICT (id) DO UPDATE SET
  entry_type = EXCLUDED.entry_type,
  scientific_name = EXCLUDED.scientific_name,
  common_name_vi = EXCLUDED.common_name_vi,
  aliases_vi = EXCLUDED.aliases_vi,
  safety_label = EXCLUDED.safety_label,
  edible_whitelist = EXCLUDED.edible_whitelist,
  is_protected = EXCLUDED.is_protected,
  protected_note_vi = EXCLUDED.protected_note_vi,
  description_vi = EXCLUDED.description_vi,
  identification_traits = EXCLUDED.identification_traits,
  lookalike_warnings = EXCLUDED.lookalike_warnings,
  region_codes = EXCLUDED.region_codes,
  media = EXCLUDED.media,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;
INSERT INTO catalog_entries (
  id, entry_type, scientific_name, common_name_vi, aliases_vi,
  safety_label, edible_whitelist, is_protected, protected_note_vi,
  description_vi, identification_traits, lookalike_warnings,
  region_codes, media, status, review_level, reviewed_by, reviewed_at,
  sources, license_tag, is_quarantined, created_at, updated_at
) VALUES (
  'nhua_thong_kho', 'natural_material', NULL, 'Nhựa thông khô', ARRAY['Nhựa cây khô', 'Tùng hương', 'Pine resin']::text[],
  'craft_only', false, false, NULL,
  'Khối nhựa hổ phách hoặc vàng nâu đông đặc rỉ tự nhiên trên vết nứt vỏ thân/cành gãy của cây thông hoặc cây họ Dầu. Vai trò thực địa: làm mồi bắt lửa siêu bền kể cả khi trời ẩm mưa, bện đuốc đi đêm và nấu chảy gián tiếp pha bột than củi làm keo trám chống thấm (pine pitch glue). CHỈ thu nhặt nhựa khô rỉ sẵn, không đẽo cây sống.', '{"sapResinVi":"Khối nhựa trong mờ màu vàng mật ong đến nâu hổ phách, cứng giòn ngoài trời lạnh nhưng chảy dẻo dính khi gặp nhiệt.","odorVi":"Mùi nhựa thông thơm hắc nồng đặc trưng (terpene).","textureVi":"Bề mặt bóng như hổ phách, bám dính rất chặt khi ấm.","habitatVi":"Rừng thông ba lá cao nguyên Tây Nguyên, vùng núi Đông Bắc – Tây Bắc và rừng họ Dầu."}'::jsonb, '[{"nameVi":"Nhựa mủ trắng cây độc (Trúc đào, Mướp xác, Xương rồng)","scientificName":"Nerium oleander","keyDifferencesVi":"Nhựa thông màu vàng hổ phách thơm mùi thông; nhựa mủ trắng sữa chảy lỏng từ cây độc gây bỏng da và ngộ độc tim mạch cực nguy hiểm.","toxicitySummaryVi":"Cẩn trọng bỏng nặng khi đun chảy nhựa nóng (nhựa dễ bắt cháy bùng, dùng que gắp xa mặt). Gọi 112 nếu bỏng/ngộ độc.","relatedEntryId":"nerium_oleander"}]'::jsonb,
  ARRAY['tay_bac', 'dong_bac', 'bac_trung_bo_truong_son', 'tay_nguyen', 'dong_nam_bo']::text[], '[]'::jsonb, 'approved', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-19T14:40:00Z',
  '[{"title":"Bushcraft 101 — Pine Pitch Glue & Fire Resins","author":"Dave Canterbury","url":"https://en.wikipedia.org/wiki/Rosin","licenseTag":"academic-only","accessedAt":"2026-12-19"},{"title":"Wikipedia — Resin (Natural Plant Resins)","author":"Wikimedia Contributors","url":"https://en.wikipedia.org/wiki/Resin","licenseTag":"CC-BY-SA","accessedAt":"2026-12-19"}]'::jsonb, 'self-authored', false, '2026-12-19T14:40:00Z', '2026-12-19T14:40:00Z'
)
ON CONFLICT (id) DO UPDATE SET
  entry_type = EXCLUDED.entry_type,
  scientific_name = EXCLUDED.scientific_name,
  common_name_vi = EXCLUDED.common_name_vi,
  aliases_vi = EXCLUDED.aliases_vi,
  safety_label = EXCLUDED.safety_label,
  edible_whitelist = EXCLUDED.edible_whitelist,
  is_protected = EXCLUDED.is_protected,
  protected_note_vi = EXCLUDED.protected_note_vi,
  description_vi = EXCLUDED.description_vi,
  identification_traits = EXCLUDED.identification_traits,
  lookalike_warnings = EXCLUDED.lookalike_warnings,
  region_codes = EXCLUDED.region_codes,
  media = EXCLUDED.media,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;
INSERT INTO catalog_entries (
  id, entry_type, scientific_name, common_name_vi, aliases_vi,
  safety_label, edible_whitelist, is_protected, protected_note_vi,
  description_vi, identification_traits, lookalike_warnings,
  region_codes, media, status, review_level, reviewed_by, reviewed_at,
  sources, license_tag, is_quarantined, created_at, updated_at
) VALUES (
  'xo_kho_bui_nhui', 'natural_material', NULL, 'Bùi nhùi xơ thực vật khô', ARRAY['Xơ khô nhóm lửa', 'Bùi nhùi rơm xơ dừa', 'Tinder']::text[],
  'craft_only', false, false, NULL,
  'Tập hợp sợi thực vật siêu mịn đã khô kiệt (xơ vỏ dừa đánh tơi, vỏ giấy tràm bong tự nhiên, bông cỏ tranh, xơ vỏ cây khô...) có diện tích tiếp xúc oxy lớn. Vai trò thực địa: làm ổ tổ chim (bird’s nest) hứng tia lửa từ đá lửa ferro rod hoặc bật lửa để bùng lên ngọn lửa mồi đầu tiên.', '{"textureVi":"Sợi mảnh tơi xốp màu nâu vàng hoặc trắng ngà, khô giòn không ẩm lạnh khi áp lên mu bàn tay hoặc má.","habitatVi":"Thu nhặt dưới tán cây, gốc bụi cỏ tranh khô, vườn dừa hoặc túi dự phòng chống ẩm của người đi rừng."}'::jsonb, '[{"nameVi":"Xơ ẩm mốc / Cỏ lá xanh còn nước","keyDifferencesVi":"Xơ ẩm sờ lạnh dính tay, chỉ tạo khói trắng khét khi châm tia lửa chứ không bắt bùng thành ngọn lửa.","toxicitySummaryVi":"Không đốt bùi nhùi từ dây/lá không rõ nguồn có nhựa độc (tránh khói trúc đào/lá ngón)."}]'::jsonb,
  ARRAY['tay_bac', 'dong_bac', 'bac_trung_bo_truong_son', 'tay_nguyen', 'dong_nam_bo', 'ngap_man_tram_nam_bo']::text[], '[]'::jsonb, 'approved', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-19T14:40:00Z',
  '[{"title":"US Army Survival Manual FM 21-76 (Tinder Selection)","author":"U.S. Department of the Army","url":"https://en.wikipedia.org/wiki/Tinder","licenseTag":"CC0","accessedAt":"2026-12-19"},{"title":"Wikipedia — Coir & Natural Tinder","author":"Wikimedia Contributors","url":"https://en.wikipedia.org/wiki/Coir","licenseTag":"CC-BY-SA","accessedAt":"2026-12-19"}]'::jsonb, 'self-authored', false, '2026-12-19T14:40:00Z', '2026-12-19T14:40:00Z'
)
ON CONFLICT (id) DO UPDATE SET
  entry_type = EXCLUDED.entry_type,
  scientific_name = EXCLUDED.scientific_name,
  common_name_vi = EXCLUDED.common_name_vi,
  aliases_vi = EXCLUDED.aliases_vi,
  safety_label = EXCLUDED.safety_label,
  edible_whitelist = EXCLUDED.edible_whitelist,
  is_protected = EXCLUDED.is_protected,
  protected_note_vi = EXCLUDED.protected_note_vi,
  description_vi = EXCLUDED.description_vi,
  identification_traits = EXCLUDED.identification_traits,
  lookalike_warnings = EXCLUDED.lookalike_warnings,
  region_codes = EXCLUDED.region_codes,
  media = EXCLUDED.media,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;
INSERT INTO catalog_entries (
  id, entry_type, scientific_name, common_name_vi, aliases_vi,
  safety_label, edible_whitelist, is_protected, protected_note_vi,
  description_vi, identification_traits, lookalike_warnings,
  region_codes, media, status, review_level, reviewed_by, reviewed_at,
  sources, license_tag, is_quarantined, created_at, updated_at
) VALUES (
  'cui_kho_nho', 'natural_material', NULL, 'Cành củi khô nhỏ mồi lửa', ARRAY['Củi mồi', 'Cành khô', 'Kindling']::text[],
  'craft_only', false, false, NULL,
  'Cành cây rụng hoặc còn treo lửng trên bụi (dead standing) có đường kính từ cỡ que tăm đến ngón tay, hoàn toàn khô ráo không mục xốp. Vai trò thực địa: làm tầng củi mồi chuyển tiếp từ bùi nhùi đang cháy sang củi chính, hoặc vót que lông vũ (feather stick) tăng khả năng bắt lửa khi trời ẩm.', '{"textureVi":"Bẻ ngang nghe tiếng \"tách\" giòn rõ, ruột gỗ sáng khô ráo (không ướt mềm hay xốp mốc mục nát).","habitatVi":"Dưới tán cây che mưa, cành khô còn mắc trên bụi cây cao hơn mặt đất ẩm."}'::jsonb, '[{"nameVi":"Cành trúc đào / Cành có nhựa trắng độc","scientificName":"Nerium oleander","keyDifferencesVi":"Luôn kiểm tra lá gốc và nhựa cây trước khi gom cành làm củi nấu nướng hoặc xiên thịt.","toxicitySummaryVi":"Không đốt cành cây độc hoặc dùng làm que xiên nướng thực phẩm. Gọi 112 nếu nghi ngộ độc khói.","relatedEntryId":"nerium_oleander"}]'::jsonb,
  ARRAY['tay_bac', 'dong_bac', 'bac_trung_bo_truong_son', 'tay_nguyen', 'dong_nam_bo', 'ngap_man_tram_nam_bo']::text[], '[]'::jsonb, 'approved', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-19T14:40:00Z',
  '[{"title":"US Army Survival Manual FM 21-76 (Kindling & Fire Building)","author":"U.S. Department of the Army","url":"https://en.wikipedia.org/wiki/Firewood","licenseTag":"CC0","accessedAt":"2026-12-19"},{"title":"Wikipedia — Firewood & Kindling","author":"Wikimedia Contributors","url":"https://en.wikipedia.org/wiki/Kindling","licenseTag":"CC-BY-SA","accessedAt":"2026-12-19"}]'::jsonb, 'self-authored', false, '2026-12-19T14:40:00Z', '2026-12-19T14:40:00Z'
)
ON CONFLICT (id) DO UPDATE SET
  entry_type = EXCLUDED.entry_type,
  scientific_name = EXCLUDED.scientific_name,
  common_name_vi = EXCLUDED.common_name_vi,
  aliases_vi = EXCLUDED.aliases_vi,
  safety_label = EXCLUDED.safety_label,
  edible_whitelist = EXCLUDED.edible_whitelist,
  is_protected = EXCLUDED.is_protected,
  protected_note_vi = EXCLUDED.protected_note_vi,
  description_vi = EXCLUDED.description_vi,
  identification_traits = EXCLUDED.identification_traits,
  lookalike_warnings = EXCLUDED.lookalike_warnings,
  region_codes = EXCLUDED.region_codes,
  media = EXCLUDED.media,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;
INSERT INTO catalog_entries (
  id, entry_type, scientific_name, common_name_vi, aliases_vi,
  safety_label, edible_whitelist, is_protected, protected_note_vi,
  description_vi, identification_traits, lookalike_warnings,
  region_codes, media, status, review_level, reviewed_by, reviewed_at,
  sources, license_tag, is_quarantined, created_at, updated_at
) VALUES (
  'ong_tre_kho', 'natural_material', NULL, 'Đoạn ống tre nứa chặt sẵn', ARRAY['Ống tre', 'Ống nứa', 'Gióng tre', 'Bamboo culm']::text[],
  'craft_only', false, false, NULL,
  'Đoạn thân tre hoặc nứa rỗng ruột có vách đốt kín tự nhiên (dùng được cả tươi xanh lẫn khô già tuỳ công thức). Vai trò thực địa: ống tươi xanh dùng nấu cơm lam/đun nước khẩn cấp; ống khô/già làm vỏ bộ lọc nước 3 tầng, bình cốc có nắp, ống thổi lửa, muôi khay, kẹp gắp than và cọc dựng khung trại.', '{"textureVi":"Hình trụ rỗng chia đốt rõ với vách ngăn đặc kín giữa các lóng; vỏ ngoài nhẵn bóng giàu silica rất cứng, sắc bén khi chẻ dọc.","habitatVi":"Rừng tre nứa, ven sông suối, bờ làng và khu trại dã ngoại khắp cả nước."}'::jsonb, '[{"nameVi":"Tre nứa khô bị kín hơi khi đưa thẳng vào lửa lớn","keyDifferencesVi":"Ống tre KHÔ đóng kín đốt có thể phát nổ bắn mảnh sắc do khí nóng giãn nở đột ngột.","toxicitySummaryVi":"Đeo găng khi chẻ dọc tránh cạnh tre cứa đứt tay; chọc thủng đốt khi đốt củi tre và chỉ dùng ống tre TƯƠI xanh khi đun nước/nấu cơm lam."}]'::jsonb,
  ARRAY['tay_bac', 'dong_bac', 'bac_trung_bo_truong_son', 'tay_nguyen', 'dong_nam_bo', 'ngap_man_tram_nam_bo']::text[], '[]'::jsonb, 'approved', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-19T14:40:00Z',
  '[{"title":"Bushcraft 101 — Bamboo Camp Containers & Tools","author":"Dave Canterbury","url":"https://en.wikipedia.org/wiki/Bamboo","licenseTag":"academic-only","accessedAt":"2026-12-19"},{"title":"Wikipedia — Bamboo (Culms & Structural Uses)","author":"Wikimedia Contributors","url":"https://en.wikipedia.org/wiki/Bamboo","licenseTag":"CC-BY-SA","accessedAt":"2026-12-19"}]'::jsonb, 'self-authored', false, '2026-12-19T14:40:00Z', '2026-12-19T14:40:00Z'
)
ON CONFLICT (id) DO UPDATE SET
  entry_type = EXCLUDED.entry_type,
  scientific_name = EXCLUDED.scientific_name,
  common_name_vi = EXCLUDED.common_name_vi,
  aliases_vi = EXCLUDED.aliases_vi,
  safety_label = EXCLUDED.safety_label,
  edible_whitelist = EXCLUDED.edible_whitelist,
  is_protected = EXCLUDED.is_protected,
  protected_note_vi = EXCLUDED.protected_note_vi,
  description_vi = EXCLUDED.description_vi,
  identification_traits = EXCLUDED.identification_traits,
  lookalike_warnings = EXCLUDED.lookalike_warnings,
  region_codes = EXCLUDED.region_codes,
  media = EXCLUDED.media,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;
INSERT INTO catalog_entries (
  id, entry_type, scientific_name, common_name_vi, aliases_vi,
  safety_label, edible_whitelist, is_protected, protected_note_vi,
  description_vi, identification_traits, lookalike_warnings,
  region_codes, media, status, review_level, reviewed_by, reviewed_at,
  sources, license_tag, is_quarantined, created_at, updated_at
) VALUES (
  'citrullus_lanatus', 'plant', 'Citrullus lanatus', 'Dưa hấu', ARRAY['Tây qua', 'Dưa đỏ']::text[],
  'safe_whitelist', true, false, NULL,
  'Dây leo thân thảo thuộc họ Bầu bí, quả lớn vỏ xanh đậm có sọc nhạt, ruột đỏ mọng nước ngọt thanh giàu nước và điện giải tự nhiên. Rất phổ biến trong sinh hoạt và dã ngoại tại Việt Nam để bổ sung nước nhanh khi thời tiết nóng.', '{"leafShapeVi":"Lá xẻ thuỳ sâu hình lông chim 3–5 thuỳ, có lông mềm thưa, màu xanh xám nhạt.","stemBarkVi":"Thân dây leo bò sát đất có cạnh mờ, phủ lông tơ ngắn và tua cuốn phân nhánh.","odorVi":"Ruột cắt mới có mùi thơm thanh mát đặc trưng, dịu ngọt, hoàn toàn không đắng hắc.","habitatVi":"Đất cát pha tơi xốp giàu nắng, ruộng bãi ven sông và vườn trồng khắp cả nước.","textureVi":"Vỏ ngoài cứng nhẵn bóng; ruột giòn xốp mọng nước, hạt đen dẹt hoặc trắng nhỏ.","tasteAndAromaVi":"Vị ngọt thanh dịu mát, nhiều nước (trên 90%), hương thơm nhẹ sảng khoái không đắng.","culinaryPrepNoteVi":"Rửa sạch vỏ ngoài bằng nước sạch trước khi bổ để tránh nhiễm bẩn từ dao; chỉ ăn phần ruột thơm ngọt, bỏ ngay nếu nếm thấy vị đắng lạ. Không dùng quả đã dập nát hoặc lên men chua."}'::jsonb, '[{"nameVi":"Quả bầu bí / dưa rừng vị đắng","scientificName":"Cucurbitaceae spp.","keyDifferencesVi":"Các giống bầu bí/dưa hoang có ruột trắng/xanh nhạt, mùi hăng và vị ĐẮNG gắt rõ rệt (chứa cucurbitacin gây ngộ độc tiêu hoá).","toxicitySummaryVi":"Độc tố cucurbitacin gây nôn mửa, đau bụng dữ dội và tiêu chảy — tuyệt đối không ăn quả có vị đắng."}]'::jsonb,
  ARRAY['tay_bac', 'dong_bac', 'bac_trung_bo_truong_son', 'tay_nguyen', 'dong_nam_bo', 'ngap_man_tram_nam_bo']::text[], '[]'::jsonb, 'approved', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-20T07:00:00Z',
  '[{"title":"Cây cỏ Việt Nam (Quyển I)","author":"Phạm Hoàng Hộ","url":"https://www.worldcat.org/title/cay-co-viet-nam/oclc/46670289","licenseTag":"academic-only","accessedAt":"2026-12-20"},{"title":"GBIF Backbone Taxonomy — Citrullus lanatus","author":"GBIF Secretariat","url":"https://www.gbif.org/species/2874621","licenseTag":"CC-BY","accessedAt":"2026-12-20"},{"title":"Useful Tropical Plants — Citrullus lanatus","author":"Ken Fern","url":"https://tropical.theferns.info/viewtropical.php?id=Citrullus+lanatus","licenseTag":"CC-BY-NC","accessedAt":"2026-12-20"}]'::jsonb, 'self-authored', false, '2026-12-20T07:00:00Z', '2026-12-20T07:00:00Z'
)
ON CONFLICT (id) DO UPDATE SET
  entry_type = EXCLUDED.entry_type,
  scientific_name = EXCLUDED.scientific_name,
  common_name_vi = EXCLUDED.common_name_vi,
  aliases_vi = EXCLUDED.aliases_vi,
  safety_label = EXCLUDED.safety_label,
  edible_whitelist = EXCLUDED.edible_whitelist,
  is_protected = EXCLUDED.is_protected,
  protected_note_vi = EXCLUDED.protected_note_vi,
  description_vi = EXCLUDED.description_vi,
  identification_traits = EXCLUDED.identification_traits,
  lookalike_warnings = EXCLUDED.lookalike_warnings,
  region_codes = EXCLUDED.region_codes,
  media = EXCLUDED.media,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;
INSERT INTO catalog_entries (
  id, entry_type, scientific_name, common_name_vi, aliases_vi,
  safety_label, edible_whitelist, is_protected, protected_note_vi,
  description_vi, identification_traits, lookalike_warnings,
  region_codes, media, status, review_level, reviewed_by, reviewed_at,
  sources, license_tag, is_quarantined, created_at, updated_at
) VALUES (
  'mangifera_indica', 'plant', 'Mangifera indica', 'Xoài', ARRAY['Cây xoài', 'Trái xoài']::text[],
  'safe_whitelist', true, false, NULL,
  'Cây gỗ lớn tán rậm xanh quanh năm, lá thuôn dài nhọn đầu có mùi nhựa thơm nhẹ đặc trưng, quả hạch hình thận/bầu dục vỏ xanh hoặc vàng chín ngọt. Quả xoài xanh có vị chua dịu dùng làm gỏi/gia vị; xoài chín giàu năng lượng.', '{"leafShapeVi":"Lá đơn thuôn mũi mác dài 15–30 cm, mép nguyên hơi gợn sóng, lá non màu đỏ nâu đồng hoặc xanh bóng.","stemBarkVi":"Thân gỗ lớn vỏ xám nâu nứt dọc thô; cuống lá và quả tiết nhựa trong mùi nhựa thông/xoài nhẹ (không có mủ trắng dày).","odorVi":"Vò lá hoặc cắt cuống quả có mùi nhựa xoài thơm đặc trưng rất dễ nhận biết.","habitatVi":"Vườn cây, ven đường làng, vùng đồi trung du và đồng bằng nắng ấm khắp Việt Nam.","textureVi":"Lá dai bóng gân phụ song song hình xương cá; thịt quả xoài chín mềm vàng, hột dẹt lớn xơ cứng.","tasteAndAromaVi":"Xoài xanh giòn chua thanh làm gia vị chấm/gỏi; xoài chín thơm nồng ngọt đậm, hậu hơi chua nhẹ.","culinaryPrepNoteVi":"Rửa sạch vỏ và gọt kỹ phần cuống chứa nhựa vì nhựa vỏ xoài có thể gây rát/dị ứng môi ở người nhạy cảm; tuyệt đối tránh nhầm với quả Mướp xác có mủ trắng sữa cực độc."}'::jsonb, '[{"nameVi":"Mướp xác (Hải đường độc)","scientificName":"Cerbera odollam","keyDifferencesVi":"Mướp xác có quả xanh hình trứng rất giống xoài non nhưng mọc dọc kênh rạch ngập lợ và BẺ CÀNH/QUẢ CÓ MỦ TRẮNG SỮA DÀY, lá dày bóng xếp chụm đầu cành không có mùi xoài.","toxicitySummaryVi":"CỰC ĐỘC (chứa cerberin gây ngừng tim) — KHÔNG chạm nhựa hoặc nếm thử quả xanh không rõ nguồn gốc.","relatedEntryId":"cerbera_odollam"}]'::jsonb,
  ARRAY['tay_bac', 'dong_bac', 'bac_trung_bo_truong_son', 'tay_nguyen', 'dong_nam_bo', 'ngap_man_tram_nam_bo']::text[], '[]'::jsonb, 'approved', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-20T07:00:00Z',
  '[{"title":"Cây cỏ Việt Nam (Quyển II)","author":"Phạm Hoàng Hộ","url":"https://www.worldcat.org/title/cay-co-viet-nam/oclc/46670289","licenseTag":"academic-only","accessedAt":"2026-12-20"},{"title":"GBIF Backbone Taxonomy — Mangifera indica","author":"GBIF Secretariat","url":"https://www.gbif.org/species/3190638","licenseTag":"CC-BY","accessedAt":"2026-12-20"},{"title":"Useful Tropical Plants — Mangifera indica","author":"Ken Fern","url":"https://tropical.theferns.info/viewtropical.php?id=Mangifera+indica","licenseTag":"CC-BY-NC","accessedAt":"2026-12-20"}]'::jsonb, 'self-authored', false, '2026-12-20T07:00:00Z', '2026-12-20T07:00:00Z'
)
ON CONFLICT (id) DO UPDATE SET
  entry_type = EXCLUDED.entry_type,
  scientific_name = EXCLUDED.scientific_name,
  common_name_vi = EXCLUDED.common_name_vi,
  aliases_vi = EXCLUDED.aliases_vi,
  safety_label = EXCLUDED.safety_label,
  edible_whitelist = EXCLUDED.edible_whitelist,
  is_protected = EXCLUDED.is_protected,
  protected_note_vi = EXCLUDED.protected_note_vi,
  description_vi = EXCLUDED.description_vi,
  identification_traits = EXCLUDED.identification_traits,
  lookalike_warnings = EXCLUDED.lookalike_warnings,
  region_codes = EXCLUDED.region_codes,
  media = EXCLUDED.media,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;
INSERT INTO catalog_entries (
  id, entry_type, scientific_name, common_name_vi, aliases_vi,
  safety_label, edible_whitelist, is_protected, protected_note_vi,
  description_vi, identification_traits, lookalike_warnings,
  region_codes, media, status, review_level, reviewed_by, reviewed_at,
  sources, license_tag, is_quarantined, created_at, updated_at
) VALUES (
  'selenicereus_undatus', 'plant', 'Selenicereus undatus', 'Thanh long', ARRAY['Thanh long ruột trắng', 'Hylocereus undatus']::text[],
  'safe_whitelist', true, false, NULL,
  'Cây họ Xương rồng thân leo 3 cạnh mọng nước có rễ bám, quả hình bầu dục vỏ hồng đỏ phủ vảy tai xanh dày, ruột trắng điểm nhiều hạt đen nhỏ li ti. Phổ biến tại Bình Thuận, Nam Bộ và trồng vườn toàn quốc.', '{"leafShapeVi":"Không có lá thật; thân biến đổi thành bản xanh 3 cạnh lượn sóng mang chùm gai nhỏ thưa.","stemBarkVi":"Thân mọng nước xanh đậm 3 cạnh có rễ khí sinh bám trụ đá hoặc thân cây.","odorVi":"Quả chín mùi dịu mát nhẹ, không hăng hoặc chua gắt.","habitatVi":"Vườn cây nắng nhiều, vùng đất cát ven biển Nam Trung Bộ và Đông/Tây Nam Bộ.","textureVi":"Vỏ dai bóc dễ dàng; ruột trắng mềm mọng nước xen hạt đen giòn nhỏ.","tasteAndAromaVi":"Vị ngọt dịu thanh mát, hơi chua nhẹ tự nhiên, giải khát tốt khi trời nóng.","culinaryPrepNoteVi":"Rửa sạch vỏ, bổ đôi hoặc bóc bỏ toàn bộ lớp vỏ hồng ngoài trước khi ăn ruột; thận trọng gai nhỏ ở mép thân khi hái quả trên giàn."}'::jsonb, '[{"nameVi":"Xương rồng cảnh có gai móc","scientificName":"Cactaceae spp.","keyDifferencesVi":"Các loài xương rồng cảnh khác có thân trụ/dẹt dày gai dài hoặc chùm gai móc li ti (glochids) bám da; không phải quả thanh long vỏ vảy tai xanh mềm.","toxicitySummaryVi":"Không dùng quả xương rồng lạ chưa xác định loài; gai nhỏ gây ngứa rát và viêm da."}]'::jsonb,
  ARRAY['bac_trung_bo_truong_son', 'tay_nguyen', 'dong_nam_bo', 'ngap_man_tram_nam_bo']::text[], '[]'::jsonb, 'approved', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-20T07:00:00Z',
  '[{"title":"Cây cỏ Việt Nam (Quyển I)","author":"Phạm Hoàng Hộ","url":"https://www.worldcat.org/title/cay-co-viet-nam/oclc/46670289","licenseTag":"academic-only","accessedAt":"2026-12-20"},{"title":"GBIF Backbone Taxonomy — Selenicereus undatus","author":"GBIF Secretariat","url":"https://www.gbif.org/species/7290935","licenseTag":"CC-BY","accessedAt":"2026-12-20"},{"title":"Useful Tropical Plants — Hylocereus undatus","author":"Ken Fern","url":"https://tropical.theferns.info/viewtropical.php?id=Hylocereus+undatus","licenseTag":"CC-BY-NC","accessedAt":"2026-12-20"}]'::jsonb, 'self-authored', false, '2026-12-20T07:00:00Z', '2026-12-20T07:00:00Z'
)
ON CONFLICT (id) DO UPDATE SET
  entry_type = EXCLUDED.entry_type,
  scientific_name = EXCLUDED.scientific_name,
  common_name_vi = EXCLUDED.common_name_vi,
  aliases_vi = EXCLUDED.aliases_vi,
  safety_label = EXCLUDED.safety_label,
  edible_whitelist = EXCLUDED.edible_whitelist,
  is_protected = EXCLUDED.is_protected,
  protected_note_vi = EXCLUDED.protected_note_vi,
  description_vi = EXCLUDED.description_vi,
  identification_traits = EXCLUDED.identification_traits,
  lookalike_warnings = EXCLUDED.lookalike_warnings,
  region_codes = EXCLUDED.region_codes,
  media = EXCLUDED.media,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;
INSERT INTO catalog_entries (
  id, entry_type, scientific_name, common_name_vi, aliases_vi,
  safety_label, edible_whitelist, is_protected, protected_note_vi,
  description_vi, identification_traits, lookalike_warnings,
  region_codes, media, status, review_level, reviewed_by, reviewed_at,
  sources, license_tag, is_quarantined, created_at, updated_at
) VALUES (
  'nephelium_lappaceum', 'plant', 'Nephelium lappaceum', 'Chôm chôm', ARRAY['Chôm chôm nhãn', 'Chôm chôm tróc']::text[],
  'safe_whitelist', true, false, NULL,
  'Cây ăn quả nhiệt đới thân gỗ trung bình họ Bồ hòn (Sapindaceae), quả mọc thành chùm hình bầu dục vỏ đỏ tươi/vàng cam phủ nhiều râu gai mềm dài, cùi trắng trong mọng nước vị ngọt thanh.', '{"leafShapeVi":"Lá kép lông chim chẵn gồm 2–4 cặp lá chét hình thuôn bầu dục bóng, mép nguyên.","stemBarkVi":"Thân gỗ phân cành rậm tán rộng, vỏ xám nâu sần nhẹ.","odorVi":"Cùi quả thơm dịu ngọt đặc trưng của nhóm vải/chôm chôm.","habitatVi":"Vườn cây ăn quả nhiệt đới ẩm ấm miền Nam, Tây Nguyên và vùng phù sa ven sông.","textureVi":"Vỏ dai có gai mềm dài không đâm thủng da; thịt cùi giòn chắc mọng nước ôm hạt bầu dục.","tasteAndAromaVi":"Vị ngọt thanh pha chua nhẹ sảng khoái; phần hạt sống hơi chát đắng không ăn sống.","culinaryPrepNoteVi":"Rửa sạch chùm quả trước khi tách vỏ bằng tay (không dùng răng cắn vỏ để tránh bẩn miệng); chỉ ăn cùi trắng trong, bỏ vỏ và hạt."}'::jsonb, '[{"nameVi":"Thầu dầu (quả nang có gai)","scientificName":"Ricinus communis","keyDifferencesVi":"Thầu dầu là cây bụi nhỏ lá chia thuỳ răng cưa lớn hình bàn tay; quả nang 3 múi nhỏ phủ gai ngắn màu xanh/đỏ nâu chứa hạt vân cẩm thạch, KHÔNG có cùi trắng mọng nước.","toxicitySummaryVi":"CỰC ĐỘC (hạt chứa ricin gây tử vong) — KHÔNG nhầm quả có gai mọc hoang với chôm chôm.","relatedEntryId":"ricinus_communis"}]'::jsonb,
  ARRAY['tay_nguyen', 'dong_nam_bo', 'ngap_man_tram_nam_bo']::text[], '[]'::jsonb, 'approved', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-20T07:00:00Z',
  '[{"title":"Cây cỏ Việt Nam (Quyển II)","author":"Phạm Hoàng Hộ","url":"https://www.worldcat.org/title/cay-co-viet-nam/oclc/46670289","licenseTag":"academic-only","accessedAt":"2026-12-20"},{"title":"GBIF Backbone Taxonomy — Nephelium lappaceum","author":"GBIF Secretariat","url":"https://www.gbif.org/species/5421077","licenseTag":"CC-BY","accessedAt":"2026-12-20"},{"title":"Useful Tropical Plants — Nephelium lappaceum","author":"Ken Fern","url":"https://tropical.theferns.info/viewtropical.php?id=Nephelium+lappaceum","licenseTag":"CC-BY-NC","accessedAt":"2026-12-20"}]'::jsonb, 'self-authored', false, '2026-12-20T07:00:00Z', '2026-12-20T07:00:00Z'
)
ON CONFLICT (id) DO UPDATE SET
  entry_type = EXCLUDED.entry_type,
  scientific_name = EXCLUDED.scientific_name,
  common_name_vi = EXCLUDED.common_name_vi,
  aliases_vi = EXCLUDED.aliases_vi,
  safety_label = EXCLUDED.safety_label,
  edible_whitelist = EXCLUDED.edible_whitelist,
  is_protected = EXCLUDED.is_protected,
  protected_note_vi = EXCLUDED.protected_note_vi,
  description_vi = EXCLUDED.description_vi,
  identification_traits = EXCLUDED.identification_traits,
  lookalike_warnings = EXCLUDED.lookalike_warnings,
  region_codes = EXCLUDED.region_codes,
  media = EXCLUDED.media,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;
INSERT INTO catalog_entries (
  id, entry_type, scientific_name, common_name_vi, aliases_vi,
  safety_label, edible_whitelist, is_protected, protected_note_vi,
  description_vi, identification_traits, lookalike_warnings,
  region_codes, media, status, review_level, reviewed_by, reviewed_at,
  sources, license_tag, is_quarantined, created_at, updated_at
) VALUES (
  'carica_papaya', 'plant', 'Carica papaya', 'Đu đủ', ARRAY['Cà lào', 'Đu đủ chín']::text[],
  'safe_whitelist', true, false, NULL,
  'Cây thân thảo lớn mềm rỗng ruột không phân nhánh, lá cực lớn chia thuỳ sâu xếp chụm ở đỉnh thân, quả lớn mọc sát thân vỏ xanh khi non chuyển vàng cam khi chín, ruột cam đỏ ngọt mềm nhiều hạt đen.', '{"leafShapeVi":"Lá đơn rất to (30–70 cm), xẻ 7–9 thuỳ sâu hình chân vịt, cuống lá dài rỗng ruột.","stemBarkVi":"Thân thẳng không gỗ hoá nhiều, có sẹo lá rõ, tiết nhựa mủ trắng chứa enzym papain.","odorVi":"Quả chín thơm ngọt đặc trưng dịu nhẹ; nhựa xanh hơi hăng nhẹ.","habitatVi":"Vườn nhà, đất bãi ven sông, nương rẫy khắp các tỉnh Việt Nam.","textureVi":"Quả chín vỏ mỏng mềm, ruột cam đỏ mịn ít xơ, khoang giữa chứa nhiều hạt tròn đen nhớt.","tasteAndAromaVi":"Quả chín ngọt mềm thanh mát; quả xanh giòn nhạt dùng nấu chín hoặc nạo sợi.","culinaryPrepNoteVi":"Tránh để nhựa trắng của quả/thân xanh dính vào mắt hoặc vết thương hở (gây kích ứng mạnh); gọt sạch vỏ và bỏ hạt trước khi ăn."}'::jsonb, '[{"nameVi":"Thầu dầu non","scientificName":"Ricinus communis","keyDifferencesVi":"Lá thầu dầu non cũng xẻ thuỳ chân vịt nhưng mép lá có răng cưa nhọn đều, thân cứng hơn không có sẹo lá lớn dạng vòng và kết chùm quả nang có gai nhỏ thay vì quả mọng trơn bám thân.","toxicitySummaryVi":"CỰC ĐỘC (chứa ricin đặc biệt ở hạt) — kiểm tra kỹ thân sẹo lá rỗng ruột và quả mọng trơn.","relatedEntryId":"ricinus_communis"}]'::jsonb,
  ARRAY['tay_bac', 'dong_bac', 'bac_trung_bo_truong_son', 'tay_nguyen', 'dong_nam_bo', 'ngap_man_tram_nam_bo']::text[], '[]'::jsonb, 'approved', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-20T07:00:00Z',
  '[{"title":"Cây cỏ Việt Nam (Quyển I)","author":"Phạm Hoàng Hộ","url":"https://www.worldcat.org/title/cay-co-viet-nam/oclc/46670289","licenseTag":"academic-only","accessedAt":"2026-12-20"},{"title":"GBIF Backbone Taxonomy — Carica papaya","author":"GBIF Secretariat","url":"https://www.gbif.org/species/2874484","licenseTag":"CC-BY","accessedAt":"2026-12-20"},{"title":"Useful Tropical Plants — Carica papaya","author":"Ken Fern","url":"https://tropical.theferns.info/viewtropical.php?id=Carica+papaya","licenseTag":"CC-BY-NC","accessedAt":"2026-12-20"}]'::jsonb, 'self-authored', false, '2026-12-20T07:00:00Z', '2026-12-20T07:00:00Z'
)
ON CONFLICT (id) DO UPDATE SET
  entry_type = EXCLUDED.entry_type,
  scientific_name = EXCLUDED.scientific_name,
  common_name_vi = EXCLUDED.common_name_vi,
  aliases_vi = EXCLUDED.aliases_vi,
  safety_label = EXCLUDED.safety_label,
  edible_whitelist = EXCLUDED.edible_whitelist,
  is_protected = EXCLUDED.is_protected,
  protected_note_vi = EXCLUDED.protected_note_vi,
  description_vi = EXCLUDED.description_vi,
  identification_traits = EXCLUDED.identification_traits,
  lookalike_warnings = EXCLUDED.lookalike_warnings,
  region_codes = EXCLUDED.region_codes,
  media = EXCLUDED.media,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;
INSERT INTO catalog_entries (
  id, entry_type, scientific_name, common_name_vi, aliases_vi,
  safety_label, edible_whitelist, is_protected, protected_note_vi,
  description_vi, identification_traits, lookalike_warnings,
  region_codes, media, status, review_level, reviewed_by, reviewed_at,
  sources, license_tag, is_quarantined, created_at, updated_at
) VALUES (
  'litchi_chinensis', 'plant', 'Litchi chinensis', 'Vải thiều', ARRAY['Cây vải', 'Lệ chi']::text[],
  'safe_whitelist', true, false, NULL,
  'Cây gỗ lớn họ Bồ hòn (Sapindaceae), quả tròn mọc thành chùm vỏ đỏ hồng sần gai thấp đều, cùi trắng trong mọng nước vị ngọt thơm nồng rất đặc trưng vùng trung du và đồng bằng Bắc Bộ.', '{"leafShapeVi":"Lá kép lông chim chẵn gồm 2–4 cặp lá chét hình mác thuôn dài bóng mượt, xanh đậm.","stemBarkVi":"Thân gỗ phân tán tròn dày, vỏ màu nâu xám nứt nhẹ.","odorVi":"Cùi quả chín có mùi thơm hoa ngọt đậm đặc trưng của vải thiều.","habitatVi":"Vùng đồi trung du Bắc Bộ (Bắc Giang, Hải Dương), vườn cây cả nước.","textureVi":"Vỏ giòn mỏng màu đỏ hồng có gai tù nhỏ; cùi trắng mềm mọng ôm hạt nâu bóng.","tasteAndAromaVi":"Vị ngọt đậm thơm hương mật, hậu mát.","culinaryPrepNoteVi":"Chỉ ăn quả đã CHÍN đỏ khi không quá đói bụng; không ăn quả vải xanh/non và tuyệt đối bỏ vỏ, bỏ hạt."}'::jsonb, '[{"nameVi":"Quả vải xanh / chưa chín","scientificName":"Litchi chinensis (unripe)","keyDifferencesVi":"Vải xanh hoặc non còn vỏ xanh/hồng nhạt, cùi cứng vị chua chát chứa nồng độ cao hypoglycin A / MCPG.","toxicitySummaryVi":"Không ăn vải xanh/non đặc biệt khi bụng đói (nguy cơ hạ đường huyết cấp ở trẻ nhỏ)."}]'::jsonb,
  ARRAY['tay_bac', 'dong_bac', 'bac_trung_bo_truong_son', 'tay_nguyen']::text[], '[]'::jsonb, 'approved', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-20T07:00:00Z',
  '[{"title":"Cây cỏ Việt Nam (Quyển II)","author":"Phạm Hoàng Hộ","url":"https://www.worldcat.org/title/cay-co-viet-nam/oclc/46670289","licenseTag":"academic-only","accessedAt":"2026-12-20"},{"title":"GBIF Backbone Taxonomy — Litchi chinensis","author":"GBIF Secretariat","url":"https://www.gbif.org/species/3190021","licenseTag":"CC-BY","accessedAt":"2026-12-20"},{"title":"Useful Tropical Plants — Litchi chinensis","author":"Ken Fern","url":"https://tropical.theferns.info/viewtropical.php?id=Litchi+chinensis","licenseTag":"CC-BY-NC","accessedAt":"2026-12-20"}]'::jsonb, 'self-authored', false, '2026-12-20T07:00:00Z', '2026-12-20T07:00:00Z'
)
ON CONFLICT (id) DO UPDATE SET
  entry_type = EXCLUDED.entry_type,
  scientific_name = EXCLUDED.scientific_name,
  common_name_vi = EXCLUDED.common_name_vi,
  aliases_vi = EXCLUDED.aliases_vi,
  safety_label = EXCLUDED.safety_label,
  edible_whitelist = EXCLUDED.edible_whitelist,
  is_protected = EXCLUDED.is_protected,
  protected_note_vi = EXCLUDED.protected_note_vi,
  description_vi = EXCLUDED.description_vi,
  identification_traits = EXCLUDED.identification_traits,
  lookalike_warnings = EXCLUDED.lookalike_warnings,
  region_codes = EXCLUDED.region_codes,
  media = EXCLUDED.media,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;
INSERT INTO catalog_entries (
  id, entry_type, scientific_name, common_name_vi, aliases_vi,
  safety_label, edible_whitelist, is_protected, protected_note_vi,
  description_vi, identification_traits, lookalike_warnings,
  region_codes, media, status, review_level, reviewed_by, reviewed_at,
  sources, license_tag, is_quarantined, created_at, updated_at
) VALUES (
  'citrus_maxima', 'plant', 'Citrus maxima', 'Bưởi', ARRAY['Cây bưởi', 'Bưởi da xanh', 'Bưởi diễn']::text[],
  'safe_whitelist', true, false, NULL,
  'Cây gỗ nhỏ có gai thuộc họ Cam chanh (Rutaceae), lá lớn có cánh cuống rộng hình tim rõ, quả tròn rất to vỏ dày giàu tinh dầu thơm, tép bưởi mọng nước ngọt thanh hoặc chua dịu.', '{"leafShapeVi":"Lá đơn hình bầu dục lớn dài 10–20 cm, cuống lá có cánh rộng nổi bật dạng trái tim.","stemBarkVi":"Thân gỗ nhỏ phân cành thấp, cành non đôi khi có gai nhọn dài 1–3 cm.","odorVi":"Bấm nhẹ vỏ quả hoặc vò lá toả mùi tinh dầu bưởi tươi thơm mát đặc trưng.","habitatVi":"Vườn cây gia đình, đất phù sa ven sông và trung du khắp Việt Nam.","textureVi":"Vỏ ngoài dày xốp có túi tinh dầu; lớp cùi trắng dày ôm các múi tép mọng.","tasteAndAromaVi":"Tép bưởi ngọt thanh hoặc chua nhẹ giải khát; vỏ xanh đắng cay giàu tinh dầu.","culinaryPrepNoteVi":"Rửa vỏ sạch, gọt bỏ lớp vỏ ngoài và màng lụa trắng đắng trước khi tách múi; vỏ khô phơi ráo có thể đốt tạo khói thơm xua muỗi nhẹ (để xa ngọn lửa lớn vì tinh dầu dễ bắt lửa)."}'::jsonb, '[{"nameVi":"Cam / bưởi rừng vị đắng","scientificName":"Citrus spp.","keyDifferencesVi":"Một số loài họ Cam hoang quả nhỏ hơn, vỏ sần cứng, tép khô và vị đắng gắt khó ăn.","toxicitySummaryVi":"Ít độc cấp tính nhưng vị đắng gây buồn nôn; tránh ăn quả nhỏ lạ chưa xác định loài.","relatedEntryId":"citrus_hystrix"}]'::jsonb,
  ARRAY['tay_bac', 'dong_bac', 'bac_trung_bo_truong_son', 'tay_nguyen', 'dong_nam_bo', 'ngap_man_tram_nam_bo']::text[], '[]'::jsonb, 'approved', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-20T07:00:00Z',
  '[{"title":"Cây cỏ Việt Nam (Quyển II)","author":"Phạm Hoàng Hộ","url":"https://www.worldcat.org/title/cay-co-viet-nam/oclc/46670289","licenseTag":"academic-only","accessedAt":"2026-12-20"},{"title":"GBIF Backbone Taxonomy — Citrus maxima","author":"GBIF Secretariat","url":"https://www.gbif.org/species/3190171","licenseTag":"CC-BY","accessedAt":"2026-12-20"},{"title":"Useful Tropical Plants — Citrus maxima","author":"Ken Fern","url":"https://tropical.theferns.info/viewtropical.php?id=Citrus+maxima","licenseTag":"CC-BY-NC","accessedAt":"2026-12-20"}]'::jsonb, 'self-authored', false, '2026-12-20T07:00:00Z', '2026-12-20T07:00:00Z'
)
ON CONFLICT (id) DO UPDATE SET
  entry_type = EXCLUDED.entry_type,
  scientific_name = EXCLUDED.scientific_name,
  common_name_vi = EXCLUDED.common_name_vi,
  aliases_vi = EXCLUDED.aliases_vi,
  safety_label = EXCLUDED.safety_label,
  edible_whitelist = EXCLUDED.edible_whitelist,
  is_protected = EXCLUDED.is_protected,
  protected_note_vi = EXCLUDED.protected_note_vi,
  description_vi = EXCLUDED.description_vi,
  identification_traits = EXCLUDED.identification_traits,
  lookalike_warnings = EXCLUDED.lookalike_warnings,
  region_codes = EXCLUDED.region_codes,
  media = EXCLUDED.media,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;
INSERT INTO catalog_entries (
  id, entry_type, scientific_name, common_name_vi, aliases_vi,
  safety_label, edible_whitelist, is_protected, protected_note_vi,
  description_vi, identification_traits, lookalike_warnings,
  region_codes, media, status, review_level, reviewed_by, reviewed_at,
  sources, license_tag, is_quarantined, created_at, updated_at
) VALUES (
  'citrus_aurantiifolia', 'plant', 'Citrus aurantiifolia', 'Chanh ta', ARRAY['Chanh giấy', 'Chanh chua']::text[],
  'safe_whitelist', true, false, NULL,
  'Cây bụi/gỗ nhỏ họ Cam chanh rất quen thuộc tại Việt Nam, quả nhỏ tròn vỏ mỏng xanh nhẵn mịn giàu nước cốt chua thanh làm gia vị pha chế, nước chấm và khử mùi tanh.', '{"leafShapeVi":"Lá đơn hình bầu dục nhỏ dài 5–8 cm, cánh cuống lá rất hẹp (khác lá thắt eo số 8 của chanh chúc).","stemBarkVi":"Thân gỗ nhỏ phân nhiều nhánh thấp, có gai ngắn sắc ở nách lá.","odorVi":"Vò lá hoặc bấm vỏ quả toả mùi tinh dầu chanh tươi chua sáng quen thuộc.","habitatVi":"Vườn nhà, đất tơi xốp đủ nắng trên khắp cả nước.","textureVi":"Vỏ quả mỏng NHẴN bóng (không sần sùi nhăn nheo như chanh chúc), ruột mọng nước xanh nhạt.","tasteAndAromaVi":"Vị chua gắt thanh sáng rất ít vị đắng khi vắt nhẹ, hương thơm tươi mát.","culinaryPrepNoteVi":"Rửa sạch vỏ, cắt đôi vắt nhẹ lấy nước cốt bỏ hạt; không bóp nát vỏ quá mạnh vào nước ấm để tránh đắng tinh dầu. Tránh dây nước chanh lên da rồi phơi nắng gắt (dễ sạm da quang học)."}'::jsonb, '[{"nameVi":"Chanh chúc (Chanh kaffir)","scientificName":"Citrus hystrix","keyDifferencesVi":"Chanh chúc có lá kép thắt eo rõ thành hình SỐ 8 và quả vỏ XANH ĐẬM SẦN SÙI dày cộm, mùi tinh dầu nồng gắt hơn chanh ta vỏ mỏng nhẵn.","toxicitySummaryVi":"Không độc (cũng nằm trong whitelist) nhưng khác công dụng: chanh chúc thiên về lá/vỏ tạo hương.","relatedEntryId":"citrus_hystrix"}]'::jsonb,
  ARRAY['tay_bac', 'dong_bac', 'bac_trung_bo_truong_son', 'tay_nguyen', 'dong_nam_bo', 'ngap_man_tram_nam_bo']::text[], '[]'::jsonb, 'approved', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-20T07:00:00Z',
  '[{"title":"Cây cỏ Việt Nam (Quyển II)","author":"Phạm Hoàng Hộ","url":"https://www.worldcat.org/title/cay-co-viet-nam/oclc/46670289","licenseTag":"academic-only","accessedAt":"2026-12-20"},{"title":"GBIF Backbone Taxonomy — Citrus aurantiifolia","author":"GBIF Secretariat","url":"https://www.gbif.org/species/3190159","licenseTag":"CC-BY","accessedAt":"2026-12-20"},{"title":"Useful Tropical Plants — Citrus aurantiifolia","author":"Ken Fern","url":"https://tropical.theferns.info/viewtropical.php?id=Citrus+aurantiifolia","licenseTag":"CC-BY-NC","accessedAt":"2026-12-20"}]'::jsonb, 'self-authored', false, '2026-12-20T07:00:00Z', '2026-12-20T07:00:00Z'
)
ON CONFLICT (id) DO UPDATE SET
  entry_type = EXCLUDED.entry_type,
  scientific_name = EXCLUDED.scientific_name,
  common_name_vi = EXCLUDED.common_name_vi,
  aliases_vi = EXCLUDED.aliases_vi,
  safety_label = EXCLUDED.safety_label,
  edible_whitelist = EXCLUDED.edible_whitelist,
  is_protected = EXCLUDED.is_protected,
  protected_note_vi = EXCLUDED.protected_note_vi,
  description_vi = EXCLUDED.description_vi,
  identification_traits = EXCLUDED.identification_traits,
  lookalike_warnings = EXCLUDED.lookalike_warnings,
  region_codes = EXCLUDED.region_codes,
  media = EXCLUDED.media,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;
INSERT INTO catalog_entries (
  id, entry_type, scientific_name, common_name_vi, aliases_vi,
  safety_label, edible_whitelist, is_protected, protected_note_vi,
  description_vi, identification_traits, lookalike_warnings,
  region_codes, media, status, review_level, reviewed_by, reviewed_at,
  sources, license_tag, is_quarantined, created_at, updated_at
) VALUES (
  'capsicum_frutescens', 'plant', 'Capsicum frutescens', 'Ớt hiểm', ARRAY['Ớt chỉ thiên', 'Ớt đỏ', 'Ớt xiêm']::text[],
  'safe_whitelist', true, false, NULL,
  'Cây bụi nhỏ họ Cà (Solanaceae), quả thon nhỏ mọc dựng đứng hướng lên trời, xanh khi non chuyển đỏ rực khi chín, vị cay nồng rất đặc trưng nhờ capsaicin. Dùng làm gia vị phổ biến khắp Việt Nam.', '{"leafShapeVi":"Lá đơn hình trứng nhọn đầu dài 4–8 cm, mép nguyên xanh đậm.","stemBarkVi":"Thân gỗ mềm phân nhánh rậm cao 0,5–1,2 m, cuống quả dài thanh mảnh.","odorVi":"Cắt đôi quả chín có mùi cay nồng hăng đặc trưng của ớt (capsaicin), khác hoàn toàn quả cà dại.","habitatVi":"Vườn nhà, nương rẫy vùng nắng thoáng trên toàn quốc.","textureVi":"Quả dài 2–5 cm đầu thon nhọn, vỏ bóng cứng giòn, bên trong có nhiều hạt vàng nhạt phẳng.","tasteAndAromaVi":"Vị cay nồng mạnh rõ nét, hậu thơm ấm.","culinaryPrepNoteVi":"Rửa sạch quả, đeo găng hoặc dùng dao kẹp khi thái bỏ hạt để tránh nóng rát da; tuyệt đối rửa tay kỹ bằng xà phòng trước khi chạm vào mắt/mũi. Dùng lượng nhỏ gia vị."}'::jsonb, '[{"nameVi":"Quả mọng họ Cà hoang (Lu lu đực / Cà dại)","scientificName":"Solanum nigrum","keyDifferencesVi":"Các loài cà hoang có quả TRÒN nhỏ mọc thành chùm rủ xuống (chuyển tím đen khi chín) và KHÔNG có hình thon nhọn hay mùi cay nồng đặc trưng của ớt.","toxicitySummaryVi":"Chứa solanin/glycoalkaloid gây đau bụng, chóng mặt, ngộ độc nếu ăn quả hoang không rõ loài."}]'::jsonb,
  ARRAY['tay_bac', 'dong_bac', 'bac_trung_bo_truong_son', 'tay_nguyen', 'dong_nam_bo', 'ngap_man_tram_nam_bo']::text[], '[]'::jsonb, 'approved', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-20T07:00:00Z',
  '[{"title":"Cây cỏ Việt Nam (Quyển II)","author":"Phạm Hoàng Hộ","url":"https://www.worldcat.org/title/cay-co-viet-nam/oclc/46670289","licenseTag":"academic-only","accessedAt":"2026-12-20"},{"title":"GBIF Backbone Taxonomy — Capsicum frutescens","author":"GBIF Secretariat","url":"https://www.gbif.org/species/2932945","licenseTag":"CC-BY","accessedAt":"2026-12-20"},{"title":"Useful Tropical Plants — Capsicum frutescens","author":"Ken Fern","url":"https://tropical.theferns.info/viewtropical.php?id=Capsicum+frutescens","licenseTag":"CC-BY-NC","accessedAt":"2026-12-20"}]'::jsonb, 'self-authored', false, '2026-12-20T07:00:00Z', '2026-12-20T07:00:00Z'
)
ON CONFLICT (id) DO UPDATE SET
  entry_type = EXCLUDED.entry_type,
  scientific_name = EXCLUDED.scientific_name,
  common_name_vi = EXCLUDED.common_name_vi,
  aliases_vi = EXCLUDED.aliases_vi,
  safety_label = EXCLUDED.safety_label,
  edible_whitelist = EXCLUDED.edible_whitelist,
  is_protected = EXCLUDED.is_protected,
  protected_note_vi = EXCLUDED.protected_note_vi,
  description_vi = EXCLUDED.description_vi,
  identification_traits = EXCLUDED.identification_traits,
  lookalike_warnings = EXCLUDED.lookalike_warnings,
  region_codes = EXCLUDED.region_codes,
  media = EXCLUDED.media,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;
INSERT INTO catalog_entries (
  id, entry_type, scientific_name, common_name_vi, aliases_vi,
  safety_label, edible_whitelist, is_protected, protected_note_vi,
  description_vi, identification_traits, lookalike_warnings,
  region_codes, media, status, review_level, reviewed_by, reviewed_at,
  sources, license_tag, is_quarantined, created_at, updated_at
) VALUES (
  'allium_fistulosum', 'plant', 'Allium fistulosum', 'Hành lá', ARRAY['Hành hoa', 'Hành hương', 'Hành tươi']::text[],
  'safe_whitelist', true, false, NULL,
  'Cây thảo sống thành bụi thuộc họ Hành tỏi (Amaryllidaceae), lá xanh hình ỐNG TRÒN RỖNG RUỘT (khác hẳn lá dẹt đặc của Hẹ), gốc trắng thon có rễ chùm mịn, mùi hành thơm hăng đặc trưng.', '{"leafShapeVi":"Lá hình ỐNG TRỤ TRÒN RỖNG bên trong, nhẵn xanh đậm, đầu nhọn thon.","stemBarkVi":"Bẹ gốc trắng thon dài không phình củ tròn lớn, chùm rễ sợi mảnh màu trắng nâu.","odorVi":"Bẻ hoặc vò nhẹ lá/gốc toả MÙI HÀNH cay hăng rõ rệt đặc trưng — dấu hiệu phân biệt bắt buộc.","habitatVi":"Vườn rau, đất tơi xốp đủ ẩm nắng nhẹ khắp Việt Nam.","textureVi":"Ống lá mềm giòn mọng nước, bề mặt hơi phấn mờ nhẹ.","tasteAndAromaVi":"Vị hăng cay dịu, khi nấu chín chuyển ngọt thơm đặc trưng.","culinaryPrepNoteVi":"Cắt bỏ rễ bẩn và lá úa, rửa sạch bẹ đất bằng nước an toàn rồi thái nhỏ nấu canh/xào hoặc nướng kèm; BẮT BUỘC có mùi hành rõ (không mùi là cây khác, bỏ ngay)."}'::jsonb, '[{"nameVi":"Hẹ (cùng chi Allium)","scientificName":"Allium odorum","keyDifferencesVi":"Hẹ có lá DẸT ĐẶC ruột hình dải (không rỗng ống tròn như hành lá) và mùi hẹ dịu pha tỏi khác hành lá.","toxicitySummaryVi":"Không độc (cũng nằm trong whitelist) khi đúng là chi Allium có mùi hành/tỏi rõ.","relatedEntryId":"allium_odorum"},{"nameVi":"Cây họ Thuỷ tiên / Loa kèn độc","scientificName":"Amaryllidaceae / Liliaceae","keyDifferencesVi":"Các loài cây cảnh/dại lá dài hoặc ống tương tự nhưng VÒ NÁT KHÔNG CÓ MÙI HÀNH TỎI ĐẶC TRƯNG.","toxicitySummaryVi":"Có thể chứa alkaloid độc gây nôn mửa, tiêu chảy nặng và rối loạn tim mạch."}]'::jsonb,
  ARRAY['tay_bac', 'dong_bac', 'bac_trung_bo_truong_son', 'tay_nguyen', 'dong_nam_bo', 'ngap_man_tram_nam_bo']::text[], '[]'::jsonb, 'approved', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-20T07:00:00Z',
  '[{"title":"Cây cỏ Việt Nam (Quyển III)","author":"Phạm Hoàng Hộ","url":"https://www.worldcat.org/title/cay-co-viet-nam/oclc/46670289","licenseTag":"academic-only","accessedAt":"2026-12-20"},{"title":"GBIF Backbone Taxonomy — Allium fistulosum","author":"GBIF Secretariat","url":"https://www.gbif.org/species/2857191","licenseTag":"CC-BY","accessedAt":"2026-12-20"},{"title":"Useful Tropical Plants — Allium fistulosum","author":"Ken Fern","url":"https://tropical.theferns.info/viewtropical.php?id=Allium+fistulosum","licenseTag":"CC-BY-NC","accessedAt":"2026-12-20"}]'::jsonb, 'self-authored', false, '2026-12-20T07:00:00Z', '2026-12-20T07:00:00Z'
)
ON CONFLICT (id) DO UPDATE SET
  entry_type = EXCLUDED.entry_type,
  scientific_name = EXCLUDED.scientific_name,
  common_name_vi = EXCLUDED.common_name_vi,
  aliases_vi = EXCLUDED.aliases_vi,
  safety_label = EXCLUDED.safety_label,
  edible_whitelist = EXCLUDED.edible_whitelist,
  is_protected = EXCLUDED.is_protected,
  protected_note_vi = EXCLUDED.protected_note_vi,
  description_vi = EXCLUDED.description_vi,
  identification_traits = EXCLUDED.identification_traits,
  lookalike_warnings = EXCLUDED.lookalike_warnings,
  region_codes = EXCLUDED.region_codes,
  media = EXCLUDED.media,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;

-- 5. entry_part_state_tags (124 active mappings)
INSERT INTO entry_part_state_tags (entry_id, part, state, tag_id, notes_vi)
VALUES ('cymbopogon_citratus', 'stem', 'fresh', 'gia_vi_thom_an_toan', 'Đập dập gốc sả tươi làm gia vị nấu chín sau khi hoàn tất checklist 3 bước và độ tin cậy >= 0.85.')
ON CONFLICT (entry_id, part, state, tag_id) DO UPDATE SET
  notes_vi = EXCLUDED.notes_vi;
INSERT INTO entry_part_state_tags (entry_id, part, state, tag_id, notes_vi)
VALUES ('cymbopogon_citratus', 'leaf', 'fresh', 'tinh_dau_xua_con_trung', 'Vò nhẹ lá sả đặt quanh trại hoặc ngoài quần áo (kiểm tra kích ứng da trước).')
ON CONFLICT (entry_id, part, state, tag_id) DO UPDATE SET
  notes_vi = EXCLUDED.notes_vi;
INSERT INTO entry_part_state_tags (entry_id, part, state, tag_id, notes_vi)
VALUES ('cymbopogon_citratus', 'leaf', 'dry', 'khoi_thao_moc_xua_muoi', 'Hong khói nhẹ lá sả khô ở khu vực thoáng gió bên ngoài lều.')
ON CONFLICT (entry_id, part, state, tag_id) DO UPDATE SET
  notes_vi = EXCLUDED.notes_vi;
INSERT INTO entry_part_state_tags (entry_id, part, state, tag_id, notes_vi)
VALUES ('piper_sarmentosum', 'leaf', 'fresh', 'la_goi_nuong_an_toan', 'Rửa sạch bằng nước an toàn và đối chiếu checklist 3 bước trước khi gói nướng.')
ON CONFLICT (entry_id, part, state, tag_id) DO UPDATE SET
  notes_vi = EXCLUDED.notes_vi;
INSERT INTO entry_part_state_tags (entry_id, part, state, tag_id, notes_vi)
VALUES ('piper_sarmentosum', 'leaf', 'fresh', 'gia_vi_thom_an_toan', 'Dùng lượng nhỏ làm gia vị thơm chín.')
ON CONFLICT (entry_id, part, state, tag_id) DO UPDATE SET
  notes_vi = EXCLUDED.notes_vi;
INSERT INTO entry_part_state_tags (entry_id, part, state, tag_id, notes_vi)
VALUES ('perilla_frutescens', 'leaf', 'fresh', 'gia_vi_thom_an_toan', 'Xác nhận mặt dưới tím và mùi thơm tía tô trước khi dùng.')
ON CONFLICT (entry_id, part, state, tag_id) DO UPDATE SET
  notes_vi = EXCLUDED.notes_vi;
INSERT INTO entry_part_state_tags (entry_id, part, state, tag_id, notes_vi)
VALUES ('perilla_frutescens', 'leaf', 'dry', 'khoi_thao_moc_xua_muoi', 'Đốt âm ỉ ngoài trời thoáng khí cùng củi khô.')
ON CONFLICT (entry_id, part, state, tag_id) DO UPDATE SET
  notes_vi = EXCLUDED.notes_vi;
INSERT INTO entry_part_state_tags (entry_id, part, state, tag_id, notes_vi)
VALUES ('zingiber_officinale', 'rhizome_root', 'fresh', 'gia_vi_thom_an_toan', 'Rửa sạch, gọt vỏ và kiểm tra mùi gừng cay ấm đặc trưng.')
ON CONFLICT (entry_id, part, state, tag_id) DO UPDATE SET
  notes_vi = EXCLUDED.notes_vi;
INSERT INTO entry_part_state_tags (entry_id, part, state, tag_id, notes_vi)
VALUES ('litsea_cubeba', 'fruit_seed', 'fresh', 'gia_vi_thom_an_toan', 'Quả màng tang xác nhận mùi chanh sả rõ; chỉ dùng lượng ít làm gia vị.')
ON CONFLICT (entry_id, part, state, tag_id) DO UPDATE SET
  notes_vi = EXCLUDED.notes_vi;
INSERT INTO entry_part_state_tags (entry_id, part, state, tag_id, notes_vi)
VALUES ('litsea_cubeba', 'leaf', 'fresh', 'tinh_dau_xua_con_trung', 'Vò lá để khuếch tán mùi chanh xua côn trùng ngoài trời.')
ON CONFLICT (entry_id, part, state, tag_id) DO UPDATE SET
  notes_vi = EXCLUDED.notes_vi;
INSERT INTO entry_part_state_tags (entry_id, part, state, tag_id, notes_vi)
VALUES ('eryngium_foetidum', 'leaf', 'fresh', 'gia_vi_thom_an_toan', 'Chỉ dùng khi xác nhận răng gai mềm VÀ mùi thơm ngò đặc trưng.')
ON CONFLICT (entry_id, part, state, tag_id) DO UPDATE SET
  notes_vi = EXCLUDED.notes_vi;
INSERT INTO entry_part_state_tags (entry_id, part, state, tag_id, notes_vi)
VALUES ('melaleuca_cajuputi', 'bark', 'dry', 'xo_kho_de_chay', 'Bóc nhẹ lớp vỏ giấy khô ngoài cùng đã bong tự nhiên để không làm tổn hại cây sống.')
ON CONFLICT (entry_id, part, state, tag_id) DO UPDATE SET
  notes_vi = EXCLUDED.notes_vi;
INSERT INTO entry_part_state_tags (entry_id, part, state, tag_id, notes_vi)
VALUES ('melaleuca_cajuputi', 'wood_culm', 'dry', 'go_kho_nhom_lua', 'Chỉ thu gom cành khô rụng tự nhiên.')
ON CONFLICT (entry_id, part, state, tag_id) DO UPDATE SET
  notes_vi = EXCLUDED.notes_vi;
INSERT INTO entry_part_state_tags (entry_id, part, state, tag_id, notes_vi)
VALUES ('melaleuca_cajuputi', 'leaf', 'fresh', 'tinh_dau_xua_con_trung', 'Vò lá xua muỗi ngoài trời; không uống hoặc tự chưng cất.')
ON CONFLICT (entry_id, part, state, tag_id) DO UPDATE SET
  notes_vi = EXCLUDED.notes_vi;
INSERT INTO entry_part_state_tags (entry_id, part, state, tag_id, notes_vi)
VALUES ('melaleuca_cajuputi', 'leaf', 'dry', 'khoi_thao_moc_xua_muoi', 'Đốt âm ỉ ngoài lều thông thoáng.')
ON CONFLICT (entry_id, part, state, tag_id) DO UPDATE SET
  notes_vi = EXCLUDED.notes_vi;
INSERT INTO entry_part_state_tags (entry_id, part, state, tag_id, notes_vi)
VALUES ('bambusa_blumeana', 'wood_culm', 'aged', 'ong_tre_nua', 'Cẩn thận cạnh sắc khi chẻ dọc và đeo găng bảo hộ.')
ON CONFLICT (entry_id, part, state, tag_id) DO UPDATE SET
  notes_vi = EXCLUDED.notes_vi;
INSERT INTO entry_part_state_tags (entry_id, part, state, tag_id, notes_vi)
VALUES ('bambusa_blumeana', 'wood_culm', 'dry', 'go_kho_nhom_lua', 'Lưu ý đốt tre kín khí có thể nổ nhẹ khi cháy mạnh — chẻ thủng mắt trước khi đốt.')
ON CONFLICT (entry_id, part, state, tag_id) DO UPDATE SET
  notes_vi = EXCLUDED.notes_vi;
INSERT INTO entry_part_state_tags (entry_id, part, state, tag_id, notes_vi)
VALUES ('bambusa_blumeana', 'fiber_husk', 'fresh', 'xo_soi_ben_dai', 'Vót lạt tre mỏng buộc khung lán.')
ON CONFLICT (entry_id, part, state, tag_id) DO UPDATE SET
  notes_vi = EXCLUDED.notes_vi;
INSERT INTO entry_part_state_tags (entry_id, part, state, tag_id, notes_vi)
VALUES ('cocos_nucifera', 'fiber_husk', 'dry', 'xo_kho_de_chay', 'Đánh tơi xơ dừa khô kiệt làm ổ bùi nhùi bắt tia lửa.')
ON CONFLICT (entry_id, part, state, tag_id) DO UPDATE SET
  notes_vi = EXCLUDED.notes_vi;
INSERT INTO entry_part_state_tags (entry_id, part, state, tag_id, notes_vi)
VALUES ('cocos_nucifera', 'fiber_husk', 'dry', 'xo_soi_ben_dai', 'Xoắn kép xơ dừa thành dây buộc trại chịu lực.')
ON CONFLICT (entry_id, part, state, tag_id) DO UPDATE SET
  notes_vi = EXCLUDED.notes_vi;
INSERT INTO entry_part_state_tags (entry_id, part, state, tag_id, notes_vi)
VALUES ('cocos_nucifera', 'leaf', 'dry', 'la_ban_to_che_mua', 'Đan tàu lá dừa lợp che nắng mưa.')
ON CONFLICT (entry_id, part, state, tag_id) DO UPDATE SET
  notes_vi = EXCLUDED.notes_vi;
INSERT INTO entry_part_state_tags (entry_id, part, state, tag_id, notes_vi)
VALUES ('cocos_nucifera', 'fruit_seed', 'dry', 'than_hoat_tinh_loc', 'Gáo dừa khô đốt yếm khí tạo than gáo dừa cứng phục vụ tầng lọc thô (không thay thế đun sôi).')
ON CONFLICT (entry_id, part, state, tag_id) DO UPDATE SET
  notes_vi = EXCLUDED.notes_vi;
INSERT INTO entry_part_state_tags (entry_id, part, state, tag_id, notes_vi)
VALUES ('pinus_kesiya', 'resin_sap', 'aged', 'nhua_bat_lua', 'Thu nhặt nhựa rỉ khô tự nhiên trên cành/thân đổ; không khứa vỏ cây sống.')
ON CONFLICT (entry_id, part, state, tag_id) DO UPDATE SET
  notes_vi = EXCLUDED.notes_vi;
INSERT INTO entry_part_state_tags (entry_id, part, state, tag_id, notes_vi)
VALUES ('pinus_kesiya', 'resin_sap', 'raw', 'nhua_chong_tham', 'Làm chảy gián tiếp để trám khe gỗ/tre; cẩn trọng tránh cháy lan.')
ON CONFLICT (entry_id, part, state, tag_id) DO UPDATE SET
  notes_vi = EXCLUDED.notes_vi;
INSERT INTO entry_part_state_tags (entry_id, part, state, tag_id, notes_vi)
VALUES ('pinus_kesiya', 'wood_culm', 'dry', 'go_kho_nhom_lua', 'Gỗ cành khô giàu nhựa duy trì lửa tốt trong thời tiết ẩm.')
ON CONFLICT (entry_id, part, state, tag_id) DO UPDATE SET
  notes_vi = EXCLUDED.notes_vi;
INSERT INTO entry_part_state_tags (entry_id, part, state, tag_id, notes_vi)
VALUES ('pinus_kesiya', 'leaf', 'dry', 'xo_kho_de_chay', 'Lá kim rụng khô kiệt cháy bùng nhanh khi nhóm lửa.')
ON CONFLICT (entry_id, part, state, tag_id) DO UPDATE SET
  notes_vi = EXCLUDED.notes_vi;
INSERT INTO entry_part_state_tags (entry_id, part, state, tag_id, notes_vi)
VALUES ('imperata_cylindrica', 'flower', 'dry', 'xo_kho_de_chay', 'Bông cỏ tranh khô cực nhạy tia lửa từ ferro rod.')
ON CONFLICT (entry_id, part, state, tag_id) DO UPDATE SET
  notes_vi = EXCLUDED.notes_vi;
INSERT INTO entry_part_state_tags (entry_id, part, state, tag_id, notes_vi)
VALUES ('imperata_cylindrica', 'leaf', 'dry', 'la_ban_to_che_mua', 'Bó dày làm lớp lợp mái lán hoặc lót nền cách ẩm; tránh mép lá cứa tay.')
ON CONFLICT (entry_id, part, state, tag_id) DO UPDATE SET
  notes_vi = EXCLUDED.notes_vi;
INSERT INTO entry_part_state_tags (entry_id, part, state, tag_id, notes_vi)
VALUES ('musa_balbisiana', 'leaf', 'fresh', 'la_ban_to_che_mua', 'Tàu lá rộng lợp mái dốc che mưa hoặc lót nền tạm thời.')
ON CONFLICT (entry_id, part, state, tag_id) DO UPDATE SET
  notes_vi = EXCLUDED.notes_vi;
INSERT INTO entry_part_state_tags (entry_id, part, state, tag_id, notes_vi)
VALUES ('musa_balbisiana', 'fiber_husk', 'dry', 'xo_soi_ben_dai', 'Tước sợi bẹ chuối phơi khô xoắn dây buộc nhẹ.')
ON CONFLICT (entry_id, part, state, tag_id) DO UPDATE SET
  notes_vi = EXCLUDED.notes_vi;
INSERT INTO entry_part_state_tags (entry_id, part, state, tag_id, notes_vi)
VALUES ('calamus_rudentum', 'stem', 'aged', 'day_leo_deo', 'Róc sạch gai bằng dao và găng tay dày trước khi dùng chằng buộc khung.')
ON CONFLICT (entry_id, part, state, tag_id) DO UPDATE SET
  notes_vi = EXCLUDED.notes_vi;
INSERT INTO entry_part_state_tags (entry_id, part, state, tag_id, notes_vi)
VALUES ('calamus_rudentum', 'stem', 'dry', 'xo_soi_ben_dai', 'Chẻ nan mây mỏng đan ràng buộc chắc chắn.')
ON CONFLICT (entry_id, part, state, tag_id) DO UPDATE SET
  notes_vi = EXCLUDED.notes_vi;
INSERT INTO entry_part_state_tags (entry_id, part, state, tag_id, notes_vi)
VALUES ('nypa_fruticans', 'leaf', 'dry', 'la_ban_to_che_mua', 'Tàu lá dừa nước xếp lớp chống mưa tốt.')
ON CONFLICT (entry_id, part, state, tag_id) DO UPDATE SET
  notes_vi = EXCLUDED.notes_vi;
INSERT INTO entry_part_state_tags (entry_id, part, state, tag_id, notes_vi)
VALUES ('nypa_fruticans', 'fiber_husk', 'dry', 'xo_soi_ben_dai', 'Bẹ khô tước sợi buộc vật dụng trại.')
ON CONFLICT (entry_id, part, state, tag_id) DO UPDATE SET
  notes_vi = EXCLUDED.notes_vi;
INSERT INTO entry_part_state_tags (entry_id, part, state, tag_id, notes_vi)
VALUES ('caryota_mitis', 'fiber_husk', 'dry', 'xo_kho_de_chay', 'Chỉ dùng lớp lông bẹ khô quanh thân làm bùi nhùi; đeo găng tay tránh dính dịch quả chứa tinh thể gây ngứa.')
ON CONFLICT (entry_id, part, state, tag_id) DO UPDATE SET
  notes_vi = EXCLUDED.notes_vi;
INSERT INTO entry_part_state_tags (entry_id, part, state, tag_id, notes_vi)
VALUES ('alocasia_odora', 'leaf', 'fresh', 'la_ban_to_che_mua', 'CHỈ dùng che mưa ngoài trời khi tránh bẻ dập cuống; tuyệt đối không dùng gói thức ăn hay để nhựa dính vào da/mắt.')
ON CONFLICT (entry_id, part, state, tag_id) DO UPDATE SET
  notes_vi = EXCLUDED.notes_vi;
INSERT INTO entry_part_state_tags (entry_id, part, state, tag_id, notes_vi)
VALUES ('pandanus_amaryllifolius', 'leaf', 'fresh', 'gia_vi_thom_an_toan', 'Xác nhận mép lá trơn không gai VÀ mùi thơm nếp trước khi dùng làm gia vị.')
ON CONFLICT (entry_id, part, state, tag_id) DO UPDATE SET
  notes_vi = EXCLUDED.notes_vi;
INSERT INTO entry_part_state_tags (entry_id, part, state, tag_id, notes_vi)
VALUES ('pandanus_amaryllifolius', 'leaf', 'fresh', 'la_goi_nuong_an_toan', 'Rửa sạch bằng nước an toàn, đối chiếu checklist 3 bước trước khi gói hấp/nướng.')
ON CONFLICT (entry_id, part, state, tag_id) DO UPDATE SET
  notes_vi = EXCLUDED.notes_vi;
INSERT INTO entry_part_state_tags (entry_id, part, state, tag_id, notes_vi)
VALUES ('centella_asiatica', 'leaf', 'fresh', 'gia_vi_thom_an_toan', 'Bắt buộc rửa sạch và nấu chín; đối chiếu khe khuyết hình thận khác với cỏ đồng tiền.')
ON CONFLICT (entry_id, part, state, tag_id) DO UPDATE SET
  notes_vi = EXCLUDED.notes_vi;
INSERT INTO entry_part_state_tags (entry_id, part, state, tag_id, notes_vi)
VALUES ('houttuynia_cordata', 'leaf', 'fresh', 'gia_vi_thom_an_toan', 'Xác nhận mùi tanh cá đặc trưng và rửa sạch bằng nước an toàn.')
ON CONFLICT (entry_id, part, state, tag_id) DO UPDATE SET
  notes_vi = EXCLUDED.notes_vi;
INSERT INTO entry_part_state_tags (entry_id, part, state, tag_id, notes_vi)
VALUES ('tamarindus_indica', 'fruit_seed', 'raw', 'vi_chua_tu_nhien_an_toan', 'Lấy phần cơm quả me nâu dẻo sau khi hoàn tất checklist 3 bước và độ tin cậy >= 0.85.')
ON CONFLICT (entry_id, part, state, tag_id) DO UPDATE SET
  notes_vi = EXCLUDED.notes_vi;
INSERT INTO entry_part_state_tags (entry_id, part, state, tag_id, notes_vi)
VALUES ('tamarindus_indica', 'wood_culm', 'dry', 'go_kho_nhom_lua', 'Chỉ thu gom cành khô rụng tự nhiên làm củi giữ than.')
ON CONFLICT (entry_id, part, state, tag_id) DO UPDATE SET
  notes_vi = EXCLUDED.notes_vi;
INSERT INTO entry_part_state_tags (entry_id, part, state, tag_id, notes_vi)
VALUES ('averrhoa_carambola', 'fruit_seed', 'fresh', 'vi_chua_tu_nhien_an_toan', 'Chỉ dùng tạo vị chua khi nấu chín; TUYỆT ĐỐI tránh cho người mắc bệnh thận.')
ON CONFLICT (entry_id, part, state, tag_id) DO UPDATE SET
  notes_vi = EXCLUDED.notes_vi;
INSERT INTO entry_part_state_tags (entry_id, part, state, tag_id, notes_vi)
VALUES ('averrhoa_carambola', 'wood_culm', 'dry', 'go_kho_nhom_lua', 'Thu gom cành khô rụng tự nhiên.')
ON CONFLICT (entry_id, part, state, tag_id) DO UPDATE SET
  notes_vi = EXCLUDED.notes_vi;
INSERT INTO entry_part_state_tags (entry_id, part, state, tag_id, notes_vi)
VALUES ('curcuma_longa', 'rhizome_root', 'fresh', 'gia_vi_thom_an_toan', 'Rửa sạch và kiểm tra ruột vàng cam đậm cùng mùi nghệ ấm đặc trưng.')
ON CONFLICT (entry_id, part, state, tag_id) DO UPDATE SET
  notes_vi = EXCLUDED.notes_vi;
INSERT INTO entry_part_state_tags (entry_id, part, state, tag_id, notes_vi)
VALUES ('curcuma_longa', 'leaf', 'dry', 'khoi_thao_moc_xua_muoi', 'Hong khói nhẹ ngoài trời thoáng khí.')
ON CONFLICT (entry_id, part, state, tag_id) DO UPDATE SET
  notes_vi = EXCLUDED.notes_vi;
INSERT INTO entry_part_state_tags (entry_id, part, state, tag_id, notes_vi)
VALUES ('artocarpus_heterophyllus', 'wood_culm', 'dry', 'go_kho_nhom_lua', 'Cành mít khô đượm lửa và giữ than tốt.')
ON CONFLICT (entry_id, part, state, tag_id) DO UPDATE SET
  notes_vi = EXCLUDED.notes_vi;
INSERT INTO entry_part_state_tags (entry_id, part, state, tag_id, notes_vi)
VALUES ('artocarpus_heterophyllus', 'resin_sap', 'raw', 'nhua_chong_tham', 'Nhựa mủ mít trắng dính dùng trám tạm khe gỗ/tre khô.')
ON CONFLICT (entry_id, part, state, tag_id) DO UPDATE SET
  notes_vi = EXCLUDED.notes_vi;
INSERT INTO entry_part_state_tags (entry_id, part, state, tag_id, notes_vi)
VALUES ('artocarpus_heterophyllus', 'leaf', 'dry', 'xo_kho_de_chay', 'Lá khô rụng dùng nhóm lửa mồi ban đầu.')
ON CONFLICT (entry_id, part, state, tag_id) DO UPDATE SET
  notes_vi = EXCLUDED.notes_vi;
INSERT INTO entry_part_state_tags (entry_id, part, state, tag_id, notes_vi)
VALUES ('areca_catechu', 'leaf', 'dry', 'la_ban_to_che_mua', 'Bẹ cau rụng rộng và dai dùng che mưa hoặc lót nền cách ẩm.')
ON CONFLICT (entry_id, part, state, tag_id) DO UPDATE SET
  notes_vi = EXCLUDED.notes_vi;
INSERT INTO entry_part_state_tags (entry_id, part, state, tag_id, notes_vi)
VALUES ('areca_catechu', 'fiber_husk', 'dry', 'xo_kho_de_chay', 'Xơ vỏ quả cau khô đánh tơi làm bùi nhùi bắt tia lửa.')
ON CONFLICT (entry_id, part, state, tag_id) DO UPDATE SET
  notes_vi = EXCLUDED.notes_vi;
INSERT INTO entry_part_state_tags (entry_id, part, state, tag_id, notes_vi)
VALUES ('areca_catechu', 'fiber_husk', 'dry', 'xo_soi_ben_dai', 'Tước sợi bẹ cau và vỏ quả khô xoắn dây buộc tạm.')
ON CONFLICT (entry_id, part, state, tag_id) DO UPDATE SET
  notes_vi = EXCLUDED.notes_vi;
INSERT INTO entry_part_state_tags (entry_id, part, state, tag_id, notes_vi)
VALUES ('clitoria_ternatea', 'stem', 'dry', 'day_leo_deo', 'Chỉ dùng thân leo già khô buộc nhẹ; tránh ăn hạt và rễ.')
ON CONFLICT (entry_id, part, state, tag_id) DO UPDATE SET
  notes_vi = EXCLUDED.notes_vi;
INSERT INTO entry_part_state_tags (entry_id, part, state, tag_id, notes_vi)
VALUES ('terminalia_catappa', 'leaf', 'fresh', 'la_ban_to_che_mua', 'Tàu lá bàng to rộng dùng lót/che mưa tạm ngoài trời.')
ON CONFLICT (entry_id, part, state, tag_id) DO UPDATE SET
  notes_vi = EXCLUDED.notes_vi;
INSERT INTO entry_part_state_tags (entry_id, part, state, tag_id, notes_vi)
VALUES ('terminalia_catappa', 'leaf', 'dry', 'xo_kho_de_chay', 'Lá bàng khô giòn dễ bắt lửa khi vò vụn.')
ON CONFLICT (entry_id, part, state, tag_id) DO UPDATE SET
  notes_vi = EXCLUDED.notes_vi;
INSERT INTO entry_part_state_tags (entry_id, part, state, tag_id, notes_vi)
VALUES ('terminalia_catappa', 'wood_culm', 'dry', 'go_kho_nhom_lua', 'Thu gom cành khô rụng tự nhiên.')
ON CONFLICT (entry_id, part, state, tag_id) DO UPDATE SET
  notes_vi = EXCLUDED.notes_vi;
INSERT INTO entry_part_state_tags (entry_id, part, state, tag_id, notes_vi)
VALUES ('mimosa_pudica', 'stem', 'dry', 'go_kho_nhom_lua', 'Chỉ dùng cành khô làm củi mồi nhỏ; đeo găng tay tránh gai nhỏ và tuyệt đối không ăn.')
ON CONFLICT (entry_id, part, state, tag_id) DO UPDATE SET
  notes_vi = EXCLUDED.notes_vi;
INSERT INTO entry_part_state_tags (entry_id, part, state, tag_id, notes_vi)
VALUES ('lantana_camara', 'leaf', 'dry', 'khoi_thao_moc_xua_muoi', 'CHỈ hong khói nhẹ nơi thoáng gió ngoài lều; cấm ăn uống do lá/quả xanh có độc tố lantadene.')
ON CONFLICT (entry_id, part, state, tag_id) DO UPDATE SET
  notes_vi = EXCLUDED.notes_vi;
INSERT INTO entry_part_state_tags (entry_id, part, state, tag_id, notes_vi)
VALUES ('ocimum_gratissimum', 'leaf', 'fresh', 'gia_vi_thom_an_toan', 'Xác nhận thân vuông, lá đối có lông mịn và mùi thơm hương nhu/đinh hương trước khi dùng lượng nhỏ.')
ON CONFLICT (entry_id, part, state, tag_id) DO UPDATE SET
  notes_vi = EXCLUDED.notes_vi;
INSERT INTO entry_part_state_tags (entry_id, part, state, tag_id, notes_vi)
VALUES ('ocimum_gratissimum', 'leaf', 'fresh', 'tinh_dau_xua_con_trung', 'Vò lá để xua muỗi ngoài trời; không tự chưng cất uống.')
ON CONFLICT (entry_id, part, state, tag_id) DO UPDATE SET
  notes_vi = EXCLUDED.notes_vi;
INSERT INTO entry_part_state_tags (entry_id, part, state, tag_id, notes_vi)
VALUES ('ocimum_gratissimum', 'leaf', 'dry', 'khoi_thao_moc_xua_muoi', 'Đốt âm ỉ ngoài trời thông thoáng.')
ON CONFLICT (entry_id, part, state, tag_id) DO UPDATE SET
  notes_vi = EXCLUDED.notes_vi;
INSERT INTO entry_part_state_tags (entry_id, part, state, tag_id, notes_vi)
VALUES ('alpinia_galanga', 'rhizome_root', 'fresh', 'gia_vi_thom_an_toan', 'Rửa sạch, kiểm tra thân rễ chắc màu trắng ngà/hồng nhạt và mùi riềng đặc trưng.')
ON CONFLICT (entry_id, part, state, tag_id) DO UPDATE SET
  notes_vi = EXCLUDED.notes_vi;
INSERT INTO entry_part_state_tags (entry_id, part, state, tag_id, notes_vi)
VALUES ('morinda_citrifolia', 'leaf', 'fresh', 'la_ban_to_che_mua', 'Lá bản lớn bóng dùng lót nền hoặc che mưa tạm ngoài trời.')
ON CONFLICT (entry_id, part, state, tag_id) DO UPDATE SET
  notes_vi = EXCLUDED.notes_vi;
INSERT INTO entry_part_state_tags (entry_id, part, state, tag_id, notes_vi)
VALUES ('morinda_citrifolia', 'wood_culm', 'dry', 'go_kho_nhom_lua', 'Thu gom cành khô rụng tự nhiên.')
ON CONFLICT (entry_id, part, state, tag_id) DO UPDATE SET
  notes_vi = EXCLUDED.notes_vi;
INSERT INTO entry_part_state_tags (entry_id, part, state, tag_id, notes_vi)
VALUES ('piper_betle', 'leaf', 'fresh', 'tinh_dau_xua_con_trung', 'Vò lá trầu cay xua côn trùng ngoài trời; không nhai/ăn lá hoang.')
ON CONFLICT (entry_id, part, state, tag_id) DO UPDATE SET
  notes_vi = EXCLUDED.notes_vi;
INSERT INTO entry_part_state_tags (entry_id, part, state, tag_id, notes_vi)
VALUES ('piper_betle', 'leaf', 'dry', 'khoi_thao_moc_xua_muoi', 'Hong khói nhẹ ngoài trời thoáng gió.')
ON CONFLICT (entry_id, part, state, tag_id) DO UPDATE SET
  notes_vi = EXCLUDED.notes_vi;
INSERT INTO entry_part_state_tags (entry_id, part, state, tag_id, notes_vi)
VALUES ('piper_betle', 'stem', 'dry', 'day_leo_deo', 'Chỉ dùng dây già khô buộc nhẹ tạm thời.')
ON CONFLICT (entry_id, part, state, tag_id) DO UPDATE SET
  notes_vi = EXCLUDED.notes_vi;
INSERT INTO entry_part_state_tags (entry_id, part, state, tag_id, notes_vi)
VALUES ('psidium_guajava', 'wood_culm', 'dry', 'go_kho_nhom_lua', 'Cành ổi khô chắc, cháy bền và giữ than rất tốt.')
ON CONFLICT (entry_id, part, state, tag_id) DO UPDATE SET
  notes_vi = EXCLUDED.notes_vi;
INSERT INTO entry_part_state_tags (entry_id, part, state, tag_id, notes_vi)
VALUES ('psidium_guajava', 'leaf', 'dry', 'khoi_thao_moc_xua_muoi', 'Lá khô tạo khói nhẹ ngoài trời.')
ON CONFLICT (entry_id, part, state, tag_id) DO UPDATE SET
  notes_vi = EXCLUDED.notes_vi;
INSERT INTO entry_part_state_tags (entry_id, part, state, tag_id, notes_vi)
VALUES ('hibiscus_rosa_sinensis', 'bark', 'dry', 'xo_soi_ben_dai', 'Tước sợi libe vỏ cành tỉa khô để xoắn dây buộc bền dai.')
ON CONFLICT (entry_id, part, state, tag_id) DO UPDATE SET
  notes_vi = EXCLUDED.notes_vi;
INSERT INTO entry_part_state_tags (entry_id, part, state, tag_id, notes_vi)
VALUES ('hibiscus_rosa_sinensis', 'bark', 'dry', 'xo_kho_de_chay', 'Đánh tơi xơ vỏ khô làm bùi nhùi bắt tia lửa.')
ON CONFLICT (entry_id, part, state, tag_id) DO UPDATE SET
  notes_vi = EXCLUDED.notes_vi;
INSERT INTO entry_part_state_tags (entry_id, part, state, tag_id, notes_vi)
VALUES ('boehmeria_nivea', 'bark', 'dry', 'xo_soi_ben_dai', 'Sợi vỏ thân cây gai (ramie) cực dai để bện dây chịu lực thực địa.')
ON CONFLICT (entry_id, part, state, tag_id) DO UPDATE SET
  notes_vi = EXCLUDED.notes_vi;
INSERT INTO entry_part_state_tags (entry_id, part, state, tag_id, notes_vi)
VALUES ('boehmeria_nivea', 'bark', 'dry', 'xo_kho_de_chay', 'Sợi khô tơi mịn bắt lửa tốt.')
ON CONFLICT (entry_id, part, state, tag_id) DO UPDATE SET
  notes_vi = EXCLUDED.notes_vi;
INSERT INTO entry_part_state_tags (entry_id, part, state, tag_id, notes_vi)
VALUES ('dipterocarpus_alatus', 'resin_sap', 'aged', 'nhua_bat_lua', 'CHỈ nhặt nhựa rỉ khô tự nhiên trên cành/thân đổ; không khứa vỏ cây sống.')
ON CONFLICT (entry_id, part, state, tag_id) DO UPDATE SET
  notes_vi = EXCLUDED.notes_vi;
INSERT INTO entry_part_state_tags (entry_id, part, state, tag_id, notes_vi)
VALUES ('dipterocarpus_alatus', 'resin_sap', 'raw', 'nhua_chong_tham', 'Trám khe gỗ/tre khô; chú ý khói đen và nguy cơ cháy lan.')
ON CONFLICT (entry_id, part, state, tag_id) DO UPDATE SET
  notes_vi = EXCLUDED.notes_vi;
INSERT INTO entry_part_state_tags (entry_id, part, state, tag_id, notes_vi)
VALUES ('dipterocarpus_alatus', 'wood_culm', 'dry', 'go_kho_nhom_lua', 'Cành khô rụng giàu nhựa giữ lửa lâu.')
ON CONFLICT (entry_id, part, state, tag_id) DO UPDATE SET
  notes_vi = EXCLUDED.notes_vi;
INSERT INTO entry_part_state_tags (entry_id, part, state, tag_id, notes_vi)
VALUES ('eucalyptus_camaldulensis', 'bark', 'dry', 'xo_kho_de_chay', 'Nhặt dải vỏ bong khô tự nhiên làm bùi nhùi nhóm lửa.')
ON CONFLICT (entry_id, part, state, tag_id) DO UPDATE SET
  notes_vi = EXCLUDED.notes_vi;
INSERT INTO entry_part_state_tags (entry_id, part, state, tag_id, notes_vi)
VALUES ('eucalyptus_camaldulensis', 'wood_culm', 'dry', 'go_kho_nhom_lua', 'Cành khô rụng cháy mạnh.')
ON CONFLICT (entry_id, part, state, tag_id) DO UPDATE SET
  notes_vi = EXCLUDED.notes_vi;
INSERT INTO entry_part_state_tags (entry_id, part, state, tag_id, notes_vi)
VALUES ('eucalyptus_camaldulensis', 'leaf', 'fresh', 'tinh_dau_xua_con_trung', 'Vò lá xua muỗi ngoài trời; không uống tinh dầu.')
ON CONFLICT (entry_id, part, state, tag_id) DO UPDATE SET
  notes_vi = EXCLUDED.notes_vi;
INSERT INTO entry_part_state_tags (entry_id, part, state, tag_id, notes_vi)
VALUES ('eucalyptus_camaldulensis', 'leaf', 'dry', 'khoi_thao_moc_xua_muoi', 'Đốt âm ỉ ngoài trời thông thoáng.')
ON CONFLICT (entry_id, part, state, tag_id) DO UPDATE SET
  notes_vi = EXCLUDED.notes_vi;
INSERT INTO entry_part_state_tags (entry_id, part, state, tag_id, notes_vi)
VALUES ('artemisia_vulgaris', 'leaf', 'dry', 'khoi_thao_moc_xua_muoi', 'CHỈ hong khói lá khô ngoài trời thoáng gió; tránh uống lượng lớn do tinh dầu thujone và nguy cơ nhầm loài họ Cúc.')
ON CONFLICT (entry_id, part, state, tag_id) DO UPDATE SET
  notes_vi = EXCLUDED.notes_vi;
INSERT INTO entry_part_state_tags (entry_id, part, state, tag_id, notes_vi)
VALUES ('artemisia_vulgaris', 'leaf', 'fresh', 'tinh_dau_xua_con_trung', 'Vò lá đặt ngoài quần áo/quanh trại; kiểm tra kích ứng da trước.')
ON CONFLICT (entry_id, part, state, tag_id) DO UPDATE SET
  notes_vi = EXCLUDED.notes_vi;
INSERT INTO entry_part_state_tags (entry_id, part, state, tag_id, notes_vi)
VALUES ('zanthoxylum_rhetsa', 'fruit_seed', 'dry', 'gia_vi_thom_an_toan', 'Rang/hơ thơm nhẹ vỏ quả mắc khén khô trước khi giã chấm hoặc ướp nướng sau checklist 3 bước và độ tin cậy >= 0.85.')
ON CONFLICT (entry_id, part, state, tag_id) DO UPDATE SET
  notes_vi = EXCLUDED.notes_vi;
INSERT INTO entry_part_state_tags (entry_id, part, state, tag_id, notes_vi)
VALUES ('zanthoxylum_rhetsa', 'fruit_seed', 'fresh', 'gia_vi_thom_an_toan', 'Chỉ dùng lượng nhỏ vỏ quả mắc khén đã xác nhận mùi vỏ quýt đặc trưng.')
ON CONFLICT (entry_id, part, state, tag_id) DO UPDATE SET
  notes_vi = EXCLUDED.notes_vi;
INSERT INTO entry_part_state_tags (entry_id, part, state, tag_id, notes_vi)
VALUES ('citrus_hystrix', 'leaf', 'fresh', 'gia_vi_thom_an_toan', 'Xác nhận lá hình số 8 có cánh cuống rộng và mùi chanh thái trước khi dùng làm gia vị.')
ON CONFLICT (entry_id, part, state, tag_id) DO UPDATE SET
  notes_vi = EXCLUDED.notes_vi;
INSERT INTO entry_part_state_tags (entry_id, part, state, tag_id, notes_vi)
VALUES ('citrus_hystrix', 'fruit_seed', 'fresh', 'vi_chua_tu_nhien_an_toan', 'Lấy nước cốt quả chanh chúc chín tạo vị chua dịu; tránh dùng quá nhiều vỏ gây đắng.')
ON CONFLICT (entry_id, part, state, tag_id) DO UPDATE SET
  notes_vi = EXCLUDED.notes_vi;
INSERT INTO entry_part_state_tags (entry_id, part, state, tag_id, notes_vi)
VALUES ('citrus_hystrix', 'leaf', 'fresh', 'tinh_dau_xua_con_trung', 'Vò nhẹ lá giải phóng tinh dầu chanh thái xua côn trùng ngoài trời.')
ON CONFLICT (entry_id, part, state, tag_id) DO UPDATE SET
  notes_vi = EXCLUDED.notes_vi;
INSERT INTO entry_part_state_tags (entry_id, part, state, tag_id, notes_vi)
VALUES ('allium_odorum', 'leaf', 'fresh', 'gia_vi_thom_an_toan', 'BẮT BUỘC xác nhận mùi hăng hành/tỏi khi vò lá để loại trừ cây tóc tiên/thủy tiên độc.')
ON CONFLICT (entry_id, part, state, tag_id) DO UPDATE SET
  notes_vi = EXCLUDED.notes_vi;
INSERT INTO entry_part_state_tags (entry_id, part, state, tag_id, notes_vi)
VALUES ('ocimum_basilicum', 'leaf', 'fresh', 'gia_vi_thom_an_toan', 'Xác nhận thân vuông, lá bóng ít lông và mùi thơm hồi ngọt đặc trưng trước khi dùng.')
ON CONFLICT (entry_id, part, state, tag_id) DO UPDATE SET
  notes_vi = EXCLUDED.notes_vi;
INSERT INTO entry_part_state_tags (entry_id, part, state, tag_id, notes_vi)
VALUES ('ocimum_basilicum', 'leaf', 'fresh', 'tinh_dau_xua_con_trung', 'Vò lá đặt quanh lều trại hỗ trợ hạn chế muỗi.')
ON CONFLICT (entry_id, part, state, tag_id) DO UPDATE SET
  notes_vi = EXCLUDED.notes_vi;
INSERT INTO entry_part_state_tags (entry_id, part, state, tag_id, notes_vi)
VALUES ('mentha_arvensis', 'leaf', 'fresh', 'gia_vi_thom_an_toan', 'Xác nhận thân vuông, lá đối răng cưa và mùi menthol mát lạnh rõ rệt trước khi hãm uống.')
ON CONFLICT (entry_id, part, state, tag_id) DO UPDATE SET
  notes_vi = EXCLUDED.notes_vi;
INSERT INTO entry_part_state_tags (entry_id, part, state, tag_id, notes_vi)
VALUES ('mentha_arvensis', 'leaf', 'fresh', 'tinh_dau_xua_con_trung', 'Vò lá tươi xua côn trùng ngoài quần áo/lều trại.')
ON CONFLICT (entry_id, part, state, tag_id) DO UPDATE SET
  notes_vi = EXCLUDED.notes_vi;
INSERT INTO entry_part_state_tags (entry_id, part, state, tag_id, notes_vi)
VALUES ('mentha_arvensis', 'leaf', 'dry', 'khoi_thao_moc_xua_muoi', 'Hong khói nhẹ ngoài trời thoáng khí cùng củi khô.')
ON CONFLICT (entry_id, part, state, tag_id) DO UPDATE SET
  notes_vi = EXCLUDED.notes_vi;
INSERT INTO entry_part_state_tags (entry_id, part, state, tag_id, notes_vi)
VALUES ('hibiscus_sabdariffa', 'flower', 'fresh', 'vi_chua_tu_nhien_an_toan', 'Chỉ lấy phần đài quả đỏ mọng đã tách bỏ lõi hạt có lông; rửa sạch và đun sôi.')
ON CONFLICT (entry_id, part, state, tag_id) DO UPDATE SET
  notes_vi = EXCLUDED.notes_vi;
INSERT INTO entry_part_state_tags (entry_id, part, state, tag_id, notes_vi)
VALUES ('hibiscus_sabdariffa', 'flower', 'dry', 'vi_chua_tu_nhien_an_toan', 'Đài bụp giấm khô rửa nhanh, nấu sôi làm canh chua hoặc nước thảo mộc chua thanh.')
ON CONFLICT (entry_id, part, state, tag_id) DO UPDATE SET
  notes_vi = EXCLUDED.notes_vi;
INSERT INTO entry_part_state_tags (entry_id, part, state, tag_id, notes_vi)
VALUES ('nelumbo_nucifera', 'leaf', 'fresh', 'la_goi_nuong_an_toan', 'Xác nhận lá tròn khép kín không xẻ khuyết vươn cao khỏi mặt nước; rửa sạch trước khi gói nướng/hấp.')
ON CONFLICT (entry_id, part, state, tag_id) DO UPDATE SET
  notes_vi = EXCLUDED.notes_vi;
INSERT INTO entry_part_state_tags (entry_id, part, state, tag_id, notes_vi)
VALUES ('nelumbo_nucifera', 'leaf', 'fresh', 'la_ban_to_che_mua', 'Phiến lá tròn kỵ nước bản rộng dùng che mưa hoặc lót vật dụng khô tạm thời.')
ON CONFLICT (entry_id, part, state, tag_id) DO UPDATE SET
  notes_vi = EXCLUDED.notes_vi;
INSERT INTO entry_part_state_tags (entry_id, part, state, tag_id, notes_vi)
VALUES ('cinnamomum_cassia', 'bark', 'dry', 'gia_vi_thom_an_toan', 'Chỉ nhặt mảnh vỏ khô/cành rụng tự nhiên đúng mùi quế cay ngọt; dùng lượng nhỏ (coumarin).')
ON CONFLICT (entry_id, part, state, tag_id) DO UPDATE SET
  notes_vi = EXCLUDED.notes_vi;
INSERT INTO entry_part_state_tags (entry_id, part, state, tag_id, notes_vi)
VALUES ('cinnamomum_cassia', 'leaf', 'dry', 'khoi_thao_moc_xua_muoi', 'Lá quế khô hong khói nhẹ ngoài trời thoáng khí.')
ON CONFLICT (entry_id, part, state, tag_id) DO UPDATE SET
  notes_vi = EXCLUDED.notes_vi;
INSERT INTO entry_part_state_tags (entry_id, part, state, tag_id, notes_vi)
VALUES ('broussonetia_papyrifera', 'bark', 'dry', 'xo_soi_ben_dai', 'Tước lớp sợi libe vỏ trong bền dai để bện dây buộc 2 tao thực địa.')
ON CONFLICT (entry_id, part, state, tag_id) DO UPDATE SET
  notes_vi = EXCLUDED.notes_vi;
INSERT INTO entry_part_state_tags (entry_id, part, state, tag_id, notes_vi)
VALUES ('broussonetia_papyrifera', 'bark', 'dry', 'xo_kho_de_chay', 'Đánh tơi xơ vỏ khô kiệt làm bùi nhùi nhạy tia lửa.')
ON CONFLICT (entry_id, part, state, tag_id) DO UPDATE SET
  notes_vi = EXCLUDED.notes_vi;
INSERT INTO entry_part_state_tags (entry_id, part, state, tag_id, notes_vi)
VALUES ('tectona_grandis', 'leaf', 'fresh', 'la_ban_to_che_mua', 'Lá giá tỵ bản cực lớn nhám ráp dùng lợp mái lán/lót nền cách ẩm ngoài trời.')
ON CONFLICT (entry_id, part, state, tag_id) DO UPDATE SET
  notes_vi = EXCLUDED.notes_vi;
INSERT INTO entry_part_state_tags (entry_id, part, state, tag_id, notes_vi)
VALUES ('tectona_grandis', 'wood_culm', 'dry', 'go_kho_nhom_lua', 'Thu gom cành khô rụng tự nhiên làm củi cháy bền.')
ON CONFLICT (entry_id, part, state, tag_id) DO UPDATE SET
  notes_vi = EXCLUDED.notes_vi;
INSERT INTO entry_part_state_tags (entry_id, part, state, tag_id, notes_vi)
VALUES ('calamus_rotang', 'stem', 'aged', 'day_leo_deo', 'Đeo găng dày róc sạch gai ngược trước khi dùng dây mây chằng buộc khung lán.')
ON CONFLICT (entry_id, part, state, tag_id) DO UPDATE SET
  notes_vi = EXCLUDED.notes_vi;
INSERT INTO entry_part_state_tags (entry_id, part, state, tag_id, notes_vi)
VALUES ('calamus_rotang', 'stem', 'dry', 'xo_soi_ben_dai', 'Chẻ nan mây mỏng khô để đan ràng buộc chắc chắn.')
ON CONFLICT (entry_id, part, state, tag_id) DO UPDATE SET
  notes_vi = EXCLUDED.notes_vi;
INSERT INTO entry_part_state_tags (entry_id, part, state, tag_id, notes_vi)
VALUES ('da_lua_thach_anh', 'whole_material', 'raw', 'da_cung_danh_lua', 'Chọn mảnh đá silica/flint/thạch anh có cạnh sắc quẹt với thép carbon tạo tia lửa (bảo vệ mắt).')
ON CONFLICT (entry_id, part, state, tag_id) DO UPDATE SET
  notes_vi = EXCLUDED.notes_vi;
INSERT INTO entry_part_state_tags (entry_id, part, state, tag_id, notes_vi)
VALUES ('than_cui_rung', 'whole_material', 'dry', 'than_hoat_tinh_loc', 'Chỉ dùng than từ gỗ cứng không độc nguội kiệt; lọc nước bằng than KHÔNG thay thế đun sôi.')
ON CONFLICT (entry_id, part, state, tag_id) DO UPDATE SET
  notes_vi = EXCLUDED.notes_vi;
INSERT INTO entry_part_state_tags (entry_id, part, state, tag_id, notes_vi)
VALUES ('cat_soi_suoi', 'whole_material', 'raw', 'cat_soi_loc_tho', 'Rửa sạch cát/sỏi từ suối chảy trong trước khi xếp tầng lọc cơ học (vẫn phải đun sôi nước).')
ON CONFLICT (entry_id, part, state, tag_id) DO UPDATE SET
  notes_vi = EXCLUDED.notes_vi;
INSERT INTO entry_part_state_tags (entry_id, part, state, tag_id, notes_vi)
VALUES ('nhua_thong_kho', 'resin_sap', 'dry', 'nhua_bat_lua', 'Chỉ nhặt nhựa rỉ khô tự nhiên; bẻ vụn trộn bùi nhùi để giữ lửa khi ẩm ướt.')
ON CONFLICT (entry_id, part, state, tag_id) DO UPDATE SET
  notes_vi = EXCLUDED.notes_vi;
INSERT INTO entry_part_state_tags (entry_id, part, state, tag_id, notes_vi)
VALUES ('nhua_thong_kho', 'resin_sap', 'dry', 'nhua_chong_tham', 'Đun chảy gián tiếp cẩn trọng (dễ bùng cháy/bỏng) trộn bột than để trám khe hở đồ tre/gỗ.')
ON CONFLICT (entry_id, part, state, tag_id) DO UPDATE SET
  notes_vi = EXCLUDED.notes_vi;
INSERT INTO entry_part_state_tags (entry_id, part, state, tag_id, notes_vi)
VALUES ('xo_kho_bui_nhui', 'fiber_husk', 'dry', 'xo_kho_de_chay', 'Xé tơi bùi nhùi khô kiệt thành ổ tổ chim hứng tia lửa từ ferro rod hoặc bật lửa.')
ON CONFLICT (entry_id, part, state, tag_id) DO UPDATE SET
  notes_vi = EXCLUDED.notes_vi;
INSERT INTO entry_part_state_tags (entry_id, part, state, tag_id, notes_vi)
VALUES ('cui_kho_nho', 'wood_culm', 'dry', 'go_kho_nhom_lua', 'Chọn cành khô bẻ tách giòn; tránh thu gom cành từ cây nhựa trắng độc.')
ON CONFLICT (entry_id, part, state, tag_id) DO UPDATE SET
  notes_vi = EXCLUDED.notes_vi;
INSERT INTO entry_part_state_tags (entry_id, part, state, tag_id, notes_vi)
VALUES ('ong_tre_kho', 'wood_culm', 'any', 'ong_tre_nua', 'Đeo găng khi chẻ dọc; chọc thông đốt khi đốt củi và chỉ dùng tre tươi khi nấu nước/cơm lam.')
ON CONFLICT (entry_id, part, state, tag_id) DO UPDATE SET
  notes_vi = EXCLUDED.notes_vi;
INSERT INTO entry_part_state_tags (entry_id, part, state, tag_id, notes_vi)
VALUES ('citrullus_lanatus', 'fruit_seed', 'fresh', 'vi_chua_tu_nhien_an_toan', 'Phần ruột đỏ chín ngọt mọng nước giải khát (bỏ ngay nếu thấy vị đắng lạ); đã qua checklist 3 bước.')
ON CONFLICT (entry_id, part, state, tag_id) DO UPDATE SET
  notes_vi = EXCLUDED.notes_vi;
INSERT INTO entry_part_state_tags (entry_id, part, state, tag_id, notes_vi)
VALUES ('mangifera_indica', 'fruit_seed', 'fresh', 'vi_chua_tu_nhien_an_toan', 'Quả xoài xanh/chín gọt sạch vỏ và cuống nhựa; phân biệt rõ với quả Mướp xác có mủ trắng sữa.')
ON CONFLICT (entry_id, part, state, tag_id) DO UPDATE SET
  notes_vi = EXCLUDED.notes_vi;
INSERT INTO entry_part_state_tags (entry_id, part, state, tag_id, notes_vi)
VALUES ('selenicereus_undatus', 'fruit_seed', 'fresh', 'vi_chua_tu_nhien_an_toan', 'Ruột thanh long trắng chín bóc sạch vỏ hồng ngoài; hoàn tất checklist 3 bước trước khi dùng.')
ON CONFLICT (entry_id, part, state, tag_id) DO UPDATE SET
  notes_vi = EXCLUDED.notes_vi;
INSERT INTO entry_part_state_tags (entry_id, part, state, tag_id, notes_vi)
VALUES ('nephelium_lappaceum', 'fruit_seed', 'fresh', 'vi_chua_tu_nhien_an_toan', 'Cùi trắng chôm chôm chín đã rửa sạch vỏ; bỏ vỏ và hạt sống chát đắng.')
ON CONFLICT (entry_id, part, state, tag_id) DO UPDATE SET
  notes_vi = EXCLUDED.notes_vi;
INSERT INTO entry_part_state_tags (entry_id, part, state, tag_id, notes_vi)
VALUES ('carica_papaya', 'fruit_seed', 'fresh', 'vi_chua_tu_nhien_an_toan', 'Ruột đu đủ chín gọt sạch vỏ và hạt; tránh nhựa mủ quả xanh dính mắt/da.')
ON CONFLICT (entry_id, part, state, tag_id) DO UPDATE SET
  notes_vi = EXCLUDED.notes_vi;
INSERT INTO entry_part_state_tags (entry_id, part, state, tag_id, notes_vi)
VALUES ('litchi_chinensis', 'fruit_seed', 'fresh', 'vi_chua_tu_nhien_an_toan', 'Cùi vải thiều chín đỏ (không ăn quả xanh khi bụng đói); bỏ vỏ và hạt.')
ON CONFLICT (entry_id, part, state, tag_id) DO UPDATE SET
  notes_vi = EXCLUDED.notes_vi;
INSERT INTO entry_part_state_tags (entry_id, part, state, tag_id, notes_vi)
VALUES ('citrus_maxima', 'fruit_seed', 'fresh', 'vi_chua_tu_nhien_an_toan', 'Tép bưởi chín bóc bỏ lớp vỏ dày và cùi trắng đắng.')
ON CONFLICT (entry_id, part, state, tag_id) DO UPDATE SET
  notes_vi = EXCLUDED.notes_vi;
INSERT INTO entry_part_state_tags (entry_id, part, state, tag_id, notes_vi)
VALUES ('citrus_maxima', 'fruit_seed', 'dry', 'tinh_dau_xua_con_trung', 'Vỏ bưởi phơi khô giàu tinh dầu thơm xua muỗi nhẹ (giữ khoảng cách ngọn lửa).')
ON CONFLICT (entry_id, part, state, tag_id) DO UPDATE SET
  notes_vi = EXCLUDED.notes_vi;
INSERT INTO entry_part_state_tags (entry_id, part, state, tag_id, notes_vi)
VALUES ('citrus_aurantiifolia', 'fruit_seed', 'fresh', 'vi_chua_tu_nhien_an_toan', 'Nước cốt chanh ta tươi vỏ mỏng nhẵn làm gia vị chua tự nhiên.')
ON CONFLICT (entry_id, part, state, tag_id) DO UPDATE SET
  notes_vi = EXCLUDED.notes_vi;
INSERT INTO entry_part_state_tags (entry_id, part, state, tag_id, notes_vi)
VALUES ('capsicum_frutescens', 'fruit_seed', 'fresh', 'gia_vi_thom_an_toan', 'Quả ớt hiểm cay nồng làm gia vị lượng nhỏ; rửa tay sạch tránh dính mắt.')
ON CONFLICT (entry_id, part, state, tag_id) DO UPDATE SET
  notes_vi = EXCLUDED.notes_vi;
INSERT INTO entry_part_state_tags (entry_id, part, state, tag_id, notes_vi)
VALUES ('allium_fistulosum', 'leaf', 'fresh', 'gia_vi_thom_an_toan', 'Lá ống tròn rỗng ruột và gốc trắng có mùi hành rõ; nấu chín cùng món ăn.')
ON CONFLICT (entry_id, part, state, tag_id) DO UPDATE SET
  notes_vi = EXCLUDED.notes_vi;

COMMIT;
