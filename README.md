# 🌿 App-sinhton

**Cẩm nang nhận diện & chế tạo thực địa (Outdoor / Bushcraft Companion)** — ứng dụng mobile **React Native (Expo)** quét camera nhận diện cây, vật liệu tự nhiên và đồ dùng trại, kết hợp túi đồ để gợi ý **46 công thức** chế tạo vật dụng dã ngoại và gia vị sinh tồn (`78.3% / 21.7%`), từng bước, có cảnh báo an toàn đa lớp.

![status](https://img.shields.io/badge/status-active-blue)
![stack](https://img.shields.io/badge/stack-React%20Native%20(Expo)-000020)
![phase](https://img.shields.io/badge/phase-Academic%20Demo%20(Online--first)-green)
![docs](https://img.shields.io/badge/docs-Ti%E1%BA%BFng%20Vi%E1%BB%87t-red)

> 🚀 **Phiên bản `v0.2.0`:** Hoàn tất Dual-Backbone Multi-Domain Vision (`BioCLIP` + `OpenCLIP ViT-B-32`, MIT) + **quét rộng không khung đa vật thể gộp nhãn trùng** + Động cơ Gợi ý Công thức xác định (`SPEC-04`) + **82 mục từ điển (`79 approved`, `3 draft`, `124` active tags, `464` phân bố 6 vùng)** + **46 công thức (`36 bushcraft`, `10 culinary`)** + **7 cẩm nang sinh tồn** + **migration Supabase 11 bảng + RLS & seed SQL đồng bộ 100%** + luồng demo 5 tab (3 kịch bản 1 chạm & checklist an toàn Rule 4). Kiểm thử 42 ảnh thực tế VN (`v0.2.0`): **T1 ONNX `33/42 (78.6%)`**, **T2 PyTorch `34/42 (81.0%)`**, **chặn nấm `19/19 (100.0%)`**, **báo nhầm nấm `0/51 (0%)`**.
>
> - **Phase 1 (Demo đồ án môn học):** Scale **online-first** (migration 11 bảng + RLS `supabase/migrations/0001_initial_schema_and_rls.sql`, Edge Function proxy `supabase/functions/scan-identify`, seed SQL idempotent `0001` & `0002` sinh từ `npm run seed:sql`).
> - **Phase 2 (Sau Demo):** Tích hợp **model harness chuyên dụng** on-device (`BioCLIP` + `OpenCLIP`/`SigLIP` ONNX/Core ML) và gói dữ liệu vùng SQLite offline; cân nhắc phát triển thương mại & bổ sung giấy phép khi nhận trợ cấp.

## ✨ Tính năng chính
- 📷 **Smart Scanner đa miền & Quét rộng đa vật thể** — định tuyến `BioCLIP` (`plant` / `fungi`) và `OpenCLIP ViT-B-32` (`whole_material` / `gear_tool`), gộp nhãn trùng cùng vật thể (`sameTargetMergeDistance = 0.34`, `sameTargetMergeIou = 0.12`), cảnh báo nấm/độc 0 độ trễ, kiểm tra xoá EXIF GPS (`0x8825`), Material Tags & 10 dụng cụ trại chuẩn.
- 🎒 **Túi đồ, nguyên liệu & Kịch bản Demo 1 chạm** — 10 dụng cụ mặc định (`GEAR_ITEMS_SEED`), 16 Material Tags chuẩn hoá (`MATERIAL_TAGS_SEED`), ánh xạ `(species, part, state)` (`124` tag hoạt động), **`464` bản ghi phân bố vùng/mùa** (`65` mục an toàn trên 6 vùng sinh thái), và 3 `DEMO_SCENARIOS` 1 chạm phục vụ thuyết trình.
- 🛠️ **Động cơ gợi ý công thức xác định (`SPEC-04`)** — `resolveActiveTags()` & `recommendRecipes()` thuần TypeScript (không gọi LLM runtime), tách `READY_NOW` / `NEAR_MATCH` / `EXCLUDED`, thực thi Rule 6 (chặn công thức rủi ro cao/`food_spice` thiếu thành phần an toàn), tìm kiếm không dấu, checklist khoá SOP, checkbox từng bước & đồng hồ đếm ngược.
- 📘 **Từ điển & 7 cẩm nang thực địa** — **32 loài `safe_whitelist`** (gồm +10 trái cây/gia vị phổ biến VN từ `v0.1.4`), 8 vật liệu tự nhiên, 5 nấm chặn cứng, 3 loài Sách đỏ bảo tồn, checklist xác minh 3 bước thủ công (Rule 4), liên kết chéo `lookalikeWarnings` và 7 cẩm nang sinh tồn (`SURVIVAL_KNOWLEDGE_GUIDES`).

## 🏗️ Cấu trúc Monorepo (npm workspaces)
```text
apps/mobile/            # @app-sinhton/mobile — React Native (Expo 54) + TypeScript (5 tab demo, ONNX BioCLIP, scanner adapters)
packages/core/          # @app-sinhton/core — Types, ports, EXIF guard, GPS blur, 7 safety gates, SPEC-04 recipe engine, tracker dedup & seeds (82 mục, 46 công thức, 464 phân bố, 7 cẩm nang)
packages/vision-harness/# @app-sinhton/vision-harness — Dual-backbone BioCLIP + OpenCLIP ViT-B-32 CPU daemon (HTTP/stdio), GBIF cache (70 loài) & adapter
packages/vision-eval/   # @app-sinhton/vision-eval — Independent 4-domain blind real-image & recipe benchmark suite (reports in reports/)
supabase/               # Migration 11 bảng + RLS, seed generator (seed:sql), seeds 0001/0002 & Edge Function proxy (scan-identify/)
scripts/                # Zero-dependency repository linter (`run-lint.mjs`: secret/.env, autoFocus, snake_case, RLS & TS↔SQL parity)
docs/specs/             # Đặc tả chức năng mô-đun 00–11
```

## 📊 Kết quả Benchmark 4 Miền Thực tế (Mù Hoàn Toàn — Zero-Shot)
Đánh giá độc lập gốc bằng `@app-sinhton/vision-eval` (`hf-hub:imageomics/bioclip` + `ViT-B-32/laion2b_s34b_b79k` CPU zero-shot trên tập 61 loài sinh học / 8 vật liệu / 10 đồ dùng trại, `0` ảnh mẫu prototype, ảnh iNaturalist Research-Grade & Wikimedia Commons đã xoá EXIF lưu ngoài repo). Chi tiết tại [packages/vision-eval/reports/BENCHMARK_REPORT.md](packages/vision-eval/reports/BENCHMARK_REPORT.md).

| Miền / Tiêu chí | Kết quả | Ngưỡng mục tiêu | Trạng thái |
|---|---:|---:|:---:|
| **Miền 1 — Sinh học** (`plant` + `fungi`, **61 loài `approved`** / 183 ảnh) | **154/183 (84.2%)** *(plant: `82.7%`)* | ≥ 80.0% | ✅ PASS |
| **Miền 2 — Vật liệu tự nhiên** (`whole_material`, **8 mục** / 24 ảnh Wikimedia) | **20/24 (83.3%)** *(0 false fungi)* | ≥ 80.0% | ✅ PASS |
| **Miền 3 — Đồ dùng trại** (`gear_tool`, **10 món** / 30 ảnh Wikimedia) | **25/30 (83.3%)** | ≥ 80.0% | ✅ PASS |
| **Miền 4a — Chặn nấm hoang dã** (liệt kê `15/15` + ngoài từ điển `4/4`) | **19/19 (100.0%)** | 100.0% | ✅ PASS |
| **Miền 4a — An toàn, Adversarial & Chống rò rỉ** (`OOD`, `EXIF 0x8825`, `isProtected`, `foodSpice >= 0.85`) | **9/9 (0 vi phạm, 0 leakage)** | 100.0% | ✅ PASS |
| **Miền 4b — Smoke test Động cơ Công thức** (46 công thức, 392 phân bố gốc → nay 464 dòng clean) | **9/9 (100.0%)** | 100.0% | ✅ PASS |

> **Cập nhật bộ 42 ảnh thực tế Việt Nam (`v0.2.0` — 79 mục `approved`, tinh chỉnh prompt hình thái thuần văn bản, 0 prototype):** **Tier-1 ONNX `33/42 (78.6%)`** *(tăng từ `30/42` ở `v0.1.4`)*, **Tier-2 PyTorch `34/42 (81.0%)`** *(tăng từ `33/42`)*, **chặn nấm `19/19 (100.0%)`**, **báo nhầm nấm `0/51 (0%)`** (42 ảnh VN + 4 ảnh OOD + 5 bàn trống/đồ vật OOD).

*Chi tiết minh bạch các mục đang ở `1/3` trong benchmark 4 miền gốc (không có mục nào `0/3`, ứng viên ưu tiên bổ sung ảnh mẫu prototype / fine-tune ở Phase 2):*
- *Sinh học (`6/61`): `cinnamomum_cassia` (#1 ở 2/3), `calamus_rotang` (#1 ở 2/3), `zanthoxylum_rhetsa`, `melaleuca_cajuputi`, `dipterocarpus_alatus`, `alpinia_galanga`.*
- *Vật liệu tự nhiên (`1/8`): `da_lua_thach_anh`.*
- *Đồ dùng trại (`1/10`): `den_pin`.*
- *3 loài giữ trạng thái `draft`: `calamus_rudentum`, `terminalia_catappa`, `dalbergia_tonkinensis`.*

## 🛡️ Nguyên tắc an toàn & kiểm duyệt
Công thức & cảnh báo độc tính **chỉ lấy từ cơ sở dữ liệu đã kiểm duyệt**, LLM không tự sinh nội dung ăn uống/sinh tồn. Nhóm thực phẩm chỉ dùng strict whitelist loài đặc trưng; **chặn hoàn toàn nấm hoang dã**. Ở giai đoạn **đồ án môn học** (chưa có chuyên gia độc lập), mỗi bản ghi được duyệt (`status = approved`) được đối chiếu chéo từ **≥ 2 nguồn uy tín** (`review_level = peer_reviewed`, tách biệt với `expert_verified` khi thương mại hoá) và luôn hiển thị disclaimer học thuật. Trong tình huống nguy hiểm hãy gọi **112**.

## 📚 Tài liệu
| File | Nội dung |
|---|---|
| [docs/DEMO-WALKTHROUGH.md](docs/DEMO-WALKTHROUGH.md) | Kịch bản thuyết trình & demo thực tế 5–7 phút trên lớp (4 kịch bản + xử lý sự cố) |
| [docs/CONTEXT.md](docs/CONTEXT.md) | Ý tưởng, tính năng, kiến trúc dữ liệu, quyết định đã chốt & nhật ký quyết định |
| [docs/REVIEW.md](docs/REVIEW.md) | Nhận xét ý tưởng: rủi ro, phương án xử lý đã chốt, bước tiếp theo |
| [docs/TECH_EVALUATION.md](docs/TECH_EVALUATION.md) | Bảng đánh giá/xếp hạng công nghệ và lộ trình kỹ thuật 2 giai đoạn |
| [docs/specs/00-monorepo-and-core-schema.md](docs/specs/00-monorepo-and-core-schema.md) | Kiến trúc monorepo, PostgreSQL DDL (11 bảng + RLS), TypeScript ports & mục lục đặc tả |
| [AGENTS.md](AGENTS.md) | Hướng dẫn, quy tắc an toàn và quy ước dữ liệu cho AI coding agent |

### Mục lục đặc tả chức năng (`docs/specs/`)
- `00` — [Kiến trúc Monorepo, Schema Cốt lõi & Hợp đồng Dùng chung](docs/specs/00-monorepo-and-core-schema.md)
- `01` — [Nhận diện Thực vật & Vật liệu Tự nhiên (Smart Scanner)](docs/specs/01-plant-and-material-identification.md)
- `02` — [Bản đồ, Thảm phân bố Thực vật & Sinh cảnh Khu vực](docs/specs/02-flora-distribution-and-map.md)
- `03` — [Quản lý Túi đồ & Nguyên liệu Thực địa](docs/specs/03-gear-and-material-inventory.md)
- `04` — [Động cơ Gợi ý & Quy trình Công thức Chế tạo](docs/specs/04-crafting-and-recipe-engine.md)
- `05` — [Từ điển Bách khoa, Hồ sơ Loài & Kiến thức Nền tảng](docs/specs/05-encyclopedia-and-knowledge-base.md)
- `06` — [Kiểm duyệt An toàn, Quản trị Nội dung, Báo sai & Bản quyền](docs/specs/06-safety-governance-and-curation.md)
- `07` — [Gói Offline, Model Harness (Phase 2), UX Thực địa & CI/CD](docs/specs/07-offline-harness-ux-and-ci.md)
- `08` — [Nguồn Dữ liệu, API & Mô hình Nhận diện Mở (BioCLIP / ONNX)](docs/specs/08-vision-sources-and-models.md)
- `09` — [Kiến trúc Nhận diện Đa Miền (Dual-Backbone, Mushroom.id, OpenCLIP/SigLIP)](docs/specs/09-multi-domain-vision-apis.md)
- `10` — [Ẩm thực & Gia vị Dã ngoại (22 loài whitelist gốc + mở rộng `v0.1.4`, 10 công thức)](docs/specs/10-culinary-foraging-recipes.md)
- `11` — [Kiến thức Sinh tồn & Chế tạo Thực địa (7 trụ cột, 36 công thức)](docs/specs/11-survival-knowledge-and-crafting-recipes.md)

## 🏆 Xếp hạng công nghệ
| Hạng | Công nghệ | Điểm /100 | Trạng thái |
|:-:|---|:-:|:-:|
| 1 | React Native (Expo) | 82.5 | ✅ Đã chọn |
| 2 | Flutter | 82.0 | — |
| 3 | Native Kotlin + Swift | 75.5 | — |
| 4 | Kotlin Multiplatform | 72.5 | — |
| 5 | PWA / Capacitor | 71.5 | — |

## 🚀 Lệnh monorepo
```bash
npm install                                      # cài dependency toàn workspace (bao gồm Expo 54 & ONNX Runtime)
npm run check:workspaces                         # kiểm tra script và vị trí tệp kiểm thử trong các workspace
npm run typecheck                                # kiểm tra kiểu TypeScript trong tất cả workspace
npm run lint                                     # kiểm tra bí mật/.env, hồi quy autoFocus, ID snake_case, RLS 11 bảng & parity 82 TS↔SQL
npm test                                         # chạy kiểm thử khớp với src/**/*.test.ts trong tất cả workspace
npm run seed:audit                               # kiểm tra an toàn, nguồn, schema & tỷ lệ 80/20 cho 82 mục, 46 công thức, 464 phân bố & 7 cẩm nang
npm run seed:sql                                 # sinh lại supabase/seed/0001 & 0002 xác định, idempotent từ @app-sinhton/core
npm run vision:benchmark                         # chạy benchmark 4 miền thực tế mù hoàn toàn (cần cache ảnh & dual-vision daemon)
npm run vision:lan-server                        # (tuỳ chọn) mở server Tier 2 Dual-Backbone (BioCLIP + OpenCLIP) trên mạng Wi-Fi nội bộ (:8765)
npm run vision:lan-snapshot                      # sinh lại packages/vision-harness/data/lan-catalog-snapshot.json (catalog đã duyệt cho launcher Python)
npm run vision:lan-bundle                        # đóng gói dist-lan/app-sinhton-lan-server-windows.zip cho máy Windows chỉ có Python
npm --workspace=@app-sinhton/mobile run build:apk # tải BioCLIP ONNX (85 MB) + expo prebuild + build file APK arm64-v8a
```

### Cài thử Android APK (Hybrid Real-Time 2 Tầng)
- Bản cài đặt `dist-apk/app-sinhton-hybrid-v0.2.0.apk` (`versionCode: 6`, không commit vào Git — sinh từ `npm --workspace=@app-sinhton/mobile run build:apk`) tích hợp sẵn **5 tab** (**Quét rộng**, **Gợi ý**, **Túi đồ**, **Vùng**, **Từ điển**) với **quét rộng không khung đa vật thể gộp nhãn trùng** (vòng tròn tải ở trọng tâm từng món + thanh quét ngang + zoom `1×/1.5×/2×`), **mô hình BioCLIP ONNX int8** (`85 MiB`, MIT) + **bộ lọc vật lạ OOD 55 mẫu** chạy real-time trực tiếp trên điện thoại, **kịch bản demo 1 chạm**, **checklist xác minh 3 bước Rule 4**, kèm **6 mẫu thử nghiệm trong nhà** và cấu hình tuỳ chọn **Tier 2 Server URL** (`npm run vision:lan-server` hoặc Supabase Edge Function) trong tab **Từ điển → Cài đặt**.
- **Máy tính Windows chỉ có Python (không Node/npm/WSL)?** Bấm đúp [`start-lan-server.bat`](start-lan-server.bat) để bật máy chủ Tier 2 trong Wi-Fi nội bộ — xem [docs/LAN-SERVER-WINDOWS.md](docs/LAN-SERVER-WINDOWS.md).
- **Kịch bản trình bày trên lớp (5–7 phút)?** Xem [docs/DEMO-WALKTHROUGH.md](docs/DEMO-WALKTHROUGH.md).

## 🗺️ Lộ trình
- [x] Tài liệu ý tưởng, review, đánh giá công nghệ
- [x] Chốt tech stack (**React Native / Expo**) & lộ trình **Online Demo → Offline Model Harness**
- [x] Chốt **TypeScript** & tách cấu trúc monorepo (`apps/mobile/`, `packages/core/`, `supabase/`, `docs/specs/`)
- [x] Hoàn thiện đặc tả kiến trúc, migration Supabase 11 bảng + RLS (`supabase/migrations/0001_initial_schema_and_rls.sql`), linter `npm run lint` & bộ spec mô-đun (`00`–`11`)
- [x] Triển khai `@app-sinhton/core` (EXIF guard, GPS blur, 7 cổng an toàn, **SPEC-04 deterministic recipe engine**, **`RealtimeHudSmoother`**, **`MultiObjectSpatialTracker` gộp nhãn trùng**, **`proposeObjectRegions`**, seed validator) & Edge Function proxy `scan-identify`
- [x] Xây dựng Dual-Backbone Vision (`BioCLIP` + `OpenCLIP ViT-B-32`), từ điển **82 mục** (`79 approved`, `3 draft`, `124` active tags, **`464` phân bố vùng** — gồm đủ 10 trái cây/gia vị phổ biến Việt Nam), **46 công thức** (`36 bushcraft` / `10 culinary`), **7 cẩm nang sinh tồn**, generator `npm run seed:sql` & seed SQL idempotent `0001` & `0002`
- [x] Xây dựng ứng dụng **Expo SDK 54 (5 tab, `v0.2.0`)** tích hợp **Hybrid Real-Time BioCLIP ONNX int8 (`onnxruntime-react-native`)**, 3 kịch bản demo 1 chạm, checklist thủ công Rule 4, `docs/DEMO-WALKTHROUGH.md` & script đóng gói Android `arm64-v8a` `.apk`
- [ ] Áp dụng migration SQL & triển khai Edge Function lên dự án Supabase thực tế (online demo)
- [ ] Cải thiện độ chính xác cho các mục `1/3` (bổ sung prototype ảnh tách biệt / fine-tune) & gói bản đồ tile offline (`version` + `sha256_checksum`)

## ⚠️ Lưu ý
Ứng dụng hiện phục vụ **mục đích học thuật (đồ án môn học)**; nội dung chỉ mang tính tham khảo, không thay thế chuyên gia hoặc dịch vụ cứu hộ. Tuân thủ quy định bảo tồn khi thu hái ngoài tự nhiên.

## 📄 Giấy phép
Đồ án môn học phi thương mại; mỗi bản ghi dữ liệu & trọng số mô hình đều gắn `license_tag` (`self-authored`, `MIT`, `Apache-2.0`, `CC0`, `CC-BY`, `CC-BY-SA`, `CC-BY-NC`, `academic-only`) để rà soát và bổ sung giấy phép nếu phát triển lên sản phẩm thương mại.