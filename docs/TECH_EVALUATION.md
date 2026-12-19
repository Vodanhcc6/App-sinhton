# Đánh giá & xếp hạng công nghệ cho App-sinhton

> **✅ Quyết định đã chốt (2026-12-19):** **Đã chọn React Native (Expo)** (hạng 1 — **82.5/100**, khớp kỹ năng JS của nhóm). Triển khai theo lộ trình 2 giai đoạn: **Phase 1 — Online-first scalable Demo** (catalog mở rộng, nhận diện qua API proxy) → **Phase 2 — Offline Regional Pack + Dedicated Model Harness**.
>
> Ứng dụng mobile (iOS + Android): **cẩm nang nhận diện & chế tạo thực địa** — quét camera nhận diện cây/vật liệu, quản lý đồ dùng, gợi ý công thức theo độ sẵn sàng, lộ trình mở rộng sang gói dữ liệu và model harness offline theo vùng. Xem [CONTEXT.md](CONTEXT.md).
>
> ⚠️ Điểm số là **đánh giá ban đầu để đối chiếu quyết định**, không phải benchmark đo đạc.

## 1. Yêu cầu kỹ thuật rút ra từ ý tưởng
- **Camera** + gửi ảnh tới API nhận diện (Pl@ntNet / Plant.id / Gemini) qua **proxy ẩn API key** — *không* cần chạy nền, không cần GPS liên tục.
- **Kiến trúc 2 giai đoạn (Online Demo → Offline Model Harness):**
  - *Phase 1 (Demo):* Online-first với backend cloud (đề xuất Supabase Postgres + Edge Functions) để mở rộng nhanh catalog; cache nhẹ cục bộ (`AsyncStorage` / `expo-sqlite`) cho túi đồ & lịch sử gần đây.
  - *Phase 2 (Sau Demo):* Bổ sung gói vùng `.sqlite` có `version` + `checksum` và **model harness chuyên dụng** on-device để vận hành offline.
- **Khớp tag + xếp hạng** viết thành module logic thuần, độc lập với nguồn dữ liệu (tách repository layer) để tái sử dụng nguyên vẹn khi chuyển từ online sang offline.
- GPS chỉ lấy 1 lần khi cần (foreground), làm mờ toạ độ trước khi gửi.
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

## 5. Quyết định & Lộ trình kỹ thuật
1. **Đã chốt React Native (Expo)** (2026-12-19) vì đạt điểm cao nhất (82.5/100) và khớp trực tiếp với kỹ năng JS của nhóm.
2. **Phase 1 (Demo đồ án — Online-first scalable):** Tập trung dựng luồng quét camera → Edge Function proxy (Pl@ntNet / Plant.id / Gemini) → Supabase Postgres catalog mở rộng → module khớp tag & xếp hạng thuần JS/TS + cache nhẹ cục bộ (`AsyncStorage` / `expo-sqlite`).
3. **Phase 2 (Sau Demo — Offline Regional Pack & Model Harness):** Đóng gói các gói vùng `.sqlite` có `version` + `checksum` và tích hợp **model harness chuyên dụng** on-device qua cùng interface repository/vision adapter để không phải viết lại UI hay logic khớp tag.
4. Khi thương mại hoá (nếu có trợ cấp), đánh giá lại quota/giấy phép API và cân nhắc tối ưu native module nếu model harness yêu cầu hiệu năng GPU/NPU sâu.

## 6. Lựa chọn backend & DB
| Phương án | Ưu | Nhược |
|---|---|---|
| **Supabase (Postgres, Edge Functions) + local cache / SQLite theo phase** *(Đề xuất)* | SQL quen thuộc, Edge Function làm proxy ẩn API key, Row Level Security, mở rộng catalog online nhanh ở Phase 1 và dễ xuất gói `.sqlite` ở Phase 2 | Cần thiết kế sync/export ở Phase 2 |
| Firebase + local cache / SQLite | SDK tốt, Auth/Storage sẵn | NoSQL khó cho quan hệ recipe–tag nhiều–nhiều; vendor lock-in |
| Thuần serverless không proxy/không DB | Đơn giản | **Lộ API key** và không đáp ứng Phase 2 offline → loại |

**Kiến trúc đề xuất:** **Supabase (Postgres + Edge Functions proxy)** + cache nhẹ ở **Phase 1 (Demo online)**; nâng cấp thêm **gói vùng `.sqlite` có `version` + `checksum`** và **model harness chuyên dụng** ở **Phase 2**.
