# Đánh giá & xếp hạng công nghệ cho App-sinhton

> Ứng dụng mobile (iOS + Android): **cẩm nang nhận diện & chế tạo thực địa** — quét camera nhận diện cây/vật liệu, quản lý đồ dùng, gợi ý công thức theo độ sẵn sàng, gói dữ liệu offline theo vùng. Xem [CONTEXT.md](CONTEXT.md).
>
> ⚠️ Điểm số là **đánh giá ban đầu, cần kiểm chứng bằng spike/prototype**, không phải benchmark đo đạc.

## 1. Yêu cầu kỹ thuật rút ra từ ý tưởng
- **Camera** + gửi ảnh tới API nhận diện (Pl@ntNet / Plant.id / Gemini) — *không* cần chạy nền, không cần GPS liên tục.
- **Offline-first**: SQLite cục bộ chứa công thức, loài, tag, gói vùng; tải/cập nhật gói dữ liệu.
- **Khớp tag + xếp hạng** chạy local (logic thuần, truy vấn SQL).
- Đồng bộ nhẹ với backend (Supabase/Firebase) + **proxy giữ API key**.
- GPS chỉ lấy 1 lần khi cần (foreground).
- UI rõ ràng, chữ lớn, dùng ngoài trời.

## 2. Tiêu chí & trọng số
| # | Tiêu chí | Trọng số |
|---|---|:-:|
| 1 | Camera + lưu trữ offline (SQLite, gói dữ liệu) | 25% |
| 2 | Tốc độ phát triển (1 codebase) | 20% |
| 3 | Hiệu năng & khả năng chạy ML on-device sau này | 10% |
| 4 | Hệ sinh thái (camera, SQLite, Supabase SDK, i18n) | 15% |
| 5 | Bảo trì & tuyển dụng | 10% |
| 6 | UI/UX | 10% |
| 7 | Độ dễ học | 10% |

Tổng = Σ(điểm × trọng số)/10 → thang 100.

## 3. Bảng điểm
| Tiêu chí | Flutter | React Native (Expo) | Native Kotlin+Swift | Kotlin Multiplatform | PWA / Capacitor |
|---|:-:|:-:|:-:|:-:|:-:|
| Camera + offline (25%) | 8 | 8 | 10 | 9 | 6 |
| Tốc độ phát triển (20%) | 9 | 9 | 4 | 6 | 9 |
| Hiệu năng / ML (10%) | 8 | 7 | 10 | 9 | 5 |
| Hệ sinh thái (15%) | 8 | 9 | 9 | 6 | 7 |
| Bảo trì/tuyển dụng (10%) | 8 | 8 | 6 | 7 | 8 |
| UI/UX (10%) | 9 | 7 | 8 | 8 | 6 |
| Dễ học (10%) | 7 | 9 | 5 | 5 | 9 |
| **Tổng /100** | **82.0** | **82.5** | **75.5** | **72.5** | **71.5** |
| **Hạng** | 2 | 🥇 1 | 3 | 4 | 5 |

> Flutter và React Native **gần như hòa** (chênh 0.5 điểm, nằm trong sai số đánh giá). Quyết định nên dựa vào kỹ năng của đội + kết quả spike.

## 4. Điểm mạnh / yếu cho dự án này
### React Native + Expo (TypeScript) — 82.5
- ✅ `expo-camera`/`expo-image-picker`/`expo-sqlite`/`expo-location` sẵn có; SDK Supabase JS trưởng thành; hệ sinh thái JS lớn, dễ tuyển; OTA update; cùng ngôn ngữ với backend/edge function.
- ❌ UI giữa iOS/Android kém đồng nhất hơn; hiệu năng list lớn/ảnh cần tối ưu; phụ thuộc thư viện bên thứ ba khi nâng Expo SDK; ML on-device phức tạp hơn.

### Flutter (Dart) — 82.0
- ✅ UI nhất quán, mượt; `camera`, `drift` (SQLite type-safe, rất hợp cho truy vấn khớp tag), `supabase_flutter`; hiệu năng tốt; TFLite plugin cho on-device model.
- ❌ Dart ít phổ biến; kích thước app lớn hơn; OTA update khó hơn (không phải vấn đề lớn vì dữ liệu cập nhật qua gói data).

### Native Kotlin + Swift — 75.5
- ✅ Camera/ML tốt nhất (CameraX, Core ML, ML Kit).
- ❌ 2 codebase, chậm MVP; thừa năng lực so với nhu cầu (không cần chạy nền/cảm biến sâu).

### Kotlin Multiplatform — 72.5
- ✅ Logic dùng chung, hiệu năng native.
- ❌ Hệ sinh thái nhỏ, Compose iOS còn non, đường cong học cao.

### PWA / Capacitor — 71.5
- ✅ Nhanh nhất, kỹ năng web.
- ❌ Camera/lưu trữ trên iOS bị giới hạn (dữ liệu có thể bị xoá khi hết dung lượng — rủi ro cho gói offline), trải nghiệm kém, khó phát hành tính năng an toàn đáng tin cậy.

## 5. Khuyến nghị
1. Chọn giữa **React Native (Expo)** và **Flutter**; loại 3 phương án còn lại cho MVP.
2. **Spike 2–3 ngày mỗi bên** với cùng kịch bản: chụp ảnh → gọi API nhận diện (mock) → truy vấn SQLite khớp tag trên ~1000 dòng → hiển thị kết quả; đo độ mượt, kích thước app, thời gian build.
3. Nếu đội thạo JS/TS → Expo; nếu muốn UI đồng nhất và DB type-safe (Drift) → Flutter.
4. Nếu sau này cần quét offline hoàn toàn → thêm model TFLite/Core ML (Flutter và native thuận lợi hơn).

## 6. Lựa chọn backend & DB (từ mục 6 CONTEXT)
| Phương án | Ưu | Nhược |
|---|---|---|
| SQLite local + Supabase (Postgres, Edge Functions) | SQL quen thuộc, Edge Function làm proxy ẩn API key, Row Level Security, dễ xuất gói dữ liệu | Tự thiết kế sync |
| SQLite local + Firebase | SDK tốt, Auth/Storage sẵn | NoSQL khó cho quan hệ recipe–tag; vendor lock-in |
| Thuần serverless không DB local | Đơn giản | **Không đáp ứng offline** → loại |

**Đề xuất:** SQLite local (Drift hoặc expo-sqlite) + Supabase; dữ liệu gốc "curated" quản trị trên Supabase, xuất ra gói vùng (`.sqlite` nén, có version) để app tải về.
