# Project Context: Ứng dụng Cẩm nang Nhận diện & Chế tạo Thực địa (Outdoor / Bushcraft Companion)

## 1. Tổng quan ý tưởng (Elevator Pitch)
Ứng dụng di động đóng vai trò như một **cẩm nang nhận diện và chế tạo thực địa thông minh** dành cho người đi dã ngoại, cắm trại và trải nghiệm sinh tồn. Thông qua camera (cơ chế quét tra cứu nhanh tương tự Pokédex, **không** theo hướng game sưu tầm thú), ứng dụng nhận diện các loài thực vật và nguyên liệu tự nhiên xung quanh cùng mức độ an toàn của chúng; đồng thời kết hợp với **danh sách đồ dùng và nguyên liệu người dùng đang mang theo** để đề xuất các quy trình chế tạo vật dụng dã ngoại hoặc sơ chế gia vị từng bước. Hệ thống tự động **ưu tiên gợi ý những công thức đã đủ nguyên liệu để làm ngay, hoặc chỉ thiếu ít thành phần dễ tìm kiếm quanh khu vực hiện tại**.

---

## 2. Định hướng sản phẩm cốt lõi (Product Principles)
- **Công cụ thực địa thực dụng (Utility-first, không Gamification sưu tầm):** Tập trung vào tra cứu nhanh, chính xác ngoài thực tế thay vì cơ chế bắt/sưu tầm thẻ bài như game.
- **Quản lý đồ dùng & nguyên liệu hiện có (Gear & Material Inventory):** Người dùng khai báo trước hoặc cập nhật nhanh các dụng cụ mang theo (dao, bật lửa, dây dù, nồi nhỏ...) và nguyên liệu tự nhiên vừa tìm thấy.
- **Gợi ý thông minh theo độ sẵn sàng (Readiness-based Recommendation):**
  1. **Làm được ngay (100% match):** Đủ dụng cụ và nguyên liệu hiện có.
  2. **Thiếu ít & Dễ kiếm quanh đây (Near-match):** Chỉ thiếu 1–2 nguyên liệu phổ biến tại hệ sinh thái/vị trí GPS hiện tại.
- **An toàn sinh mạng là ưu tiên số 1 (Safety-by-Design):** Không để LLM tự sinh (hallucinate) công thức ăn uống/sinh tồn trực tiếp. Mọi công thức và cảnh báo độc tính phải đi từ cơ sở dữ liệu đã kiểm duyệt (Curated Database).

---

## 3. Các phân hệ chức năng chính (Core Features - MVP)

### 3.1. Nhận diện thực địa qua Camera (Smart Scanner)
- Quét nhận diện thực vật hoang dã (lá, thân, hoa, quả) và nguyên liệu tự nhiên phi thực vật (nhựa cây, tre nứa, xơ khô, đá, đất sét...).
- Trả về hồ sơ tra cứu trực quan:
  - Tên phổ thông (tiếng Việt), tên khoa học, đặc điểm nhận dạng cốt lõi.
  - **Nhãn cảnh báo an toàn:** An toàn / Chỉ dùng chế tạo đồ vật / Có độc / Dễ nhầm với loài độc.
  - **Thuộc tính vật liệu (Material Tags):** Ví dụ `xo_soi_ben_dai`, `xo_kho_de_chay`, `nhua_chong_tham`, `tinh_dau_xua_con_trung`, `gia_vi_thom_an_toan`.
  - Danh sách công thức có thể ứng dụng ngay từ nguyên liệu vừa quét.

### 3.2. Kiểm soát Đồ dùng & Nguyên liệu đang có (Current Loadout / Inventory)
- **Túi đồ mang theo (Gear Checklist):** Chọn nhanh preset trước chuyến đi (dao găm, đá lửa/bật lửa, bình nước, ca inox, dây buộc...) hoặc thêm thủ công.
- **Nguyên liệu hiện có (Available Materials):** Lưu tạm các nguyên liệu người dùng đã xác nhận tìm thấy quanh trại trong chuyến đi.

