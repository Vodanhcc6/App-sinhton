# Đặc tả 02: Bản đồ, Thảm phân bố thực vật & Sinh cảnh khu vực

> **Mã tài liệu:** `SPEC-02`
> **Phân hệ:** Geo, Flora Distribution & Habitat Map (`apps/mobile/` + `packages/core/src/geo/` + `supabase/`)
> **Trạng thái:** Đề xuất kiến trúc (Phase 1 Online-first → Phase 2 Offline Regional Pack)
> **Tham chiếu chéo:** [00-monorepo-and-core-schema.md](00-monorepo-and-core-schema.md) · [01-plant-and-material-identification.md](01-plant-and-material-identification.md) · [03-gear-and-material-inventory.md](03-gear-and-material-inventory.md) · [04-crafting-and-recipe-engine.md](04-crafting-and-recipe-engine.md) · [05-encyclopedia-and-knowledge-base.md](05-encyclopedia-and-knowledge-base.md) · [06-safety-governance-and-curation.md](06-safety-governance-and-curation.md) · [07-offline-harness-ux-and-ci.md](07-offline-harness-ux-and-ci.md)

---

## 1. Mục tiêu phân hệ & Liên kết kiến trúc

Phân hệ **Bản đồ, Thảm phân bố thực vật & Sinh cảnh khu vực** trả lời câu hỏi thực địa cốt lõi của App-sinhton: *"Quanh vùng sinh thái, sinh cảnh và mùa hiện tại của tôi có thể tìm được nguyên liệu tự nhiên nào để hoàn thành vật dụng trại hoặc gia vị an toàn?"*

Phân hệ này đóng vai trò cầu nối dữ liệu địa sinh học giữa **Từ điển loài/vật liệu (`catalog_entries`)** và **Động cơ gợi ý công thức (`SPEC-04`)**, tuân thủ nguyên tắc *Utility-first* (không game hoá săn tìm, không lộ toạ độ cây quý hiếm) và *Privacy-by-Design* (làm mờ toạ độ GPS trên thiết bị trước mọi request mạng).

### 1.1. Phạm vi theo 2 giai đoạn lộ trình

| Năng lực | Phase 1 (Demo đồ án — Online-first) | Phase 2 (Sau Demo — Offline Regional Pack) |
| :--- | :--- | :--- |
| **Nguồn dữ liệu phân bố** | Supabase Postgres (`entry_region_availability`) + cache thiết bị (TTL 7 ngày) | Gói vùng `.sqlite` đóng gói sẵn (`version` + `sha256_checksum`) qua `CatalogRepository` |
| **Xác định vùng** | GPS foreground làm mờ `0.25° × 0.25°` hoặc chọn vùng/sinh cảnh thủ công | Tương tự (hoạt động không cần mạng, tự tra bảng ranh giới vùng trong `.sqlite`) |
| **Nền bản đồ** | Bản đồ trực tuyến nhẹ + chế độ **Danh sách vùng/sinh cảnh** | Bản đồ vector tile đóng gói cục bộ (`PMTiles` / `MBTiles` mức z6–z13) + chế độ danh sách |
| **Dữ liệu GBIF / iNaturalist** | Đồng bộ định kỳ phía server (batch ETL) vào bảng `entry_region_availability` | Tiền tính toán (pre-computed) trước khi xuất bản gói `.sqlite` theo vùng |
| **Lớp khu bảo tồn** | Polygon đơn giản hoá tải theo vùng từ server | Đóng gói bảng `protected_areas_lite` trong gói `.sqlite` |
| **Bản quyền dữ liệu** | Lưu `sources` và `license_tag` trên từng bản ghi (mục tiêu đồ án học thuật) | Kiểm toán `license_tag` để lọc/mua giấy phép bổ sung khi thương mại hoá |

### 1.2. Liên kết với Động cơ gợi ý công thức (`SPEC-04`)

Động cơ gợi ý công thức **không** gọi API bản đồ hay API GBIF/iNaturalist trực tiếp. Thay vào đó, phân hệ này cung cấp **tập điểm sẵn có chuẩn hoá (`availability_score` trong đoạn `0.000–1.000`)** cho từng `Material Tag` theo `(grid_cell_id, region_code, biome, season)`:

- Một công thức chỉ được xét vào nhóm **`NEAR_MATCH` ("Thiếu ít & Dễ kiếm quanh đây")** khi thoả đồng thời:
  1. Đủ 100% dụng cụ bắt buộc (`missingRequiredGear === 0`).
  2. Thiếu `1–2` `Material Tag` (`1 <= missingRequiredTags <= SAFETY_THRESHOLDS.NEAR_MATCH_MAX_MISSING_TAGS`).
  3. Không vi phạm Quy tắc an toàn #6 (công thức `risk_level === 'high'` hoặc `recipe_category === 'food_spice'` thiếu bất kỳ mục `is_safety_critical = true` nào bị chặn tuyệt đối).
  4. **Mỗi tag còn thiếu** có `maxAvailabilityScore >= 0.40` (hằng số chuẩn `SAFETY_THRESHOLDS.NEAR_MATCH_AVAILABILITY_MIN = 0.4` trong `@app-sinhton/core`) tại ngữ cảnh vị trí và mùa hiện tại.
- Điểm `missingAvailabilityAvg` đóng góp **30%** (`RANKING_WEIGHTS.MISSING_AVAILABILITY = 0.3`) vào công thức xếp hạng tổng (`finalScore = 0.60 * readinessRatio + 0.30 * missingAvailabilityAvg + 0.10 * easeScore`).
- Khi người dùng chạm vào một tag còn thiếu trên thẻ công thức (ví dụ `xo_kho_de_chay` hoặc `nhua_bat_lua`), ứng dụng mở thẳng Tab **Bản đồ** với bộ lọc `tag_filter` tương ứng.

### 1.3. Tuân thủ 7 quy tắc an toàn bất biến

| Quy tắc | Áp dụng tại phân hệ Bản đồ & Phân bố |
| :--- | :--- |
| **Rule 1 (`status = 'approved'`)** | Chỉ tính `availability_score` và hiển thị các bản ghi có `catalog_entries.status = 'approved'` và `is_quarantined = false`. LLM không bao giờ sinh điểm phân bố hay lời khuyên thu hái hiển thị cho người dùng cuối. |
| **Rule 2 (Ngưỡng Vision)** | Khi người dùng bấm từ Bản đồ sang Camera để xác minh vật liệu vừa gặp, vẫn bắt buộc áp dụng cổng tin cậy `0.45 / 0.65 / 0.85` (`SPEC-01`). |
| **Rule 3 (`food_spice` & chặn nấm)** | Tag nhóm `food_spice` chỉ lấy ứng viên có `edible_whitelist = true` và `safety_label = 'safe_whitelist'`. Mọi bản ghi `entry_type = 'fungi'` bị **loại cứng** khỏi gợi ý phân bố thu hái. |
| **Rule 4 (Cảnh báo & `112`)** | Không bao giờ gắn nhãn *"An toàn tuyệt đối"* trên thẻ bản đồ; luôn hiển thị `lookalike_warnings` nếu có, disclaimer học thuật và đường dẫn khẩn cấp **`112`** (`EMERGENCY_NUMBER`). |
| **Rule 5 (`is_protected = true`)** | Loài bảo tồn/Sách đỏ hiển thị banner nổi bật **`"Không thu hái"`**, **bị loại khỏi** phép tính `maxAvailabilityScore` cho công thức và **không** hiển thị heatmap chi tiết cấp ô lưới (bảo vệ đa dạng sinh học — *geoprivacy*). |
| **Rule 6 (Chặn `NEAR_MATCH` rủi ro cao)** | Phân hệ chỉ cung cấp điểm số `availability_score`; không ghi đè chốt chặn `is_safety_critical` của `SPEC-04`. |
| **Rule 7 (Duyệt ≥ 2 nguồn)** | Baseline phân bố thực vật Việt Nam cho bản ghi `status = 'approved'` ở Phase 1 phải đối chiếu chéo từ ≥ 2 nguồn uy tín (`review_level IN ('peer_reviewed', 'expert_verified')`, có `reviewed_by`, `reviewed_at`, `sources`, `license_tag`). |

---

## 2. Hệ sinh thái vùng Việt Nam, Sinh cảnh & Lưới `0.25° × 0.25°`

Do lãnh thổ Việt Nam kéo dài từ ~`8.18°N` đến `23.39°N` (~`102.14°E` đến `109.47°E`) với sự phân hoá mạnh về địa hình, đá mẹ và chế độ mưa giữa các miền, hệ thống dùng mô hình 3 chiều: **`region_code × biome (habitat_code) × season`**, kết hợp lưới không gian **`0.25° × 0.25°`**.

### 2.1. Sáu vùng sinh thái chuẩn (`EcoRegionCode`)

Toàn bộ mã vùng tuân thủ chuẩn ID ASCII `snake_case` (`^[a-z0-9]+(_[a-z0-9]+)*$`, không dấu):

