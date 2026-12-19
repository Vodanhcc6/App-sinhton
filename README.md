# 🌿 App-sinhton

**Cẩm nang nhận diện & chế tạo thực địa (Outdoor / Bushcraft Companion)** — ứng dụng mobile **React Native (Expo)** quét camera nhận diện cây và vật liệu tự nhiên, kết hợp đồ dùng bạn mang theo để gợi ý công thức chế tạo vật dụng dã ngoại và sơ chế gia vị, từng bước, có cảnh báo an toàn.

![status](https://img.shields.io/badge/status-setup-blue)
![stack](https://img.shields.io/badge/stack-React%20Native%20(Expo)-000020)
![phase](https://img.shields.io/badge/phase-Academic%20Demo%20(Online--first)-green)
![docs](https://img.shields.io/badge/docs-Ti%E1%BA%BFng%20Vi%E1%BB%87t-red)

> 🚧 Giai đoạn khởi tạo — **đã chốt React Native (Expo)**, **chưa có mã nguồn**.
>
> - **Phase 1 (Demo đồ án môn học):** Scale **online-first** (catalog mở rộng không giới hạn cứng, nhận diện qua API proxy, cache nhẹ cục bộ).
> - **Phase 2 (Sau Demo):** Tích hợp **model harness chuyên dụng** và gói dữ liệu vùng offline; cân nhắc phát triển thương mại & bổ sung giấy phép khi nhận trợ cấp.

## ✨ Tính năng chính
- 📷 **Smart Scanner** — nhận diện thực vật/vật liệu, nhãn an toàn (An toàn / Chỉ chế tạo / Có độc / Dễ nhầm loài độc), Material Tags.
- 🎒 **Túi đồ & nguyên liệu** — preset dụng cụ, nguyên liệu đã tìm thấy.
- 🛠️ **Gợi ý công thức theo độ sẵn sàng** — "làm được ngay" hoặc "thiếu 1–2 thứ dễ kiếm quanh đây"; hướng dẫn từng bước.
- 📚 **Catalog mở rộng online (Phase 1)** → **Gói vùng offline + Model Harness (Phase 2)**.

## 🛡️ Nguyên tắc an toàn & kiểm duyệt
Công thức & cảnh báo độc tính **chỉ lấy từ cơ sở dữ liệu đã kiểm duyệt**, LLM không tự sinh nội dung ăn uống/sinh tồn. Nhóm thực phẩm chỉ dùng strict whitelist loài đặc trưng; **chặn hoàn toàn nấm hoang dã**.

Ở giai đoạn **đồ án môn học** (chưa có chuyên gia độc lập), mỗi bản ghi được duyệt (`status = approved`) phải được nhóm đối chiếu chéo từ **≥ 2 nguồn uy tín** (`review_level = peer_reviewed`, tách biệt với `expert_verified` khi thương mại hoá) và luôn hiển thị disclaimer học thuật. Trong tình huống nguy hiểm hãy gọi **112**.

## 📚 Tài liệu
| File | Nội dung |
|---|---|
| [docs/CONTEXT.md](docs/CONTEXT.md) | Ý tưởng, tính năng, kiến trúc dữ liệu, quyết định đã chốt & nhật ký quyết định |
| [docs/REVIEW.md](docs/REVIEW.md) | Nhận xét ý tưởng: rủi ro, phương án xử lý đã chốt, bước tiếp theo |
| [docs/TECH_EVALUATION.md](docs/TECH_EVALUATION.md) | Bảng đánh giá/xếp hạng công nghệ và lộ trình kỹ thuật 2 giai đoạn |
| [AGENTS.md](AGENTS.md) | Hướng dẫn, quy tắc an toàn và quy ước dữ liệu cho AI coding agent |

## 🏆 Xếp hạng công nghệ
| Hạng | Công nghệ | Điểm /100 | Trạng thái |
|:-:|---|:-:|:-:|
| 1 | React Native (Expo) | 82.5 | ✅ Đã chọn |
| 2 | Flutter | 82.0 | — |
| 3 | Native Kotlin + Swift | 75.5 | — |
| 4 | Kotlin Multiplatform | 72.5 | — |
| 5 | PWA / Capacitor | 71.5 | — |

## 🚀 Lệnh dự kiến (sau khi khởi tạo project Expo)
```bash
npm install        # cài dependency
npx expo start     # chạy dev server
npm test           # chạy unit test
npm run lint       # kiểm tra lint/format
```

## 🗺️ Lộ trình
- [x] Tài liệu ý tưởng, review, đánh giá công nghệ
- [x] Chốt tech stack (**React Native / Expo**) & lộ trình **Online Demo → Offline Model Harness**
- [ ] Xác nhận JS/TS & cấu trúc thư mục (`root` vs `apps/mobile/` + `supabase/`)
- [ ] Khởi tạo project Expo & thiết kế schema Supabase (`species`, `species_parts`, `material_tags`, `recipes`, `gear_items`, `license_tag`, `review_level`)
- [ ] Phase 1 Demo: API proxy nhận diện, catalog mở rộng (~80% vật dụng / ~20% gia vị whitelist), gợi ý theo độ sẵn sàng
- [ ] Phase 2 Sau Demo: xây dựng model harness chuyên dụng & gói dữ liệu vùng offline (`version` + `checksum`)

## ⚠️ Lưu ý
Ứng dụng hiện phục vụ **mục đích học thuật (đồ án môn học)**; nội dung chỉ mang tính tham khảo, không thay thế chuyên gia hoặc dịch vụ cứu hộ. Tuân thủ quy định bảo tồn khi thu hái ngoài tự nhiên.

## 📄 Giấy phép
Chưa xác định (đồ án môn học phi thương mại; mỗi nguồn dữ liệu sẽ gắn `license_tag` để rà soát và bổ sung giấy phép nếu phát triển lên sản phẩm thương mại).