### 3.3. Động cơ Gợi ý & Quy trình Chế tạo (Crafting & Foraging Guide)
- **Phân nhóm công thức:**
  - **80% Vật dụng & Tiện ích trại (Bushcraft & Camp Hacks - Rủi ro thấp, ứng dụng cao):** Bùi nhùi/đuốc nhóm lửa, dây buộc tự nhiên, khói/sáp xua côn trùng, lọc nước thô, dụng cụ từ tre/gỗ, cọc/lều tạm...
  - **20% Gia vị & Sơ chế thực phẩm rừng (Strict Whitelist):** Chỉ mở cho các loài cực kỳ đặc trưng, không có loài độc tương đồng dễ nhầm lẫn (sả, lá lốt, tía tô, gừng rừng, màng tang, mắc khén...); chặn hoàn toàn gợi ý ăn nấm hoang dã ở giai đoạn MVP. Nhờ vận hành online ở giai đoạn Demo, danh mục loài và công thức có thể mở rộng liên tục không giới hạn cứng, đồng thời giữ tỷ trọng ~80/20 này.
- **Thuật toán xếp hạng ưu tiên (Ranking Logic):**
  - Ưu tiên 1: Công thức đủ 100% `Đồ dùng` + `Material Tags`.
  - Ưu tiên 2: Thiếu 1–2 `Material Tags` nhưng có độ phổ biến cao (`availability_score`) quanh vùng địa lý hiện tại.
  - Gợi ý rõ: *"Bạn chỉ cần tìm thêm [Xơ dừa / Cỏ khô] quanh khu vực này để hoàn thành"*.
- **Hướng dẫn từng bước (Step-by-step SOP):** Thời gian thực hiện, độ khó, dụng cụ bắt buộc, checklist xác minh an toàn 3 bước (với nhóm gia vị) và hướng dẫn thao tác chi tiết.

### 3.4. Chế độ Ngoại tuyến (Offline Regional Pack)
- Cho phép tải trước gói dữ liệu khu vực trước khi vào rừng/vùng mất sóng (bao gồm danh mục cây phổ biến theo vùng, toàn bộ công thức chế tạo và kho đồ cá nhân).
  - **Phase 1 (Demo đồ án):** Vận hành **online-first** để mở rộng nhanh danh mục loài/công thức và nhận diện qua API proxy (kèm cache nhẹ cục bộ cho túi đồ và lịch sử gần đây).
  - **Phase 2 (Sau Demo):** Xây dựng các **model harness chuyên dụng** tích hợp on-device kết hợp gói dữ liệu vùng offline (`version` + `checksum`) để hoạt động đầy đủ khi mất sóng.

---

## 4. Kiến trúc Dữ liệu 3 Tầng (Data Architecture)

| Tầng dữ liệu | Nguồn dữ liệu / Công nghệ | Vai trò trong hệ thống |
| :--- | :--- | :--- |
| **1. Nhận diện hình ảnh (Vision Layer)** | - **Pl@ntNet API** / **Plant.id** (thực vật)<br>- **Vision LLM - Gemini API** (vật liệu tự nhiên khác: đá, gỗ khô, nhựa cây, tre nứa...) | Chuyển hình ảnh camera thành `Species ID` hoặc `Material Category` kèm độ tin cậy (`confidence score`). |
| **2. Tri thức thực vật & Phân bố (Botanical & Geo Layer)** | - **Useful Tropical Plants** & **PFAF** (đặc tính sử dụng, độc tính)<br>- Tài liệu thực vật bản địa Việt Nam (*Cây cỏ Việt Nam*, *Cây thuốc & vị thuốc VN*)<br>- **GBIF API** / **iNaturalist API** (tần suất xuất hiện theo tọa độ GPS) | Ánh xạ loài cây sang `Material Tags`, cảnh báo độc tính, và tính điểm **"dễ kiếm quanh khu vực hiện tại"**. |
| **3. Công thức & Quy trình (Curated Recipe Layer)** | - Tự biên tập & kiểm duyệt thủ công (80–150 công thức chuẩn cho MVP) từ giáo trình Hướng đạo sinh, *Bushcraft 101*, *SAS Survival Handbook* & kinh nghiệm bản địa.<br>- Dùng LLM hỗ trợ bóc tách nháp cấu trúc JSON, con người duyệt 100% trước khi đưa vào DB. | Khớp nối theo **Material Tags** (thay vì cứng nhắc theo tên 1 loài cây) với **Gear Inventory** để gợi ý quy trình chế tạo chính xác, an toàn. |

---