| `region_code` | Tên hiển thị (tiếng Việt) | Phạm vi địa lý đại diện | Đặc trưng khí hậu & thảm thực vật | Nguyên liệu / Tag tiêu biểu |
| :--- | :--- | :--- | :--- | :--- |
| `tay_bac` | Tây Bắc | Lai Châu, Điện Biên, Sơn La, Lào Cai, Yên Bái (tây dãy Hoàng Liên) | Núi cao, phân tầng độ cao mạnh, mùa đông lạnh/sương mù, mùa mưa T5–T9 | `ong_tre_nua`, `go_kho_nhom_lua`, `day_leo_deo`, `da_cung_danh_lua`, `gia_vi_thom_an_toan` (mắc khén, màng tang) |
| `dong_bac` | Đông Bắc | Hà Giang, Cao Bằng, Lạng Sơn, Bắc Kạn, Thái Nguyên, Quảng Ninh | Cánh cung núi đá vôi xen đồi trung du, mùa đông khô lạnh, mùa mưa T5–T9 | `ong_tre_nua`, `xo_kho_de_chay`, `la_ban_to_che_mua`, `da_cung_danh_lua`, `cat_soi_loc_tho` |
| `bac_trung_bo_truong_son` | Bắc Trung Bộ & Trường Sơn | Thanh Hóa, Nghệ An, Hà Tĩnh, Quảng Bình, Quảng Trị, Huế, Đà Nẵng, Quảng Nam *(chuyển tiếp phía nam)* | Sườn đông Trường Sơn, hiệu ứng gió Lào khô nóng mùa hè, **mùa mưa lệch pha T9–T12** | `ong_tre_nua`, `day_leo_deo`, `xo_soi_ben_dai`, `nhua_chong_tham`, `la_goi_nuong_an_toan` |
| `tay_nguyen` | Tây Nguyên | Kon Tum, Gia Lai, Đắk Lắk, Đắk Nông, Lâm Đồng | Cao nguyên đất đỏ bazan (500–1.500 m+), rừng thông & rừng khộp, mùa khô rõ T11–T4, mưa T5–T10 | `nhua_bat_lua` (nhựa thông), `go_kho_nhom_lua`, `xo_kho_de_chay`, `khoi_thao_moc_xua_muoi`, `tinh_dau_xua_con_trung` |
| `dong_nam_bo` | Đông Nam Bộ | Bình Phước, Đồng Nai, Tây Ninh, Bình Dương, Bà Rịa–Vũng Tàu, TP.HCM | Địa hình chuyển tiếp cao nguyên xuống đồng bằng, rừng bán rụng lá/rừng trồng, khô T11–T4, mưa T5–T10 | `ong_tre_nua`, `day_leo_deo`, `la_ban_to_che_mua`, `nhua_chong_tham`, `gia_vi_thom_an_toan` (sả, lá lốt) |
| `ngap_man_tram_nam_bo` | Rừng ngập mặn & Tràm Nam Bộ | ĐBSCL, Đồng Tháp Mười, U Minh Thượng/Hạ, Cần Giờ, Cà Mau | Đất phèn/mặn ngập triều, rừng tràm – đước – dừa nước, khô T12–T4, mưa/mùa nước nổi T5–T11 | `xo_kho_de_chay` (vỏ tràm khô, xơ dừa), `xo_soi_ben_dai`, `la_ban_to_che_mua` (lá dừa nước), `khoi_thao_moc_xua_muoi` |

> **Ghi chú biên vùng ven biển Nam Trung Bộ:** Các ô lưới thuộc dải ven biển khô hạn Bình Định – Phú Yên – Khánh Hòa – Ninh Thuận – Bình Thuận trong Phase 1 được ánh xạ tạm về vùng chuyển tiếp gần nhất theo độ cao/chế độ mưa (`bac_trung_bo_truong_son`, `tay_nguyen` hoặc `dong_nam_bo`) để giữ gọn 6 vùng sinh thái cốt lõi. Ở giai đoạn mở rộng catalog Phase 2, có thể tách thêm `nam_trung_bo` mà không cần thay đổi kiểu dữ liệu hay logic tính điểm.

### 2.2. Danh mục sinh cảnh (`HabitatCode`, ánh xạ vào cột `biome`)

Người dùng có thể chọn 1 hoặc nhiều sinh cảnh thực địa để lọc chính xác hơn so với chỉ biết vùng rộng:

| `habitat_code` (`biome`) | Tên sinh cảnh (tiếng Việt) | Material Tags ưu thế | Lưu ý an toàn thực địa |
| :--- | :--- | :--- | :--- |
| `rung_thu_sinh` | Rừng thứ sinh phục hồi | `go_kho_nhom_lua`, `day_leo_deo`, `than_hoat_tinh_loc` | Kiểm tra cành mục gãy đổ trên cao trước khi dừng trại |
| `ven_suoi_am` | Ven suối, khe ẩm & bờ sông | `cat_soi_loc_tho`, `da_cung_danh_lua`, `la_ban_to_che_mua`, `gia_vi_thom_an_toan` | Nguy cơ lũ quét/nước dâng nhanh sau mưa ở thượng nguồn; không ngủ sát lòng suối |
| `doi_co_tranh` | Đồi cỏ tranh & trảng cỏ lau | `xo_kho_de_chay`, `xo_soi_ben_dai`, `go_kho_nhom_lua` (bụi rìa) | Kiểm soát tia lửa tuyệt đối (nguy cơ cháy lan rất cao vào mùa khô) |
| `rung_tre_nua` | Rừng tre nứa, lồ ô & giang | `ong_tre_nua`, `xo_soi_ben_dai`, `xo_kho_de_chay` (phoi tre khô) | Vết cắt tre nứa sắc; kiểm tra côn trùng/bọ cạp/rắn trong bụi ẩm |
| `rung_thong_cao_nguyen` | Rừng thông & rừng á nhiệt đới cao | `nhua_bat_lua`, `go_kho_nhom_lua`, `nhua_chong_tham`, `xo_kho_de_chay` (lá thông khô) | Dễ cháy tầng thảm mục; không cạo vỏ gây hại cây sống khỏe mạnh |
| `rung_ngap_man` | Rừng ngập mặn ven biển | `la_ban_to_che_mua`, `xo_soi_ben_dai`, `go_kho_nhom_lua` (cành khô) | Chú ý lịch thủy triều; hệ sinh thái phòng hộ ven biển thường hạn chế khai thác |
| `rung_tram_ngap_nuoc` | Rừng tràm ngập nước phèn | `xo_kho_de_chay` (vỏ tràm rụng), `tinh_dau_xua_con_trung`, `khoi_thao_moc_xua_muoi` | Nhiều muỗi/côn trùng; tuân thủ nghiêm vùng bảo vệ phòng cháy rừng tràm |
| `rung_thuong_xanh_nui_da` | Rừng thường xanh trên núi đá vôi | `da_cung_danh_lua`, `day_leo_deo`, `la_ban_to_che_mua` | Địa hình trơn trượt, hố sụt karst; nhiều loài đặc hữu `is_protected` |
| `rung_kho_ban_rung_la` | Rừng khộp & bán rụng lá | `go_kho_nhom_lua`, `xo_kho_de_chay`, `nhua_chong_tham` | Khô nóng, thiếu nước mặt vào mùa khô; giữ nước dự phòng |
| `ven_duong_bui_ram` | Bìa rừng, ven đường mòn & bụi rậm | `gia_vi_thom_an_toan` (sả, lá lốt), `vi_chua_tu_nhien_an_toan`, `la_goi_nuong_an_toan` | **Không** thu hái cây ăn uống sát đường xe lớn hoặc vùng có nguy cơ thuốc trừ sâu |

### 2.3. Hệ thống mùa vụ (`SeasonCode`: `'dry' | 'wet' | 'all'`)

Để khớp chặt với kiểu chuẩn `SeasonCode = 'dry' | 'wet' | 'all'` trong `packages/core/src/index.ts` và `SPEC-00`, các tháng chuyển mùa (thời tiết giao thoa khó dự đoán) được ánh xạ về **`'all'`** (giá trị trung hoà cả năm) trên truy vấn DB, còn người dùng luôn có thể chủ động chuyển tay giữa **Mùa khô (`dry`)**, **Mùa mưa (`wet`)** và **Quanh năm / Chuyển mùa (`all`)**:

| Khối vùng khí hậu | `'dry'` (Mùa khô) | `'wet'` (Mùa mưa) | `'all'` (Chuyển mùa / Trung hoà) |
| :--- | :--- | :--- | :--- |
| **Miền Bắc** (`tay_bac`, `dong_bac`) | Tháng 11 – 3 | Tháng 5 – 9 | Tháng 4, Tháng 10 |
| **Bắc Trung Bộ / Trường Sơn** (`bac_trung_bo_truong_son`) | Tháng 2 – 7 *(gió khô nóng)* | Tháng 9 – 12 *(mưa bão lệch pha)* | Tháng 1, Tháng 8 |
| **Tây Nguyên & Đông Nam Bộ** (`tay_nguyen`, `dong_nam_bo`) | Tháng 12 – 4 | Tháng 5 – 10 | Tháng 11 |
| **Nam Bộ ngập mặn & tràm** (`ngap_man_tram_nam_bo`) | Tháng 12 – 4 | Tháng 5 – 11 *(gồm mùa nước nổi)* | *(chọn tay nếu thời tiết bất thường)* |

### 2.4. Thiết kế lưới không gian `0.25° × 0.25°`

Toàn bộ định vị gửi lên server hoặc lưu làm ngữ cảnh phân bố đều được lượng tử hoá vào ô lưới **`0.25° × 0.25°`** (`SAFETY_THRESHOLDS.GPS_BLUR_GRID_DEGREES`):

- **Kích thước thực địa tại Việt Nam:**
  - Chiều Bắc–Nam (cố định theo vĩ tuyến): `0.25° × 111.32 km ≈ 27.83 km`.
  - Chiều Đông–Tây (phụ thuộc `cos(φ)`):
    - Tại Cà Mau (`8.5°N`): `27.83 × cos(8.5°) ≈ 27.52 km` (~`766 km²`).
    - Tại Tây Nguyên (`12.0°N`): `27.83 × cos(12.0°) ≈ 27.22 km` (~`758 km²`).
    - Tại Đà Nẵng – Huế (`16.0°N`): `27.83 × cos(16.0°) ≈ 26.75 km` (~`745 km²`).
    - Tại Hà Nội (`21.0°N`): `27.83 × cos(21.0°) ≈ 25.98 km` (~`723 km²`).
    - Tại Hà Giang (`23.0°N`): `27.83 × cos(23.0°) ≈ 25.62 km` (~`713 km²`).
  - Quy đổi ngắn gọn hiển thị cho người dùng: **~25–28 km mỗi cạnh**.
