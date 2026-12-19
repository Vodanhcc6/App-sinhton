# Project Context: Ứng dụng Cẩm nang Nhận diện & Chế tạo Thực địa (Outdoor / Bushcraft Companion)

## 1. Tổng quan ý tưởng (Elevator Pitch)
Ứng dụng di động đóng vai trò như một **cẩm nang nhận diện và chế tạo thực địa thông minh** dành cho người đi dã ngoại, cắm trại và trải nghiệm sinh tồn. Thông qua camera (cơ chế quét tra cứu nhanh tương tự Pokédex, **không** theo hướng game sưu tầm thú), ứng dụng nhận diện các loài thực vật và nguyên liệu tự nhiên xung quanh cùng mức độ an toàn của chúng; đồng thời kết hợp với **danh sách đồ dùng và nguyên liệu người dùng đang mang theo** để đề xuất các quy trình chế tạo vật dụng dã ngoại hoặc sơ chế gia vị từng bước. Hệ thống tự động **ưu tiên gợi ý những công thức đã đủ nguyên liệu để làm ngay, hoặc chỉ thiếu ít thành phần dễ tìm kiếm quanh khu vực hiện tại**.

---

## 2. Định hướng sản phẩm cốt lõi (Product Principles)
- **Công cụ thực địa thực dụng (Utility-first, không Gamification sưu tầm):** Tập trung vào tra cứu nhanh, chính xác ngoài thực tế thay vì cơ chế bắt/sưu tầm thẻ bài như game.
- **Quản lý đồ dùng & nguyên liệu hiện có (Gear & Material Inventory):** Người dùng khai báo trước hoặc cập nhật nhanh các dụng cụ mang theo (dao, bật lửa, dây dù, nồi nhỏ...) và nguyên liệu tự nhiên vừa tìm thấy.
- **Gợi ý thông minh theo độ sẵn sàng (Readiness-based Recommendation):**
  1. **Làm được ngay (100% match):** Đủ dụng cụ và nguyên liệu hiện có.
  2. **Thiếu ít & Dễ kiếm quanh đây (Near-match):** Chỉ thiếu 1–2 nguyên liệu phổ biến tại hệ sinh thái/vị trí GPS hiện tại.
- **An toàn sinh mạng là ưu tiên số 1 (Safety-by-Design):** Không để LLM tự sinh (hallucinate) công thức ăn uống/sinh tồn trực tiếp. Mọi công thức và cảnh báo độc tính phải đi từ cơ sở dữ liệu đã kiểm duyệt (Curated Database).

---

## 3. Các phân hệ chức năng chính (Core Features - MVP)

### 3.1. Nhận diện thực địa qua Camera (Smart Scanner)
- Quét nhận diện thực vật hoang dã (lá, thân, hoa, quả) và nguyên liệu tự nhiên phi thực vật (nhựa cây, tre nứa, xơ khô, đá, đất sét...).
- Trả về hồ sơ tra cứu trực quan:
  - Tên phổ thông (tiếng Việt), tên khoa học, đặc điểm nhận dạng cốt lõi.
  - **Nhãn cảnh báo an toàn:** An toàn / Chỉ dùng chế tạo đồ vật / Có độc / Dễ nhầm với loài độc.
  - **Thuộc tính vật liệu (Material Tags):** Ví dụ `xơ_dai`, `dễ_bắt_lửa`, `nhựa_chống_thấm`, `tinh_dầu_đuổi_muỗi`, `gia_vị_an_toàn`.
  - Danh sách công thức có thể ứng dụng ngay từ nguyên liệu vừa quét.

### 3.2. Kiểm soát Đồ dùng & Nguyên liệu đang có (Current Loadout / Inventory)
- **Túi đồ mang theo (Gear Checklist):** Chọn nhanh preset trước chuyến đi (dao găm, đá lửa/bật lửa, bình nước, ca inox, dây buộc...) hoặc thêm thủ công.
- **Nguyên liệu hiện có (Available Materials):** Lưu tạm các nguyên liệu người dùng đã xác nhận tìm thấy quanh trại trong chuyến đi.

### 3.3. Động cơ Gợi ý & Quy trình Chế tạo (Crafting & Foraging Guide)
- **Phân nhóm công thức:**
  - **80% Vật dụng & Tiện ích trại (Bushcraft & Camp Hacks - Rủi ro thấp, ứng dụng cao):** Bùi nhùi/đuốc nhóm lửa, dây buộc tự nhiên, khói/sáp xua côn trùng, lọc nước thô, dụng cụ từ tre/gỗ, cọc/lều tạm...
  - **20% Gia vị & Sơ chế thực phẩm rừng (Strict Whitelist):** Chỉ mở cho các loài cực kỳ đặc trưng, không có loài độc tương đồng dễ nhầm lẫn (sả, lá lốt, tía tô, gừng rừng, màng tang, mắc khén...); chặn hoàn toàn gợi ý ăn nấm hoang dã ở giai đoạn MVP.
