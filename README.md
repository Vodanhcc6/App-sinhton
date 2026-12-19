# 🌿 App-sinhton

**Cẩm nang nhận diện & chế tạo thực địa (Outdoor / Bushcraft Companion)** — quét camera nhận diện cây và vật liệu tự nhiên, kết hợp đồ dùng bạn mang theo để gợi ý công thức chế tạo vật dụng dã ngoại và sơ chế gia vị, từng bước, có cảnh báo an toàn.

![status](https://img.shields.io/badge/status-planning-orange)
![platform](https://img.shields.io/badge/platform-iOS%20%7C%20Android-blue)
![docs](https://img.shields.io/badge/docs-Ti%E1%BA%BFng%20Vi%E1%BB%87t-red)

> 🚧 Giai đoạn khởi tạo — **chưa có mã nguồn**. Framework chưa chốt (Expo ≈ Flutter, xem [đánh giá](docs/TECH_EVALUATION.md)).

## ✨ Tính năng MVP
- 📷 **Smart Scanner** — nhận diện thực vật/vật liệu, nhãn an toàn (An toàn / Chỉ chế tạo / Có độc / Dễ nhầm loài độc), Material Tags.
- 🎒 **Túi đồ & nguyên liệu** — preset dụng cụ, nguyên liệu đã tìm thấy.
- 🛠️ **Gợi ý công thức theo độ sẵn sàng** — "làm được ngay" hoặc "thiếu 1–2 thứ dễ kiếm quanh đây"; hướng dẫn từng bước.
- 📦 **Gói dữ liệu offline theo vùng** — tra cứu, công thức, kho đồ không cần mạng.

## 🛡️ Nguyên tắc an toàn
Công thức & cảnh báo độc tính **chỉ lấy từ cơ sở dữ liệu đã kiểm duyệt**, LLM không tự sinh nội dung ăn uống/sinh tồn. Nhóm thực phẩm chỉ dùng whitelist loài đặc trưng; chặn gợi ý nấm hoang dã. Trong nguy hiểm hãy gọi **112**.

## 📚 Tài liệu
| File | Nội dung |
|---|---|
| [docs/CONTEXT.md](docs/CONTEXT.md) | Ý tưởng, tính năng, kiến trúc dữ liệu, quyết định cần chốt |
| [docs/REVIEW.md](docs/REVIEW.md) | Nhận xét ý tưởng: rủi ro, khoảng trống, câu hỏi mở |
| [docs/TECH_EVALUATION.md](docs/TECH_EVALUATION.md) | Bảng đánh giá/xếp hạng công nghệ, điểm mạnh/yếu |
| [AGENTS.md](AGENTS.md) | Hướng dẫn cho AI coding agent |

## 🏆 Xếp hạng công nghệ (tóm tắt)
| Hạng | Công nghệ | Điểm /100 |
|:-:|---|:-:|
| 1 | React Native (Expo) | 82.5 |
| 2 | Flutter | 82.0 |
| 3 | Native Kotlin + Swift | 75.5 |
| 4 | Kotlin Multiplatform | 72.5 |
| 5 | PWA / Capacitor | 71.5 |

## 🗺️ Lộ trình
- [x] Tài liệu ý tưởng, review, đánh giá công nghệ
- [ ] Chốt các câu hỏi mở ([REVIEW.md](docs/REVIEW.md))
- [ ] Spike Expo vs Flutter (camera + SQLite + khớp tag)
- [ ] Thiết kế schema (species/part/state → tags, recipes, gear)
- [ ] Nhập dữ liệu MVP (~50 loài/vật liệu, ~40 công thức) có kiểm duyệt
- [ ] Ứng dụng MVP + gói offline

## ⚠️ Lưu ý
Nội dung chỉ mang tính tham khảo, không thay thế chuyên gia hoặc dịch vụ cứu hộ. Tuân thủ quy định bảo tồn khi thu hái ngoài tự nhiên.

## 📄 Giấy phép
Chưa xác định.