- **Định dạng mã `grid_cell_id` (ASCII `snake_case`):**
  - Đồng bộ với minh hoạ trong `packages/core/src/index.ts`: cấu trúc `grid_{latToken}_{lonToken}` trong đó số thập phân thay dấu `.` bằng `p`, số âm dùng tiền tố `m` (không dùng dấu `-`).
  - Ví dụ (cũng dùng thống nhất trong unit test):
    - Đà Lạt (`11.9404°N, 108.4583°E`) → góc tây-nam `(11.75, 108.25)` → `grid_11p75_108p25`.
    - Hà Nội (`21.0285°N, 105.8542°E`) → góc tây-nam `(21.00, 105.75)` → `grid_21p00_105p75`.
    - Cà Mau (`9.1768°N, 105.1524°E`) → góc tây-nam `(9.00, 105.00)` → `grid_09p00_105p00`.
    - Nam bán cầu / Tây bán cầu `(-0.1, -0.1)` → góc tây-nam `(-0.25, -0.25)` → `grid_m00p25_m000p25`.
  - Mọi mã đều khớp tuyệt đối `ASCII_SNAKE_CASE_REGEX` (`^[a-z0-9]+(_[a-z0-9]+)*$`).
- **Giá trị đại diện cấp vùng (khi chưa có ô lưới cụ thể):** dùng chuỗi sentinel `region_{region_code}` (ví dụ `region_tay_nguyen`) để thoả khoá chính `PRIMARY KEY (entry_id, grid_cell_id, season)` và `CHECK (grid_cell_id ~ '^[a-z0-9]+(_[a-z0-9]+)*$')` của `SPEC-00`.
- **Thứ tự phân giải phân cấp (Hierarchical Fallback):**
  1. Khớp chính xác `(entry_id, grid_cell_id, season)`.
  2. Nếu không có ô lưới cụ thể → khớp `(entry_id, region_{region_code}, season)` theo `biome` người dùng chọn.
  3. Nếu không có theo mùa cụ thể → fallback về dòng `season = 'all'`.
  4. Nếu chưa có baseline riêng cho vùng → rơi về mức trung bình quốc gia (`grid_cell_id = 'region_vn_default'`) kèm nhãn `confidence = 'low'` (*"Dữ liệu ước tính ở cấp vùng"*).

---

## 3. Mô hình `entry_region_availability` & Thuật toán Hybrid `availability_score`

### 3.1. Vì sao phải dùng mô hình lai (Hybrid)?

Ở Việt Nam, sử dụng thuần dữ liệu citizen-science (GBIF / iNaturalist) gây ra 3 sai lệch nghiêm trọng:

1. **Độ phủ không đều (Spatial sparsity):** Dữ liệu quan sát tập trung rất dày ở quanh Hà Nội, Tam Đảo, Cúc Phương, Đà Lạt, Cát Tiên, TP.HCM nhưng rất thưa ở Tây Bắc vùng sâu, sườn Trường Sơn hay U Minh. Một loài tre hay cỏ tranh rất phổ biến có thể trả về `0` quan sát trên GBIF.
2. **Thiên lệch quan sát (Charismatic & accessibility bias):** Người dùng hay chụp hoa lan, cây cảnh, loài hiếm hơn là chụp cỏ tranh khô, vỏ tràm rụng hay bùi nhùi lá thông.
3. **Vật liệu phi thực vật (`natural_material`):** Đá cứng đánh lửa (`da_cung_danh_lua`), cát sỏi lọc thô (`cat_soi_loc_tho`), đất sét không có mặt trong cơ sở dữ liệu sinh học GBIF/iNaturalist.

Do đó, App-sinhton kết hợp **Baseline thực vật/địa sinh thái Việt Nam đã kiểm duyệt** + **Tín hiệu GBIF/iNaturalist Research Grade** (bị chặn trần trọng số) + **Hệ số mùa vụ**.

### 3.2. Đồng bộ Schema `entry_region_availability` (`SPEC-00`) & Cột mở rộng Phase 1+/2

#### Schema chuẩn đang dùng ở `SPEC-00` (Phase 1 MVP)

```sql
-- Canonical table from docs/specs/00-monorepo-and-core-schema.md
CREATE TABLE entry_region_availability (
  entry_id TEXT NOT NULL REFERENCES catalog_entries(id) ON DELETE CASCADE,
  region_code TEXT NOT NULL CHECK (region_code ~ '^[a-z0-9]+(_[a-z0-9]+)*$'),
  grid_cell_id TEXT NOT NULL CHECK (grid_cell_id ~ '^[a-z0-9]+(_[a-z0-9]+)*$'),
  biome TEXT NOT NULL CHECK (biome ~ '^[a-z0-9]+(_[a-z0-9]+)*$'),
  season TEXT NOT NULL CHECK (season IN ('dry', 'wet', 'all')),
  availability_score NUMERIC(4, 3) NOT NULL CHECK (
    availability_score >= 0.000 AND availability_score <= 1.000
  ),
  observation_count INTEGER NOT NULL DEFAULT 0 CHECK (observation_count >= 0),
  source_type TEXT NOT NULL CHECK (
    source_type IN ('gbif_hybrid', 'inaturalist_hybrid', 'curated_baseline')
  ),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (entry_id, grid_cell_id, season)
);
```

#### Migration mở rộng đề xuất (Phase 1+ / Phase 2 — giữ nguyên 100% khoá ngoại `TEXT` và tương thích ngược)

Khi cần phân biệt độ sẵn có chi tiết theo `(part, state)` (ví dụ vỏ tràm khô vs tươi) và lưu đầy đủ audit trail của mô hình lai:

```sql
-- Additive migration proposal for detailed (part, state) hybrid auditability
ALTER TABLE entry_region_availability
  ADD COLUMN IF NOT EXISTS part part_type NOT NULL DEFAULT 'whole_material',
  ADD COLUMN IF NOT EXISTS state material_state NOT NULL DEFAULT 'any',
  ADD COLUMN IF NOT EXISTS baseline_score NUMERIC(4, 3)
    CHECK (baseline_score IS NULL OR baseline_score BETWEEN 0.000 AND 1.000),
  ADD COLUMN IF NOT EXISTS citizen_score NUMERIC(4, 3)
    CHECK (citizen_score IS NULL OR citizen_score BETWEEN 0.000 AND 1.000),
  ADD COLUMN IF NOT EXISTS season_multiplier NUMERIC(4, 3) NOT NULL DEFAULT 1.000
    CHECK (season_multiplier BETWEEN 0.100 AND 1.250),
  ADD COLUMN IF NOT EXISTS availability_confidence TEXT NOT NULL DEFAULT 'medium'
    CHECK (availability_confidence IN ('low', 'medium', 'high')),
  ADD COLUMN IF NOT EXISTS sources JSONB NOT NULL DEFAULT '[]'::jsonb
    CHECK (jsonb_typeof(sources) = 'array'),
  ADD COLUMN IF NOT EXISTS license_tag license_tag NOT NULL DEFAULT 'self-authored',
  ADD COLUMN IF NOT EXISTS last_synced_at TIMESTAMPTZ;

CREATE INDEX IF NOT EXISTS idx_entry_region_avail_lookup
  ON entry_region_availability (region_code, biome, season, availability_score DESC);
```

> **Lưu ý khoá chính khi mở rộng `(part, state)`:** Nếu một loài có hai bộ phận khác độ phổ biến mùa vụ trong cùng một ô lưới (ví dụ lá chuối `fresh` vs xơ bẹ `dry`), migration v2 cần nâng cấp `PRIMARY KEY` sang `(entry_id, part, state, grid_cell_id, biome, season)` đồng bộ với `SPEC-00`.

**Chính sách RLS (Row Level Security) — bảo vệ Rule 1 & Rule 5:**
- `anon` / `authenticated` chỉ được `SELECT` các dòng nối tới `catalog_entries` có `status = 'approved' AND is_quarantined = false`.
- Với loài có `catalog_entries.is_protected = true`, **cấm trả dòng cấp ô lưới `grid_cell_id LIKE 'grid_%'`** qua API public (chỉ cho phép dòng tổng hợp cấp vùng `grid_cell_id LIKE 'region_%'` phục vụ giáo dục bảo tồn — chống săn hái trái phép).

### 3.3. Thuật toán Hybrid tính `availability_score`

#### Các tham số chuẩn (Constants)

| Hằng số | Giá trị | Ý nghĩa |
| :--- | :---: | :--- |
| `SAFETY_THRESHOLDS.NEAR_MATCH_AVAILABILITY_MIN` | `0.400` | Ngưỡng tối thiểu để tag còn thiếu đủ điều kiện vào `NEAR_MATCH` (`SPEC-04`). |
| `CITIZEN_REF_OBS_COUNT` (`N_ref`) | `80` | Số quan sát GBIF + iNaturalist chuẩn hoá đạt mức bão hoà `1.000` trong một ô `0.25°` (hoặc cụm lân cận `3×3`). |
| `PRIOR_STRENGTH_K` (`K_prior`) | `15` | Độ bền tiên nghiệm (Empirical Bayes shrinkage): cần `15` quan sát hiệu dụng để tiến gần điểm cân bằng trước khi chạm trần. |
| `MAX_CITIZEN_WEIGHT` (`ALPHA_MAX`) | `0.45` | Trần trọng số cho citizen-science, đảm bảo dữ liệu crowdsource không bao giờ đè bẹp baseline thực vật Việt Nam đã kiểm duyệt. |
| `STALE_SYNC_DAYS` | `730` | Nếu dữ liệu GBIF/iNaturalist cũ hơn 2 năm → hạ bậc `availability_confidence`. |

#### Công thức toán học

