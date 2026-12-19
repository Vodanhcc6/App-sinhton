-- =============================================================================
-- App-sinhton Curated Dictionary Seed (52 entries: 49 approved, 3 draft)
-- Generated from packages/core/src/data/*.ts (exact SPEC-00 DDL alignment)
-- Safe to re-run: uses INSERT ... ON CONFLICT DO UPDATE throughout.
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
VALUES ('dao_gam', 'Dao găm dã ngoại', 'cutting', 'Dao lưỡi cố định hoặc dao gấp khoá an toàn để chẻ củi mồi, gọt cọc lán và cắt sợi.', true)
ON CONFLICT (id) DO UPDATE SET
  name_vi = EXCLUDED.name_vi,
  category = EXCLUDED.category,
  description_vi = EXCLUDED.description_vi,
  is_default_preset = EXCLUDED.is_default_preset;
INSERT INTO gear_items (id, name_vi, category, description_vi, is_default_preset)
VALUES ('bat_lua', 'Bật lửa', 'fire', 'Bật lửa gas bỏ túi dự phòng để nhóm lửa nhanh trong điều kiện thuận lợi.', true)
ON CONFLICT (id) DO UPDATE SET
  name_vi = EXCLUDED.name_vi,
  category = EXCLUDED.category,
  description_vi = EXCLUDED.description_vi,
  is_default_preset = EXCLUDED.is_default_preset;
INSERT INTO gear_items (id, name_vi, category, description_vi, is_default_preset)
VALUES ('da_lua', 'Đá lửa (ferro rod)', 'fire', 'Thanh ferrocerium chống nước tạo tia lửa nhiệt cao ngay cả khi trời ẩm mưa.', false)
ON CONFLICT (id) DO UPDATE SET
  name_vi = EXCLUDED.name_vi,
  category = EXCLUDED.category,
  description_vi = EXCLUDED.description_vi,
  is_default_preset = EXCLUDED.is_default_preset;
INSERT INTO gear_items (id, name_vi, category, description_vi, is_default_preset)
VALUES ('ca_inox', 'Ca inox đun nước', 'container', 'Ca thép không gỉ đơn lớp dùng đun sôi khử khuẩn nước và nấu chín thực phẩm an toàn.', true)
ON CONFLICT (id) DO UPDATE SET
  name_vi = EXCLUDED.name_vi,
  category = EXCLUDED.category,
  description_vi = EXCLUDED.description_vi,
  is_default_preset = EXCLUDED.is_default_preset;
INSERT INTO gear_items (id, name_vi, category, description_vi, is_default_preset)
VALUES ('day_du', 'Dây dù (paracord)', 'cordage', 'Dây dù đa lõi chịu lực tốt dùng dựng lán, buộc ba lô và neo vật dụng trại.', true)
ON CONFLICT (id) DO UPDATE SET
  name_vi = EXCLUDED.name_vi,
  category = EXCLUDED.category,
  description_vi = EXCLUDED.description_vi,
  is_default_preset = EXCLUDED.is_default_preset;
INSERT INTO gear_items (id, name_vi, category, description_vi, is_default_preset)
VALUES ('binh_nuoc', 'Bình nước', 'water', 'Bình chứa nước cá nhân kín nắp để mang theo và dự trữ nước sạch.', true)
ON CONFLICT (id) DO UPDATE SET
  name_vi = EXCLUDED.name_vi,
  category = EXCLUDED.category,
  description_vi = EXCLUDED.description_vi,
  is_default_preset = EXCLUDED.is_default_preset;
INSERT INTO gear_items (id, name_vi, category, description_vi, is_default_preset)
VALUES ('vai_loc_tho', 'Vải lọc thô', 'water', 'Khăn cotton sạch hoặc vải dệt mịn dùng lọc bùn cát thô trước khi đun sôi nước.', false)
ON CONFLICT (id) DO UPDATE SET
  name_vi = EXCLUDED.name_vi,
  category = EXCLUDED.category,
  description_vi = EXCLUDED.description_vi,
  is_default_preset = EXCLUDED.is_default_preset;
INSERT INTO gear_items (id, name_vi, category, description_vi, is_default_preset)
VALUES ('tam_bat_nho', 'Tấm bạt nhỏ (tarp)', 'shelter', 'Tấm bạt nhẹ chống thấm nước dùng dựng mái che mưa gió tạm thời hoặc lót nền.', false)
ON CONFLICT (id) DO UPDATE SET
  name_vi = EXCLUDED.name_vi,
  category = EXCLUDED.category,
  description_vi = EXCLUDED.description_vi,
  is_default_preset = EXCLUDED.is_default_preset;
INSERT INTO gear_items (id, name_vi, category, description_vi, is_default_preset)
VALUES ('cua_gap', 'Cưa gấp', 'cutting', 'Cưa tay lưỡi gấp nhỏ gọn để cắt cành gỗ khô và ống tre nứa an toàn, tiết kiệm sức.', false)
ON CONFLICT (id) DO UPDATE SET
  name_vi = EXCLUDED.name_vi,
  category = EXCLUDED.category,
  description_vi = EXCLUDED.description_vi,
  is_default_preset = EXCLUDED.is_default_preset;
INSERT INTO gear_items (id, name_vi, category, description_vi, is_default_preset)
VALUES ('den_pin', 'Đèn pin', 'lighting', 'Đèn pin đeo đầu hoặc cầm tay chống nước phục vụ quan sát, dựng trại và phát tín hiệu ban đêm.', true)
ON CONFLICT (id) DO UPDATE SET
  name_vi = EXCLUDED.name_vi,
  category = EXCLUDED.category,
  description_vi = EXCLUDED.description_vi,
  is_default_preset = EXCLUDED.is_default_preset;

-- 4. catalog_entries (52 curated entries)
INSERT INTO catalog_entries (
  id, entry_type, scientific_name, common_name_vi, aliases_vi,
  safety_label, edible_whitelist, is_protected, protected_note_vi,
  description_vi, identification_traits, lookalike_warnings,
  region_codes, media, status, review_level, reviewed_by, reviewed_at,
  sources, license_tag, is_quarantined, created_at, updated_at
) VALUES (
  'cymbopogon_citratus', 'plant', 'Cymbopogon citratus', 'Sả', ARRAY['Sả chanh', 'Hương mao', 'Củ sả']::text[],
  'safe_whitelist', true, false, NULL,
  'Cây cỏ sống lâu năm mọc thành bụi dày, thân giả màu trắng xanh phồng ở gốc, lá dài mảnh sắc cạnh giàu tinh dầu thơm mùi chanh đặc trưng. Phổ biến tại vườn đồi, ven nương và các trại sinh thái khắp Việt Nam; dùng làm gia vị thơm, gói nướng và lá khô xua muỗi.', '{"leafShapeVi":"Lá hình dải dài 50–100 cm, rộng 1–1,5 cm, mép ráp sắc, gân song song rõ, đầu rủ xuống.","stemBarkVi":"Thân giả tạo thành từ nhiều bẹ lá xếp chặt ôm nhau, gốc màu trắng phớt tím hoặc xanh nhạt.","odorVi":"Vò lá hoặc bẹ gốc toả mùi tinh dầu chanh tươi mạnh và rất dễ nhận biết.","habitatVi":"Đất tơi xốp đủ nắng, ven nương rẫy, bờ ao và vùng đồi trung du đến đồng bằng.","textureVi":"Mặt lá và mép lá hơi nhám ráp, có thể gây xước nhẹ nếu tuốt ngược chiều."}'::jsonb, '[{"nameVi":"Cỏ tranh","scientificName":"Imperata cylindrica","keyDifferencesVi":"Cỏ tranh mọc lan bằng thân rễ ngầm rải rác (không thành bụi bẹ phình tròn), gân giữa trắng nổi rõ và vò lá KHÔNG có mùi chanh.","toxicitySummaryVi":"Không độc nhưng lá cứng sắc gây rách da và không dùng làm gia vị.","relatedEntryId":"imperata_cylindrica"},{"nameVi":"Sả java (sả xua muỗi)","scientificName":"Cymbopogon winterianus","keyDifferencesVi":"Bẹ lá sả java thường ánh đỏ tía đậm hơn, lá rộng và rủ mạnh hơn, mùi hăng gắt giống dầu gió hơn mùi chanh dịu của sả chanh.","toxicitySummaryVi":"Ít dùng ăn trực tiếp; tinh dầu đậm đặc có thể gây kích ứng niêm mạc nếu dùng quá liều."}]'::jsonb,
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
  'Cây thân thảo mọc bò sát đất ở nơi ẩm râm, thân có đốt phồng nhẹ và rễ phụ bám đất. Lá hình tim bóng xanh đậm có mùi thơm cay ấm đặc trưng, thường dùng làm gia vị thơm và lá gói nướng trại khi đã xác nhận đúng loài và rửa sạch.', '{"leafShapeVi":"Lá đơn mọc so le, hình tim tròn, dài 7–14 cm, mặt trên bóng xanh đậm với 5–7 gân gốc toả hình chân vịt.","stemBarkVi":"Thân thảo mềm, màu xanh lục, có đốt rõ, dễ bén rễ ở các mấu chạm đất.","odorVi":"Vò lá có mùi thơm cay dịu ấm đặc trưng của họ Hồ tiêu.","habitatVi":"Nơi ẩm mát dưới tán cây, bờ khe, bìa rừng thứ sinh và đất vườn râm.","textureVi":"Mặt lá bóng mịn hơi giòn, không có lông cứng."}'::jsonb, '[{"nameVi":"Trầu không","scientificName":"Piper betle","keyDifferencesVi":"Trầu không là dây leo thân gỗ bám cao, lá dày cứng hơn và mùi thơm hắc cay nồng hơn hẳn lá lốt mọc bò sát đất.","toxicitySummaryVi":"Không độc cấp tính nhưng vị cay gắt, không thay thế làm rau cuốn/nướng thông thường."},{"nameVi":"Một số loài dây họ Hồ tiêu rừng","scientificName":"Piper spp.","keyDifferencesVi":"Các loài tiêu rừng có thể có lá nhám có lông hoặc thân leo cao; cần kiểm tra đủ gân lá bóng, thân thảo thấp và mùi thơm đặc trưng.","toxicitySummaryVi":"Chưa xác minh an toàn thực phẩm với loài hoang dã chưa định danh chính xác."}]'::jsonb,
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
  'Cây thảo thân vuông thuộc họ Hoa môi, mọc thẳng cao 0,5–1 m, lá mọc đối mép răng cưa sâu, mặt dưới thường có màu tím đỏ đặc trưng. Mùi thơm ấm dịu, an toàn dùng làm gia vị khi vượt qua checklist đối chiếu vật lý.', '{"leafShapeVi":"Lá đơn mọc đối chữ thập, hình trứng đầu nhọn, mép răng cưa to, mặt dưới tím tía hoặc xanh tía có gân nổi rõ.","stemBarkVi":"Thân non tiết diện vuông rõ rệt, có lông mềm thưa, ánh tím ở đốt thân.","odorVi":"Vò lá dậy mùi thơm thảo mộc ấm đặc trưng của tía tô.","habitatVi":"Đất ẩm thoáng sáng, nương rẫy, ven làng và bãi bồi.","textureVi":"Lá mỏng, bề mặt hơi nhăn giữa các gân, có lông mịn nhẹ."}'::jsonb, '[{"nameVi":"Tía tô dại / Húng rừng không rõ loài","scientificName":"Lamiaceae spp.","keyDifferencesVi":"Một số loài cỏ họ Hoa môi có thân vuông tương tự nhưng hoa sắc khác, lá có lông dày hơn hoặc mùi hắc khó chịu.","toxicitySummaryVi":"Tránh sử dụng nếu không đúng mùi thơm tía tô đặc trưng và sắc tím đặc trưng ở mặt dưới lá."}]'::jsonb,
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
  'Cây thảo sống lâu năm có thân rễ nằm ngang phân nhánh, ruột vàng nhạt cay thơm. Thân giả mọc thẳng từ bẹ lá ôm nhau, lá hình mác dài hẹp mọc xếp 2 dãy rõ rệt. Thuộc whitelist gia vị khi đã xác nhận đúng thân rễ có mùi cay gừng.', '{"leafShapeVi":"Lá hình mác hẹp dài 15–25 cm, mọc so le xếp thành hai hàng đối xứng trên thân giả.","stemBarkVi":"Thân giả nhẵn cao 0,6–1 m; thân rễ ngầm phân nhánh, vỏ màu nâu vàng nhạt.","odorVi":"Cắt hoặc bẻ thân rễ toả mùi gừng cay ấm nồng đặc trưng không lẫn được.","habitatVi":"Đất thịt nhẹ giàu mùn, thoát nước tốt, hơi che bóng vùng đồi trung du và núi thấp.","textureVi":"Thân rễ chắc nhiều xơ khi già, lát cắt có tinh dầu hơi ẩm."}'::jsonb, '[{"nameVi":"Gừng gió / Ngải dại","scientificName":"Zingiber zerumbet","keyDifferencesVi":"Thân rễ gừng gió thường có vị đắng hắc và mùi nồng khét khác với mùi cay ấm quen thuộc của gừng ăn; cụm hoa hình chóp đỏ rực trên cuống riêng.","toxicitySummaryVi":"Không nên ăn sống bừa bãi khi chưa phân biệt chắc chắn loài."},{"nameVi":"Nghệ / Riềng","scientificName":"Curcuma longa","keyDifferencesVi":"Củ nghệ ruột vàng cam đậm đặc và nhuộm vàng da tay; củ riềng to cứng, thớ gỗ hơn và mùi thơm dịu hăng riêng biệt.","toxicitySummaryVi":"Nhóm này không độc nhưng khác công dụng và hương vị chế biến."}]'::jsonb,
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
  'Cây gỗ nhỏ thuộc họ Long não mọc phổ biến ở bìa rừng núi trung du và cao nguyên. Quả tròn nhỏ xanh chuyển đen khi chín, toàn bộ lá và quả toả mùi sả chanh nồng đặc trưng; dùng làm gia vị thơm vùng núi hoặc tinh dầu xua côn trùng ngoài trời.', '{"leafShapeVi":"Lá đơn mọc so le, hình mác thuôn nhọn hai đầu, dài 6–12 cm, mặt dưới xanh xám nhạt.","stemBarkVi":"Cành non nhẵn màu xanh bóng chuyển xám nâu khi già, có nốt sần mảnh.","odorVi":"Vò lá hoặc bóp quả toả mùi chanh sả thơm gắt rất mạnh và đặc trưng.","habitatVi":"Rừng thứ sinh, ven đường mòn đồi núi từ trung du phía Bắc đến Tây Nguyên.","textureVi":"Quả cầu nhỏ đường kính 4–6 mm, khi bóp ra tinh dầu cay nhẹ thơm chanh."}'::jsonb, '[{"nameVi":"Một số cây gỗ nhỏ họ Long não rừng","scientificName":"Lauraceae spp.","keyDifferencesVi":"Các loài khác cùng họ có thể không có mùi sả chanh tươi rõ rệt khi vò lá/quả hoặc có độc tố trong vỏ và hạt.","toxicitySummaryVi":"Không dùng quả bất kỳ cây họ Long não nào nếu thiếu mùi chanh sả đặc trưng và chưa đối chiếu checklist 3 bước."}]'::jsonb,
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
  'Cây thảo nhỏ sống nơi ẩm mát, lá mọc thành hoa thị sát đất hình thuôn dài có răng cưa gai mềm quanh mép. Toàn thân có mùi thơm ngò đặc trưng, dễ nhận biết và thuộc nhóm gia vị whitelist an toàn khi nấu chín.', '{"leafShapeVi":"Lá hình mác ngược hoặc thuôn dài xếp vòng sát mặt đất, mép có răng cưa mang gai mềm.","stemBarkVi":"Gần như không có thân đứng khi chưa trổ hoa; cụm hoa phân nhánh mang lá bắc xanh có gai.","odorVi":"Vò lá toả mùi thơm hăng nồng đặc trưng giống rau mùi/ngò ta.","habitatVi":"Đất ẩm thoáng râm, ven bờ mương, đất vườn hoặc nương rẫy vùng cao ẩm.","textureVi":"Lá dày vừa, dai, gân giữa rõ và mặt lá bóng."}'::jsonb, '[{"nameVi":"Các loài cỏ dại lá hoa thị họ Hoa tán","scientificName":"Apiaceae spp.","keyDifferencesVi":"Một số loài cỏ họ Hoa tán có lá xếp vòng sát đất nhưng lá mềm xẻ thùy sâu và KHÔNG có mùi thơm ngò gai.","toxicitySummaryVi":"Nhiều loài hoang dã họ Apiaceae có độc tính cao; tuyệt đối chỉ dùng khi đúng lá răng gai mềm VÀ có mùi ngò rõ."}]'::jsonb,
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
  'Cây bụi thấp họ Dứa dại mọc nơi ẩm mát, lá hình kiếm xanh bóng không gai mép, xếp xoắn ốc thành cụm. Vò lá dậy mùi thơm cơm nếp đặc trưng không nhầm lẫn; thuộc whitelist gia vị thơm và lá gói hấp/nướng khi vượt qua checklist đối chiếu 3 bước.', '{"leafShapeVi":"Lá dải dài 30–60 cm hình chữ V ngược, đầu nhọn, mép NHẴN hoàn toàn (không gai cứng như dứa gai).","stemBarkVi":"Thân thấp ngắn nhiều rễ chống phụ bám đất ẩm.","odorVi":"Vò lá toả mùi thơm cơm nếp dịu ngọt rất đặc trưng.","habitatVi":"Bờ kênh, đất vườn ẩm bán râm, vùng đồng bằng và trung du."}'::jsonb, '[{"nameVi":"Dứa dại / Dứa gai ven biển","scientificName":"Pandanus tectorius","keyDifferencesVi":"Dứa dại có mép lá và gân giữa đầy gai sắc nhọn, KHÔNG có mùi thơm cơm nếp rõ rệt như lá dứa.","toxicitySummaryVi":"Gai dứa dại gây xước da; chỉ dùng lá dứa khi xác nhận mép lá trơn không gai VÀ mùi thơm nếp."}]'::jsonb,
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
  'Cây thảo mọc bò sát đất nơi ẩm ướt, lá hình thận tròn khoét lõm ở cuống, mép khía tai bèo đều, gân lá toả hình quạt từ gốc cuống. Rửa thật sạch và đun chín khi làm gia vị/rau dã ngoại; bắt buộc phân biệt rõ với cỏ đồng tiền và rau má mơ.', '{"leafShapeVi":"Lá hình thận hoặc tròn có khe khoét rõ ở đáy (cuống gắn ở mép lõm, KHÔNG gắn giữa lưng lá), mép khía răng cưa tù.","stemBarkVi":"Thân bò mảnh màu xanh ánh đỏ nhạt, mọc rễ chùm ở mỗi mấu lá.","odorVi":"Vò lá có mùi thảo mộc hơi hăng dịu đặc trưng của rau má.","habitatVi":"Bãi cỏ ẩm, bờ ruộng, ven mương và thung lũng ẩm sáng."}'::jsonb, '[{"nameVi":"Cỏ đồng tiền (Rau má cảnh / nước)","scientificName":"Hydrocotyle verticillata","keyDifferencesVi":"Cuống lá cỏ đồng tiền gắn chính giữa mặt dưới phiến lá tròn khép kín (hình cái dù/lọng), phiến bóng mọng hơn; rau má có cuống gắn ở khe khuyết hình thận.","toxicitySummaryVi":"Không nên ăn sống cây mọc gần nước bẩn/mương trâu bò do nguy cơ ký sinh trùng và vi khuẩn."},{"nameVi":"Cây rau má lá ngó / Dichondra","scientificName":"Dichondra repens","keyDifferencesVi":"Mép lá Dichondra nhẵn nguyên không có răng cưa tai bèo, phiến lá rất nhỏ và có lông mịn mờ.","toxicitySummaryVi":"Không dùng nếu thiếu khe khuyết hình thận, răng cưa tù và mùi rau má đặc trưng."}]'::jsonb,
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
  'Cây thảo sống lâu năm ưa ẩm râm, thân đứng hơi ngả có đốt ánh tím, lá hình tim nhọn đầu xanh đậm thường ửng đỏ ở viền. Vò lá dậy mùi tanh cá cực kỳ đặc trưng khó nhầm; thuộc whitelist gia vị thơm sau khi rửa sạch và kiểm tra 3 bước vật lý.', '{"leafShapeVi":"Lá hình tim rộng đầu nhọn sắc, mép nguyên, thường phớt tím ở mặt dưới hoặc viền lá; gân chính mảnh hình chân vịt.","stemBarkVi":"Thân tròn hơi có rãnh nhỏ, màu xanh pha tím đỏ, hoa nhỏ hình bông trụ trắng có 4 lá bắc trắng dưới đáy.","odorVi":"Vò lá có mùi tanh cá đặc trưng rất rõ (đặc điểm định danh nhanh).","habitatVi":"Nơi ẩm mát dưới bóng cây, bờ suối, mương rạch và đất vườn ẩm."}'::jsonb, '[{"nameVi":"Lá lốt / Rau bợ / Trầu không non","scientificName":"Piper sarmentosum","keyDifferencesVi":"Lá lốt mặt bóng hơn và có mùi thơm cay ấm (KHÔNG có mùi tanh cá như diếp cá).","toxicitySummaryVi":"Không dùng nếu thiếu mùi tanh đặc trưng của diếp cá; luôn rửa sạch bằng nước an toàn.","relatedEntryId":"piper_sarmentosum"}]'::jsonb,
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
  'Cây gỗ lớn tán rộng họ Đậu phổ biến tại miền Nam, miền Trung và nhiều vùng khô thoáng Việt Nam. Quả đậu vỏ nâu giòn chứa phần thịt chua ngọt đặc trưng rất dễ nhận biết; gỗ cành khô nhóm lửa bền nhiệt.', '{"leafShapeVi":"Lá kép lông chim chẵn mang 10–20 cặp lá chét thuôn nhỏ không nhọn đầu, màu xanh tươi.","stemBarkVi":"Thân gỗ lớn vỏ xám nâu nứt dọc thô; quả hình đậu cong dày 7–15 cm, vỏ giòn màu nâu khi chín.","odorVi":"Cơm quả có vị chua thanh đặc trưng.","habitatVi":"Đường làng, đồi thấp nắng ấm và vùng bán khô hạn Đông Nam Bộ – Trung Bộ."}'::jsonb, '[{"nameVi":"Me keo / Bò cạp nước / Các cây họ Đậu khác","scientificName":"Senna spp.","keyDifferencesVi":"Quả me có vỏ nâu nhám giòn dễ bóc để lộ thịt dẻo nâu sẫm bao quanh hạt cứng bóng; tránh nhầm quả họ Đậu dẹt cứng hoặc quả độc khác.","toxicitySummaryVi":"Không tự dùng quả họ Đậu lạ khi chưa đúng hình dáng quả me và vị chua đặc trưng."}]'::jsonb,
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
  'Cây gỗ nhỏ phổ biến khắp các vùng quê Việt Nam. Quả có 5 múi nổi rõ cắt ngang thành hình ngôi sao cực kỳ đặc trưng không nhầm lẫn; dùng tạo vị chua tự nhiên khi nấu chín. Lưu ý: người bệnh thận cần TUYỆT ĐỐI tránh ăn khế do chứa caramboxin và oxalate.', '{"leafShapeVi":"Lá kép lông chim lẻ 5–11 lá chét hình trứng thuôn đầu nhọn, hoa nhỏ màu hồng tím mọc thành chùm trên thân/cành.","stemBarkVi":"Thân gỗ nhỏ phân cành thấp; quả mọng 5 khía sâu cắt ngang hình sao 5 cánh, xanh chuyển vàng khi chín.","habitatVi":"Vườn nhà, bờ ao, đất ẩm giàu mùn khắp ba miền."}'::jsonb, '[{"nameVi":"Khế tây (Bilimbi)","scientificName":"Averrhoa bilimbi","keyDifferencesVi":"Khế tây quả tròn dài hơi tù không có 5 cạnh sắc hình ngôi sao và vị chua gắt hơn nhiều.","toxicitySummaryVi":"Không độc với người khoẻ mạnh nhưng NGUY HIỂM NGHIÊM TRỌNG đối với người suy thận mạn (độc tố caramboxin)."}]'::jsonb,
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
  'Cây thảo sống lâu năm họ Gừng có thân rễ phân nhánh ruột vàng cam rực rỡ. Lá lớn hình bầu dục nhọn dài màu xanh tươi; lát cắt thân rễ nhuộm vàng rõ da tay và thơm mùi nghệ ấm đặc trưng. Thuộc whitelist gia vị khi kiểm tra đủ 3 bước vật lý.', '{"leafShapeVi":"Lá lớn bản rộng hơn gừng (dài 30–60 cm, rộng 10–18 cm), cuống lá dài tạo bẹ đứng.","stemBarkVi":"Thân rễ ngầm phân nhánh chắc, vỏ nâu vàng nhạt, ruột màu vàng cam đậm rực rỡ.","odorVi":"Cắt củ toả mùi đất ấm cay nhẹ đặc trưng của nghệ vàng.","habitatVi":"Đất thịt nhẹ giàu mùn, hơi ẩm và thoáng sáng ở trung du, đồi núi thấp."}'::jsonb, '[{"nameVi":"Gừng / Nghệ đen / Ngải dại","scientificName":"Zingiber officinale","keyDifferencesVi":"Gừng có ruột vàng nhạt cay gắt hơn; nghệ đen ruột tím xám; các loài ngải dại có mùi hắc khó chịu và không phải gia vị phổ thông.","toxicitySummaryVi":"Không tự dùng thân rễ họ Gừng hoang dã không rõ mùi vị và màu ruột.","relatedEntryId":"zingiber_officinale"}]'::jsonb,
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
  'Cây bụi nhỏ họ Hoa môi có thân vuông hoá gỗ ở gốc, lá mọc đối có lông mịn và răng cưa thưa, cụm hoa bông dài đầu cành. Toàn thân giàu tinh dầu mùi hương nhu/đinh hương ấm mạnh rất dễ nhận biết; dùng lượng nhỏ làm gia vị thơm chín và xua muỗi ngoài trời.', '{"leafShapeVi":"Lá đơn mọc đối hình trứng thuôn đầu nhọn, mép răng cưa to, hai mặt có lông mịn.","stemBarkVi":"Thân tiết diện vuông, gốc hơi hoá gỗ nâu nhạt; cụm hoa nhỏ xếp vòng thành chùm thẳng đứng ở ngọn.","odorVi":"Vò lá dậy mùi thơm cay ấm đặc trưng của hương nhu/đinh hương (eugenol).","habitatVi":"Đất trống đủ nắng, đồi thấp, ven đường và vườn thuốc khắp Việt Nam."}'::jsonb, '[{"nameVi":"Húng quế / Cây dại họ Hoa môi","scientificName":"Lamiaceae spp.","keyDifferencesVi":"Cần xác nhận đồng thời thân vuông, lá đối có lông mịn VÀ mùi thơm ấm đặc trưng hương nhu; loại bỏ nếu mùi hắc lạ.","toxicitySummaryVi":"Chỉ dùng lượng nhỏ làm gia vị thơm sau khi hoàn tất checklist 3 bước và độ tin cậy >= 0.85."}]'::jsonb,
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
  'Cây thảo lớn họ Gừng cao 1,5–2 m mọc bụi dày vùng trung du và miền núi. Thân rễ cứng màu trắng ngà/hồng nhạt chia đốt, mùi thơm cay dịu khác hẳn gừng và nghệ; thuộc whitelist gia vị thơm khi đã vượt qua checklist 3 bước vật lý và độ tin cậy >= 0.85.', '{"leafShapeVi":"Lá hình mác thuôn dài 30–50 cm, xếp hai dãy rõ rệt dọc thân giả cao thẳng.","stemBarkVi":"Thân giả cao hơn gừng (1,5–2 m), cụm hoa chùm đứng trắng xanh điểm sọc hồng ở ngọn.","odorVi":"Bẻ thân rễ toả mùi thơm riềng cay ấm hơi ngọt đặc trưng.","habitatVi":"Đất thịt ẩm thoáng râm vùng đồi trung du và núi thấp khắp Việt Nam."}'::jsonb, '[{"nameVi":"Gừng / Riềng dại chưa định danh","scientificName":"Zingiber officinale","keyDifferencesVi":"Gừng thấp hơn, củ mềm nhiều nước ruột vàng cay nồng; riềng thân cao cứng và củ chắc nhiều xơ trắng ngà có mùi thơm riềng riêng.","toxicitySummaryVi":"Không tự dùng thân rễ hoang không rõ mùi thơm đặc trưng của riềng.","relatedEntryId":"zingiber_officinale"}]'::jsonb,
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

-- 5. entry_part_state_tags (82 active mappings)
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

COMMIT;