## 5. Mô hình khớp nối dữ liệu cốt lõi (Tag-based Matching Schema)
Thay vì gắn cứng 1 công thức với 1 loài cây duy nhất, hệ thống liên kết qua **Material Tags** để tối đa hóa khả năng tận dụng nguyên liệu thực địa:

```text
[Loài cây / Vật liệu quét được] ──(ánh xạ)──> [Material Tags]
   VD: Vỏ tràm / Xơ dừa / Bông cỏ lau            └── tag: "xo_kho_de_chay"
   VD: Nhựa thông / Nhựa trám                    └── tag: "nhua_bat_lua"

[Túi đồ người dùng (Inventory)] + [Material Tags hiện có] ──(đối chiếu)──> [Công thức (Recipe)]
   VD: Bật lửa/Đá lửa + "xo_kho_de_chay" (đã có) + "nhua_bat_lua" (thiếu 1 - dễ kiếm)
   ==> Đề xuất ưu tiên: "Bùi nhùi nhóm lửa chống ẩm" (Độ sẵn sàng: 2/3 - Thiếu 1 nguyên liệu dễ tìm)
```

---

## 6. Các quyết định kỹ thuật & phạm vi đã chốt (Locked Decisions)
1. **Tech Stack Mobile:** **React Native (Expo)** (hệ sinh thái JavaScript/TypeScript), khớp với kỹ năng JS của nhóm.
2. **Kiến trúc theo giai đoạn (Online Demo → Offline Model Harness):**
   - **Phase 1 (Demo đồ án):** Scale **online-first** (đề xuất Supabase Postgres + Edge Functions proxy ẩn API key + cache nhẹ cục bộ cho túi đồ và lịch sử quét).
   - **Phase 2 (Sau Demo):** Xây dựng các **model harness chuyên dụng** tích hợp on-device và gói dữ liệu vùng SQLite offline (`version` + `checksum`).
3. **Phạm vi dữ liệu:** **Mở rộng không giới hạn cứng** (bỏ giới hạn 50 loài / 40 công thức của bản nháp cũ nhờ vận hành online), giữ định hướng ~80% vật dụng trại rủi ro thấp / ~20% gia vị strict whitelist; chặn hoàn toàn nấm hoang dã.
4. **Bối cảnh & Giấy phép:** Hiện là **đồ án môn học** (phi thương mại). Mỗi nguồn dữ liệu phải ghi nguồn và gắn metadata `license_tag` để sẵn sàng rà soát/bổ sung giấy phép khi nhận trợ cấp phát triển lên **sản phẩm thương mại**.
5. **Kiểm duyệt nội dung khi chưa có chuyên gia:** LLM chỉ hỗ trợ bóc tách nháp (`status = draft`); thành viên nhóm đối chiếu chéo từ **≥ 2 nguồn uy tín** trước khi duyệt (`review_level = peer_reviewed`, phân biệt rõ với `expert_verified` khi thương mại hoá) và luôn hiển thị disclaimer học thuật trên ứng dụng.
6. **Ngôn ngữ, Cấu trúc Monorepo & Bộ Đặc tả Mô-đun:** Chốt **TypeScript (strict)** và tách monorepo bằng npm workspaces (`apps/mobile/` cho `@app-sinhton/mobile`, `packages/core/` cho `@app-sinhton/core`, `supabase/` cho Postgres/RLS/Edge Functions, `docs/specs/` cho bộ đặc tả chức năng `00`–`07`).

---