1. **Chuẩn hoá tín hiệu GBIF + iNaturalist (`citizen_score`):**
   - Chỉ áp dụng cho `entry_type === 'plant'` (với `natural_material`, đặt `citizen_score = null`, `alpha = 0`; với `fungi`, **chặn cứng** không đưa vào pipeline gợi ý thu hái).
   - Dùng tổng số quan sát duy nhất đã khử trùng theo `gbifID`/`occurrenceID` và chỉ nhận bản ghi iNaturalist đạt `quality_grade = 'research'`:
     $$n_{\text{eff}} = n_{\text{cell}} + 0.25 \times n_{\text{neighbors\_8}}$$
     *(Mượn 25% tín hiệu từ 8 ô lân cận `3×3` để làm mượt ranh giới ô lưới `0.25°` ở vùng thưa mẫu.)*
   - Biến đổi logarit tránh bão hoà bởi các thành phố lớn:
     $$\text{citizen\_score} = \min\left(1,\; \frac{\ln(1 + n_{\text{eff}})}{\ln(1 + N_{\text{ref}})}\right)$$

2. **Trọng số pha trộn Empirical Bayes (`alpha`):**
   $$\alpha = \begin{cases} 0 & \text{nếu } \text{entry\_type} \neq \text{'plant'} \text{ hoặc } n_{\text{eff}} = 0 \\ \min\left(\alpha_{\max},\; \frac{n_{\text{eff}}}{n_{\text{eff}} + K_{\text{prior}}}\right) & \text{trường hợp còn lại} \end{cases}$$

3. **Điểm không gian thô (`raw_spatial_score`):**
   $$\text{raw\_spatial\_score} = (1 - \alpha) \times \text{baseline\_score} + \alpha \times \text{citizen\_score}$$

4. **Áp dụng hệ số mùa (`season_multiplier`):**
   - `season_multiplier ∈ [0.100, 1.250]` phản ánh tính sẵn có **của đúng bộ phận & trạng thái `(part, state)`**:
     - Ví dụ `xo_kho_de_chay` (bông cỏ lau khô, vỏ tràm khô): `'dry'` `1.15`, `'wet'` `0.45`, `'all'` `0.85`.
     - Ví dụ `la_ban_to_che_mua` (lá chuối rừng, lá dong, lá dừa nước): `'wet'` `1.10`, `'dry'` `0.90`, `'all'` `1.00`.
     - Ví dụ `nhua_bat_lua` (nhựa thông rỉ tự nhiên trên thân cây/cành gãy): `'dry'` `1.05`, `'wet'` `0.95`, `'all'` `1.00`.
     - Ví dụ `da_cung_danh_lua` (đá thạch anh/cuội cứng ven suối): `'dry'` `1.05` (bãi cuội lộ rõ), `'wet'` `0.65` (nước dâng che lấp).
   $$\text{availability\_score} = \text{round3}\big(\text{clamp}(\text{raw\_spatial\_score} \times \text{season\_multiplier},\; 0.000,\; 1.000)\big)$$
   *(Làm tròn **3 chữ số thập phân** bằng `Math.round(v * 1000) / 1000` để khớp chính xác cột `NUMERIC(4, 3)` trong `SPEC-00`.)*

5. **Ánh xạ `source_type` chuẩn (`AvailabilitySourceType`):**
   - `'curated_baseline'`: khi `alpha = 0` (`natural_material` hoặc `n_eff = 0`).
   - `'gbif_hybrid'`: khi `alpha > 0` và số quan sát chính đến từ GBIF (hoặc gộp cả hai với GBIF ≥ iNaturalist).
   - `'inaturalist_hybrid'`: khi `alpha > 0` và số quan sát chủ yếu từ iNaturalist Research Grade.

6. **Mức độ tin cậy (`availability_confidence`):**
   - `'high'`: có baseline vùng × sinh cảnh đã duyệt `peer_reviewed`/`expert_verified` **và** (`entry_type === 'natural_material'`, hoặc `n_eff >= 15` và dữ liệu đồng bộ ≤ `730` ngày).
   - `'medium'`: có baseline vùng × sinh cảnh nhưng `1 <= n_eff < 15` (hoặc dùng fallback cấp vùng mà chưa có ô lưới cụ thể).
   - `'low'`: `n_eff === 0` kết hợp fallback rộng (`region_vn_default`) hoặc dữ liệu đồng bộ > `730` ngày.

### 3.4. Ba ví dụ chạy tay (Worked Calculation Examples)

| Ví dụ | Đầu vào | Tính toán | Kết quả (`NUMERIC(4,3)`) |
| :--- | :--- | :--- | :--- |
| **A. Vùng thưa GBIF — Tây Bắc (`rung_tre_nua`, `dry`)** | Tre/nứa lấy `ong_tre_nua`, `entry_type='plant'`, `baseline_score=0.90`, `n_cell=1`, `n_neighbors_8=4`, `season_multiplier=1.00` | `n_eff = 1 + 0.25×4 = 2`. `citizen_score = ln(3)/ln(81) = 0.250`. `α = min(0.45, 2/17) = 0.118`. `raw = (15/17)×0.90 + (2/17)×0.250 = 0.8235`. | **`0.824`** (`gbif_hybrid`, `medium`) — **Không** bị oan vì GBIF thưa! |
| **B. Vùng dày mẫu — Đà Lạt, Tây Nguyên (`rung_thong_cao_nguyen`, `dry`)** | Thông ba lá lấy `nhua_bat_lua` (`resin_sap`, `dry`), `baseline_score=0.80`, `n_cell=45`, `n_neighbors_8=60`, `season_multiplier=1.05` | `n_eff = 45 + 15 = 60`. `citizen_score = ln(61)/ln(81) = 0.9355`. `α = min(0.45, 60/75) = 0.450` (chạm trần). `raw = 0.55×0.80 + 0.45×0.9355 = 0.8610`. `0.8610 × 1.05 = 0.9040`. | **`0.904`** (`gbif_hybrid`, `high`) — Đủ chuẩn `NEAR_MATCH`. |
| **C. Mùa mưa Nam Bộ (`doi_co_tranh`, `wet`) vs Vật liệu phi thực vật** | (C1) Cỏ tranh lấy `xo_kho_de_chay` (`fiber_husk`, `dry`): `baseline=0.85`, `n_eff=0`, `season_multiplier=0.45`.<br>(C2) Đá cuội cứng lấy `da_cung_danh_lua` (`whole_material`, `raw`) tại `ven_suoi_am`, `wet`: `baseline=0.70`, `season_multiplier=0.65`. | (C1) `α=0`, `0.85 × 0.45 = 0.3825` → **`0.383`** (`< 0.400`).<br>(C2) `natural_material` → `α=0`, `0.70 × 0.65 = 0.455`. | (C1) **`0.383`** — Bị loại khỏi `NEAR_MATCH` do trời mưa cỏ ẩm!<br>(C2) **`0.455`** — `curated_baseline`, `high`, đủ chuẩn `NEAR_MATCH`. |

### 3.5. Quy tắc tổng hợp `maxAvailabilityScore` theo `MaterialTag`

Khi `SPEC-04` cần biết một `tag_id` còn thiếu có dễ tìm quanh đây hay không:
- Lọc tập ứng viên nối từ `entry_part_state_tags` × `catalog_entries` × `entry_region_availability`.
- Loại bỏ nghiêm ngặt:
  - `status !== 'approved' || isQuarantined === true` (Rule 1)
  - `entry_type === 'fungi'` (Rule 3)
  - `is_protected === true` (Rule 5)
  - `safety_label === 'toxic' || safety_label === 'prohibited_fungi'`
  - Nếu `tag_id` thuộc nhóm `food_spice` (ví dụ `gia_vi_thom_an_toan`, `la_goi_nuong_an_toan`, `vi_chua_tu_nhien_an_toan`): chỉ giữ `edible_whitelist === true && safety_label === 'safe_whitelist'`.
- Lấy giá trị `availability_score` cao nhất (`max`), đồng thời trả về tối đa 5 ứng viên gợi ý sắp xếp theo `availability_score DESC`, `safety_label` an toàn hơn trước (`safe_whitelist` > `craft_only` > `caution_lookalike`), rồi `entry_id ASC` để kết quả tất định.

### 3.6. Chiến lược đồng bộ GBIF / iNaturalist phía server (Phase 1)

- Ứng dụng mobile **không gọi trực tiếp** `api.gbif.org` hay `api.inaturalist.org` (tránh lộ IP/vị trí chính xác của người dùng, tránh hết quota và đảm bảo tốc độ dưới 3G yếu).
- Tác vụ batch ETL định kỳ (chạy mỗi quý hoặc trước đợt xuất bản gói vùng offline) truy vấn số lượng quan sát tổng hợp theo ô lưới `0.25°`, **không tải ảnh cá nhân**, chỉ ghi tổng số quan sát `observation_count`, `source_type` và `last_synced_at`.
- Lưu `license_tag` nghiêm ngặt nhất của tập nguồn vào bản ghi `entry_region_availability` (ví dụ nếu tập xuất GBIF trộn `CC-BY` và `CC-BY-NC`, gắn `CC-BY-NC` để lọc khi rà soát thương mại hoá ở `SPEC-06`).

---

## 4. Trải nghiệm Bản đồ phân bố & Khám phá khu vực

### 4.1. Hai chế độ hiển thị tương đương trên Tab **Bản đồ**

1. **Chế độ Bản đồ vùng (Map View):**
   - Hiển thị lưới ô `0.25° × 0.25°` (heatmap vuông trong suốt, **không** cắm pin toạ độ chính xác của từng cây) và các polygon **Khu bảo tồn / Vườn quốc gia**.
   - Vòng tròn định vị người dùng chỉ vẽ ở mức **vùng ô lưới mờ `~25–28 km`** (hiển thị nhãn *"Vị trí đã làm mờ ~25–28 km để bảo vệ quyền riêng tư"*).
   - Nút chuyển nhanh một tay đặt ở nửa dưới màn hình (vùng ngón cái): `[Bản đồ | Danh sách]`, `[Bộ lọc Tag]`, `[Chọn vùng / Sinh cảnh]`, `[Mùa]`.
