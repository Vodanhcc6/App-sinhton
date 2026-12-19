# 🌿 App-sinhton

**Cẩm nang nhận diện & chế tạo thực địa (Outdoor / Bushcraft Companion)** — ứng dụng mobile **React Native (Expo)** quét camera nhận diện cây và vật liệu tự nhiên, kết hợp đồ dùng bạn mang theo để gợi ý công thức chế tạo vật dụng dã ngoại và sơ chế gia vị, từng bước, có cảnh báo an toàn.

![status](https://img.shields.io/badge/status-setup-blue)
![stack](https://img.shields.io/badge/stack-React%20Native%20(Expo)-000020)
![phase](https://img.shields.io/badge/phase-Academic%20Demo%20(Online--first)-green)
![docs](https://img.shields.io/badge/docs-Ti%E1%BA%BFng%20Vi%E1%BB%87t-red)

> 🚧 Giai đoạn thiết kế & khung monorepo — **đã chốt React Native (Expo) + TypeScript monorepo** và **đặc tả đầy đủ `docs/specs/00`–`07`**; chưa scaffold runtime Expo.
>
> - **Phase 1 (Demo đồ án môn học):** Scale **online-first** (catalog mở rộng không giới hạn cứng, nhận diện qua API proxy, cache nhẹ cục bộ).
> - **Phase 2 (Sau Demo):** Tích hợp **model harness chuyên dụng** và gói dữ liệu vùng offline; cân nhắc phát triển thương mại & bổ sung giấy phép khi nhận trợ cấp.

## ✨ Tính năng chính
- 📷 **Smart Scanner** — nhận diện thực vật/vật liệu, nhãn an toàn (An toàn / Chỉ chế tạo / Có độc / Dễ nhầm loài độc), Material Tags.
- 🎒 **Túi đồ & nguyên liệu** — preset dụng cụ, nguyên liệu đã tìm thấy.
- 🛠️ **Gợi ý công thức theo độ sẵn sàng** — "làm được ngay" hoặc "thiếu 1–2 thứ dễ kiếm quanh đây"; hướng dẫn từng bước.
- 📚 **Catalog mở rộng online (Phase 1)** → **Gói vùng offline + Model Harness (Phase 2)**.

## 🏗️ Cấu trúc Monorepo (npm workspaces)
```text
apps/mobile/     # @app-sinhton/mobile — React Native (Expo) + TypeScript
packages/core/   # @app-sinhton/core — Types, ports, matching engine & 7 safety gates
supabase/        # Postgres migrations, RLS, seed data & Edge Functions (scan-identify)
docs/specs/      # Đặc tả chức năng mô-đun 00–07
```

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
npm install        # cài dependency toàn workspace
npm run typecheck  # kiểm tra kiểu TypeScript cho @app-sinhton/core & @app-sinhton/mobile
npm run lint       # kiểm tra lint/format (placeholder chờ cấu hình ESLint)
npm test           # chạy unit test (placeholder chờ cấu hình test runner)
```

## 🗺️ Lộ trình
- [x] Tài liệu ý tưởng, review, đánh giá công nghệ
- [x] Chốt tech stack (**React Native / Expo**) & lộ trình **Online Demo → Offline Model Harness**
- [x] Chốt **TypeScript** & tách cấu trúc monorepo (`apps/mobile/`, `packages/core/`, `supabase/`, `docs/specs/`)
- [x] Hoàn thiện đặc tả kiến trúc, schema Supabase 11 bảng + RLS & các spec mô-đun (`00`–`07`)
- [ ] Khởi tạo runtime Expo, viết migration SQL & triển khai `@app-sinhton/core` + unit test
- [ ] Phase 1 Demo: API proxy nhận diện, catalog mở rộng (~80% vật dụng / ~20% gia vị whitelist), gợi ý theo độ sẵn sàng
- [ ] Phase 2 Sau Demo: xây dựng model harness chuyên dụng & gói dữ liệu vùng offline (`version` + `sha256_checksum`)

## ⚠️ Lưu ý
Ứng dụng hiện phục vụ **mục đích học thuật (đồ án môn học)**; nội dung chỉ mang tính tham khảo, không thay thế chuyên gia hoặc dịch vụ cứu hộ. Tuân thủ quy định bảo tồn khi thu hái ngoài tự nhiên.

## 📄 Giấy phép
Chưa xác định (đồ án môn học phi thương mại; mỗi nguồn dữ liệu sẽ gắn `license_tag` để rà soát và bổ sung giấy phép nếu phát triển lên sản phẩm thương mại).