## 7. Nhật ký quyết định
| Ngày | Quyết định |
|---|---|
| 2026-12-19 | Nhập tài liệu ý tưởng gốc (mobile-CK.zip) làm `CONTEXT.md`; cập nhật README/AGENTS/TECH_EVALUATION theo ý tưởng này |
| 2026-12-19 | Phát hiện cần làm rõ: xem [REVIEW.md](REVIEW.md) |
| 2026-12-19 | Chốt framework mobile: **React Native (Expo)** (nhóm thạo JS; hạng 1 trong bảng đánh giá 82.5/100) |
| 2026-12-19 | Chốt lộ trình 2 giai đoạn: **Phase 1 (Demo)** scale online; **Phase 2 (Sau Demo)** xây dựng **model harness chuyên dụng** tích hợp để chạy offline |
| 2026-12-19 | Chốt mục tiêu hiện tại là **đồ án môn học**; sẽ cân nhắc thương mại hoá và bổ sung giấy phép dữ liệu/API khi nhận trợ cấp → gắn `license_tag` ngay từ đầu |
| 2026-12-19 | Chưa có chuyên gia độc lập → áp dụng quy trình kiểm duyệt đối chiếu chéo ≥ 2 nguồn uy tín (`review_level = peer_reviewed`), chặn nấm hoang dã, giữ disclaimer học thuật |
| 2026-12-19 | Bỏ giới hạn cứng 50 loài / 40 công thức — mở rộng catalog online liên tục theo tỷ trọng ~80/20 |
| 2026-12-19 | Merge PR #1 (`docs/project-setup` → `main`) hoàn tất nền tảng tài liệu và cấu hình agent ban đầu |
| 2026-12-19 | Chốt **TypeScript (strict)** và tách vật lý monorepo npm workspaces (`apps/mobile/`, `packages/core/`, `supabase/`) để tái sử dụng domain core từ Phase 1 sang Phase 2 |
| 2026-12-19 | Xây dựng bộ đặc tả chức năng mô-đun `docs/specs/00`–`07` chốt schema 11 bảng chuẩn, RLS, từ vựng kiểm soát ASCII `snake_case`, ports & 7 quy tắc an toàn đa lớp |
| 2026-12-19 | Khảo sát & xác thực nguồn dữ liệu/mô hình mở (`docs/specs/08-vision-sources-and-models.md`) và cache phân loại GBIF/iNat cho 57 loài Việt Nam (`packages/vision-harness/data/gbif-taxonomy-cache.json`) |
| 2026-12-19 | Triển khai `@app-sinhton/core` (EXIF GPS `0x8825` guard, làm mờ GPS ô lưới `0.25°`, `evaluateScanSafetyGates` cho 7 quy tắc bất biến, `validateCatalogDataset`, `InMemoryCatalogRepository`, 15 unit tests), Edge Function proxy `supabase/functions/scan-identify/`, scanner adapters `@app-sinhton/mobile` và CI workflow `.github/workflows/ci.yml` |
| 2026-12-19 | Xây dựng `@app-sinhton/vision-harness` (BioCLIP `hf-hub:imageomics/bioclip` CPU-only MIT, prompt đa tầng TreeOfLife-10M, bỏ synonym khác chi tránh trôi embedding, Open-World Fungi Sentinel, bộ lọc ảnh phẳng/nhiễu trắng đẳng hướng 3 chiều) và từ điển kiểm duyệt 52 loài (`49 approved`, `3 draft`, `82` active tags, `supabase/seed/0001_curated_dictionary.sql`) |
| 2026-12-19 | Nghiệm thu benchmark mù độc lập (`@app-sinhton/vision-eval`): **49 loài `approved` / 147 ảnh thực tế**, đạt **87.1% (128/147)** zero-shot (`0` prototype leakage), **100.0% chặn nấm** (`12/12` liệt kê + `4/4` ngoài từ điển), **9/9 adversarial/an toàn pass**; hạ 3 loài xuống `draft` (`calamus_rudentum`, `terminalia_catappa`, `dalbergia_tonkinensis`) |
| 2026-12-19 | Nâng cấp hợp đồng `@app-sinhton/core`: thêm `MIT`/`Apache-2.0` vào `LicenseTag`, `gear_tool` vào `ScanOrganHint`, `openclip_vision`/`huggingface_router`/`mushroom_id` vào `ScanProvider`, `tasteAndAromaVi`/`culinaryPrepNoteVi`, `matchedGearId`, `SurvivalKnowledgeGuide`; triển khai động cơ gợi ý xác định `SPEC-04` (`resolveActiveTags`, `recommendRecipes` tách riêng bể tag thực phẩm vs tag hỗ trợ chế tạo như `ong_tre_nua`/`go_kho_nhom_lua` trên công thức `food_spice`) |
| 2026-12-19 | Nâng cấp Dual-Backbone Vision (`BioCLIP` + `OpenCLIP ViT-B-32`, MIT) trong `@app-sinhton/vision-harness`, mở rộng `supabase/functions/scan-identify` (routing `gear_tool`, `Mushroom.id v1` chỉ đọc `is_mushroom` bỏ `details.edibility`, `HF Inference Router` `/v1/chat/completions` JSON enum đóng), mở rộng `gbif-taxonomy-cache.json` lên **70 loài** (`SPEC-09`), từ điển **72 mục** (`69 approved`: 61 sinh học + 8 `natural_material`, 3 `draft`, `113` active tags, `392` phân bố vùng), **46 công thức** (`36 bushcraft_utility` / `10 food_spice` = `78.3%/21.7%`, `SPEC-10` & `SPEC-11`), **7 cẩm nang sinh tồn** và seed SQL idempotent `0001` & `0002` |
| 2026-12-19 | Nghiệm thu **benchmark 4 miền thực tế mù hoàn toàn** (242 ảnh thật, `0` prototype, `0` leakage, `0` vi phạm an toàn): Sinh học **`154/183 (84.2%)`** (61 loài, `0` loài `0/3`), Vật liệu tự nhiên **`20/24 (83.3%)`** (`0` false `blocked_fungi`), Đồ dùng trại **`25/30 (83.3%)`**, Chặn nấm **`19/19 (100.0%)`**, Adversarial **`9/9`**, Recipe Engine 46 công thức **`9/9 (100.0%)`**. Ghi nhận 8 mục `1/3` (`cinnamomum_cassia`, `calamus_rotang`, `zanthoxylum_rhetsa`, `melaleuca_cajuputi`, `dipterocarpus_alatus`, `alpinia_galanga`, `da_lua_thach_anh`, `den_pin`) làm ưu tiên bổ sung prototype/fine-tune ở Phase 2 |
| 2026-12-19 | Chốt trải nghiệm **Hybrid 2-Tier Real-Time Camera Scanner** trên **Android APK** (Expo SDK 54 + `onnxruntime-react-native` + `bioclip_vision_q8.onnx` 85 MiB int8 MIT + vector tiền tính `bioclip-text-embeddings.json` + `RealtimeHudSmoother` cảnh báo nấm/độc 0 độ trễ & đồng thuận 2/3 khung hình; kiểm chứng parity PyTorch-vs-ONNX `0.9672` trên 12 ảnh thật; tuỳ chọn Tier 2 server khi Khóa mẫu) |
| 2026-12-19 | Máy chủ LAN Tier-2 **chạy được trên Windows chỉ cần Python** (không Node/npm/WSL/bash): `start-lan-server.bat` + launcher thuần stdlib `packages/vision-harness/python/start_lan_server.py` (venv `.venv-lan`, torch CPU wheel, đợi `/health`, in IP LAN + hướng dẫn tường lửa); catalog đọc từ snapshot commit sẵn `packages/vision-harness/data/lan-catalog-snapshot.json` (chỉ `approved`, sinh bằng `npm run vision:lan-snapshot`, có test chống lệch); gói phát hành `npm run vision:lan-bundle` → `dist-lan/app-sinhton-lan-server-windows.zip`; hướng dẫn `docs/LAN-SERVER-WINDOWS.md` |
| 2026-12-19 | APK **v0.1.3**: máy chủ LAN Tier-2 được dùng **ngay khi quét Live** (`tier2LiveAssist`, mặc định bật: gửi ảnh 512px đã xoá EXIF tối đa 1 ảnh/1,5 giây, chỉ khi `/health` thông), HUD có dòng `🖥️ Máy chủ` (trạng thái kết nối + kết quả máy chủ; cảnh báo nấm/độc từ máy chủ cũng kích hoạt cảnh báo đỏ ngay); Cài đặt có nút **Lưu & kiểm tra kết nối**; `normalizeTier2ServerUrl` trong `@app-sinhton/core` tự sửa URL dán sai (`/health`, thiếu `http://`/`:8765`); lỗi Tier-2 hiển thị lý do tiếng Việt; `/reload` của daemon chỉ nhận từ localhost |
| 2026-12-19 | Nút chính màn Quét luôn là **📸 Khóa khung hình**: khi HUD chưa khoá được kết quả (vật ngoài từ điển bị lọc OOD từ v0.1.2), app chụp khung hiện tại → Tier 1 → mở bảng Khóa mẫu (tự đối chiếu Tier 2 nếu đã cấu hình). Chọn ảnh thư viện chỉ còn ở nút `🖼 Ảnh` (sửa lỗi hồi quy "toàn là chọn ảnh") |
| 2026-12-20 | APK **v0.1.4**: (1) Sửa lỗi `export-mobile-embeddings.py` truyền cả dict `taxonomy_cache` thay vì bản ghi GBIF từng loài & bỏ `matCos` khỏi `nonBioCos` Branch C; (2) mở rộng từ điển **79 mục `approved`** (`+10` trái cây/gia vị phổ biến VN: Dưa hấu, Xoài, Thanh long, Chôm chôm, Đu đủ, Vải thiều, Bưởi, Chanh ta, Ớt hiểm, Hành lá); (3) **quét rộng không khung đa vật thể** (`proposeObjectRegions` + `MultiObjectSpatialTracker` + `CentroidLoadMarker`, ONNX batch động `[K, 3, 224, 224]`, chọn `pictureSize` `4:3`, zoom `1×/1.5×/2×`, Modal Khóa toàn cảnh kèm ảnh & ghim số). Kết quả test 42 ảnh VN: Tier 1 trên 32 mẫu gốc tăng **15/32 (47%) → 25/32 (78%)**, tổng 42 mẫu T1 **30/42 (71.4%)**, T2 **33/42 (78.6%)**, chặn nấm **19/19 (100%)**, báo nhầm nấm **0/46** |
| 2026-12-25 | APK **v0.2.0** (`versionCode: 6`): (1) **Gộp nhãn trùng cùng vật thể** trong `MultiObjectSpatialTracker` (`sameTargetMergeDistance=0.34`, `sameTargetMergeIou=0.12`, ưu tiên giữ `hazard_alert` 0 độ trễ) & tinh chỉnh prompt hình thái thuần văn bản (0 prototype, 0 rò rỉ): **T1 ONNX `33/42 (78.6%)`**, **T2 PyTorch `34/42 (81.0%)`**, **chặn nấm `19/19 (100%)`**, **FP nấm `0/51 (0%)`**; (2) **Đồng bộ CSDL & CI**: migration 11 bảng + RLS `supabase/migrations/0001_initial_schema_and_rls.sql`, generator `npm run seed:sql`, bổ sung `72` dòng phân bố vùng cho 10 loài `v0.1.4` (**82 mục / 79 `approved` / 3 `draft`**, **464 dòng phân bố**, **46 công thức**), linter thực `npm run lint` (`scripts/run-lint.mjs`, 0 secret / no `autoFocus="on"` / `snake_case` / RLS & parity 82 TS↔SQL), **47/47 unit tests**; (3) **Hoàn thiện demo 5 tab & thuyết trình** (`DEMO_SCENARIOS` 1 chạm, checklist 3 bước thủ công Rule 4 cho `safe_whitelist`, lọc an toàn & nhảy chéo `lookalikeWarnings`, `docs/DEMO-WALKTHROUGH.md`) |
| 2026-12-25 | **Tách giao diện thành các view riêng** vì màn Quét và các tab dồn quá nhiều thứ, cảnh báo dễ bị chìm. Giữ 5 tab, thêm ngăn xếp điều hướng tự viết (`apps/mobile/src/navigation/`, không thêm thư viện): Quét → Kết quả → Thêm vào túi; Công thức → Chi tiết → Làm từng bước; Từ điển → Hồ sơ → Thêm. Cài đặt, máy chủ, dữ liệu mẫu có màn riêng. Chốt chặn trên UI gom về `apps/mobile/src/safety/ui-gates.ts` và có test; checklist luôn trống khi mở lại màn. |
| 2026-12-27 | Dùng riêng `MaterialCommunityIcons` qua `@expo/vector-icons` để đóng gói một phông biểu tượng, giữ ký hiệu và màu tương phản nhất quán trên iOS và Android. Nếu phông chưa tải được, huy hiệu dùng ký hiệu văn bản và tab đang chọn tô nổi nhãn. Giữ điều hướng hiện tại trên Expo SDK 54. Hoãn Expo Router và `@expo/ui` đến đợt nâng SDK cần thiết cho phương án tích hợp dự kiến. |
| 2026-12-28 | **Làm gọn mọi màn theo [DESIGN-SYSTEM.md](DESIGN-SYSTEM.md):** thông tin phụ nằm trong mục đóng mở, bộ lọc nằm sau nút Lọc, thêm trang Tuỳ chọn hiển thị để người dùng tự bật tắt. Cảnh báo độc, nấm, bảo tồn, loài dễ nhầm, checklist, lời nhắc học thuật và 112 không được thu gọn hoặc tắt. Trên camera, màu chỉ dùng cho an toàn; nút điều khiển đen trắng; loài bảo tồn được cảnh báo ngay khi quét. |
| 2026-12-29 | **Gia cố an toàn P0 & hợp nhất nhánh về `main`:** (1) Bổ sung `mergeTier1AndTier2Responses` trong `@app-sinhton/core` (nối vào `MultiObjectSpatialTracker.mergeServerVerification` và `ScanSessionProvider`) bảo toàn cảnh báo `blocked_fungi`/`toxic`/`isProtected` trên máy trước kết quả Tier-2 và khoá `foodSpiceAllowed` khi hai tầng không đồng thuận loài; (2) `buildWhitelistChecklistVi` sinh checklist xác minh 3 bước riêng theo đặc điểm nhận dạng & `lookalikeWarnings` của từng loài `safe_whitelist`; (3) Hoàn thiện `ICON_FALLBACK` cho toàn bộ biểu tượng `MaterialCommunityIcons` kèm test tự động & khôi phục `<LookalikeList>` có link bấm trên `ScanResultScreen`/`ScanAddScreen`/`AddMaterialScreen`; (4) Merge chuỗi PR `#7 → #8 → #6` và hợp nhất `feat/mobile-hybrid-realtime-apk` về `main`. |
| 2026-12-29 | **Cải tiến toàn diện sau thử nghiệm máy Android thật (`fix/vision-debias-ui-tier2`, APK `v0.2.2` / `versionCode: 7`):** (1) **Gỡ bias & lọc OOD/nấm nhầm không hack theo test case:** cân bằng vector taxonomy/mô tả (`0.72/0.28`), mở rộng bộ distractor chung đồ bếp/nông sản/nội thất (`74` BioCLIP + `32` OpenCLIP), kích hoạt **OpenCLIP ViT-B-32** đối chiếu OOD & xác thực nấm ngay trong chế độ `species` của Tier-2, làm dịu `species_temperature` (`0.0095 → 0.020`) + giảm xóc độ tin cậy theo raw cosine, bỏ margin nấm âm (`-0.008 → +0.015`), chặn top-1 nấm chưa xác thực ở Tier-1 và xuất lại `bioclip-text-embeddings.json` (hồi quy 50 khung bếp từ video thật đạt **`50/50 unidentified`, `0` báo nhầm nấm/độc/whitelist** trên cả Tier-1 & Tier-2, giữ **`100%` chặn nấm thật** `13/13` listed + `20/20` Tier-2 unlisted); (2) **Chống tách nhiều chấm:** kiểm tra thung lũng màu/độ nổi trong `maybeSplitTwoPeaks`, nâng lọc nền gạch hoa + NMS chống lồng bbox, giới hạn `maxActiveTracks = 3`, hết hạn nhanh track `loading`/vô danh và gộp chấm trùng; (3) **Minh bạch đối chiếu máy chủ Tier-2:** chuẩn hoá `Tier2VerificationReport` (kết luận, độ trễ, top-3 ứng viên, lý do OOD/không đồng thuận), sửa vùng crop tối thiểu `>= 40%` / rơi về tâm ảnh khi `cropSide = 0`, tự đối chiếu khi chuyển vật thể và hiện thẻ kết quả Tier-2 nổi bật ngay dưới tiêu đề `ScanResultScreen` + dòng trạng thái máy chủ gọn trên `ScannerScreen`; (4) **Sửa lỗi bố cục Android:** tách khung ảnh dọc căn giữa cố định (`computeContainedImageRect`) khỏi thanh ghim dự phòng, gộp thẻ `CHẶN NẤM` trùng (`dedupeHazardGroups`), giới hạn chiều cao hộp cảnh báo (`34%`), bỏ nhãn nổi trùng phía sau `LiveHazardCard`, ưu tiên `zIndex` marker nguy hiểm, đưa dải chip xuống dòng riêng và nêu rõ loài nghi ngờ + `<LookalikeList>` khi `low_confidence`. |