2. **Chế độ Danh sách vùng & sinh cảnh (List View — mặc định khi mất sóng/máy yếu):**
   - Hoạt động mượt hoàn toàn không cần tile bản đồ.
   - Hiển thị dải nguyên liệu phổ biến quanh `(region_code, biome, season)` sắp xếp theo `availability_score DESC`.

### 4.2. Thẻ nguyên liệu & Thang hiển thị độ phổ biến

| Khoảng `availability_score` | Nhãn tiếng Việt trên UI | Màu ngữ nghĩa (high-contrast) | Ý nghĩa với `SPEC-04` |
| :---: | :--- | :--- | :--- |
| `0.750 – 1.000` | **Rất phổ biến** | Xanh lá đậm (tương phản `≥ 7:1`) | Đủ điều kiện `NEAR_MATCH` (ưu tiên cao) |
| `0.500 – 0.749` | **Phổ biến** | Xanh ngọc / lam đậm | Đủ điều kiện `NEAR_MATCH` |
| `0.400 – 0.499` | **Có thể gặp** | Hổ phách nhạt | Sát ngưỡng `NEAR_MATCH` (`≥ 0.400`), nhắc kiểm tra thời tiết |
| `0.000 – 0.399` | **Hiếm / Trái mùa** | Xám trung tính | **Không** vào `NEAR_MATCH` |

Mỗi thẻ ứng viên bắt buộc hiển thị:
- Tên phổ thông tiếng Việt + tên khoa học (nếu là thực vật).
- Cặp bộ phận & trạng thái, ví dụ: `Vỏ tràm (Khô)` → tag `xo_kho_de_chay`.
- Nhãn an toàn (`safe_whitelist`, `craft_only`, `caution_lookalike`). Nếu là `caution_lookalike` phải hiện biểu tượng cảnh báo + liên kết mở thẻ so sánh loài dễ nhầm (`SPEC-05`).
- Độ tin cậy dữ liệu (`Cao` / `Trung bình` / `Ước tính vùng`) + nguồn (`Dữ liệu tổng hợp GBIF/iNaturalist` vs `Dữ liệu nền kiểm duyệt`).
- Hai nút hành động nhanh: **Xem hồ sơ** (`SPEC-05`) và **Quét xác minh** (`SPEC-01`). **Không có** nút thêm thẳng vào túi đồ từ bản đồ khi chưa xác nhận trực tiếp (`Rule 4`).

### 4.3. Lọc theo `Material Tag` còn thiếu từ công thức

Luồng deep-link từ màn hình Gợi ý công thức (`SPEC-04`):

1. Người dùng đang xem công thức *"Bùi nhùi nhóm lửa chống ẩm"* ở nhóm `NEAR_MATCH`, thiếu tag `xo_kho_de_chay` (hoặc `nhua_bat_lua`).
2. Chạm **"Tìm quanh khu vực này"** → mở Tab Bản đồ với tham số điều hướng `{ filterTagId: 'xo_kho_de_chay', sourceRecipeId: '...' }`.
3. Màn hình hiển thị thanh chip đang lọc: `Đang tìm: Xơ khô dễ cháy ×`, tự động tô nổi các ô lưới/sinh cảnh có `availability_score >= 0.400` (ví dụ `doi_co_tranh`, `rung_tram_ngap_nuoc`, `rung_tre_nua`) và liệt kê các nguồn thay thế phù hợp mùa hiện tại (ví dụ: *Vỏ tràm — khô*, *Bông cỏ lau — khô*, *Xơ dừa — khô*).
4. Nếu mùa hiện tại là `'wet'` làm điểm `< 0.400` (như Ví dụ C1), giao diện nêu rõ lý do: *"Đang mùa mưa: vật liệu khô giảm mạnh (0.383). Ưu tiên tìm ở gốc cây râm chắn mưa hoặc chọn công thức dùng vật liệu ít nhạy ẩm."*
5. Nếu người dùng thử gõ tìm tag liên quan tới nấm hoang dã → hiện thông báo từ chối cứng (Rule 3): *"Hệ thống chặn gợi ý tìm và sử dụng nấm hoang dã vì nguy cơ ngộ độc chí mạng."*

### 4.4. Lớp phủ Khu bảo tồn / Vườn quốc gia & Nguyên tắc *Leave No Trace*

- **Dữ liệu lớp phủ (Protected Areas Overlay):** Ranh giới đơn giản hoá của các VQG và Khu bảo tồn thiên nhiên trọng điểm phục vụ demo/giáo dục (ví dụ: Hoàng Liên, Ba Bể, Tam Đảo, Ba Vì, Cúc Phương, Cát Bà, Pù Mát, Phong Nha – Kẻ Bàng, Bạch Mã, Yok Đôn, Bidoup – Núi Bà, Cát Tiên, U Minh Thượng, U Minh Hạ, Cần Giờ).
  - Gắn `license_tag` rõ ràng cho từng bộ ranh giới (nếu trích từ WDPA cần gắn `academic-only` / `CC-BY-NC` vì điều khoản phi thương mại — kiểm tra ở `SPEC-06`).
- **Hành vi khi ô lưới giao cắt Khu bảo tồn (`protectedAreaOverlap === true`):**
  1. Hiển thị **banner cảnh báo cố định** màu hổ phách/đỏ trên đầu màn hình Bản đồ:
     > *"Khu vực bạn đang xem có giao cắt với **Vườn quốc gia / Khu bảo tồn thiên nhiên**. Nghiêm cấm chặt phá, lấy mẫu hoặc thu hái thực vật tự nhiên. Chỉ quan sát và chụp ảnh (Leave No Trace)."*
  2. Kích hoạt cờ **`strictLntMode = true`**:
     - Đổi lời kêu gọi hành động sang ngữ cảnh giáo dục *"Quan sát & nhận dạng tại chỗ"*.
     - Khi chuyển sang luồng ghi nhận nguyên liệu (`SPEC-03`), yêu cầu người dùng xác nhận rõ ràng đồ mang sẵn từ ngoài vào.
  3. **Bảo vệ loài Sách đỏ (`is_protected = true`):**
     - Luôn hiện badge **`"Không thu hái"`** đỏ/vàng nổi bật.
     - Ẩn hoàn toàn hiển thị vị trí cấp ô lưới `0.25°` (chỉ thông báo ở mức tên vùng sinh thái rộng) để tránh tiếp tay săn hái trái phép.
- **Footer an toàn cố định:** Disclaimer học thuật ngắn + nút gọi nhanh khẩn cấp **`112`** (Tìm kiếm cứu nạn / Cấp cứu quốc gia).

---

## 5. GPS Privacy-by-Design & Hợp đồng TypeScript (`@app-sinhton/core`)

### 5.1. Chính sách quyền riêng tư GPS (6 nguyên tắc cứng)

1. **Tắt mặc định (Opt-in):** Ứng dụng không tự động bật GPS khi khởi chạy lần đầu; mặc định mở chế độ chọn vùng/sinh cảnh thủ công.
2. **Chỉ foreground, không bao giờ background:** Chỉ gọi `expo-location` (`requestForegroundPermissionsAsync` + `getCurrentPositionAsync({ accuracy: Location.Accuracy.Low })` — đủ cho ô `~25–28 km`, tiết kiệm pin). Không khai báo `ACCESS_BACKGROUND_LOCATION` trên Android hay `Always` trên iOS.
3. **Màn hình xin đồng ý minh bạch (Pre-permission rationale):** Trước hộp thoại hệ điều hành, giải thích bằng tiếng Việt rõ ràng: *vị trí được làm mờ ngay trên thiết bị thành ô lưới ~25–28 km; toạ độ chính xác không rời khỏi máy và không được lưu trữ*.
4. **Hàm làm mờ chạy trên thiết bị trước mọi request mạng:** Bắt buộc đi qua `blurCoordinatesToGrid(lat, lon, 0.25)` trong `@app-sinhton/core`; HTTP payload gửi lên Supabase / Edge Function chỉ chứa `grid_cell_id` (và `region_code`, `biomes`, `season`), **tuyệt đối không** chứa `lat`, `lon` gốc.
5. **Chống suy luận di chuyển & lưu vết:**
   - Local storage chỉ lưu `LocationContext` (`gridCellId`, `regionCode`, `habitatCodes`, `season`, `source`, `updatedAt`) — không lưu lịch sử di chuyển hay chuỗi toạ độ GPS.
   - Bổ sung giới hạn tần suất (debounce tối thiểu `5 phút` hoặc khi người dùng bấm *"Cập nhật lại vị trí"*) để giảm rủi ro suy luận ranh giới ô lưới khi di chuyển sát mép ô.
   - Ảnh chụp từ Camera luôn bị gỡ EXIF GPS phía client (`SPEC-01`).
6. **Không phân biệt đối xử khi từ chối quyền:** Người dùng từ chối GPS hoặc rút quyền trong Cài đặt vẫn tra cứu bản đồ, gợi ý công thức `NEAR_MATCH`, và dùng toàn bộ từ điển bình thường qua chọn vùng thủ công.

### 5.2. Hợp đồng TypeScript thuần trong `@app-sinhton/core`

Module thuần `packages/core/src/geo/` tái sử dụng trực tiếp các kiểu chuẩn từ `packages/core/src/index.ts` (`BlurredCoordinateGrid`, `CatalogRepository`, `EntryRegionAvailability`, `RegionAvailabilityQuery`, `SeasonCode`, `AvailabilitySourceType`, `SAFETY_THRESHOLDS`, `ASCII_SNAKE_CASE_REGEX`), không import React Native, `expo-location` hay Supabase SDK.

