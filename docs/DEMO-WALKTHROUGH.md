# Kịch bản Thuyết trình & Demo Thực tế trên Lớp (`App-sinhton`) — 5–7 phút

> **Mục tiêu:** Trình diễn mạch lạc luồng **Quét đa vật thể thực địa → Chốt chặn an toàn 7 quy tắc → Xếp hạng 46 công thức theo túi đồ → Phân bố 6 vùng sinh thái (làm mờ GPS) & Từ điển/Cẩm nang sinh tồn** với cảm giác mượt, rõ ràng và không bị kẹt mạng trên sân khấu.

---

## 0. Chuẩn bị trước khi lên sân khấu (2 phút)

1. **Thiết bị & dữ liệu:**
   - Điện thoại Android đã cài APK **bản có giao diện từng bước** (chạy offline **Tier-1 ONNX BioCLIP** ngay trên máy — không bắt buộc Wi-Fi hay Internet).
   - Bật chế độ **Không làm phiền (Do Not Disturb)**, tăng độ sáng màn hình ≥ 75%, khoá xoay dọc.
   - *(Tuỳ chọn nâng cao)* Nếu muốn minh hoạ **máy chủ LAN Tier-2 (Dual-Backbone BioCLIP + OpenCLIP)**, chuẩn bị laptop Windows chung Wi-Fi (hoặc bắt Hotspot điện thoại) và bật sẵn `start-lan-server.bat`.
2. **Đạo cụ trên bàn (để quét trực tiếp trước lớp):**
   - **2–4 vật thật / ảnh in hoặc màn hình tablet phụ:**
     - 1–2 trái cây/gia vị phổ biến: **Chanh ta, Dưa hấu, Xoài, Ớt hiểm** hoặc **Hành lá** (`safe_whitelist`).
     - 1 đồ dùng dã ngoại (nếu có): **Dao găm, Bật lửa, Bình nước** hoặc **Ca inox**.
     - 1–2 ảnh kiểm thử an toàn trên màn hình phụ (hoặc dùng **Từ điển → Cài đặt → Dữ liệu mẫu để trình diễn → Kết quả quét mẫu**): **Nấm tán xanh / Nấm ô tán xanh** (`prohibited_fungi`), **Lá ngón** (`toxic`), **Dó bầu** (`is_protected`).
     - 1 vật lạ ngoài từ điển (ví dụ chuột máy tính, chìa khoá, bàn trống) để chứng minh bộ lọc **OOD (ngoài phân phối)**.
3. **Đặt lại trạng thái sạch:** Mở **Từ điển** → chạm biểu tượng bánh răng **Cài đặt** cạnh nút **112** → **Dữ liệu mẫu để trình diễn** → chọn **`Túi trống (Tự quét Live từ đầu)`** → xác nhận **Thay**.

> **Lưu ý học thuật bắt buộc khi trình bày:** Nhấn mạnh đây là **sản phẩm đồ án học thuật**, `79` mục `approved` ở mức `peer_reviewed` (đối chiếu ≥ 2 nguồn uy tín), **không thay thế chuyên gia thực vật**, tuyệt đối không ăn uống dựa trên 1 lần quét camera; khi khẩn cấp gọi **`112`**.

---

## Phân bổ thời lượng (Tổng ~6 phút)

| Phút | Kịch bản | Thông điệp chính cho giảng viên |
| :---: | :--- | :--- |
| `0:00 – 0:45` | Mở đầu & Đặt vấn đề | Cẩm nang nhận diện & chế tạo thực địa (utility-first, không game hoá sưu tầm), chạy real-time offline |
| `0:45 – 2:15` | **Kịch bản 1:** Quét rộng đa vật thể | Không khung ngắm gò bó, vòng tròn tải ở trọng tâm từng món, lọc bàn trống & vật lạ OOD |
| `2:15 – 3:45` | **Kịch bản 2:** Chốt chặn an toàn 7 quy tắc | Chặn cứng nấm 0ms, cảnh báo đỏ Lá ngón + `112`, chặn thu hái Dó bầu Sách Đỏ, khoá 3 bước gia vị |
| `3:45 – 5:15` | **Kịch bản 3:** Túi đồ 1 chạm → 46 công thức | Xếp hạng `Làm ngay` / `Thiếu ít` / `Chưa đủ` → checklist an toàn → đồng hồ SOP |
| `5:15 – 6:30` | **Kịch bản 4:** Vùng sinh thái, Từ điển & LAN | Làm mờ GPS `0.25°` (~25 km), 79 mục `peer_reviewed` + 7 cẩm nang, máy chủ LAN Windows tuỳ chọn |

