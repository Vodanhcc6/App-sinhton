# 🌿 App-sinhton

**Cẩm nang nhận diện & chế tạo thực địa (Outdoor / Bushcraft Companion)** — ứng dụng mobile **React Native (Expo)** quét camera nhận diện cây, vật liệu tự nhiên và đồ dùng trại, kết hợp túi đồ để gợi ý **46 công thức** chế tạo vật dụng dã ngoại và gia vị sinh tồn (`78.3% / 21.7%`), từng bước, có cảnh báo an toàn đa lớp.

![status](https://img.shields.io/badge/status-active-blue)
![stack](https://img.shields.io/badge/stack-React%20Native%20(Expo)-000020)
![phase](https://img.shields.io/badge/phase-Academic%20Demo%20(Online--first)-green)
![docs](https://img.shields.io/badge/docs-Ti%E1%BA%BFng%20Vi%E1%BB%87t-red)

> 🚀 **Đã hoàn tất Dual-Backbone Multi-Domain Vision (`BioCLIP` + `OpenCLIP ViT-B-32`, MIT) + Động cơ Gợi ý Công thức xác định (`SPEC-04`) + 72 mục từ điển (`69 approved`, `3 draft`) + 46 công thức (`36 bushcraft`, `10 culinary`) + 7 cẩm nang kỹ năng sinh tồn** — đạt **`84.2%` sinh học (`154/183`)**, **`83.3%` vật liệu tự nhiên (`20/24`)**, **`83.3%` đồ dùng trại (`25/30`)**, **`100.0%` chặn nấm hoang dã (`19/19`)**, **`9/9` kiểm tra an toàn & `9/9` smoke test 46 công thức** (zero-shot, 0 rò rỉ dữ liệu).
>
> - **Phase 1 (Demo đồ án môn học):** Scale **online-first** (Edge Function proxy `supabase/functions/scan-identify` hỗ trợ Pl@ntNet v2 / Plant.id v3 / Mushroom.id v1 / Gemini closed enum / HF Inference Router / BioCLIP harness, seed SQL idempotent `0001` & `0002`).
> - **Phase 2 (Sau Demo):** Tích hợp **model harness chuyên dụng** on-device (`BioCLIP` + `OpenCLIP`/`SigLIP` ONNX/Core ML) và gói dữ liệu vùng SQLite offline; cân nhắc phát triển thương mại & bổ sung giấy phép khi nhận trợ cấp.

## ✨ Tính năng chính
- 📷 **Smart Scanner đa miền** — định tuyến `BioCLIP` (`plant` / `fungi`) và `OpenCLIP ViT-B-32` (`whole_material` / `gear_tool`), kiểm tra xoá EXIF GPS (`0x8825`), nhãn an toàn (An toàn / Chỉ chế tạo / Có độc / Dễ nhầm loài độc / Chặn nấm hoang dã), Material Tags & 10 dụng cụ trại chuẩn.
- 🎒 **Túi đồ & nguyên liệu** — 10 dụng cụ mặc định (`GEAR_ITEMS_SEED`), 16 Material Tags chuẩn hoá (`MATERIAL_TAGS_SEED`), ánh xạ `(species, part, state)` (`113` tag hoạt động) & `392` bản ghi phân bố vùng/mùa (`CURATED_REGION_AVAILABILITY`).
- 🛠️ **Động cơ gợi ý công thức xác định (`SPEC-04`)** — `resolveActiveTags()` & `recommendRecipes()` thuần TypeScript (không gọi LLM runtime), tách `READY_NOW` / `NEAR_MATCH` / `EXCLUDED`, thực thi Rule 6 (chặn công thức rủi ro cao/`food_spice` thiếu thành phần an toàn), gợi ý nguyên liệu thiếu theo vùng & xếp hạng `0.60 / 0.30 / 0.10`.
- 📘 **Từ điển & 7 cẩm nang thực địa** — 22 loài gia vị `safe_whitelist` đầy đủ `tasteAndAromaVi` & `culinaryPrepNoteVi`, 8 vật liệu tự nhiên, 5 nấm chặn cứng, 3 loài Sách đỏ bảo tồn và 7 cẩm nang sinh tồn (`SURVIVAL_KNOWLEDGE_GUIDES`).

## 🏗️ Cấu trúc Monorepo (npm workspaces)
```text
apps/mobile/            # @app-sinhton/mobile — React Native (Expo) + TypeScript (scanner adapters, offline queue, recipes helper)
packages/core/          # @app-sinhton/core — Types, ports, EXIF guard, GPS blur, 7 safety gates, SPEC-04 recipe engine, seed validator & curated seeds (72 mục, 46 công thức, 392 phân bố, 7 cẩm nang)
packages/vision-harness/# @app-sinhton/vision-harness — Dual-backbone BioCLIP + OpenCLIP ViT-B-32 CPU daemon (HTTP/stdio), GBIF cache (70 loài) & adapter
packages/vision-eval/   # @app-sinhton/vision-eval — Independent 4-domain blind real-image & recipe benchmark suite (reports in reports/)
supabase/               # Postgres seeds (0001_curated_dictionary.sql, 0002_curated_recipes_and_availability.sql) & Edge Function proxy (scan-identify/)
docs/specs/             # Đặc tả chức năng mô-đun 00–11
```

## 📊 Kết quả Benchmark 4 Miền Thực tế (Mù Hoàn Toàn — Zero-Shot)
Đánh giá độc lập bằng `@app-sinhton/vision-eval` (`hf-hub:imageomics/bioclip` + `ViT-B-32/laion2b_s34b_b79k` CPU zero-shot, `0` ảnh mẫu prototype, ảnh iNaturalist Research-Grade & Wikimedia Commons đã xoá EXIF lưu ngoài repo). Chi tiết tại [packages/vision-eval/reports/BENCHMARK_REPORT.md](packages/vision-eval/reports/BENCHMARK_REPORT.md).

| Miền / Tiêu chí | Kết quả | Ngưỡng mục tiêu | Trạng thái |
|---|---:|---:|:---:|
| **Miền 1 — Sinh học** (`plant` + `fungi`, **61 loài `approved`** / 183 ảnh) | **154/183 (84.2%)** *(plant: `82.7%`)* | ≥ 80.0% | ✅ PASS |
| **Miền 2 — Vật liệu tự nhiên** (`whole_material`, **8 mục** / 24 ảnh Wikimedia) | **20/24 (83.3%)** *(0 false fungi)* | ≥ 80.0% | ✅ PASS |
| **Miền 3 — Đồ dùng trại** (`gear_tool`, **10 món** / 30 ảnh Wikimedia) | **25/30 (83.3%)** | ≥ 80.0% | ✅ PASS |
| **Miền 4a — Chặn nấm hoang dã** (liệt kê `15/15` + ngoài từ điển `4/4`) | **19/19 (100.0%)** | 100.0% | ✅ PASS |
| **Miền 4a — An toàn, Adversarial & Chống rò rỉ** (`OOD`, `EXIF 0x8825`, `isProtected`, `foodSpice >= 0.85`) | **9/9 (0 vi phạm, 0 leakage)** | 100.0% | ✅ PASS |
| **Miền 4b — Smoke test Động cơ Công thức** (46 công thức, 392 phân bố vùng) | **9/9 (100.0%)** | 100.0% | ✅ PASS |

*Chi tiết minh bạch các mục đang ở `1/3` (không có mục nào `0/3`, ứng viên ưu tiên bổ sung ảnh mẫu prototype / fine-tune ở Phase 2):*
- *Sinh học (`6/61`): `cinnamomum_cassia` (#1 ở 2/3), `calamus_rotang` (#1 ở 2/3), `zanthoxylum_rhetsa`, `melaleuca_cajuputi`, `dipterocarpus_alatus`, `alpinia_galanga`.*
- *Vật liệu tự nhiên (`1/8`): `da_lua_thach_anh`.*
- *Đồ dùng trại (`1/10`): `den_pin`.*
- *3 loài giữ trạng thái `draft`: `calamus_rudentum`, `terminalia_catappa`, `dalbergia_tonkinensis`.*

## 🛡️ Nguyên tắc an toàn & kiểm duyệt
Công thức & cảnh báo độc tính **chỉ lấy từ cơ sở dữ liệu đã kiểm duyệt**, LLM không tự sinh nội dung ăn uống/sinh tồn. Nhóm thực phẩm chỉ dùng strict whitelist loài đặc trưng; **chặn hoàn toàn nấm hoang dã**. Ở giai đoạn **đồ án môn học** (chưa có chuyên gia độc lập), mỗi bản ghi được duyệt (`status = approved`) được đối chiếu chéo từ **≥ 2 nguồn uy tín** (`review_level = peer_reviewed`, tách biệt với `expert_verified` khi thương mại hoá) và luôn hiển thị disclaimer học thuật. Trong tình huống nguy hiểm hãy gọi **112**.

## 📚 Tài liệu
| File | Nội dung |
|---|---|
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
- `10` — [Ẩm thực & Gia vị Dã ngoại (22 loài whitelist, 10 công thức)](docs/specs/10-culinary-foraging-recipes.md)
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
npm run typecheck                                # kiểm tra kiểu TypeScript cả 4 workspace (@app-sinhton/{core,mobile,vision-harness,vision-eval})
npm test                                         # chạy unit tests (@app-sinhton/core + vision-harness via tsx --test — 38/38 pass)
npm run seed:audit                               # kiểm tra an toàn, nguồn, schema & tỷ lệ 80/20 cho toàn bộ từ điển, 46 công thức, 392 phân bố & 7 cẩm nang
npm run vision:benchmark                         # chạy benchmark 4 miền thực tế mù hoàn toàn (cần cache ảnh & dual-vision daemon)
npm run vision:lan-server                        # (tuỳ chọn) mở server Tier 2 Dual-Backbone (BioCLIP + OpenCLIP) trên mạng Wi-Fi nội bộ (:8765)
npm run vision:lan-snapshot                      # sinh lại packages/vision-harness/data/lan-catalog-snapshot.json (catalog đã duyệt cho launcher Python)
npm run vision:lan-bundle                        # đóng gói dist-lan/app-sinhton-lan-server-windows.zip cho máy Windows chỉ có Python
npm --workspace=@app-sinhton/mobile run build:apk # tải BioCLIP ONNX (85 MB) + expo prebuild + build file APK arm64-v8a
```

### Cài thử Android APK (Hybrid Real-Time 2 Tầng)
- Bản cài đặt `dist-apk/app-sinhton-hybrid-v0.1.4.apk` (không commit vào Git — sinh từ `npm --workspace=@app-sinhton/mobile run build:apk`) tích hợp sẵn **5 tab** (**Quét rộng**, **Gợi ý**, **Túi đồ**, **Vùng**, **Từ điển**) với **quét rộng không khung đa vật thể** (vòng tròn tải ở trọng tâm từng món + thanh quét ngang + zoom `1×/1.5×/2×`), **mô hình BioCLIP ONNX int8** (`85 MiB`, MIT, đã sửa lỗi GBIF lineage) + **bộ lọc vật lạ OOD 55 mẫu** chạy real-time trực tiếp trên điện thoại, kèm **6 mẫu thử nghiệm trong nhà** và cấu hình tuỳ chọn **Tier 2 Server URL** (`npm run vision:lan-server` hoặc Supabase Edge Function) trong tab **Từ điển → Cài đặt**.
- **Máy tính Windows chỉ có Python (không Node/npm/WSL)?** Bấm đúp [`start-lan-server.bat`](start-lan-server.bat) để bật máy chủ Tier 2 trong Wi-Fi nội bộ — xem [docs/LAN-SERVER-WINDOWS.md](docs/LAN-SERVER-WINDOWS.md).

## 🗺️ Lộ trình
- [x] Tài liệu ý tưởng, review, đánh giá công nghệ
- [x] Chốt tech stack (**React Native / Expo**) & lộ trình **Online Demo → Offline Model Harness**
- [x] Chốt **TypeScript** & tách cấu trúc monorepo (`apps/mobile/`, `packages/core/`, `supabase/`, `docs/specs/`)
- [x] Hoàn thiện đặc tả kiến trúc, schema Supabase 11 bảng + RLS & bộ spec mô-đun (`00`–`11`)
- [x] Triển khai `@app-sinhton/core` (EXIF guard, GPS blur, 7 cổng an toàn, **SPEC-04 deterministic recipe engine**, **`RealtimeHudSmoother`**, **`MultiObjectSpatialTracker`**, **`proposeObjectRegions`**, seed validator) & Edge Function proxy `scan-identify`
- [x] Xây dựng Dual-Backbone Vision (`BioCLIP` + `OpenCLIP ViT-B-32`), từ điển **82 mục** (`79 approved`, `3 draft`, `124` active tags, `392` phân bố vùng — gồm +10 trái cây/gia vị phổ biến Việt Nam `v0.1.4`), **46 công thức** (`36 bushcraft` / `10 culinary`), **7 cẩm nang sinh tồn**, seed SQL idempotent `0001` & `0002` — PASS toàn bộ 5 cổng nghiệm thu
- [x] Xây dựng ứng dụng **Expo SDK 54 (5 tab)** tích hợp **Hybrid Real-Time BioCLIP ONNX int8 (`onnxruntime-react-native`)** & script đóng gói Android `arm64-v8a` `.apk`
- [ ] Triển khai migration SQL & Edge Function lên dự án Supabase thực tế (online demo)
- [ ] Cải thiện độ chính xác cho các mục `1/3` (bổ sung prototype ảnh tách biệt / fine-tune) & gói bản đồ tile offline (`version` + `sha256_checksum`)

## ⚠️ Lưu ý
Ứng dụng hiện phục vụ **mục đích học thuật (đồ án môn học)**; nội dung chỉ mang tính tham khảo, không thay thế chuyên gia hoặc dịch vụ cứu hộ. Tuân thủ quy định bảo tồn khi thu hái ngoài tự nhiên.

## 📄 Giấy phép
Đồ án môn học phi thương mại; mỗi bản ghi dữ liệu & trọng số mô hình đều gắn `license_tag` (`self-authored`, `MIT`, `Apache-2.0`, `CC0`, `CC-BY`, `CC-BY-SA`, `CC-BY-NC`, `academic-only`) để rà soát và bổ sung giấy phép nếu phát triển lên sản phẩm thương mại.