```ts
// packages/core/src/geo/types.ts
import type {
  AvailabilitySourceType,
  EntryType,
  LicenseTag,
  MaterialState,
  PartType,
  SafetyLabel,
  SeasonCode,
} from '../index';

export type EcoRegionCode =
  | 'tay_bac'
  | 'dong_bac'
  | 'bac_trung_bo_truong_son'
  | 'tay_nguyen'
  | 'dong_nam_bo'
  | 'ngap_man_tram_nam_bo';

export type HabitatCode =
  | 'rung_thu_sinh'
  | 'ven_suoi_am'
  | 'doi_co_tranh'
  | 'rung_tre_nua'
  | 'rung_thong_cao_nguyen'
  | 'rung_ngap_man'
  | 'rung_tram_ngap_nuoc'
  | 'rung_thuong_xanh_nui_da'
  | 'rung_kho_ban_rung_la'
  | 'ven_duong_bui_ram';

export type AvailabilityConfidence = 'low' | 'medium' | 'high';

export type LocationContextSource =
  | 'manual'
  | 'blurred_gps'
  | 'offline_pack_default';

/**
 * Privacy-safe location context allowed in local persistence and app state.
 * Raw latitude/longitude MUST NOT exist on this interface.
 */
export interface LocationContext {
  source: LocationContextSource;
  gridCellId: string | null;
  regionCode: EcoRegionCode;
  habitatCodes: HabitatCode[];
  season: SeasonCode;
  protectedAreaOverlap: boolean;
  protectedAreaNamesVi: string[];
  updatedAt: string; // ISO-8601 timestamp
}

export interface AvailabilityCandidateRow {
  entryId: string;
  entryType: EntryType;
  commonNameVi: string;
  safetyLabel: SafetyLabel;
  isProtected: boolean;
  edibleWhitelist: boolean;
  isQuarantined: boolean;
  part: PartType;
  state: MaterialState;
  tagIds: string[];
  biome: HabitatCode;
  availabilityScore: number;
  sourceType: AvailabilitySourceType;
  confidence: AvailabilityConfidence;
  licenseTag: LicenseTag;
}

export interface TagAvailabilityCandidate {
  entryId: string;
  commonNameVi: string;
  part: PartType;
  state: MaterialState;
  safetyLabel: SafetyLabel;
  biome: HabitatCode;
  availabilityScore: number;
  confidence: AvailabilityConfidence;
}

export interface TagAvailabilitySummary {
  tagId: string;
  maxAvailabilityScore: number;
  isNearMatchEligible: boolean;
  candidates: TagAvailabilityCandidate[];
}
```

```ts
// packages/core/src/geo/grid.ts
import {
  ASCII_SNAKE_CASE_REGEX,
  SAFETY_THRESHOLDS,
  type BlurredCoordinateGrid,
  type SeasonCode,
} from '../index';
import type { EcoRegionCode, HabitatCode } from './types';

export const MIN_PRIVACY_GRID_SIZE_DEGREES = SAFETY_THRESHOLDS.GPS_BLUR_GRID_DEGREES; // 0.25
export const CITIZEN_REF_OBS_COUNT = 80;
export const PRIOR_STRENGTH_K = 15;
export const MAX_CITIZEN_WEIGHT = 0.45;
export const STALE_SYNC_DAYS = 730;

const normalizeZero = (value: number): number => (value === 0 ? 0 : value);

function formatGridAxisToken(value: number, integerWidth: number): string {
  const prefix = value < 0 ? 'm' : '';
  const fixed = Math.abs(value).toFixed(2);
  const [intPart, fracPart] = fixed.split('.');
  return `${prefix}${intPart.padStart(integerWidth, '0')}p${fracPart}`;
}

/**
 * Quantizes exact foreground GPS coordinates into a coarse spatial cell on-device.
 * Enforces a hard privacy floor (gridSizeDegrees >= 0.25 deg, ~25-28 km in Vietnam)
 * and returns the canonical BlurredCoordinateGrid shape from @app-sinhton/core.
 */
export function blurCoordinatesToGrid(
  lat: number,
  lon: number,
  gridSizeDegrees: number = SAFETY_THRESHOLDS.GPS_BLUR_GRID_DEGREES
): BlurredCoordinateGrid {
  if (!Number.isFinite(lat) || lat < -90 || lat > 90) {
    throw new RangeError('Latitude must be a finite number within [-90, 90].');
  }
  if (!Number.isFinite(lon) || lon < -180 || lon > 180) {
    throw new RangeError('Longitude must be a finite number within [-180, 180].');
  }
  if (
    !Number.isFinite(gridSizeDegrees) ||
    gridSizeDegrees < MIN_PRIVACY_GRID_SIZE_DEGREES ||
    gridSizeDegrees > 10
  ) {
    throw new RangeError('gridSizeDegrees must be a finite number within [0.25, 10].');
  }

  // Clamp upper pole (+90) and wrap antimeridian (+180) to keep cells deterministic
  const clampedLat = lat === 90 ? 90 - 1e-9 : lat;
  const normalizedLon = lon === 180 ? -180 : lon;

  const gridLat = normalizeZero(
    Number((Math.floor(clampedLat / gridSizeDegrees) * gridSizeDegrees).toFixed(6))
  );
  const gridLon = normalizeZero(
    Number((Math.floor(normalizedLon / gridSizeDegrees) * gridSizeDegrees).toFixed(6))
  );

  const gridCellId = `grid_${formatGridAxisToken(gridLat, 2)}_${formatGridAxisToken(gridLon, 3)}`;
  if (!ASCII_SNAKE_CASE_REGEX.test(gridCellId)) {
    throw new Error(`Generated invalid gridCellId: ${gridCellId}`);
  }

  return {
    gridLat,
    gridLon,
    gridSizeDegrees,
    gridCellId,
  };
}

/**
 * Strips numeric coordinates and emits a network-safe payload.
 * Guarantees raw lat/lon or snapped float coordinates never leak over HTTP/analytics.
 */
export function toNetworkAvailabilityPayload(context: {
  blurredGrid: BlurredCoordinateGrid | null;
  regionCode: EcoRegionCode;
  habitatCodes: HabitatCode[];
  season: SeasonCode;
}) {
  return {
    grid_cell_id: context.blurredGrid ? context.blurredGrid.gridCellId : `region_${context.regionCode}`,
    region_code: context.regionCode,
    biomes: [...context.habitatCodes],
    season: context.season,
  };
}

export function resolveSeason(month1to12: number, regionCode: EcoRegionCode): SeasonCode {
  if (!Number.isInteger(month1to12) || month1to12 < 1 || month1to12 > 12) {
    throw new RangeError('Month must be an integer within [1, 12].');
  }
  if (regionCode === 'tay_bac' || regionCode === 'dong_bac') {
    if (month1to12 >= 5 && month1to12 <= 9) return 'wet';
    if (month1to12 === 4 || month1to12 === 10) return 'all';
    return 'dry';
  }
  if (regionCode === 'bac_trung_bo_truong_son') {
    if (month1to12 >= 9 && month1to12 <= 12) return 'wet';
    if (month1to12 === 1 || month1to12 === 8) return 'all';
    return 'dry';
  }
  // tay_nguyen, dong_nam_bo, ngap_man_tram_nam_bo
  if (month1to12 >= 5 && month1to12 <= 10) return 'wet';
  if (month1to12 === 11) {
    return regionCode === 'ngap_man_tram_nam_bo' ? 'wet' : 'all';
  }
  return 'dry';
}
```