- **Thuật toán xếp hạng ưu tiên (Ranking Logic):**
  - Ưu tiên 1: Công thức đủ 100% `Đồ dùng` + `Material Tags`.
  - Ưu tiên 2: Thiếu 1–2 `Material Tags` nhưng có độ phổ biến cao (`availability_score`) quanh vùng địa lý hiện tại.
  - Gợi ý rõ: *"Bạn chỉ cần tìm thêm [Xơ dừa / Cỏ khô] quanh khu vực này để hoàn thành"*.
- **Hướng dẫn từng bước (Step-by-step SOP):** Thời gian thực hiện, độ khó, dụng cụ bắt buộc, checklist xác minh an toàn 3 bước (với nhóm gia vị) và hướng dẫn thao tác chi tiết.

### 3.4. Chế độ Ngoại tuyến (Offline Regional Pack)
- Cho phép tải trước gói dữ liệu khu vực trước khi vào rừng/vùng mất sóng (bao gồm danh mục cây phổ biến theo vùng, toàn bộ công thức chế tạo và kho đồ cá nhân).

---

## 4. Kiến trúc Dữ liệu 3 Tầng (Data Architecture)

| Tầng dữ liệu | Nguồn dữ liệu / Công nghệ | Vai trò trong hệ thống |
| :--- | :--- | :--- |
| **1. Nhận diện hình ảnh (Vision Layer)** | - **Pl@ntNet API** / **Plant.id** (thực vật)<br>- **Vision LLM - Gemini API** (vật liệu tự nhiên khác: đá, gỗ khô, nhựa cây, tre nứa...) | Chuyển hình ảnh camera thành `Species ID` hoặc `Material Category` kèm độ tin cậy (`confidence score`). |
| **2. Tri thức thực vật & Phân bố (Botanical & Geo Layer)** | - **Useful Tropical Plants** & **PFAF** (đặc tính sử dụng, độc tính)<br>- Tài liệu thực vật bản địa Việt Nam (*Cây cỏ Việt Nam*, *Cây thuốc & vị thuốc VN*)<br>- **GBIF API** / **iNaturalist API** (tần suất xuất hiện theo tọa độ GPS) | Ánh xạ loài cây sang `Material Tags`, cảnh báo độc tính, và tính điểm **"dễ kiếm quanh khu vực hiện tại"**. |
| **3. Công thức & Quy trình (Curated Recipe Layer)** | - Tự biên tập & kiểm duyệt thủ công (80–150 công thức chuẩn cho MVP) từ giáo trình Hướng đạo sinh, *Bushcraft 101*, *SAS Survival Handbook* & kinh nghiệm bản địa.<br>- Dùng LLM hỗ trợ bóc tách nháp cấu trúc JSON, con người duyệt 100% trước khi đưa vào DB. | Khớp nối theo **Material Tags** (thay vì cứng nhắc theo tên 1 loài cây) với **Gear Inventory** để gợi ý quy trình chế tạo chính xác, an toàn. |

---

## 5. Mô hình khớp nối dữ liệu cốt lõi (Tag-based Matching Schema)
Thay vì gắn cứng 1 công thức với 1 loài cây duy nhất, hệ thống liên kết qua **Material Tags** để tối đa hóa khả năng tận dụng nguyên liệu thực địa:

```text
[Loài cây / Vật liệu quét được] ──(ánh xạ)──> [Material Tags]
   VD: Vỏ tràm / Xơ dừa / Bông cỏ lau            └── tag: "xo_kho_de_chay"
   VD: Nhựa thông / Nhựa trám                    └── tag: "nhua_bat_lua"

[Túi đồ người dùng (Inventory)] + [Material Tags hiện có] ──(đối chiếu)──> [Công thức (Recipe)]
   VD: Bật lửa/Đá lửa + "xo_kho_de_chay" (đã có) + "nhua_bat_lua" (thiếu 1 - dễ kiếm)
   ==> Đề xuất ưu tiên: "Bùi nhùi nhóm lửa chống ẩm" (Độ sẵn sàng: 2/3 - Thiếu 1 nguyên liệu dễ tìm)
```

---

## 6. Các quyết định cần chốt khi khởi tạo dự án (Open Technical Decisions)
1. **Tech Stack Mobile:** Flutter hay React Native (Expo) để tối ưu camera, local SQLite/offline storage và đa nền tảng iOS/Android?
2. **Backend & Local DB:** Offline-first với SQLite (Drift / WatermelonDB / Expo SQLite) đồng bộ từ Supabase / Firebase hay kiến trúc thuần Serverless?
3. **Phạm vi dữ liệu MVP đợt 1:** Khởi điểm với hệ sinh thái rừng/đồi núi Việt Nam (~50 loài cây/vật liệu phổ biến + ~40 công thức chế tạo & gia vị an toàn).

---

## 7. Nhật ký quyết định
| Ngày | Quyết định |
|---|---|
| 2026-12-19 | Nhập tài liệu ý tưởng gốc (mobile-CK.zip) làm `CONTEXT.md`; cập nhật README/AGENTS/TECH_EVALUATION theo ý tưởng này |
| 2026-12-19 | Phát hiện cần làm rõ: xem [REVIEW.md](REVIEW.md) |