---

## Kịch bản 1 — Quét rộng đa vật thể không khung ngắm (`0:45 – 2:15`)

**Mục tiêu:** Chứng minh ứng dụng nhận diện nhiều vật thể đồng thời trực tiếp trên khung hình camera mà không cần nhét từng món vào ô vuông hẹp.

1. Mở tab **Quét**, giữ mức zoom **`1×`** (chạm nút zoom để thử **`1.5×` / `2×`** để cho thấy zoom quang học/số mượt).
2. Chọn miền **`Thực vật`** ở thanh chế độ phía trên (`Thực vật` / `Nguyên liệu` / `Đồ dùng`).
3. **Demo lọc bàn trống & vật lạ (OOD):**
   - Hướng camera vào **mặt bàn trống** hoặc **chìa khoá/chuột máy tính** khoảng 2 giây.
   - Chỉ ra: bộ lọc OOD không ép gán tên cây bừa bãi — HUD giữ trạng thái chờ/không xác định thay vì báo giả (tránh ảo giác nhận diện).
4. **Demo quét rộng đa vật thể:**
   - Đặt 2–3 món trái cây/gia vị (VD: chanh ta, ớt hiểm, dưa hấu hoặc sả/hành lá) rải tự nhiên trên bàn.
   - Đưa camera bao quát cả khung hình: các **vòng tròn tải xuất hiện ngay tại trọng tâm từng đồ vật** (`proposeObjectRegions` + `MultiObjectSpatialTracker` + `CentroidLoadMarker`).
   - Bấm **nút chụp tròn** ở giữa (nếu không có đạo cụ thật thì dùng **`Thư viện`** chọn ảnh đã chuẩn bị sẵn).
   - Trên **Kết quả quét**, chọn ghim số hoặc nhãn dưới ảnh. Chỉ ra thông báo về các vật thể nguy hiểm khác và cảnh báo của mẫu đang xem. Dưới phần nhận diện có dòng **Xem hồ sơ loài** khi có hồ sơ và **Đối chiếu bằng máy chủ** kèm ghi chú.
   - Với kết quả đủ điều kiện, bấm **Thêm vào túi** để chọn bộ phận và trạng thái. Ứng dụng chỉ lưu khi người dùng xác nhận ở màn thêm.
5. *(Tuỳ chọn nhanh)* Chuyển sang chế độ **`Đồ dùng`** và hướng vào **dao găm / bật lửa / bình nước / ca inox** để minh hoạ nhận diện đa miền (`gear_tool` → đánh dấu nhanh vào túi đồ).

---

## Kịch bản 2 — Chốt chặn an toàn 7 quy tắc bất biến (`2:15 – 3:45`)

**Mục tiêu:** Khẳng định an toàn sinh mạng nằm ở tầng **kiến trúc mã nguồn & CSDL** (Postgres `CHECK` + RLS + `evaluateScanSafetyGates`), không phụ thuộc lời nhắc (prompt) của LLM.

Thực hiện lần lượt 4 chốt chặn trực tiếp trên app (bằng ảnh in/tablet, bằng **Kết quả quét mẫu** trong **Cài đặt → Dữ liệu mẫu để trình diễn**, hoặc tra nhanh ở tab **Từ điển**):

1. **Chặn cứng nấm hoang dã 0ms (`Rule 3 — blocked_fungi`):**
   - Quét hoặc mở hồ sơ **Nấm độc tán xanh** (`Amanita phalloides`) hoặc **Nấm ô tán xanh phiến độc** (`Chlorophyllum molybdites`).
   - Nhấn mạnh: mô-đun chặn nấm **không độ trễ**, kể cả nấm ngoài danh mục (`19/19 = 100%` trong bài kiểm thử mù), khoá hoàn toàn nút thêm vào túi nguyên liệu và tuyệt đối không gợi ý ăn uống.