```ts
// packages/core/src/geo/availability.ts
import {
  SAFETY_THRESHOLDS,
  type AvailabilitySourceType,
  type EntryType,
  type SafetyLabel,
} from '../index';
import {
  CITIZEN_REF_OBS_COUNT,
  MAX_CITIZEN_WEIGHT,
  PRIOR_STRENGTH_K,
  STALE_SYNC_DAYS,
} from './grid';
import type {
  AvailabilityCandidateRow,
  AvailabilityConfidence,
  TagAvailabilityCandidate,
  TagAvailabilitySummary,
} from './types';

const SAFETY_SORT_RANK: Record<SafetyLabel, number> = {
  safe_whitelist: 0,
  craft_only: 1,
  caution_lookalike: 2,
  toxic: 99,
  prohibited_fungi: 99,
};

const clamp = (v: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, v));

const round3 = (v: number): number => Math.round(v * 1000) / 1000;

export function computeHybridAvailabilityScore(input: {
  entryType: EntryType;
  baselineScore: number;
  cellObsCount: number;
  neighborsObsCount: number;
  gbifShareRatio?: number; // [0..1] fraction of obs from GBIF (rest iNaturalist)
  seasonMultiplier: number;
  hasExactHabitatMatch: boolean;
  syncAgeDays?: number;
}): {
  availabilityScore: number;
  citizenScore: number | null;
  alpha: number;
  sourceType: AvailabilitySourceType;
  confidence: AvailabilityConfidence;
} {
  const baseline = clamp(input.baselineScore, 0, 1);
  const seasonMul = clamp(input.seasonMultiplier, 0.1, 1.25);

  if (input.entryType === 'fungi') {
    return {
      availabilityScore: 0,
      citizenScore: null,
      alpha: 0,
      sourceType: 'curated_baseline',
      confidence: 'high',
    };
  }

  const isPlant = input.entryType === 'plant';
  const effectiveObs = isPlant
    ? Math.max(0, input.cellObsCount) + 0.25 * Math.max(0, input.neighborsObsCount)
    : 0;

  let citizenScore: number | null = null;
  let alpha = 0;
  let sourceType: AvailabilitySourceType = 'curated_baseline';

  if (isPlant && effectiveObs > 0) {
    citizenScore = Math.min(
      1,
      Math.log(1 + effectiveObs) / Math.log(1 + CITIZEN_REF_OBS_COUNT)
    );
    alpha = Math.min(MAX_CITIZEN_WEIGHT, effectiveObs / (effectiveObs + PRIOR_STRENGTH_K));
    const gbifShare = input.gbifShareRatio ?? 0.5;
    sourceType = gbifShare >= 0.5 ? 'gbif_hybrid' : 'inaturalist_hybrid';
  }

  const rawSpatial =
    citizenScore === null ? baseline : (1 - alpha) * baseline + alpha * citizenScore;
  const availabilityScore = round3(clamp(rawSpatial * seasonMul, 0, 1));

  const isStale = (input.syncAgeDays ?? 0) > STALE_SYNC_DAYS;
  let confidence: AvailabilityConfidence = 'low';
  if (
    !isStale &&
    input.hasExactHabitatMatch &&
    (!isPlant || effectiveObs >= PRIOR_STRENGTH_K)
  ) {
    confidence = 'high';
  } else if (!isStale && (input.hasExactHabitatMatch || effectiveObs >= 1)) {
    confidence = 'medium';
  }

  return {
    availabilityScore,
    citizenScore: citizenScore === null ? null : round3(citizenScore),
    alpha: round3(alpha),
    sourceType,
    confidence,
  };
}

export function resolveBestTagAvailability(
  records: AvailabilityCandidateRow[],
  approvedEntryIds: Set<string>,
  tagId: string,
  options: { isFoodSpiceTag: boolean; maxCandidates?: number }
): TagAvailabilitySummary {
  const maxCandidates = options.maxCandidates ?? 5;

  const eligible: TagAvailabilityCandidate[] = records
    .filter((r) => {
      if (!approvedEntryIds.has(r.entryId) || r.isQuarantined) return false; // Rule 1
      if (!r.tagIds.includes(tagId)) return false;
      if (r.entryType === 'fungi') return false; // Rule 3 hard block
      if (r.isProtected) return false; // Rule 5 exclude from harvest/tag availability
      if (r.safetyLabel === 'toxic' || r.safetyLabel === 'prohibited_fungi') return false;
      if (options.isFoodSpiceTag) {
        return r.edibleWhitelist && r.safetyLabel === 'safe_whitelist'; // Rule 3 whitelist
      }
      return true;
    })
    .map((r) => ({
      entryId: r.entryId,
      commonNameVi: r.commonNameVi,
      part: r.part,
      state: r.state,
      safetyLabel: r.safetyLabel,
      biome: r.biome,
      availabilityScore: r.availabilityScore,
      confidence: r.confidence,
    }))
    .sort((a, b) => {
      if (b.availabilityScore !== a.availabilityScore) {
        return b.availabilityScore - a.availabilityScore;
      }
      const rankDiff = SAFETY_SORT_RANK[a.safetyLabel] - SAFETY_SORT_RANK[b.safetyLabel];
      if (rankDiff !== 0) return rankDiff;
      return a.entryId.localeCompare(b.entryId);
    });

  const deduped: TagAvailabilityCandidate[] = [];
  const seenKey = new Set<string>();
  for (const item of eligible) {
    const key = `${item.entryId}:${item.part}:${item.state}`;
    if (!seenKey.has(key)) {
      seenKey.add(key);
      deduped.push(item);
    }
  }

  const maxAvailabilityScore = deduped.length > 0 ? deduped[0].availabilityScore : 0;

  return {
    tagId,
    maxAvailabilityScore,
    isNearMatchEligible:
      maxAvailabilityScore >= SAFETY_THRESHOLDS.NEAR_MATCH_AVAILABILITY_MIN,
    candidates: deduped.slice(0, maxCandidates),
  };
}
```

### 5.3. Phương thức tích hợp `CatalogRepository`

Phân hệ Bản đồ dùng trực tiếp hợp đồng `CatalogRepository` đã định nghĩa trong `packages/core/src/index.ts`:

- `getRegionAvailability(query: RegionAvailabilityQuery): Promise<EntryRegionAvailability[]>` với `query = { gridCellId?, regionCode?, season? }`.
- Đề xuất phương thức tuỳ chọn cho kiểm tra ranh giới VQG/KBT ở `SPEC-07` / adapter layer:
  `checkProtectedAreaOverlap?(gridCellId: string): Promise<{ overlap: boolean; namesVi: string[] }>`

Nhờ vậy, `SupabaseCatalogRepository` (Phase 1) và `SqliteRegionalPackRepository` (Phase 2) thay thế lẫn nhau mà không sửa đổi UI hay `packages/core/src/geo/`.

### 5.4. Luồng chọn vùng & sinh cảnh thủ công (Manual Fallback Flow)

Kích hoạt tự động hoặc chủ động trong các tình huống:
- Người dùng từ chối quyền vị trí (`permission === 'denied'`).
- Dịch vụ định vị trên máy đang tắt hoặc timeout quá `5 giây`.
- Thiết bị đang ngoại tuyến hoặc người dùng muốn **khảo sát trước chuyến đi** ở vùng khác.
- Toạ độ GPS nằm ngoài phạm vi bao phủ của 6 vùng sinh thái Việt Nam.

**Trải nghiệm chọn nhanh 3 bước (một tay):**
1. **Bước 1 — Vùng sinh thái:** 6 thẻ lớn kèm bản đồ phác hoạ Việt Nam (chọn 1).
2. **Bước 2 — Sinh cảnh dự kiến:** Chip chọn nhiều (ví dụ `Rừng tre nứa` + `Ven suối ẩm`), có gợi ý nhanh theo từng vùng.
3. **Bước 3 — Thời gian chuyến đi:** Mặc định tháng hiện tại → tự gán `'dry'` / `'wet'` / `'all'`, cho phép bấm đổi nhanh nếu thời tiết thực tế đang mưa kéo dài.

Sau khi xác nhận, lưu `LocationContext` (`source: 'manual'`, `gridCellId: null`) vào bộ nhớ cục bộ (`AsyncStorage` / `expo-sqlite`) và đồng bộ ngay sang `SPEC-04` để cập nhật lại danh sách công thức `NEAR_MATCH`.

---

## 6. Lộ trình Phase 2: Đóng gói Offline `.sqlite` & Vector Tiles

Khi chuyển sang Phase 2 (hoạt động đầy đủ trong vùng mất sóng), toàn bộ dữ liệu phân bố và nền bản đồ nhẹ được đóng gói theo từng vùng sinh thái:

### 6.1. Cấu trúc gói vùng (`RegionalPackManifest` đồng bộ `packages/core/src/index.ts` & `SPEC-07`)

Mỗi gói vùng (ví dụ `packId = "vn_tay_nguyen"`) gồm manifest JSON xác thực cùng tệp `.sqlite` (và tuỳ chọn tệp bản đồ vector `.pmtiles` / `.mbtiles`):

- Các trường chuẩn: `packId`, `regionCode`, `version` (SemVer), `sha256Checksum`, `byteSize`, `minAppVersion`, `schemaVersion`, `publishedAt`, `deltaFromVersion?`, `downloadUrl?`, `licenseSummary`.
- Trường mở rộng tuỳ chọn cho gói bản đồ nền: `mapTilesUrl?`, `mapTilesSha256?`, `mapTilesByteSize?`, `zoomRange?: [6, 13]`.

| Thành phần trong gói offline | Bảng / Định dạng | Dung lượng ước tính / vùng* | Ghi chú bản quyền (`license_tag`) |
| :--- | :--- | :---: | :--- |
| Điểm phân bố đã tiền tính toán | SQLite: `entry_region_availability` (chỉ giữ dòng `region_*` cho loài `is_protected`) | `~1 – 5 MB` | Tổng hợp baseline (`self-authored`) + GBIF/iNaturalist (`CC0`/`CC-BY`/`CC-BY-NC`) |
| Ranh giới khu bảo tồn đơn giản hoá | SQLite: `protected_areas_lite` (GeoJSON rút gọn / bbox) | `< 1 MB` | Cần rà soát điều khoản WDPA (`academic-only` / `CC-BY-NC`) trước khi thương mại hoá |
| Chỉ mục ô lưới → vùng sinh thái | SQLite: `offline_grid_cells` (`grid_cell_id → region_code, default_biomes`) | `< 0.5 MB` | `self-authored` |
| *(Tuỳ chọn)* Nền bản đồ vector vùng | `PMTiles` / `MBTiles` (zoom `z6–z13`, đường đồng mức & sông suối) | `~15 – 60 MB` | Nguồn OpenStreetMap (`ODbL` — bắt buộc ghi công tác giả) |

*\*Ước tính định hướng thiết kế, sẽ đo benchmark thực tế khi build pipeline Phase 2.*

### 6.2. Hoán đổi nguyên tử & Fallback an toàn

1. Tải gói vùng mới vào thư mục tạm (`packs/staging/<packId>.sqlite.tmp`).
2. Kiểm tra `sha256Checksum` và `schemaVersion <= APP_SUPPORTED_SCHEMA_VERSION`.
3. Nếu lệch checksum hoặc thiếu dung lượng → xoá file tạm, **giữ nguyên bản gói cũ** đang chạy ổn định, thông báo lỗi rõ ràng cho người dùng.
4. Nếu hợp lệ → hoán đổi nguyên tử (atomic rename) và cập nhật con trỏ phiên bản hiện hành.
5. Nếu người dùng chỉ tải gói dữ liệu `.sqlite` mà **không** tải vector tile để tiết kiệm bộ nhớ, Tab **Bản đồ** tự động ưu tiên chế độ **Danh sách vùng & sinh cảnh** — toàn bộ tính năng tra cứu và `NEAR_MATCH` vẫn hoạt động 100%.

---

## 7. Sơ đồ Pipeline, Tiêu chí Nghiệm thu & Danh sách Kiểm thử

### 7.1. Pipeline xác định vùng, làm mờ GPS & tính `availability_score`

