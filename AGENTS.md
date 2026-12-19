# AGENTS.md — Hướng dẫn cho AI coding agent

## Dự án
App-sinhton: app mobile (iOS + Android) cẩm nang nhận diện & chế tạo thực địa (bushcraft). Quét camera → nhận diện loài/vật liệu → Material Tags → khớp với túi đồ → gợi ý công thức theo độ sẵn sàng. Offline-first.

**Đọc trước khi làm việc:** [docs/CONTEXT.md](docs/CONTEXT.md) (nguồn sự thật), [docs/REVIEW.md](docs/REVIEW.md) (rủi ro/câu hỏi mở), [docs/TECH_EVALUATION.md](docs/TECH_EVALUATION.md).

## Trạng thái
- Chưa có mã nguồn; **framework chưa chốt** (Expo ≈ Flutter). **Không tự khởi tạo project** khi chưa được người dùng xác nhận.
- Khi chốt: điền bảng "Lệnh", cập nhật `.agents/environment.json` và nhật ký quyết định trong `docs/CONTEXT.md`.

## Lệnh (điền sau khi có project)
| Việc | Lệnh |
|---|---|
| Cài dependency | _TBD_ |
| Chạy | _TBD_ |
| Test | _TBD_ |
| Lint/format | _TBD_ |

## Quy tắc bất biến về an toàn (KHÔNG vi phạm)
1. **LLM không được sinh công thức/hướng dẫn ăn uống/sinh tồn hay nhãn độc tính.** Chỉ hiển thị dữ liệu từ DB đã kiểm duyệt (`status = approved`).
2. LLM/Vision API chỉ trả `species_id`/`material_category` + `confidence`; dưới ngưỡng → "không chắc chắn", không gợi ý ăn.
3. Nhóm thực phẩm chỉ dùng **whitelist** loài không có loài độc tương đồng; **chặn nấm hoang dã**.
4. Không bao giờ kết luận "an toàn" chỉ từ 1 lần quét; luôn hiển thị cảnh báo loài dễ nhầm và disclaimer.
5. Loài thuộc diện bảo tồn → cảnh báo không thu hái.
6. Công thức rủi ro cao không được vào nhóm "thiếu ít" nếu thiếu thành phần an toàn.

## Quy ước dữ liệu
- **Material Tag ID:** ASCII `snake_case`, ổn định, không dấu (ví dụ `xo_kho_de_chay`); nhãn tiếng Việt hiển thị lưu riêng (bảng i18n).
- Ánh xạ tag theo `(species, part, state)` chứ không chỉ theo loài.
- Mỗi bản ghi species/recipe có `status` (draft/approved), `reviewed_by`, `reviewed_at`, `sources`.
- Gói vùng offline có `version` + `checksum`.
- Nháp do LLM tạo phải ở `draft` cho đến khi người duyệt.

## Quy ước code
- Tài liệu & chuỗi UI: **tiếng Việt**; code, tên biến, commit: tiếng Anh.
- Offline-first: tra cứu/ khớp công thức/ kho đồ chạy local (SQLite), không phụ thuộc mạng.
- **Không nhúng API key (Pl@ntNet, Plant.id, Gemini) vào app** — gọi qua proxy (Edge Function). Không commit `.env`/secret; dùng `.env.example`.
- GPS chỉ lấy foreground khi cần; làm mờ toạ độ khi gửi đi; xin đồng ý.
- UI chữ lớn, tương phản cao, một tay, có chế độ tối.
- Commit theo Conventional Commits; PR nhỏ, tập trung.

## Quy trình agent
1. Làm trên branch riêng, mở PR; không push thẳng `main`.
2. Thêm/cập nhật test (đặc biệt thuật toán khớp & xếp hạng, quy tắc an toàn); chạy lint + test trước khi báo xong.
3. Quyết định kỹ thuật mới → ghi vào "Nhật ký quyết định" của `docs/CONTEXT.md`.
4. Kiểm tra giấy phép dữ liệu nguồn trước khi nhập (xem REVIEW #6).
5. Yêu cầu mơ hồ → hỏi lại, không suy đoán.
6. Không xoá/ghi đè tài liệu không liên quan.

## Cấu trúc repo
```
README.md  AGENTS.md
docs/CONTEXT.md  docs/REVIEW.md  docs/TECH_EVALUATION.md
.agents/environment.json  .agents/skills/
```