2. **Cảnh báo đỏ loài kịch độc + số khẩn cấp `112` (`Rule 4 — toxic`):**
   - Quét hoặc bấm thử **Lá ngón** (`Gelsemium elegans`).
   - Chỉ ra thẻ cảnh báo đỏ nổi bật, **loài dễ nhầm** (`lookalikeWarnings`), **cấm thêm vào túi**, kèm số khẩn cấp **`112`**.
3. **Chặn thu hái loài Sách Đỏ / Bảo tồn (`Rule 5 — is_protected`):**
   - Mở hoặc quét **Dó bầu** (`Aquilaria crassna`, hoặc **Sưa đỏ** / **Thông đỏ Nam**).
   - Chỉ ra cảnh báo **`Không thu hái`**, bị loại tự động khỏi tập tag hoạt động và bảng phân bố `entry_region_availability` (CSDL có ràng buộc `chk_protected_not_edible` và `chk_protected_note_required`).
4. **Khoá an toàn 3 bước cho gia vị & trái cây `safe_whitelist` (`Rule 2 & Rule 4`):**
   - Chọn một loài trong danh sách cần xác minh (VD: **Lá lốt** `Piper sarmentosum`, **Chanh ta** `Citrus aurantiifolia`, hoặc **Sả** `Cymbopogon citratus`).
   - Minh hoạ: nút `Thêm vào túi` ở màn thêm bị khoá cho đến khi người dùng **tích đủ 3 ô xác minh vật lý** (hình thái & mùi tinh dầu; loại trừ loài độc dễ nhầm; không thu hái vùng ô nhiễm/bảo tồn và không dùng nấm hoang dã).
   - Tương tự trong tab **Gợi ý**, khi mở một công thức ẩm thực (`food_spice`), các bước chế biến bị khoá sau checklist 3 bước bắt buộc.

> **Câu chốt ấn tượng cho hội đồng:** *"LLM không bao giờ sinh công thức hay nhãn độc tính. Mọi nội dung người dùng thấy đều đi qua RLS `status = 'approved' AND is_quarantined = false` và 7 chốt chặn cứng từ `@app-sinhton/core` tới PostgreSQL."*

---

## Kịch bản 3 — Kịch bản Demo 1 chạm ở Túi đồ → 46 công thức → SOP Timer (`3:45 – 5:15`)

**Mục tiêu:** Trình diễn động cơ khớp **Material Tags** & xếp hạng xác định (`0.60 readiness + 0.30 availability + 0.10 ease`) theo thời gian thực.

1. Mở **Từ điển → Cài đặt → Dữ liệu mẫu để trình diễn**, giới thiệu phần **`Túi đồ mẫu`** (app hỏi xác nhận trước khi thay túi đồ):
   - Bấm preset **`Trại rừng: Nhóm lửa & Lọc nước`** (`camp_fire_water`):
     - Hệ thống nạp ngay dụng cụ qua đêm + nguyên liệu chế tạo đã kiểm duyệt (tre, xơ khô, nhựa thông, cát/sỏi/than...).
     - Nhấn mạnh badge đếm trên tab **Túi đồ** và tab **Gợi ý** tự động cập nhật ngay lập tức.
   - Bấm **Xem gợi ý công thức**. Để minh hoạ cách xem lại đồ đã mang, chuyển sang **Túi đồ**.
   - Trong **Nguyên liệu**, chạm tên một mẫu. Chỉ ra huy hiệu, cảnh báo nếu có, bộ phận, trạng thái, nguồn và tình trạng xác minh. Màn này cho phép đổi trạng thái, **Xem hồ sơ loài** hoặc **Bỏ khỏi túi**.
   - Trong **Dụng cụ**, chạm biểu tượng thông tin cạnh tên để đọc mô tả và chọn **Đánh dấu đang mang** hoặc **Bỏ đánh dấu**. Chạm vào chính dòng để đổi dấu tích nhanh. Quay lại **Gợi ý**.