```mermaid
flowchart TD
    A["Người dùng mở Bản đồ hoặc Gợi ý công thức"] --> B{"Đã có quyền GPS và người dùng chủ động bật?"}
    B -- "Chưa hoặc Từ chối" --> C["Mở chọn vùng, sinh cảnh và mùa thủ công"]
    B -- "Đồng ý (Foreground)" --> D["Hiển thị hộp giải thích quyền riêng tư"]
    D --> E["Gọi expo-location Accuracy.Low (timeout 5s)"]
    E -- "Thành công" --> F["Chạy blurCoordinatesToGrid(lat, lon, 0.25) trên máy"]
    E -- "Lỗi hoặc Timeout" --> C
    F --> G["Huỷ bỏ raw lat/lon; chỉ giữ gridCellId"]
    G --> H{"Trong phạm vi 6 vùng VN?"}
    H -- "Ngoài phạm vi" --> C
    H -- "Hợp lệ" --> I["Ánh xạ region_code và season mặc định"]
    C --> I
    I --> J["Tạo LocationContext an toàn (không có raw GPS)"]
    J --> K{"Chế độ dữ liệu hiện hành?"}
    K -- "Phase 1 Online" --> L["SupabaseCatalogRepository (cache cục bộ TTL 7 ngày)"]
    K -- "Phase 2 Offline" --> M["SqliteRegionalPackRepository (đã kiểm sha256Checksum)"]
    L --> N["Kiểm tra giao cắt khu bảo tồn / VQG"]
    M --> N
    N --> O["Bật banner Leave No Trace nếu giao cắt"]
    N --> P["Tính Hybrid availability_score (baseline + GBIF/iNat + mùa)"]
    P --> Q["Cổng an toàn: approved + chưa quarantine, chặn fungi, loại is_protected, lọc food_spice whitelist"]
    Q --> R["Xuất TagAvailabilitySummary (ngưỡng NEAR_MATCH >= 0.400)"]
    R --> S["Hiển thị Heatmap ô 0.25 độ / Danh sách & cấp cho Crafting Engine"]
```

### 7.2. Tiêu chí nghiệm thu (Acceptance Criteria)

1. **Quyền riêng tư GPS:** Khi kiểm tra lưu lượng mạng (proxy log) trong mọi thao tác quét vùng, lọc tag và mở bản đồ, **0%** request chứa toạ độ GPS chính xác (`lat`, `lon` thô); chỉ xuất hiện `grid_cell_id` định dạng ASCII `snake_case` (`grid_...` lưới `≥ 0.25°` hoặc `region_...`).
2. **Không bắt buộc GPS:** Khi từ chối quyền vị trí trên cả iOS và Android, người dùng hoàn tất chọn vùng + sinh cảnh + mùa thủ công trong ≤ 3 chạm và vẫn nhận được đầy đủ danh sách nguyên liệu + `NEAR_MATCH`.
3. **Độ tin cậy ở vùng dữ liệu thưa:** Với loài thực vật phổ biến tại vùng có `0` quan sát GBIF/iNaturalist (ví dụ tre nứa ở Tây Bắc), `computeHybridAvailabilityScore` vẫn trả về điểm dựa trên `baseline_score` × `season_multiplier` (không rơi về `0.000`).
4. **Cân bằng mùa vụ:** Cùng một `(entry_id, part, state)` ở vùng có mùa mưa/khô rõ rệt phản ánh đúng sự thay đổi điểm giữa `'dry'` và `'wet'` (kể cả kịch bản mùa mưa làm `xo_kho_de_chay` tụt xuống dưới ngưỡng `0.400`).
5. **Chốt chặn an toàn thực địa:**
   - Bản ghi `status = 'draft'` / `'archived'`, `is_quarantined = true`, `entry_type = 'fungi'`, `safety_label = 'toxic'` tuyệt đối không xuất hiện trong gợi ý thu hái hoặc `maxAvailabilityScore`.
   - Bản ghi `is_protected = true` luôn hiển thị nhãn `"Không thu hái"`, không hiển thị heatmap ô lưới `0.25°`, và bị loại khỏi `maxAvailabilityScore`.
   - Tag nhóm `food_spice` chỉ nhận bản ghi có `edible_whitelist = true && safety_label = 'safe_whitelist'`.
6. **Khu bảo tồn / VQG:** Khi ô lưới giao cắt ranh giới VQG/KBT, màn hình luôn hiển thị cảnh báo *Leave No Trace* rõ ràng và tắt nút hành động mang hàm ý thu hái.
7. **Tính toàn vẹn Phase 1 → Phase 2:** Chuyển đổi adapter từ Supabase sang SQLite local pack không làm thay đổi giao diện Tab Bản đồ hoặc kết quả `resolveBestTagAvailability` với cùng một bộ dữ liệu đầu vào.
8. **Khả năng đọc ngoài trời:** Chế độ Danh sách và thẻ cảnh báo đạt tương phản cao (`≥ 7:1` theo `SPEC-07`), vùng chạm nút điều khiển `≥ 48×48dp`, hiển thị disclaimer học thuật và đường dẫn hotline **`112`**.

### 7.3. Danh sách Edge Cases & Unit Tests bắt buộc (`@app-sinhton/core`)

| Nhóm kiểm thử | Kịch bản / Edge Case | Kết quả mong đợi |
| :--- | :--- | :--- |
| **`blurCoordinatesToGrid`** | Tọa độ chuẩn Đà Lạt `(11.9404, 108.4583)` | `gridLat=11.75`, `gridLon=108.25`, `gridSizeDegrees=0.25`, `gridCellId==='grid_11p75_108p25'`, khớp `ASCII_SNAKE_CASE_REGEX` |
| **`blurCoordinatesToGrid`** | Ranh giới cực & đổi ngày `(90, 180)` và `(-90, -180)` | Không ném lỗi; `gridLat=89.75`, `gridLon=-180`, `gridCellId==='grid_89p75_m180p00'` và `'grid_m90p00_m180p00'` |
| **`blurCoordinatesToGrid`** | Giá trị âm sát 0 `(-0.0, -0.0)` và `(-0.1, -0.1)` | Không sinh `-0`; `(-0.0, -0.0)` → `'grid_00p00_000p00'`; `(-0.1, -0.1)` → `'grid_m00p25_m000p25'` |
| **`blurCoordinatesToGrid`** | Tham số lỗi (`NaN`, `Infinity`, `lat=91`, `lon=-181`, `gridSizeDegrees=0.01`) | Ném `RangeError` (chặn hạ `gridSizeDegrees < 0.25` làm lộ vị trí) |
| **`toNetworkAvailabilityPayload`** | Kiểm tra object trả về | Không tồn tại khoá `lat`, `lon`, `gridLat`, `gridLon`, `latitude`, `longitude` |
| **`resolveSeason`** | Tháng `10` ở `bac_trung_bo_truong_son` vs `tay_bac` vs `dong_nam_bo` | Trung Bộ → `'wet'`; Tây Bắc → `'all'`; Đông Nam Bộ → `'wet'`; tháng `11` Nam Bộ → `'wet'`, Tây Nguyên → `'all'` |
| **`resolveSeason`** | Tháng không hợp lệ (`0`, `13`, `5.5`) | Ném `RangeError` |
| **`computeHybridAvailabilityScore`** | Vùng không có dữ liệu GBIF (`cellObs=0`, `neighborsObs=0`) | `alpha = 0`, `citizenScore = null`, `sourceType = 'curated_baseline'`, `availabilityScore = round3(baseline * seasonMultiplier)` |
| **`computeHybridAvailabilityScore`** | Số mẫu cực lớn (`cellObs=10000`) vs `baseline=0.2` | `alpha` bị chặn ở `0.45`, không vượt quá trần trọng số |
| **`computeHybridAvailabilityScore`** | `entryType = 'natural_material'` dù truyền nhầm `cellObs=50` | Bỏ qua citizen science (`alpha = 0`, `citizenScore = null`, `sourceType = 'curated_baseline'`) |
| **`computeHybridAvailabilityScore`** | `entryType = 'fungi'` | Trả `availabilityScore = 0` cứng |
| **`computeHybridAvailabilityScore`** | Dữ liệu cũ (`syncAgeDays = 800`) | Hạ `confidence` xuống `'low'` |
| **`resolveBestTagAvailability`** | Ngưỡng ranh giới `0.399` vs `0.400` | `0.399` → `isNearMatchEligible = false`; `0.400` → `isNearMatchEligible = true` |
| **`resolveBestTagAvailability`** | Bản ghi chưa `approved`, `isQuarantined = true`, `isProtected = true`, hoặc `safetyLabel = 'toxic'` | Đều bị loại hoàn toàn, `maxAvailabilityScore` chỉ tính trên các bản ghi hợp lệ còn lại |
| **`resolveBestTagAvailability`** | Tag `food_spice` có ứng viên `craft_only` điểm `0.95` và `safe_whitelist` điểm `0.55` | Chỉ nhận ứng viên `safe_whitelist && edibleWhitelist === true` → `maxAvailabilityScore = 0.55` |
| **Tie-break & Deduplication** | Hai bản ghi cùng `availabilityScore = 0.750`, một `caution_lookalike` và một `safe_whitelist` | Ưu tiên `safe_whitelist` lên trước; khử trùng theo `(entryId, part, state)` |
| **Offline / Fallback (Integration)** | Tải gói `.sqlite` sai `sha256Checksum` hoặc timeout GPS `> 5s` | Rollback giữ gói cũ; chuyển mượt sang chọn vùng thủ công không crash |
| **Khu bảo tồn (Integration)** | Ô lưới giao cắt VQG Cát Tiên / Cúc Phương | `protectedAreaOverlap === true`, banner *Leave No Trace* hiển thị, ẩn heatmap ô lưới với loài `is_protected` |
