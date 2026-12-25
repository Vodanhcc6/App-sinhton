-- =============================================================================
-- App-sinhton Curated Recipes & Regional Availability Seed
-- Generated from packages/core/src/data/*.ts (46 recipes: 36 bushcraft + 10 culinary, 464 availability rows)
-- Safe to re-run: uses INSERT ... ON CONFLICT DO UPDATE throughout.
-- Exact alignment with SPEC-00 DDL (0001_initial_schema_and_rls.sql).
-- =============================================================================

BEGIN;

-- 1. recipes (46 curated rows)
INSERT INTO recipes (id, title_vi, category, risk_level, difficulty, estimated_minutes, summary_vi, steps_vi, safety_checklist_vi, safety_warnings_vi, status, review_level, reviewed_by, reviewed_at, sources, license_tag, is_quarantined, created_at, updated_at)
VALUES ('bui_nhui_to_chim_chong_am', 'Bùi nhùi tổ chim chống ẩm', 'bushcraft_utility', 'medium', 1, 10, 'Tạo ổ bùi nhùi dạng tổ chim bằng xơ khô dễ cháy trộn lõi nhựa cây bắt lửa (nhựa thông, dầu rái) giúp tia lửa từ đá lửa hoặc bật lửa bùng nhanh và giữ cháy lâu hơn trong môi trường rừng ẩm.', '[{"stepNumber":1,"titleVi":"Tơi mịn xơ khô và dọn nền đốt","instructionVi":"Quét sạch lá khô thành vòng đất khoáng rộng ít nhất 1 m. Vò tơi xơ dừa, vỏ tràm khô hoặc bông cỏ lau thành lớp sợi mềm mịn đường kính khoảng 10–12 cm."},{"stepNumber":2,"titleVi":"Tạo lòng tổ và trộn nhựa bắt lửa","instructionVi":"Ấn lõm nhẹ giữa ổ xơ thành hình tổ chim. Cạo vụn hoặc xé nhỏ mẩu nhựa thông/dầu rái khô cỡ hạt đậu phộng đặt gọn vào tâm lõm, phủ thêm một nhúm xơ thật mịn lên trên.","safetyNoteVi":"Không dùng nhựa trắng đục từ loài lạ (dễ là trúc đào, mướp xác hoặc thầu dầu)."},{"stepNumber":3,"titleVi":"Đánh tia lửa và thổi nhẹ giữ ngọn","instructionVi":"Gạt mạnh đá lửa (ferro rod) ở góc 45° hướng tia lửa thẳng vào tâm ổ. Khi khói trắng chuyển thành than hồng, nâng nhẹ ổ quay lưng về phía gió và thổi hơi đều tay cho đến khi bùng lửa.","timerSeconds":60,"safetyNoteVi":"Đặt ổ xuống ngay khi lửa bùng để tránh bỏng tay; chuẩn bị sẵn củi mồi kế bên."}]'::jsonb, '["Đã quét sạch lá khô tạo vành đất khoáng rộng tối thiểu 1 m quanh điểm đốt.","Đã xác nhận nhựa dùng là nhựa thông/dầu rái khô, không phải nhựa trắng lạ gây độc."]'::jsonb, '["Khói nhựa cháy rất nóng và có thể nhỏ giọt gây bỏng da; không cầm tổ cháy lâu trên tay.","Không thử nhóm lửa trong lán bạt kín. Nếu xảy ra cháy lan hoặc bỏng nặng, gọi 112."]'::jsonb, 'approved', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-19T14:40:00Z', '[{"title":"Bushcraft 101: A Field Guide to the Art of Wilderness Survival","author":"Dave Canterbury (Adams Media, 2014, ISBN 978-1440579776)","licenseTag":"academic-only","accessedAt":"2026-12-19"},{"title":"FM 3-05.70 (FM 21-76) U.S. Army Survival Manual","author":"U.S. Department of the Army","url":"https://commons.wikimedia.org/wiki/File:FM_3-05.70_(FM_21-76)_Survival_-_May_2002.pdf","licenseTag":"CC0","accessedAt":"2026-12-19"}]'::jsonb, 'self-authored', false, '2026-12-19T14:40:00Z', '2026-12-19T14:40:00Z')
ON CONFLICT (id) DO UPDATE SET
  title_vi = EXCLUDED.title_vi,
  category = EXCLUDED.category,
  risk_level = EXCLUDED.risk_level,
  difficulty = EXCLUDED.difficulty,
  estimated_minutes = EXCLUDED.estimated_minutes,
  summary_vi = EXCLUDED.summary_vi,
  steps_vi = EXCLUDED.steps_vi,
  safety_checklist_vi = EXCLUDED.safety_checklist_vi,
  safety_warnings_vi = EXCLUDED.safety_warnings_vi,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;
INSERT INTO recipes (id, title_vi, category, risk_level, difficulty, estimated_minutes, summary_vi, steps_vi, safety_checklist_vi, safety_warnings_vi, status, review_level, reviewed_by, reviewed_at, sources, license_tag, is_quarantined, created_at, updated_at)
VALUES ('que_cui_tuoc_long_vu', 'Que củi tước lông vũ (feather stick)', 'bushcraft_utility', 'medium', 2, 15, 'Kỹ thuật bào mỏng thớ gỗ khô thành các dải xoăn bám dính quanh thân que giống lông vũ, giúp tăng diện tích tiếp xúc oxy để nhóm lửa hiệu quả khi không tìm được xơ cỏ khô.', '[{"stepNumber":1,"titleVi":"Chọn cành gỗ khô không mục","instructionVi":"Chọn đoạn gỗ khô đường kính 2–3 cm dài khoảng 25–30 cm (ưu tiên cành chết treo trên cây). Tước bỏ toàn bộ lớp vỏ ẩm bên ngoài để lộ lõi gỗ khô."},{"stepNumber":2,"titleVi":"Tỳ chắc que và bào dải mỏng","instructionVi":"Tỳ đầu dưới que gỗ cố định lên gốc gỗ hoặc tảng đá chắc chắn (tránh tỳ vào đùi). Nghiêng lưỡi dao găm một góc nông và đẩy dọc từ giữa xuống sát đáy, tạo dải gỗ mỏng xoăn cuộn không đứt rời.","safetyNoteVi":"Giữ bàn tay và chân luôn nằm phía sau/ngoài quỹ đạo lưỡi dao."},{"stepNumber":3,"titleVi":"Xoay đều tạo chùm 3–5 que và châm lửa","instructionVi":"Xoay que để bào đều các cạnh, làm tối thiểu 3–5 que rồi xếp chéo hình chóp nhỏ trên nền đất khoáng và châm lửa từ phần dải mỏng phía dưới cùng.","timerSeconds":90}]'::jsonb, '["Cố định đầu que trên bệ cứng, tuyệt đối không bào hướng lưỡi dao về phía đùi.","Đã loại bỏ vỏ ướt và kiểm tra gỗ không thuộc loài có nhựa độc (trúc đào, lá ngón)."]'::jsonb, '["Nguy cơ đứt tay cao khi dùng dao gấp không khoá lưỡi hoặc bào vội khi trời lạnh tê tay.","Nếu bị vết cắt sâu chảy máu không cầm được, ép băng chặt và gọi ngay 112."]'::jsonb, 'approved', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-19T14:40:00Z', '[{"title":"Bushcraft 101: A Field Guide to the Art of Wilderness Survival","author":"Dave Canterbury (Adams Media, 2014, ISBN 978-1440579776)","licenseTag":"academic-only","accessedAt":"2026-12-19"},{"title":"SAS Survival Handbook (3rd ed.)","author":"John \"Lofty\" Wiseman (HarperCollins, 2014, ISBN 978-0062378071)","licenseTag":"academic-only","accessedAt":"2026-12-19"}]'::jsonb, 'self-authored', false, '2026-12-19T14:40:00Z', '2026-12-19T14:40:00Z')
ON CONFLICT (id) DO UPDATE SET
  title_vi = EXCLUDED.title_vi,
  category = EXCLUDED.category,
  risk_level = EXCLUDED.risk_level,
  difficulty = EXCLUDED.difficulty,
  estimated_minutes = EXCLUDED.estimated_minutes,
  summary_vi = EXCLUDED.summary_vi,
  steps_vi = EXCLUDED.steps_vi,
  safety_checklist_vi = EXCLUDED.safety_checklist_vi,
  safety_warnings_vi = EXCLUDED.safety_warnings_vi,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;
INSERT INTO recipes (id, title_vi, category, risk_level, difficulty, estimated_minutes, summary_vi, steps_vi, safety_checklist_vi, safety_warnings_vi, status, review_level, reviewed_by, reviewed_at, sources, license_tag, is_quarantined, created_at, updated_at)
VALUES ('danh_lua_da_cung_thach_anh', 'Đánh lửa bằng đá cứng/thạch anh và bùi nhùi', 'bushcraft_utility', 'medium', 3, 20, 'Sử dụng cạnh sắc của đá cứng (đá lửa, thạch anh, mã não có độ cứng cao hơn thép) để gạt tạo tia lửa cơ học lên bùi nhùi xơ khô khi cần tiết kiệm nhiên liệu bật lửa.', '[{"stepNumber":1,"titleVi":"Chọn và kiểm tra đá cạnh sắc","instructionVi":"Chọn viên đá lửa/thạch anh đặc chắc, gõ nhẹ kiểm tra cạnh sắc không vỡ vụn thành bột. Kiểm tra bề mặt không dính nước hoặc rêu ẩm.","safetyNoteVi":"Tuyệt đối không nung nóng đá suối ẩm trong lửa vì có nguy cơ nổ văng mảnh."},{"stepNumber":2,"titleVi":"Kê sát bùi nhùi xơ mịn khô","instructionVi":"Đặt ổ xơ khô tơi mịn ngay dưới mép đá sao cho tia lửa rơi thẳng vào tâm. Giữ chặt viên đá bằng tay không thuận, đặt ngón tay xa lưỡi cạnh sắc."},{"stepNumber":3,"titleVi":"Đánh góc sắc và nuôi than hồng","instructionVi":"Gạt nhanh sống thép của thanh đá lửa/bộ đánh lửa thép carbon dọc cạnh sắc đá cứng theo góc 30–45°. Ngay khi xuất hiện điểm đỏ, khum gió nhẹ và thổi đều tới khi cháy bùng.","timerSeconds":120,"safetyNoteVi":"Không dùng lưỡi sắc của dao găm để gạt đá vì dễ làm mẻ lưỡi và trượt gây chấn thương."}]'::jsonb, '["Dùng sống thép/mặt lưng an toàn hoặc búa đánh lửa thay vì lưỡi cắt sắc của dao.","Đứng nghiêng mắt tránh mảnh đá li ti văng khi va chạm."]'::jsonb, '["Mảnh đá cứng khi gõ có thể văng sắc vào mắt; luôn che mắt hoặc quay góc mặt khi gạt mạnh.","Tia lửa nhỏ dễ bị gió thổi lệch sang lá khô xung quanh; chỉ thực hiện trên nền đất khoáng sạch."]'::jsonb, 'approved', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-19T14:40:00Z', '[{"title":"FM 3-05.70 (FM 21-76) U.S. Army Survival Manual","author":"U.S. Department of the Army","url":"https://commons.wikimedia.org/wiki/File:FM_3-05.70_(FM_21-76)_Survival_-_May_2002.pdf","licenseTag":"CC0","accessedAt":"2026-12-19"},{"title":"SAS Survival Handbook (3rd ed.)","author":"John \"Lofty\" Wiseman (HarperCollins, 2014, ISBN 978-0062378071)","licenseTag":"academic-only","accessedAt":"2026-12-19"}]'::jsonb, 'self-authored', false, '2026-12-19T14:40:00Z', '2026-12-19T14:40:00Z')
ON CONFLICT (id) DO UPDATE SET
  title_vi = EXCLUDED.title_vi,
  category = EXCLUDED.category,
  risk_level = EXCLUDED.risk_level,
  difficulty = EXCLUDED.difficulty,
  estimated_minutes = EXCLUDED.estimated_minutes,
  summary_vi = EXCLUDED.summary_vi,
  steps_vi = EXCLUDED.steps_vi,
  safety_checklist_vi = EXCLUDED.safety_checklist_vi,
  safety_warnings_vi = EXCLUDED.safety_warnings_vi,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;
INSERT INTO recipes (id, title_vi, category, risk_level, difficulty, estimated_minutes, summary_vi, steps_vi, safety_checklist_vi, safety_warnings_vi, status, review_level, reviewed_by, reviewed_at, sources, license_tag, is_quarantined, created_at, updated_at)
VALUES ('bo_duoc_nhua_thong_di_dem', 'Bó đuốc nhựa thông/dầu rái đi đêm khẩn cấp', 'bushcraft_utility', 'high', 2, 20, 'Chế tạo bó đuốc dự phòng ngắn hạn từ cán gỗ cứng bọc nhựa thông hoặc dầu rái giúp chiếu sáng tạm thời, phát tín hiệu khẩn cấp khi đèn pin sắp cạn pin giữa rừng.', '[{"stepNumber":1,"titleVi":"Chọn cán gỗ cứng chắc và chẻ đầu bó","instructionVi":"Chọn thanh gỗ khô cứng hoặc cành chắc dài 60–80 cm, đường kính 3–4 cm để giữ khoảng cách an toàn cho tay. Chẻ chữ thập nhẹ khoảng 12 cm ở đầu trên làm hốc giữ nhựa."},{"stepNumber":2,"titleVi":"Nhồi nhựa bắt lửa và quấn cố định bằng vỏ ẩm","instructionVi":"Nhét các mẩu nhựa thông hoặc dầu rái khô đã xác định đúng loài vào khe chẻ. Chêm thêm dăm gỗ nhỏ xung quanh và quấn chặt bằng sợi dây/vỏ cây ẩm ở phần cổ dưới để chặn nhựa chảy xuống tay.","safetyNoteVi":"Đảm bảo có đèn pin dự phòng sáng trước khi châm đuốc để luôn làm chủ tầm nhìn."},{"stepNumber":3,"titleVi":"Châm lửa kiểm thử và quy trình dập tắt","instructionVi":"Châm lửa từ dưới rìa nhựa trên bãi đất trống xa tán cây. Giữ đuốc hơi chếch hướng lên và ra xa mặt/áo mưa nylon. Sau khi sử dụng xong, vùi đầu đuốc xuống đất khoáng và tưới nước kiểm tra nguội hẳn.","timerSeconds":180,"safetyNoteVi":"Không vẩy đuốc mạnh qua lại làm nhựa nóng bắn tung toé."}]'::jsonb, '["Đã xác nhận nhựa thu thập thuộc loài cây dầu/thông an toàn chế tạo, không phải nhựa trắng độc.","Đã chuẩn bị sẵn đèn pin dự phòng còn pin và bình nước/đất cát dập tắt ngay khi cần.","Đã kiểm tra trang phục không rũ vải sợi tổng hợp dễ bắt cháy trước khi di chuyển với đuốc."]'::jsonb, '["Rủi ro cao: Nhựa thông/dầu rái cháy nhỏ giọt nhiệt độ cao, dễ gây bỏng sâu và cháy rừng lan nhanh khi gặp gió.","Không bao giờ mang đuốc đang cháy dưới mái lán bạt, gần rừng cỏ tranh khô hoặc trong hang kín. Gọi ngay 112 nếu xảy ra cháy rừng hoặc bỏng nặng."]'::jsonb, 'approved', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-19T14:40:00Z', '[{"title":"FM 3-05.70 (FM 21-76) U.S. Army Survival Manual","author":"U.S. Department of the Army","url":"https://commons.wikimedia.org/wiki/File:FM_3-05.70_(FM_21-76)_Survival_-_May_2002.pdf","licenseTag":"CC0","accessedAt":"2026-12-19"},{"title":"SAS Survival Handbook (3rd ed.)","author":"John \"Lofty\" Wiseman (HarperCollins, 2014, ISBN 978-0062378071)","licenseTag":"academic-only","accessedAt":"2026-12-19"}]'::jsonb, 'self-authored', false, '2026-12-19T14:40:00Z', '2026-12-19T14:40:00Z')
ON CONFLICT (id) DO UPDATE SET
  title_vi = EXCLUDED.title_vi,
  category = EXCLUDED.category,
  risk_level = EXCLUDED.risk_level,
  difficulty = EXCLUDED.difficulty,
  estimated_minutes = EXCLUDED.estimated_minutes,
  summary_vi = EXCLUDED.summary_vi,
  steps_vi = EXCLUDED.steps_vi,
  safety_checklist_vi = EXCLUDED.safety_checklist_vi,
  safety_warnings_vi = EXCLUDED.safety_warnings_vi,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;
INSERT INTO recipes (id, title_vi, category, risk_level, difficulty, estimated_minutes, summary_vi, steps_vi, safety_checklist_vi, safety_warnings_vi, status, review_level, reviewed_by, reviewed_at, sources, license_tag, is_quarantined, created_at, updated_at)
VALUES ('bo_cui_moi_hinh_chop_teepee', 'Bếp lửa mồi hình chóp (teepee fire lay)', 'bushcraft_utility', 'medium', 1, 15, 'Cấu trúc xếp củi kinh điển hình nón tạo luồng đối lưu không khí hút oxy từ đáy lên đỉnh, giúp bốc lửa nhanh và tập trung nhiệt cao để đun sôi nước nhanh chóng.', '[{"stepNumber":1,"titleVi":"Tạo nền cách ẩm và phân loại củi","instructionVi":"Dọn sạch vành đất khoáng rộng 1.5 m. Nếu nền đất ướt, xếp 3–4 thanh gỗ tươi song song làm sàn cách ẩm. Phân tách sẵn củi tăm, củi trung và củi chính."},{"stepNumber":2,"titleVi":"Dựng chóp quanh ổ bùi nhùi","instructionVi":"Đặt ổ bùi nhùi khô ở tâm. Dựng củi tăm nhỏ tựa nghiêng chụm đầu vào nhau như lều chóp quanh ổ, chừa một \"cửa gió\" quay về hướng gió thổi tới."},{"stepNumber":3,"titleVi":"Châm lửa và nâng dần kích cỡ củi","instructionVi":"Châm lửa từ phía cửa gió vào đáy ổ bùi nhùi. Khi ngọn lửa vượt qua đỉnh chóp, lần lượt bổ sung củi trung rồi củi chính xung quanh bên ngoài cho đến khi tạo nền than hồng đều.","timerSeconds":180}]'::jsonb, '["Không dựng bếp dưới tán lá thấp hoặc cành khô mục có thể bắt nhiệt.","Đã xếp sẵn vòng đá khô/gờ đất (không dùng đá suối ướt dễ nổ) và có sẵn nước dập tắt."]'::jsonb, '["Lửa hình chóp cháy nhanh và bùng cao; luôn giữ đồ dùng nhựa, bạt và quần áo cách bếp tối thiểu 1.5 m.","Theo dõi sát gió tạt tránh tàn lửa bay sang cỏ tranh khô; gọi 112 nếu mất kiểm soát đám cháy."]'::jsonb, 'approved', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-19T14:40:00Z', '[{"title":"FM 3-05.70 (FM 21-76) U.S. Army Survival Manual","author":"U.S. Department of the Army","url":"https://commons.wikimedia.org/wiki/File:FM_3-05.70_(FM_21-76)_Survival_-_May_2002.pdf","licenseTag":"CC0","accessedAt":"2026-12-19"},{"title":"Bushcraft 101: A Field Guide to the Art of Wilderness Survival","author":"Dave Canterbury (Adams Media, 2014, ISBN 978-1440579776)","licenseTag":"academic-only","accessedAt":"2026-12-19"}]'::jsonb, 'self-authored', false, '2026-12-19T14:40:00Z', '2026-12-19T14:40:00Z')
ON CONFLICT (id) DO UPDATE SET
  title_vi = EXCLUDED.title_vi,
  category = EXCLUDED.category,
  risk_level = EXCLUDED.risk_level,
  difficulty = EXCLUDED.difficulty,
  estimated_minutes = EXCLUDED.estimated_minutes,
  summary_vi = EXCLUDED.summary_vi,
  steps_vi = EXCLUDED.steps_vi,
  safety_checklist_vi = EXCLUDED.safety_checklist_vi,
  safety_warnings_vi = EXCLUDED.safety_warnings_vi,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;
INSERT INTO recipes (id, title_vi, category, risk_level, difficulty, estimated_minutes, summary_vi, steps_vi, safety_checklist_vi, safety_warnings_vi, status, review_level, reviewed_by, reviewed_at, sources, license_tag, is_quarantined, created_at, updated_at)
VALUES ('bep_ho_dakota_kin_gio', 'Bếp hố Dakota kín gió và ít khói', 'bushcraft_utility', 'high', 2, 35, 'Kiểu bếp hai hố nối thông dưới lòng đất khoáng theo FM 21-76: hút gió tự nhiên qua hầm nghiêng giúp củi cháy triệt để, ít khói, chắn gió mạnh và giữ nhiệt cực tốt để nấu nướng.', '[{"stepNumber":1,"titleVi":"Chọn đất khoáng và đào hố đốt","instructionVi":"Chọn vùng đất sét/đất khoáng chắc, sạch rễ cây và cách xa rừng thông/đất than bùn. Đào hố đốt đường kính 25–30 cm, sâu khoảng 30 cm (hơi phình nhẹ ở đáy).","safetyNoteVi":"Tuyệt đối không đào bếp trên đất giàu mùn hữu cơ hoặc đan dày rễ thông vì nguy cơ cháy ngầm."},{"stepNumber":2,"titleVi":"Đào hố hút gió và thông hầm đáy","instructionVi":"Ở hướng đón gió cách miệng hố đốt 25–30 cm, đào một hố nhỏ hơn (đường kính ~15 cm) và khoét nghiêng nối thông với đáy hố đốt bằng đường hầm rộng khoảng 10 cm."},{"stepNumber":3,"titleVi":"Nhóm lửa và hoàn trả mặt bằng sau dùng","instructionVi":"Xếp củi khô thẳng đứng vào hố đốt, mồi bằng xơ khô phía đáy gần cửa hầm. Khi dùng xong, tưới ngập nước cả hai hố, khuấy kỹ tro nguội lạnh hoàn toàn rồi lấp chặt đất cũ trả lại hiện trạng (Leave No Trace).","timerSeconds":300}]'::jsonb, '["Đã đào thử kiểm tra là đất khoáng sạch rễ cây khô, không phải đất than bùn hay mùn thông.","Đã chuẩn bị đủ nước và đất để dập ngập và lấp trả nguyên trạng hai hố sau khi dùng.","Không dựng bếp tại khu vực cắm trại cấm đào đất hoặc sát bờ sạt lở."]'::jsonb, '["Rủi ro cao: Bếp âm dưới đất rất dễ cháy ngầm âm ỉ qua hệ rễ cây nếu không kiểm tra kỹ đất khoáng và dập ngập nước.","Không ngồi hố gió ngược khói để tránh hít CO. Gọi ngay 112 nếu phát hiện khói bốc từ mặt đất xung quanh sau khi tắt bếp."]'::jsonb, 'approved', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-19T14:40:00Z', '[{"title":"FM 3-05.70 (FM 21-76) U.S. Army Survival Manual","author":"U.S. Department of the Army","url":"https://commons.wikimedia.org/wiki/File:FM_3-05.70_(FM_21-76)_Survival_-_May_2002.pdf","licenseTag":"CC0","accessedAt":"2026-12-19"},{"title":"The 7 Principles of Leave No Trace","author":"Leave No Trace Center for Outdoor Ethics","url":"https://lnt.org/why/7-principles/","licenseTag":"academic-only","accessedAt":"2026-12-19"}]'::jsonb, 'self-authored', false, '2026-12-19T14:40:00Z', '2026-12-19T14:40:00Z')
ON CONFLICT (id) DO UPDATE SET
  title_vi = EXCLUDED.title_vi,
  category = EXCLUDED.category,
  risk_level = EXCLUDED.risk_level,
  difficulty = EXCLUDED.difficulty,
  estimated_minutes = EXCLUDED.estimated_minutes,
  summary_vi = EXCLUDED.summary_vi,
  steps_vi = EXCLUDED.steps_vi,
  safety_checklist_vi = EXCLUDED.safety_checklist_vi,
  safety_warnings_vi = EXCLUDED.safety_warnings_vi,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;
INSERT INTO recipes (id, title_vi, category, risk_level, difficulty, estimated_minutes, summary_vi, steps_vi, safety_checklist_vi, safety_warnings_vi, status, review_level, reviewed_by, reviewed_at, sources, license_tag, is_quarantined, created_at, updated_at)
VALUES ('u_giu_than_hong_qua_dem', 'Ổ ủ giữ than hồng qua đêm an toàn', 'bushcraft_utility', 'high', 2, 25, 'Kỹ thuật ủ các khúc gỗ cứng già cháy thành than dày dưới lớp tro nguội nhằm giảm nguồn oxy, giúp duy trì than âm ỉ để nhóm lại lửa buổi sáng lạnh ẩm mà không phải tốn nhiên liệu đánh lửa lại.', '[{"stepNumber":1,"titleVi":"Mở rộng vành đai chống cháy lan","instructionVi":"Mở rộng vòng đất khoáng quanh bếp thành đường kính tối thiểu 2 m, quét sạch lá rụng và cành khô. Di dời toàn bộ bạt, ba lô và củi dự trữ xa ít nhất 1.5–2 m."},{"stepNumber":2,"titleVi":"Gom than hồng và bổ sung gỗ cứng chắc","instructionVi":"Đợi lửa tàn thành lớp than đỏ dày, gạt gọn vào giữa vòng bếp khoáng và đặt 2–3 khúc gỗ cứng khô đường kính 8–12 cm sát lên trên để giữ lõi nhiệt lâu."},{"stepNumber":3,"titleVi":"Phủ tro dày kiểm soát gió và thổi lại buổi sáng","instructionVi":"Phủ kín lớp tro nguội dày 5–8 cm lên toàn bộ than và khúc gỗ (không còn ngọn lửa mở). Sáng hôm sau bới nhẹ lớp tro, đặt xơ khô mịn lên than ấm và thổi nhẹ để bùng lửa. Trước khi rời bãi trại, bắt buộc tưới nước nguội hoàn toàn.","timerSeconds":180,"safetyNoteVi":"Nếu gió giật mạnh trong đêm, không ủ than mà phải dập tắt hẳn bằng nước."}]'::jsonb, '["Vành đai đất khoáng đạt tối thiểu 2 m và không có rễ cây ngầm hay thảm lá khô xung quanh.","Đã đảm bảo khoảng cách an toàn tối thiểu 2 m giữa ổ ủ và lán/võng ngủ tránh khí CO và tàn lửa.","Thời tiết lặng gió; có sẵn nước dập tắt hoàn toàn nếu gió nổi lên bất ngờ."]'::jsonb, '["Rủi ro cao: Ổ ủ than ban đêm có thể bùng phát thành cháy rừng nếu gió đổi chiều đột ngột, hoặc gây ngộ độc CO nếu đặt sát lán kín.","Tuyệt đối không ngủ quên khi lửa mở còn cháy. Khi có sự cố bỏng hoặc cháy lan, gọi 112."]'::jsonb, 'approved', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-19T14:40:00Z', '[{"title":"SAS Survival Handbook (3rd ed.)","author":"John \"Lofty\" Wiseman (HarperCollins, 2014, ISBN 978-0062378071)","licenseTag":"academic-only","accessedAt":"2026-12-19"},{"title":"FM 3-05.70 (FM 21-76) U.S. Army Survival Manual","author":"U.S. Department of the Army","url":"https://commons.wikimedia.org/wiki/File:FM_3-05.70_(FM_21-76)_Survival_-_May_2002.pdf","licenseTag":"CC0","accessedAt":"2026-12-19"}]'::jsonb, 'self-authored', false, '2026-12-19T14:40:00Z', '2026-12-19T14:40:00Z')
ON CONFLICT (id) DO UPDATE SET
  title_vi = EXCLUDED.title_vi,
  category = EXCLUDED.category,
  risk_level = EXCLUDED.risk_level,
  difficulty = EXCLUDED.difficulty,
  estimated_minutes = EXCLUDED.estimated_minutes,
  summary_vi = EXCLUDED.summary_vi,
  steps_vi = EXCLUDED.steps_vi,
  safety_checklist_vi = EXCLUDED.safety_checklist_vi,
  safety_warnings_vi = EXCLUDED.safety_warnings_vi,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;
INSERT INTO recipes (id, title_vi, category, risk_level, difficulty, estimated_minutes, summary_vi, steps_vi, safety_checklist_vi, safety_warnings_vi, status, review_level, reviewed_by, reviewed_at, sources, license_tag, is_quarantined, created_at, updated_at)
VALUES ('bo_loc_nuoc_tho_ba_tang_ong_tre', 'Bộ lọc nước thô 3 tầng trong ống tre (bắt buộc đun sôi)', 'bushcraft_utility', 'high', 2, 30, 'Lắp đặt cột lọc trọng lực 3 tầng (sỏi/cát sạch – than củi sạch đập vụn – vải lọc thô) trong ống tre già để loại bỏ bùn cặn và giảm mùi hữu cơ trước khi đun sôi tiệt trùng bằng ca inox.', '[{"stepNumber":1,"titleVi":"Tạo ống lọc tre có lỗ thoát đáy","instructionVi":"Cắt đoạn ống tre già đường kính 8–10 cm dài 40–50 cm, giữ lại 1 đốt kín ở đáy. Khoan/đục 5–7 lỗ nhỏ cỡ 3–4 mm ở đáy để nước nhỏ giọt thoát ra đều, rồi tráng sạch mặt trong."},{"stepNumber":2,"titleVi":"Xếp 3 tầng vật liệu lọc từ đáy lên","instructionVi":"Đặt 2 lớp vải lọc thô gấp gọn ở đáy chặn hạt bụi trôi. Lần lượt nén chặt từ dưới lên: tầng 1 than củi sạch (từ gỗ không độc) đập vụn dày 7–10 cm, tầng 2 cát suối sạch đã đãi kỹ dày 10 cm, tầng 3 sỏi cuội nhỏ trên cùng dày 5–7 cm. Xối bỏ lượt nước đầu cho đến khi hết đen bụi than.","safetyNoteVi":"Chỉ dùng than từ gỗ không độc, không dùng than từ gỗ xử lý hoá chất hay nhựa công nghiệp."},{"stepNumber":3,"titleVi":"Hứng nước lọc và BẮT BUỘC đun sôi sùng sục","instructionVi":"Rót từ từ nước đục vào miệng ống, hứng nước trong vào ca inox. Đặt ca lên bếp đun sôi sùng sục tối thiểu 1 phút ở mực thấp và tối thiểu 3 phút ở độ cao trên 1.981 m (khuyến nghị chung 3 phút), để nguội mới uống.","timerSeconds":180,"safetyNoteVi":"Lọc thô KHÔNG diệt được vi khuẩn, virus hay ký sinh trùng. Tuyệt đối không bỏ qua bước đun sôi."}]'::jsonb, '["Đã loại trừ nguồn nước có váng dầu, bọt lạ, mùi hoá chất hoặc gần khu thuốc bảo vệ thực vật.","Đã xác nhận than củi lấy từ gỗ không độc và cát sỏi được rửa sạch bùn đất trước khi xếp tầng.","Cam kết đun sôi sùng sục nước sau lọc trong ca inox tối thiểu 3 phút trước khi uống."]'::jsonb, '["Rủi ro cao: Uống nước chỉ qua lọc tre/cát/than mà không đun sôi vẫn có nguy cơ nhiễm E. coli, Giardia, ký sinh trùng gây tiêu chảy mất nước nghiêm trọng.","Đun sôi không loại bỏ được kim loại nặng hay thuốc trừ sâu. Nếu xuất hiện đau bụng dữ dội, nôn ói liên tục, gọi ngay 112."]'::jsonb, 'approved', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-19T14:40:00Z', '[{"title":"How to Make Water Safe in an Emergency","author":"Centers for Disease Control and Prevention (CDC)","url":"https://www.cdc.gov/water-emergency/about/index.html","licenseTag":"CC0","accessedAt":"2026-12-19"},{"title":"Two Ways to Purify Water","author":"U.S. National Park Service (NPS)","url":"https://www.nps.gov/articles/2wayspurifywater.htm","licenseTag":"CC0","accessedAt":"2026-12-19"},{"title":"FM 3-05.70 (FM 21-76) U.S. Army Survival Manual","author":"U.S. Department of the Army","url":"https://commons.wikimedia.org/wiki/File:FM_3-05.70_(FM_21-76)_Survival_-_May_2002.pdf","licenseTag":"CC0","accessedAt":"2026-12-19"}]'::jsonb, 'self-authored', false, '2026-12-19T14:40:00Z', '2026-12-19T14:40:00Z')
ON CONFLICT (id) DO UPDATE SET
  title_vi = EXCLUDED.title_vi,
  category = EXCLUDED.category,
  risk_level = EXCLUDED.risk_level,
  difficulty = EXCLUDED.difficulty,
  estimated_minutes = EXCLUDED.estimated_minutes,
  summary_vi = EXCLUDED.summary_vi,
  steps_vi = EXCLUDED.steps_vi,
  safety_checklist_vi = EXCLUDED.safety_checklist_vi,
  safety_warnings_vi = EXCLUDED.safety_warnings_vi,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;
INSERT INTO recipes (id, title_vi, category, risk_level, difficulty, estimated_minutes, summary_vi, steps_vi, safety_checklist_vi, safety_warnings_vi, status, review_level, reviewed_by, reviewed_at, sources, license_tag, is_quarantined, created_at, updated_at)
VALUES ('dun_soi_tiet_trung_nuoc_ca_inox', 'Đun sôi tiệt trùng nước uống trong ca inox', 'bushcraft_utility', 'high', 1, 15, 'Phương pháp khử khuẩn sinh học đáng tin cậy nhất ngoài thực địa theo khuyến cáo CDC/NPS: đun sôi sùng sục nước sạch/đã lọc cặn trong ca thép không gỉ đơn lớp trước khi sử dụng.', '[{"stepNumber":1,"titleVi":"Kiểm tra nguồn nước và đổ vào ca inox","instructionVi":"Ưu tiên nước suối chảy trong hoặc đã qua vải lọc bùn cặn. Đổ đầy khoảng 80% dung tích ca inox để tránh sôi trào dập lửa, bỏ nắp nhựa (nếu có) trước khi đặt lên bếp."},{"stepNumber":2,"titleVi":"Đặt vững trên nền than hoặc kiềng đá","instructionVi":"Nhóm bếp nhỏ ổn định bằng gỗ khô, đặt ca cân bằng trên kiềng hoặc 3 hòn đá khô không ẩm (tránh đá cuội ngập nước dễ nứt nổ).","safetyNoteVi":"Dùng que gỗ hoặc khăn khô dày khi nhấc quai ca tránh bỏng kim loại nóng."},{"stepNumber":3,"titleVi":"Đun sôi sùng sục đủ thời gian chuẩn","instructionVi":"Khi mặt nước nổi bọt lớn cuộn đều (full rolling boil), bắt đầu tính giờ tối thiểu 1 phút ở vùng thấp và 3 phút ở độ cao trên 1.981 m (khuyến nghị giữ 3 phút ngoài thực địa). Nhấc xuống đậy kín, để nguội hoàn toàn mới rót vào bình.","timerSeconds":180}]'::jsonb, '["Ca inox là loại đơn lớp không tráng nhựa hay sơn hoá học phía trong/ngoài.","Đã loại bỏ nguồn nước nghi ngờ ô nhiễm hoá chất, thuốc trừ sâu hoặc váng dầu.","Đếm đúng thời gian sôi cuộn sùng sục tối thiểu 1 phút (3 phút ở vùng núi cao)."]'::jsonb, '["Rủi ro cao: Bỏng nước sôi thực địa rất nguy hiểm khi thiếu nước rửa sạch; luôn chờ nước nguội bớt trước khi di chuyển ca.","Đun sôi không xử lý được độc tố hoá học hay kim loại nặng. Trường hợp bỏng nặng hoặc ngộ độc nước, gọi ngay 112."]'::jsonb, 'approved', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-19T14:40:00Z', '[{"title":"How to Make Water Safe in an Emergency","author":"Centers for Disease Control and Prevention (CDC)","url":"https://www.cdc.gov/water-emergency/about/index.html","licenseTag":"CC0","accessedAt":"2026-12-19"},{"title":"Two Ways to Purify Water","author":"U.S. National Park Service (NPS)","url":"https://www.nps.gov/articles/2wayspurifywater.htm","licenseTag":"CC0","accessedAt":"2026-12-19"}]'::jsonb, 'self-authored', false, '2026-12-19T14:40:00Z', '2026-12-19T14:40:00Z')
ON CONFLICT (id) DO UPDATE SET
  title_vi = EXCLUDED.title_vi,
  category = EXCLUDED.category,
  risk_level = EXCLUDED.risk_level,
  difficulty = EXCLUDED.difficulty,
  estimated_minutes = EXCLUDED.estimated_minutes,
  summary_vi = EXCLUDED.summary_vi,
  steps_vi = EXCLUDED.steps_vi,
  safety_checklist_vi = EXCLUDED.safety_checklist_vi,
  safety_warnings_vi = EXCLUDED.safety_warnings_vi,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;
INSERT INTO recipes (id, title_vi, category, risk_level, difficulty, estimated_minutes, summary_vi, steps_vi, safety_checklist_vi, safety_warnings_vi, status, review_level, reviewed_by, reviewed_at, sources, license_tag, is_quarantined, created_at, updated_at)
VALUES ('dun_nuoc_khan_cap_ong_tre_tuoi', 'Đun nước khẩn cấp trong gióng tre tươi xanh', 'bushcraft_utility', 'high', 3, 30, 'Kỹ thuật nhiệt động lực sinh tồn: nước chứa trong gióng tre xanh dày hấp thu nhiệt và giữ lớp vỏ ngoài không cháy thủng ngay, cho phép đun sôi nước khẩn cấp khi thất lạc nồi kim loại.', '[{"stepNumber":1,"titleVi":"Chọn gióng tre tươi xanh không nứt","instructionVi":"Chọn đoạn tre tươi xanh (chứa nhiều độ ẩm tự nhiên), còn nguyên 2 đốt dưới kín nước, đường kính 7–10 cm, kiểm tra kỹ không có vết nứt dọc hay lỗ sâu mọt.","safetyNoteVi":"Cấm dùng ống gỗ/cành không rõ loài có nhựa trắng/vàng độc thay thế tre."},{"stepNumber":2,"titleVi":"Khoét miệng rót nước lớn và đổ đầy","instructionVi":"Khoét cửa sổ hình chữ nhật rộng trên thân mặt trên gióng (hoặc cắt mở 1 đầu đốt trên) để thoát hơi tự do. Tráng sạch màng vụn bên trong rồi rót nước vào khoảng 80–85% chiều cao.","safetyNoteVi":"TUYỆT ĐỐI không bịt kín miệng ống khi đun vì áp suất hơi sẽ làm nổ tung gióng tre."},{"stepNumber":3,"titleVi":"Kê nghiêng 30–45° trên than hồng và canh sôi 3 phút","instructionVi":"Gác nghiêng ống tre trên chạc cây tươi cạnh mép lửa (đặt phần nước ngập sát vùng tiếp xúc lửa, không đặt đáy trống trên ngọn). Duy trì sôi sùng sục 3 phút rồi nhắc xuống chờ lắng nguội.","timerSeconds":180}]'::jsonb, '["Đã xác nhận đúng loài tre nứa tươi xanh, không nứt vỡ và không rỉ nhựa độc.","Miệng ống mở rộng hoàn toàn để hơi nước thoát tự do, tuyệt đối không đậy kín.","Đã kiểm tra mực nước ngập qua phần đốt trực tiếp đón lửa suốt quá trình đun sôi 3 phút."]'::jsonb, '["Rủi ro cao: Ống tre bịt kín hoặc cạn nước cục bộ có thể nổ bắn nước sôi và than hồng gây bỏng nặng.","Không đứng thẳng trước đầu ống tre đang sôi; gọi ngay 112 nếu xảy ra tai nạn bỏng nghiêm trọng."]'::jsonb, 'approved', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-19T14:40:00Z', '[{"title":"SAS Survival Handbook (3rd ed.)","author":"John \"Lofty\" Wiseman (HarperCollins, 2014, ISBN 978-0062378071)","licenseTag":"academic-only","accessedAt":"2026-12-19"},{"title":"FM 3-05.70 (FM 21-76) U.S. Army Survival Manual","author":"U.S. Department of the Army","url":"https://commons.wikimedia.org/wiki/File:FM_3-05.70_(FM_21-76)_Survival_-_May_2002.pdf","licenseTag":"CC0","accessedAt":"2026-12-19"}]'::jsonb, 'self-authored', false, '2026-12-19T14:40:00Z', '2026-12-19T14:40:00Z')
ON CONFLICT (id) DO UPDATE SET
  title_vi = EXCLUDED.title_vi,
  category = EXCLUDED.category,
  risk_level = EXCLUDED.risk_level,
  difficulty = EXCLUDED.difficulty,
  estimated_minutes = EXCLUDED.estimated_minutes,
  summary_vi = EXCLUDED.summary_vi,
  steps_vi = EXCLUDED.steps_vi,
  safety_checklist_vi = EXCLUDED.safety_checklist_vi,
  safety_warnings_vi = EXCLUDED.safety_warnings_vi,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;
INSERT INTO recipes (id, title_vi, category, risk_level, difficulty, estimated_minutes, summary_vi, steps_vi, safety_checklist_vi, safety_warnings_vi, status, review_level, reviewed_by, reviewed_at, sources, license_tag, is_quarantined, created_at, updated_at)
VALUES ('binh_coc_tre_co_nap_thuc_dia', 'Bình và cốc tre có nắp kín thực địa', 'bushcraft_utility', 'low', 2, 25, 'Gia công nhanh cốc uống hoặc ống đựng nước tạm thời có nắp đậy từ đoạn tre già sạch, hạn chế côn trùng và bụi lá rơi vào nước sạch đã đun sôi.', '[{"stepNumber":1,"titleVi":"Cưa chọn gióng tre lành lặn","instructionVi":"Chọn gióng tre già chắc đường kính 6–9 cm không sâu mọt. Cưa sát bên ngoài mắt đốt dưới để giữ đáy kín nguyên vẹn, phần miệng cắt cao hơn đáy 15–22 cm."},{"stepNumber":2,"titleVi":"Làm nhẵn mép miệng và tráng nước sôi","instructionVi":"Dùng sống dao hoặc mặt dao vát nhẹ mép trong và ngoài để loại bỏ xơ dằm sắc gây xước môi. Cọ sạch vụn màng lụa bên trong bằng cát sạch rồi tráng nước sôi."},{"stepNumber":3,"titleVi":"Đẽo nắp đậy gỗ hoặc ống chụp khít","instructionVi":"Đẽo một nút gỗ mềm sạch (hoặc cắt ống tre lớn hơn chụp ngoài) vừa khít miệng bình. Bọc thêm mảnh vải sạch nếu cần mang ngắn hạn và kiểm tra độ kín trước khi dùng."}]'::jsonb, '["Đã mài/vát sạch dằm tre quanh miệng uống tránh đâm xước môi và miệng.","Đã tráng sạch bằng nước đun sôi trước khi chứa nước uống."]'::jsonb, '["Ống tre tươi nhanh lên men và nứt khi phơi nắng; không trữ nước uống quá 24 giờ mà không vệ sinh lại."]'::jsonb, 'approved', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-19T14:40:00Z', '[{"title":"SAS Survival Handbook (3rd ed.)","author":"John \"Lofty\" Wiseman (HarperCollins, 2014, ISBN 978-0062378071)","licenseTag":"academic-only","accessedAt":"2026-12-19"},{"title":"Bushcraft 101: A Field Guide to the Art of Wilderness Survival","author":"Dave Canterbury (Adams Media, 2014, ISBN 978-1440579776)","licenseTag":"academic-only","accessedAt":"2026-12-19"}]'::jsonb, 'self-authored', false, '2026-12-19T14:40:00Z', '2026-12-19T14:40:00Z')
ON CONFLICT (id) DO UPDATE SET
  title_vi = EXCLUDED.title_vi,
  category = EXCLUDED.category,
  risk_level = EXCLUDED.risk_level,
  difficulty = EXCLUDED.difficulty,
  estimated_minutes = EXCLUDED.estimated_minutes,
  summary_vi = EXCLUDED.summary_vi,
  steps_vi = EXCLUDED.steps_vi,
  safety_checklist_vi = EXCLUDED.safety_checklist_vi,
  safety_warnings_vi = EXCLUDED.safety_warnings_vi,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;
INSERT INTO recipes (id, title_vi, category, risk_level, difficulty, estimated_minutes, summary_vi, steps_vi, safety_checklist_vi, safety_warnings_vi, status, review_level, reviewed_by, reviewed_at, sources, license_tag, is_quarantined, created_at, updated_at)
VALUES ('mang_pheu_hung_nuoc_mua_la_rong', 'Máng và phễu hứng nước mưa bằng tàu lá bản rộng', 'bushcraft_utility', 'medium', 1, 15, 'Tạo phễu và máng dẫn nhanh bằng tàu lá chuối rừng, lá sen hoặc lá bản rộng sạch kết hợp thanh tre chẻ đôi để gom lượng nước mưa lớn vào bình trong cơn mưa rào.', '[{"stepNumber":1,"titleVi":"Chọn lá bản rộng sạch không độc","instructionVi":"Chọn tàu lá chuối rừng/lá sen tươi không rách và sạch phân chim/sâu bọ. Quan sát kỹ mặt lá và nhựa gãy không phải nhựa trắng gây ngứa.","safetyNoteVi":"Tuyệt đối không dùng lá ráy (Alocasia), lá trúc đào hay lá môn cảnh vì tinh thể canxi oxalat và độc tố gây bỏng rát."},{"stepNumber":2,"titleVi":"Cố định khung máng nghiêng và cuộn phễu","instructionVi":"Chẻ đôi thanh tre/nứa lót sống lưng làm máng dẫn dốc 20–30°. Dùng dây dù buộc cố định hai mép tàu lá lên 2 cành thấp để tạo diện tích hứng rộng, đầu thấp cuộn hình phễu hướng thẳng vào miệng bình nước."},{"stepNumber":3,"titleVi":"Xả bỏ nước rửa lá đầu tiên","instructionVi":"Để mưa xả trôi bụi lá trong 1–2 phút đầu rồi mới đặt bình hứng nước. Trước khi uống, vẫn khuyến nghị đun sôi nếu nước chảy qua tán cây cao.","timerSeconds":120}]'::jsonb, '["Đã nhận diện đúng lá bản rộng an toàn (như chuối rừng, sen), loại trừ hoàn toàn lá ráy/trúc đào.","Đã bỏ qua 1–2 phút nước mưa đầu trôi bụi và phân chim trên bề mặt lá."]'::jsonb, '["Nước mưa chảy qua lá cây vẫn có thể nhiễm vi khuẩn từ phân chim hoặc ký sinh trùng; nên đun sôi trước khi uống nếu có dụng cụ đun.","Nếu lỡ chạm nhựa lá ráy gây ngứa rát môi/họng, súc nước sạch ngay và gọi 112 nếu sưng nề khó thở."]'::jsonb, 'approved', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-19T14:40:00Z', '[{"title":"FM 3-05.70 (FM 21-76) U.S. Army Survival Manual","author":"U.S. Department of the Army","url":"https://commons.wikimedia.org/wiki/File:FM_3-05.70_(FM_21-76)_Survival_-_May_2002.pdf","licenseTag":"CC0","accessedAt":"2026-12-19"},{"title":"SAS Survival Handbook (3rd ed.)","author":"John \"Lofty\" Wiseman (HarperCollins, 2014, ISBN 978-0062378071)","licenseTag":"academic-only","accessedAt":"2026-12-19"}]'::jsonb, 'self-authored', false, '2026-12-19T14:40:00Z', '2026-12-19T14:40:00Z')
ON CONFLICT (id) DO UPDATE SET
  title_vi = EXCLUDED.title_vi,
  category = EXCLUDED.category,
  risk_level = EXCLUDED.risk_level,
  difficulty = EXCLUDED.difficulty,
  estimated_minutes = EXCLUDED.estimated_minutes,
  summary_vi = EXCLUDED.summary_vi,
  steps_vi = EXCLUDED.steps_vi,
  safety_checklist_vi = EXCLUDED.safety_checklist_vi,
  safety_warnings_vi = EXCLUDED.safety_warnings_vi,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;
INSERT INTO recipes (id, title_vi, category, risk_level, difficulty, estimated_minutes, summary_vi, steps_vi, safety_checklist_vi, safety_warnings_vi, status, review_level, reviewed_by, reviewed_at, sources, license_tag, is_quarantined, created_at, updated_at)
VALUES ('lang_loc_so_cap_nuoc_duc_vai_tho', 'Lắng lọc sơ cấp nước đục bằng vải lọc thô', 'bushcraft_utility', 'medium', 1, 20, 'Bước tiền xử lý giảm nhanh bùn đất, rác lá và cặn lơ lửng khi nguồn nước bị đục sau mưa, giúp kéo dài tuổi thọ bộ lọc chính và nâng hiệu quả đun sôi tiệt trùng sau đó.', '[{"stepNumber":1,"titleVi":"Để nước lắng tĩnh cặn nặng","instructionVi":"Múc nước đục để yên trong bình hoặc vật chứa phụ khoảng 10–15 phút để cát nặng và bùn thô chìm xuống đáy.","timerSeconds":600},{"stepNumber":2,"titleVi":"Gấp vải lọc và đệm sỏi cát mỏng","instructionVi":"Gấp mảnh vải lọc thô sạch thành 3–4 lớp buộc trùm chắc lên miệng bình nhận. Có thể rải 1 lớp mỏng cát sạch/sỏi nhỏ lên lòng vải đã giũ sạch để tăng khả năng giữ cặn mịn."},{"stepNumber":3,"titleVi":"Gạn rót chậm và chuyển sang bước khử khuẩn","instructionVi":"Rót chậm phần nước phía trên qua vải để không khuấy cặn đáy. Sau khi lọc trong sơ bộ, PHẢI chuyển sang đun sôi sùng sục hoặc khử khuẩn hoá chất đạt chuẩn trước khi uống.","safetyNoteVi":"Đánh dấu rõ bình chứa nước đã lọc sơ nhưng CHƯA đun sôi để tránh uống nhầm."}]'::jsonb, '["Vải lọc thô đã được giặt sạch và không dính hoá chất xà phòng.","Đã gắn nhãn hoặc tách riêng nước tiền xử lý với bình nước đã đun sôi an toàn."]'::jsonb, '["Bước này chỉ làm trong cơ học — KHÔNG loại bỏ vi sinh vật gây bệnh; tuyệt đối không uống trực tiếp trước khi đun sôi!"]'::jsonb, 'approved', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-19T14:40:00Z', '[{"title":"How to Make Water Safe in an Emergency","author":"Centers for Disease Control and Prevention (CDC)","url":"https://www.cdc.gov/water-emergency/about/index.html","licenseTag":"CC0","accessedAt":"2026-12-19"},{"title":"FM 3-05.70 (FM 21-76) U.S. Army Survival Manual","author":"U.S. Department of the Army","url":"https://commons.wikimedia.org/wiki/File:FM_3-05.70_(FM_21-76)_Survival_-_May_2002.pdf","licenseTag":"CC0","accessedAt":"2026-12-19"}]'::jsonb, 'self-authored', false, '2026-12-19T14:40:00Z', '2026-12-19T14:40:00Z')
ON CONFLICT (id) DO UPDATE SET
  title_vi = EXCLUDED.title_vi,
  category = EXCLUDED.category,
  risk_level = EXCLUDED.risk_level,
  difficulty = EXCLUDED.difficulty,
  estimated_minutes = EXCLUDED.estimated_minutes,
  summary_vi = EXCLUDED.summary_vi,
  steps_vi = EXCLUDED.steps_vi,
  safety_checklist_vi = EXCLUDED.safety_checklist_vi,
  safety_warnings_vi = EXCLUDED.safety_warnings_vi,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;
INSERT INTO recipes (id, title_vi, category, risk_level, difficulty, estimated_minutes, summary_vi, steps_vi, safety_checklist_vi, safety_warnings_vi, status, review_level, reviewed_by, reviewed_at, sources, license_tag, is_quarantined, created_at, updated_at)
VALUES ('day_ben_hai_tao_xoan_nguoc', 'Dây bện 2 tao xoắn ngược (reverse-wrap) từ xơ tự nhiên', 'bushcraft_utility', 'low', 2, 25, 'Kỹ thuật bện dây sinh tồn kinh điển giúp biến xơ vỏ cây dướng, xơ dừa hoặc sợi bẹ chuối khô thành dây buộc bền chắc, tự khoá xoắn không bung khi thả tay.', '[{"stepNumber":1,"titleVi":"Tước xơ và kiểm tra độ dai","instructionVi":"Thu nhặt xơ thực vật bền dai (xơ dừa khô, vỏ cây gai, dướng hoặc bẹ chuối già phơi ráo). Tước thành các lọn sợi mảnh đồng đều và kéo thử không bị đứt giòn."},{"stepNumber":2,"titleVi":"Xoắn hai tao ngược chiều nhau","instructionVi":"Gập đôi một lọn sợi tạo vòng đầu. Xoắn tao trên theo chiều kim đồng hồ cho đến khi căng lại, rồi vắt tao trên xuống dưới tao dưới theo hướng ngược chiều kim đồng hồ. Lặp lại nhịp nhàng hai bước này."},{"stepNumber":3,"titleVi":"Nối thêm xơ so le và khoá đầu dây","instructionVi":"Khi một tao gần hết (còn 8–10 cm), kẹp gối đầu thêm nhúm xơ mới so le để mối nối không dồn cùng một điểm yếu. Kết thúc bằng nút đơn chắc ở đầu dây."}]'::jsonb, '["Không bóc vỏ tròn quanh toàn bộ thân cây sống gây chết cây (Leave No Trace).","Đã kéo thử chịu lực toàn bộ đoạn dây trước khi buộc vật dụng nặng."]'::jsonb, '["Chỉ dùng buộc lán, vật dụng và đồ trại mặt đất; tuyệt đối không dùng dây tự bện để leo vách hoặc bảo hiểm người trên cao."]'::jsonb, 'approved', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-19T14:40:00Z', '[{"title":"Bushcraft 101: A Field Guide to the Art of Wilderness Survival","author":"Dave Canterbury (Adams Media, 2014, ISBN 978-1440579776)","licenseTag":"academic-only","accessedAt":"2026-12-19"},{"title":"325 Nút Dây — Giáo trình kỹ năng Hướng đạo Việt Nam","author":"Phạm Văn Nhân","url":"https://hdvn.info/wp-content/uploads/2023/05/325-Nut-Day-Pham-Van-Nhan.pdf","licenseTag":"academic-only","accessedAt":"2026-12-19"}]'::jsonb, 'self-authored', false, '2026-12-19T14:40:00Z', '2026-12-19T14:40:00Z')
ON CONFLICT (id) DO UPDATE SET
  title_vi = EXCLUDED.title_vi,
  category = EXCLUDED.category,
  risk_level = EXCLUDED.risk_level,
  difficulty = EXCLUDED.difficulty,
  estimated_minutes = EXCLUDED.estimated_minutes,
  summary_vi = EXCLUDED.summary_vi,
  steps_vi = EXCLUDED.steps_vi,
  safety_checklist_vi = EXCLUDED.safety_checklist_vi,
  safety_warnings_vi = EXCLUDED.safety_warnings_vi,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;
INSERT INTO recipes (id, title_vi, category, risk_level, difficulty, estimated_minutes, summary_vi, steps_vi, safety_checklist_vi, safety_warnings_vi, status, review_level, reviewed_by, reviewed_at, sources, license_tag, is_quarantined, created_at, updated_at)
VALUES ('xu_ly_day_leo_may_buoc_khung', 'Xử lý dây leo và mây dẻo buộc khung chịu lực', 'bushcraft_utility', 'low', 2, 20, 'Làm mềm thớ và tước dải dây leo hoặc mây dẻo phổ biến để chằng buộc khung lán, hàng rào và kiềng trại chịu lực lớn mà không tốn dây dù dự phòng.', '[{"stepNumber":1,"titleVi":"Loại trừ loài dây độc và gai nhọn","instructionVi":"Chỉ chọn dây mây/dây leo phổ biến đã kiểm tra thân không tiết nhựa trắng/đỏ lạ. Cắt tỉa sạch gai và lá phụ bằng dao găm hướng ra ngoài thân người.","safetyNoteVi":"Cấm chạm hoặc chặt dây lá ngón (Gelsemium elegans) và các dây có nhựa đục gây phồng rộp."},{"stepNumber":2,"titleVi":"Làm mềm sợi và chẻ đôi đều tay","instructionVi":"Vặn xoắn nhẹ thân dây hoặc ngâm ẩm 10 phút giúp thớ sợi mềm dẻo hơn khi uốn góc. Nếu đường kính lớn, chẻ đôi dọc theo lõi để dây ôm sát mối nối khung."},{"stepNumber":3,"titleVi":"Buộc khoá và siết lại sau vài giờ","instructionVi":"Áp dụng nút thuyền chài hoặc ráp vuông chặt tay. Kiểm tra lại độ căng sau 3–4 giờ khi dây tươi co ngót dần do thoát nước."}]'::jsonb, '["Đã loại trừ dây leo có nhựa độc (đặc biệt lá ngón) và gai sắc.","Đã đeo găng hoặc tước gai cẩn thận tránh rách da tay nhiễm trùng."]'::jsonb, '["Dây mây tươi co rút và giòn dần sau nhiều ngày phơi nắng; không sử dụng để neo giữ cấu trúc nâng người."]'::jsonb, 'approved', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-19T14:40:00Z', '[{"title":"FM 3-05.70 (FM 21-76) U.S. Army Survival Manual","author":"U.S. Department of the Army","url":"https://commons.wikimedia.org/wiki/File:FM_3-05.70_(FM_21-76)_Survival_-_May_2002.pdf","licenseTag":"CC0","accessedAt":"2026-12-19"},{"title":"325 Nút Dây — Giáo trình kỹ năng Hướng đạo Việt Nam","author":"Phạm Văn Nhân","url":"https://hdvn.info/wp-content/uploads/2023/05/325-Nut-Day-Pham-Van-Nhan.pdf","licenseTag":"academic-only","accessedAt":"2026-12-19"}]'::jsonb, 'self-authored', false, '2026-12-19T14:40:00Z', '2026-12-19T14:40:00Z')
ON CONFLICT (id) DO UPDATE SET
  title_vi = EXCLUDED.title_vi,
  category = EXCLUDED.category,
  risk_level = EXCLUDED.risk_level,
  difficulty = EXCLUDED.difficulty,
  estimated_minutes = EXCLUDED.estimated_minutes,
  summary_vi = EXCLUDED.summary_vi,
  steps_vi = EXCLUDED.steps_vi,
  safety_checklist_vi = EXCLUDED.safety_checklist_vi,
  safety_warnings_vi = EXCLUDED.safety_warnings_vi,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;
INSERT INTO recipes (id, title_vi, category, risk_level, difficulty, estimated_minutes, summary_vi, steps_vi, safety_checklist_vi, safety_warnings_vi, status, review_level, reviewed_by, reviewed_at, sources, license_tag, is_quarantined, created_at, updated_at)
VALUES ('bo_coc_leu_vat_nganh_chong_tuot', 'Bộ cọc lều gỗ vát ngạnh chữ V chống tuột dây', 'bushcraft_utility', 'low', 1, 20, 'Gia công nhanh bộ 4–6 cọc lều gỗ cứng có đầu vát nhọn đóng đất và ngạnh chữ V (7-notch / tent peg notch) giúp dây neo bạt không bị trượt lên khi gió lớn.', '[{"stepNumber":1,"titleVi":"Cắt đoạn gỗ thẳng chắc","instructionVi":"Chọn nhánh gỗ cứng thẳng, không mục ruột, đường kính 2.5–3.5 cm, dài 25–30 cm mỗi cọc."},{"stepNumber":2,"titleVi":"Vát nhọn mũi đóng và vát mép đầu gõ","instructionVi":"Dùng kỹ thuật đẩy dao an toàn vát nhọn đầu dưới để dễ cắm xuống đất sỏi. Vát nhẹ mép đầu trên (chamfer) để khi đóng bằng vồ gỗ không bị tòe nứt đầu cọc."},{"stepNumber":3,"titleVi":"Khắc ngạnh chữ V chống trượt dây","instructionVi":"Cách đầu trên 3–4 cm, khứa một rãnh ngang sâu 1/3 đường kính rồi vát chéo từ dưới lên tạo hốc hình chữ V quay ngược lên trên giữ chắc vòng dây neo."}]'::jsonb, '["Luôn tỳ gỗ lên bệ chắc khi vát mũi và gọt ngạnh tránh trượt dao vào tay.","Đóng cọc nghiêng góc 45° hướng ngược chiều kéo dây để tăng tối đa lực bám đất."]'::jsonb, '["Hạn chế đóng cọc sát đường đi hoặc để đầu cọc nhô cao buổi tối dễ vấp ngã thương tích."]'::jsonb, 'approved', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-19T14:40:00Z', '[{"title":"Bushcraft 101: A Field Guide to the Art of Wilderness Survival","author":"Dave Canterbury (Adams Media, 2014, ISBN 978-1440579776)","licenseTag":"academic-only","accessedAt":"2026-12-19"},{"title":"325 Nút Dây — Giáo trình kỹ năng Hướng đạo Việt Nam","author":"Phạm Văn Nhân","url":"https://hdvn.info/wp-content/uploads/2023/05/325-Nut-Day-Pham-Van-Nhan.pdf","licenseTag":"academic-only","accessedAt":"2026-12-19"}]'::jsonb, 'self-authored', false, '2026-12-19T14:40:00Z', '2026-12-19T14:40:00Z')
ON CONFLICT (id) DO UPDATE SET
  title_vi = EXCLUDED.title_vi,
  category = EXCLUDED.category,
  risk_level = EXCLUDED.risk_level,
  difficulty = EXCLUDED.difficulty,
  estimated_minutes = EXCLUDED.estimated_minutes,
  summary_vi = EXCLUDED.summary_vi,
  steps_vi = EXCLUDED.steps_vi,
  safety_checklist_vi = EXCLUDED.safety_checklist_vi,
  safety_warnings_vi = EXCLUDED.safety_warnings_vi,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;
INSERT INTO recipes (id, title_vi, category, risk_level, difficulty, estimated_minutes, summary_vi, steps_vi, safety_checklist_vi, safety_warnings_vi, status, review_level, reviewed_by, reviewed_at, sources, license_tag, is_quarantined, created_at, updated_at)
VALUES ('kieng_ba_chan_tripod_treo_ca_inox', 'Kiềng 3 chân (tripod) treo ca inox trên bếp lửa', 'bushcraft_utility', 'medium', 2, 25, 'Ứng dụng nút ráp cây kiểu ba chân Hướng đạo tạo giá treo vững chãi trên bếp lửa, dễ dàng nâng hạ độ cao ca inox bằng dây điều chỉnh nhiệt độ khi đun sôi nước hoặc nấu ăn.', '[{"stepNumber":1,"titleVi":"Chọn 3 sào thẳng tương đồng","instructionVi":"Chọn 3 thanh gỗ/cành cứng chắc dài khoảng 1.4–1.6 m, đường kính 3–4 cm. Đặt 3 thanh nằm song song sát nhau, thanh giữa đảo ngược đầu cho cân bằng trọng tâm."},{"stepNumber":2,"titleVi":"Thắt nút ráp cây kiểu ba chân (tripod lashing)","instructionVi":"Khởi đầu bằng nút thuyền chài ở một thanh ngoài, luồn số 8 lỏng vừa tay 4–6 vòng qua 3 thanh cách đầu trên khoảng 15 cm. Quấn thắt cổ chai (frapping) 2 vòng giữa mỗi khe rồi kết bằng nút thuyền chài khoá."},{"stepNumber":3,"titleVi":"Dựng vững kiềng và móc dây treo ca","instructionVi":"Dựng đứng kiềng và mở đều 3 chân cắm chắc đất khoáng thành tam giác đều quanh bếp lửa. Buộc dây dù (hoặc cành treo có ngạnh) rủ thẳng tâm kiềng xuống để móc quai ca inox.","safetyNoteVi":"Kiểm tra độ cháy gần ngọn lửa để dây treo không quá thấp bị đứt làm đổ nước sôi."}]'::jsonb, '["Đã kéo thử lực nặng bằng tay lên đỉnh kiềng trước khi treo ca chứa nước sôi.","Giữ đoạn dây dù/dây leo phía trên đủ cao tránh bắt lửa trực tiếp gây đổ ca nước."]'::jsonb, '["Nguy cơ bỏng nếu dây treo cháy đứt làm lật ca nước sôi; không đứng ngay cạnh phía gió thổi lửa vào dây."]'::jsonb, 'approved', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-19T14:40:00Z', '[{"title":"325 Nút Dây — Giáo trình kỹ năng Hướng đạo Việt Nam","author":"Phạm Văn Nhân","url":"https://hdvn.info/wp-content/uploads/2023/05/325-Nut-Day-Pham-Van-Nhan.pdf","licenseTag":"academic-only","accessedAt":"2026-12-19"},{"title":"Bushcraft 101: A Field Guide to the Art of Wilderness Survival","author":"Dave Canterbury (Adams Media, 2014, ISBN 978-1440579776)","licenseTag":"academic-only","accessedAt":"2026-12-19"}]'::jsonb, 'self-authored', false, '2026-12-19T14:40:00Z', '2026-12-19T14:40:00Z')
ON CONFLICT (id) DO UPDATE SET
  title_vi = EXCLUDED.title_vi,
  category = EXCLUDED.category,
  risk_level = EXCLUDED.risk_level,
  difficulty = EXCLUDED.difficulty,
  estimated_minutes = EXCLUDED.estimated_minutes,
  summary_vi = EXCLUDED.summary_vi,
  steps_vi = EXCLUDED.steps_vi,
  safety_checklist_vi = EXCLUDED.safety_checklist_vi,
  safety_warnings_vi = EXCLUDED.safety_warnings_vi,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;
INSERT INTO recipes (id, title_vi, category, risk_level, difficulty, estimated_minutes, summary_vi, steps_vi, safety_checklist_vi, safety_warnings_vi, status, review_level, reviewed_by, reviewed_at, sources, license_tag, is_quarantined, created_at, updated_at)
VALUES ('khung_ba_lo_cang_da_chien_tre', 'Khung ba lô và cáng dã chiến từ ống tre nứa', 'bushcraft_utility', 'medium', 3, 45, 'Lắp ghép khung chữ A hoặc khung chữ nhật chịu lực từ ống tre nứa già và nút ráp vuông/chữ X để gùi đồ cồng kềnh hoặc làm cáng vận chuyển vật tư/hỗ trợ di chuyển khẩn cấp.', '[{"stepNumber":1,"titleVi":"Cắt thanh dọc và thanh ngang theo kích thước","instructionVi":"Dùng cưa gấp cắt 2 thanh tre già dọc chịu lực (dài 60–70 cm cho ba lô; dài 2 m nếu làm cáng) và 2–4 thanh ngang rộng hơn vai hoặc bề ngang lưng khoảng 5 cm."},{"stepNumber":2,"titleVi":"Liên kết góc bằng nút ráp vuông và giằng chữ X","instructionVi":"Dùng dây leo dẻo kết hợp dây dù thắt nút ráp vuông chặt tay tại 4 góc nối. Bổ sung 1 thanh chéo giằng giữa bằng nút ráp chữ X để khung không bị vặn xoắn khi mang tải."},{"stepNumber":3,"titleVi":"Tạo quai đeo êm và kiểm thử tải trọng","instructionVi":"Quấn vải mềm hoặc lót lá/áo tại điểm tiếp xúc vai bằng nút ghế đơn chống siết trượt. Kiểm tra dần bằng bao đồ nặng trước khi đi đường dài hoặc vận chuyển khẩn cấp.","safetyNoteVi":"Nếu vận chuyển nạn nhân nghi chấn thương cột sống, hạn chế di chuyển tự phát và gọi ngay 112 chờ lực lượng chuyên môn."}]'::jsonb, '["Không có mấu mắt tre sắc hoặc đầu dây thô đâm vào vùng lưng/vai.","Đã kiểm tra mối buộc chịu tải an toàn với vật nặng thử nghiệm trước khi sử dụng."]'::jsonb, '["Trường hợp nghi gãy xương sống/cổ, tuyệt đối không tự ý bế hoặc khiêng nạn nhân bằng cáng thô sơ khi chưa được hướng dẫn y tế — ưu tiên gọi 112."]'::jsonb, 'approved', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-19T14:40:00Z', '[{"title":"Bushcraft 101: A Field Guide to the Art of Wilderness Survival","author":"Dave Canterbury (Adams Media, 2014, ISBN 978-1440579776)","licenseTag":"academic-only","accessedAt":"2026-12-19"},{"title":"325 Nút Dây — Giáo trình kỹ năng Hướng đạo Việt Nam","author":"Phạm Văn Nhân","url":"https://hdvn.info/wp-content/uploads/2023/05/325-Nut-Day-Pham-Van-Nhan.pdf","licenseTag":"academic-only","accessedAt":"2026-12-19"}]'::jsonb, 'self-authored', false, '2026-12-19T14:40:00Z', '2026-12-19T14:40:00Z')
ON CONFLICT (id) DO UPDATE SET
  title_vi = EXCLUDED.title_vi,
  category = EXCLUDED.category,
  risk_level = EXCLUDED.risk_level,
  difficulty = EXCLUDED.difficulty,
  estimated_minutes = EXCLUDED.estimated_minutes,
  summary_vi = EXCLUDED.summary_vi,
  steps_vi = EXCLUDED.steps_vi,
  safety_checklist_vi = EXCLUDED.safety_checklist_vi,
  safety_warnings_vi = EXCLUDED.safety_warnings_vi,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;
INSERT INTO recipes (id, title_vi, category, risk_level, difficulty, estimated_minutes, summary_vi, steps_vi, safety_checklist_vi, safety_warnings_vi, status, review_level, reviewed_by, reviewed_at, sources, license_tag, is_quarantined, created_at, updated_at)
VALUES ('moi_noi_quan_day_gia_co_nhua', 'Mối nối quấn dây gia cố nhựa nóng chảy', 'bushcraft_utility', 'medium', 2, 25, 'Gia cố mối quấn chuôi dụng cụ, đầu cọc hoặc khớp nối khung bằng xơ sợi bền dai kết hợp lớp nhựa cây chống thấm nung chảy nhẹ, ngăn thấm nước mục dây và tăng độ bám chắc.', '[{"stepNumber":1,"titleVi":"Làm sạch và khía rãnh bề mặt ghép","instructionVi":"Lau khô hai bề mặt gỗ/tre cần liên kết và khía nhẹ vài rãnh nông bằng dao để sợi quấn bám ma sát, không tuột trượt."},{"stepNumber":2,"titleVi":"Quấn chặt xơ sợi và khoá nút giấu đầu","instructionVi":"Áp dụng kiểu quấn vấn đơn (whipping) thật đều và chặt tay bằng xơ sợi bền dai, luồn kéo đầu dây ẩn gọn dưới lớp vòng quấn để tránh bung."},{"stepNumber":3,"titleVi":"Phủ mỏng nhựa chống thấm đã làm ấm mềm","instructionVi":"Hơ mềm mẩu nhựa cây trên viên đá phẳng hoặc đầu que gỗ sát than ấm (tránh bùng lửa cháy khét). Dùng que miết một lớp nhựa mỏng kín kẽ lên bề mặt vòng quấn và chờ nguội cứng hoàn toàn.","timerSeconds":180,"safetyNoteVi":"Tuyệt đối không dùng ngón tay trần miết nhựa nóng chảy vì nhựa bám dính gây bỏng sâu."}]'::jsonb, '["Không nung nhựa trong phòng/lán kín tránh hít khói đặc.","Luôn dùng que gỗ miết nhựa thay vì chạm trực tiếp bằng tay."]'::jsonb, '["Nhựa nóng chảy bám chặt vào da gây bỏng độ sâu cao hơn nước sôi; chuẩn bị sẵn nước mát để xử lý sự cố nếu nhỏ giọt."]'::jsonb, 'approved', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-19T14:40:00Z', '[{"title":"Bushcraft 101: A Field Guide to the Art of Wilderness Survival","author":"Dave Canterbury (Adams Media, 2014, ISBN 978-1440579776)","licenseTag":"academic-only","accessedAt":"2026-12-19"},{"title":"SAS Survival Handbook (3rd ed.)","author":"John \"Lofty\" Wiseman (HarperCollins, 2014, ISBN 978-0062378071)","licenseTag":"academic-only","accessedAt":"2026-12-19"}]'::jsonb, 'self-authored', false, '2026-12-19T14:40:00Z', '2026-12-19T14:40:00Z')
ON CONFLICT (id) DO UPDATE SET
  title_vi = EXCLUDED.title_vi,
  category = EXCLUDED.category,
  risk_level = EXCLUDED.risk_level,
  difficulty = EXCLUDED.difficulty,
  estimated_minutes = EXCLUDED.estimated_minutes,
  summary_vi = EXCLUDED.summary_vi,
  steps_vi = EXCLUDED.steps_vi,
  safety_checklist_vi = EXCLUDED.safety_checklist_vi,
  safety_warnings_vi = EXCLUDED.safety_warnings_vi,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;
INSERT INTO recipes (id, title_vi, category, risk_level, difficulty, estimated_minutes, summary_vi, steps_vi, safety_checklist_vi, safety_warnings_vi, status, review_level, reviewed_by, reviewed_at, sources, license_tag, is_quarantined, created_at, updated_at)
VALUES ('mai_che_nghieng_lean_to_lop_la', 'Mái che nghiêng 1 mái (lean-to) lợp lá chồng vảy cá', 'bushcraft_utility', 'medium', 3, 60, 'Kết cấu trú ẩn khẩn cấp điển hình trong rừng nhiệt đới: sử dụng đòn ngang buộc vào hai thân cây chắc chắn và giàn kèo nghiêng lợp kín nhiều lớp tàu lá bản rộng chống mưa gió.', '[{"stepNumber":1,"titleVi":"Chọn vị trí an toàn theo nguyên tắc 5W","instructionVi":"Kiểm tra phía trên loại trừ cành khô mục dễ gãy (widowmakers). Chọn đất cao ráo, thoát nước tốt, cách lòng suối cạn/đường lũ quét và tránh sát tổ kiến/ong."},{"stepNumber":2,"titleVi":"Buộc đòn ngang và xếp giàn kèo nghiêng 45°","instructionVi":"Dùng dây dù và nút thuyền chài buộc chặt thanh đòn ngang vào 2 thân cây chắc ở độ cao ngang ngực (quay lưng mái về phía gió/mưa). Gác các thanh kèo nghiêng góc ~45° và đan thêm 3–4 thanh xà ngang bằng dây leo dẻo."},{"stepNumber":3,"titleVi":"Lợp lá từ dưới lên chồng vảy cá","instructionVi":"Xếp tàu lá chuối rừng/cọ/tếch từ mép dưới cùng đi lên đỉnh mái, mỗi lớp chồng tối thiểu 50% diện tích lớp dưới và gác đè thanh nẹp nhẹ tránh gió tốc ngược mái.","safetyNoteVi":"Kết hợp thêm đệm lá khô cách ẩm dưới nền để hạn chế mất nhiệt khi ngủ."}]'::jsonb, '["Đã nhìn lên tán cây loại trừ hoàn toàn cành khô gãy lơ lửng (widowmakers).","Vị trí nền cao, không nằm trong rãnh thoát nước mưa hoặc sát suối dễ lũ quét."]'::jsonb, '["Không nhóm lửa mở ngay dưới mái lá khô thấp. Nếu tháo dỡ trại sau chuyến đi, rải trả vật liệu về tự nhiên (Leave No Trace)."]'::jsonb, 'approved', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-19T14:40:00Z', '[{"title":"FM 3-05.70 (FM 21-76) U.S. Army Survival Manual","author":"U.S. Department of the Army","url":"https://commons.wikimedia.org/wiki/File:FM_3-05.70_(FM_21-76)_Survival_-_May_2002.pdf","licenseTag":"CC0","accessedAt":"2026-12-19"},{"title":"SAS Survival Handbook (3rd ed.)","author":"John \"Lofty\" Wiseman (HarperCollins, 2014, ISBN 978-0062378071)","licenseTag":"academic-only","accessedAt":"2026-12-19"}]'::jsonb, 'self-authored', false, '2026-12-19T14:40:00Z', '2026-12-19T14:40:00Z')
ON CONFLICT (id) DO UPDATE SET
  title_vi = EXCLUDED.title_vi,
  category = EXCLUDED.category,
  risk_level = EXCLUDED.risk_level,
  difficulty = EXCLUDED.difficulty,
  estimated_minutes = EXCLUDED.estimated_minutes,
  summary_vi = EXCLUDED.summary_vi,
  steps_vi = EXCLUDED.steps_vi,
  safety_checklist_vi = EXCLUDED.safety_checklist_vi,
  safety_warnings_vi = EXCLUDED.safety_warnings_vi,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;
INSERT INTO recipes (id, title_vi, category, risk_level, difficulty, estimated_minutes, summary_vi, steps_vi, safety_checklist_vi, safety_warnings_vi, status, review_level, reviewed_by, reviewed_at, sources, license_tag, is_quarantined, created_at, updated_at)
VALUES ('dem_cach_nhiet_chong_am_mat_dat', 'Đệm cách nhiệt và chống ẩm mặt đất từ cỏ khô, tàu lá', 'bushcraft_utility', 'low', 1, 25, 'Giải pháp sống còn chống mất nhiệt dẫn truyền (conduction) xuống nền đất lạnh ẩm: đóng khung cố định và chất dày cỏ khô/xơ lá thành lớp đệm tối thiểu 15–20 cm sau khi nén.', '[{"stepNumber":1,"titleVi":"Dọn phẳng mặt nền và kê gờ chắn lá","instructionVi":"Loại bỏ sỏi nhọn, cành gai và kiểm tra hang kiến/rắn trên nền lán. Đặt 2 khúc gỗ khô hai bên hông tạo khung chữ nhật rộng hơn vai và dài hơn chiều cao người nằm."},{"stepNumber":2,"titleVi":"Lót lớp đáy lá rộng ngăn hơi ẩm","instructionVi":"Trải 2 lớp tàu lá bản rộng tươi hoặc khô (kiểm tra đúng loài không độc, tránh lá ráy) kín đáy khung để chặn hơi ẩm đất bốc ngược lên."},{"stepNumber":3,"titleVi":"Chất xơ cỏ khô dày ≥ 35 cm (sau nén còn 15–20 cm)","instructionVi":"Rải thật tơi cỏ tranh khô, xơ thực vật rụng và lá khô đến độ dày gấp rưỡi cẳng tay (~35–40 cm) rồi nằm thử để kiểm chứng độ dày sau khi nén còn tối thiểu 15–20 cm."}]'::jsonb, '["Đã giũ kiểm tra côn trùng, rết, bọ cạp trong đống lá khô trước khi trải ngủ.","Đã loại trừ tàu lá độc/ngứa (ráy, lá ngón, trúc đào)."]'::jsonb, '["Tránh hút thuốc hoặc đặt nến/bếp gần đệm cỏ khô vì tốc độ bén lửa lan rất nhanh."]'::jsonb, 'approved', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-19T14:40:00Z', '[{"title":"FM 3-05.70 (FM 21-76) U.S. Army Survival Manual","author":"U.S. Department of the Army","url":"https://commons.wikimedia.org/wiki/File:FM_3-05.70_(FM_21-76)_Survival_-_May_2002.pdf","licenseTag":"CC0","accessedAt":"2026-12-19"},{"title":"SAS Survival Handbook (3rd ed.)","author":"John \"Lofty\" Wiseman (HarperCollins, 2014, ISBN 978-0062378071)","licenseTag":"academic-only","accessedAt":"2026-12-19"}]'::jsonb, 'self-authored', false, '2026-12-19T14:40:00Z', '2026-12-19T14:40:00Z')
ON CONFLICT (id) DO UPDATE SET
  title_vi = EXCLUDED.title_vi,
  category = EXCLUDED.category,
  risk_level = EXCLUDED.risk_level,
  difficulty = EXCLUDED.difficulty,
  estimated_minutes = EXCLUDED.estimated_minutes,
  summary_vi = EXCLUDED.summary_vi,
  steps_vi = EXCLUDED.steps_vi,
  safety_checklist_vi = EXCLUDED.safety_checklist_vi,
  safety_warnings_vi = EXCLUDED.safety_warnings_vi,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;
INSERT INTO recipes (id, title_vi, category, risk_level, difficulty, estimated_minutes, summary_vi, steps_vi, safety_checklist_vi, safety_warnings_vi, status, review_level, reviewed_by, reviewed_at, sources, license_tag, is_quarantined, created_at, updated_at)
VALUES ('cang_bat_chu_a_chong_bao', 'Căng bạt chữ A (A-frame tarp) chống mưa gió thực địa', 'bushcraft_utility', 'low', 1, 15, 'Dựng mái bạt chữ A đối xứng chắc chắn bằng dây sống mái (ridgeline) và nút học viên hải quân dễ tăng giảm độ căng khi trời mưa ẩm kéo dài.', '[{"stepNumber":1,"titleVi":"Căng dây sống mái ngang hông–ngực","instructionVi":"Chọn hai thân cây chắc cách nhau dài hơn chiều dài tấm bạt khoảng 1.5–2 m. Buộc dây dù sống mái bằng nút kéo gỗ hoặc ghế đơn ở một đầu, đầu kia siết căng bằng nút học viên hải quân (taut-line hitch)."},{"stepNumber":2,"titleVi":"Khoá tấm bạt cố định vào sống mái","instructionVi":"Vắt tấm bạt qua sống mái cân xứng hai bên, dùng 2 nút prusik hoặc kẹp cành nhỏ qua lỗ khuyên bạt để bạt không trượt nhăn khi gió giật."},{"stepNumber":3,"titleVi":"Neo cọc góc nghiêng 45° và điều chỉnh thông gió","instructionVi":"Vót 4–6 cọc gỗ từ nhánh khô vát ngạnh chữ V. Kéo căng đều các góc bạt xuống cọc góc 45° bằng nút tăng giảm, giữ khe thoáng dưới mép đất khoảng 10–15 cm khi trời không bão tạt để giảm ngưng tụ hơi nước."}]'::jsonb, '["Đã kiểm tra tán cây phía trên không có cành khô mục có thể rơi khi mưa gió.","Đã khoét rãnh thoát nước nhỏ tránh đọng ao nước chảy tràn vào giữa bạt khi trời đổ mưa lớn."]'::jsonb, '["Không dựng lều ở đỉnh đồi trọc khi có sấm sét; ưu tiên khu rừng thấp hơn đỉnh và xa cây cao đứng lẻ."]'::jsonb, 'approved', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-19T14:40:00Z', '[{"title":"Bushcraft 101: A Field Guide to the Art of Wilderness Survival","author":"Dave Canterbury (Adams Media, 2014, ISBN 978-1440579776)","licenseTag":"academic-only","accessedAt":"2026-12-19"},{"title":"325 Nút Dây — Giáo trình kỹ năng Hướng đạo Việt Nam","author":"Phạm Văn Nhân","url":"https://hdvn.info/wp-content/uploads/2023/05/325-Nut-Day-Pham-Van-Nhan.pdf","licenseTag":"academic-only","accessedAt":"2026-12-19"}]'::jsonb, 'self-authored', false, '2026-12-19T14:40:00Z', '2026-12-19T14:40:00Z')
ON CONFLICT (id) DO UPDATE SET
  title_vi = EXCLUDED.title_vi,
  category = EXCLUDED.category,
  risk_level = EXCLUDED.risk_level,
  difficulty = EXCLUDED.difficulty,
  estimated_minutes = EXCLUDED.estimated_minutes,
  summary_vi = EXCLUDED.summary_vi,
  steps_vi = EXCLUDED.steps_vi,
  safety_checklist_vi = EXCLUDED.safety_checklist_vi,
  safety_warnings_vi = EXCLUDED.safety_warnings_vi,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;
INSERT INTO recipes (id, title_vi, category, risk_level, difficulty, estimated_minutes, summary_vi, steps_vi, safety_checklist_vi, safety_warnings_vi, status, review_level, reviewed_by, reviewed_at, sources, license_tag, is_quarantined, created_at, updated_at)
VALUES ('keo_nhua_cay_bot_than_chong_tham', 'Keo nhựa cây pha bột than củi trám chống thấm (pine pitch glue)', 'bushcraft_utility', 'medium', 2, 30, 'Chế tạo keo nhiệt dẻo tự nhiên tỉ lệ tham khảo 3 phần nhựa thông/dầu rái : 1 phần bột than củi mịn, giúp giảm độ giòn nứt của nhựa nguyên chất để trám vết nứt gỗ/tre và cố định khớp nối dụng cụ.', '[{"stepNumber":1,"titleVi":"Nghiền mịn than củi khô và chuẩn bị nhựa","instructionVi":"Chọn than củi sạch (từ gỗ cứng không độc), đập nghiền thành bột thật mịn không lẫn sỏi. Đong tỉ lệ xấp xỉ 3 phần nhựa khô bẻ nhỏ với 1 phần bột than (có thể giảm dần độ giòn bằng ít xơ cỏ băm nhỏ)."},{"stepNumber":2,"titleVi":"Đun chảy chậm trong vật chứa phụ chịu nhiệt","instructionVi":"Đặt nhựa lên vỏ lon phụ, mảnh gốm hoặc phiến đá phẳng lõm chịu nhiệt đặt sát than hồng (không đặt lửa ngọn lớn làm nhựa bốc cháy). Khuyên KHÔNG nấu nhựa trực tiếp trong ca inox uống nước vì cực kỳ khó tẩy sạch.","safetyNoteVi":"Thực hiện nơi thoáng gió; tránh hít khói đặc."},{"stepNumber":3,"titleVi":"Khuấy đều bột than và bảo quản trên đầu que","instructionVi":"Khi nhựa tan sệt, đổ từ từ bột than mịn vào khuấy đều đến khi hỗn hợp đen bóng, dẻo quánh. Khi còn ấm vừa phải, quấn vo quanh đầu thanh gỗ để tạo \"thanh keo khô\" — mỗi lần dùng chỉ cần hơ ấm lại.","timerSeconds":300}]'::jsonb, '["Dùng vật chứa phụ/phiến đá thay vì ca nấu nước uống chính để tránh bám nhựa khó vệ sinh.","Đã xác nhận nhựa thu thập không phải mủ cây độc."]'::jsonb, '["Nhựa đun quá nóng dễ bùng cháy và bám chặt da gây bỏng sâu; luôn có sẵn nắp/đất cát để úp tắt ngay nếu bắt lửa.","Tuyệt đối không dùng keo nhựa cây tự chế để dán vá dụng cụ chứa thức ăn hay đồ uống nóng."]'::jsonb, 'approved', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-19T14:40:00Z', '[{"title":"Bushcraft 101: A Field Guide to the Art of Wilderness Survival","author":"Dave Canterbury (Adams Media, 2014, ISBN 978-1440579776)","licenseTag":"academic-only","accessedAt":"2026-12-19"},{"title":"SAS Survival Handbook (3rd ed.)","author":"John \"Lofty\" Wiseman (HarperCollins, 2014, ISBN 978-0062378071)","licenseTag":"academic-only","accessedAt":"2026-12-19"}]'::jsonb, 'self-authored', false, '2026-12-19T14:40:00Z', '2026-12-19T14:40:00Z')
ON CONFLICT (id) DO UPDATE SET
  title_vi = EXCLUDED.title_vi,
  category = EXCLUDED.category,
  risk_level = EXCLUDED.risk_level,
  difficulty = EXCLUDED.difficulty,
  estimated_minutes = EXCLUDED.estimated_minutes,
  summary_vi = EXCLUDED.summary_vi,
  steps_vi = EXCLUDED.steps_vi,
  safety_checklist_vi = EXCLUDED.safety_checklist_vi,
  safety_warnings_vi = EXCLUDED.safety_warnings_vi,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;
INSERT INTO recipes (id, title_vi, category, risk_level, difficulty, estimated_minutes, summary_vi, steps_vi, safety_checklist_vi, safety_warnings_vi, status, review_level, reviewed_by, reviewed_at, sources, license_tag, is_quarantined, created_at, updated_at)
VALUES ('vach_chan_gio_phan_xa_nhiet', 'Vách chắn gió phản xạ nhiệt sau bếp lửa', 'bushcraft_utility', 'medium', 2, 35, 'Xây dựng bức tường gỗ ngang thấp phía sau bếp lửa đối diện mái lán nhằm cản gió lùa và phản chiếu bức xạ nhiệt trực tiếp về phía chỗ nghỉ vào ban đêm lạnh.', '[{"stepNumber":1,"titleVi":"Đóng 2 cặp cọc đứng song song","instructionVi":"Cách bếp lửa khoảng 50–60 cm ở phía đối diện lán ngủ (đảm bảo vách cách lán tối thiểu 1.2–1.5 m), đóng 2 cặp cọc gỗ tươi chắc sâu xuống đất khoảng 25 cm tạo khe rộng 10 cm."},{"stepNumber":2,"titleVi":"Xếp tầng thanh gỗ/ống tre ngang kín gió","instructionVi":"Xếp chồng 5–7 thanh gỗ ẩm hoặc ống tre đục lỗ thoát khí (tránh ống kín nổ hơi khi nóng!) vào giữa hai hàng cọc đến độ cao ngang thắt lưng khoảng 60–80 cm.","safetyNoteVi":"BẮT BUỘC chẻ/khoan thông đốt mọi gióng tre đặt gần nguồn nhiệt để ngăn nổ áp suất hơi."},{"stepNumber":3,"titleVi":"Trát đất ẩm mặt trong tăng phản xạ và chống cháy","instructionVi":"Đắp nhẹ lớp đất ẩm/bùn mỏng lên mặt quay về phía lửa (nếu có) để gỗ không bắt cháy và giữ bức xạ nhiệt ấm kéo dài suốt đêm."}]'::jsonb, '["Khoảng cách từ bếp lửa tới mép lán/túi ngủ đạt tối thiểu 1.2–1.5 m.","Đã đục thông toàn bộ mắt đốt nếu sử dụng ống tre gần vùng bức xạ nhiệt cao."]'::jsonb, '["Tre nứa kín đốt đặt sát lửa nóng có thể nổ tung bắn mảnh sắc; không dùng vật liệu dễ cháy như bạt nylon hay lá khô làm vách phản nhiệt."]'::jsonb, 'approved', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-19T14:40:00Z', '[{"title":"FM 3-05.70 (FM 21-76) U.S. Army Survival Manual","author":"U.S. Department of the Army","url":"https://commons.wikimedia.org/wiki/File:FM_3-05.70_(FM_21-76)_Survival_-_May_2002.pdf","licenseTag":"CC0","accessedAt":"2026-12-19"},{"title":"Bushcraft 101: A Field Guide to the Art of Wilderness Survival","author":"Dave Canterbury (Adams Media, 2014, ISBN 978-1440579776)","licenseTag":"academic-only","accessedAt":"2026-12-19"}]'::jsonb, 'self-authored', false, '2026-12-19T14:40:00Z', '2026-12-19T14:40:00Z')
ON CONFLICT (id) DO UPDATE SET
  title_vi = EXCLUDED.title_vi,
  category = EXCLUDED.category,
  risk_level = EXCLUDED.risk_level,
  difficulty = EXCLUDED.difficulty,
  estimated_minutes = EXCLUDED.estimated_minutes,
  summary_vi = EXCLUDED.summary_vi,
  steps_vi = EXCLUDED.steps_vi,
  safety_checklist_vi = EXCLUDED.safety_checklist_vi,
  safety_warnings_vi = EXCLUDED.safety_warnings_vi,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;
INSERT INTO recipes (id, title_vi, category, risk_level, difficulty, estimated_minutes, summary_vi, steps_vi, safety_checklist_vi, safety_warnings_vi, status, review_level, reviewed_by, reviewed_at, sources, license_tag, is_quarantined, created_at, updated_at)
VALUES ('tam_che_mua_ba_lo_khan_cap_la_lon', 'Tấm che mưa ba lô và đầu khẩn cấp từ tàu lá lớn', 'bushcraft_utility', 'low', 1, 10, 'Kỹ thuật ghép buộc nhanh 2–3 tàu lá chuối rừng hoặc lá sen bản lớn phủ lên đỉnh ba lô/mũ khi gặp mưa rào bất ngờ giữa đường mòn mà chưa kịp lấy áo mưa.', '[{"stepNumber":1,"titleVi":"Kiểm tra đúng tàu lá lành an toàn","instructionVi":"Chọn 2–3 tàu lá chuối rừng/lá sen bản rộng không sâu rách và loại bỏ côn trùng bám ở mặt dưới. Tránh tuyệt đối lá ráy vì nhựa gây ngứa."},{"stepNumber":2,"titleVi":"Xếp phủ chồng ngược lên nóc ba lô","instructionVi":"Đặt mặt bóng của lá hướng lên trên đón nước mưa. Cuống lá quay hướng lên cao, xếp chồng 2 lá che kín phần khoá kéo và đỉnh ba lô rồi cài chắc bằng dây dù qua quai xách."},{"stepNumber":3,"titleVi":"Điều chỉnh tầm nhìn và gập viền chống rách","instructionVi":"Dùng dây leo dẻo buộc nhẹ ngang hông giữ lá không bị gió thổi lật. Gấp nhẹ phần rìa trước không che khuất tầm quan sát chân khi bước xuống dốc trơn."}]'::jsonb, '["Xác nhận không phải lá ráy hoặc loài tiết nhựa độc gây kích ứng da mặt/mắt.","Đã gập lá không chắn tầm nhìn đường đi trơn trượt."]'::jsonb, '["Giải pháp tạm thời khi mưa rào ngắn hạn; ưu tiên thay đồ khô và dựng lán nếu có dấu hiệu gió lạnh hạ thân nhiệt."]'::jsonb, 'approved', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-19T14:40:00Z', '[{"title":"SAS Survival Handbook (3rd ed.)","author":"John \"Lofty\" Wiseman (HarperCollins, 2014, ISBN 978-0062378071)","licenseTag":"academic-only","accessedAt":"2026-12-19"},{"title":"FM 3-05.70 (FM 21-76) U.S. Army Survival Manual","author":"U.S. Department of the Army","url":"https://commons.wikimedia.org/wiki/File:FM_3-05.70_(FM_21-76)_Survival_-_May_2002.pdf","licenseTag":"CC0","accessedAt":"2026-12-19"}]'::jsonb, 'self-authored', false, '2026-12-19T14:40:00Z', '2026-12-19T14:40:00Z')
ON CONFLICT (id) DO UPDATE SET
  title_vi = EXCLUDED.title_vi,
  category = EXCLUDED.category,
  risk_level = EXCLUDED.risk_level,
  difficulty = EXCLUDED.difficulty,
  estimated_minutes = EXCLUDED.estimated_minutes,
  summary_vi = EXCLUDED.summary_vi,
  steps_vi = EXCLUDED.steps_vi,
  safety_checklist_vi = EXCLUDED.safety_checklist_vi,
  safety_warnings_vi = EXCLUDED.safety_warnings_vi,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;
INSERT INTO recipes (id, title_vi, category, risk_level, difficulty, estimated_minutes, summary_vi, steps_vi, safety_checklist_vi, safety_warnings_vi, status, review_level, reviewed_by, reviewed_at, sources, license_tag, is_quarantined, created_at, updated_at)
VALUES ('bo_thao_moc_hun_khoi_xua_muoi', 'Bó thảo mộc hun khói xua muỗi đầu gió', 'bushcraft_utility', 'medium', 1, 15, 'Bó chặt thảo mộc thơm không độc (sả, vỏ tràm gió, bạch đàn, hương nhu) quanh lõi xơ khô giúp toả làn khói dịu xua muỗi và dĩn quanh khu vực nghỉ chân thoáng khí.', '[{"stepNumber":1,"titleVi":"Phối lõi khô và lớp lá tươi ngoài cùng","instructionVi":"Xác nhận đúng thảo mộc an toàn (lá sả, tràm gió, hương nhu, bạch đàn — tuyệt đối tránh cây độc). Gom một nhúm xơ khô ở giữa làm lõi duy trì cháy âm ỉ, bọc lá thảo mộc hơi ẩm bên ngoài để tạo khói trắng dịu."},{"stepNumber":2,"titleVi":"Quấn bó chặt và châm cháy âm ỉ","instructionVi":"Buộc chặt bằng 2–3 vòng dây dù/dây sợi tự nhiên quanh gốc bó, chừa đoạn dây giữ khoảng cách. Châm lửa đầu lá đến khi bén hồng rồi phẩy tắt ngọn lửa mở để chỉ còn khói âm ỉ."},{"stepNumber":3,"titleVi":"Đặt đầu gió nơi thoáng khí và canh an toàn","instructionVi":"Đặt bó trên tảng đá phẳng hoặc vòng đất khoáng cách khu ngồi 1.5–2 m ở hướng đầu gió để khói lướt nhẹ ngang khu vực. Tưới nước dập tắt hoàn toàn trước khi ngủ.","timerSeconds":300}]'::jsonb, '["Chắc chắn không lẫn lá trúc đào, lá ngón hay cây không rõ loài vào bó hun khói.","Chỉ sử dụng ở không gian hoàn toàn thoáng khí, cách xa lều bạt kín."]'::jsonb, '["Hít khói đặc kéo dài gây kích ứng đường hô hấp/mắt, đặc biệt với người hen suyễn. Tuyệt đối không đặt bó khói trong lều kín; gọi 112 nếu khó thở nặng."]'::jsonb, 'approved', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-19T14:40:00Z', '[{"title":"SAS Survival Handbook (3rd ed.)","author":"John \"Lofty\" Wiseman (HarperCollins, 2014, ISBN 978-0062378071)","licenseTag":"academic-only","accessedAt":"2026-12-19"},{"title":"FM 3-05.70 (FM 21-76) U.S. Army Survival Manual","author":"U.S. Department of the Army","url":"https://commons.wikimedia.org/wiki/File:FM_3-05.70_(FM_21-76)_Survival_-_May_2002.pdf","licenseTag":"CC0","accessedAt":"2026-12-19"}]'::jsonb, 'self-authored', false, '2026-12-19T14:40:00Z', '2026-12-19T14:40:00Z')
ON CONFLICT (id) DO UPDATE SET
  title_vi = EXCLUDED.title_vi,
  category = EXCLUDED.category,
  risk_level = EXCLUDED.risk_level,
  difficulty = EXCLUDED.difficulty,
  estimated_minutes = EXCLUDED.estimated_minutes,
  summary_vi = EXCLUDED.summary_vi,
  steps_vi = EXCLUDED.steps_vi,
  safety_checklist_vi = EXCLUDED.safety_checklist_vi,
  safety_warnings_vi = EXCLUDED.safety_warnings_vi,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;
INSERT INTO recipes (id, title_vi, category, risk_level, difficulty, estimated_minutes, summary_vi, steps_vi, safety_checklist_vi, safety_warnings_vi, status, review_level, reviewed_by, reviewed_at, sources, license_tag, is_quarantined, created_at, updated_at)
VALUES ('tinh_dau_thao_moc_xat_ong_quan', 'Thảo mộc đập dập xát cổ giày, ống quần chống vắt và muỗi', 'bushcraft_utility', 'low', 1, 10, 'Khai thác tinh dầu tự nhiên trực tiếp từ lá sả, tràm gió, bạch đàn hoặc bạc hà đã xác minh an toàn để thoa ngoài lớp vải cổ giày, gấu quần nhằm giảm muỗi và vắt bám khi đi xuyên rừng ẩm.', '[{"stepNumber":1,"titleVi":"Xác nhận đúng lá giàu tinh dầu an toàn","instructionVi":"Vò nhẹ một lá ngửi mùi tinh dầu đặc trưng (chanh sả, tràm khuynh diệp, bạc hà mát). Loại bỏ ngay nếu không chắc loài hoặc có nhựa trắng đục dính tay."},{"stepNumber":2,"titleVi":"Đập dập giải phóng tinh dầu","instructionVi":"Dùng sống dao găm hoặc cuội sạch đập dập nhẹ bó lá trên tảng đá sạch để tinh dầu tiết ra đều mà không làm nát vụn bẩn."},{"stepNumber":3,"titleVi":"Chà ngoài mép vải giày, tất và ống quần","instructionVi":"Xát trực tiếp lên cổ giày, viền tất và gấu quần (ưu tiên bôi ngoài vải thay vì thoa diện rộng lên da trần). Lặp lại sau mỗi 60–90 phút hoặc sau khi lội suối."}]'::jsonb, '["Rửa tay sạch sau khi chà lá; không dụi mắt hay chạm vết thương hở.","Nếu muốn thoa sát da, thử trên vùng cổ tay nhỏ 15 phút để kiểm tra dị ứng."]'::jsonb, '["Chỉ dùng ngoài vải/ngoài da — tuyệt đối không tự vắt hoặc chưng cất tinh dầu lá rừng để uống. Nếu dị ứng sưng nề hoặc khó thở, gọi 112."]'::jsonb, 'approved', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-19T14:40:00Z', '[{"title":"SAS Survival Handbook (3rd ed.)","author":"John \"Lofty\" Wiseman (HarperCollins, 2014, ISBN 978-0062378071)","licenseTag":"academic-only","accessedAt":"2026-12-19"},{"title":"ATP 3-50.21 Survival","author":"U.S. Department of the Army","url":"https://offlinesurvivalhub.com/library/atp-3-50-21-survival","licenseTag":"CC0","accessedAt":"2026-12-19"}]'::jsonb, 'self-authored', false, '2026-12-19T14:40:00Z', '2026-12-19T14:40:00Z')
ON CONFLICT (id) DO UPDATE SET
  title_vi = EXCLUDED.title_vi,
  category = EXCLUDED.category,
  risk_level = EXCLUDED.risk_level,
  difficulty = EXCLUDED.difficulty,
  estimated_minutes = EXCLUDED.estimated_minutes,
  summary_vi = EXCLUDED.summary_vi,
  steps_vi = EXCLUDED.steps_vi,
  safety_checklist_vi = EXCLUDED.safety_checklist_vi,
  safety_warnings_vi = EXCLUDED.safety_warnings_vi,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;
INSERT INTO recipes (id, title_vi, category, risk_level, difficulty, estimated_minutes, summary_vi, steps_vi, safety_checklist_vi, safety_warnings_vi, status, review_level, reviewed_by, reviewed_at, sources, license_tag, is_quarantined, created_at, updated_at)
VALUES ('o_than_khoi_am_i_duoi_vong', 'Ổ than khói âm ỉ xua dĩn và muỗi dưới võng', 'bushcraft_utility', 'medium', 2, 20, 'Tạo ổ khói nhỏ âm ỉ trên mặt đất khoáng thoáng gió lệch về phía đầu gió dưới khu võng nghỉ trưa/chiều tối để hạn chế đàn dĩn, muỗi rừng hoạt động sát mặt đất.', '[{"stepNumber":1,"titleVi":"Dọn điểm đất khoáng cách võng an toàn","instructionVi":"Chọn vùng đất khoáng phẳng cách đáy võng ít nhất 1 m về chiều cao/chiều ngang (chếch đầu gió tránh hun khói trực tiếp vào mặt). Quét sạch lá khô đường kính 1 m."},{"stepNumber":2,"titleVi":"Tạo nền than nhỏ ổn định","instructionVi":"Nhóm một nhúm củi khô nhỏ cháy đến khi còn vài cục than hồng đều, hạ bớt không để ngọn lửa cao bốc lên."},{"stepNumber":3,"titleVi":"Phủ lá thảo mộc ẩm và dập trước khi ngủ","instructionVi":"Đặt từng lớp mỏng lá sả/tràm/hương nhu tươi không độc phủ nhẹ lên than hồng để sinh khói dịu đều. Trước khi ngủ sâu ban đêm, BẮT BUỘC tưới nước tắt hẳn ổ than.","timerSeconds":300}]'::jsonb, '["Ổ than đặt nơi thoáng gió cách đáy võng/bạt tối thiểu 1 m.","Đã cam kết dập tắt hoàn toàn trước khi ngủ để tránh bén cháy võng hoặc ngạt khí."]'::jsonb, '["Không bao giờ sử dụng dưới lều/tăng đóng kín (nguy cơ ngạt khí CO và cháy võng sợi tổng hợp). Gọi 112 nếu xảy ra sự cố cháy hoặc ngộ độc khói."]'::jsonb, 'approved', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-19T14:40:00Z', '[{"title":"SAS Survival Handbook (3rd ed.)","author":"John \"Lofty\" Wiseman (HarperCollins, 2014, ISBN 978-0062378071)","licenseTag":"academic-only","accessedAt":"2026-12-19"},{"title":"FM 3-05.70 (FM 21-76) U.S. Army Survival Manual","author":"U.S. Department of the Army","url":"https://commons.wikimedia.org/wiki/File:FM_3-05.70_(FM_21-76)_Survival_-_May_2002.pdf","licenseTag":"CC0","accessedAt":"2026-12-19"}]'::jsonb, 'self-authored', false, '2026-12-19T14:40:00Z', '2026-12-19T14:40:00Z')
ON CONFLICT (id) DO UPDATE SET
  title_vi = EXCLUDED.title_vi,
  category = EXCLUDED.category,
  risk_level = EXCLUDED.risk_level,
  difficulty = EXCLUDED.difficulty,
  estimated_minutes = EXCLUDED.estimated_minutes,
  summary_vi = EXCLUDED.summary_vi,
  steps_vi = EXCLUDED.steps_vi,
  safety_checklist_vi = EXCLUDED.safety_checklist_vi,
  safety_warnings_vi = EXCLUDED.safety_warnings_vi,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;
INSERT INTO recipes (id, title_vi, category, risk_level, difficulty, estimated_minutes, summary_vi, steps_vi, safety_checklist_vi, safety_warnings_vi, status, review_level, reviewed_by, reviewed_at, sources, license_tag, is_quarantined, created_at, updated_at)
VALUES ('vanh_dai_tro_than_chong_kien', 'Vành đai tro và than củi quanh lều chống kiến, côn trùng bò', 'bushcraft_utility', 'low', 1, 15, 'Sử dụng than củi sạch nghiền thô pha tro bếp đã nguội hoàn toàn rải thành vòng mảnh bao quanh chân lều/khu đặt ba lô giúp làm giảm mật độ kiến và côn trùng bò tiếp cận.', '[{"stepNumber":1,"titleVi":"Kiểm tra than/tro nguội hoàn toàn","instructionVi":"Soi đèn pin kiểm tra kỹ bãi bếp cũ và đưa mu bàn tay áp sát để chắc chắn than/tro đã NGUỘI LẠNH 100%, không còn điểm hồng âm ỉ nào.","safetyNoteVi":"Tuyệt đối không rải than còn ấm quanh lều bạt nylon và cỏ khô."},{"stepNumber":2,"titleVi":"Rải vành đai mỏng khép kín quanh chân trại","instructionVi":"Đập vụn nhẹ than củi khô thành hạt mịn và rải đều thành vòng rộng 5–8 cm, dày khoảng 1 cm xung quanh chu vi ngoài lều (cách mép vải lều 15–20 cm)."},{"stepNumber":3,"titleVi":"Dọn dẹp vụn đồ ăn và kiểm tra lại sau mưa","instructionVi":"Cất kín thức ăn vào túi treo cao khỏi mặt đất vì vành đai tro chỉ hỗ trợ hạn chế chứ không thay thế vệ sinh trại. Rải lại nếu bị mưa trôi."}]'::jsonb, '["Đã kiểm tra bằng tay xác nhận toàn bộ tro và than củi nguội hẳn trước khi rải quanh lều."]'::jsonb, '["Vành đai tro không ngăn được rắn hay động vật lớn; luôn kéo kín khoá lưới lều và dùng đèn pin kiểm tra giày trước khi xỏ."]'::jsonb, 'approved', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-19T14:40:00Z', '[{"title":"SAS Survival Handbook (3rd ed.)","author":"John \"Lofty\" Wiseman (HarperCollins, 2014, ISBN 978-0062378071)","licenseTag":"academic-only","accessedAt":"2026-12-19"},{"title":"The 7 Principles of Leave No Trace","author":"Leave No Trace Center for Outdoor Ethics","url":"https://lnt.org/why/7-principles/","licenseTag":"academic-only","accessedAt":"2026-12-19"}]'::jsonb, 'self-authored', false, '2026-12-19T14:40:00Z', '2026-12-19T14:40:00Z')
ON CONFLICT (id) DO UPDATE SET
  title_vi = EXCLUDED.title_vi,
  category = EXCLUDED.category,
  risk_level = EXCLUDED.risk_level,
  difficulty = EXCLUDED.difficulty,
  estimated_minutes = EXCLUDED.estimated_minutes,
  summary_vi = EXCLUDED.summary_vi,
  steps_vi = EXCLUDED.steps_vi,
  safety_checklist_vi = EXCLUDED.safety_checklist_vi,
  safety_warnings_vi = EXCLUDED.safety_warnings_vi,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;
INSERT INTO recipes (id, title_vi, category, risk_level, difficulty, estimated_minutes, summary_vi, steps_vi, safety_checklist_vi, safety_warnings_vi, status, review_level, reviewed_by, reviewed_at, sources, license_tag, is_quarantined, created_at, updated_at)
VALUES ('co_rua_ca_inox_xo_soi_cat_suoi', 'Cọ rửa ca inox thực địa bằng xơ sợi và cát suối sạch', 'bushcraft_utility', 'low', 1, 10, 'Làm sạch dầu mỡ và muội than bám đáy ca inox không cần xà phòng hoá học bằng nắm xơ thực vật bền dai kết hợp cát suối mịn, tuân thủ nguyên tắc Leave No Trace cách xa dòng suối 60 m.', '[{"stepNumber":1,"titleVi":"Mang nước và ca ra xa nguồn nước >= 60 m","instructionVi":"Múc nước sạch vào bình và di chuyển cách bờ suối, ao, hồ ít nhất 60 m (~200 ft) để thực hiện cọ rửa, tránh làm ô nhiễm nguồn nước tự nhiên."},{"stepNumber":2,"titleVi":"Tạo búi cọ xơ sợi và chà nhẹ với cát mịn","instructionVi":"Cuộn chặt nắm xơ dừa/sợi vỏ cây bền dai thành búi cọ tròn. Thêm 1 ít nước và 1 nhúm cát suối sạch mịn rồi chà đều lòng trong và đáy ngoài ám khói."},{"stepNumber":3,"titleVi":"Tráng sạch, phơi khô và lọc đổ nước thải","instructionVi":"Tráng sạch lại bằng nước sạch (hoặc đun sơ nước tráng nếu vừa nấu đồ sống). Lọc bỏ vụn thức ăn mang theo túi rác về, rải đều nước rửa xuống đất xốp cách xa dòng chảy."}]'::jsonb, '["Đã di chuyển cách nguồn nước tự nhiên tối thiểu 60 m trước khi cọ rửa theo chuẩn Leave No Trace.","Đã tráng sạch hết hạt cát trước khi sử dụng lại để nấu ăn hoặc đun nước uống."]'::jsonb, '["Không đổ cặn dầu mỡ hay xà phòng trực tiếp xuống suối; cát quá thô có thể gây trầy xước nhẹ bề mặt inox."]'::jsonb, 'approved', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-19T14:40:00Z', '[{"title":"The 7 Principles of Leave No Trace","author":"Leave No Trace Center for Outdoor Ethics","url":"https://lnt.org/why/7-principles/","licenseTag":"academic-only","accessedAt":"2026-12-19"},{"title":"Bushcraft 101: A Field Guide to the Art of Wilderness Survival","author":"Dave Canterbury (Adams Media, 2014, ISBN 978-1440579776)","licenseTag":"academic-only","accessedAt":"2026-12-19"}]'::jsonb, 'self-authored', false, '2026-12-19T14:40:00Z', '2026-12-19T14:40:00Z')
ON CONFLICT (id) DO UPDATE SET
  title_vi = EXCLUDED.title_vi,
  category = EXCLUDED.category,
  risk_level = EXCLUDED.risk_level,
  difficulty = EXCLUDED.difficulty,
  estimated_minutes = EXCLUDED.estimated_minutes,
  summary_vi = EXCLUDED.summary_vi,
  steps_vi = EXCLUDED.steps_vi,
  safety_checklist_vi = EXCLUDED.safety_checklist_vi,
  safety_warnings_vi = EXCLUDED.safety_warnings_vi,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;
INSERT INTO recipes (id, title_vi, category, risk_level, difficulty, estimated_minutes, summary_vi, steps_vi, safety_checklist_vi, safety_warnings_vi, status, review_level, reviewed_by, reviewed_at, sources, license_tag, is_quarantined, created_at, updated_at)
VALUES ('dua_kep_gap_than_tre_cat', 'Đũa và kẹp gắp than từ thanh tre cật', 'bushcraft_utility', 'low', 1, 15, 'Chẻ nhanh đôi đũa ăn sạch và chiếc kẹp gắp than hồng lò xo tự nhiên từ thanh tre cật dẻo, giúp giữ khoảng cách an toàn chống bỏng tay khi xoay thực phẩm hoặc chỉnh củi cháy.', '[{"stepNumber":1,"titleVi":"Chọn thanh tre cật lành lặn","instructionVi":"Chọn đoạn tre/nứa sạch không nứt, tách 2 nan nhỏ dài 22–25 cm làm đũa và 1 thanh rộng 2 cm dài 40–50 cm (ưu tiên tre tươi còn độ đàn hồi) làm kẹp than."},{"stepNumber":2,"titleVi":"Vát nhẵn đũa và gập nóng tạo lò xo kẹp than","instructionVi":"Dùng dao gọt bo tròn các cạnh sắc của đôi đũa rồi tráng nước nóng. Với thanh kẹp than, vót mỏng đều khoảng 5 cm ở chính giữa (chỉ giữ lớp vỏ cật xanh ngoài) rồi hơ ấm nhẹ gần than để uốn gập đôi không gãy."},{"stepNumber":3,"titleVi":"Hoàn thiện ngạnh gắp và kiểm thử độ đàn hồi","instructionVi":"Vát bằng hai đầu kẹp để ôm chắc viên than/quai ca nóng. Bóp thử nhiều lần kiểm tra lực bung lò xo trước khi dùng thao tác trên lửa."}]'::jsonb, '["Đã gọt sạch toàn bộ dằm sắc ở đôi đũa trước khi tiếp xúc miệng.","Giữ kẹp gắp than đủ dài (tối thiểu 20 cm sau gập) tránh bỏng mu bàn tay."]'::jsonb, '["Không sử dụng kẹp than tươi cháy sém để gắp thức ăn trực tiếp sau khi đã dính tro bẩn."]'::jsonb, 'approved', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-19T14:40:00Z', '[{"title":"Bushcraft 101: A Field Guide to the Art of Wilderness Survival","author":"Dave Canterbury (Adams Media, 2014, ISBN 978-1440579776)","licenseTag":"academic-only","accessedAt":"2026-12-19"},{"title":"SAS Survival Handbook (3rd ed.)","author":"John \"Lofty\" Wiseman (HarperCollins, 2014, ISBN 978-0062378071)","licenseTag":"academic-only","accessedAt":"2026-12-19"}]'::jsonb, 'self-authored', false, '2026-12-19T14:40:00Z', '2026-12-19T14:40:00Z')
ON CONFLICT (id) DO UPDATE SET
  title_vi = EXCLUDED.title_vi,
  category = EXCLUDED.category,
  risk_level = EXCLUDED.risk_level,
  difficulty = EXCLUDED.difficulty,
  estimated_minutes = EXCLUDED.estimated_minutes,
  summary_vi = EXCLUDED.summary_vi,
  steps_vi = EXCLUDED.steps_vi,
  safety_checklist_vi = EXCLUDED.safety_checklist_vi,
  safety_warnings_vi = EXCLUDED.safety_warnings_vi,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;
INSERT INTO recipes (id, title_vi, category, risk_level, difficulty, estimated_minutes, summary_vi, steps_vi, safety_checklist_vi, safety_warnings_vi, status, review_level, reviewed_by, reviewed_at, sources, license_tag, is_quarantined, created_at, updated_at)
VALUES ('ong_thoi_lua_tap_trung_oxy_tre', 'Ống thổi lửa tập trung oxy từ gióng tre nhỏ', 'bushcraft_utility', 'low', 1, 15, 'Ống thổi gió dài bằng gióng tre nhỏ thông đốt (pocket bellows) giúp đưa luồng oxy mạnh chính xác vào lõi than hồng từ khoảng cách an toàn, tránh bỏng mặt và giảm cay mắt vì khói.', '[{"stepNumber":1,"titleVi":"Cắt đoạn tre/nứa nhỏ thẳng dài 45–60 cm","instructionVi":"Chọn nhánh tre hoặc nứa thẳng có đường kính lòng 1.5–2.5 cm, dài vừa đủ để giữ mặt bạn xa tàn lửa và khói bếp."},{"stepNumber":2,"titleVi":"Đục thông toàn bộ mắt đốt bên trong","instructionVi":"Dùng một que gỗ cứng đầu vát hoặc thanh kim loại thông dọc qua toàn bộ vách ngăn đốt tre cho đến khi thổi thử không khí lướt thông suốt hai đầu."},{"stepNumber":3,"titleVi":"Vát nhẵn miệng thổi và thu hẹp nhẹ đầu phun","instructionVi":"Mài/vát sạch đầu ngậm miệng chống xước môi. Khi dùng, hít không khí sạch từ bên ngoài bếp trước, sau đó mới áp miệng thổi từng hơi đều nhẹ vào lõi than hồng.","safetyNoteVi":"Tuyệt đối không hít ngược không khí qua ống để tránh sặc khói tro nóng vào phổi."}]'::jsonb, '["Đã gọt nhẵn xơ dằm sắc tại đầu ống áp vào môi.","Đã thông suốt hoàn toàn các đốt tre tránh nghẽn bật tro vào mặt."]'::jsonb, '["Không hít vào khi đang ngậm ống hướng về bếp lửa vì khí CO và bụi than nóng có thể gây bỏng đường thở."]'::jsonb, 'approved', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-19T14:40:00Z', '[{"title":"Bushcraft 101: A Field Guide to the Art of Wilderness Survival","author":"Dave Canterbury (Adams Media, 2014, ISBN 978-1440579776)","licenseTag":"academic-only","accessedAt":"2026-12-19"},{"title":"FM 3-05.70 (FM 21-76) U.S. Army Survival Manual","author":"U.S. Department of the Army","url":"https://commons.wikimedia.org/wiki/File:FM_3-05.70_(FM_21-76)_Survival_-_May_2002.pdf","licenseTag":"CC0","accessedAt":"2026-12-19"}]'::jsonb, 'self-authored', false, '2026-12-19T14:40:00Z', '2026-12-19T14:40:00Z')
ON CONFLICT (id) DO UPDATE SET
  title_vi = EXCLUDED.title_vi,
  category = EXCLUDED.category,
  risk_level = EXCLUDED.risk_level,
  difficulty = EXCLUDED.difficulty,
  estimated_minutes = EXCLUDED.estimated_minutes,
  summary_vi = EXCLUDED.summary_vi,
  steps_vi = EXCLUDED.steps_vi,
  safety_checklist_vi = EXCLUDED.safety_checklist_vi,
  safety_warnings_vi = EXCLUDED.safety_warnings_vi,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;
INSERT INTO recipes (id, title_vi, category, risk_level, difficulty, estimated_minutes, summary_vi, steps_vi, safety_checklist_vi, safety_warnings_vi, status, review_level, reviewed_by, reviewed_at, sources, license_tag, is_quarantined, created_at, updated_at)
VALUES ('muoi_khay_dung_giong_tre_che_doi', 'Muôi và khay đựng thực địa từ gióng tre chẻ đôi', 'bushcraft_utility', 'low', 2, 25, 'Tận dụng đoạn tre già đường kính rộng chẻ dọc thành khay đựng thức ăn, đĩa cắt sạch hoặc muôi múc canh không cần mang thêm bộ đồ ăn nhựa nặng.', '[{"stepNumber":1,"titleVi":"Cưa chọn gióng tre lành có 2 đốt đầu","instructionVi":"Chọn đoạn tre già sạch đường kính 8–12 cm giữ kín cả 2 mắt đốt ở hai đầu để tạo thành vách khay tự nhiên giữ chất lỏng không tràn."},{"stepNumber":2,"titleVi":"Bổ dọc theo tỉ lệ 1/3 – 2/3","instructionVi":"Đặt sống dao/nêm gỗ tách dọc tạo 1 phần khay sâu lòng (2/3) và 1 phần nắp hoặc muôi phụ (1/3). Nếu làm muôi dài, giữ lại một dải cật vươn ra ngoài mắt đốt làm cán cầm."},{"stepNumber":3,"titleVi":"Vát nhẵn cạnh cắt và vệ sinh bằng nước nóng","instructionVi":"Gọt bỏ toàn bộ màng vụn lụa bên trong và vát tù cạnh sắc quanh vành khay. Rửa sạch và tráng qua nước đun sôi trước khi bày thực phẩm."}]'::jsonb, '["Các cạnh bổ dọc đã được vát mịn loại bỏ xơ dằm sắc.","Đã vệ sinh sạch bằng nước sôi trước khi tiếp xúc đồ ăn."]'::jsonb, '["Khay tre dễ nứt khi phơi lửa gắt hoặc ẩm mốc nếu cất kín khi chưa khô; luôn để nơi thoáng gió và mang theo khi vệ sinh bãi trại."]'::jsonb, 'approved', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-19T14:40:00Z', '[{"title":"SAS Survival Handbook (3rd ed.)","author":"John \"Lofty\" Wiseman (HarperCollins, 2014, ISBN 978-0062378071)","licenseTag":"academic-only","accessedAt":"2026-12-19"},{"title":"The 7 Principles of Leave No Trace","author":"Leave No Trace Center for Outdoor Ethics","url":"https://lnt.org/why/7-principles/","licenseTag":"academic-only","accessedAt":"2026-12-19"}]'::jsonb, 'self-authored', false, '2026-12-19T14:40:00Z', '2026-12-19T14:40:00Z')
ON CONFLICT (id) DO UPDATE SET
  title_vi = EXCLUDED.title_vi,
  category = EXCLUDED.category,
  risk_level = EXCLUDED.risk_level,
  difficulty = EXCLUDED.difficulty,
  estimated_minutes = EXCLUDED.estimated_minutes,
  summary_vi = EXCLUDED.summary_vi,
  steps_vi = EXCLUDED.steps_vi,
  safety_checklist_vi = EXCLUDED.safety_checklist_vi,
  safety_warnings_vi = EXCLUDED.safety_warnings_vi,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;
INSERT INTO recipes (id, title_vi, category, risk_level, difficulty, estimated_minutes, summary_vi, steps_vi, safety_checklist_vi, safety_warnings_vi, status, review_level, reviewed_by, reviewed_at, sources, license_tag, is_quarantined, created_at, updated_at)
VALUES ('vi_kep_nuong_tre_tuoi_an_toan', 'Vỉ kẹp nướng từ tre tươi không độc', 'bushcraft_utility', 'medium', 2, 20, 'Chế tạo vỉ kẹp nướng hai nan đàn hồi từ tre/nứa tươi an toàn đã xác nhận đúng loài, giúp lật thực phẩm đều trên than hồng mà không lo mất mát hay cháy xén thức ăn.', '[{"stepNumber":1,"titleVi":"Xác minh tuyệt đối đúng tre/nứa tươi không độc","instructionVi":"Chỉ sử dụng thân tre/nứa tươi xanh quen thuộc (như tre gai, nứa rừng không nhựa lạ). Cắt 1 đoạn dài 60–80 cm chẻ đôi một đầu nhưng để lại khoảng 15 cm cuối nguyên ống làm tay cầm.","safetyNoteVi":"CẤM TUYỆT ĐỐI dùng cành cây có nhựa trắng, lá ngón (Gelsemium elegans), trúc đào (Nerium oleander) hoặc mướp xác (Cerbera odollam) làm vỉ/xiên nướng."},{"stepNumber":2,"titleVi":"Đan các thanh nẹp ngang và ngâm ẩm trước lửa","instructionVi":"Kẹp thực phẩm vào giữa 2 nan lớn rồi cài 2–3 nan tre ngang mảnh vắt vuông góc tạo khung kẹp chắc. Nhúng nhanh phần đầu kẹp vào nước sạch để hạn chế cháy thành than sớm."},{"stepNumber":3,"titleVi":"Buộc cố định đuôi kẹp bằng dây leo dẻo","instructionVi":"Dùng dây leo dẻo hoặc nẹp chẻ buộc chốt chặt ngay sát đầu ngoài thực phẩm (vùng xa lửa nhất), giữ khoảng cách tay an toàn khi xoay trở trên nền than hồng không ngọn."}]'::jsonb, '["Đã xác minh 100% là tre/nứa tươi an toàn — không sử dụng cành gỗ lạ, nhựa trắng đục, trúc đào, lá ngón hay mướp xác.","Đã rửa sạch thân tre và đảm bảo thực phẩm được nướng chín kỹ hoàn toàn bên trong.","Đặt vỉ trên nền than hồng ổn định, không nướng trực tiếp trong ngọn lửa khói đặc."]'::jsonb, '["CẢNH BÁO TỬ VONG: Nhiều người gặp ngộ độc cấp tính nặng do dùng cành trúc đào, lá ngón hoặc mướp xác làm xiên/vỉ nướng thực phẩm! Nếu nghi ngộ độc (buồn nôn, tê miệng, chóng mặt, rối loạn nhịp tim), gọi ngay 112 (liên thông 115)."]'::jsonb, 'approved', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-19T14:40:00Z', '[{"title":"SAS Survival Handbook (3rd ed.)","author":"John \"Lofty\" Wiseman (HarperCollins, 2014, ISBN 978-0062378071)","licenseTag":"academic-only","accessedAt":"2026-12-19"},{"title":"FM 3-05.70 (FM 21-76) U.S. Army Survival Manual","author":"U.S. Department of the Army","url":"https://commons.wikimedia.org/wiki/File:FM_3-05.70_(FM_21-76)_Survival_-_May_2002.pdf","licenseTag":"CC0","accessedAt":"2026-12-19"}]'::jsonb, 'self-authored', false, '2026-12-19T14:40:00Z', '2026-12-19T14:40:00Z')
ON CONFLICT (id) DO UPDATE SET
  title_vi = EXCLUDED.title_vi,
  category = EXCLUDED.category,
  risk_level = EXCLUDED.risk_level,
  difficulty = EXCLUDED.difficulty,
  estimated_minutes = EXCLUDED.estimated_minutes,
  summary_vi = EXCLUDED.summary_vi,
  steps_vi = EXCLUDED.steps_vi,
  safety_checklist_vi = EXCLUDED.safety_checklist_vi,
  safety_warnings_vi = EXCLUDED.safety_warnings_vi,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;
INSERT INTO recipes (id, title_vi, category, risk_level, difficulty, estimated_minutes, summary_vi, steps_vi, safety_checklist_vi, safety_warnings_vi, status, review_level, reviewed_by, reviewed_at, sources, license_tag, is_quarantined, created_at, updated_at)
VALUES ('gian_hong_kho_cui_am_canh_bep', 'Giàn hong khô củi ẩm và xơ bùi nhùi cạnh bếp lửa', 'bushcraft_utility', 'medium', 2, 25, 'Xếp khung giá đỡ chữ A thấp bằng cành gỗ tươi cách bếp một khoảng an toàn để tận dụng nhiệt bức xạ sưởi khô củi mồi ẩm và xơ bùi nhùi trong mùa mưa rừng kéo dài.', '[{"stepNumber":1,"titleVi":"Cắm khung giá nghiêng cách bếp >= 60–80 cm","instructionVi":"Cắm hai cặp cọc gỗ tươi vát nhọn nghiêng về phía ngoài bếp lửa ở khoảng cách tối thiểu 60–80 cm từ mép than nóng, tránh tàn lửa bay trúng."},{"stepNumber":2,"titleVi":"Buộc thanh đỡ ngang và xếp củi thưa thoáng khí","instructionVi":"Buộc 2 thanh ngang bằng dây dù (giữ nút buộc tránh phía đón nhiệt). Xếp củi đã chẻ nhỏ lộ lõi ẩm hướng mặt trong đón bức xạ nhiệt, chừa khe gió thông giữa các thanh."},{"stepNumber":3,"titleVi":"Theo dõi liên tục và lật trở đều","instructionVi":"Sờ kiểm tra độ ấm của gỗ mỗi 15 phút; nếu thấy mặt gỗ sạm nóng quá mức hoặc bốc khói thì dời giàn ra xa ngay. Không đặt bùi nhùi khô dễ cháy trực tiếp sát mép lửa.","safetyNoteVi":"Tuyệt đối không rời khu vực bếp khi giàn hong củi vẫn đang đặt gần lửa."}]'::jsonb, '["Khoảng cách tối thiểu 60–80 cm từ mép lửa và có người trực canh liên tục.","Đã xếp củi vững chắc không đổ sập vào đống lửa gây cháy lan."]'::jsonb, '["Củi và xơ khô bốc cháy rất nhanh do bức xạ nhiệt âm thầm ngay cả khi không tiếp xúc ngọn lửa mở; luôn thu gọn củi khỏi giàn trước khi đi ngủ."]'::jsonb, 'approved', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-19T14:40:00Z', '[{"title":"Bushcraft 101: A Field Guide to the Art of Wilderness Survival","author":"Dave Canterbury (Adams Media, 2014, ISBN 978-1440579776)","licenseTag":"academic-only","accessedAt":"2026-12-19"},{"title":"SAS Survival Handbook (3rd ed.)","author":"John \"Lofty\" Wiseman (HarperCollins, 2014, ISBN 978-0062378071)","licenseTag":"academic-only","accessedAt":"2026-12-19"}]'::jsonb, 'self-authored', false, '2026-12-19T14:40:00Z', '2026-12-19T14:40:00Z')
ON CONFLICT (id) DO UPDATE SET
  title_vi = EXCLUDED.title_vi,
  category = EXCLUDED.category,
  risk_level = EXCLUDED.risk_level,
  difficulty = EXCLUDED.difficulty,
  estimated_minutes = EXCLUDED.estimated_minutes,
  summary_vi = EXCLUDED.summary_vi,
  steps_vi = EXCLUDED.steps_vi,
  safety_checklist_vi = EXCLUDED.safety_checklist_vi,
  safety_warnings_vi = EXCLUDED.safety_warnings_vi,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;
INSERT INTO recipes (id, title_vi, category, risk_level, difficulty, estimated_minutes, summary_vi, steps_vi, safety_checklist_vi, safety_warnings_vi, status, review_level, reviewed_by, reviewed_at, sources, license_tag, is_quarantined, created_at, updated_at)
VALUES ('dui_duc_vo_go_cung_dong_coc', 'Vồ gỗ cứng đóng cọc lều và dùi tách sợi', 'bushcraft_utility', 'low', 2, 25, 'Chế tác vồ gõ gỗ cứng thực địa (bushcraft mallet) kết hợp đầu dùi nhọn phụ trợ để đóng cọc lều, nêm tách gỗ (batoning) và bảo vệ sống lưng dao găm không bị biến dạng.', '[{"stepNumber":1,"titleVi":"Chọn khúc gỗ cứng chắc không mục rỗng","instructionVi":"Chọn đoạn gỗ cứng khô đường kính 6–8 cm dài khoảng 30–35 cm. Cưa phẳng hai đầu để mặt gõ vuông góc với thân gỗ, hạn chế trượt lực khi đóng."},{"stepNumber":2,"titleVi":"Khía vai cổ và đẽo tay cầm vừa bàn tay","instructionVi":"Đánh dấu vị trí cách mặt đáy 14–16 cm (phần đầu gõ). Cắt rãnh vai sâu khoảng 1 cm xung quanh chu vi rồi vót đều phần thân dưới gọn vừa nắm tay cầm thoải mái."},{"stepNumber":3,"titleVi":"Bo tròn cạnh gõ và tận dụng đoạn nhánh phụ làm dùi","instructionVi":"Vát mép tròn nhẹ quanh mặt đầu gõ (chamfer) để gỗ không tước nứt sớm. Với đoạn gỗ thừa cứng, vát nhọn đầu làm dùi tách thớ sợi xơ hoặc đào lỗ cọc đất cứng."}]'::jsonb, '["Cố định khúc gỗ trên bệ vững khi vát vai cầm tránh dao trượt về phía chân.","Kiểm tra lại tay cầm không còn dằm sắc gây phồng rộp lòng bàn tay."]'::jsonb, '["Không dùng đá hay vật kim loại nặng gõ thẳng lên sống dao khi chẻ gỗ; dùng vồ gỗ giúp tránh vỡ lưỡi dao gây văng mảnh kim loại."]'::jsonb, 'approved', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-19T14:40:00Z', '[{"title":"Bushcraft 101: A Field Guide to the Art of Wilderness Survival","author":"Dave Canterbury (Adams Media, 2014, ISBN 978-1440579776)","licenseTag":"academic-only","accessedAt":"2026-12-19"},{"title":"FM 3-05.70 (FM 21-76) U.S. Army Survival Manual","author":"U.S. Department of the Army","url":"https://commons.wikimedia.org/wiki/File:FM_3-05.70_(FM_21-76)_Survival_-_May_2002.pdf","licenseTag":"CC0","accessedAt":"2026-12-19"}]'::jsonb, 'self-authored', false, '2026-12-19T14:40:00Z', '2026-12-19T14:40:00Z')
ON CONFLICT (id) DO UPDATE SET
  title_vi = EXCLUDED.title_vi,
  category = EXCLUDED.category,
  risk_level = EXCLUDED.risk_level,
  difficulty = EXCLUDED.difficulty,
  estimated_minutes = EXCLUDED.estimated_minutes,
  summary_vi = EXCLUDED.summary_vi,
  steps_vi = EXCLUDED.steps_vi,
  safety_checklist_vi = EXCLUDED.safety_checklist_vi,
  safety_warnings_vi = EXCLUDED.safety_warnings_vi,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;
INSERT INTO recipes (id, title_vi, category, risk_level, difficulty, estimated_minutes, summary_vi, steps_vi, safety_checklist_vi, safety_warnings_vi, status, review_level, reviewed_by, reviewed_at, sources, license_tag, is_quarantined, created_at, updated_at)
VALUES ('thit_ca_cuon_la_lot_nuong_than', 'Thịt/cá cuốn lá lốt kẹp tre nướng than hồng', 'food_spice', 'medium', 2, 30, 'Kỹ thuật gói lá nướng than kết hợp lá lốt (Piper sarmentosum: thân thảo bò có mấu phồng, lá hình tim mặt trên xanh bóng, 5 gân chính vòng cung) với sả/gừng/hẹ băm nhuyễn giúp tạo hương ấm hăng cay nhẹ kiểu họ Hồ tiêu, khử tanh thịt cá và giữ ẩm bên trong lớp lá se cháy cạnh.', '[{"stepNumber":1,"titleVi":"Xác minh lá lốt và sơ chế nguyên liệu thơm","instructionVi":"Chọn lá lốt bánh tẻ không sâu rách, kiểm tra đủ 5 gân chính vòng cung và mùi thơm ấm đặc trưng khi vò mép lá. Rửa sạch lá lốt, sả (củ trắng ngà mùi chanh) và gừng (ruột vàng nhạt cay ấm) bằng nước sạch; băm nhỏ phần củ sả và gừng (có thể thêm ít lá hẹ có mùi hành–tỏi rõ).","timerSeconds":300,"safetyNoteVi":"Loại bỏ ngay lá leo bám thân gỗ, lá không có gân vòng cung hoặc bất kỳ bộ phận nào tiết nhựa trắng sữa."},{"stepNumber":2,"titleVi":"Ướp nhân và cuốn chặt mặt bóng ra ngoài","instructionVi":"Trộn thịt hoặc cá đã lọc sạch xương (từ nguồn thực phẩm mang theo/đã kiểm soát) với sả, gừng, hẹ và ít muối. Đặt mặt nhám phía trong áp vào nhân, mặt xanh bóng úp ra ngoài rồi cuốn tròn gọn; ghim nhẹ mép lá bằng cuống lá hoặc tăm tre tươi đã rửa sạch.","timerSeconds":300,"safetyNoteVi":"Không trộn thêm nấm hoang dã hoặc rau dại chưa định danh vào nhân cuốn."},{"stepNumber":3,"titleVi":"Chẻ kẹp tre tươi và chuẩn bị than hồng","instructionVi":"Chẻ đôi thanh tre tươi sạch dài ~40–50 cm (có thể đặt trực tiếp trên vỉ sạch nếu không có tre), kẹp gọn các cuốn lá lốt và buộc cố định hai đầu bằng lạt tre hoặc dây tự nhiên cách xa vùng lửa. Đợi bếp lửa tàn ngọn thành lớp than hồng đều trước khi nướng.","timerSeconds":300,"safetyNoteVi":"TUYỆT ĐỐI cấm làm kẹp/xiên nướng từ cành trúc đào, lá ngón, mướp xác hoặc bất kỳ cành cây nào có nhựa trắng/nhựa lạ."},{"stepNumber":4,"titleVi":"Nướng chậm cách than và kiểm tra độ chín tâm","instructionVi":"Giữ kẹp nướng cách than hồng 8–12 cm, trở đều hai mặt mỗi 60–90 giây đến khi lớp lá lốt chuyển xanh sậm, xém cạnh dậy mùi thơm ấm và nhân bên trong chín hoàn toàn, hết màu hồng/đỏ. Nhấc xuống để nguội bớt trước khi ăn.","timerSeconds":600,"safetyNoteVi":"Không ăn nhân còn tái hồng hoặc phần lá cháy thành muội đen. Dập tắt hoàn toàn than hồng bằng nước sau khi dùng."}]'::jsonb, '["Xác nhận hình thái lá lốt: cây thảo bò mặt đất có mấu phồng, lá hình tim xanh bóng, đúng 5 gân chính vòng cung toả từ cuống và KHÔNG tiết nhựa trắng.","Kiểm tra cảm quan mùi tinh dầu: vò nhẹ mép lá bằng đầu ngón tay ngửi thấy mùi thơm ấm hăng nhẹ họ Hồ tiêu (tuyệt đối KHÔNG nếm sống trước khi xác nhận).","Kiểm tra an toàn nhiệt & vệ sinh: rửa sạch lá, KHÔNG bổ sung nấm hoang dã, chỉ dùng kẹp tre tươi/vật liệu an toàn (cấm trúc đào, lá ngón, mướp xác) và nướng chín hoàn toàn tới tâm."]'::jsonb, '["Dễ nhầm với trầu không (Piper betle) hoặc dây họ Hồ tiêu rừng không rõ loài; không dùng nếu lá quá dày giòn, mùi cay gắt khác thường hoặc leo cao bám thân gỗ.","Cấm tuyệt đối dùng cành trúc đào (Nerium oleander), lá ngón (Gelsemium elegans), mướp xác (Cerbera odollam) làm kẹp nướng vì nhựa độc thấm vào thức ăn khi gặp nhiệt.","Không trộn nấm hoang dã (Rule 3). Nếu xuất hiện tê lưỡi, buồn nôn, chóng mặt hoặc khó thở, ngưng ăn ngay và gọi 112. Tài liệu học thuật mang tính tham khảo cho đồ án môn học, không thay thế kiểm định chuyên gia thực vật hay y tế."]'::jsonb, 'approved', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-19T14:40:00Z', '[{"title":"Lá lốt – Piper sarmentosum, Piperaceae","author":"Khoa Dược, Đại học Y Dược TP.HCM (mplant)","url":"https://mplant.ump.edu.vn/index.php/la-lot-piper-sarmentosum-piperaceae/","licenseTag":"academic-only","accessedAt":"2026-12-19"},{"title":"Lá lốt – Wikipedia tiếng Việt","author":"Cộng đồng Wikipedia","url":"https://vi.wikipedia.org/wiki/L%C3%A1_l%E1%BB%91t","licenseTag":"CC-BY-SA","accessedAt":"2026-12-19"},{"title":"Những cây thuốc và vị thuốc Việt Nam (NXB Y học, 2004)","author":"GS.TS. Đỗ Tất Lợi","url":"https://vi.wikipedia.org/wiki/Nh%E1%BB%AFng_c%C3%A2y_thu%E1%BB%91c_v%C3%A0_v%E1%BB%8B_thu%E1%BB%91c_Vi%E1%BB%87t_Nam","licenseTag":"academic-only","accessedAt":"2026-12-19"}]'::jsonb, 'self-authored', false, '2026-12-19T14:40:00Z', '2026-12-19T14:40:00Z')
ON CONFLICT (id) DO UPDATE SET
  title_vi = EXCLUDED.title_vi,
  category = EXCLUDED.category,
  risk_level = EXCLUDED.risk_level,
  difficulty = EXCLUDED.difficulty,
  estimated_minutes = EXCLUDED.estimated_minutes,
  summary_vi = EXCLUDED.summary_vi,
  steps_vi = EXCLUDED.steps_vi,
  safety_checklist_vi = EXCLUDED.safety_checklist_vi,
  safety_warnings_vi = EXCLUDED.safety_warnings_vi,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;
INSERT INTO recipes (id, title_vi, category, risk_level, difficulty, estimated_minutes, summary_vi, steps_vi, safety_checklist_vi, safety_warnings_vi, status, review_level, reviewed_by, reviewed_at, sources, license_tag, is_quarantined, created_at, updated_at)
VALUES ('ca_uop_sa_gung_goi_la_nuong_tro', 'Cá/thịt ướp sả gừng gói lá chuối/lá sen nướng vùi tro', 'food_spice', 'medium', 2, 40, 'Lấy cảm hứng từ cá nướng Tây Bắc (Pa pỉnh tộp) và nướng vùi tro đồng bằng: cá/thịt ướp sả chanh đập dập và gừng tươi (có thể điểm ít vỏ mắc khén nướng) tạo vị cay ấm mùi chanh–thảo mộc át tanh, bọc kín bằng lá sen (lá tròn hình khiên cuống giữa có lớp sáp nước) hoặc lá lốt lót trong, vùi dưới lớp tro ấm giúp chín mọng giữ nước.', '[{"stepNumber":1,"titleVi":"Xác minh lá gói và làm sạch bụi bẩn","instructionVi":"Xác nhận đúng lá sen (tròn hình khiên, cuống giữa mặt sau, giọt nước lăn trên sáp lá) hoặc lá lốt để lót tiếp xúc trực tiếp với thực phẩm. Rửa sạch lá bằng nước an toàn, hơ sơ qua hơi nóng cạnh bếp lửa 15–20 giây để lá dẻo dai không rách khi gập.","timerSeconds":300,"safetyNoteVi":"Tuyệt đối KHÔNG dùng lá ráy (Alocasia odora) hay môn nước lá hình tim/mũi tên có nhựa gây ngứa cháy họng."},{"stepNumber":2,"titleVi":"Đập dập sả gừng và ướp thực phẩm","instructionVi":"Cạo vỏ gừng, đập dập gốc sả tươi rồi băm nhỏ cùng ít muối sạch (tuỳ chọn thêm ít vỏ mắc khén rang giã bỏ hạt đen nếu đã xác nhận chuẩn). Nhồi/phủ đều hỗn hợp gia vị vào bụng cá hoặc miếng thịt đã làm sạch, ướp 10 phút cho ngấm hương.","timerSeconds":600,"safetyNoteVi":"Mọi loại cá suối/thịt cần được nấu chín kỹ; tránh trộn nấm hoang dã hoặc lá rừng chưa xác minh."},{"stepNumber":3,"titleVi":"Gói kín 2–3 lớp và buộc chắc","instructionVi":"Gói thực phẩm trong lớp lá sen/lá lốt sạch phía trong; có thể bọc thêm lớp lá chuối rừng sạch bên ngoài để cách nhiệt chống cháy thủng. Gấp kín mép và buộc bằng lạt tre hoặc xơ sợi an toàn.","timerSeconds":240,"safetyNoteVi":"Đảm bảo gói lá kín khít để tro bụi và nhựa củi không lọt trực tiếp vào thịt cá."},{"stepNumber":4,"titleVi":"Nướng vùi trong tro nóng và kiểm tra chín","instructionVi":"Chờ củi gỗ cứng cháy hết ngọn thành than hồng phủ tro xám trắng. Khoét rãnh tro ấm, đặt gói lá vào giữa và phủ một lớp tro nóng dày ~3–4 cm kèm ít than nhỏ bên trên. Nướng 20–25 phút tuỳ độ dày; mở kiểm tra thấy thịt cá tách thớ trắng đục/hết màu hồng mới thưởng thức.","timerSeconds":1200,"safetyNoteVi":"Nếu thịt còn tái ở phần sát xương, gói lại nướng thêm 5–8 phút. Tránh chạm tay trần vào gói lá vừa bới khỏi tro."}]'::jsonb, '["Xác nhận lá gói an toàn: lá sen hình khiên cuống gắn CHÍNH GIỮA mặt sau (có hiệu ứng lá sen chống thấm) hoặc lá lốt 5 gân vòng cung — KHÔNG có khe mũi tên hay nhựa trắng ngứa kiểu cây ráy.","Xác nhận mùi thơm sả–gừng chuẩn (vò nhẹ ngửi rõ mùi chanh sả và cay ấm gừng; KHÔNG nếm sống trước khi kiểm tra).","Kiểm tra củi nướng khô sạch không nhựa độc (cấm trúc đào, lá ngón, mướp xác), ZERO nấm hoang dã và đảm bảo thịt cá chín hoàn toàn tới xương."]'::jsonb, '["Cảnh báo nhầm lẫn nghiêm trọng: lá chuối rừng chỉ là vật liệu bọc nhiệt ngoài (craft_only), KHÔNG nhầm với lá ráy (Alocasia odora) hoặc môn trường sinh gây bỏng rát niêm mạc và sưng phù cổ họng.","Tuyệt đối không dùng cành gỗ có nhựa độc làm củi vùi tro vì độc tố phát tán theo khói và hơi nóng.","Nếu có dấu hiệu ngứa rát miệng, nôn ói, tê môi hoặc khó thở, ngưng ngay và gọi cấp cứu 112. Tài liệu học thuật mang tính tham khảo cho đồ án môn học, không thay thế kiểm định chuyên gia thực vật hay y tế."]'::jsonb, 'approved', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-19T14:40:00Z', '[{"title":"Pa pỉnh tộp – Wikipedia tiếng Việt","author":"Cộng đồng Wikipedia","url":"https://vi.wikipedia.org/wiki/Pa_p%E1%BB%89nh_t%E1%BB%99p","licenseTag":"CC-BY-SA","accessedAt":"2026-12-19"},{"title":"Nelumbo nucifera (lotus leaf culinary wrapping) – Wikipedia","author":"Cộng đồng Wikipedia","url":"https://en.wikipedia.org/wiki/Nelumbo_nucifera","licenseTag":"CC-BY-SA","accessedAt":"2026-12-19"},{"title":"Cymbopogon citratus – Plants For A Future (PFAF)","author":"PFAF","url":"https://pfaf.org/user/Plant.aspx?LatinName=Cymbopogon+citratus","licenseTag":"CC-BY-NC","accessedAt":"2026-12-19"}]'::jsonb, 'self-authored', false, '2026-12-19T14:40:00Z', '2026-12-19T14:40:00Z')
ON CONFLICT (id) DO UPDATE SET
  title_vi = EXCLUDED.title_vi,
  category = EXCLUDED.category,
  risk_level = EXCLUDED.risk_level,
  difficulty = EXCLUDED.difficulty,
  estimated_minutes = EXCLUDED.estimated_minutes,
  summary_vi = EXCLUDED.summary_vi,
  steps_vi = EXCLUDED.steps_vi,
  safety_checklist_vi = EXCLUDED.safety_checklist_vi,
  safety_warnings_vi = EXCLUDED.safety_warnings_vi,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;
INSERT INTO recipes (id, title_vi, category, risk_level, difficulty, estimated_minutes, summary_vi, steps_vi, safety_checklist_vi, safety_warnings_vi, status, review_level, reviewed_by, reviewed_at, sources, license_tag, is_quarantined, created_at, updated_at)
VALUES ('com_lam_ong_tre_la_dua_thom', 'Cơm/ngũ cốc om ống tre tươi ủ hương lá dứa', 'food_spice', 'medium', 2, 50, 'Món cơm lam truyền thống vùng cao Tây Bắc/Tây Nguyên om trong ống tre/nứa tươi còn nguyên một mắt đáy kín, lót và nút miệng bằng lá dứa thơm (Pandanus amaryllifolius: lá dải mềm mép TRƠN hoàn toàn không gai, mùi nếp mới ngọt dịu), tạo hạt cơm dẻo thơm quyện lớp màng tre mỏng tự nhiên.', '[{"stepNumber":1,"titleVi":"Chọn và làm sạch ống tre/nứa tươi","instructionVi":"Cắt một gióng tre hoặc nứa bánh tẻ tươi (không quá non dễ cháy thủng, không khô nứt), giữ nguyên 1 mắt đáy kín và hở 1 đầu miệng. Rửa sạch bụi bên trong bằng nước an toàn; kiểm tra không có mốc đen hay côn trùng.","timerSeconds":300,"safetyNoteVi":"Không dùng ống tre khô kín cả hai đầu hoặc bịt cứng tuyệt đối vì áp suất hơi nước có thể gây nổ ống."},{"stepNumber":2,"titleVi":"Xác minh lá dứa thơm và lót lòng ống","instructionVi":"Kiểm tra kỹ mép và sống lưng lá dứa phải TRƠN NHẴN không gai, vò nhẹ thấy hương nếp/cốm dịu. Rửa sạch 2–3 lá, gấp uốn lót dọc lòng ống tre hoặc vo nhẹ thả xen kẽ với gạo/ngũ cốc đã vo sạch (nước ngâm sạch).","timerSeconds":240,"safetyNoteVi":"Loại bỏ ngay nếu lá có gai nhọn cứng (dứa dại Pandanus tectorius) hoặc mùi hăng lạ."},{"stepNumber":3,"titleVi":"Châm nước sạch và chừa khoảng trống giãn nở","instructionVi":"Đổ gạo nếp/gạo thường cùng nước sạch ngập mặt gạo khoảng 1–1,5 cm (nhiều hơn nếu gạo tẻ), bắt buộc chừa khoảng trống 3–4 cm từ mặt nước tới miệng ống để gạo nở và thoát hơi. Nút nhẹ miệng ống bằng cuộn lá dứa hoặc lá sen sạch (vẫn hở hơi nhỏ).","timerSeconds":180,"safetyNoteVi":"Ưu tiên dùng nước sạch hoặc nước suối đã đun sôi trước; không bịt chặt bằng vật liệu kín khí không thoát hơi."},{"stepNumber":4,"titleVi":"Nướng xoay đều cạnh than hồng đến khi chín ráo","instructionVi":"Dựng ống tre nghiêng 45° cạnh đống than hồng (cách ngọn lửa trực tiếp để tránh cháy đứt thành ống). Xoay ống 1/4 vòng mỗi 5–7 phút trong 30–35 phút đến khi vỏ ngoài cháy xém đều, hơi thơm mùi nếp lá dứa bốc mạnh và hết tiếng nước sôi ục. Nhấc xuống nghỉ 5 phút rồi tước vỏ tre mỏng dùng nóng.","timerSeconds":2100,"safetyNoteVi":"Cẩn thận hơi nóng phụt ra khi mở nút lá dứa và cạnh tre chẻ sắc bén. Dập tắt tro lửa trước khi rời trại."}]'::jsonb, '["Xác nhận lá dứa thơm (Pandanus amaryllifolius): lá xếp xoắn 3 dãy, mép và gân lưng TRƠN NHẴN 100% không gai (khác dứa dại có gai cứng ngược).","Vò nhẹ đầu lá dứa kiểm tra đúng mùi hương nếp/cốm ngọt dịu; KHÔNG nếm sống trước khi xác nhận.","Kiểm tra an toàn nhiệt: ống tre hở 1 đầu chừa khoảng trống thoát hơi ≥ 3 cm (chống nổ), nước sạch không lẫn nấm hoang dã, và lá nút miệng không phải cây có nhựa độc."]'::jsonb, '["Cẩn trọng phân biệt lá dứa thơm với dứa dại ven biển/rừng (Pandanus tectorius) có gai nhọn cứa tay, và tránh các cây lá dải họ Huệ/Thủy tiên không có mùi nếp thơm.","Không bịt kín hai đầu ống tre trên lửa lớn vì nguy cơ nổ hơi bắn nước sôi gây bỏng nặng.","Nếu có dấu hiệu dị ứng, tê rát miệng hoặc buồn nôn sau bữa ăn, ngưng ngay và gọi 112. Tài liệu học thuật mang tính tham khảo cho đồ án môn học, không thay thế kiểm định chuyên gia thực vật hay y tế."]'::jsonb, 'approved', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-19T14:40:00Z', '[{"title":"Cơm lam – Wikipedia tiếng Việt","author":"Cộng đồng Wikipedia","url":"https://vi.wikipedia.org/wiki/C%C6%A1m_lam","licenseTag":"CC-BY-SA","accessedAt":"2026-12-19"},{"title":"Dứa thơm (Pandanus amaryllifolius) – Wikipedia tiếng Việt","author":"Cộng đồng Wikipedia","url":"https://vi.wikipedia.org/wiki/D%E1%BB%A9a_th%C6%A1m","licenseTag":"CC-BY-SA","accessedAt":"2026-12-19"},{"title":"Cây cỏ Việt Nam (3 tập, NXB Trẻ, 2003)","author":"GS. Phạm Hoàng Hộ","licenseTag":"academic-only","accessedAt":"2026-12-19"}]'::jsonb, 'self-authored', false, '2026-12-19T14:40:00Z', '2026-12-19T14:40:00Z')
ON CONFLICT (id) DO UPDATE SET
  title_vi = EXCLUDED.title_vi,
  category = EXCLUDED.category,
  risk_level = EXCLUDED.risk_level,
  difficulty = EXCLUDED.difficulty,
  estimated_minutes = EXCLUDED.estimated_minutes,
  summary_vi = EXCLUDED.summary_vi,
  steps_vi = EXCLUDED.steps_vi,
  safety_checklist_vi = EXCLUDED.safety_checklist_vi,
  safety_warnings_vi = EXCLUDED.safety_warnings_vi,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;
INSERT INTO recipes (id, title_vi, category, risk_level, difficulty, estimated_minutes, summary_vi, steps_vi, safety_checklist_vi, safety_warnings_vi, status, review_level, reviewed_by, reviewed_at, sources, license_tag, is_quarantined, created_at, updated_at)
VALUES ('muoi_cham_mac_khen_mang_tang_nuong', 'Muối chấm rừng Tây Bắc (mắc khén, màng tang, ngò gai, lá chanh chúc nướng thơm)', 'food_spice', 'high', 1, 15, 'Gia vị chấm lấy cảm hứng từ chẩm chéo Tây Bắc: vỏ quả mắc khén (Zanthoxylum rhetsa, vị cay tê ấm mùi vỏ quýt–thông rừng), quả màng tang (Litsea cubeba, thơm nồng chanh sả), lá chanh chúc (Citrus hystrix, cuống lá kép đôi hình số 8) và lá ngò gai (Eryngium foetidum, hoa thị mép răng cưa mềm) hong/rang khô nhẹ rồi giã cùng muối sạch.', '[{"stepNumber":1,"titleVi":"Đối chiếu nghiêm ngặt từng loài gia vị","instructionVi":"Chỉ dùng phần VỎ QUẢ mắc khén (nứt lộ 1 hạt đen bóng bên trong — TÁCH BỎ hạt đen vô vị/cứng), quả màng tang nhỏ chùm có mùi chanh sả mạnh, lá chanh chúc hình số 8 dày bóng và lá ngò gai hoa thị có mùi ngò rõ.","timerSeconds":240,"safetyNoteVi":"Món ít xử lý nhiệt kéo dài (riskLevel: high): tuyệt đối loại bỏ mọi quả rừng nhỏ không mùi chanh/vỏ cam hoặc lá họ Hoa tán thân cao rỗng."},{"stepNumber":2,"titleVi":"Rang/hong khô nhẹ cho dậy tinh dầu","instructionVi":"Cho mắc khén và màng tang lượng ít (khoảng 1/2 thìa cà phê mỗi loại) vào đáy ca inox khô hoặc gói lá sạch hong cạnh than ấm 2–3 phút, lắc đều tránh cháy khét đắng. Hơ sơ lá chanh chúc (đã xé bỏ gân giữa) cho héo thơm.","timerSeconds":180,"safetyNoteVi":"Dùng kẹp an toàn giữ vật dụng nóng; không dùng nhánh cây có nhựa độc để kẹp/đảo gia vị."},{"stepNumber":3,"titleVi":"Rửa sạch bề mặt giã và phối trộn với muối","instructionVi":"Rửa sạch bề mặt đá phẳng khô ráo (đã hơ ấm tiệt trùng) và ngò gai bằng nước sạch. Giã nhỏ vỏ mắc khén, quả màng tang đã tách hạt cùng 1 thìa muối hạt sạch, sau đó thêm lá chanh chúc và ngò gai thái mịn giã dập nhẹ cho quyện tinh dầu.","timerSeconds":300,"safetyNoteVi":"Không trộn thêm nấm khô, rễ củ lạ hay ớt/hạt rừng chưa nhận diện được."},{"stepNumber":4,"titleVi":"Thử liều nhỏ và bảo quản khô ráo","instructionVi":"Nếm thử một lượng rất nhỏ ở đầu đũa khi đã chắc chắn đúng đủ 4 nguyên liệu (vị mặn, thơm nồng chanh sả, tê nhẹ đầu lưỡi). Dùng chấm kèm thực phẩm đã nấu chín kỹ; giữ kín phần còn lại nơi khô sạch trong ngày.","timerSeconds":180,"safetyNoteVi":"Dừng ngay nếu thấy đắng gắt bất thường, tê lan rộng cả họng hoặc rát bỏng niêm mạc."}]'::jsonb, '["Xác nhận đủ hình thái: lá chanh chúc có eo kép hình số 8 dày bóng, lá ngò gai xếp hoa thị sát đất răng cưa mềm, quả màng tang nhỏ chùm và mắc khén tách lấy đúng vỏ quả (bỏ hạt đen).","Kiểm tra cảm quan mùi tinh dầu từng loại: màng tang thơm chanh sả nồng, mắc khén thơm vỏ cam/quýt tê nhẹ, ngò gai thơm mùi tàu rõ, lá chanh chúc thơm chanh sần mạnh (KHÔNG dùng nếu có mùi hắc/lạ).","Vệ sinh & phòng rủi ro cao: rửa sạch ngò gai bằng nước an toàn, bề mặt giã sạch hơ lửa, hong nóng diệt ẩm, ZERO nấm hoang dã và dùng liều gia vị nhỏ."]'::jsonb, '["CẢNH BÁO RỦI RO CAO: Món chấm xử lý nhiệt ngắn — tuyệt đối không dùng quả rừng lạ họ Long não hay cây gai chưa định danh thay thế màng tang/mắc khén vì nguy cơ chứa alkaloid độc.","Tránh nhầm ngò gai với các loài họ Hoa tán độc (nhất là cây thân cao có đốm tím trên thân rỗng hoặc mùi hôi lạ).","Nếu xảy ra tê cứng miệng lưỡi lan rộng, buồn nôn, đau bụng hoặc choáng váng, ngưng ăn ngay và gọi 112. Tài liệu học thuật mang tính tham khảo cho đồ án môn học, không thay thế kiểm định chuyên gia thực vật hay y tế."]'::jsonb, 'approved', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-19T14:40:00Z', '[{"title":"Chẩm chéo – Wikipedia tiếng Việt","author":"Cộng đồng Wikipedia","url":"https://vi.wikipedia.org/wiki/Ch%E1%BA%A9m_ch%C3%A9o","licenseTag":"CC-BY-SA","accessedAt":"2026-12-19"},{"title":"Cây Mắc khén (Zanthoxylum rhetsa) nguồn dược liệu quý","author":"Viện Hàn lâm KH&CN Việt Nam (VAST)","url":"https://vast.gov.vn/tin-chi-tiet/-/chi-tiet/cay-mac-khen-zanthoxylum-rhetsa-nguon-duoc-lieu-quy-85803-403.html","licenseTag":"academic-only","accessedAt":"2026-12-19"},{"title":"Màng tang – Wikipedia tiếng Việt","author":"Cộng đồng Wikipedia","url":"https://vi.wikipedia.org/wiki/M%C3%A0ng_tang","licenseTag":"CC-BY-SA","accessedAt":"2026-12-19"},{"title":"Chanh Thái (Citrus hystrix) – Wikipedia tiếng Việt","author":"Cộng đồng Wikipedia","url":"https://vi.wikipedia.org/wiki/Chanh_Th%C3%A1i","licenseTag":"CC-BY-SA","accessedAt":"2026-12-19"}]'::jsonb, 'self-authored', false, '2026-12-19T14:40:00Z', '2026-12-19T14:40:00Z')
ON CONFLICT (id) DO UPDATE SET
  title_vi = EXCLUDED.title_vi,
  category = EXCLUDED.category,
  risk_level = EXCLUDED.risk_level,
  difficulty = EXCLUDED.difficulty,
  estimated_minutes = EXCLUDED.estimated_minutes,
  summary_vi = EXCLUDED.summary_vi,
  steps_vi = EXCLUDED.steps_vi,
  safety_checklist_vi = EXCLUDED.safety_checklist_vi,
  safety_warnings_vi = EXCLUDED.safety_warnings_vi,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;
INSERT INTO recipes (id, title_vi, category, risk_level, difficulty, estimated_minutes, summary_vi, steps_vi, safety_checklist_vi, safety_warnings_vi, status, review_level, reviewed_by, reviewed_at, sources, license_tag, is_quarantined, created_at, updated_at)
VALUES ('canh_chua_da_ngoai_khu_tanh_ca_inox', 'Canh chua dã ngoại khử tanh từ vị chua tự nhiên (me/khế/bụp giấm) + sả + ngò gai', 'food_spice', 'high', 2, 30, 'Nồi canh chua nấu sôi trong ca inox giúp khử mùi tanh cá/thịt dã ngoại nhờ axit hữu cơ tự nhiên từ cơm quả me nâu dẻo (Tamarindus indica), quả khế 5 múi sao (Averrhoa carambola — CẤM người bệnh thận) hoặc đài hoa bụp giấm đỏ mọng (Hibiscus sabdariffa), kết hợp gốc sả đập dập và lá ngò gai thơm thanh.', '[{"stepNumber":1,"titleVi":"Sơ chế nguyên liệu chua và tiền sử sức khoẻ nhóm","instructionVi":"Xác minh chắc chắn nguồn tạo chua: cơm me nâu dẻo (bỏ vỏ đậu cứng), lát khế chín 5 múi ngôi sao hoặc đài hoa bụp giấm đỏ (bỏ quả nang có lông/hạt). Rửa sạch sả, ngò gai (và lượng nhỏ rau má/diếp cá nếu có).","timerSeconds":300,"safetyNoteVi":"BẮT BUỘC kiểm tra trước: nếu thành viên có bệnh thận mạn hoặc suy giảm chức năng thận, TUYỆT ĐỐI KHÔNG dùng khế (caramboxin/oxalat)."},{"stepNumber":2,"titleVi":"Đun sôi tiệt trùng nước suối trong ca inox","instructionVi":"Đổ nước đã lọc cặn thô vào ca inox, đặt vững trên kiềng đá/kiềng tre ướt xa lửa trực tiếp và đun sôi sùng sục tối thiểu 3 phút (180 giây) để khử khuẩn hoàn toàn trước khi cho nguyên liệu.","timerSeconds":180,"safetyNoteVi":"Không bỏ qua bước đun sôi 3 phút với nguồn nước tự nhiên; không dùng bình nhựa hay cốc nhôm mỏng tráng sơn."},{"stepNumber":3,"titleVi":"Nấu nước dùng chua với sả và thực phẩm chính","instructionVi":"Thả gốc sả đập dập cùng cốt me đã dằm (hoặc lát khế / đài bụp giấm đỏ) và cá/thịt đã làm sạch vào nồi sôi. Đun sôi nhẹ 10–15 phút đến khi thịt cá chín hoàn toàn tới tâm, vớt bọt sạch và nêm ít muối.","timerSeconds":900,"safetyNoteVi":"Tuyệt đối không cho nấm hoang dã vào nồi canh chua. Đảm bảo thịt/cá không còn hồng tái."},{"stepNumber":4,"titleVi":"Thả ngò gai (và rau chín) đun sôi lại trước khi dùng","instructionVi":"Thả lá ngò gai thái nhỏ (cùng lá rau má/diếp cá nếu dùng — luôn đảm bảo nấu chín kỹ không ăn sống), đun sôi lại 1–2 phút rồi nhấc khỏi bếp bằng kẹp/vải cách nhiệt. Uống nước canh nóng ấm.","timerSeconds":120,"safetyNoteVi":"Nấu chín rau mọc sát đất ẩm để loại bỏ nguy cơ ký sinh trùng và vi khuẩn đường ruột."}]'::jsonb, '["Xác nhận hình thái nguồn chua: quả me nâu dẻo trong vỏ đậu giòn (KHÔNG hắc đen kiểu Senna), quả khế 5 múi sao (kiểm tra cả nhóm không bị bệnh thận!) hoặc đài hoa bụp giấm đỏ mọng dày (KHÔNG có nhựa trắng).","Xác nhận cảm quan mùi: sả có mùi chanh rõ, ngò gai có mùi mùi tàu đặc trưng (nếu thêm rau má phải thấy khe khuyết hình thận khác cỏ đồng tiền; nếu thêm diếp cá phải rõ mùi tanh cá).","An toàn nhiệt & vệ sinh: đun sôi nước tự nhiên >= 3 phút trong ca inox, nấu chín kỹ 100% cá/thịt/rau và ZERO nấm hoang dã."]'::jsonb, '["CẢNH BÁO Y KHOA QUAN TRỌNG: Quả khế (Averrhoa carambola) chứa độc tố thần kinh caramboxin và axit oxalic — TUYỆT ĐỐI CẤM dùng cho người mắc bệnh thận mạn hoặc suy giảm chức năng thận.","Tránh nhầm quả me với các loài họ Đậu quả độc (Senna spp.) và tránh nhầm bụp giấm với hoa cảnh có nhựa trắng độc (trúc đào).","Không tự thêm nấm hoang dã (Rule 3). Nếu bị nôn mửa, nấc cụt kéo dài, lú lẫn, tê rát miệng hoặc co giật, ngưng ngay và gọi 112. Tài liệu học thuật mang tính tham khảo cho đồ án môn học, không thay thế kiểm định chuyên gia thực vật hay y tế."]'::jsonb, 'approved', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-19T14:40:00Z', '[{"title":"Me (Tamarindus indica) – Wikipedia tiếng Việt","author":"Cộng đồng Wikipedia","url":"https://vi.wikipedia.org/wiki/Me","licenseTag":"CC-BY-SA","accessedAt":"2026-12-19"},{"title":"Mùi tàu (Eryngium foetidum) – Wikipedia tiếng Việt","author":"Cộng đồng Wikipedia","url":"https://vi.wikipedia.org/wiki/M%C3%B9i_t%C3%A0u","licenseTag":"CC-BY-SA","accessedAt":"2026-12-19"},{"title":"Mechanisms of star fruit (Averrhoa carambola) toxicity: A mini-review","author":"PubMed / NCBI","url":"https://pubmed.ncbi.nlm.nih.gov/32966829/","licenseTag":"academic-only","accessedAt":"2026-12-19"},{"title":"Bụp giấm (Hibiscus sabdariffa) – Wikipedia tiếng Việt","author":"Cộng đồng Wikipedia","url":"https://vi.wikipedia.org/wiki/B%E1%BB%A5p_gi%E1%BA%A5m","licenseTag":"CC-BY-SA","accessedAt":"2026-12-19"}]'::jsonb, 'self-authored', false, '2026-12-19T14:40:00Z', '2026-12-19T14:40:00Z')
ON CONFLICT (id) DO UPDATE SET
  title_vi = EXCLUDED.title_vi,
  category = EXCLUDED.category,
  risk_level = EXCLUDED.risk_level,
  difficulty = EXCLUDED.difficulty,
  estimated_minutes = EXCLUDED.estimated_minutes,
  summary_vi = EXCLUDED.summary_vi,
  steps_vi = EXCLUDED.steps_vi,
  safety_checklist_vi = EXCLUDED.safety_checklist_vi,
  safety_warnings_vi = EXCLUDED.safety_warnings_vi,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;
INSERT INTO recipes (id, title_vi, category, risk_level, difficulty, estimated_minutes, summary_vi, steps_vi, safety_checklist_vi, safety_warnings_vi, status, review_level, reviewed_by, reviewed_at, sources, license_tag, is_quarantined, created_at, updated_at)
VALUES ('tra_sa_gung_que_am_nguoi_mua_rung', 'Trà nóng sả - gừng - vỏ quế/lá chanh làm ấm cơ thể sau mưa lạnh', 'food_spice', 'medium', 1, 20, 'Thức uống ấm áp chống hạ thân nhiệt nhẹ sau mưa rừng: phối hợp gốc sả tươi (mùi chanh citral), gừng tươi (cay ấm gingerol), mảnh nhỏ vỏ quế (Cinnamomum cassia, mùi ngọt ấm cinnamaldehyde từ lá 3 gân rõ) và tuỳ chọn 1 lá chanh chúc (eo lá số 8) hãm trong nước đã đun sôi kỹ bằng ca inox.', '[{"stepNumber":1,"titleVi":"Kiểm tra và sơ chế thảo mộc","instructionVi":"Rửa sạch 1 củ sả đập dập cắt khúc, 4–5 lát gừng tươi cạo vỏ, 1 mảnh nhỏ vỏ quế sạch (~2–3 cm, thu từ cành rụng/nguồn chuẩn — không bóc khoanh vỏ cây sống) và tuỳ chọn 1 lá chanh chúc xé bỏ gân giữa.","timerSeconds":240,"safetyNoteVi":"Chỉ dùng lượng nhỏ vỏ quế và không tự chưng cất tinh dầu sả/quế để uống trực tiếp."},{"stepNumber":2,"titleVi":"Đun sôi nước tiệt trùng >= 3 phút","instructionVi":"Đổ ~400–500 ml nước đã lọc thô vào ca inox, đun sôi sùng sục ít nhất 3 phút (180 giây) trên củi khô sạch để loại bỏ mầm bệnh trong nước mưa/nước suối.","timerSeconds":180,"safetyNoteVi":"Luôn kê vững ca inox trên mặt phẳng ổn định để tránh đổ nước sôi gây bỏng giữa trời lạnh."},{"stepNumber":3,"titleVi":"Sắc nhẹ sả – gừng – vỏ quế","instructionVi":"Thả sả, gừng và mảnh quế vào ca nước sôi, hạ lửa nhỏ âm ỉ 5–7 phút đến khi nước chuyển màu vàng nhạt óng thơm mùi chanh–cay–ngọt ấm.","timerSeconds":420,"safetyNoteVi":"Dùng cành gỗ khô sạch không nhựa độc (tuyệt đối không khuấy bằng que trúc đào, lá ngón, mướp xác)."},{"stepNumber":4,"titleVi":"Hãm lá chanh chúc và uống ấm từ từ","instructionVi":"Nhấc ca khỏi lửa bằng vải/găng cách nhiệt, thả 1 lá chanh chúc (nếu có) đậy kín hãm thêm 3 phút rồi để nguội xuống nhiệt độ ấm dễ uống. Nhấp từng ngụm nhỏ kết hợp thay đồ khô.","timerSeconds":180,"safetyNoteVi":"Uống nóng quá có thể gây bỏng miệng. Trà ấm chỉ hỗ trợ làm ấm — không thay thế xử trí cấp cứu khi hạ thân nhiệt nặng."}]'::jsonb, '["Xác nhận hình thái: gốc sả có bẹ trắng ngà phình củ (khác cỏ tranh), củ gừng ruột vàng nhạt xơ thơm, vỏ quế lấy từ cây lá 3 gân rõ (KHÔNG bóc phá thân cây sống), lá chanh chúc hình số 8.","Kiểm tra mùi tinh dầu bằng tay: sả mùi chanh ấm, gừng cay thơm quen thuộc, quế ngọt ấm đặc trưng (KHÔNG có mùi hăng đắng lạ hay nhựa trắng).","An toàn nhiệt & vệ sinh: đun sôi nước tự nhiên >= 3 phút trong ca inox, que khuấy sạch không nhựa độc, ZERO nấm hoang dã."]'::jsonb, '["Không bóc khoanh vỏ thân cây quế sống (nguyên tắc bảo tồn); không dùng vỏ cây rừng họ Long não không rõ mùi ngọt ấm cinnamaldehyde.","Không nhầm củ gừng với củ rễ họ Ráy/Thiên nam tinh gây bỏng ngứa dữ dội. Người đau dạ dày cấp hoặc phụ nữ mang thai chỉ dùng lượng rất loãng.","Nếu có biểu hiện hạ thân nhiệt nặng (lú lẫn, ngừng run, nói lắp) hoặc phản ứng ngộ độc, gọi ngay 112. Tài liệu học thuật mang tính tham khảo cho đồ án môn học, không thay thế kiểm định chuyên gia thực vật hay y tế."]'::jsonb, 'approved', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-19T14:40:00Z', '[{"title":"Quế – Cinnamomum cassia, Lauraceae","author":"Khoa Dược, Đại học Y Dược TP.HCM (mplant)","url":"https://mplant.ump.edu.vn/index.php/que-cinnamomum-cassia-lauraceae/","licenseTag":"academic-only","accessedAt":"2026-12-19"},{"title":"Zingiber officinale – Plants For A Future (PFAF)","author":"PFAF","url":"https://pfaf.org/user/Plant.aspx?LatinName=Zingiber%20officinale","licenseTag":"CC-BY-NC","accessedAt":"2026-12-19"},{"title":"Cinnamomum cassia – Wikipedia","author":"Cộng đồng Wikipedia","url":"https://en.wikipedia.org/wiki/Cinnamomum_cassia","licenseTag":"CC-BY-SA","accessedAt":"2026-12-19"}]'::jsonb, 'self-authored', false, '2026-12-19T14:40:00Z', '2026-12-19T14:40:00Z')
ON CONFLICT (id) DO UPDATE SET
  title_vi = EXCLUDED.title_vi,
  category = EXCLUDED.category,
  risk_level = EXCLUDED.risk_level,
  difficulty = EXCLUDED.difficulty,
  estimated_minutes = EXCLUDED.estimated_minutes,
  summary_vi = EXCLUDED.summary_vi,
  steps_vi = EXCLUDED.steps_vi,
  safety_checklist_vi = EXCLUDED.safety_checklist_vi,
  safety_warnings_vi = EXCLUDED.safety_warnings_vi,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;
INSERT INTO recipes (id, title_vi, category, risk_level, difficulty, estimated_minutes, summary_vi, steps_vi, safety_checklist_vi, safety_warnings_vi, status, review_level, reviewed_by, reviewed_at, sources, license_tag, is_quarantined, created_at, updated_at)
VALUES ('nuoc_ham_tia_to_gung_he_am_bung', 'Nước hãm tía tô - gừng - hẹ làm ấm bụng tại trại đêm', 'food_spice', 'medium', 1, 15, 'Thức uống thảo mộc dịu bụng ban đêm sử dụng lá tía tô (Perilla frutescens: thân vuông lông mịn, mặt dưới lá tím đỏ, thơm ấm dịu), lát gừng tươi cay nóng và vài nhánh hẹ lá (Allium odorum / A. tuberosum: lá dẹt hẹp gốc tam giác, BẮT BUỘC có mùi hẹ/tỏi rõ) hãm trong nước đã đun sôi kỹ.', '[{"stepNumber":1,"titleVi":"Xác minh kỹ 3 nguyên liệu dưới ánh sáng rõ","instructionVi":"Dùng đèn pin/ánh sáng trại kiểm tra: lá tía tô thân vuông mặt dưới tím đỏ, gừng ruột vàng nhạt cay thơm, và lá hẹ dạng dải dẹt mỏng (1,5–8 mm) có mùi hành–tỏi nhẹ rõ khi bóp dập. Rửa sạch toàn bộ bằng nước an toàn.","timerSeconds":180,"safetyNoteVi":"Ban đêm ánh sáng yếu dễ nhìn nhầm! KHÔNG hái lá hẹ dại nếu không thấy rõ mùi hành–tỏi đặc trưng."},{"stepNumber":2,"titleVi":"Đun sôi tiệt trùng nước suối với gừng","instructionVi":"Cho ~350–450 ml nước lọc thô và 3–4 lát gừng đập dập vào ca inox. Đun sôi sùng sục tối thiểu 3 phút (180 giây) để khử khuẩn hoàn toàn và chiết vị ấm của gừng.","timerSeconds":180,"safetyNoteVi":"Gừng cần được nấu sôi cùng nước để giảm nguy cơ nhiễm khuẩn bề mặt củ."},{"stepNumber":3,"titleVi":"Hãm lá tía tô và hẹ khi vừa nhấc bếp","instructionVi":"Nhấc ca inox khỏi lửa, thả 5–6 lá tía tô vò nhẹ và 3–4 nhánh hẹ cắt khúc ngắn vào nước đang nóng già (~90–95 °C), đậy nắp/lá sạch hãm 4–5 phút để giữ trọn tinh dầu thơm ấm mà không làm đắng nát lá.","timerSeconds":300,"safetyNoteVi":"Không thả lá chưa rõ định danh hoặc thêm bất kỳ loại nấm/bột lá nào khác."},{"stepNumber":4,"titleVi":"Uống ấm và giữ vệ sinh trại đêm","instructionVi":"Chờ nước nguội xuống khoảng 50–60 °C rồi uống chậm từng ngụm để làm ấm bụng; thu gom bã lá mang đi hoặc xử lý xa nguồn nước theo nguyên tắc Leave No Trace.","timerSeconds":240,"safetyNoteVi":"Không tự ý dùng để thay thế thuốc điều trị khi đau bụng dữ dội, tiêu chảy cấp hay sốt cao."}]'::jsonb, '["Kiểm tra hình thái dưới ánh sáng rõ: tía tô thân vuông lá đối răng cưa mặt dưới TÍM ĐỎ; gừng ruột vàng nhạt xơ thơm; hẹ lá dẹt mỏng gốc tam giác (KHÔNG rỗng tròn hay củ lớn kiểu hoa huệ/thủy tiên).","Kiểm tra mùi tinh dầu: vò hẹ BẮT BUỘC có mùi hành–tỏi nhẹ rõ rệt, tía tô thơm dịu đặc trưng, gừng cay ấm (loại bỏ ngay mẫu không mùi hoặc mùi hắc lạ).","An toàn nhiệt & vệ sinh: đun sôi nước tự nhiên >= 3 phút với gừng trong ca inox, rửa sạch lá tía tô/hẹ, ZERO nấm hoang dã."]'::jsonb, '["CẢNH BÁO TỬ VONG DỄ NHẦM: Nhiều loài cây lá dải mọc thành bụi (huệ mưa Zephyranthes, thuỷ tiên, loa kèn dại) rất giống hẹ nhưng chứa alkaloid cực độc — quy tắc sắt: KHÔNG CÓ MÙI HÀNH/TỎI -> KHÔNG DÙNG.","Không thu hái lá tía tô/hẹ trong bóng tối không có đèn đủ sáng. Nếu đau bụng dữ dội hoặc có dấu hiệu ngộ độc, ngừng ngay và gọi số khẩn cấp 112.","Tài liệu học thuật mang tính tham khảo cho đồ án môn học, không thay thế kiểm định chuyên gia thực vật hay y tế."]'::jsonb, 'approved', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-19T14:40:00Z', '[{"title":"Tía tô – Wikipedia tiếng Việt","author":"Cộng đồng Wikipedia","url":"https://vi.wikipedia.org/wiki/T%C3%ADa_t%C3%B4","licenseTag":"CC-BY-SA","accessedAt":"2026-12-19"},{"title":"Allium tuberosum (Allium odorum) – Plants For A Future (PFAF)","author":"PFAF","url":"https://pfaf.org/user/plant.aspx?latinname=Allium+tuberosum","licenseTag":"CC-BY-NC","accessedAt":"2026-12-19"},{"title":"Gừng – Wikipedia tiếng Việt","author":"Cộng đồng Wikipedia","url":"https://vi.wikipedia.org/wiki/G%E1%BB%ABng","licenseTag":"CC-BY-SA","accessedAt":"2026-12-19"}]'::jsonb, 'self-authored', false, '2026-12-19T14:40:00Z', '2026-12-19T14:40:00Z')
ON CONFLICT (id) DO UPDATE SET
  title_vi = EXCLUDED.title_vi,
  category = EXCLUDED.category,
  risk_level = EXCLUDED.risk_level,
  difficulty = EXCLUDED.difficulty,
  estimated_minutes = EXCLUDED.estimated_minutes,
  summary_vi = EXCLUDED.summary_vi,
  steps_vi = EXCLUDED.steps_vi,
  safety_checklist_vi = EXCLUDED.safety_checklist_vi,
  safety_warnings_vi = EXCLUDED.safety_warnings_vi,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;
INSERT INTO recipes (id, title_vi, category, risk_level, difficulty, estimated_minutes, summary_vi, steps_vi, safety_checklist_vi, safety_warnings_vi, status, review_level, reviewed_by, reviewed_at, sources, license_tag, is_quarantined, created_at, updated_at)
VALUES ('thit_xien_sa_uop_rieng_nghe_nuong', 'Thịt/cá xiên thân sả ướp riềng - nghệ giã dập nướng than', 'food_spice', 'medium', 2, 35, 'Giải pháp xiên nướng thực địa an toàn tuyệt đối bằng thân sả tươi cứng thay vì cành cây lạ: thịt/cá ướp giã dập từ riềng (Alpinia galanga: thân rễ chắc trắng ngà khoanh tròn, mùi cay nồng pha hương thông–cam–tiêu) và nghệ vàng (Curcuma longa: ruột vàng cam đậm nhuộm màu), nướng trên than củi gỗ cứng khô.', '[{"stepNumber":1,"titleVi":"Xác minh riềng, nghệ và chọn thân sả làm xiên","instructionVi":"Rửa sạch, cạo vỏ riềng (lõi chắc có khoanh đốt trắng ngà/hồng nhạt, thơm cay mùi thông–cam) và nghệ (ruột vàng cam đậm dính màu lên dao). Chọn 4–6 thân sả tươi già chắc, bóc lớp bẹ già bẩn ngoài cùng, cắt vát nhọn đầu ngọn cứng làm que xiên.","timerSeconds":300,"safetyNoteVi":"Dùng thân sả làm xiên loại bỏ 100% rủi ro nhiễm độc từ que gỗ nhựa trắng (trúc đào, lá ngón, mướp xác)."},{"stepNumber":2,"titleVi":"Giã dập hỗn hợp gia vị và ướp thịt/cá","instructionVi":"Giã dập riềng, nghệ cùng phần gốc sả cắt lẻ và ít muối sạch; cắt thịt/cá thành miếng vuông mỏng đều (dày ~1,5–2 cm) để dễ chín tâm. Trộn đều hỗn hợp gia vị vàng cam thơm nồng, ướp 10 phút.","timerSeconds":600,"safetyNoteVi":"Miếng thịt quá dày dễ cháy bên ngoài nhưng còn tái sống bên trong khi nướng trên than trại."},{"stepNumber":3,"titleVi":"Xiên thịt/cá vào thân sả tươi","instructionVi":"Xiên xen kẽ miếng thịt/cá lên phần giữa thân sả đã vát nhọn (tránh dồn quá khít để nhiệt than luồn qua mọi mặt). Ngâm nhẹ đầu tay cầm thân sả bằng ít nước sạch nếu cần chống cháy.","timerSeconds":240,"safetyNoteVi":"Cẩn thận lưỡi dao khi vát nhọn thân sả; không thay thân sả bằng nhánh cây rừng có mủ trắng."},{"stepNumber":4,"titleVi":"Nướng than hồng và kiểm tra chín đều","instructionVi":"Nướng xiên cách lớp than củi gỗ cứng hồng đều khoảng 10–12 cm, trở mặt liên tục mỗi 60 giây trong 12–15 phút đến khi lớp riềng nghệ xém vàng óng thơm lừng và cắt thử miếng dày nhất không còn hồng/đỏ. Để nguội ấm rồi dùng.","timerSeconds":900,"safetyNoteVi":"Dập tắt than hoàn toàn sau bữa ăn; không để rơi mẩu thức ăn thừa quanh khu ngủ."}]'::jsonb, '["Xác nhận hình thái củ: riềng chắc nhiều xơ có khoanh đốt trắng ngà/hồng nhạt; nghệ ruột VÀNG CAM ĐẬM bám màu rõ; thân sả bẹ xếp chặt không nhựa trắng (KHÔNG nhầm rễ củ họ Ráy/Thiên nam tinh).","Kiểm tra mùi tinh dầu: riềng có mùi cay pha hương thông–cam–tiêu đặc trưng, nghệ mùi ấm đất dịu, sả mùi chanh rõ (KHÔNG nếm củ sống trước khi xác nhận).","An toàn nhiệt & xiên nướng: CHỈ dùng thân sả tươi làm xiên (cấm trúc đào, lá ngón, mướp xác), củi khô không nhựa độc, ZERO nấm hoang dã và nướng chín hoàn toàn tới tâm."]'::jsonb, '["Cảnh báo nhầm lẫn: KHÔNG nhầm củ nghệ vàng với nghệ đen ruột xanh tím hoặc các rễ củ độc họ Ráy/Thiên nam tinh; tránh riềng dại không mùi riềng ăn.","Tuyệt đối cấm thay thân sả bằng que xiên cắt từ trúc đào (Nerium oleander), lá ngón (Gelsemium elegans), mướp xác (Cerbera odollam) hay thầu dầu.","Nếu có biểu hiện ngứa rát cổ họng, tê miệng, nôn mửa hoặc đau bụng dữ dội, ngưng ngay và gọi 112. Tài liệu học thuật mang tính tham khảo cho đồ án môn học, không thay thế kiểm định chuyên gia thực vật hay y tế."]'::jsonb, 'approved', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-19T14:40:00Z', '[{"title":"Alpinia galanga (greater galangal) – Wikipedia","author":"Cộng đồng Wikipedia","url":"https://en.wikipedia.org/wiki/Alpinia_galanga","licenseTag":"CC-BY-SA","accessedAt":"2026-12-19"},{"title":"Cây cỏ Việt Nam (3 tập, NXB Trẻ, 2003)","author":"GS. Phạm Hoàng Hộ","licenseTag":"academic-only","accessedAt":"2026-12-19"},{"title":"Những cây thuốc và vị thuốc Việt Nam (NXB Y học, 2004)","author":"GS.TS. Đỗ Tất Lợi","url":"https://vi.wikipedia.org/wiki/Nh%E1%BB%AFng_c%C3%A2y_thu%E1%BB%91c_v%C3%A0_v%E1%BB%8B_thu%E1%BB%91c_Vi%E1%BB%87t_Nam","licenseTag":"academic-only","accessedAt":"2026-12-19"}]'::jsonb, 'self-authored', false, '2026-12-19T14:40:00Z', '2026-12-19T14:40:00Z')
ON CONFLICT (id) DO UPDATE SET
  title_vi = EXCLUDED.title_vi,
  category = EXCLUDED.category,
  risk_level = EXCLUDED.risk_level,
  difficulty = EXCLUDED.difficulty,
  estimated_minutes = EXCLUDED.estimated_minutes,
  summary_vi = EXCLUDED.summary_vi,
  steps_vi = EXCLUDED.steps_vi,
  safety_checklist_vi = EXCLUDED.safety_checklist_vi,
  safety_warnings_vi = EXCLUDED.safety_warnings_vi,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;
INSERT INTO recipes (id, title_vi, category, risk_level, difficulty, estimated_minutes, summary_vi, steps_vi, safety_checklist_vi, safety_warnings_vi, status, review_level, reviewed_by, reviewed_at, sources, license_tag, is_quarantined, created_at, updated_at)
VALUES ('ga_ca_hap_la_chanh_hung_que_ca_inox', 'Thức ăn hấp hơi sả - lá chanh chúc - húng quế trong ca inox đậy kín', 'food_spice', 'medium', 2, 30, 'Kỹ thuật hấp hơi kín trong ca inox giúp thịt gà/cá giữ ngọt mọng và chín đều an toàn mà không cháy khét: lót đáy bằng sả đập dập tạo lớp đệm cách đáy, ướp hương tinh dầu chanh sần mạnh từ lá chanh chúc (Citrus hystrix: cuống cánh rộng hình số 8) và hoàn thiện hương ngọt ấm bằng húng quế (Ocimum basilicum — hoặc hương nhu trắng lượng rất nhỏ).', '[{"stepNumber":1,"titleVi":"Xác minh sả, lá chanh chúc và húng quế","instructionVi":"Rửa sạch 2 củ sả đập dập cắt khúc lót đáy, 2 lá chanh chúc dày bóng hình số 8 (tước bỏ gân giữa) và 4–5 lá húng quế (thân vuông nhẵn hơn hương nhu, thơm ngọt hồi–đinh hương). Cắt thịt/cá thành miếng nhỏ đều dày <= 2 cm.","timerSeconds":300,"safetyNoteVi":"Chỉ dùng lượng ẩm thực thông thường với húng quế (tránh dùng tinh dầu cô đặc đặc biệt cho phụ nữ mang thai/trẻ nhỏ)."},{"stepNumber":2,"titleVi":"Xếp lớp lót đáy và châm nước sạch trong ca inox","instructionVi":"Xếp gốc sả đập dập kín đáy ca inox (cao ~1,5–2 cm) để thịt/cá không dính cháy đáy, châm ~80–120 ml nước sạch (chỉ ngập lớp sả). Đặt miếng thịt/cá ướp ít muối xen kẽ 1–2 lá chanh chúc lên trên lớp sả.","timerSeconds":180,"safetyNoteVi":"Kiểm tra lượng nước đủ hấp 15–18 phút không cạn cháy khét đáy ca inox."},{"stepNumber":3,"titleVi":"Đậy kín miệng ca và hấp hơi ổn định","instructionVi":"Đậy nắp ca inox (hoặc phủ kín miệng bằng lá sen/lá chuối sạch ép nhẹ cạnh) rồi đặt trên lửa nhỏ–vừa 15–18 phút để hơi nước sả–lá chanh tuần hoàn làm chín hoàn toàn tới tâm thịt/cá.","timerSeconds":1080,"safetyNoteVi":"Luôn mở nắp hướng ra xa mặt khi kiểm tra để tránh hơi nước sôi phả vào mặt/tay gây bỏng."},{"stepNumber":4,"titleVi":"Thả húng quế sau cùng và kiểm tra độ chín","instructionVi":"Cắt thử miếng thịt/cá dày nhất: phải hết hoàn toàn màu hồng đỏ, nước tiết ra trong. Nhấc ca khỏi lửa, thả lá húng quế (hoặc 2 lá hương nhu nhỏ nếu thay thế) đậy nắp ủ thêm 2 phút cho dậy hương rồi dùng nóng.","timerSeconds":180,"safetyNoteVi":"ZERO nấm hoang dã. Không ăn thịt/cá còn sống hoặc tái hồng giữa lòng."}]'::jsonb, '["Xác nhận hình thái: lá chanh chúc có eo kép hình số 8 dày bóng, sả bẹ trắng ngà không nhựa trắng, húng quế thân vuông lá xanh bóng thơm ngọt (khác cỏ dại họ Hoa môi không mùi).","Kiểm tra cảm quan mùi tinh dầu: sả thơm chanh ấm, lá chanh chúc thơm chanh sần rất rõ, húng quế thơm ngọt pha hồi dịu (KHÔNG nếm sống trước khi kiểm tra).","An toàn nhiệt & vệ sinh: hấp hơi nước sôi kín trong ca inox đến chín hoàn toàn tới tâm, tránh bỏng hơi, ZERO nấm hoang dã và dùng lượng lá thơm vừa phải."]'::jsonb, '["Cảnh báo an toàn thành phần: Húng quế (Ocimum basilicum) chứa lượng nhỏ estragole tự nhiên — chỉ dùng vài lá tươi nấu chín trong món ăn, tránh chiết tinh dầu hoặc dùng quá nhiều cho phụ nữ mang thai/trẻ nhỏ.","Tránh nhầm lá chanh chúc với cành cây gai lạ không có tuyến tinh dầu thơm chanh khi soi nắng, hoặc các cây họ Hoa môi dại không mùi húng.","Nếu có dấu hiệu dị ứng, tê rát miệng, nôn ói hoặc khó thở, ngưng ngay và gọi 112. Tài liệu học thuật mang tính tham khảo cho đồ án môn học, không thay thế kiểm định chuyên gia thực vật hay y tế."]'::jsonb, 'approved', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-19T14:40:00Z', '[{"title":"Kaffir lime (Citrus hystrix) – Wikipedia","author":"Cộng đồng Wikipedia","url":"https://en.wikipedia.org/wiki/Kaffir_lime","licenseTag":"CC-BY-SA","accessedAt":"2026-12-19"},{"title":"Ocimum basilicum – Plants For A Future (PFAF)","author":"PFAF","url":"https://pfaf.org/user/Plant.aspx?LatinName=Ocimum+basilicum","licenseTag":"CC-BY-NC","accessedAt":"2026-12-19"},{"title":"Tìm hiểu khả năng kháng khuẩn và kháng oxy hóa trái Trúc (Citrus hystrix DC.)","author":"Khoa Dược, ĐH Quốc tế Hồng Bàng (HIU)","url":"https://hiu.vn/khoa-duoc-vi/tim-hieu-kha-nang-khang-khuan-va-khang-oxy-hoa-trai-truc-citrus-hystrix-dc/","licenseTag":"academic-only","accessedAt":"2026-12-19"}]'::jsonb, 'self-authored', false, '2026-12-19T14:40:00Z', '2026-12-19T14:40:00Z')
ON CONFLICT (id) DO UPDATE SET
  title_vi = EXCLUDED.title_vi,
  category = EXCLUDED.category,
  risk_level = EXCLUDED.risk_level,
  difficulty = EXCLUDED.difficulty,
  estimated_minutes = EXCLUDED.estimated_minutes,
  summary_vi = EXCLUDED.summary_vi,
  steps_vi = EXCLUDED.steps_vi,
  safety_checklist_vi = EXCLUDED.safety_checklist_vi,
  safety_warnings_vi = EXCLUDED.safety_warnings_vi,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;
INSERT INTO recipes (id, title_vi, category, risk_level, difficulty, estimated_minutes, summary_vi, steps_vi, safety_checklist_vi, safety_warnings_vi, status, review_level, reviewed_by, reviewed_at, sources, license_tag, is_quarantined, created_at, updated_at)
VALUES ('nuoc_thao_moc_chua_thanh_bu_nuoc', 'Nước thảo mộc đun sôi để ấm từ đài bụp giấm / khế / lá dứa & bạc hà', 'food_spice', 'high', 1, 20, 'Nước uống bù nước dịu nhẹ sau vận động đường rừng: vị chua thanh đỏ ruby giàu axit citric từ đài hoa bụp giấm (Hibiscus sabdariffa — ưu tiên) hoặc lát khế chín (Averrhoa carambola — CẤM người bệnh thận), làm dịu bằng hương nếp ngọt của lá dứa mép trơn (Pandanus amaryllifolius) và vài lá bạc hà nam thơm mát menthol (Mentha arvensis).', '[{"stepNumber":1,"titleVi":"Sơ chế đài bụp giấm/khế, lá dứa và bạc hà","instructionVi":"Rửa sạch 3–4 đài hoa bụp giấm đỏ mọng (đã tách bỏ quả nang lông/hạt bên trong) hoặc 2 lát khế mỏng, 1–2 lá dứa mép trơn không gai cắt khúc và 3–4 lá bạc hà nam thân vuông có lông ngắn.","timerSeconds":240,"safetyNoteVi":"KIỂM TRA TIỀN SỬ BỆNH THẬN của mọi người trước khi dùng khế. Loại bỏ ngay mọi hoa đỏ có nhựa trắng (như trúc đào)."},{"stepNumber":2,"titleVi":"Đun sôi tiệt trùng nước tự nhiên >= 3 phút","instructionVi":"Đổ ~500 ml nước đã lọc cặn thô vào ca inox, đun sôi sùng sục tối thiểu 3 phút (180 giây) để khử khuẩn hoàn toàn nguồn nước suối/nước mưa trước khi hãm thảo mộc.","timerSeconds":180,"safetyNoteVi":"Không bao giờ hãm nước thảo mộc trực tiếp bằng nước suối lạnh hoặc chỉ mới ấm tay."},{"stepNumber":3,"titleVi":"Đun nhẹ đài bụp giấm/khế và lá dứa","instructionVi":"Thả đài bụp giấm (hoặc lát khế/cơm me nhỏ) cùng lá dứa vào ca nước sôi, hạ lửa nhỏ đun 4–5 phút đến khi nước tiết màu hồng đỏ chua thanh (nếu dùng bụp giấm) và thơm dịu mùi nếp.","timerSeconds":300,"safetyNoteVi":"Vớt bỏ cặn đài hoa/lá bằng thìa hoặc que sạch không nhựa độc (cấm trúc đào, lá ngón, mướp xác)."},{"stepNumber":4,"titleVi":"Hãm lá bạc hà nam khi nguội bớt và chiết sang bình","instructionVi":"Nhấc ca khỏi lửa chờ nước hạ xuống khoảng 70–80 °C rồi mới thả vài lá bạc hà nam, đậy nắp hãm 3 phút giữ tinh dầu menthol mát dịu. Để nguội ấm rồi uống hoặc rót vào bình nước cá nhân sạch dùng trong ngày.","timerSeconds":360,"safetyNoteVi":"Không giữ nước thảo mộc qua đêm ở nhiệt độ rừng nóng ẩm dễ lên men chua hỏng. Tránh bạc hà đậm đặc cho trẻ sơ sinh."}]'::jsonb, '["Xác nhận hình thái từng loài: đài hoa bụp giấm đỏ mọng dày (KHÔNG nhựa trắng kiểu trúc đào), lá dứa mép trơn 100% không gai, lá bạc hà nam thân vuông mép răng cưa thô có lông mịn (nếu dùng khế phải là quả 5 múi sao và KHÔNG ai bị bệnh thận).","Kiểm tra cảm quan mùi: bạc hà nam BẮT BUỘC có mùi mát lạnh menthol đặc trưng khi vò nhẹ, lá dứa mùi nếp dịu (loại bỏ ngay cỏ thân vuông không mùi menthol hoặc mùi hắc lạ).","An toàn nhiệt & vệ sinh: đun sôi tiệt trùng nước suối >= 3 phút trong ca inox, ZERO nấm hoang dã, không lưu trữ nước thảo mộc qua đêm."]'::jsonb, '["CẢNH BÁO RỦI RO CAO & Y KHOA: Tuyệt đối KHÔNG dùng khế (Averrhoa carambola) cho người mắc bệnh thận mạn hoặc suy giảm chức năng thận (nguy cơ ngộ độc caramboxin/oxalat).","Cấm tuyệt đối nhầm hoa bụp giấm đỏ với hoa trúc đào (Nerium oleander) hoặc hoa cảnh có nhựa trắng sữa. Bạc hà nam dùng lượng vừa phải, tránh dùng đặc cho trẻ sơ sinh/nhỏ.","Nếu có dấu hiệu tê miệng, buồn nôn, nấc cụt kéo dài, lú lẫn hoặc khó thở, ngưng ngay và gọi 112. Tài liệu học thuật mang tính tham khảo cho đồ án môn học, không thay thế kiểm định chuyên gia thực vật hay y tế."]'::jsonb, 'approved', 'peer_reviewed', 'app-sinhton-curation-team', '2026-12-19T14:40:00Z', '[{"title":"Hibiscus sabdariffa (Roselle) – Plants For A Future (PFAF)","author":"PFAF","url":"https://pfaf.org/user/Plant.aspx?LatinName=Hibiscus+sabdariffa","licenseTag":"CC-BY-NC","accessedAt":"2026-12-19"},{"title":"Bạc hà Á (Mentha arvensis) – Wikipedia tiếng Việt","author":"Cộng đồng Wikipedia","url":"https://vi.wikipedia.org/wiki/B%E1%BA%A1c_h%C3%A0_%C3%81","licenseTag":"CC-BY-SA","accessedAt":"2026-12-19"},{"title":"Mechanisms of star fruit (Averrhoa carambola) toxicity: A mini-review","author":"PubMed / NCBI","url":"https://pubmed.ncbi.nlm.nih.gov/32966829/","licenseTag":"academic-only","accessedAt":"2026-12-19"}]'::jsonb, 'self-authored', false, '2026-12-19T14:40:00Z', '2026-12-19T14:40:00Z')
ON CONFLICT (id) DO UPDATE SET
  title_vi = EXCLUDED.title_vi,
  category = EXCLUDED.category,
  risk_level = EXCLUDED.risk_level,
  difficulty = EXCLUDED.difficulty,
  estimated_minutes = EXCLUDED.estimated_minutes,
  summary_vi = EXCLUDED.summary_vi,
  steps_vi = EXCLUDED.steps_vi,
  safety_checklist_vi = EXCLUDED.safety_checklist_vi,
  safety_warnings_vi = EXCLUDED.safety_warnings_vi,
  status = EXCLUDED.status,
  review_level = EXCLUDED.review_level,
  reviewed_by = EXCLUDED.reviewed_by,
  reviewed_at = EXCLUDED.reviewed_at,
  sources = EXCLUDED.sources,
  license_tag = EXCLUDED.license_tag,
  is_quarantined = EXCLUDED.is_quarantined,
  updated_at = EXCLUDED.updated_at;

-- 2. recipe_required_gear
INSERT INTO recipe_required_gear (recipe_id, gear_id, is_safety_critical, note_vi)
VALUES ('bui_nhui_to_chim_chong_am', 'da_lua', false, 'Có thể thay bằng bật lửa gas khi thời tiết khô ráo.')
ON CONFLICT (recipe_id, gear_id) DO UPDATE SET
  is_safety_critical = EXCLUDED.is_safety_critical,
  note_vi = EXCLUDED.note_vi;
INSERT INTO recipe_required_gear (recipe_id, gear_id, is_safety_critical, note_vi)
VALUES ('que_cui_tuoc_long_vu', 'dao_gam', false, 'Ưu tiên dao lưỡi cố định hoặc dao gấp có chốt khoá chắc.')
ON CONFLICT (recipe_id, gear_id) DO UPDATE SET
  is_safety_critical = EXCLUDED.is_safety_critical,
  note_vi = EXCLUDED.note_vi;
INSERT INTO recipe_required_gear (recipe_id, gear_id, is_safety_critical, note_vi)
VALUES ('que_cui_tuoc_long_vu', 'bat_lua', false, 'Có thể dùng đá lửa (ferro rod) nếu tước dải gỗ thật mỏng.')
ON CONFLICT (recipe_id, gear_id) DO UPDATE SET
  is_safety_critical = EXCLUDED.is_safety_critical,
  note_vi = EXCLUDED.note_vi;
INSERT INTO recipe_required_gear (recipe_id, gear_id, is_safety_critical, note_vi)
VALUES ('danh_lua_da_cung_thach_anh', 'da_lua', false, 'Tận dụng sống thép/gạt ferro đi kèm (không dùng bật lửa chung công thức này).')
ON CONFLICT (recipe_id, gear_id) DO UPDATE SET
  is_safety_critical = EXCLUDED.is_safety_critical,
  note_vi = EXCLUDED.note_vi;
INSERT INTO recipe_required_gear (recipe_id, gear_id, is_safety_critical, note_vi)
VALUES ('bo_duoc_nhua_thong_di_dem', 'bat_lua', true, 'Bắt buộc để châm kiểm soát; có thể thay thế bằng đá lửa nếu đã chuẩn bị bùi nhùi phụ.')
ON CONFLICT (recipe_id, gear_id) DO UPDATE SET
  is_safety_critical = EXCLUDED.is_safety_critical,
  note_vi = EXCLUDED.note_vi;
INSERT INTO recipe_required_gear (recipe_id, gear_id, is_safety_critical, note_vi)
VALUES ('bo_duoc_nhua_thong_di_dem', 'den_pin', true, 'Nguồn sáng chính an toàn dự phòng khi đuốc tắt đột ngột hoặc vào khu vực cấm lửa.')
ON CONFLICT (recipe_id, gear_id) DO UPDATE SET
  is_safety_critical = EXCLUDED.is_safety_critical,
  note_vi = EXCLUDED.note_vi;
INSERT INTO recipe_required_gear (recipe_id, gear_id, is_safety_critical, note_vi)
VALUES ('bo_cui_moi_hinh_chop_teepee', 'bat_lua', false, 'Có thể thay bằng đá lửa (ferro rod) với bùi nhùi xơ mịn.')
ON CONFLICT (recipe_id, gear_id) DO UPDATE SET
  is_safety_critical = EXCLUDED.is_safety_critical,
  note_vi = EXCLUDED.note_vi;
INSERT INTO recipe_required_gear (recipe_id, gear_id, is_safety_critical, note_vi)
VALUES ('bep_ho_dakota_kin_gio', 'dao_gam', false, 'Dùng vót gậy đào đất (digging stick) để không làm hư lưỡi dao.')
ON CONFLICT (recipe_id, gear_id) DO UPDATE SET
  is_safety_critical = EXCLUDED.is_safety_critical,
  note_vi = EXCLUDED.note_vi;
INSERT INTO recipe_required_gear (recipe_id, gear_id, is_safety_critical, note_vi)
VALUES ('bep_ho_dakota_kin_gio', 'bat_lua', true, 'Châm lửa sâu dưới hố an toàn hơn (thay bằng đá lửa + bùi nhùi dài nếu cần).')
ON CONFLICT (recipe_id, gear_id) DO UPDATE SET
  is_safety_critical = EXCLUDED.is_safety_critical,
  note_vi = EXCLUDED.note_vi;
INSERT INTO recipe_required_gear (recipe_id, gear_id, is_safety_critical, note_vi)
VALUES ('u_giu_than_hong_qua_dem', 'bat_lua', false, 'Tạo nền than ban đầu hoặc dự phòng nhóm lại sáng hôm sau.')
ON CONFLICT (recipe_id, gear_id) DO UPDATE SET
  is_safety_critical = EXCLUDED.is_safety_critical,
  note_vi = EXCLUDED.note_vi;
INSERT INTO recipe_required_gear (recipe_id, gear_id, is_safety_critical, note_vi)
VALUES ('bo_loc_nuoc_tho_ba_tang_ong_tre', 'dao_gam', false, 'Tách đốt tre và đục lỗ thoát nước đáy ống.')
ON CONFLICT (recipe_id, gear_id) DO UPDATE SET
  is_safety_critical = EXCLUDED.is_safety_critical,
  note_vi = EXCLUDED.note_vi;
INSERT INTO recipe_required_gear (recipe_id, gear_id, is_safety_critical, note_vi)
VALUES ('bo_loc_nuoc_tho_ba_tang_ong_tre', 'vai_loc_tho', true, 'Ngăn bụi than/cát lẫn vào nước hứng.')
ON CONFLICT (recipe_id, gear_id) DO UPDATE SET
  is_safety_critical = EXCLUDED.is_safety_critical,
  note_vi = EXCLUDED.note_vi;
INSERT INTO recipe_required_gear (recipe_id, gear_id, is_safety_critical, note_vi)
VALUES ('bo_loc_nuoc_tho_ba_tang_ong_tre', 'ca_inox', true, 'Bắt buộc để đun sôi tiệt trùng nước sau khi lọc thô.')
ON CONFLICT (recipe_id, gear_id) DO UPDATE SET
  is_safety_critical = EXCLUDED.is_safety_critical,
  note_vi = EXCLUDED.note_vi;
INSERT INTO recipe_required_gear (recipe_id, gear_id, is_safety_critical, note_vi)
VALUES ('bo_loc_nuoc_tho_ba_tang_ong_tre', 'bat_lua', true, 'Dụng cụ đánh lửa bắt buộc để đun sôi khử khuẩn (có thể dùng đá lửa thay thế).')
ON CONFLICT (recipe_id, gear_id) DO UPDATE SET
  is_safety_critical = EXCLUDED.is_safety_critical,
  note_vi = EXCLUDED.note_vi;
INSERT INTO recipe_required_gear (recipe_id, gear_id, is_safety_critical, note_vi)
VALUES ('dun_soi_tiet_trung_nuoc_ca_inox', 'ca_inox', true, 'Dụng cụ đun trực tiếp trên lửa an toàn.')
ON CONFLICT (recipe_id, gear_id) DO UPDATE SET
  is_safety_critical = EXCLUDED.is_safety_critical,
  note_vi = EXCLUDED.note_vi;
INSERT INTO recipe_required_gear (recipe_id, gear_id, is_safety_critical, note_vi)
VALUES ('dun_soi_tiet_trung_nuoc_ca_inox', 'bat_lua', true, 'Nguồn đánh lửa để tạo nhiệt đun sôi (thay thế được bằng đá lửa).')
ON CONFLICT (recipe_id, gear_id) DO UPDATE SET
  is_safety_critical = EXCLUDED.is_safety_critical,
  note_vi = EXCLUDED.note_vi;
INSERT INTO recipe_required_gear (recipe_id, gear_id, is_safety_critical, note_vi)
VALUES ('dun_nuoc_khan_cap_ong_tre_tuoi', 'dao_gam', false, 'Dùng khoét cửa sổ rót nước và chạc kê.')
ON CONFLICT (recipe_id, gear_id) DO UPDATE SET
  is_safety_critical = EXCLUDED.is_safety_critical,
  note_vi = EXCLUDED.note_vi;
INSERT INTO recipe_required_gear (recipe_id, gear_id, is_safety_critical, note_vi)
VALUES ('dun_nuoc_khan_cap_ong_tre_tuoi', 'bat_lua', true, 'Nguồn đánh lửa để đun sôi khử khuẩn (có thể thay bằng đá lửa).')
ON CONFLICT (recipe_id, gear_id) DO UPDATE SET
  is_safety_critical = EXCLUDED.is_safety_critical,
  note_vi = EXCLUDED.note_vi;
INSERT INTO recipe_required_gear (recipe_id, gear_id, is_safety_critical, note_vi)
VALUES ('binh_coc_tre_co_nap_thuc_dia', 'dao_gam', false, NULL)
ON CONFLICT (recipe_id, gear_id) DO UPDATE SET
  is_safety_critical = EXCLUDED.is_safety_critical,
  note_vi = EXCLUDED.note_vi;
INSERT INTO recipe_required_gear (recipe_id, gear_id, is_safety_critical, note_vi)
VALUES ('binh_coc_tre_co_nap_thuc_dia', 'cua_gap', false, 'Giúp đường cắt phẳng, không nứt dọc gióng tre.')
ON CONFLICT (recipe_id, gear_id) DO UPDATE SET
  is_safety_critical = EXCLUDED.is_safety_critical,
  note_vi = EXCLUDED.note_vi;
INSERT INTO recipe_required_gear (recipe_id, gear_id, is_safety_critical, note_vi)
VALUES ('mang_pheu_hung_nuoc_mua_la_rong', 'binh_nuoc', false, NULL)
ON CONFLICT (recipe_id, gear_id) DO UPDATE SET
  is_safety_critical = EXCLUDED.is_safety_critical,
  note_vi = EXCLUDED.note_vi;
INSERT INTO recipe_required_gear (recipe_id, gear_id, is_safety_critical, note_vi)
VALUES ('mang_pheu_hung_nuoc_mua_la_rong', 'day_du', false, NULL)
ON CONFLICT (recipe_id, gear_id) DO UPDATE SET
  is_safety_critical = EXCLUDED.is_safety_critical,
  note_vi = EXCLUDED.note_vi;
INSERT INTO recipe_required_gear (recipe_id, gear_id, is_safety_critical, note_vi)
VALUES ('lang_loc_so_cap_nuoc_duc_vai_tho', 'vai_loc_tho', true, 'Tấm lọc cặn chính ngăn bùn và sinh vật phù du lớn.')
ON CONFLICT (recipe_id, gear_id) DO UPDATE SET
  is_safety_critical = EXCLUDED.is_safety_critical,
  note_vi = EXCLUDED.note_vi;
INSERT INTO recipe_required_gear (recipe_id, gear_id, is_safety_critical, note_vi)
VALUES ('lang_loc_so_cap_nuoc_duc_vai_tho', 'binh_nuoc', false, NULL)
ON CONFLICT (recipe_id, gear_id) DO UPDATE SET
  is_safety_critical = EXCLUDED.is_safety_critical,
  note_vi = EXCLUDED.note_vi;
INSERT INTO recipe_required_gear (recipe_id, gear_id, is_safety_critical, note_vi)
VALUES ('day_ben_hai_tao_xoan_nguoc', 'dao_gam', false, NULL)
ON CONFLICT (recipe_id, gear_id) DO UPDATE SET
  is_safety_critical = EXCLUDED.is_safety_critical,
  note_vi = EXCLUDED.note_vi;
INSERT INTO recipe_required_gear (recipe_id, gear_id, is_safety_critical, note_vi)
VALUES ('xu_ly_day_leo_may_buoc_khung', 'dao_gam', false, NULL)
ON CONFLICT (recipe_id, gear_id) DO UPDATE SET
  is_safety_critical = EXCLUDED.is_safety_critical,
  note_vi = EXCLUDED.note_vi;
INSERT INTO recipe_required_gear (recipe_id, gear_id, is_safety_critical, note_vi)
VALUES ('bo_coc_leu_vat_nganh_chong_tuot', 'dao_gam', false, NULL)
ON CONFLICT (recipe_id, gear_id) DO UPDATE SET
  is_safety_critical = EXCLUDED.is_safety_critical,
  note_vi = EXCLUDED.note_vi;
INSERT INTO recipe_required_gear (recipe_id, gear_id, is_safety_critical, note_vi)
VALUES ('kieng_ba_chan_tripod_treo_ca_inox', 'dao_gam', false, NULL)
ON CONFLICT (recipe_id, gear_id) DO UPDATE SET
  is_safety_critical = EXCLUDED.is_safety_critical,
  note_vi = EXCLUDED.note_vi;
INSERT INTO recipe_required_gear (recipe_id, gear_id, is_safety_critical, note_vi)
VALUES ('kieng_ba_chan_tripod_treo_ca_inox', 'day_du', false, 'Dùng buộc dây thả móc ca và tăng chỉnh độ cao.')
ON CONFLICT (recipe_id, gear_id) DO UPDATE SET
  is_safety_critical = EXCLUDED.is_safety_critical,
  note_vi = EXCLUDED.note_vi;
INSERT INTO recipe_required_gear (recipe_id, gear_id, is_safety_critical, note_vi)
VALUES ('kieng_ba_chan_tripod_treo_ca_inox', 'ca_inox', false, NULL)
ON CONFLICT (recipe_id, gear_id) DO UPDATE SET
  is_safety_critical = EXCLUDED.is_safety_critical,
  note_vi = EXCLUDED.note_vi;
INSERT INTO recipe_required_gear (recipe_id, gear_id, is_safety_critical, note_vi)
VALUES ('khung_ba_lo_cang_da_chien_tre', 'cua_gap', false, NULL)
ON CONFLICT (recipe_id, gear_id) DO UPDATE SET
  is_safety_critical = EXCLUDED.is_safety_critical,
  note_vi = EXCLUDED.note_vi;
INSERT INTO recipe_required_gear (recipe_id, gear_id, is_safety_critical, note_vi)
VALUES ('khung_ba_lo_cang_da_chien_tre', 'dao_gam', false, NULL)
ON CONFLICT (recipe_id, gear_id) DO UPDATE SET
  is_safety_critical = EXCLUDED.is_safety_critical,
  note_vi = EXCLUDED.note_vi;
INSERT INTO recipe_required_gear (recipe_id, gear_id, is_safety_critical, note_vi)
VALUES ('khung_ba_lo_cang_da_chien_tre', 'day_du', false, NULL)
ON CONFLICT (recipe_id, gear_id) DO UPDATE SET
  is_safety_critical = EXCLUDED.is_safety_critical,
  note_vi = EXCLUDED.note_vi;
INSERT INTO recipe_required_gear (recipe_id, gear_id, is_safety_critical, note_vi)
VALUES ('moi_noi_quan_day_gia_co_nhua', 'bat_lua', false, 'Dùng tạo nguồn nhiệt nhỏ để làm mềm nhựa (hoặc than ấm từ bếp).')
ON CONFLICT (recipe_id, gear_id) DO UPDATE SET
  is_safety_critical = EXCLUDED.is_safety_critical,
  note_vi = EXCLUDED.note_vi;
INSERT INTO recipe_required_gear (recipe_id, gear_id, is_safety_critical, note_vi)
VALUES ('moi_noi_quan_day_gia_co_nhua', 'dao_gam', false, NULL)
ON CONFLICT (recipe_id, gear_id) DO UPDATE SET
  is_safety_critical = EXCLUDED.is_safety_critical,
  note_vi = EXCLUDED.note_vi;
INSERT INTO recipe_required_gear (recipe_id, gear_id, is_safety_critical, note_vi)
VALUES ('mai_che_nghieng_lean_to_lop_la', 'dao_gam', false, NULL)
ON CONFLICT (recipe_id, gear_id) DO UPDATE SET
  is_safety_critical = EXCLUDED.is_safety_critical,
  note_vi = EXCLUDED.note_vi;
INSERT INTO recipe_required_gear (recipe_id, gear_id, is_safety_critical, note_vi)
VALUES ('mai_che_nghieng_lean_to_lop_la', 'day_du', false, NULL)
ON CONFLICT (recipe_id, gear_id) DO UPDATE SET
  is_safety_critical = EXCLUDED.is_safety_critical,
  note_vi = EXCLUDED.note_vi;
INSERT INTO recipe_required_gear (recipe_id, gear_id, is_safety_critical, note_vi)
VALUES ('dem_cach_nhiet_chong_am_mat_dat', 'dao_gam', false, NULL)
ON CONFLICT (recipe_id, gear_id) DO UPDATE SET
  is_safety_critical = EXCLUDED.is_safety_critical,
  note_vi = EXCLUDED.note_vi;
INSERT INTO recipe_required_gear (recipe_id, gear_id, is_safety_critical, note_vi)
VALUES ('cang_bat_chu_a_chong_bao', 'tam_bat_nho', false, NULL)
ON CONFLICT (recipe_id, gear_id) DO UPDATE SET
  is_safety_critical = EXCLUDED.is_safety_critical,
  note_vi = EXCLUDED.note_vi;
INSERT INTO recipe_required_gear (recipe_id, gear_id, is_safety_critical, note_vi)
VALUES ('cang_bat_chu_a_chong_bao', 'day_du', false, NULL)
ON CONFLICT (recipe_id, gear_id) DO UPDATE SET
  is_safety_critical = EXCLUDED.is_safety_critical,
  note_vi = EXCLUDED.note_vi;
INSERT INTO recipe_required_gear (recipe_id, gear_id, is_safety_critical, note_vi)
VALUES ('cang_bat_chu_a_chong_bao', 'dao_gam', false, NULL)
ON CONFLICT (recipe_id, gear_id) DO UPDATE SET
  is_safety_critical = EXCLUDED.is_safety_critical,
  note_vi = EXCLUDED.note_vi;
INSERT INTO recipe_required_gear (recipe_id, gear_id, is_safety_critical, note_vi)
VALUES ('keo_nhua_cay_bot_than_chong_tham', 'bat_lua', false, NULL)
ON CONFLICT (recipe_id, gear_id) DO UPDATE SET
  is_safety_critical = EXCLUDED.is_safety_critical,
  note_vi = EXCLUDED.note_vi;
INSERT INTO recipe_required_gear (recipe_id, gear_id, is_safety_critical, note_vi)
VALUES ('keo_nhua_cay_bot_than_chong_tham', 'dao_gam', false, 'Tách cạo nhựa và băm nhỏ xơ tăng độ dẻo nếu cần.')
ON CONFLICT (recipe_id, gear_id) DO UPDATE SET
  is_safety_critical = EXCLUDED.is_safety_critical,
  note_vi = EXCLUDED.note_vi;
INSERT INTO recipe_required_gear (recipe_id, gear_id, is_safety_critical, note_vi)
VALUES ('vach_chan_gio_phan_xa_nhiet', 'cua_gap', false, NULL)
ON CONFLICT (recipe_id, gear_id) DO UPDATE SET
  is_safety_critical = EXCLUDED.is_safety_critical,
  note_vi = EXCLUDED.note_vi;
INSERT INTO recipe_required_gear (recipe_id, gear_id, is_safety_critical, note_vi)
VALUES ('vach_chan_gio_phan_xa_nhiet', 'dao_gam', false, NULL)
ON CONFLICT (recipe_id, gear_id) DO UPDATE SET
  is_safety_critical = EXCLUDED.is_safety_critical,
  note_vi = EXCLUDED.note_vi;
INSERT INTO recipe_required_gear (recipe_id, gear_id, is_safety_critical, note_vi)
VALUES ('tam_che_mua_ba_lo_khan_cap_la_lon', 'day_du', false, NULL)
ON CONFLICT (recipe_id, gear_id) DO UPDATE SET
  is_safety_critical = EXCLUDED.is_safety_critical,
  note_vi = EXCLUDED.note_vi;
INSERT INTO recipe_required_gear (recipe_id, gear_id, is_safety_critical, note_vi)
VALUES ('bo_thao_moc_hun_khoi_xua_muoi', 'bat_lua', false, NULL)
ON CONFLICT (recipe_id, gear_id) DO UPDATE SET
  is_safety_critical = EXCLUDED.is_safety_critical,
  note_vi = EXCLUDED.note_vi;
INSERT INTO recipe_required_gear (recipe_id, gear_id, is_safety_critical, note_vi)
VALUES ('bo_thao_moc_hun_khoi_xua_muoi', 'day_du', false, 'Tốt nhất tháo dây dù trước khi lửa cháy tới nút buộc để tránh chảy nhựa nylon.')
ON CONFLICT (recipe_id, gear_id) DO UPDATE SET
  is_safety_critical = EXCLUDED.is_safety_critical,
  note_vi = EXCLUDED.note_vi;
INSERT INTO recipe_required_gear (recipe_id, gear_id, is_safety_critical, note_vi)
VALUES ('tinh_dau_thao_moc_xat_ong_quan', 'dao_gam', false, 'Dùng sống dao đập dập nhẹ lá thơm.')
ON CONFLICT (recipe_id, gear_id) DO UPDATE SET
  is_safety_critical = EXCLUDED.is_safety_critical,
  note_vi = EXCLUDED.note_vi;
INSERT INTO recipe_required_gear (recipe_id, gear_id, is_safety_critical, note_vi)
VALUES ('o_than_khoi_am_i_duoi_vong', 'bat_lua', false, NULL)
ON CONFLICT (recipe_id, gear_id) DO UPDATE SET
  is_safety_critical = EXCLUDED.is_safety_critical,
  note_vi = EXCLUDED.note_vi;
INSERT INTO recipe_required_gear (recipe_id, gear_id, is_safety_critical, note_vi)
VALUES ('vanh_dai_tro_than_chong_kien', 'den_pin', false, 'Quan sát rõ than nguội và tránh đặt chân lều gần ổ kiến/rết ban đêm.')
ON CONFLICT (recipe_id, gear_id) DO UPDATE SET
  is_safety_critical = EXCLUDED.is_safety_critical,
  note_vi = EXCLUDED.note_vi;
INSERT INTO recipe_required_gear (recipe_id, gear_id, is_safety_critical, note_vi)
VALUES ('co_rua_ca_inox_xo_soi_cat_suoi', 'ca_inox', false, NULL)
ON CONFLICT (recipe_id, gear_id) DO UPDATE SET
  is_safety_critical = EXCLUDED.is_safety_critical,
  note_vi = EXCLUDED.note_vi;
INSERT INTO recipe_required_gear (recipe_id, gear_id, is_safety_critical, note_vi)
VALUES ('co_rua_ca_inox_xo_soi_cat_suoi', 'binh_nuoc', false, NULL)
ON CONFLICT (recipe_id, gear_id) DO UPDATE SET
  is_safety_critical = EXCLUDED.is_safety_critical,
  note_vi = EXCLUDED.note_vi;
INSERT INTO recipe_required_gear (recipe_id, gear_id, is_safety_critical, note_vi)
VALUES ('dua_kep_gap_than_tre_cat', 'dao_gam', false, NULL)
ON CONFLICT (recipe_id, gear_id) DO UPDATE SET
  is_safety_critical = EXCLUDED.is_safety_critical,
  note_vi = EXCLUDED.note_vi;
INSERT INTO recipe_required_gear (recipe_id, gear_id, is_safety_critical, note_vi)
VALUES ('ong_thoi_lua_tap_trung_oxy_tre', 'dao_gam', false, NULL)
ON CONFLICT (recipe_id, gear_id) DO UPDATE SET
  is_safety_critical = EXCLUDED.is_safety_critical,
  note_vi = EXCLUDED.note_vi;
INSERT INTO recipe_required_gear (recipe_id, gear_id, is_safety_critical, note_vi)
VALUES ('muoi_khay_dung_giong_tre_che_doi', 'dao_gam', false, NULL)
ON CONFLICT (recipe_id, gear_id) DO UPDATE SET
  is_safety_critical = EXCLUDED.is_safety_critical,
  note_vi = EXCLUDED.note_vi;
INSERT INTO recipe_required_gear (recipe_id, gear_id, is_safety_critical, note_vi)
VALUES ('muoi_khay_dung_giong_tre_che_doi', 'cua_gap', false, NULL)
ON CONFLICT (recipe_id, gear_id) DO UPDATE SET
  is_safety_critical = EXCLUDED.is_safety_critical,
  note_vi = EXCLUDED.note_vi;
INSERT INTO recipe_required_gear (recipe_id, gear_id, is_safety_critical, note_vi)
VALUES ('vi_kep_nuong_tre_tuoi_an_toan', 'dao_gam', false, NULL)
ON CONFLICT (recipe_id, gear_id) DO UPDATE SET
  is_safety_critical = EXCLUDED.is_safety_critical,
  note_vi = EXCLUDED.note_vi;
INSERT INTO recipe_required_gear (recipe_id, gear_id, is_safety_critical, note_vi)
VALUES ('gian_hong_kho_cui_am_canh_bep', 'cua_gap', false, NULL)
ON CONFLICT (recipe_id, gear_id) DO UPDATE SET
  is_safety_critical = EXCLUDED.is_safety_critical,
  note_vi = EXCLUDED.note_vi;
INSERT INTO recipe_required_gear (recipe_id, gear_id, is_safety_critical, note_vi)
VALUES ('gian_hong_kho_cui_am_canh_bep', 'dao_gam', false, NULL)
ON CONFLICT (recipe_id, gear_id) DO UPDATE SET
  is_safety_critical = EXCLUDED.is_safety_critical,
  note_vi = EXCLUDED.note_vi;
INSERT INTO recipe_required_gear (recipe_id, gear_id, is_safety_critical, note_vi)
VALUES ('gian_hong_kho_cui_am_canh_bep', 'day_du', false, NULL)
ON CONFLICT (recipe_id, gear_id) DO UPDATE SET
  is_safety_critical = EXCLUDED.is_safety_critical,
  note_vi = EXCLUDED.note_vi;
INSERT INTO recipe_required_gear (recipe_id, gear_id, is_safety_critical, note_vi)
VALUES ('dui_duc_vo_go_cung_dong_coc', 'dao_gam', false, NULL)
ON CONFLICT (recipe_id, gear_id) DO UPDATE SET
  is_safety_critical = EXCLUDED.is_safety_critical,
  note_vi = EXCLUDED.note_vi;
INSERT INTO recipe_required_gear (recipe_id, gear_id, is_safety_critical, note_vi)
VALUES ('dui_duc_vo_go_cung_dong_coc', 'cua_gap', false, 'Giúp khía vai cổ vồ đều sâu và cắt phẳng mặt gõ.')
ON CONFLICT (recipe_id, gear_id) DO UPDATE SET
  is_safety_critical = EXCLUDED.is_safety_critical,
  note_vi = EXCLUDED.note_vi;
INSERT INTO recipe_required_gear (recipe_id, gear_id, is_safety_critical, note_vi)
VALUES ('thit_ca_cuon_la_lot_nuong_than', 'dao_gam', false, 'Sơ chế thịt/cá, băm gia vị và chẻ kẹp tre tươi an toàn.')
ON CONFLICT (recipe_id, gear_id) DO UPDATE SET
  is_safety_critical = EXCLUDED.is_safety_critical,
  note_vi = EXCLUDED.note_vi;
INSERT INTO recipe_required_gear (recipe_id, gear_id, is_safety_critical, note_vi)
VALUES ('thit_ca_cuon_la_lot_nuong_than', 'bat_lua', true, 'Tạo nguồn lửa nướng chín kỹ nhân (có thể thay bằng đá lửa ferro rod ngoài thực địa).')
ON CONFLICT (recipe_id, gear_id) DO UPDATE SET
  is_safety_critical = EXCLUDED.is_safety_critical,
  note_vi = EXCLUDED.note_vi;
INSERT INTO recipe_required_gear (recipe_id, gear_id, is_safety_critical, note_vi)
VALUES ('ca_uop_sa_gung_goi_la_nuong_tro', 'dao_gam', false, 'Làm sạch cá/thịt, cạo gừng và cắt cuống lá gói.')
ON CONFLICT (recipe_id, gear_id) DO UPDATE SET
  is_safety_critical = EXCLUDED.is_safety_critical,
  note_vi = EXCLUDED.note_vi;
INSERT INTO recipe_required_gear (recipe_id, gear_id, is_safety_critical, note_vi)
VALUES ('ca_uop_sa_gung_goi_la_nuong_tro', 'bat_lua', true, 'Nhóm lửa tạo lớp than hồng và tro ấm nấu chín kỹ (có thể thay bằng đá lửa).')
ON CONFLICT (recipe_id, gear_id) DO UPDATE SET
  is_safety_critical = EXCLUDED.is_safety_critical,
  note_vi = EXCLUDED.note_vi;
INSERT INTO recipe_required_gear (recipe_id, gear_id, is_safety_critical, note_vi)
VALUES ('com_lam_ong_tre_la_dua_thom', 'cua_gap', false, 'Cắt ngang gióng tre/nứa tươi gọn gàng không bị nứt dọc.')
ON CONFLICT (recipe_id, gear_id) DO UPDATE SET
  is_safety_critical = EXCLUDED.is_safety_critical,
  note_vi = EXCLUDED.note_vi;
INSERT INTO recipe_required_gear (recipe_id, gear_id, is_safety_critical, note_vi)
VALUES ('com_lam_ong_tre_la_dua_thom', 'bat_lua', true, 'Tạo nguồn than hồng nướng chín kỹ cơm lam (có thể thay bằng đá lửa).')
ON CONFLICT (recipe_id, gear_id) DO UPDATE SET
  is_safety_critical = EXCLUDED.is_safety_critical,
  note_vi = EXCLUDED.note_vi;
INSERT INTO recipe_required_gear (recipe_id, gear_id, is_safety_critical, note_vi)
VALUES ('muoi_cham_mac_khen_mang_tang_nuong', 'bat_lua', true, 'Tạo nhiệt rang/hong khô nhẹ diệt ẩm và làm dậy tinh dầu (có thể thay bằng đá lửa).')
ON CONFLICT (recipe_id, gear_id) DO UPDATE SET
  is_safety_critical = EXCLUDED.is_safety_critical,
  note_vi = EXCLUDED.note_vi;
INSERT INTO recipe_required_gear (recipe_id, gear_id, is_safety_critical, note_vi)
VALUES ('muoi_cham_mac_khen_mang_tang_nuong', 'dao_gam', false, 'Tước gân lá chanh chúc và thái nhỏ lá ngò gai sạch.')
ON CONFLICT (recipe_id, gear_id) DO UPDATE SET
  is_safety_critical = EXCLUDED.is_safety_critical,
  note_vi = EXCLUDED.note_vi;
INSERT INTO recipe_required_gear (recipe_id, gear_id, is_safety_critical, note_vi)
VALUES ('canh_chua_da_ngoai_khu_tanh_ca_inox', 'ca_inox', true, 'Bắt buộc đun sôi tiệt trùng nước suối >= 3 phút và nấu chín kỹ thực phẩm.')
ON CONFLICT (recipe_id, gear_id) DO UPDATE SET
  is_safety_critical = EXCLUDED.is_safety_critical,
  note_vi = EXCLUDED.note_vi;
INSERT INTO recipe_required_gear (recipe_id, gear_id, is_safety_critical, note_vi)
VALUES ('canh_chua_da_ngoai_khu_tanh_ca_inox', 'bat_lua', true, 'Nguồn nhiệt đun sôi bền (có thể thay bằng đá lửa ferro rod ngoài thực địa).')
ON CONFLICT (recipe_id, gear_id) DO UPDATE SET
  is_safety_critical = EXCLUDED.is_safety_critical,
  note_vi = EXCLUDED.note_vi;
INSERT INTO recipe_required_gear (recipe_id, gear_id, is_safety_critical, note_vi)
VALUES ('canh_chua_da_ngoai_khu_tanh_ca_inox', 'dao_gam', false, 'Sơ chế khế/đài bụp giấm, sả và ngò gai.')
ON CONFLICT (recipe_id, gear_id) DO UPDATE SET
  is_safety_critical = EXCLUDED.is_safety_critical,
  note_vi = EXCLUDED.note_vi;
INSERT INTO recipe_required_gear (recipe_id, gear_id, is_safety_critical, note_vi)
VALUES ('tra_sa_gung_que_am_nguoi_mua_rung', 'ca_inox', true, 'Đun sôi khử khuẩn nước tự nhiên và sắc thảo mộc nóng.')
ON CONFLICT (recipe_id, gear_id) DO UPDATE SET
  is_safety_critical = EXCLUDED.is_safety_critical,
  note_vi = EXCLUDED.note_vi;
INSERT INTO recipe_required_gear (recipe_id, gear_id, is_safety_critical, note_vi)
VALUES ('tra_sa_gung_que_am_nguoi_mua_rung', 'bat_lua', true, 'Tạo nguồn lửa đun sôi (có thể thay bằng đá lửa ferro rod khi ẩm ướt).')
ON CONFLICT (recipe_id, gear_id) DO UPDATE SET
  is_safety_critical = EXCLUDED.is_safety_critical,
  note_vi = EXCLUDED.note_vi;
INSERT INTO recipe_required_gear (recipe_id, gear_id, is_safety_critical, note_vi)
VALUES ('tra_sa_gung_que_am_nguoi_mua_rung', 'dao_gam', false, 'Cạo vỏ, thái lát gừng và đập dập gốc sả.')
ON CONFLICT (recipe_id, gear_id) DO UPDATE SET
  is_safety_critical = EXCLUDED.is_safety_critical,
  note_vi = EXCLUDED.note_vi;
INSERT INTO recipe_required_gear (recipe_id, gear_id, is_safety_critical, note_vi)
VALUES ('nuoc_ham_tia_to_gung_he_am_bung', 'ca_inox', true, 'Đun sôi khử khuẩn nước và giữ nhiệt hãm thảo mộc.')
ON CONFLICT (recipe_id, gear_id) DO UPDATE SET
  is_safety_critical = EXCLUDED.is_safety_critical,
  note_vi = EXCLUDED.note_vi;
INSERT INTO recipe_required_gear (recipe_id, gear_id, is_safety_critical, note_vi)
VALUES ('nuoc_ham_tia_to_gung_he_am_bung', 'bat_lua', true, 'Nguồn nhiệt đun sôi (có thể thay bằng đá lửa ferro rod ngoài thực địa).')
ON CONFLICT (recipe_id, gear_id) DO UPDATE SET
  is_safety_critical = EXCLUDED.is_safety_critical,
  note_vi = EXCLUDED.note_vi;
INSERT INTO recipe_required_gear (recipe_id, gear_id, is_safety_critical, note_vi)
VALUES ('thit_xien_sa_uop_rieng_nghe_nuong', 'dao_gam', false, 'Gọt vỏ riềng–nghệ, cắt đều miếng thịt/cá và vát đầu thân sả.')
ON CONFLICT (recipe_id, gear_id) DO UPDATE SET
  is_safety_critical = EXCLUDED.is_safety_critical,
  note_vi = EXCLUDED.note_vi;
INSERT INTO recipe_required_gear (recipe_id, gear_id, is_safety_critical, note_vi)
VALUES ('thit_xien_sa_uop_rieng_nghe_nuong', 'bat_lua', true, 'Tạo lửa than hồng nướng chín kỹ thực phẩm (có thể thay bằng đá lửa).')
ON CONFLICT (recipe_id, gear_id) DO UPDATE SET
  is_safety_critical = EXCLUDED.is_safety_critical,
  note_vi = EXCLUDED.note_vi;
INSERT INTO recipe_required_gear (recipe_id, gear_id, is_safety_critical, note_vi)
VALUES ('ga_ca_hap_la_chanh_hung_que_ca_inox', 'ca_inox', true, 'Tạo buồng hấp hơi nước sôi kín an toàn thực phẩm.')
ON CONFLICT (recipe_id, gear_id) DO UPDATE SET
  is_safety_critical = EXCLUDED.is_safety_critical,
  note_vi = EXCLUDED.note_vi;
INSERT INTO recipe_required_gear (recipe_id, gear_id, is_safety_critical, note_vi)
VALUES ('ga_ca_hap_la_chanh_hung_que_ca_inox', 'bat_lua', true, 'Tạo nguồn lửa duy trì hơi sôi ổn định (có thể thay bằng đá lửa).')
ON CONFLICT (recipe_id, gear_id) DO UPDATE SET
  is_safety_critical = EXCLUDED.is_safety_critical,
  note_vi = EXCLUDED.note_vi;
INSERT INTO recipe_required_gear (recipe_id, gear_id, is_safety_critical, note_vi)
VALUES ('ga_ca_hap_la_chanh_hung_que_ca_inox', 'dao_gam', false, 'Cắt đều miếng thịt/cá giúp chín kỹ tới tâm và tước gân lá chanh chúc.')
ON CONFLICT (recipe_id, gear_id) DO UPDATE SET
  is_safety_critical = EXCLUDED.is_safety_critical,
  note_vi = EXCLUDED.note_vi;
INSERT INTO recipe_required_gear (recipe_id, gear_id, is_safety_critical, note_vi)
VALUES ('nuoc_thao_moc_chua_thanh_bu_nuoc', 'ca_inox', true, 'Bắt buộc đun sôi tiệt trùng nước nguồn tự nhiên >= 3 phút trước khi hãm thảo mộc.')
ON CONFLICT (recipe_id, gear_id) DO UPDATE SET
  is_safety_critical = EXCLUDED.is_safety_critical,
  note_vi = EXCLUDED.note_vi;
INSERT INTO recipe_required_gear (recipe_id, gear_id, is_safety_critical, note_vi)
VALUES ('nuoc_thao_moc_chua_thanh_bu_nuoc', 'bat_lua', true, 'Tạo nguồn lửa đun sôi nước (có thể thay bằng đá lửa ferro rod ngoài thực địa).')
ON CONFLICT (recipe_id, gear_id) DO UPDATE SET
  is_safety_critical = EXCLUDED.is_safety_critical,
  note_vi = EXCLUDED.note_vi;
INSERT INTO recipe_required_gear (recipe_id, gear_id, is_safety_critical, note_vi)
VALUES ('nuoc_thao_moc_chua_thanh_bu_nuoc', 'binh_nuoc', false, 'Đựng và mang theo nước thảo mộc đã để nguội ấm (có thể uống trực tiếp khi nguội trong ca inox).')
ON CONFLICT (recipe_id, gear_id) DO UPDATE SET
  is_safety_critical = EXCLUDED.is_safety_critical,
  note_vi = EXCLUDED.note_vi;

-- 3. recipe_required_tags
INSERT INTO recipe_required_tags (recipe_id, tag_id, quantity_hint_vi, is_safety_critical, substitute_hint_vi)
VALUES ('bui_nhui_to_chim_chong_am', 'xo_kho_de_chay', '1 nắm lớn cỡ hai bàn tay', false, 'Vỏ tràm khô, xơ dừa, bông cỏ lau khô.')
ON CONFLICT (recipe_id, tag_id) DO UPDATE SET
  quantity_hint_vi = EXCLUDED.quantity_hint_vi,
  is_safety_critical = EXCLUDED.is_safety_critical,
  substitute_hint_vi = EXCLUDED.substitute_hint_vi;
INSERT INTO recipe_required_tags (recipe_id, tag_id, quantity_hint_vi, is_safety_critical, substitute_hint_vi)
VALUES ('bui_nhui_to_chim_chong_am', 'nhua_bat_lua', '2–3 mẩu nhỏ cỡ hạt đậu', false, 'Nhựa thông ba lá hoặc nhựa dầu rái khô.')
ON CONFLICT (recipe_id, tag_id) DO UPDATE SET
  quantity_hint_vi = EXCLUDED.quantity_hint_vi,
  is_safety_critical = EXCLUDED.is_safety_critical,
  substitute_hint_vi = EXCLUDED.substitute_hint_vi;
INSERT INTO recipe_required_tags (recipe_id, tag_id, quantity_hint_vi, is_safety_critical, substitute_hint_vi)
VALUES ('que_cui_tuoc_long_vu', 'go_kho_nhom_lua', '3–5 đoạn cành khô thẳng, ít mắt', false, 'Gỗ thông, bạch đàn, tre già chẻ mỏng.')
ON CONFLICT (recipe_id, tag_id) DO UPDATE SET
  quantity_hint_vi = EXCLUDED.quantity_hint_vi,
  is_safety_critical = EXCLUDED.is_safety_critical,
  substitute_hint_vi = EXCLUDED.substitute_hint_vi;
INSERT INTO recipe_required_tags (recipe_id, tag_id, quantity_hint_vi, is_safety_critical, substitute_hint_vi)
VALUES ('danh_lua_da_cung_thach_anh', 'da_cung_danh_lua', '1 viên vừa lòng bàn tay có cạnh sắc', false, NULL)
ON CONFLICT (recipe_id, tag_id) DO UPDATE SET
  quantity_hint_vi = EXCLUDED.quantity_hint_vi,
  is_safety_critical = EXCLUDED.is_safety_critical,
  substitute_hint_vi = EXCLUDED.substitute_hint_vi;
INSERT INTO recipe_required_tags (recipe_id, tag_id, quantity_hint_vi, is_safety_critical, substitute_hint_vi)
VALUES ('danh_lua_da_cung_thach_anh', 'xo_kho_de_chay', '1 ổ xơ khô thật mịn', false, NULL)
ON CONFLICT (recipe_id, tag_id) DO UPDATE SET
  quantity_hint_vi = EXCLUDED.quantity_hint_vi,
  is_safety_critical = EXCLUDED.is_safety_critical,
  substitute_hint_vi = EXCLUDED.substitute_hint_vi;
INSERT INTO recipe_required_tags (recipe_id, tag_id, quantity_hint_vi, is_safety_critical, substitute_hint_vi)
VALUES ('bo_duoc_nhua_thong_di_dem', 'nhua_bat_lua', 'Khoảng 1 nắm tay mẩu nhựa khô', true, 'Nhựa thông ba lá hoặc dầu rái đã xác nhận đúng loài.')
ON CONFLICT (recipe_id, tag_id) DO UPDATE SET
  quantity_hint_vi = EXCLUDED.quantity_hint_vi,
  is_safety_critical = EXCLUDED.is_safety_critical,
  substitute_hint_vi = EXCLUDED.substitute_hint_vi;
INSERT INTO recipe_required_tags (recipe_id, tag_id, quantity_hint_vi, is_safety_critical, substitute_hint_vi)
VALUES ('bo_duoc_nhua_thong_di_dem', 'go_kho_nhom_lua', '1 cán dài 60–80 cm + vài dăm chêm', false, NULL)
ON CONFLICT (recipe_id, tag_id) DO UPDATE SET
  quantity_hint_vi = EXCLUDED.quantity_hint_vi,
  is_safety_critical = EXCLUDED.is_safety_critical,
  substitute_hint_vi = EXCLUDED.substitute_hint_vi;
INSERT INTO recipe_required_tags (recipe_id, tag_id, quantity_hint_vi, is_safety_critical, substitute_hint_vi)
VALUES ('bo_cui_moi_hinh_chop_teepee', 'xo_kho_de_chay', '1 nắm lớn đặt ở tâm chóp', false, NULL)
ON CONFLICT (recipe_id, tag_id) DO UPDATE SET
  quantity_hint_vi = EXCLUDED.quantity_hint_vi,
  is_safety_critical = EXCLUDED.is_safety_critical,
  substitute_hint_vi = EXCLUDED.substitute_hint_vi;
INSERT INTO recipe_required_tags (recipe_id, tag_id, quantity_hint_vi, is_safety_critical, substitute_hint_vi)
VALUES ('bo_cui_moi_hinh_chop_teepee', 'go_kho_nhom_lua', '1 ôm củi tăm, củi trung và củi chính khô', false, NULL)
ON CONFLICT (recipe_id, tag_id) DO UPDATE SET
  quantity_hint_vi = EXCLUDED.quantity_hint_vi,
  is_safety_critical = EXCLUDED.is_safety_critical,
  substitute_hint_vi = EXCLUDED.substitute_hint_vi;
INSERT INTO recipe_required_tags (recipe_id, tag_id, quantity_hint_vi, is_safety_critical, substitute_hint_vi)
VALUES ('bep_ho_dakota_kin_gio', 'go_kho_nhom_lua', 'Củi khô cắt ngắn vừa đường kính hố', true, NULL)
ON CONFLICT (recipe_id, tag_id) DO UPDATE SET
  quantity_hint_vi = EXCLUDED.quantity_hint_vi,
  is_safety_critical = EXCLUDED.is_safety_critical,
  substitute_hint_vi = EXCLUDED.substitute_hint_vi;
INSERT INTO recipe_required_tags (recipe_id, tag_id, quantity_hint_vi, is_safety_critical, substitute_hint_vi)
VALUES ('bep_ho_dakota_kin_gio', 'xo_kho_de_chay', '1 nắm mồi lửa khô', false, NULL)
ON CONFLICT (recipe_id, tag_id) DO UPDATE SET
  quantity_hint_vi = EXCLUDED.quantity_hint_vi,
  is_safety_critical = EXCLUDED.is_safety_critical,
  substitute_hint_vi = EXCLUDED.substitute_hint_vi;
INSERT INTO recipe_required_tags (recipe_id, tag_id, quantity_hint_vi, is_safety_critical, substitute_hint_vi)
VALUES ('u_giu_than_hong_qua_dem', 'go_kho_nhom_lua', '2–3 khúc gỗ cứng khô cỡ cổ tay trở lên', true, NULL)
ON CONFLICT (recipe_id, tag_id) DO UPDATE SET
  quantity_hint_vi = EXCLUDED.quantity_hint_vi,
  is_safety_critical = EXCLUDED.is_safety_critical,
  substitute_hint_vi = EXCLUDED.substitute_hint_vi;
INSERT INTO recipe_required_tags (recipe_id, tag_id, quantity_hint_vi, is_safety_critical, substitute_hint_vi)
VALUES ('u_giu_than_hong_qua_dem', 'xo_kho_de_chay', '1 nắm xơ khô bọc kín cất giữ cho buổi sáng', false, NULL)
ON CONFLICT (recipe_id, tag_id) DO UPDATE SET
  quantity_hint_vi = EXCLUDED.quantity_hint_vi,
  is_safety_critical = EXCLUDED.is_safety_critical,
  substitute_hint_vi = EXCLUDED.substitute_hint_vi;
INSERT INTO recipe_required_tags (recipe_id, tag_id, quantity_hint_vi, is_safety_critical, substitute_hint_vi)
VALUES ('bo_loc_nuoc_tho_ba_tang_ong_tre', 'ong_tre_nua', '1 đoạn ống tre già còn nguyên 1 đốt đáy', true, NULL)
ON CONFLICT (recipe_id, tag_id) DO UPDATE SET
  quantity_hint_vi = EXCLUDED.quantity_hint_vi,
  is_safety_critical = EXCLUDED.is_safety_critical,
  substitute_hint_vi = EXCLUDED.substitute_hint_vi;
INSERT INTO recipe_required_tags (recipe_id, tag_id, quantity_hint_vi, is_safety_critical, substitute_hint_vi)
VALUES ('bo_loc_nuoc_tho_ba_tang_ong_tre', 'than_hoat_tinh_loc', '1 lớp dày 7–10 cm đập vụn cỡ hạt đậu', true, NULL)
ON CONFLICT (recipe_id, tag_id) DO UPDATE SET
  quantity_hint_vi = EXCLUDED.quantity_hint_vi,
  is_safety_critical = EXCLUDED.is_safety_critical,
  substitute_hint_vi = EXCLUDED.substitute_hint_vi;
INSERT INTO recipe_required_tags (recipe_id, tag_id, quantity_hint_vi, is_safety_critical, substitute_hint_vi)
VALUES ('bo_loc_nuoc_tho_ba_tang_ong_tre', 'cat_soi_loc_tho', 'Cát sạch + sỏi nhỏ đủ xếp 2 tầng trên', true, NULL)
ON CONFLICT (recipe_id, tag_id) DO UPDATE SET
  quantity_hint_vi = EXCLUDED.quantity_hint_vi,
  is_safety_critical = EXCLUDED.is_safety_critical,
  substitute_hint_vi = EXCLUDED.substitute_hint_vi;
INSERT INTO recipe_required_tags (recipe_id, tag_id, quantity_hint_vi, is_safety_critical, substitute_hint_vi)
VALUES ('dun_soi_tiet_trung_nuoc_ca_inox', 'go_kho_nhom_lua', '1 ôm củi khô nhỏ và trung', false, NULL)
ON CONFLICT (recipe_id, tag_id) DO UPDATE SET
  quantity_hint_vi = EXCLUDED.quantity_hint_vi,
  is_safety_critical = EXCLUDED.is_safety_critical,
  substitute_hint_vi = EXCLUDED.substitute_hint_vi;
INSERT INTO recipe_required_tags (recipe_id, tag_id, quantity_hint_vi, is_safety_critical, substitute_hint_vi)
VALUES ('dun_nuoc_khan_cap_ong_tre_tuoi', 'ong_tre_nua', '1 gióng tre xanh tươi dày, dài 35–45 cm', true, NULL)
ON CONFLICT (recipe_id, tag_id) DO UPDATE SET
  quantity_hint_vi = EXCLUDED.quantity_hint_vi,
  is_safety_critical = EXCLUDED.is_safety_critical,
  substitute_hint_vi = EXCLUDED.substitute_hint_vi;
INSERT INTO recipe_required_tags (recipe_id, tag_id, quantity_hint_vi, is_safety_critical, substitute_hint_vi)
VALUES ('dun_nuoc_khan_cap_ong_tre_tuoi', 'go_kho_nhom_lua', 'Củi khô tạo nền than đều', false, NULL)
ON CONFLICT (recipe_id, tag_id) DO UPDATE SET
  quantity_hint_vi = EXCLUDED.quantity_hint_vi,
  is_safety_critical = EXCLUDED.is_safety_critical,
  substitute_hint_vi = EXCLUDED.substitute_hint_vi;
INSERT INTO recipe_required_tags (recipe_id, tag_id, quantity_hint_vi, is_safety_critical, substitute_hint_vi)
VALUES ('binh_coc_tre_co_nap_thuc_dia', 'ong_tre_nua', '1 đoạn tre già còn nguyên đốt đáy', false, NULL)
ON CONFLICT (recipe_id, tag_id) DO UPDATE SET
  quantity_hint_vi = EXCLUDED.quantity_hint_vi,
  is_safety_critical = EXCLUDED.is_safety_critical,
  substitute_hint_vi = EXCLUDED.substitute_hint_vi;
INSERT INTO recipe_required_tags (recipe_id, tag_id, quantity_hint_vi, is_safety_critical, substitute_hint_vi)
VALUES ('mang_pheu_hung_nuoc_mua_la_rong', 'la_ban_to_che_mua', '2–3 tàu lá chuối rừng hoặc lá lớn không độc', false, NULL)
ON CONFLICT (recipe_id, tag_id) DO UPDATE SET
  quantity_hint_vi = EXCLUDED.quantity_hint_vi,
  is_safety_critical = EXCLUDED.is_safety_critical,
  substitute_hint_vi = EXCLUDED.substitute_hint_vi;
INSERT INTO recipe_required_tags (recipe_id, tag_id, quantity_hint_vi, is_safety_critical, substitute_hint_vi)
VALUES ('mang_pheu_hung_nuoc_mua_la_rong', 'ong_tre_nua', '1 thanh tre chẻ đôi làm máng đỡ', false, NULL)
ON CONFLICT (recipe_id, tag_id) DO UPDATE SET
  quantity_hint_vi = EXCLUDED.quantity_hint_vi,
  is_safety_critical = EXCLUDED.is_safety_critical,
  substitute_hint_vi = EXCLUDED.substitute_hint_vi;
INSERT INTO recipe_required_tags (recipe_id, tag_id, quantity_hint_vi, is_safety_critical, substitute_hint_vi)
VALUES ('lang_loc_so_cap_nuoc_duc_vai_tho', 'cat_soi_loc_tho', '1 nắm cát suối sạch đã đãi kỹ (tăng giữ cặn mịn)', false, NULL)
ON CONFLICT (recipe_id, tag_id) DO UPDATE SET
  quantity_hint_vi = EXCLUDED.quantity_hint_vi,
  is_safety_critical = EXCLUDED.is_safety_critical,
  substitute_hint_vi = EXCLUDED.substitute_hint_vi;
INSERT INTO recipe_required_tags (recipe_id, tag_id, quantity_hint_vi, is_safety_critical, substitute_hint_vi)
VALUES ('day_ben_hai_tao_xoan_nguoc', 'xo_soi_ben_dai', '1 bó sợi khô đã tước mảnh dài 40–60 cm', false, NULL)
ON CONFLICT (recipe_id, tag_id) DO UPDATE SET
  quantity_hint_vi = EXCLUDED.quantity_hint_vi,
  is_safety_critical = EXCLUDED.is_safety_critical,
  substitute_hint_vi = EXCLUDED.substitute_hint_vi;
INSERT INTO recipe_required_tags (recipe_id, tag_id, quantity_hint_vi, is_safety_critical, substitute_hint_vi)
VALUES ('xu_ly_day_leo_may_buoc_khung', 'day_leo_deo', '2–3 sợi dài 1.5–2 m', false, NULL)
ON CONFLICT (recipe_id, tag_id) DO UPDATE SET
  quantity_hint_vi = EXCLUDED.quantity_hint_vi,
  is_safety_critical = EXCLUDED.is_safety_critical,
  substitute_hint_vi = EXCLUDED.substitute_hint_vi;
INSERT INTO recipe_required_tags (recipe_id, tag_id, quantity_hint_vi, is_safety_critical, substitute_hint_vi)
VALUES ('bo_coc_leu_vat_nganh_chong_tuot', 'go_kho_nhom_lua', '4–6 đoạn nhánh gỗ cứng không mục', false, NULL)
ON CONFLICT (recipe_id, tag_id) DO UPDATE SET
  quantity_hint_vi = EXCLUDED.quantity_hint_vi,
  is_safety_critical = EXCLUDED.is_safety_critical,
  substitute_hint_vi = EXCLUDED.substitute_hint_vi;
INSERT INTO recipe_required_tags (recipe_id, tag_id, quantity_hint_vi, is_safety_critical, substitute_hint_vi)
VALUES ('kieng_ba_chan_tripod_treo_ca_inox', 'go_kho_nhom_lua', '3 thanh dài 1.4–1.6 m thẳng chắc', false, NULL)
ON CONFLICT (recipe_id, tag_id) DO UPDATE SET
  quantity_hint_vi = EXCLUDED.quantity_hint_vi,
  is_safety_critical = EXCLUDED.is_safety_critical,
  substitute_hint_vi = EXCLUDED.substitute_hint_vi;
INSERT INTO recipe_required_tags (recipe_id, tag_id, quantity_hint_vi, is_safety_critical, substitute_hint_vi)
VALUES ('kieng_ba_chan_tripod_treo_ca_inox', 'day_leo_deo', '1 đoạn dài 1.5–2 m để ráp đỉnh kiềng', false, NULL)
ON CONFLICT (recipe_id, tag_id) DO UPDATE SET
  quantity_hint_vi = EXCLUDED.quantity_hint_vi,
  is_safety_critical = EXCLUDED.is_safety_critical,
  substitute_hint_vi = EXCLUDED.substitute_hint_vi;
INSERT INTO recipe_required_tags (recipe_id, tag_id, quantity_hint_vi, is_safety_critical, substitute_hint_vi)
VALUES ('khung_ba_lo_cang_da_chien_tre', 'ong_tre_nua', '4–6 đoạn ống tre già không nứt', false, NULL)
ON CONFLICT (recipe_id, tag_id) DO UPDATE SET
  quantity_hint_vi = EXCLUDED.quantity_hint_vi,
  is_safety_critical = EXCLUDED.is_safety_critical,
  substitute_hint_vi = EXCLUDED.substitute_hint_vi;
INSERT INTO recipe_required_tags (recipe_id, tag_id, quantity_hint_vi, is_safety_critical, substitute_hint_vi)
VALUES ('khung_ba_lo_cang_da_chien_tre', 'day_leo_deo', '3–4 sợi dây mây dẻo gia cố mối ráp', false, NULL)
ON CONFLICT (recipe_id, tag_id) DO UPDATE SET
  quantity_hint_vi = EXCLUDED.quantity_hint_vi,
  is_safety_critical = EXCLUDED.is_safety_critical,
  substitute_hint_vi = EXCLUDED.substitute_hint_vi;
INSERT INTO recipe_required_tags (recipe_id, tag_id, quantity_hint_vi, is_safety_critical, substitute_hint_vi)
VALUES ('moi_noi_quan_day_gia_co_nhua', 'xo_soi_ben_dai', '1 bó sợi mảnh dài 1–1.5 m', false, NULL)
ON CONFLICT (recipe_id, tag_id) DO UPDATE SET
  quantity_hint_vi = EXCLUDED.quantity_hint_vi,
  is_safety_critical = EXCLUDED.is_safety_critical,
  substitute_hint_vi = EXCLUDED.substitute_hint_vi;
INSERT INTO recipe_required_tags (recipe_id, tag_id, quantity_hint_vi, is_safety_critical, substitute_hint_vi)
VALUES ('moi_noi_quan_day_gia_co_nhua', 'nhua_chong_tham', '2–3 mẩu nhựa thông/dầu rái khô', false, NULL)
ON CONFLICT (recipe_id, tag_id) DO UPDATE SET
  quantity_hint_vi = EXCLUDED.quantity_hint_vi,
  is_safety_critical = EXCLUDED.is_safety_critical,
  substitute_hint_vi = EXCLUDED.substitute_hint_vi;
INSERT INTO recipe_required_tags (recipe_id, tag_id, quantity_hint_vi, is_safety_critical, substitute_hint_vi)
VALUES ('mai_che_nghieng_lean_to_lop_la', 'la_ban_to_che_mua', '20–40 tàu lá lớn tươi không rách', false, NULL)
ON CONFLICT (recipe_id, tag_id) DO UPDATE SET
  quantity_hint_vi = EXCLUDED.quantity_hint_vi,
  is_safety_critical = EXCLUDED.is_safety_critical,
  substitute_hint_vi = EXCLUDED.substitute_hint_vi;
INSERT INTO recipe_required_tags (recipe_id, tag_id, quantity_hint_vi, is_safety_critical, substitute_hint_vi)
VALUES ('mai_che_nghieng_lean_to_lop_la', 'day_leo_deo', '6–8 sợi dài để buộc khung xà ngang', false, NULL)
ON CONFLICT (recipe_id, tag_id) DO UPDATE SET
  quantity_hint_vi = EXCLUDED.quantity_hint_vi,
  is_safety_critical = EXCLUDED.is_safety_critical,
  substitute_hint_vi = EXCLUDED.substitute_hint_vi;
INSERT INTO recipe_required_tags (recipe_id, tag_id, quantity_hint_vi, is_safety_critical, substitute_hint_vi)
VALUES ('dem_cach_nhiet_chong_am_mat_dat', 'xo_kho_de_chay', '3–4 ôm lớn cỏ khô/xơ rụng sạch', false, NULL)
ON CONFLICT (recipe_id, tag_id) DO UPDATE SET
  quantity_hint_vi = EXCLUDED.quantity_hint_vi,
  is_safety_critical = EXCLUDED.is_safety_critical,
  substitute_hint_vi = EXCLUDED.substitute_hint_vi;
INSERT INTO recipe_required_tags (recipe_id, tag_id, quantity_hint_vi, is_safety_critical, substitute_hint_vi)
VALUES ('dem_cach_nhiet_chong_am_mat_dat', 'la_ban_to_che_mua', '6–8 tàu lá rộng làm lớp ngăn ẩm đáy', false, NULL)
ON CONFLICT (recipe_id, tag_id) DO UPDATE SET
  quantity_hint_vi = EXCLUDED.quantity_hint_vi,
  is_safety_critical = EXCLUDED.is_safety_critical,
  substitute_hint_vi = EXCLUDED.substitute_hint_vi;
INSERT INTO recipe_required_tags (recipe_id, tag_id, quantity_hint_vi, is_safety_critical, substitute_hint_vi)
VALUES ('cang_bat_chu_a_chong_bao', 'go_kho_nhom_lua', '4–6 cành gỗ cứng làm cọc lều', false, NULL)
ON CONFLICT (recipe_id, tag_id) DO UPDATE SET
  quantity_hint_vi = EXCLUDED.quantity_hint_vi,
  is_safety_critical = EXCLUDED.is_safety_critical,
  substitute_hint_vi = EXCLUDED.substitute_hint_vi;
INSERT INTO recipe_required_tags (recipe_id, tag_id, quantity_hint_vi, is_safety_critical, substitute_hint_vi)
VALUES ('keo_nhua_cay_bot_than_chong_tham', 'nhua_chong_tham', '3 phần (khoảng 1 nắm tay nhựa khô)', false, NULL)
ON CONFLICT (recipe_id, tag_id) DO UPDATE SET
  quantity_hint_vi = EXCLUDED.quantity_hint_vi,
  is_safety_critical = EXCLUDED.is_safety_critical,
  substitute_hint_vi = EXCLUDED.substitute_hint_vi;
INSERT INTO recipe_required_tags (recipe_id, tag_id, quantity_hint_vi, is_safety_critical, substitute_hint_vi)
VALUES ('keo_nhua_cay_bot_than_chong_tham', 'than_hoat_tinh_loc', '1 phần bột than củi sạch nghiền mịn', false, NULL)
ON CONFLICT (recipe_id, tag_id) DO UPDATE SET
  quantity_hint_vi = EXCLUDED.quantity_hint_vi,
  is_safety_critical = EXCLUDED.is_safety_critical,
  substitute_hint_vi = EXCLUDED.substitute_hint_vi;
INSERT INTO recipe_required_tags (recipe_id, tag_id, quantity_hint_vi, is_safety_critical, substitute_hint_vi)
VALUES ('vach_chan_gio_phan_xa_nhiet', 'go_kho_nhom_lua', '5–7 thanh gỗ/cành thẳng cỡ cổ tay', false, NULL)
ON CONFLICT (recipe_id, tag_id) DO UPDATE SET
  quantity_hint_vi = EXCLUDED.quantity_hint_vi,
  is_safety_critical = EXCLUDED.is_safety_critical,
  substitute_hint_vi = EXCLUDED.substitute_hint_vi;
INSERT INTO recipe_required_tags (recipe_id, tag_id, quantity_hint_vi, is_safety_critical, substitute_hint_vi)
VALUES ('vach_chan_gio_phan_xa_nhiet', 'ong_tre_nua', 'Có thể xen kẽ tre ĐÃ THÔNG ĐỐT làm vách gió', false, NULL)
ON CONFLICT (recipe_id, tag_id) DO UPDATE SET
  quantity_hint_vi = EXCLUDED.quantity_hint_vi,
  is_safety_critical = EXCLUDED.is_safety_critical,
  substitute_hint_vi = EXCLUDED.substitute_hint_vi;
INSERT INTO recipe_required_tags (recipe_id, tag_id, quantity_hint_vi, is_safety_critical, substitute_hint_vi)
VALUES ('tam_che_mua_ba_lo_khan_cap_la_lon', 'la_ban_to_che_mua', '2–3 tàu lá lớn tươi', false, NULL)
ON CONFLICT (recipe_id, tag_id) DO UPDATE SET
  quantity_hint_vi = EXCLUDED.quantity_hint_vi,
  is_safety_critical = EXCLUDED.is_safety_critical,
  substitute_hint_vi = EXCLUDED.substitute_hint_vi;
INSERT INTO recipe_required_tags (recipe_id, tag_id, quantity_hint_vi, is_safety_critical, substitute_hint_vi)
VALUES ('tam_che_mua_ba_lo_khan_cap_la_lon', 'day_leo_deo', '1–2 sợi mảnh buộc giữ nhẹ quanh ba lô', false, NULL)
ON CONFLICT (recipe_id, tag_id) DO UPDATE SET
  quantity_hint_vi = EXCLUDED.quantity_hint_vi,
  is_safety_critical = EXCLUDED.is_safety_critical,
  substitute_hint_vi = EXCLUDED.substitute_hint_vi;
INSERT INTO recipe_required_tags (recipe_id, tag_id, quantity_hint_vi, is_safety_critical, substitute_hint_vi)
VALUES ('bo_thao_moc_hun_khoi_xua_muoi', 'khoi_thao_moc_xua_muoi', '1 bó lá thảo mộc thơm không độc cỡ cổ tay', false, NULL)
ON CONFLICT (recipe_id, tag_id) DO UPDATE SET
  quantity_hint_vi = EXCLUDED.quantity_hint_vi,
  is_safety_critical = EXCLUDED.is_safety_critical,
  substitute_hint_vi = EXCLUDED.substitute_hint_vi;
INSERT INTO recipe_required_tags (recipe_id, tag_id, quantity_hint_vi, is_safety_critical, substitute_hint_vi)
VALUES ('bo_thao_moc_hun_khoi_xua_muoi', 'xo_kho_de_chay', '1 nhúm nhỏ đặt làm lõi giữ cháy', false, NULL)
ON CONFLICT (recipe_id, tag_id) DO UPDATE SET
  quantity_hint_vi = EXCLUDED.quantity_hint_vi,
  is_safety_critical = EXCLUDED.is_safety_critical,
  substitute_hint_vi = EXCLUDED.substitute_hint_vi;
INSERT INTO recipe_required_tags (recipe_id, tag_id, quantity_hint_vi, is_safety_critical, substitute_hint_vi)
VALUES ('tinh_dau_thao_moc_xat_ong_quan', 'tinh_dau_xua_con_trung', '1 nắm lá sả/tràm gió/bạch đàn/bạc hà tươi', false, NULL)
ON CONFLICT (recipe_id, tag_id) DO UPDATE SET
  quantity_hint_vi = EXCLUDED.quantity_hint_vi,
  is_safety_critical = EXCLUDED.is_safety_critical,
  substitute_hint_vi = EXCLUDED.substitute_hint_vi;
INSERT INTO recipe_required_tags (recipe_id, tag_id, quantity_hint_vi, is_safety_critical, substitute_hint_vi)
VALUES ('o_than_khoi_am_i_duoi_vong', 'khoi_thao_moc_xua_muoi', '1 nắm lá thảo mộc tươi không độc', false, NULL)
ON CONFLICT (recipe_id, tag_id) DO UPDATE SET
  quantity_hint_vi = EXCLUDED.quantity_hint_vi,
  is_safety_critical = EXCLUDED.is_safety_critical,
  substitute_hint_vi = EXCLUDED.substitute_hint_vi;
INSERT INTO recipe_required_tags (recipe_id, tag_id, quantity_hint_vi, is_safety_critical, substitute_hint_vi)
VALUES ('o_than_khoi_am_i_duoi_vong', 'go_kho_nhom_lua', '1 nhúm cành khô tạo nền than nhỏ', false, NULL)
ON CONFLICT (recipe_id, tag_id) DO UPDATE SET
  quantity_hint_vi = EXCLUDED.quantity_hint_vi,
  is_safety_critical = EXCLUDED.is_safety_critical,
  substitute_hint_vi = EXCLUDED.substitute_hint_vi;
INSERT INTO recipe_required_tags (recipe_id, tag_id, quantity_hint_vi, is_safety_critical, substitute_hint_vi)
VALUES ('vanh_dai_tro_than_chong_kien', 'than_hoat_tinh_loc', '1–2 nắm than củi sạch nguội hoàn toàn đập vụn', false, NULL)
ON CONFLICT (recipe_id, tag_id) DO UPDATE SET
  quantity_hint_vi = EXCLUDED.quantity_hint_vi,
  is_safety_critical = EXCLUDED.is_safety_critical,
  substitute_hint_vi = EXCLUDED.substitute_hint_vi;
INSERT INTO recipe_required_tags (recipe_id, tag_id, quantity_hint_vi, is_safety_critical, substitute_hint_vi)
VALUES ('co_rua_ca_inox_xo_soi_cat_suoi', 'xo_soi_ben_dai', '1 búi xơ dừa hoặc xơ vỏ sạch', false, NULL)
ON CONFLICT (recipe_id, tag_id) DO UPDATE SET
  quantity_hint_vi = EXCLUDED.quantity_hint_vi,
  is_safety_critical = EXCLUDED.is_safety_critical,
  substitute_hint_vi = EXCLUDED.substitute_hint_vi;
INSERT INTO recipe_required_tags (recipe_id, tag_id, quantity_hint_vi, is_safety_critical, substitute_hint_vi)
VALUES ('co_rua_ca_inox_xo_soi_cat_suoi', 'cat_soi_loc_tho', '1 nhúm cát suối mịn sạch', false, NULL)
ON CONFLICT (recipe_id, tag_id) DO UPDATE SET
  quantity_hint_vi = EXCLUDED.quantity_hint_vi,
  is_safety_critical = EXCLUDED.is_safety_critical,
  substitute_hint_vi = EXCLUDED.substitute_hint_vi;
INSERT INTO recipe_required_tags (recipe_id, tag_id, quantity_hint_vi, is_safety_critical, substitute_hint_vi)
VALUES ('dua_kep_gap_than_tre_cat', 'ong_tre_nua', '1 đoạn tre già/tươi đủ chẻ 2 nan và 1 thanh dài', false, NULL)
ON CONFLICT (recipe_id, tag_id) DO UPDATE SET
  quantity_hint_vi = EXCLUDED.quantity_hint_vi,
  is_safety_critical = EXCLUDED.is_safety_critical,
  substitute_hint_vi = EXCLUDED.substitute_hint_vi;
INSERT INTO recipe_required_tags (recipe_id, tag_id, quantity_hint_vi, is_safety_critical, substitute_hint_vi)
VALUES ('ong_thoi_lua_tap_trung_oxy_tre', 'ong_tre_nua', '1 đoạn tre/nứa nhỏ dài 45–60 cm', false, NULL)
ON CONFLICT (recipe_id, tag_id) DO UPDATE SET
  quantity_hint_vi = EXCLUDED.quantity_hint_vi,
  is_safety_critical = EXCLUDED.is_safety_critical,
  substitute_hint_vi = EXCLUDED.substitute_hint_vi;
INSERT INTO recipe_required_tags (recipe_id, tag_id, quantity_hint_vi, is_safety_critical, substitute_hint_vi)
VALUES ('muoi_khay_dung_giong_tre_che_doi', 'ong_tre_nua', '1 gióng tre già đường kính rộng còn 2 đốt', false, NULL)
ON CONFLICT (recipe_id, tag_id) DO UPDATE SET
  quantity_hint_vi = EXCLUDED.quantity_hint_vi,
  is_safety_critical = EXCLUDED.is_safety_critical,
  substitute_hint_vi = EXCLUDED.substitute_hint_vi;
INSERT INTO recipe_required_tags (recipe_id, tag_id, quantity_hint_vi, is_safety_critical, substitute_hint_vi)
VALUES ('vi_kep_nuong_tre_tuoi_an_toan', 'ong_tre_nua', '1 đoạn tre tươi sạch dài 60–80 cm + vài nan nhỏ', true, NULL)
ON CONFLICT (recipe_id, tag_id) DO UPDATE SET
  quantity_hint_vi = EXCLUDED.quantity_hint_vi,
  is_safety_critical = EXCLUDED.is_safety_critical,
  substitute_hint_vi = EXCLUDED.substitute_hint_vi;
INSERT INTO recipe_required_tags (recipe_id, tag_id, quantity_hint_vi, is_safety_critical, substitute_hint_vi)
VALUES ('vi_kep_nuong_tre_tuoi_an_toan', 'day_leo_deo', '1–2 sợi mảnh buộc khoá đầu kẹp (hoặc dùng vòng tre tươi)', false, NULL)
ON CONFLICT (recipe_id, tag_id) DO UPDATE SET
  quantity_hint_vi = EXCLUDED.quantity_hint_vi,
  is_safety_critical = EXCLUDED.is_safety_critical,
  substitute_hint_vi = EXCLUDED.substitute_hint_vi;
INSERT INTO recipe_required_tags (recipe_id, tag_id, quantity_hint_vi, is_safety_critical, substitute_hint_vi)
VALUES ('gian_hong_kho_cui_am_canh_bep', 'go_kho_nhom_lua', 'Khung cọc + 1 ôm củi ẩm cần hong khô', false, NULL)
ON CONFLICT (recipe_id, tag_id) DO UPDATE SET
  quantity_hint_vi = EXCLUDED.quantity_hint_vi,
  is_safety_critical = EXCLUDED.is_safety_critical,
  substitute_hint_vi = EXCLUDED.substitute_hint_vi;
INSERT INTO recipe_required_tags (recipe_id, tag_id, quantity_hint_vi, is_safety_critical, substitute_hint_vi)
VALUES ('gian_hong_kho_cui_am_canh_bep', 'xo_kho_de_chay', 'Xơ bùi nhùi cần hong ráo (đặt ở xa lửa hơn củi)', false, NULL)
ON CONFLICT (recipe_id, tag_id) DO UPDATE SET
  quantity_hint_vi = EXCLUDED.quantity_hint_vi,
  is_safety_critical = EXCLUDED.is_safety_critical,
  substitute_hint_vi = EXCLUDED.substitute_hint_vi;
INSERT INTO recipe_required_tags (recipe_id, tag_id, quantity_hint_vi, is_safety_critical, substitute_hint_vi)
VALUES ('dui_duc_vo_go_cung_dong_coc', 'go_kho_nhom_lua', '1 khúc gỗ cứng khô đường kính 6–8 cm', false, NULL)
ON CONFLICT (recipe_id, tag_id) DO UPDATE SET
  quantity_hint_vi = EXCLUDED.quantity_hint_vi,
  is_safety_critical = EXCLUDED.is_safety_critical,
  substitute_hint_vi = EXCLUDED.substitute_hint_vi;
INSERT INTO recipe_required_tags (recipe_id, tag_id, quantity_hint_vi, is_safety_critical, substitute_hint_vi)
VALUES ('thit_ca_cuon_la_lot_nuong_than', 'la_goi_nuong_an_toan', '10–15 lá lốt bánh tẻ tươi sạch', true, 'Có thể bọc lót bằng lá sen hoặc lá dứa sạch để nướng vùi tro (không thay thế hương vị lá lốt đặc trưng).')
ON CONFLICT (recipe_id, tag_id) DO UPDATE SET
  quantity_hint_vi = EXCLUDED.quantity_hint_vi,
  is_safety_critical = EXCLUDED.is_safety_critical,
  substitute_hint_vi = EXCLUDED.substitute_hint_vi;
INSERT INTO recipe_required_tags (recipe_id, tag_id, quantity_hint_vi, is_safety_critical, substitute_hint_vi)
VALUES ('thit_ca_cuon_la_lot_nuong_than', 'gia_vi_thom_an_toan', '1–2 củ sả tươi, 1 nhánh nhỏ gừng (thêm ít hẹ nếu có)', true, 'Phải đạt độ tin cậy >= 0.85 và hoàn tất checklist 3 bước cho từng loài gia vị.')
ON CONFLICT (recipe_id, tag_id) DO UPDATE SET
  quantity_hint_vi = EXCLUDED.quantity_hint_vi,
  is_safety_critical = EXCLUDED.is_safety_critical,
  substitute_hint_vi = EXCLUDED.substitute_hint_vi;
INSERT INTO recipe_required_tags (recipe_id, tag_id, quantity_hint_vi, is_safety_critical, substitute_hint_vi)
VALUES ('thit_ca_cuon_la_lot_nuong_than', 'ong_tre_nua', '1 đoạn tre tươi sạch chẻ đôi làm kẹp nướng', false, 'Có thể nướng trên phiến đá sạch đã hơ khô ráo nếu thiếu tre.')
ON CONFLICT (recipe_id, tag_id) DO UPDATE SET
  quantity_hint_vi = EXCLUDED.quantity_hint_vi,
  is_safety_critical = EXCLUDED.is_safety_critical,
  substitute_hint_vi = EXCLUDED.substitute_hint_vi;
INSERT INTO recipe_required_tags (recipe_id, tag_id, quantity_hint_vi, is_safety_critical, substitute_hint_vi)
VALUES ('ca_uop_sa_gung_goi_la_nuong_tro', 'la_goi_nuong_an_toan', '2–3 tàu lá sen sạch (hoặc 8–10 lá lốt lót trong)', true, 'Trong catalog Phase 1, lá chuối rừng thuộc craft_only; ưu tiên lớp lót trực tiếp bằng lá sen/lá dứa/lá lốt thuộc safe_whitelist.')
ON CONFLICT (recipe_id, tag_id) DO UPDATE SET
  quantity_hint_vi = EXCLUDED.quantity_hint_vi,
  is_safety_critical = EXCLUDED.is_safety_critical,
  substitute_hint_vi = EXCLUDED.substitute_hint_vi;
INSERT INTO recipe_required_tags (recipe_id, tag_id, quantity_hint_vi, is_safety_critical, substitute_hint_vi)
VALUES ('ca_uop_sa_gung_goi_la_nuong_tro', 'gia_vi_thom_an_toan', '2 củ sả đập dập + 1 nhánh gừng tươi (tuỳ chọn ít vỏ mắc khén)', true, 'Có thể thêm ngò gai thái nhỏ sau khi cá chín để tăng hương khử tanh.')
ON CONFLICT (recipe_id, tag_id) DO UPDATE SET
  quantity_hint_vi = EXCLUDED.quantity_hint_vi,
  is_safety_critical = EXCLUDED.is_safety_critical,
  substitute_hint_vi = EXCLUDED.substitute_hint_vi;
INSERT INTO recipe_required_tags (recipe_id, tag_id, quantity_hint_vi, is_safety_critical, substitute_hint_vi)
VALUES ('ca_uop_sa_gung_goi_la_nuong_tro', 'go_kho_nhom_lua', '1 bó củi gỗ cứng khô không nhựa độc tạo than & tro ấm', false, 'Thu gom cành khô rụng tự nhiên; tránh cành có mủ trắng sữa.')
ON CONFLICT (recipe_id, tag_id) DO UPDATE SET
  quantity_hint_vi = EXCLUDED.quantity_hint_vi,
  is_safety_critical = EXCLUDED.is_safety_critical,
  substitute_hint_vi = EXCLUDED.substitute_hint_vi;
INSERT INTO recipe_required_tags (recipe_id, tag_id, quantity_hint_vi, is_safety_critical, substitute_hint_vi)
VALUES ('com_lam_ong_tre_la_dua_thom', 'gia_vi_thom_an_toan', '2–3 lá dứa thơm tươi (rửa sạch, vò nhẹ dậy hương)', true, 'Bắt buộc thuộc whitelist và hoàn tất checklist 3 bước (confidence >= 0.85 khi quét).')
ON CONFLICT (recipe_id, tag_id) DO UPDATE SET
  quantity_hint_vi = EXCLUDED.quantity_hint_vi,
  is_safety_critical = EXCLUDED.is_safety_critical,
  substitute_hint_vi = EXCLUDED.substitute_hint_vi;
INSERT INTO recipe_required_tags (recipe_id, tag_id, quantity_hint_vi, is_safety_critical, substitute_hint_vi)
VALUES ('com_lam_ong_tre_la_dua_thom', 'la_goi_nuong_an_toan', '1 lá dứa hoặc mảnh lá sen sạch làm nút đậy thoáng hơi', true, 'Không thay bằng lá không rõ danh tính hoặc lá có nhựa trắng/ngứa.')
ON CONFLICT (recipe_id, tag_id) DO UPDATE SET
  quantity_hint_vi = EXCLUDED.quantity_hint_vi,
  is_safety_critical = EXCLUDED.is_safety_critical,
  substitute_hint_vi = EXCLUDED.substitute_hint_vi;
INSERT INTO recipe_required_tags (recipe_id, tag_id, quantity_hint_vi, is_safety_critical, substitute_hint_vi)
VALUES ('com_lam_ong_tre_la_dua_thom', 'ong_tre_nua', '1 gióng tre/nứa tươi dài ~30–40 cm, đường kính 4–6 cm, còn 1 mắt đáy', false, 'Nếu không có ống tre tươi sạch, nấu cơm trực tiếp trong ca inox với lá dứa.')
ON CONFLICT (recipe_id, tag_id) DO UPDATE SET
  quantity_hint_vi = EXCLUDED.quantity_hint_vi,
  is_safety_critical = EXCLUDED.is_safety_critical,
  substitute_hint_vi = EXCLUDED.substitute_hint_vi;
INSERT INTO recipe_required_tags (recipe_id, tag_id, quantity_hint_vi, is_safety_critical, substitute_hint_vi)
VALUES ('muoi_cham_mac_khen_mang_tang_nuong', 'gia_vi_thom_an_toan', 'Ít vỏ quả mắc khén, quả màng tang, 1–2 lá chanh chúc và 2–3 lá ngò gai', true, 'Bắt buộc độ tin cậy >= 0.85 và checklist 3 bước cho TỪNG loại gia vị trước khi trộn chung.')
ON CONFLICT (recipe_id, tag_id) DO UPDATE SET
  quantity_hint_vi = EXCLUDED.quantity_hint_vi,
  is_safety_critical = EXCLUDED.is_safety_critical,
  substitute_hint_vi = EXCLUDED.substitute_hint_vi;
INSERT INTO recipe_required_tags (recipe_id, tag_id, quantity_hint_vi, is_safety_critical, substitute_hint_vi)
VALUES ('canh_chua_da_ngoai_khu_tanh_ca_inox', 'vi_chua_tu_nhien_an_toan', '2–3 múi cơm me chín, hoặc 1 quả khế chua nhỏ, hoặc 3–4 đài bụp giấm đỏ', true, 'Ưu tiên me/bụp giấm khi trong nhóm có người tiền sử bệnh thận (tránh khế).')
ON CONFLICT (recipe_id, tag_id) DO UPDATE SET
  quantity_hint_vi = EXCLUDED.quantity_hint_vi,
  is_safety_critical = EXCLUDED.is_safety_critical,
  substitute_hint_vi = EXCLUDED.substitute_hint_vi;
INSERT INTO recipe_required_tags (recipe_id, tag_id, quantity_hint_vi, is_safety_critical, substitute_hint_vi)
VALUES ('canh_chua_da_ngoai_khu_tanh_ca_inox', 'gia_vi_thom_an_toan', '1–2 củ sả đập dập + 3–4 lá ngò gai (tuỳ chọn ít rau má/diếp cá nấu chín)', true, 'Phải đạt độ tin cậy >= 0.85 và hoàn tất checklist 3 bước cho từng nguyên liệu.')
ON CONFLICT (recipe_id, tag_id) DO UPDATE SET
  quantity_hint_vi = EXCLUDED.quantity_hint_vi,
  is_safety_critical = EXCLUDED.is_safety_critical,
  substitute_hint_vi = EXCLUDED.substitute_hint_vi;
INSERT INTO recipe_required_tags (recipe_id, tag_id, quantity_hint_vi, is_safety_critical, substitute_hint_vi)
VALUES ('tra_sa_gung_que_am_nguoi_mua_rung', 'gia_vi_thom_an_toan', '1 củ sả, 4–5 lát gừng tươi, 1 mảnh nhỏ vỏ quế (~2–3 cm) và tuỳ chọn 1 lá chanh chúc', true, 'Có thể chỉ dùng sả + gừng nếu không tìm thấy vỏ quế hoặc lá chanh chúc đạt chuẩn whitelist.')
ON CONFLICT (recipe_id, tag_id) DO UPDATE SET
  quantity_hint_vi = EXCLUDED.quantity_hint_vi,
  is_safety_critical = EXCLUDED.is_safety_critical,
  substitute_hint_vi = EXCLUDED.substitute_hint_vi;
INSERT INTO recipe_required_tags (recipe_id, tag_id, quantity_hint_vi, is_safety_critical, substitute_hint_vi)
VALUES ('tra_sa_gung_que_am_nguoi_mua_rung', 'go_kho_nhom_lua', '1 bó củi khô nhỏ (ưu tiên lõi cành khô sau mưa)', false, 'Tìm củi khô kẹt dưới tán rậm hoặc chẻ bỏ lớp vỏ ướt bên ngoài.')
ON CONFLICT (recipe_id, tag_id) DO UPDATE SET
  quantity_hint_vi = EXCLUDED.quantity_hint_vi,
  is_safety_critical = EXCLUDED.is_safety_critical,
  substitute_hint_vi = EXCLUDED.substitute_hint_vi;
INSERT INTO recipe_required_tags (recipe_id, tag_id, quantity_hint_vi, is_safety_critical, substitute_hint_vi)
VALUES ('nuoc_ham_tia_to_gung_he_am_bung', 'gia_vi_thom_an_toan', '5–6 lá tía tô, 3–4 lát gừng tươi, 3–4 nhánh hẹ lá', true, 'Nếu thiếu hẹ, chỉ hãm tía tô + gừng (tuyệt đối không thay bằng cỏ lá dải lạ).')
ON CONFLICT (recipe_id, tag_id) DO UPDATE SET
  quantity_hint_vi = EXCLUDED.quantity_hint_vi,
  is_safety_critical = EXCLUDED.is_safety_critical,
  substitute_hint_vi = EXCLUDED.substitute_hint_vi;
INSERT INTO recipe_required_tags (recipe_id, tag_id, quantity_hint_vi, is_safety_critical, substitute_hint_vi)
VALUES ('thit_xien_sa_uop_rieng_nghe_nuong', 'gia_vi_thom_an_toan', '4–6 thân sả cứng (làm xiên) + 1 nhánh riềng + 1/2 củ nghệ tươi', true, 'Nếu thiếu riềng hoặc nghệ, có thể ướp sả + gừng nhưng giữ thân sả làm xiên an toàn.')
ON CONFLICT (recipe_id, tag_id) DO UPDATE SET
  quantity_hint_vi = EXCLUDED.quantity_hint_vi,
  is_safety_critical = EXCLUDED.is_safety_critical,
  substitute_hint_vi = EXCLUDED.substitute_hint_vi;
INSERT INTO recipe_required_tags (recipe_id, tag_id, quantity_hint_vi, is_safety_critical, substitute_hint_vi)
VALUES ('thit_xien_sa_uop_rieng_nghe_nuong', 'go_kho_nhom_lua', '1 bó củi gỗ cứng khô không nhựa độc tạo lớp than bền nhiệt', false, 'Chọn cành rụng khô tự nhiên, không mủ trắng khi bẻ.')
ON CONFLICT (recipe_id, tag_id) DO UPDATE SET
  quantity_hint_vi = EXCLUDED.quantity_hint_vi,
  is_safety_critical = EXCLUDED.is_safety_critical,
  substitute_hint_vi = EXCLUDED.substitute_hint_vi;
INSERT INTO recipe_required_tags (recipe_id, tag_id, quantity_hint_vi, is_safety_critical, substitute_hint_vi)
VALUES ('ga_ca_hap_la_chanh_hung_que_ca_inox', 'gia_vi_thom_an_toan', '2 củ sả lót đáy, 2 lá chanh chúc, 4–5 lá húng quế (hoặc 2–3 lá hương nhu trắng)', true, 'Phải đạt độ tin cậy >= 0.85 và hoàn tất checklist 3 bước cho từng loài.')
ON CONFLICT (recipe_id, tag_id) DO UPDATE SET
  quantity_hint_vi = EXCLUDED.quantity_hint_vi,
  is_safety_critical = EXCLUDED.is_safety_critical,
  substitute_hint_vi = EXCLUDED.substitute_hint_vi;
INSERT INTO recipe_required_tags (recipe_id, tag_id, quantity_hint_vi, is_safety_critical, substitute_hint_vi)
VALUES ('nuoc_thao_moc_chua_thanh_bu_nuoc', 'vi_chua_tu_nhien_an_toan', '3–4 đài hoa bụp giấm đỏ (ưu tiên) hoặc 2 lát khế chín/ít cơm me', true, 'Luôn ưu tiên bụp giấm/me thay khế khi chưa rõ tiền sử chức năng thận của người dùng.')
ON CONFLICT (recipe_id, tag_id) DO UPDATE SET
  quantity_hint_vi = EXCLUDED.quantity_hint_vi,
  is_safety_critical = EXCLUDED.is_safety_critical,
  substitute_hint_vi = EXCLUDED.substitute_hint_vi;
INSERT INTO recipe_required_tags (recipe_id, tag_id, quantity_hint_vi, is_safety_critical, substitute_hint_vi)
VALUES ('nuoc_thao_moc_chua_thanh_bu_nuoc', 'gia_vi_thom_an_toan', '1–2 lá dứa thơm mép trơn + 3–4 lá bạc hà nam tươi', true, 'Nếu thiếu bạc hà nam, chỉ hãm bụp giấm + lá dứa thơm (không thay bằng cỏ dại thân vuông lạ).')
ON CONFLICT (recipe_id, tag_id) DO UPDATE SET
  quantity_hint_vi = EXCLUDED.quantity_hint_vi,
  is_safety_critical = EXCLUDED.is_safety_critical,
  substitute_hint_vi = EXCLUDED.substitute_hint_vi;

-- 4. entry_region_availability (464 curated baseline rows)
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('cymbopogon_citratus', 'tay_bac', 'grid_22p25_103p75', 'ven_duong_bui_ram', 'all', 0.810, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('cymbopogon_citratus', 'dong_bac', 'grid_21p50_105p75', 'ven_duong_bui_ram', 'all', 0.810, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('cymbopogon_citratus', 'bac_trung_bo_truong_son', 'grid_18p50_105p50', 'ven_duong_bui_ram', 'all', 0.810, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('cymbopogon_citratus', 'tay_nguyen', 'grid_11p75_108p25', 'ven_duong_bui_ram', 'all', 0.930, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('cymbopogon_citratus', 'dong_nam_bo', 'grid_11p25_107p25', 'ven_duong_bui_ram', 'all', 0.930, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('cymbopogon_citratus', 'ngap_man_tram_nam_bo', 'grid_09p25_105p00', 'ven_duong_bui_ram', 'all', 0.810, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('piper_sarmentosum', 'tay_bac', 'grid_22p25_103p75', 'ven_suoi_am', 'all', 0.900, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('piper_sarmentosum', 'dong_bac', 'grid_21p50_105p75', 'ven_suoi_am', 'all', 0.780, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('piper_sarmentosum', 'bac_trung_bo_truong_son', 'grid_18p50_105p50', 'ven_suoi_am', 'all', 0.780, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('piper_sarmentosum', 'tay_nguyen', 'grid_11p75_108p25', 'ven_suoi_am', 'all', 0.780, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('piper_sarmentosum', 'dong_nam_bo', 'grid_11p25_107p25', 'ven_suoi_am', 'all', 0.900, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('piper_sarmentosum', 'ngap_man_tram_nam_bo', 'grid_09p25_105p00', 'ven_suoi_am', 'all', 0.900, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('perilla_frutescens', 'tay_bac', 'grid_22p25_103p75', 'ven_duong_bui_ram', 'all', 0.860, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('perilla_frutescens', 'dong_bac', 'grid_21p50_105p75', 'ven_duong_bui_ram', 'all', 0.860, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('perilla_frutescens', 'bac_trung_bo_truong_son', 'grid_18p50_105p50', 'ven_duong_bui_ram', 'all', 0.740, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('perilla_frutescens', 'tay_nguyen', 'grid_11p75_108p25', 'ven_duong_bui_ram', 'all', 0.740, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('perilla_frutescens', 'dong_nam_bo', 'grid_11p25_107p25', 'ven_duong_bui_ram', 'all', 0.740, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('zingiber_officinale', 'tay_bac', 'grid_22p25_103p75', 'rung_thu_sinh', 'all', 0.830, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('zingiber_officinale', 'dong_bac', 'grid_21p50_105p75', 'rung_thu_sinh', 'all', 0.710, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('zingiber_officinale', 'bac_trung_bo_truong_son', 'grid_18p50_105p50', 'rung_thu_sinh', 'all', 0.710, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('zingiber_officinale', 'tay_nguyen', 'grid_11p75_108p25', 'rung_thu_sinh', 'all', 0.830, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('zingiber_officinale', 'dong_nam_bo', 'grid_11p25_107p25', 'rung_thu_sinh', 'all', 0.710, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('litsea_cubeba', 'tay_bac', 'grid_22p25_103p75', 'rung_thu_sinh', 'dry', 0.690, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('litsea_cubeba', 'tay_bac', 'grid_22p25_103p75', 'rung_thu_sinh', 'wet', 0.860, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('litsea_cubeba', 'dong_bac', 'grid_21p50_105p75', 'rung_thu_sinh', 'dry', 0.690, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('litsea_cubeba', 'dong_bac', 'grid_21p50_105p75', 'rung_thu_sinh', 'wet', 0.860, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('litsea_cubeba', 'bac_trung_bo_truong_son', 'grid_18p50_105p50', 'rung_thu_sinh', 'dry', 0.590, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('litsea_cubeba', 'bac_trung_bo_truong_son', 'grid_18p50_105p50', 'rung_thu_sinh', 'wet', 0.770, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('litsea_cubeba', 'tay_nguyen', 'grid_11p75_108p25', 'rung_thu_sinh', 'dry', 0.690, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('litsea_cubeba', 'tay_nguyen', 'grid_11p75_108p25', 'rung_thu_sinh', 'wet', 0.860, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('eryngium_foetidum', 'tay_bac', 'grid_22p25_103p75', 'ven_suoi_am', 'all', 0.880, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('eryngium_foetidum', 'dong_bac', 'grid_21p50_105p75', 'ven_suoi_am', 'all', 0.760, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('eryngium_foetidum', 'bac_trung_bo_truong_son', 'grid_18p50_105p50', 'ven_suoi_am', 'all', 0.760, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('eryngium_foetidum', 'tay_nguyen', 'grid_11p75_108p25', 'ven_suoi_am', 'all', 0.880, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('eryngium_foetidum', 'dong_nam_bo', 'grid_11p25_107p25', 'ven_suoi_am', 'all', 0.880, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('eryngium_foetidum', 'ngap_man_tram_nam_bo', 'grid_09p25_105p00', 'ven_suoi_am', 'all', 0.760, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('melaleuca_cajuputi', 'bac_trung_bo_truong_son', 'grid_18p50_105p50', 'rung_tram_ngap_nuoc', 'dry', 0.840, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('melaleuca_cajuputi', 'bac_trung_bo_truong_son', 'grid_18p50_105p50', 'rung_tram_ngap_nuoc', 'wet', 0.630, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('melaleuca_cajuputi', 'dong_nam_bo', 'grid_11p25_107p25', 'rung_tram_ngap_nuoc', 'dry', 0.840, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('melaleuca_cajuputi', 'dong_nam_bo', 'grid_11p25_107p25', 'rung_tram_ngap_nuoc', 'wet', 0.630, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('melaleuca_cajuputi', 'ngap_man_tram_nam_bo', 'grid_09p25_105p00', 'rung_tram_ngap_nuoc', 'dry', 0.940, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('melaleuca_cajuputi', 'ngap_man_tram_nam_bo', 'grid_09p25_105p00', 'rung_tram_ngap_nuoc', 'wet', 0.720, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('bambusa_blumeana', 'tay_bac', 'grid_22p25_103p75', 'rung_tre_nua', 'all', 0.840, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('bambusa_blumeana', 'dong_bac', 'grid_21p50_105p75', 'rung_tre_nua', 'all', 0.840, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('bambusa_blumeana', 'bac_trung_bo_truong_son', 'grid_18p50_105p50', 'rung_tre_nua', 'all', 0.950, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('bambusa_blumeana', 'tay_nguyen', 'grid_11p75_108p25', 'rung_tre_nua', 'all', 0.950, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('bambusa_blumeana', 'dong_nam_bo', 'grid_11p25_107p25', 'rung_tre_nua', 'all', 0.950, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('bambusa_blumeana', 'ngap_man_tram_nam_bo', 'grid_09p25_105p00', 'rung_tre_nua', 'all', 0.840, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('cocos_nucifera', 'bac_trung_bo_truong_son', 'grid_18p50_105p50', 'rung_ngap_man', 'all', 0.780, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('cocos_nucifera', 'dong_nam_bo', 'grid_11p25_107p25', 'rung_ngap_man', 'all', 0.900, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('cocos_nucifera', 'ngap_man_tram_nam_bo', 'grid_09p25_105p00', 'rung_ngap_man', 'all', 0.900, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('pinus_kesiya', 'tay_bac', 'grid_22p25_103p75', 'rung_thong_cao_nguyen', 'dry', 0.860, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('pinus_kesiya', 'tay_bac', 'grid_22p25_103p75', 'rung_thong_cao_nguyen', 'wet', 0.610, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('pinus_kesiya', 'dong_bac', 'grid_21p50_105p75', 'rung_thong_cao_nguyen', 'dry', 0.860, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('pinus_kesiya', 'dong_bac', 'grid_21p50_105p75', 'rung_thong_cao_nguyen', 'wet', 0.610, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('pinus_kesiya', 'tay_nguyen', 'grid_11p75_108p25', 'rung_thong_cao_nguyen', 'dry', 0.950, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('pinus_kesiya', 'tay_nguyen', 'grid_11p75_108p25', 'rung_thong_cao_nguyen', 'wet', 0.700, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('imperata_cylindrica', 'tay_bac', 'grid_22p25_103p75', 'doi_co_tranh', 'dry', 0.950, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('imperata_cylindrica', 'tay_bac', 'grid_22p25_103p75', 'doi_co_tranh', 'wet', 0.620, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('imperata_cylindrica', 'dong_bac', 'grid_21p50_105p75', 'doi_co_tranh', 'dry', 0.850, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('imperata_cylindrica', 'dong_bac', 'grid_21p50_105p75', 'doi_co_tranh', 'wet', 0.530, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('imperata_cylindrica', 'bac_trung_bo_truong_son', 'grid_18p50_105p50', 'doi_co_tranh', 'dry', 0.950, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('imperata_cylindrica', 'bac_trung_bo_truong_son', 'grid_18p50_105p50', 'doi_co_tranh', 'wet', 0.620, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('imperata_cylindrica', 'tay_nguyen', 'grid_11p75_108p25', 'doi_co_tranh', 'dry', 0.950, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('imperata_cylindrica', 'tay_nguyen', 'grid_11p75_108p25', 'doi_co_tranh', 'wet', 0.620, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('imperata_cylindrica', 'dong_nam_bo', 'grid_11p25_107p25', 'doi_co_tranh', 'dry', 0.850, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('imperata_cylindrica', 'dong_nam_bo', 'grid_11p25_107p25', 'doi_co_tranh', 'wet', 0.530, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('imperata_cylindrica', 'ngap_man_tram_nam_bo', 'grid_09p25_105p00', 'doi_co_tranh', 'dry', 0.850, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('imperata_cylindrica', 'ngap_man_tram_nam_bo', 'grid_09p25_105p00', 'doi_co_tranh', 'wet', 0.530, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('musa_balbisiana', 'tay_bac', 'grid_22p25_103p75', 'ven_suoi_am', 'all', 0.930, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('musa_balbisiana', 'dong_bac', 'grid_21p50_105p75', 'ven_suoi_am', 'all', 0.810, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('musa_balbisiana', 'bac_trung_bo_truong_son', 'grid_18p50_105p50', 'ven_suoi_am', 'all', 0.930, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('musa_balbisiana', 'tay_nguyen', 'grid_11p75_108p25', 'ven_suoi_am', 'all', 0.930, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('musa_balbisiana', 'dong_nam_bo', 'grid_11p25_107p25', 'ven_suoi_am', 'all', 0.810, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('caryota_mitis', 'tay_bac', 'grid_22p25_103p75', 'ven_suoi_am', 'dry', 0.740, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('caryota_mitis', 'tay_bac', 'grid_22p25_103p75', 'ven_suoi_am', 'wet', 0.500, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('caryota_mitis', 'dong_bac', 'grid_21p50_105p75', 'ven_suoi_am', 'dry', 0.740, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('caryota_mitis', 'dong_bac', 'grid_21p50_105p75', 'ven_suoi_am', 'wet', 0.500, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('caryota_mitis', 'bac_trung_bo_truong_son', 'grid_18p50_105p50', 'ven_suoi_am', 'dry', 0.740, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('caryota_mitis', 'bac_trung_bo_truong_son', 'grid_18p50_105p50', 'ven_suoi_am', 'wet', 0.500, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('caryota_mitis', 'tay_nguyen', 'grid_11p75_108p25', 'ven_suoi_am', 'dry', 0.740, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('caryota_mitis', 'tay_nguyen', 'grid_11p75_108p25', 'ven_suoi_am', 'wet', 0.500, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('caryota_mitis', 'dong_nam_bo', 'grid_11p25_107p25', 'ven_suoi_am', 'dry', 0.740, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('caryota_mitis', 'dong_nam_bo', 'grid_11p25_107p25', 'ven_suoi_am', 'wet', 0.500, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('caryota_mitis', 'ngap_man_tram_nam_bo', 'grid_09p25_105p00', 'ven_suoi_am', 'dry', 0.740, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('caryota_mitis', 'ngap_man_tram_nam_bo', 'grid_09p25_105p00', 'ven_suoi_am', 'wet', 0.500, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('alocasia_odora', 'tay_bac', 'grid_22p25_103p75', 'ven_suoi_am', 'all', 0.920, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('alocasia_odora', 'dong_bac', 'grid_21p50_105p75', 'ven_suoi_am', 'all', 0.800, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('alocasia_odora', 'bac_trung_bo_truong_son', 'grid_18p50_105p50', 'ven_suoi_am', 'all', 0.920, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('alocasia_odora', 'tay_nguyen', 'grid_11p75_108p25', 'ven_suoi_am', 'all', 0.800, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('alocasia_odora', 'dong_nam_bo', 'grid_11p25_107p25', 'ven_suoi_am', 'all', 0.800, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('alocasia_odora', 'ngap_man_tram_nam_bo', 'grid_09p25_105p00', 'ven_suoi_am', 'all', 0.800, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('nypa_fruticans', 'bac_trung_bo_truong_son', 'grid_18p50_105p50', 'rung_ngap_man', 'all', 0.760, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('nypa_fruticans', 'dong_nam_bo', 'grid_11p25_107p25', 'rung_ngap_man', 'all', 0.760, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('nypa_fruticans', 'ngap_man_tram_nam_bo', 'grid_09p25_105p00', 'rung_ngap_man', 'all', 0.880, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('artocarpus_heterophyllus', 'tay_bac', 'grid_22p25_103p75', 'rung_thu_sinh', 'all', 0.730, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('artocarpus_heterophyllus', 'dong_bac', 'grid_21p50_105p75', 'rung_thu_sinh', 'all', 0.730, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('artocarpus_heterophyllus', 'bac_trung_bo_truong_son', 'grid_18p50_105p50', 'rung_thu_sinh', 'all', 0.730, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('artocarpus_heterophyllus', 'tay_nguyen', 'grid_11p75_108p25', 'rung_thu_sinh', 'all', 0.850, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('artocarpus_heterophyllus', 'dong_nam_bo', 'grid_11p25_107p25', 'rung_thu_sinh', 'all', 0.850, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('artocarpus_heterophyllus', 'ngap_man_tram_nam_bo', 'grid_09p25_105p00', 'rung_thu_sinh', 'all', 0.730, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('areca_catechu', 'tay_bac', 'grid_22p25_103p75', 'ven_duong_bui_ram', 'all', 0.700, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('areca_catechu', 'dong_bac', 'grid_21p50_105p75', 'ven_duong_bui_ram', 'all', 0.700, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('areca_catechu', 'bac_trung_bo_truong_son', 'grid_18p50_105p50', 'ven_duong_bui_ram', 'all', 0.700, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('areca_catechu', 'tay_nguyen', 'grid_11p75_108p25', 'ven_duong_bui_ram', 'all', 0.700, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('areca_catechu', 'dong_nam_bo', 'grid_11p25_107p25', 'ven_duong_bui_ram', 'all', 0.820, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('areca_catechu', 'ngap_man_tram_nam_bo', 'grid_09p25_105p00', 'ven_duong_bui_ram', 'all', 0.820, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('pandanus_amaryllifolius', 'bac_trung_bo_truong_son', 'grid_18p50_105p50', 'ven_suoi_am', 'all', 0.740, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('pandanus_amaryllifolius', 'tay_nguyen', 'grid_11p75_108p25', 'ven_suoi_am', 'all', 0.740, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('pandanus_amaryllifolius', 'dong_nam_bo', 'grid_11p25_107p25', 'ven_suoi_am', 'all', 0.860, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('pandanus_amaryllifolius', 'ngap_man_tram_nam_bo', 'grid_09p25_105p00', 'ven_suoi_am', 'all', 0.860, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('centella_asiatica', 'tay_bac', 'grid_22p25_103p75', 'ven_suoi_am', 'all', 0.800, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('centella_asiatica', 'dong_bac', 'grid_21p50_105p75', 'ven_suoi_am', 'all', 0.800, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('centella_asiatica', 'bac_trung_bo_truong_son', 'grid_18p50_105p50', 'ven_suoi_am', 'all', 0.800, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('centella_asiatica', 'tay_nguyen', 'grid_11p75_108p25', 'ven_suoi_am', 'all', 0.800, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('centella_asiatica', 'dong_nam_bo', 'grid_11p25_107p25', 'ven_suoi_am', 'all', 0.920, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('centella_asiatica', 'ngap_man_tram_nam_bo', 'grid_09p25_105p00', 'ven_suoi_am', 'all', 0.920, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('houttuynia_cordata', 'tay_bac', 'grid_22p25_103p75', 'ven_suoi_am', 'all', 0.840, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('houttuynia_cordata', 'dong_bac', 'grid_21p50_105p75', 'ven_suoi_am', 'all', 0.840, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('houttuynia_cordata', 'bac_trung_bo_truong_son', 'grid_18p50_105p50', 'ven_suoi_am', 'all', 0.720, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('houttuynia_cordata', 'tay_nguyen', 'grid_11p75_108p25', 'ven_suoi_am', 'all', 0.720, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('houttuynia_cordata', 'dong_nam_bo', 'grid_11p25_107p25', 'ven_suoi_am', 'all', 0.720, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('houttuynia_cordata', 'ngap_man_tram_nam_bo', 'grid_09p25_105p00', 'ven_suoi_am', 'all', 0.720, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('tamarindus_indica', 'bac_trung_bo_truong_son', 'grid_18p50_105p50', 'rung_kho_ban_rung_la', 'dry', 0.800, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('tamarindus_indica', 'bac_trung_bo_truong_son', 'grid_18p50_105p50', 'rung_kho_ban_rung_la', 'wet', 0.490, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('tamarindus_indica', 'tay_nguyen', 'grid_11p75_108p25', 'rung_kho_ban_rung_la', 'dry', 0.800, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('tamarindus_indica', 'tay_nguyen', 'grid_11p75_108p25', 'rung_kho_ban_rung_la', 'wet', 0.490, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('tamarindus_indica', 'dong_nam_bo', 'grid_11p25_107p25', 'rung_kho_ban_rung_la', 'dry', 0.900, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('tamarindus_indica', 'dong_nam_bo', 'grid_11p25_107p25', 'rung_kho_ban_rung_la', 'wet', 0.580, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('tamarindus_indica', 'ngap_man_tram_nam_bo', 'grid_09p25_105p00', 'rung_kho_ban_rung_la', 'dry', 0.900, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('tamarindus_indica', 'ngap_man_tram_nam_bo', 'grid_09p25_105p00', 'rung_kho_ban_rung_la', 'wet', 0.580, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('averrhoa_carambola', 'tay_bac', 'grid_22p25_103p75', 'ven_duong_bui_ram', 'all', 0.720, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('averrhoa_carambola', 'dong_bac', 'grid_21p50_105p75', 'ven_duong_bui_ram', 'all', 0.720, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('averrhoa_carambola', 'bac_trung_bo_truong_son', 'grid_18p50_105p50', 'ven_duong_bui_ram', 'all', 0.720, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('averrhoa_carambola', 'tay_nguyen', 'grid_11p75_108p25', 'ven_duong_bui_ram', 'all', 0.720, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('averrhoa_carambola', 'dong_nam_bo', 'grid_11p25_107p25', 'ven_duong_bui_ram', 'all', 0.840, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('averrhoa_carambola', 'ngap_man_tram_nam_bo', 'grid_09p25_105p00', 'ven_duong_bui_ram', 'all', 0.840, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('curcuma_longa', 'tay_bac', 'grid_22p25_103p75', 'rung_thu_sinh', 'dry', 0.740, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('curcuma_longa', 'tay_bac', 'grid_22p25_103p75', 'rung_thu_sinh', 'wet', 0.570, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('curcuma_longa', 'dong_bac', 'grid_21p50_105p75', 'rung_thu_sinh', 'dry', 0.740, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('curcuma_longa', 'dong_bac', 'grid_21p50_105p75', 'rung_thu_sinh', 'wet', 0.570, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('curcuma_longa', 'bac_trung_bo_truong_son', 'grid_18p50_105p50', 'rung_thu_sinh', 'dry', 0.840, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('curcuma_longa', 'bac_trung_bo_truong_son', 'grid_18p50_105p50', 'rung_thu_sinh', 'wet', 0.660, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('curcuma_longa', 'tay_nguyen', 'grid_11p75_108p25', 'rung_thu_sinh', 'dry', 0.840, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('curcuma_longa', 'tay_nguyen', 'grid_11p75_108p25', 'rung_thu_sinh', 'wet', 0.660, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('curcuma_longa', 'dong_nam_bo', 'grid_11p25_107p25', 'rung_thu_sinh', 'dry', 0.740, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('curcuma_longa', 'dong_nam_bo', 'grid_11p25_107p25', 'rung_thu_sinh', 'wet', 0.570, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('clitoria_ternatea', 'bac_trung_bo_truong_son', 'grid_18p50_105p50', 'ven_duong_bui_ram', 'all', 0.680, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('clitoria_ternatea', 'tay_nguyen', 'grid_11p75_108p25', 'ven_duong_bui_ram', 'all', 0.680, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('clitoria_ternatea', 'dong_nam_bo', 'grid_11p25_107p25', 'ven_duong_bui_ram', 'all', 0.800, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('clitoria_ternatea', 'ngap_man_tram_nam_bo', 'grid_09p25_105p00', 'ven_duong_bui_ram', 'all', 0.800, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('mimosa_pudica', 'tay_bac', 'grid_22p25_103p75', 'doi_co_tranh', 'dry', 0.720, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('mimosa_pudica', 'tay_bac', 'grid_22p25_103p75', 'doi_co_tranh', 'wet', 0.470, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('mimosa_pudica', 'dong_bac', 'grid_21p50_105p75', 'doi_co_tranh', 'dry', 0.720, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('mimosa_pudica', 'dong_bac', 'grid_21p50_105p75', 'doi_co_tranh', 'wet', 0.470, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('mimosa_pudica', 'bac_trung_bo_truong_son', 'grid_18p50_105p50', 'doi_co_tranh', 'dry', 0.720, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('mimosa_pudica', 'bac_trung_bo_truong_son', 'grid_18p50_105p50', 'doi_co_tranh', 'wet', 0.470, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('mimosa_pudica', 'tay_nguyen', 'grid_11p75_108p25', 'doi_co_tranh', 'dry', 0.720, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('mimosa_pudica', 'tay_nguyen', 'grid_11p75_108p25', 'doi_co_tranh', 'wet', 0.470, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('mimosa_pudica', 'dong_nam_bo', 'grid_11p25_107p25', 'doi_co_tranh', 'dry', 0.720, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('mimosa_pudica', 'dong_nam_bo', 'grid_11p25_107p25', 'doi_co_tranh', 'wet', 0.470, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('mimosa_pudica', 'ngap_man_tram_nam_bo', 'grid_09p25_105p00', 'doi_co_tranh', 'dry', 0.720, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('mimosa_pudica', 'ngap_man_tram_nam_bo', 'grid_09p25_105p00', 'doi_co_tranh', 'wet', 0.470, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('lantana_camara', 'tay_bac', 'grid_22p25_103p75', 'ven_duong_bui_ram', 'dry', 0.760, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('lantana_camara', 'tay_bac', 'grid_22p25_103p75', 'ven_duong_bui_ram', 'wet', 0.530, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('lantana_camara', 'dong_bac', 'grid_21p50_105p75', 'ven_duong_bui_ram', 'dry', 0.760, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('lantana_camara', 'dong_bac', 'grid_21p50_105p75', 'ven_duong_bui_ram', 'wet', 0.530, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('lantana_camara', 'bac_trung_bo_truong_son', 'grid_18p50_105p50', 'ven_duong_bui_ram', 'dry', 0.760, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('lantana_camara', 'bac_trung_bo_truong_son', 'grid_18p50_105p50', 'ven_duong_bui_ram', 'wet', 0.530, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('lantana_camara', 'tay_nguyen', 'grid_11p75_108p25', 'ven_duong_bui_ram', 'dry', 0.760, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('lantana_camara', 'tay_nguyen', 'grid_11p75_108p25', 'ven_duong_bui_ram', 'wet', 0.530, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('lantana_camara', 'dong_nam_bo', 'grid_11p25_107p25', 'ven_duong_bui_ram', 'dry', 0.760, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('lantana_camara', 'dong_nam_bo', 'grid_11p25_107p25', 'ven_duong_bui_ram', 'wet', 0.530, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('lantana_camara', 'ngap_man_tram_nam_bo', 'grid_09p25_105p00', 'ven_duong_bui_ram', 'dry', 0.760, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('lantana_camara', 'ngap_man_tram_nam_bo', 'grid_09p25_105p00', 'ven_duong_bui_ram', 'wet', 0.530, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('morinda_citrifolia', 'bac_trung_bo_truong_son', 'grid_18p50_105p50', 'ven_duong_bui_ram', 'all', 0.700, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('morinda_citrifolia', 'tay_nguyen', 'grid_11p75_108p25', 'ven_duong_bui_ram', 'all', 0.700, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('morinda_citrifolia', 'dong_nam_bo', 'grid_11p25_107p25', 'ven_duong_bui_ram', 'all', 0.820, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('morinda_citrifolia', 'ngap_man_tram_nam_bo', 'grid_09p25_105p00', 'ven_duong_bui_ram', 'all', 0.820, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('piper_betle', 'tay_bac', 'grid_22p25_103p75', 'rung_thu_sinh', 'all', 0.680, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('piper_betle', 'dong_bac', 'grid_21p50_105p75', 'rung_thu_sinh', 'all', 0.680, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('piper_betle', 'bac_trung_bo_truong_son', 'grid_18p50_105p50', 'rung_thu_sinh', 'all', 0.680, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('piper_betle', 'tay_nguyen', 'grid_11p75_108p25', 'rung_thu_sinh', 'all', 0.680, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('piper_betle', 'dong_nam_bo', 'grid_11p25_107p25', 'rung_thu_sinh', 'all', 0.800, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('piper_betle', 'ngap_man_tram_nam_bo', 'grid_09p25_105p00', 'rung_thu_sinh', 'all', 0.800, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('psidium_guajava', 'tay_bac', 'grid_22p25_103p75', 'ven_duong_bui_ram', 'dry', 0.790, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('psidium_guajava', 'tay_bac', 'grid_22p25_103p75', 'ven_duong_bui_ram', 'wet', 0.570, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('psidium_guajava', 'dong_bac', 'grid_21p50_105p75', 'ven_duong_bui_ram', 'dry', 0.790, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('psidium_guajava', 'dong_bac', 'grid_21p50_105p75', 'ven_duong_bui_ram', 'wet', 0.570, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('psidium_guajava', 'bac_trung_bo_truong_son', 'grid_18p50_105p50', 'ven_duong_bui_ram', 'dry', 0.790, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('psidium_guajava', 'bac_trung_bo_truong_son', 'grid_18p50_105p50', 'ven_duong_bui_ram', 'wet', 0.570, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('psidium_guajava', 'tay_nguyen', 'grid_11p75_108p25', 'ven_duong_bui_ram', 'dry', 0.890, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('psidium_guajava', 'tay_nguyen', 'grid_11p75_108p25', 'ven_duong_bui_ram', 'wet', 0.660, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('psidium_guajava', 'dong_nam_bo', 'grid_11p25_107p25', 'ven_duong_bui_ram', 'dry', 0.890, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('psidium_guajava', 'dong_nam_bo', 'grid_11p25_107p25', 'ven_duong_bui_ram', 'wet', 0.660, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('psidium_guajava', 'ngap_man_tram_nam_bo', 'grid_09p25_105p00', 'ven_duong_bui_ram', 'dry', 0.790, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('psidium_guajava', 'ngap_man_tram_nam_bo', 'grid_09p25_105p00', 'ven_duong_bui_ram', 'wet', 0.570, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('hibiscus_rosa_sinensis', 'tay_bac', 'grid_22p25_103p75', 'ven_duong_bui_ram', 'all', 0.720, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('hibiscus_rosa_sinensis', 'dong_bac', 'grid_21p50_105p75', 'ven_duong_bui_ram', 'all', 0.720, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('hibiscus_rosa_sinensis', 'bac_trung_bo_truong_son', 'grid_18p50_105p50', 'ven_duong_bui_ram', 'all', 0.840, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('hibiscus_rosa_sinensis', 'tay_nguyen', 'grid_11p75_108p25', 'ven_duong_bui_ram', 'all', 0.720, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('hibiscus_rosa_sinensis', 'dong_nam_bo', 'grid_11p25_107p25', 'ven_duong_bui_ram', 'all', 0.840, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('hibiscus_rosa_sinensis', 'ngap_man_tram_nam_bo', 'grid_09p25_105p00', 'ven_duong_bui_ram', 'all', 0.720, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('ocimum_gratissimum', 'tay_bac', 'grid_22p25_103p75', 'ven_duong_bui_ram', 'all', 0.710, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('ocimum_gratissimum', 'dong_bac', 'grid_21p50_105p75', 'ven_duong_bui_ram', 'all', 0.710, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('ocimum_gratissimum', 'bac_trung_bo_truong_son', 'grid_18p50_105p50', 'ven_duong_bui_ram', 'all', 0.830, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('ocimum_gratissimum', 'tay_nguyen', 'grid_11p75_108p25', 'ven_duong_bui_ram', 'all', 0.710, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('ocimum_gratissimum', 'dong_nam_bo', 'grid_11p25_107p25', 'ven_duong_bui_ram', 'all', 0.830, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('ocimum_gratissimum', 'ngap_man_tram_nam_bo', 'grid_09p25_105p00', 'ven_duong_bui_ram', 'all', 0.710, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('artemisia_vulgaris', 'tay_bac', 'grid_22p25_103p75', 'ven_duong_bui_ram', 'all', 0.840, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('artemisia_vulgaris', 'dong_bac', 'grid_21p50_105p75', 'ven_duong_bui_ram', 'all', 0.840, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('artemisia_vulgaris', 'bac_trung_bo_truong_son', 'grid_18p50_105p50', 'ven_duong_bui_ram', 'all', 0.720, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('artemisia_vulgaris', 'tay_nguyen', 'grid_11p75_108p25', 'ven_duong_bui_ram', 'all', 0.720, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('boehmeria_nivea', 'tay_bac', 'grid_22p25_103p75', 'rung_thu_sinh', 'all', 0.800, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('boehmeria_nivea', 'dong_bac', 'grid_21p50_105p75', 'rung_thu_sinh', 'all', 0.800, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('boehmeria_nivea', 'bac_trung_bo_truong_son', 'grid_18p50_105p50', 'rung_thu_sinh', 'all', 0.800, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('boehmeria_nivea', 'tay_nguyen', 'grid_11p75_108p25', 'rung_thu_sinh', 'all', 0.680, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('dipterocarpus_alatus', 'bac_trung_bo_truong_son', 'grid_18p50_105p50', 'rung_kho_ban_rung_la', 'dry', 0.800, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('dipterocarpus_alatus', 'bac_trung_bo_truong_son', 'grid_18p50_105p50', 'rung_kho_ban_rung_la', 'wet', 0.530, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('dipterocarpus_alatus', 'tay_nguyen', 'grid_11p75_108p25', 'rung_kho_ban_rung_la', 'dry', 0.900, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('dipterocarpus_alatus', 'tay_nguyen', 'grid_11p75_108p25', 'rung_kho_ban_rung_la', 'wet', 0.620, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('dipterocarpus_alatus', 'dong_nam_bo', 'grid_11p25_107p25', 'rung_kho_ban_rung_la', 'dry', 0.900, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('dipterocarpus_alatus', 'dong_nam_bo', 'grid_11p25_107p25', 'rung_kho_ban_rung_la', 'wet', 0.620, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('dipterocarpus_alatus', 'ngap_man_tram_nam_bo', 'grid_09p25_105p00', 'rung_kho_ban_rung_la', 'dry', 0.800, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('dipterocarpus_alatus', 'ngap_man_tram_nam_bo', 'grid_09p25_105p00', 'rung_kho_ban_rung_la', 'wet', 0.530, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('eucalyptus_camaldulensis', 'tay_bac', 'grid_22p25_103p75', 'doi_co_tranh', 'dry', 0.820, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('eucalyptus_camaldulensis', 'tay_bac', 'grid_22p25_103p75', 'doi_co_tranh', 'wet', 0.570, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('eucalyptus_camaldulensis', 'dong_bac', 'grid_21p50_105p75', 'doi_co_tranh', 'dry', 0.820, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('eucalyptus_camaldulensis', 'dong_bac', 'grid_21p50_105p75', 'doi_co_tranh', 'wet', 0.570, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('eucalyptus_camaldulensis', 'bac_trung_bo_truong_son', 'grid_18p50_105p50', 'doi_co_tranh', 'dry', 0.920, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('eucalyptus_camaldulensis', 'bac_trung_bo_truong_son', 'grid_18p50_105p50', 'doi_co_tranh', 'wet', 0.660, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('eucalyptus_camaldulensis', 'tay_nguyen', 'grid_11p75_108p25', 'doi_co_tranh', 'dry', 0.820, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('eucalyptus_camaldulensis', 'tay_nguyen', 'grid_11p75_108p25', 'doi_co_tranh', 'wet', 0.570, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('eucalyptus_camaldulensis', 'dong_nam_bo', 'grid_11p25_107p25', 'doi_co_tranh', 'dry', 0.920, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('eucalyptus_camaldulensis', 'dong_nam_bo', 'grid_11p25_107p25', 'doi_co_tranh', 'wet', 0.660, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('eucalyptus_camaldulensis', 'ngap_man_tram_nam_bo', 'grid_09p25_105p00', 'doi_co_tranh', 'dry', 0.820, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('eucalyptus_camaldulensis', 'ngap_man_tram_nam_bo', 'grid_09p25_105p00', 'doi_co_tranh', 'wet', 0.570, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('alpinia_galanga', 'tay_bac', 'grid_22p25_103p75', 'rung_thu_sinh', 'all', 0.820, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('alpinia_galanga', 'dong_bac', 'grid_21p50_105p75', 'rung_thu_sinh', 'all', 0.700, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('alpinia_galanga', 'bac_trung_bo_truong_son', 'grid_18p50_105p50', 'rung_thu_sinh', 'all', 0.820, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('alpinia_galanga', 'tay_nguyen', 'grid_11p75_108p25', 'rung_thu_sinh', 'all', 0.700, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('alpinia_galanga', 'dong_nam_bo', 'grid_11p25_107p25', 'rung_thu_sinh', 'all', 0.700, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('zanthoxylum_rhetsa', 'tay_bac', 'grid_22p25_103p75', 'rung_thuong_xanh_nui_da', 'dry', 0.920, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('zanthoxylum_rhetsa', 'tay_bac', 'grid_22p25_103p75', 'rung_thuong_xanh_nui_da', 'wet', 0.620, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('zanthoxylum_rhetsa', 'dong_bac', 'grid_21p50_105p75', 'rung_thuong_xanh_nui_da', 'dry', 0.920, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('zanthoxylum_rhetsa', 'dong_bac', 'grid_21p50_105p75', 'rung_thuong_xanh_nui_da', 'wet', 0.620, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('zanthoxylum_rhetsa', 'bac_trung_bo_truong_son', 'grid_18p50_105p50', 'rung_thuong_xanh_nui_da', 'dry', 0.820, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('zanthoxylum_rhetsa', 'bac_trung_bo_truong_son', 'grid_18p50_105p50', 'rung_thuong_xanh_nui_da', 'wet', 0.530, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('zanthoxylum_rhetsa', 'tay_nguyen', 'grid_11p75_108p25', 'rung_thuong_xanh_nui_da', 'dry', 0.820, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('zanthoxylum_rhetsa', 'tay_nguyen', 'grid_11p75_108p25', 'rung_thuong_xanh_nui_da', 'wet', 0.530, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('citrus_hystrix', 'tay_bac', 'grid_22p25_103p75', 'ven_duong_bui_ram', 'all', 0.660, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('citrus_hystrix', 'dong_bac', 'grid_21p50_105p75', 'ven_duong_bui_ram', 'all', 0.660, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('citrus_hystrix', 'bac_trung_bo_truong_son', 'grid_18p50_105p50', 'ven_duong_bui_ram', 'all', 0.660, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('citrus_hystrix', 'tay_nguyen', 'grid_11p75_108p25', 'ven_duong_bui_ram', 'all', 0.780, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('citrus_hystrix', 'dong_nam_bo', 'grid_11p25_107p25', 'ven_duong_bui_ram', 'all', 0.780, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('citrus_hystrix', 'ngap_man_tram_nam_bo', 'grid_09p25_105p00', 'ven_duong_bui_ram', 'all', 0.780, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('allium_odorum', 'tay_bac', 'grid_22p25_103p75', 'ven_duong_bui_ram', 'all', 0.840, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('allium_odorum', 'dong_bac', 'grid_21p50_105p75', 'ven_duong_bui_ram', 'all', 0.840, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('allium_odorum', 'bac_trung_bo_truong_son', 'grid_18p50_105p50', 'ven_duong_bui_ram', 'all', 0.720, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('allium_odorum', 'tay_nguyen', 'grid_11p75_108p25', 'ven_duong_bui_ram', 'all', 0.720, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('allium_odorum', 'dong_nam_bo', 'grid_11p25_107p25', 'ven_duong_bui_ram', 'all', 0.720, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('allium_odorum', 'ngap_man_tram_nam_bo', 'grid_09p25_105p00', 'ven_duong_bui_ram', 'all', 0.720, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('ocimum_basilicum', 'tay_bac', 'grid_22p25_103p75', 'ven_duong_bui_ram', 'all', 0.750, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('ocimum_basilicum', 'dong_bac', 'grid_21p50_105p75', 'ven_duong_bui_ram', 'all', 0.750, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('ocimum_basilicum', 'bac_trung_bo_truong_son', 'grid_18p50_105p50', 'ven_duong_bui_ram', 'all', 0.750, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('ocimum_basilicum', 'tay_nguyen', 'grid_11p75_108p25', 'ven_duong_bui_ram', 'all', 0.750, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('ocimum_basilicum', 'dong_nam_bo', 'grid_11p25_107p25', 'ven_duong_bui_ram', 'all', 0.870, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('ocimum_basilicum', 'ngap_man_tram_nam_bo', 'grid_09p25_105p00', 'ven_duong_bui_ram', 'all', 0.870, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('mentha_arvensis', 'tay_bac', 'grid_22p25_103p75', 'ven_suoi_am', 'all', 0.820, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('mentha_arvensis', 'dong_bac', 'grid_21p50_105p75', 'ven_suoi_am', 'all', 0.700, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('mentha_arvensis', 'bac_trung_bo_truong_son', 'grid_18p50_105p50', 'ven_suoi_am', 'all', 0.700, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('mentha_arvensis', 'tay_nguyen', 'grid_11p75_108p25', 'ven_suoi_am', 'all', 0.820, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('mentha_arvensis', 'dong_nam_bo', 'grid_11p25_107p25', 'ven_suoi_am', 'all', 0.700, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('mentha_arvensis', 'ngap_man_tram_nam_bo', 'grid_09p25_105p00', 'ven_suoi_am', 'all', 0.700, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('hibiscus_sabdariffa', 'tay_bac', 'grid_22p25_103p75', 'doi_co_tranh', 'dry', 0.780, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('hibiscus_sabdariffa', 'tay_bac', 'grid_22p25_103p75', 'doi_co_tranh', 'wet', 0.470, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('hibiscus_sabdariffa', 'dong_bac', 'grid_21p50_105p75', 'doi_co_tranh', 'dry', 0.780, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('hibiscus_sabdariffa', 'dong_bac', 'grid_21p50_105p75', 'doi_co_tranh', 'wet', 0.470, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('hibiscus_sabdariffa', 'bac_trung_bo_truong_son', 'grid_18p50_105p50', 'doi_co_tranh', 'dry', 0.880, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('hibiscus_sabdariffa', 'bac_trung_bo_truong_son', 'grid_18p50_105p50', 'doi_co_tranh', 'wet', 0.560, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('hibiscus_sabdariffa', 'tay_nguyen', 'grid_11p75_108p25', 'doi_co_tranh', 'dry', 0.880, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('hibiscus_sabdariffa', 'tay_nguyen', 'grid_11p75_108p25', 'doi_co_tranh', 'wet', 0.560, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('hibiscus_sabdariffa', 'dong_nam_bo', 'grid_11p25_107p25', 'doi_co_tranh', 'dry', 0.780, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('hibiscus_sabdariffa', 'dong_nam_bo', 'grid_11p25_107p25', 'doi_co_tranh', 'wet', 0.470, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('hibiscus_sabdariffa', 'ngap_man_tram_nam_bo', 'grid_09p25_105p00', 'doi_co_tranh', 'dry', 0.780, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('hibiscus_sabdariffa', 'ngap_man_tram_nam_bo', 'grid_09p25_105p00', 'doi_co_tranh', 'wet', 0.470, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('nelumbo_nucifera', 'tay_bac', 'grid_22p25_103p75', 'rung_tram_ngap_nuoc', 'dry', 0.500, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('nelumbo_nucifera', 'tay_bac', 'grid_22p25_103p75', 'rung_tram_ngap_nuoc', 'wet', 0.830, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('nelumbo_nucifera', 'dong_bac', 'grid_21p50_105p75', 'rung_tram_ngap_nuoc', 'dry', 0.500, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('nelumbo_nucifera', 'dong_bac', 'grid_21p50_105p75', 'rung_tram_ngap_nuoc', 'wet', 0.830, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('nelumbo_nucifera', 'bac_trung_bo_truong_son', 'grid_18p50_105p50', 'rung_tram_ngap_nuoc', 'dry', 0.500, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('nelumbo_nucifera', 'bac_trung_bo_truong_son', 'grid_18p50_105p50', 'rung_tram_ngap_nuoc', 'wet', 0.830, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('nelumbo_nucifera', 'tay_nguyen', 'grid_11p75_108p25', 'rung_tram_ngap_nuoc', 'dry', 0.500, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('nelumbo_nucifera', 'tay_nguyen', 'grid_11p75_108p25', 'rung_tram_ngap_nuoc', 'wet', 0.830, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('nelumbo_nucifera', 'dong_nam_bo', 'grid_11p25_107p25', 'rung_tram_ngap_nuoc', 'dry', 0.600, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('nelumbo_nucifera', 'dong_nam_bo', 'grid_11p25_107p25', 'rung_tram_ngap_nuoc', 'wet', 0.920, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('nelumbo_nucifera', 'ngap_man_tram_nam_bo', 'grid_09p25_105p00', 'rung_tram_ngap_nuoc', 'dry', 0.600, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('nelumbo_nucifera', 'ngap_man_tram_nam_bo', 'grid_09p25_105p00', 'rung_tram_ngap_nuoc', 'wet', 0.920, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('cinnamomum_cassia', 'tay_bac', 'grid_22p25_103p75', 'rung_thuong_xanh_nui_da', 'all', 0.780, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('cinnamomum_cassia', 'dong_bac', 'grid_21p50_105p75', 'rung_thuong_xanh_nui_da', 'all', 0.780, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('cinnamomum_cassia', 'bac_trung_bo_truong_son', 'grid_18p50_105p50', 'rung_thuong_xanh_nui_da', 'all', 0.780, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('cinnamomum_cassia', 'tay_nguyen', 'grid_11p75_108p25', 'rung_thuong_xanh_nui_da', 'all', 0.660, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('broussonetia_papyrifera', 'tay_bac', 'grid_22p25_103p75', 'ven_suoi_am', 'all', 0.850, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('broussonetia_papyrifera', 'dong_bac', 'grid_21p50_105p75', 'ven_suoi_am', 'all', 0.850, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('broussonetia_papyrifera', 'bac_trung_bo_truong_son', 'grid_18p50_105p50', 'ven_suoi_am', 'all', 0.850, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('broussonetia_papyrifera', 'tay_nguyen', 'grid_11p75_108p25', 'ven_suoi_am', 'all', 0.730, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('broussonetia_papyrifera', 'dong_nam_bo', 'grid_11p25_107p25', 'ven_suoi_am', 'all', 0.730, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('tectona_grandis', 'tay_bac', 'grid_22p25_103p75', 'rung_kho_ban_rung_la', 'dry', 0.780, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('tectona_grandis', 'tay_bac', 'grid_22p25_103p75', 'rung_kho_ban_rung_la', 'wet', 0.570, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('tectona_grandis', 'bac_trung_bo_truong_son', 'grid_18p50_105p50', 'rung_kho_ban_rung_la', 'dry', 0.780, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('tectona_grandis', 'bac_trung_bo_truong_son', 'grid_18p50_105p50', 'rung_kho_ban_rung_la', 'wet', 0.570, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('tectona_grandis', 'tay_nguyen', 'grid_11p75_108p25', 'rung_kho_ban_rung_la', 'dry', 0.880, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('tectona_grandis', 'tay_nguyen', 'grid_11p75_108p25', 'rung_kho_ban_rung_la', 'wet', 0.660, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('tectona_grandis', 'dong_nam_bo', 'grid_11p25_107p25', 'rung_kho_ban_rung_la', 'dry', 0.880, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('tectona_grandis', 'dong_nam_bo', 'grid_11p25_107p25', 'rung_kho_ban_rung_la', 'wet', 0.660, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('calamus_rotang', 'bac_trung_bo_truong_son', 'grid_18p50_105p50', 'rung_thu_sinh', 'all', 0.820, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('calamus_rotang', 'tay_nguyen', 'grid_11p75_108p25', 'rung_thu_sinh', 'all', 0.820, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('calamus_rotang', 'dong_nam_bo', 'grid_11p25_107p25', 'rung_thu_sinh', 'all', 0.820, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('da_lua_thach_anh', 'tay_bac', 'grid_22p25_103p75', 'ven_suoi_am', 'all', 0.740, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('da_lua_thach_anh', 'dong_bac', 'grid_21p50_105p75', 'ven_suoi_am', 'all', 0.620, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('da_lua_thach_anh', 'bac_trung_bo_truong_son', 'grid_18p50_105p50', 'ven_suoi_am', 'all', 0.740, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('da_lua_thach_anh', 'tay_nguyen', 'grid_11p75_108p25', 'ven_suoi_am', 'all', 0.740, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('da_lua_thach_anh', 'dong_nam_bo', 'grid_11p25_107p25', 'ven_suoi_am', 'all', 0.620, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('than_cui_rung', 'tay_bac', 'grid_22p25_103p75', 'rung_thu_sinh', 'dry', 0.760, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('than_cui_rung', 'tay_bac', 'grid_22p25_103p75', 'rung_thu_sinh', 'wet', 0.550, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('than_cui_rung', 'dong_bac', 'grid_21p50_105p75', 'rung_thu_sinh', 'dry', 0.760, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('than_cui_rung', 'dong_bac', 'grid_21p50_105p75', 'rung_thu_sinh', 'wet', 0.550, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('than_cui_rung', 'bac_trung_bo_truong_son', 'grid_18p50_105p50', 'rung_thu_sinh', 'dry', 0.760, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('than_cui_rung', 'bac_trung_bo_truong_son', 'grid_18p50_105p50', 'rung_thu_sinh', 'wet', 0.550, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('than_cui_rung', 'tay_nguyen', 'grid_11p75_108p25', 'rung_thu_sinh', 'dry', 0.760, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('than_cui_rung', 'tay_nguyen', 'grid_11p75_108p25', 'rung_thu_sinh', 'wet', 0.550, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('than_cui_rung', 'dong_nam_bo', 'grid_11p25_107p25', 'rung_thu_sinh', 'dry', 0.760, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('than_cui_rung', 'dong_nam_bo', 'grid_11p25_107p25', 'rung_thu_sinh', 'wet', 0.550, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('than_cui_rung', 'ngap_man_tram_nam_bo', 'grid_09p25_105p00', 'rung_thu_sinh', 'dry', 0.760, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('than_cui_rung', 'ngap_man_tram_nam_bo', 'grid_09p25_105p00', 'rung_thu_sinh', 'wet', 0.550, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('cat_soi_suoi', 'tay_bac', 'grid_22p25_103p75', 'ven_suoi_am', 'all', 0.940, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('cat_soi_suoi', 'dong_bac', 'grid_21p50_105p75', 'ven_suoi_am', 'all', 0.820, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('cat_soi_suoi', 'bac_trung_bo_truong_son', 'grid_18p50_105p50', 'ven_suoi_am', 'all', 0.940, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('cat_soi_suoi', 'tay_nguyen', 'grid_11p75_108p25', 'ven_suoi_am', 'all', 0.940, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('cat_soi_suoi', 'dong_nam_bo', 'grid_11p25_107p25', 'ven_suoi_am', 'all', 0.820, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('dat_set_tu_nhien', 'tay_bac', 'grid_22p25_103p75', 'ven_suoi_am', 'dry', 0.690, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('dat_set_tu_nhien', 'tay_bac', 'grid_22p25_103p75', 'ven_suoi_am', 'wet', 0.770, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('dat_set_tu_nhien', 'dong_bac', 'grid_21p50_105p75', 'ven_suoi_am', 'dry', 0.690, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('dat_set_tu_nhien', 'dong_bac', 'grid_21p50_105p75', 'ven_suoi_am', 'wet', 0.770, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('dat_set_tu_nhien', 'bac_trung_bo_truong_son', 'grid_18p50_105p50', 'ven_suoi_am', 'dry', 0.690, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('dat_set_tu_nhien', 'bac_trung_bo_truong_son', 'grid_18p50_105p50', 'ven_suoi_am', 'wet', 0.770, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('dat_set_tu_nhien', 'tay_nguyen', 'grid_11p75_108p25', 'ven_suoi_am', 'dry', 0.690, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('dat_set_tu_nhien', 'tay_nguyen', 'grid_11p75_108p25', 'ven_suoi_am', 'wet', 0.770, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('dat_set_tu_nhien', 'dong_nam_bo', 'grid_11p25_107p25', 'ven_suoi_am', 'dry', 0.690, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('dat_set_tu_nhien', 'dong_nam_bo', 'grid_11p25_107p25', 'ven_suoi_am', 'wet', 0.770, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('dat_set_tu_nhien', 'ngap_man_tram_nam_bo', 'grid_09p25_105p00', 'ven_suoi_am', 'dry', 0.690, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('dat_set_tu_nhien', 'ngap_man_tram_nam_bo', 'grid_09p25_105p00', 'ven_suoi_am', 'wet', 0.770, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('nhua_thong_kho', 'tay_bac', 'grid_22p25_103p75', 'rung_thong_cao_nguyen', 'dry', 0.940, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('nhua_thong_kho', 'tay_bac', 'grid_22p25_103p75', 'rung_thong_cao_nguyen', 'wet', 0.640, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('nhua_thong_kho', 'dong_bac', 'grid_21p50_105p75', 'rung_thong_cao_nguyen', 'dry', 0.940, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('nhua_thong_kho', 'dong_bac', 'grid_21p50_105p75', 'rung_thong_cao_nguyen', 'wet', 0.640, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('nhua_thong_kho', 'bac_trung_bo_truong_son', 'grid_18p50_105p50', 'rung_thong_cao_nguyen', 'dry', 0.840, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('nhua_thong_kho', 'bac_trung_bo_truong_son', 'grid_18p50_105p50', 'rung_thong_cao_nguyen', 'wet', 0.550, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('nhua_thong_kho', 'tay_nguyen', 'grid_11p75_108p25', 'rung_thong_cao_nguyen', 'dry', 0.940, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('nhua_thong_kho', 'tay_nguyen', 'grid_11p75_108p25', 'rung_thong_cao_nguyen', 'wet', 0.640, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('nhua_thong_kho', 'dong_nam_bo', 'grid_11p25_107p25', 'rung_thong_cao_nguyen', 'dry', 0.840, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('nhua_thong_kho', 'dong_nam_bo', 'grid_11p25_107p25', 'rung_thong_cao_nguyen', 'wet', 0.550, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('xo_kho_bui_nhui', 'tay_bac', 'grid_22p25_103p75', 'doi_co_tranh', 'dry', 0.860, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('xo_kho_bui_nhui', 'tay_bac', 'grid_22p25_103p75', 'doi_co_tranh', 'wet', 0.470, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('xo_kho_bui_nhui', 'dong_bac', 'grid_21p50_105p75', 'doi_co_tranh', 'dry', 0.860, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('xo_kho_bui_nhui', 'dong_bac', 'grid_21p50_105p75', 'doi_co_tranh', 'wet', 0.470, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('xo_kho_bui_nhui', 'bac_trung_bo_truong_son', 'grid_18p50_105p50', 'doi_co_tranh', 'dry', 0.860, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('xo_kho_bui_nhui', 'bac_trung_bo_truong_son', 'grid_18p50_105p50', 'doi_co_tranh', 'wet', 0.470, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('xo_kho_bui_nhui', 'tay_nguyen', 'grid_11p75_108p25', 'doi_co_tranh', 'dry', 0.860, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('xo_kho_bui_nhui', 'tay_nguyen', 'grid_11p75_108p25', 'doi_co_tranh', 'wet', 0.470, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('xo_kho_bui_nhui', 'dong_nam_bo', 'grid_11p25_107p25', 'doi_co_tranh', 'dry', 0.950, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('xo_kho_bui_nhui', 'dong_nam_bo', 'grid_11p25_107p25', 'doi_co_tranh', 'wet', 0.560, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('xo_kho_bui_nhui', 'ngap_man_tram_nam_bo', 'grid_09p25_105p00', 'doi_co_tranh', 'dry', 0.950, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('xo_kho_bui_nhui', 'ngap_man_tram_nam_bo', 'grid_09p25_105p00', 'doi_co_tranh', 'wet', 0.560, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('cui_kho_nho', 'tay_bac', 'grid_22p25_103p75', 'rung_thu_sinh', 'dry', 0.870, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('cui_kho_nho', 'tay_bac', 'grid_22p25_103p75', 'rung_thu_sinh', 'wet', 0.490, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('cui_kho_nho', 'dong_bac', 'grid_21p50_105p75', 'rung_thu_sinh', 'dry', 0.870, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('cui_kho_nho', 'dong_bac', 'grid_21p50_105p75', 'rung_thu_sinh', 'wet', 0.490, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('cui_kho_nho', 'bac_trung_bo_truong_son', 'grid_18p50_105p50', 'rung_thu_sinh', 'dry', 0.870, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('cui_kho_nho', 'bac_trung_bo_truong_son', 'grid_18p50_105p50', 'rung_thu_sinh', 'wet', 0.490, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('cui_kho_nho', 'tay_nguyen', 'grid_11p75_108p25', 'rung_thu_sinh', 'dry', 0.870, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('cui_kho_nho', 'tay_nguyen', 'grid_11p75_108p25', 'rung_thu_sinh', 'wet', 0.490, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('cui_kho_nho', 'dong_nam_bo', 'grid_11p25_107p25', 'rung_thu_sinh', 'dry', 0.870, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('cui_kho_nho', 'dong_nam_bo', 'grid_11p25_107p25', 'rung_thu_sinh', 'wet', 0.490, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('cui_kho_nho', 'ngap_man_tram_nam_bo', 'grid_09p25_105p00', 'rung_thu_sinh', 'dry', 0.870, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('cui_kho_nho', 'ngap_man_tram_nam_bo', 'grid_09p25_105p00', 'rung_thu_sinh', 'wet', 0.490, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('ong_tre_kho', 'tay_bac', 'grid_22p25_103p75', 'rung_tre_nua', 'all', 0.940, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('ong_tre_kho', 'dong_bac', 'grid_21p50_105p75', 'rung_tre_nua', 'all', 0.820, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('ong_tre_kho', 'bac_trung_bo_truong_son', 'grid_18p50_105p50', 'rung_tre_nua', 'all', 0.940, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('ong_tre_kho', 'tay_nguyen', 'grid_11p75_108p25', 'rung_tre_nua', 'all', 0.940, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('ong_tre_kho', 'dong_nam_bo', 'grid_11p25_107p25', 'rung_tre_nua', 'all', 0.820, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('ong_tre_kho', 'ngap_man_tram_nam_bo', 'grid_09p25_105p00', 'rung_tre_nua', 'all', 0.820, 0, 'curated_baseline', '2026-12-19T14:40:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('citrullus_lanatus', 'tay_bac', 'grid_22p25_103p75', 'ven_duong_bui_ram', 'dry', 0.620, 0, 'curated_baseline', '2026-12-25T10:00:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('citrullus_lanatus', 'tay_bac', 'grid_22p25_103p75', 'ven_duong_bui_ram', 'wet', 0.450, 0, 'curated_baseline', '2026-12-25T10:00:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('citrullus_lanatus', 'dong_bac', 'grid_21p50_105p75', 'ven_duong_bui_ram', 'dry', 0.680, 0, 'curated_baseline', '2026-12-25T10:00:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('citrullus_lanatus', 'dong_bac', 'grid_21p50_105p75', 'ven_duong_bui_ram', 'wet', 0.460, 0, 'curated_baseline', '2026-12-25T10:00:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('citrullus_lanatus', 'bac_trung_bo_truong_son', 'grid_18p50_105p50', 'ven_duong_bui_ram', 'dry', 0.780, 0, 'curated_baseline', '2026-12-25T10:00:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('citrullus_lanatus', 'bac_trung_bo_truong_son', 'grid_18p50_105p50', 'ven_duong_bui_ram', 'wet', 0.500, 0, 'curated_baseline', '2026-12-25T10:00:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('citrullus_lanatus', 'tay_nguyen', 'grid_11p75_108p25', 'ven_duong_bui_ram', 'dry', 0.800, 0, 'curated_baseline', '2026-12-25T10:00:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('citrullus_lanatus', 'tay_nguyen', 'grid_11p75_108p25', 'ven_duong_bui_ram', 'wet', 0.520, 0, 'curated_baseline', '2026-12-25T10:00:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('citrullus_lanatus', 'dong_nam_bo', 'grid_11p25_107p25', 'ven_duong_bui_ram', 'dry', 0.880, 0, 'curated_baseline', '2026-12-25T10:00:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('citrullus_lanatus', 'dong_nam_bo', 'grid_11p25_107p25', 'ven_duong_bui_ram', 'wet', 0.580, 0, 'curated_baseline', '2026-12-25T10:00:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('citrullus_lanatus', 'ngap_man_tram_nam_bo', 'grid_09p25_105p00', 'ven_duong_bui_ram', 'dry', 0.920, 0, 'curated_baseline', '2026-12-25T10:00:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('citrullus_lanatus', 'ngap_man_tram_nam_bo', 'grid_09p25_105p00', 'ven_duong_bui_ram', 'wet', 0.600, 0, 'curated_baseline', '2026-12-25T10:00:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('mangifera_indica', 'tay_bac', 'grid_22p25_103p75', 'ven_duong_bui_ram', 'dry', 0.640, 0, 'curated_baseline', '2026-12-25T10:00:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('mangifera_indica', 'tay_bac', 'grid_22p25_103p75', 'ven_duong_bui_ram', 'wet', 0.520, 0, 'curated_baseline', '2026-12-25T10:00:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('mangifera_indica', 'dong_bac', 'grid_21p50_105p75', 'ven_duong_bui_ram', 'dry', 0.680, 0, 'curated_baseline', '2026-12-25T10:00:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('mangifera_indica', 'dong_bac', 'grid_21p50_105p75', 'ven_duong_bui_ram', 'wet', 0.540, 0, 'curated_baseline', '2026-12-25T10:00:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('mangifera_indica', 'bac_trung_bo_truong_son', 'grid_18p50_105p50', 'ven_duong_bui_ram', 'dry', 0.760, 0, 'curated_baseline', '2026-12-25T10:00:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('mangifera_indica', 'bac_trung_bo_truong_son', 'grid_18p50_105p50', 'ven_duong_bui_ram', 'wet', 0.580, 0, 'curated_baseline', '2026-12-25T10:00:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('mangifera_indica', 'tay_nguyen', 'grid_11p75_108p25', 'ven_duong_bui_ram', 'dry', 0.840, 0, 'curated_baseline', '2026-12-25T10:00:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('mangifera_indica', 'tay_nguyen', 'grid_11p75_108p25', 'ven_duong_bui_ram', 'wet', 0.640, 0, 'curated_baseline', '2026-12-25T10:00:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('mangifera_indica', 'dong_nam_bo', 'grid_11p25_107p25', 'ven_duong_bui_ram', 'dry', 0.920, 0, 'curated_baseline', '2026-12-25T10:00:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('mangifera_indica', 'dong_nam_bo', 'grid_11p25_107p25', 'ven_duong_bui_ram', 'wet', 0.720, 0, 'curated_baseline', '2026-12-25T10:00:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('mangifera_indica', 'ngap_man_tram_nam_bo', 'grid_09p25_105p00', 'ven_duong_bui_ram', 'dry', 0.930, 0, 'curated_baseline', '2026-12-25T10:00:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('mangifera_indica', 'ngap_man_tram_nam_bo', 'grid_09p25_105p00', 'ven_duong_bui_ram', 'wet', 0.740, 0, 'curated_baseline', '2026-12-25T10:00:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('selenicereus_undatus', 'bac_trung_bo_truong_son', 'grid_18p50_105p50', 'ven_duong_bui_ram', 'all', 0.720, 0, 'curated_baseline', '2026-12-25T10:00:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('selenicereus_undatus', 'tay_nguyen', 'grid_11p75_108p25', 'ven_duong_bui_ram', 'all', 0.740, 0, 'curated_baseline', '2026-12-25T10:00:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('selenicereus_undatus', 'dong_nam_bo', 'grid_11p25_107p25', 'ven_duong_bui_ram', 'all', 0.900, 0, 'curated_baseline', '2026-12-25T10:00:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('selenicereus_undatus', 'ngap_man_tram_nam_bo', 'grid_09p25_105p00', 'ven_duong_bui_ram', 'all', 0.920, 0, 'curated_baseline', '2026-12-25T10:00:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('nephelium_lappaceum', 'tay_nguyen', 'grid_11p75_108p25', 'ven_suoi_am', 'dry', 0.520, 0, 'curated_baseline', '2026-12-25T10:00:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('nephelium_lappaceum', 'tay_nguyen', 'grid_11p75_108p25', 'ven_suoi_am', 'wet', 0.760, 0, 'curated_baseline', '2026-12-25T10:00:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('nephelium_lappaceum', 'dong_nam_bo', 'grid_11p25_107p25', 'ven_suoi_am', 'dry', 0.620, 0, 'curated_baseline', '2026-12-25T10:00:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('nephelium_lappaceum', 'dong_nam_bo', 'grid_11p25_107p25', 'ven_suoi_am', 'wet', 0.900, 0, 'curated_baseline', '2026-12-25T10:00:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('nephelium_lappaceum', 'ngap_man_tram_nam_bo', 'grid_09p25_105p00', 'ven_suoi_am', 'dry', 0.640, 0, 'curated_baseline', '2026-12-25T10:00:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('nephelium_lappaceum', 'ngap_man_tram_nam_bo', 'grid_09p25_105p00', 'ven_suoi_am', 'wet', 0.920, 0, 'curated_baseline', '2026-12-25T10:00:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('carica_papaya', 'tay_bac', 'grid_22p25_103p75', 'ven_duong_bui_ram', 'all', 0.760, 0, 'curated_baseline', '2026-12-25T10:00:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('carica_papaya', 'dong_bac', 'grid_21p50_105p75', 'ven_duong_bui_ram', 'all', 0.780, 0, 'curated_baseline', '2026-12-25T10:00:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('carica_papaya', 'bac_trung_bo_truong_son', 'grid_18p50_105p50', 'ven_duong_bui_ram', 'all', 0.820, 0, 'curated_baseline', '2026-12-25T10:00:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('carica_papaya', 'tay_nguyen', 'grid_11p75_108p25', 'ven_duong_bui_ram', 'all', 0.860, 0, 'curated_baseline', '2026-12-25T10:00:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('carica_papaya', 'dong_nam_bo', 'grid_11p25_107p25', 'ven_duong_bui_ram', 'all', 0.910, 0, 'curated_baseline', '2026-12-25T10:00:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('carica_papaya', 'ngap_man_tram_nam_bo', 'grid_09p25_105p00', 'ven_duong_bui_ram', 'all', 0.900, 0, 'curated_baseline', '2026-12-25T10:00:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('litchi_chinensis', 'tay_bac', 'grid_22p25_103p75', 'rung_thu_sinh', 'dry', 0.520, 0, 'curated_baseline', '2026-12-25T10:00:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('litchi_chinensis', 'tay_bac', 'grid_22p25_103p75', 'rung_thu_sinh', 'wet', 0.760, 0, 'curated_baseline', '2026-12-25T10:00:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('litchi_chinensis', 'dong_bac', 'grid_21p50_105p75', 'rung_thu_sinh', 'dry', 0.620, 0, 'curated_baseline', '2026-12-25T10:00:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('litchi_chinensis', 'dong_bac', 'grid_21p50_105p75', 'rung_thu_sinh', 'wet', 0.930, 0, 'curated_baseline', '2026-12-25T10:00:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('litchi_chinensis', 'bac_trung_bo_truong_son', 'grid_18p50_105p50', 'rung_thu_sinh', 'dry', 0.480, 0, 'curated_baseline', '2026-12-25T10:00:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('litchi_chinensis', 'bac_trung_bo_truong_son', 'grid_18p50_105p50', 'rung_thu_sinh', 'wet', 0.660, 0, 'curated_baseline', '2026-12-25T10:00:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('litchi_chinensis', 'tay_nguyen', 'grid_11p75_108p25', 'rung_thu_sinh', 'dry', 0.450, 0, 'curated_baseline', '2026-12-25T10:00:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('litchi_chinensis', 'tay_nguyen', 'grid_11p75_108p25', 'rung_thu_sinh', 'wet', 0.620, 0, 'curated_baseline', '2026-12-25T10:00:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('citrus_maxima', 'tay_bac', 'grid_22p25_103p75', 'ven_duong_bui_ram', 'all', 0.740, 0, 'curated_baseline', '2026-12-25T10:00:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('citrus_maxima', 'dong_bac', 'grid_21p50_105p75', 'ven_duong_bui_ram', 'all', 0.840, 0, 'curated_baseline', '2026-12-25T10:00:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('citrus_maxima', 'bac_trung_bo_truong_son', 'grid_18p50_105p50', 'ven_duong_bui_ram', 'all', 0.800, 0, 'curated_baseline', '2026-12-25T10:00:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('citrus_maxima', 'tay_nguyen', 'grid_11p75_108p25', 'ven_duong_bui_ram', 'all', 0.780, 0, 'curated_baseline', '2026-12-25T10:00:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('citrus_maxima', 'dong_nam_bo', 'grid_11p25_107p25', 'ven_duong_bui_ram', 'all', 0.880, 0, 'curated_baseline', '2026-12-25T10:00:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('citrus_maxima', 'ngap_man_tram_nam_bo', 'grid_09p25_105p00', 'ven_duong_bui_ram', 'all', 0.910, 0, 'curated_baseline', '2026-12-25T10:00:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('citrus_aurantiifolia', 'tay_bac', 'grid_22p25_103p75', 'ven_duong_bui_ram', 'all', 0.760, 0, 'curated_baseline', '2026-12-25T10:00:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('citrus_aurantiifolia', 'dong_bac', 'grid_21p50_105p75', 'ven_duong_bui_ram', 'all', 0.800, 0, 'curated_baseline', '2026-12-25T10:00:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('citrus_aurantiifolia', 'bac_trung_bo_truong_son', 'grid_18p50_105p50', 'ven_duong_bui_ram', 'all', 0.820, 0, 'curated_baseline', '2026-12-25T10:00:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('citrus_aurantiifolia', 'tay_nguyen', 'grid_11p75_108p25', 'ven_duong_bui_ram', 'all', 0.840, 0, 'curated_baseline', '2026-12-25T10:00:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('citrus_aurantiifolia', 'dong_nam_bo', 'grid_11p25_107p25', 'ven_duong_bui_ram', 'all', 0.900, 0, 'curated_baseline', '2026-12-25T10:00:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('citrus_aurantiifolia', 'ngap_man_tram_nam_bo', 'grid_09p25_105p00', 'ven_duong_bui_ram', 'all', 0.920, 0, 'curated_baseline', '2026-12-25T10:00:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('capsicum_frutescens', 'tay_bac', 'grid_22p25_103p75', 'ven_duong_bui_ram', 'all', 0.840, 0, 'curated_baseline', '2026-12-25T10:00:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('capsicum_frutescens', 'dong_bac', 'grid_21p50_105p75', 'ven_duong_bui_ram', 'all', 0.820, 0, 'curated_baseline', '2026-12-25T10:00:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('capsicum_frutescens', 'bac_trung_bo_truong_son', 'grid_18p50_105p50', 'ven_duong_bui_ram', 'all', 0.860, 0, 'curated_baseline', '2026-12-25T10:00:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('capsicum_frutescens', 'tay_nguyen', 'grid_11p75_108p25', 'ven_duong_bui_ram', 'all', 0.880, 0, 'curated_baseline', '2026-12-25T10:00:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('capsicum_frutescens', 'dong_nam_bo', 'grid_11p25_107p25', 'ven_duong_bui_ram', 'all', 0.900, 0, 'curated_baseline', '2026-12-25T10:00:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('capsicum_frutescens', 'ngap_man_tram_nam_bo', 'grid_09p25_105p00', 'ven_duong_bui_ram', 'all', 0.860, 0, 'curated_baseline', '2026-12-25T10:00:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('allium_fistulosum', 'tay_bac', 'grid_22p25_103p75', 'ven_duong_bui_ram', 'all', 0.840, 0, 'curated_baseline', '2026-12-25T10:00:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('allium_fistulosum', 'dong_bac', 'grid_21p50_105p75', 'ven_duong_bui_ram', 'all', 0.860, 0, 'curated_baseline', '2026-12-25T10:00:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('allium_fistulosum', 'bac_trung_bo_truong_son', 'grid_18p50_105p50', 'ven_duong_bui_ram', 'all', 0.820, 0, 'curated_baseline', '2026-12-25T10:00:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('allium_fistulosum', 'tay_nguyen', 'grid_11p75_108p25', 'ven_duong_bui_ram', 'all', 0.880, 0, 'curated_baseline', '2026-12-25T10:00:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('allium_fistulosum', 'dong_nam_bo', 'grid_11p25_107p25', 'ven_duong_bui_ram', 'all', 0.800, 0, 'curated_baseline', '2026-12-25T10:00:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;
INSERT INTO entry_region_availability (entry_id, region_code, grid_cell_id, biome, season, availability_score, observation_count, source_type, updated_at)
VALUES ('allium_fistulosum', 'ngap_man_tram_nam_bo', 'grid_09p25_105p00', 'ven_duong_bui_ram', 'all', 0.780, 0, 'curated_baseline', '2026-12-25T10:00:00Z')
ON CONFLICT (entry_id, grid_cell_id, season) DO UPDATE SET
  region_code = EXCLUDED.region_code,
  biome = EXCLUDED.biome,
  availability_score = EXCLUDED.availability_score,
  observation_count = EXCLUDED.observation_count,
  source_type = EXCLUDED.source_type,
  updated_at = EXCLUDED.updated_at;

COMMIT;