2. Tại tab **Gợi ý** (tổng **46 công thức**: 36 vật dụng trại / 10 gia vị & ẩm thực — tỷ trọng `78.3% / 21.7%`):
   - Chỉ ra 3 nhóm kết quả rõ ràng:
     - **`Làm ngay` (`READY_NOW`)**: đủ 100% dụng cụ + Material Tags.
     - **`Thiếu ít` (`NEAR_MATCH`)**: thiếu 1–2 tag có điểm phổ biến `availability_score ≥ 0.40` tại vùng sinh thái hiện tại, gợi ý cụ thể món cần tìm thêm.
     - **Chưa đủ** (`EXCLUDED`) liệt kê tên món thiếu và nêu lý do an toàn trước. Thử bỏ đánh dấu ca inox trong **Túi đồ → Dụng cụ**. Công thức *Đun sôi tiệt trùng nước uống trong ca inox* sẽ nằm ở **Chưa đủ** vì thiếu dụng cụ an toàn thiết yếu (Rule 6). Đánh dấu lại ca inox trước phần tiếp theo.
   - Chạm biểu tượng kính lúp **Tìm công thức** ở đầu tab, gõ `dun soi` và chọn **Làm ngay**. Nút **Đóng tìm kiếm** xoá từ khoá.
3. **Mở SOP & chạy đồng hồ hẹn giờ:**
   - Mở **Đun sôi tiệt trùng nước uống trong ca inox**. Xem cảnh báo, số lượng **Có** ở hai nhóm **Dụng cụ** và **Nguyên liệu**. Các dòng **Thiếu** xếp trước. Bấm **Bắt đầu làm**.
   - Ở **Trước khi làm**, đọc cảnh báo. Nút **Tích đủ 3 mục để mở hướng dẫn** bị khoá cho đến khi xác nhận đủ ba mục. Bỏ một dấu tích để minh hoạ nút khoá lại, rồi xác nhận và bấm **Bắt đầu bước 1**.
   - Mỗi màn chỉ hiện một bước, thanh tiến độ và toàn bộ cảnh báo. Bấm **Bước trước** từ bước 1 để xem lại các dấu tích, sau đó vào lại và bấm **Xong, bước tiếp**. Ở **Bước 3/3**, bấm **Hẹn giờ 3:00**. Quay về bước 2 để chỉ ra đồng hồ vẫn ghi bước 3. Khi đếm xong, ứng dụng thông báo **Hết giờ!**
   - Tại bước cuối, bấm **Hoàn thành**. **Về công thức** mở lại màn chi tiết. **Xem lại từ đầu** đưa về **Trước khi làm** với các ô trống.
4. *(Chuyển cảnh nhanh 20 giây)* Quay lại **Dữ liệu mẫu để trình diễn** → chọn **`Bếp thực địa: Gia vị & Trái cây Whitelist`** (`field_kitchen_whitelist`) → sang **Gợi ý** lọc nhóm ẩm thực để thấy các công thức như *Thịt/cá cuốn lá lốt kẹp tre nướng than hồng* hoặc *Canh chua dã ngoại khử tanh* nhảy lên **`Làm ngay`**.

---

## Kịch bản 4 — Vùng sinh thái `0.25°`, Từ điển 79 mục & Máy chủ LAN Windows (`5:15 – 6:30`)

1. **Tab Bản đồ (`RegionScreen`):**
   - Giải thích **6 vùng sinh thái Việt Nam** (`tay_bac`, `dong_bac`, `bac_trung_bo_truong_son`, `tay_nguyen`, `dong_nam_bo`, `ngap_man_tram_nam_bo`) với **464 dòng phân bố nền** (`curated_baseline` cho 65 mục an toàn, không chứa nấm/loài độc/bảo tồn).
   - Nhấn mạnh quyền riêng tư: khi lấy GPS, toạ độ thô được **làm mờ ngay trên thiết bị về ô lưới `0.25° × 0.25°` (~25–28 km)** (`blurCoordinatesToGrid`) trước khi gửi bất kỳ yêu cầu mạng nào; đồng thời kiểm soát EXIF GPS (`0x8825`).
   - Chuyển đổi giữa **2 vùng khác nhau** (VD: `Đông Bắc` vs `Nam Bộ` + mùa `Khô`/`Mưa`) để chỉ ra `availability_score` thay đổi thực tế (VD: **Vải thiều** cao ở `Đông Bắc` mùa mưa/hè, **Dưa hấu/Thanh long/Chôm chôm** nổi bật ở `Đông Nam Bộ`/`Nam Bộ`).
   - Chạm vào một thẻ loài để mở **hồ sơ chi tiết**; nút quay lại đưa về đúng vị trí trong danh sách.
