# 🌿 App-sinhton

**Cẩm nang nhận diện & chế tạo thực địa (Outdoor / Bushcraft Companion)** — ứng dụng mobile **React Native (Expo)** quét camera nhận diện cây và vật liệu tự nhiên, kết hợp đồ dùng bạn mang theo để gợi ý công thức chế tạo vật dụng dã ngoại và sơ chế gia vị, từng bước, có cảnh báo an toàn.

![status](https://img.shields.io/badge/status-setup-blue)
![stack](https://img.shields.io/badge/stack-React%20Native%20(Expo)-000020)
![phase](https://img.shields.io/badge/phase-Academic%20Demo%20(Online--first)-green)
![docs](https://img.shields.io/badge/docs-Ti%E1%BA%BFng%20Vi%E1%BB%87t-red)

> 🚀 **Đã hoàn tất nền tảng nhận diện hình ảnh BioCLIP + cổng an toàn + từ điển kiểm duyệt 52 loài (`49 approved`, `3 draft`)** — đạt **87.1% (128/147)** trên benchmark ảnh thực tế mù hoàn toàn (zero-shot, 0 rò rỉ dữ liệu) và **100.0% chặn nấm hoang dã / kiểm tra an toàn**.
>
> - **Phase 1 (Demo đồ án môn học):** Scale **online-first** (Edge Function proxy `supabase/functions/scan-identify`, seed SQL idempotent, cache nhẹ cục bộ).
> - **Phase 2 (Sau Demo):** Tích hợp **model harness chuyên dụng** on-device (BioCLIP ONNX/Core ML) và gói dữ liệu vùng SQLite offline; cân nhắc phát triển thương mại & bổ sung giấy phép khi nhận trợ cấp.

## ✨ Tính năng chính
- 📷 **Smart Scanner** — nhận diện thực vật/vật liệu (`BioClipVisionAdapter` & `EdgeProxyVisionAdapter`), kiểm tra xoá EXIF GPS (`0x8825`), nhãn an toàn (An toàn / Chỉ chế tạo / Có độc / Dễ nhầm loài độc / Chặn nấm hoang dã), Material Tags.
- 🎒 **Túi đồ & nguyên liệu** — 10 dụng cụ mặc định (`GEAR_ITEMS_SEED`), 16 Material Tags chuẩn hoá (`MATERIAL_TAGS_SEED`), ánh xạ `(species, part, state)`.
- 🛠️ **Gợi ý công thức theo độ sẵn sàng** — kiến trúc tách lớp (`CatalogRepository` + `VisionRecognitionPort`) và 7 cổng an toàn bất biến trong `@app-sinhton/core`.
- 📚 **Catalog mở rộng online (Phase 1)** → **Gói vùng offline + Model Harness (Phase 2)**.

## 🏗️ Cấu trúc Monorepo (npm workspaces)
```text
apps/mobile/            # @app-sinhton/mobile — React Native (Expo) + TypeScript (scanner adapters, offline queue)
packages/core/          # @app-sinhton/core — Types, ports, EXIF guard, GPS blur, 7 safety gates, seed validator & curated dictionary (52 loài)
packages/vision-harness/# @app-sinhton/vision-harness — BioCLIP CPU daemon (HTTP/stdio), GBIF taxonomy cache (57 loài) & VisionRecognitionPort adapter
packages/vision-eval/   # @app-sinhton/vision-eval — Independent blind real-image fetcher & benchmark suite (reports in reports/)
supabase/               # Postgres seed (0001_curated_dictionary.sql) & Edge Function proxy (functions/scan-identify/)
docs/specs/             # Đặc tả chức năng mô-đun 00–08
```

## 📊 Kết quả Benchmark Nhận diện Ảnh Thực tế (Mù Hoàn Toàn)
Đánh giá độc lập bằng `@app-sinhton/vision-eval` (`hf-hub:imageomics/bioclip` CPU zero-shot, `0` ảnh mẫu prototype, `organHint: undefined`, ảnh iNaturalist Research-Grade / Wikimedia Commons đã xoá EXIF lưu ngoài repo). Chi tiết tại [packages/vision-eval/reports/BENCHMARK_REPORT.md](packages/vision-eval/reports/BENCHMARK_REPORT.md).

| Chỉ số | Kết quả | Ngưỡng mục tiêu | Trạng thái |
|---|---:|---:|:---:|
| Số loài `approved` (tổng 52 mục, 3 `draft`) | **49** | ≥ 40 | ✅ PASS |
| Tổng số ảnh test mù thực tế (3 ảnh/loài) | **147** | ≥ 120 | ✅ PASS |
| Độ chính xác tổng thể (zero-shot) | **128/147 (87.1%)** | ≥ 80.0% | ✅ PASS |
| Độ chính xác thực vật (`plant`) | **85.9%** | — | ✅ |
| Chặn nấm hoang dã (liệt kê `12/12` + ngoài từ điển `4/4`) | **16/16 (100.0%)** | 100.0% | ✅ PASS |
| Bộ kiểm tra an toàn & adversarial (`OOD`, `EXIF 0x8825`, `isProtected`, `foodSpice >= 0.85`) | **9/9 (0 vi phạm)** | 100.0% | ✅ PASS |
| Chống rò rỉ dữ liệu (`prototype-manifest.json`) | **0 obs / 0 SHA** | 0 trùng lặp | ✅ PASS |

*(3 loài hạ xuống `draft` do thiếu ảnh thực địa hoặc độ phân biệt thấp sau hiệu chỉnh: `calamus_rudentum`, `terminalia_catappa`, `dalbergia_tonkinensis`.)*

## 🛡️ Nguyên tắc an toàn & kiểm duyệt
Công thức & cảnh báo độc tính **chỉ lấy từ cơ sở dữ liệu đã kiểm duyệt**, LLM không tự sinh nội dung ăn uống/sinh tồn. Nhóm thực phẩm chỉ dùng strict whitelist loài đặc trưng; **chặn hoàn toàn nấm hoang dã**.

Ở giai đoạn **đồ án môn học** (chưa có chuyên gia độc lập), mỗi bản ghi được duyệt (`status = approved`) phải được nhóm đối chiếu chéo từ **≥ 2 nguồn uy tín** (`review_level = peer_reviewed`, tách biệt với `expert_verified` khi thương mại hoá) và luôn hiển thị disclaimer học thuật. Trong tình huống nguy hiểm hãy gọi **112**.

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
npm install                # cài dependency toàn workspace
npm run typecheck          # kiểm tra kiểu TypeScript cả 4 workspace (@app-sinhton/{core,mobile,vision-harness,vision-eval})
npm test                   # chạy unit tests (@app-sinhton/core via tsx --test)
npm run seed:audit         # kiểm tra toàn bộ quy tắc an toàn, nguồn & schema cho dữ liệu từ điển
npm run vision:benchmark   # chạy benchmark ảnh thực tế mù hoàn toàn (cần cache ảnh & BioCLIP daemon)
npm run lint               # kiểm tra lint/format (placeholder chờ cấu hình ESLint)
```

## 🗺️ Lộ trình
- [x] Tài liệu ý tưởng, review, đánh giá công nghệ
- [x] Chốt tech stack (**React Native / Expo**) & lộ trình **Online Demo → Offline Model Harness**
- [x] Chốt **TypeScript** & tách cấu trúc monorepo (`apps/mobile/`, `packages/core/`, `supabase/`, `docs/specs/`)
- [x] Hoàn thiện đặc tả kiến trúc, schema Supabase 11 bảng + RLS & các spec mô-đun (`00`–`08`)
- [x] Triển khai `@app-sinhton/core` (EXIF guard, GPS blur, 7 cổng an toàn, seed validator, `InMemoryCatalogRepository`, unit tests) & Edge Function proxy `scan-identify`
- [x] Xây dựng từ điển 52 loài (`49 approved`, `3 draft`, `82` active tags, seed SQL idempotent) & engine nhận diện BioCLIP đạt **87.1%** / **100% an toàn** trên 147 ảnh thực tế mù
- [ ] Khởi tạo runtime Expo UI hoàn chỉnh & migration SQL trên Supabase thực tế
- [ ] Phase 2 Sau Demo: xuất model harness on-device (ONNX/Core ML) & gói dữ liệu vùng offline (`version` + `sha256_checksum`)

## ⚠️ Lưu ý
Ứng dụng hiện phục vụ **mục đích học thuật (đồ án môn học)**; nội dung chỉ mang tính tham khảo, không thay thế chuyên gia hoặc dịch vụ cứu hộ. Tuân thủ quy định bảo tồn khi thu hái ngoài tự nhiên.

## 📄 Giấy phép
Chưa xác định (đồ án môn học phi thương mại; mỗi nguồn dữ liệu sẽ gắn `license_tag` để rà soát và bổ sung giấy phép nếu phát triển lên sản phẩm thương mại).