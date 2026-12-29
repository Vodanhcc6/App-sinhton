# AGENTS.md — Hướng dẫn cho AI coding agent

## Dự án
App-sinhton: app mobile (iOS + Android) cẩm nang nhận diện & chế tạo thực địa (bushcraft). Quét camera → nhận diện loài/vật liệu → Material Tags → khớp với túi đồ → gợi ý công thức theo độ sẵn sàng.

- **Stack đã chốt:** **React Native (Expo) + TypeScript** (npm workspaces monorepo). Backend Phase 1: Supabase (Postgres 15 + RLS + Edge Functions proxy).
- **Lộ trình 2 giai đoạn:**
  - **Phase 1 (Demo đồ án môn học):** Scale **online-first**, catalog loài/công thức mở rộng không giới hạn cứng (giữ tỷ trọng ~80/20 vật dụng trại / gia vị strict whitelist).
  - **Phase 2 (Sau Demo):** Xây dựng các **model harness chuyên dụng** tích hợp on-device cùng gói vùng SQLite offline; cân nhắc thương mại hoá & bổ sung giấy phép dữ liệu/API khi có trợ cấp.

**Đọc trước khi làm việc:** [docs/CONTEXT.md](docs/CONTEXT.md) (nguồn sự thật), [docs/specs/00-monorepo-and-core-schema.md](docs/specs/00-monorepo-and-core-schema.md) (kiến trúc, schema 11 bảng, TypeScript ports & mục lục specs `01`–`07`), [docs/REVIEW.md](docs/REVIEW.md) (rủi ro & quyết định đã chốt), [docs/TECH_EVALUATION.md](docs/TECH_EVALUATION.md).

## Trạng thái
- Đã chốt **TypeScript** và tách vật lý **monorepo** (`apps/mobile/`, `packages/core/`, `supabase/`, `docs/specs/`).
- Đã có hợp đồng kiểu dữ liệu & ports trong `@app-sinhton/core`, cấu hình Workspace gốc và bộ đặc tả mô-đun `docs/specs/00`–`07`.
- Chưa cài runtime `expo`/`react-native` và chưa triển khai migration SQL / Edge Function code — sẽ thực hiện ở các PR triển khai tiếp theo.

## Lệnh (TypeScript Monorepo)
| Việc | Lệnh |
|---|---|
| Cài dependency | `npm install` |
| Kiểm tra kiểu TypeScript | `npm run typecheck` |
| Kiểm tra script và vị trí tệp kiểm thử trong các workspace | `npm run check:workspaces` |
| Chạy kiểm thử trong tất cả workspace | `npm test` |
| Kiểm tra quy tắc của kho mã | `npm run lint` |
| Chạy Expo dev server (sau khi scaffold runtime) | `npm --workspace=@app-sinhton/mobile run start` |

## Quy tắc bất biến về an toàn (KHÔNG vi phạm)
1. **LLM không được sinh công thức/hướng dẫn ăn uống/sinh tồn hay nhãn độc tính.** Chỉ hiển thị dữ liệu từ DB đã kiểm duyệt (`status = approved`).
2. LLM/Vision API chỉ trả `species_id`/`material_category` + `confidence`; dưới ngưỡng → "không chắc chắn", không gợi ý ăn.
3. Nhóm thực phẩm chỉ dùng **whitelist** loài không có loài độc tương đồng; **chặn nấm hoang dã**.
4. Không bao giờ kết luận "an toàn" chỉ từ 1 lần quét; luôn hiển thị cảnh báo loài dễ nhầm và disclaimer học thuật.
5. Loài thuộc diện bảo tồn → cảnh báo không thu hái.
6. Công thức rủi ro cao không được vào nhóm "thiếu ít" nếu thiếu thành phần an toàn.
7. *(Khi chưa có chuyên gia độc lập ở giai đoạn đồ án)* Bản ghi `status = approved` cho Demo phải được nhóm đối chiếu chéo từ **≥ 2 nguồn uy tín** (`review_level = peer_reviewed`, tách biệt rõ với `expert_verified` khi thương mại hoá) và luôn kèm disclaimer đồ án học thuật.

## Quy ước dữ liệu
- **Material Tag ID:** ASCII `snake_case`, ổn định, không dấu (ví dụ `xo_kho_de_chay`); nhãn tiếng Việt hiển thị lưu riêng (bảng i18n).
- Ánh xạ tag theo `(species, part, state)` chứ không chỉ theo loài.
- Mỗi bản ghi species/recipe có:
  - `status` (`draft` / `approved`)
  - `review_level` (`peer_reviewed` / `expert_verified`)
  - `reviewed_by`, `reviewed_at`, `sources`
  - `license_tag` (ví dụ `CC-BY`, `CC-BY-NC`, `academic-only`, `self-authored`) để dễ lọc/bổ sung giấy phép khi thương mại hoá.
- Gói vùng offline (Phase 2) có `version` + `checksum`.
- Nháp do LLM tạo phải ở `draft` cho đến khi người duyệt.

## Quy ước code
- Tài liệu & chuỗi UI: **tiếng Việt**; code, tên biến, commit: tiếng Anh.
- **Tách lớp dữ liệu (repository / vision adapter):** Logic khớp tag & xếp hạng viết thành module thuần, độc lập với nguồn dữ liệu để Phase 1 chạy online (Supabase + cache nhẹ) và Phase 2 cắm thêm gói SQLite offline + model harness chuyên dụng mà không phải viết lại UI/domain logic.
- **Không nhúng API key (Pl@ntNet, Plant.id, Gemini) vào app** — gọi qua proxy (Edge Function). Không commit `.env`/secret; dùng `.env.example`.
- GPS chỉ lấy foreground khi cần; làm mờ toạ độ khi gửi đi; xin đồng ý.
- UI chữ lớn, tương phản cao, một tay, có chế độ tối.
- Commit theo Conventional Commits; PR nhỏ, tập trung.

## Quy trình agent
1. Làm trên branch riêng, mở PR; không push thẳng `main`.
2. Thêm/cập nhật test (đặc biệt thuật toán khớp & xếp hạng, quy tắc an toàn); chạy lint + test trước khi báo xong.
3. Quyết định kỹ thuật mới → ghi vào "Nhật ký quyết định" của `docs/CONTEXT.md`.
4. Ghi nguồn và gắn `license_tag` cho mọi dữ liệu nguồn trước khi nhập (xem REVIEW #6).
5. Yêu cầu mơ hồ → hỏi lại, không suy đoán.
6. Không xoá/ghi đè tài liệu không liên quan.

## Cấu trúc repo
```text
package.json  tsconfig.base.json  .env.example  .gitignore
README.md  AGENTS.md
apps/mobile/                 # @app-sinhton/mobile (Expo + TypeScript)
packages/core/               # @app-sinhton/core (types, ports, matching, safety gates)
supabase/                    # config.toml, migrations/, seed/, functions/scan-identify/
docs/CONTEXT.md  docs/REVIEW.md  docs/TECH_EVALUATION.md
docs/specs/00..07-*.md       # Đặc tả chức năng mô-đun
.agents/environment.json  .agents/skills/
```