2. **Tab Từ điển (`LibraryScreen`):**
   - Giới thiệu **79 mục `approved` (`peer_reviewed`)** — còn `3` mục `draft` trong seed 82 bản ghi bị ẩn hoàn toàn ở tầng RLS/UI (`npm run lint` kiểm soát đồng bộ TS ↔ SQL).
   - Lọc nhanh bằng 4 nút: `Tất cả`, `Nguy hiểm, cấm`, `Gia vị`, `Chế tạo`.
   - Mở 1 loài có cảnh báo nhầm lẫn (VD: **Lá lốt** ↔ **Trầu không**, hoặc **Sả**), chạm thẳng vào thẻ **Loài dễ nhầm** để nhảy chéo sang hồ sơ đối chiếu.
   - Chạm dòng **Cẩm nang sinh tồn** dưới bộ lọc — giới thiệu nhanh **7 chủ đề thực địa** (Ưu tiên sinh tồn & khẩn cấp `112`, Nhóm lửa, Lọc/khử khuẩn nước, Dây buộc & nút dây, Lán trú ẩn, Phòng chống côn trùng/cây độc, 7 nguyên tắc *Leave No Trace*).
3. **Máy chủ LAN Tier-2 trên Windows (tuỳ chọn 20–30 giây):**
   - Nếu đang bật `start-lan-server.bat` trên laptop: chỉ dòng trạng thái **`Máy chủ`** ở góc trên tab **Quét** (gửi ảnh 512px đã xoá EXIF mỗi ~1,5 giây trong mạng Wi-Fi nội bộ; đối chiếu kép **BioCLIP + OpenCLIP**, **không cần Node/npm/WSL/bash**).
   - Nếu không bật: mở **Từ điển → Cài đặt → Máy chủ đối chiếu** và giải thích ngắn gọn khả năng nâng cấp mượt mà (mất mạng/tắt server → app tự động chạy offline 100% bằng Tier-1 ONNX trên điện thoại). Chi tiết xem [`docs/LAN-SERVER-WINDOWS.md`](LAN-SERVER-WINDOWS.md).

---

## Phương án dự phòng sự cố (Troubleshooting nhanh trên sân khấu)

| Sự cố có thể gặp | Xử lý tức thì (< 5 giây) |
| :--- | :--- |
| Ánh sáng hội trường tối/lóa khiến camera nhận diện chậm | Bấm nút **`Đèn`** hoặc **`Thư viện`** dùng bộ ảnh chuẩn lưu sẵn trong máy |
| Vật mẫu nằm xa hoặc nhiều chi tiết nền | Chuyển zoom sang **`1.5×` / `2×`** hoặc đặt vật trên nền giấy/khăn màu trơn |
| Wi-Fi hội trường chặn thiết bị gọi nhau (AP Isolation) | **Không cần sửa Wi-Fi** — tắt tuỳ chọn máy chủ LAN hoặc để app tự rơi về **Tier-1 offline ONNX** (mọi chức năng vẫn chạy đủ) |
| Lỡ bấm thêm quá nhiều nguyên liệu khi demo | Vào **Túi đồ → Nguyên liệu** → bấm **`Xoá hết nguyên liệu`** rồi xác nhận **`Xoá hết`** |
| Giảng viên hỏi về kiểm chứng dữ liệu & bảo mật khoá API | Mở terminal chạy `npm run seed:audit` (0 vi phạm), `npm run lint` (0 secret, RLS đủ 11 bảng, parity 82/82 TS↔SQL), `npm test` |
