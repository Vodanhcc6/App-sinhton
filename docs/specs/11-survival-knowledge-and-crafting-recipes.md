# Đặc tả 11: Cẩm nang Tri thức Sinh tồn & Hệ thống Công thức Chế tạo Thực địa (`Bushcraft & Survival Knowledge Base`)

> **Trạng thái tài liệu:** Đặc tả nội dung và hạt giống dữ liệu chuẩn (`SPEC-11`) cho Phase 1 (Demo đồ án học thuật, online-first) và tương thích gói `.sqlite` offline ở Phase 2.  
> **Phạm vi mã nguồn:** [survival-guides-seed.ts](file:///home/antigravity/Vodanhcc6/App-sinhton/packages/core/src/data/survival-guides-seed.ts), [bushcraft-recipes-seed.ts](file:///home/antigravity/Vodanhcc6/App-sinhton/packages/core/src/data/bushcraft-recipes-seed.ts).  
> **Tài liệu liên quan:** [04-crafting-and-recipe-engine.md](04-crafting-and-recipe-engine.md), [05-encyclopedia-and-knowledge-base.md](05-encyclopedia-and-knowledge-base.md), [06-safety-governance-and-curation.md](06-safety-governance-and-curation.md), [10-culinary-foraging-recipes.md](10-culinary-foraging-recipes.md).

---

## 1. Mục tiêu & Định hướng Tỷ trọng Danh mục 80/20

Tài liệu này tổng hợp nền tảng tri thức sinh tồn và kỹ năng thực địa (*bushcraft*) chuẩn hoá từ các giáo trình uy tín quốc tế và Việt Nam, đồng thời ánh xạ từng nguyên lý sinh tồn thành các **công thức chế tạo xác định (deterministic recipes)** khớp theo `Material Tags` và `Gear Items` trong `@app-sinhton/core`.

### 1.1. Phân bổ danh mục toàn hệ thống

| Nhóm danh mục (`category`) | Số lượng công thức | Tỷ trọng thực tế | Mục tiêu thiết kế |
| :--- | :---: | :---: | :--- |
| `bushcraft_utility` (`SPEC-11`) | **36** | **78.3%** | Nằm gọn trong dải chuẩn `75%–85%` (vật dụng trại, lửa, nước, dây buộc, trú ẩn, phòng côn trùng). |
| `food_spice` (`SPEC-10` — *strict whitelist*) | **10** | **21.7%** | Nằm gọn trong dải chuẩn `15%–25%`; chỉ dùng loài không độc tương đồng, chặn cứng nấm hoang dã. |
| **Tổng cộng** | **46** | **100.0%** | **Đạt cân bằng mục tiêu ~80/20.** |

### 1.2. Tuân thủ 7 Quy tắc An toàn Bất biến

| Quy tắc | Cách áp dụng trong `SPEC-11` |
| :--- | :--- |
| **Rule 1** | Toàn bộ 7 cẩm nang và 36 công thức mang `status = 'approved'`, `isQuarantined = false`; **không** sinh hướng dẫn bằng LLM lúc chạy ứng dụng. |
| **Rule 2** | Nguyên liệu từ camera chỉ đóng góp tag chế tạo khi `confidence >= 0.65` (dưới ngưỡng chỉ tham khảo). |
| **Rule 3** | Không đưa nấm hoang dã (`fungi`) hoặc loài độc (*Lá ngón*, *Trúc đào*, *Mã tiền*, *Mướp xác*, *Thầu dầu*) vào bất kỳ công thức hay gợi ý nào. |
| **Rule 4** | Mọi công thức và cẩm nang luôn đi kèm cảnh báo loài dễ nhầm/nhựa độc, disclaimer học thuật và số tìm kiếm cứu nạn quốc gia **`112`**. |
| **Rule 5** | Không hướng dẫn thu hái loài thuộc diện bảo tồn (Sách Đỏ Việt Nam). Khuyến nghị ưu tiên cành khô rụng tự nhiên và tre nứa phổ biến. |
| **Rule 6** | Toàn bộ **6 công thức `riskLevel = 'high'`** đều có `safetyChecklistVi.length >= 3`, `safetyWarningsVi.length >= 2`, và gắn cờ `isSafetyCritical = true` cho dụng cụ/tag sống còn (nếu thiếu sẽ bị loại tuyệt đối khỏi `NEAR_MATCH`). |
| **Rule 7** | Mọi bản ghi gắn `reviewLevel = 'peer_reviewed'`, `reviewedBy = 'app-sinhton-curation-team'`, `reviewedAt = '2026-12-19T14:40:00Z'`, đối chiếu tối thiểu **2 nguồn uy tín**, có `licenseTag` tường minh (`self-authored`, `CC0`, `academic-only`). |

---

## 2. Nguồn Tham khảo Uy tín & Giấy phép

| Mã nguồn | Tên tài liệu / Tác giả | Vai trò đối chiếu | `license_tag` |
| :--- | :--- | :--- | :---: |
| **S1** | *U.S. Army Survival Field Manual (FM 3-05.70 / FM 21-76)* — U.S. Department of the Army ([Wikimedia Commons](https://commons.wikimedia.org/wiki/File:FM_3-05.70_(FM_21-76)_Survival_-_May_2002.pdf)) | Quy tắc `S.T.O.P.`, nhóm lửa, bếp hố Dakota, lán trú ẩn, lọc nước khẩn cấp. | `CC0` |
| **S2** | *ATP 3-50.21: Survival* (U.S. Army, 09/2018) | Bản cập nhật doctrine sinh tồn quân đội Hoa Kỳ, ưu tiên sinh tồn, y tế thực địa và tín hiệu cứu nạn. | `CC0` |
| **S3** | *Bushcraft 101: A Field Guide to the Art of Wilderness Survival* — Dave Canterbury (Adams Media, 2014, ISBN `978-1440579776`) | Mô hình 5C (Cutting, Cover, Combustion, Container, Cordage), feather stick, bạt chữ A, khung ba lô. | `academic-only` |
| **S4** | *SAS Survival Handbook (3rd ed.)* — John "Lofty" Wiseman (HarperCollins, 2014, ISBN `978-0062378071`) | Kỹ năng thực địa đa khí hậu (bao gồm rừng nhiệt đới), đốt lửa ẩm, bảo vệ trước côn trùng. | `academic-only` |
| **S5** | *325 Nút Dây (Giáo trình kỹ năng Hướng đạo Việt Nam)* — Phạm Văn Nhân ([HDVN](https://hdvn.info/wp-content/uploads/2023/05/325-Nut-Day-Pham-Van-Nhan.pdf)) | Nút thuyền chài, nút học viên hải quân, nút ráp cây ba chân, chữ X, chữ vuông. | `academic-only` |
| **S6** | *Leave No Trace Seven Principles* — Leave No Trace Center for Outdoor Ethics ([lnt.org](https://lnt.org/why/7-principles/)) | 7 nguyên tắc đạo đức dã ngoại, quản lý lửa, nước thải và rác thực địa. | `academic-only` |
| **S7** | *How to Make Water Safe in an Emergency* — CDC ([cdc.gov](https://www.cdc.gov/water-emergency/about/index.html)) & *Two Ways to Purify Water* — NPS ([nps.gov](https://www.nps.gov/articles/2wayspurifywater.htm)) | Quy chuẩn đun sôi nước khẩn cấp (1 phút ở mực thấp, 3 phút ở độ cao > 1.981 m / 6.500 ft). | `CC0` |
| **S8** | *Tổng đài Tìm kiếm Cứu nạn Quốc gia 112* — Chính phủ Việt Nam ([baochinhphu.vn](https://baochinhphu.vn/112-la-dau-so-cuu-nan-khan-cap-102197969.htm)) | Đầu số khẩn cấp `112` liên thông `113` / `114` / `115` trên toàn quốc. | `CC0` |

> [!WARNING]
> **Tuyên bố học thuật (Academic Disclaimer):** Đây là dữ liệu tổng hợp phục vụ đồ án môn học (phi thương mại), đối chiếu chéo bởi nhóm sinh viên (`peer_reviewed`), **chưa** thay thế chứng nhận chuyên gia sinh tồn, kiểm lâm hay hướng dẫn y khoa chính thức. Trong tình huống nguy hiểm đến tính mạng tại Việt Nam, ưu tiên gọi **`112`**.

---

## 3. Bảy Trụ cột Tri thức Sinh tồn (`SurvivalKnowledgeGuide`)

Toàn bộ 7 trụ cột dưới đây được số hoá thành 7 bản ghi trong [survival-guides-seed.ts](file:///home/antigravity/Vodanhcc6/App-sinhton/packages/core/src/data/survival-guides-seed.ts) để ứng dụng hiển thị trong phân hệ Cẩm nang (`SPEC-05`) và liên kết ngược tới các công thức thực hành.

### 3.1. `priorities_and_emergency` — Quy tắc ưu tiên sinh tồn & Ứng phó khẩn cấp
- **Quy tắc số 3 (Rule of 3s):** Con người tham khảo chung có thể chịu được khoảng 3 phút không oxy, 3 giờ thiếu trú ẩn/điều nhiệt trong thời tiết khắc nghiệt, 3 ngày thiếu nước sạch và 3 tuần thiếu thức ăn. Thứ tự ưu tiên tại rừng Việt Nam khi mưa lạnh: **bình tĩnh → sơ cứu/an toàn → trú ẩn & giữ ấm → tín hiệu/nước → lửa → thức ăn**.
- **Quy trình `S.T.O.P.` (`FM 21-76` / `ATP 3-50.21`):** **S**top (dừng ngay lập tức), **T**hink (đánh giá vị trí, thương tích, thời tiết, ánh sáng còn lại), **O**bserve (quan sát địa hình, cây gãy, đường nước, nguồn nguy hiểm), **P**lan (lập kế hoạch ở lại hay di chuyển ngắn hạn).
- **Mô hình 5C (Dave Canterbury):** Luôn ưu tiên mang theo *Cutting* (`dao_gam`, `cua_gap`), *Cover* (`tam_bat_nho`), *Combustion* (`bat_lua`, `da_lua`), *Container* (`ca_inox`, `binh_nuoc`) và *Cordage* (`day_du`) trước khi tính đến việc chế tạo thay thế.
- **Liên lạc khẩn cấp:** Gọi **`112`** (Tổng đài tìm kiếm cứu nạn quốc gia, liên thông `113`/`114`/`115`; báo rõ toạ độ mờ/đặc điểm địa hình, số người, tình trạng chấn thương, thời tiết).

### 3.2. `firecraft` — Kỹ thuật nhóm lửa, giữ nhiệt & Kiểm soát cháy rừng
- **Tam giác lửa (Nhiệt – Nhiên liệu – Oxy):** Phân cấp 4 tầng nhiên liệu trước khi đánh lửa: *bùi nhùi* (`xo_kho_de_chay`, `nhua_bat_lua`) → *củi mồi tăm* (cỡ que diêm đến đầu đũa) → *củi trung* (cỡ ngón tay đến cổ tay) → *củi chính* (`go_kho_nhom_lua`).
- **Chọn nhiên liệu rừng ẩm Việt Nam:** Ưu tiên cành chết còn treo trên cây (*standing dead wood*), tránh cành mục ẩm sát đất; tách bỏ lớp vỏ ướt để lấy lõi khô làm *feather stick*.
- **Kiểm soát an toàn cháy lan:** Luôn quét sạch lá khô thành vành đất khoáng tối thiểu đường kính 1–1.5 m; không đốt lửa trên đất giàu mùn/rễ thông (nguy cơ cháy ngầm âm ỉ); luôn chuẩn bị sẵn nước hoặc đất cát dập tắt **đến mức chạm tay thấy nguội lạnh**.

### 3.3. `water_purification` — Thu gom, lọc thô & Khử khuẩn nước uống
- **Phân biệt Lọc thô (*Filtration*) và Khử khuẩn (*Disinfection*):** Lọc qua cát, sỏi, vải hoặc than củi đập vụn chỉ loại bỏ bùn cặn lơ lửng và một phần mùi — **KHÔNG** loại bỏ vi khuẩn, virus hay ký sinh trùng (*Giardia*, *Cryptosporidium*).
- **Chuẩn đun sôi khẩn cấp (`CDC` / `NPS`):** Đun sôi sùng sục tối thiểu **1 phút** (và **3 phút** khi ở độ cao trên 1.981 m / 6.500 ft, hoặc khuyến nghị chung 3 phút tại vùng núi cao Việt Nam như Hoàng Liên Sơn, Tây Nguyên).
- **Tránh nguồn nước rủi ro hoá chất:** Không lấy nước tù đọng, nước có váng dầu, mùi lạ, bọt hoá chất hoặc gần khu vực canh tác thuốc bảo vệ thực vật/mỏ quặng; đun sôi không loại bỏ được kim loại nặng hay thuốc trừ sâu.

### 3.4. `cordage_and_knots` — Dây buộc tự nhiên & Nút dây Hướng đạo
- **Kỹ thuật xoắn ngược 2 tao (*Reverse-wrap*):** Tạo lực ma sát tự khoá giữa hai tao xơ sợi giúp dây không bung khi thả tay (`xo_soi_ben_dai`), đặc biệt hữu ích từ xơ vỏ cây dướng, xơ dừa, bẹ chuối khô hoặc cây gai.
- **Bộ 5 nút dây cốt lõi (`325 Nút Dây`):**
  1. *Nút thuyền chài* (*Clove hitch*) — khởi đầu chằng buộc cọc/xà ngang.
  2. *Nút ghế đơn* (*Bowline*) — tạo vòng neo cố định không siết trượt.
  3. *Nút học viên hải quân* (*Taut-line hitch*) — căng chỉnh dây bạt chữ A khi trời ẩm/gió đổi chiều.
  4. *Nút ráp cây kiểu ba chân* (*Tripod lashing*) — dựng kiềng treo ca inox.
  5. *Nút ráp vuông / chữ X* (*Square / Diagonal lashing*) — khoá khung lán và khung ba lô.
- **Nguyên tắc vật liệu:** Với dây tự nhiên, luôn kiểm tra độ dai bằng lực kéo thử trước khi treo vật nặng; không dùng dây mục hoặc cây có gai/nhựa độc gây viêm da.

### 3.5. `shelter_and_thermoregulation` — Lán trú ẩn & Phòng ngừa hạ thân nhiệt
- **Giảm thất thoát nhiệt qua dẫn truyền (Conduction):** Nền đất ẩm rút nhiệt cơ thể nhanh hơn không khí lạnh nhiều lần. Luôn ưu tiên dựng **đệm cách nhiệt dày ≥ 15–20 cm sau khi nén** bằng cỏ khô, rơm lá khô trước khi nghĩ đến mái che cầu kỳ.
- **Chọn vị trí dựng trại an toàn (kiểm tra *5W*):** Tránh *widowmakers* (cành khô mục treo trên tán cao), tránh lòng suối cạn/bờ trũng dễ lũ quét đột ngột, tránh đỉnh đồi đón gió sét và tránh sát tổ ong/kiến.
- **Góc mái lợp lá chồng vảy cá:** Lợp từ **dưới lên trên**, các lớp lá chồng ít nhất 50% diện tích lá dưới để nước mưa trượt ra ngoài thay vì chảy ngược vào bên trong.

### 3.6. `insect_and_hazard_defense` — Phòng chống côn trùng, vắt & Thực vật/Nấm độc
- **Chiến lược đa lớp không xâm lấn:** Che kín cổ tay/cổ chân, kiểm tra giày/ba lô trước khi mặc, dùng bó thảo mộc hun khói đầu gió nơi thoáng khí (`khoi_thao_moc_xua_muoi`) và tinh dầu thảo mộc đập dập xát ngoài vải giày/ống quần (`tinh_dau_xua_con_trung`).
- **Quy tắc độc chất thực địa:** Tuyệt đối **KHÔNG** chạm, đốt khói hoặc dùng làm xiên/vỉ nướng từ cành cây có nhựa trắng/nhựa vàng đục hay loài kịch độc phổ biến tại Việt Nam: **Trúc đào** (*Nerium oleander*), **Lá ngón** (*Gelsemium elegans*), **Mướp xác** (*Cerbera odollam*), **Mã tiền** (*Strychnos nux-vomica*), **Thầu dầu** (*Ricinus communis*), **Ráy** (*Alocasia odora*).
- **Chặn cứng nấm hoang dã:** Không ăn, không nếm thử và không dùng làm nguồn thực phẩm từ bất kỳ loại nấm mọc hoang nào (Rule 3). Khi nghi ngờ trúng độc hoặc bị rắn cắn, bất động nạn nhân, không rạch hút máu và gọi **`112`**.

### 3.7. `leave_no_trace_and_ethics` — 7 Nguyên tắc *Leave No Trace* & Đạo đức thực địa
1. Lập kế hoạch và chuẩn bị trước khi đi (*Plan Ahead & Prepare*).
2. Di chuyển và dựng trại trên bề mặt bền vững (*Travel & Camp on Durable Surfaces*).
3. Xử lý rác thải đúng cách — mang về toàn bộ rác khó phân huỷ (*Dispose of Waste Properly*).
4. Để lại nguyên vẹn những gì tìm thấy — không chặt phá cây sống/loài quý hiếm (*Leave What You Find*).
5. Hạn chế tác động của lửa trại — dọn sạch vòng lửa và dập tắt hoàn toàn (*Minimize Campfire Impacts*).
6. Tôn trọng động vật hoang dã (*Respect Wildlife*).
7. Tôn trọng người đi rừng khác (*Be Considerate of Other Visitors*).
- **Vệ sinh nguồn nước:** Cọ rửa ca inox/dụng cụ ăn cách bờ suối, ao, hồ tối thiểu **60 m (~200 ft)**; không xả trực tiếp xà phòng hoặc cặn dầu mỡ xuống dòng chảy.

---

## 4. Phân rã Tri thức thành 36 Công thức `bushcraft_utility` Khớp theo Tag

Dưới đây là bản đồ đầy đủ **36 công thức** được khai báo trong [bushcraft-recipes-seed.ts](file:///home/antigravity/Vodanhcc6/App-sinhton/packages/core/src/data/bushcraft-recipes-seed.ts). Các công thức tránh yêu cầu đồng thời hai dụng cụ thay thế lẫn nhau (`bat_lua` và `da_lua`); dụng cụ thay thế luôn được ghi rõ trong `noteVi`.

### 4.1. Kỹ thuật nhóm lửa & Giữ nhiệt (`Firecraft` — 7 công thức)

| # | `recipe_id` | Tên công thức | Rủi ro | Gear bắt buộc (*critical*) | Tag bắt buộc (*critical*) |
| :---: | :--- | :--- | :---: | :--- | :--- |
| 1 | `bui_nhui_to_chim_chong_am` | Bùi nhùi tổ chim chống ẩm | `medium` | `da_lua` | `xo_kho_de_chay`, `nhua_bat_lua` |
| 2 | `que_cui_tuoc_long_vu` | Que củi tước lông vũ (*feather stick*) | `medium` | `dao_gam`, `bat_lua` | `go_kho_nhom_lua` |
| 3 | `danh_lua_da_cung_thach_anh` | Đánh lửa bằng đá cứng/thạch anh và bùi nhùi | `medium` | `da_lua` | `da_cung_danh_lua`, `xo_kho_de_chay` |
| 4 | `bo_duoc_nhua_thong_di_dem` | Bó đuốc nhựa thông/dầu rái đi đêm khẩn cấp | **`high`** | `bat_lua`*, `den_pin`* | `nhua_bat_lua`*, `go_kho_nhom_lua` |
| 5 | `bo_cui_moi_hinh_chop_teepee` | Bếp lửa mồi hình chóp (*teepee fire lay*) | `medium` | `bat_lua` | `xo_kho_de_chay`, `go_kho_nhom_lua` |
| 6 | `bep_ho_dakota_kin_gio` | Bếp hố Dakota kín gió và ít khói | **`high`** | `dao_gam`, `bat_lua`* | `go_kho_nhom_lua`*, `xo_kho_de_chay` |
| 7 | `u_giu_than_hong_qua_dem` | Ổ ủ giữ than hồng qua đêm an toàn | **`high`** | `bat_lua` | `go_kho_nhom_lua`*, `xo_kho_de_chay` |

### 4.2. Nhóm Nước sạch & Vật chứa (`Water & Containers` — 6 công thức)

| # | `recipe_id` | Tên công thức | Rủi ro | Gear bắt buộc (*critical*) | Tag bắt buộc (*critical*) |
| :---: | :--- | :--- | :---: | :--- | :--- |
| 8 | `bo_loc_nuoc_tho_ba_tang_ong_tre` | Bộ lọc nước thô 3 tầng trong ống tre (bắt buộc đun sôi) | **`high`** | `dao_gam`, `vai_loc_tho`*, `ca_inox`*, `bat_lua`* | `ong_tre_nua`*, `than_hoat_tinh_loc`*, `cat_soi_loc_tho`* |
| 9 | `dun_soi_tiet_trung_nuoc_ca_inox` | Đun sôi tiệt trùng nước uống trong ca inox | **`high`** | `ca_inox`*, `bat_lua`* | `go_kho_nhom_lua` |
| 10 | `dun_nuoc_khan_cap_ong_tre_tuoi` | Đun nước khẩn cấp trong gióng tre tươi xanh | **`high`** | `dao_gam`, `bat_lua`* | `ong_tre_nua`*, `go_kho_nhom_lua` |
| 11 | `binh_coc_tre_co_nap_thuc_dia` | Bình và cốc tre có nắp kín thực địa | `low` | `dao_gam`, `cua_gap` | `ong_tre_nua` |
| 12 | `mang_pheu_hung_nuoc_mua_la_rong` | Máng và phễu hứng nước mưa bằng tàu lá bản rộng | `medium` | `binh_nuoc`, `day_du` | `la_ban_to_che_mua`, `ong_tre_nua` |
| 13 | `lang_loc_so_cap_nuoc_duc_vai_tho` | Lắng lọc sơ cấp nước đục bằng vải lọc thô | `medium` | `vai_loc_tho`*, `binh_nuoc` | `cat_soi_loc_tho` |

### 4.3. Nhóm Dây buộc & Kết cấu trại (`Cordage & Camp Structures` — 6 công thức)

| # | `recipe_id` | Tên công thức | Rủi ro | Gear bắt buộc (*critical*) | Tag bắt buộc (*critical*) |
| :---: | :--- | :--- | :---: | :--- | :--- |
| 14 | `day_ben_hai_tao_xoan_nguoc` | Dây bện 2 tao xoắn ngược (*reverse-wrap*) từ xơ tự nhiên | `low` | `dao_gam` | `xo_soi_ben_dai` |
| 15 | `xu_ly_day_leo_may_buoc_khung` | Xử lý dây leo và mây dẻo buộc khung chịu lực | `low` | `dao_gam` | `day_leo_deo` |
| 16 | `bo_coc_leu_vat_nganh_chong_tuot` | Bộ cọc lều gỗ vát ngạnh chữ V chống tuột dây | `low` | `dao_gam` | `go_kho_nhom_lua` |
| 17 | `kieng_ba_chan_tripod_treo_ca_inox` | Kiềng 3 chân (*tripod*) treo ca inox trên bếp lửa | `medium` | `dao_gam`, `day_du`, `ca_inox` | `go_kho_nhom_lua`, `day_leo_deo` |
| 18 | `khung_ba_lo_cang_da_chien_tre` | Khung ba lô và cáng dã chiến từ ống tre nứa | `medium` | `cua_gap`, `dao_gam`, `day_du` | `ong_tre_nua`, `day_leo_deo` |
| 19 | `moi_noi_quan_day_gia_co_nhua` | Mối nối quấn dây gia cố nhựa nóng chảy | `medium` | `bat_lua`, `dao_gam` | `xo_soi_ben_dai`, `nhua_chong_tham` |

### 4.4. Nhóm Lán trú ẩn & Chống thấm (`Shelter & Weatherproofing` — 6 công thức)

| # | `recipe_id` | Tên công thức | Rủi ro | Gear bắt buộc (*critical*) | Tag bắt buộc (*critical*) |
| :---: | :--- | :--- | :---: | :--- | :--- |
| 20 | `mai_che_nghieng_lean_to_lop_la` | Mái che nghiêng 1 mái (*lean-to*) lợp lá chồng vảy cá | `medium` | `dao_gam`, `day_du` | `la_ban_to_che_mua`, `day_leo_deo` |
| 21 | `dem_cach_nhiet_chong_am_mat_dat` | Đệm cách nhiệt và chống ẩm mặt đất từ cỏ khô, tàu lá | `low` | `dao_gam` | `xo_kho_de_chay`, `la_ban_to_che_mua` |
| 22 | `cang_bat_chu_a_chong_bao` | Căng bạt chữ A (*A-frame tarp*) chống mưa gió thực địa | `low` | `tam_bat_nho`, `day_du`, `dao_gam` | `go_kho_nhom_lua` |
| 23 | `keo_nhua_cay_bot_than_chong_tham` | Keo nhựa cây pha bột than củi trám chống thấm (*pine pitch glue*) | `medium` | `bat_lua`, `dao_gam` | `nhua_chong_tham`, `than_hoat_tinh_loc` |
| 24 | `vach_chan_gio_phan_xa_nhiet` | Vách chắn gió phản xạ nhiệt sau bếp lửa | `medium` | `cua_gap`, `dao_gam` | `go_kho_nhom_lua`, `ong_tre_nua` |
| 25 | `tam_che_mua_ba_lo_khan_cap_la_lon` | Tấm che mưa ba lô và đầu khẩn cấp từ tàu lá lớn | `low` | `day_du` | `la_ban_to_che_mua`, `day_leo_deo` |

### 4.5. Nhóm Phòng côn trùng & Vệ sinh trại (`Insect Defense & Hygiene` — 5 công thức)

| # | `recipe_id` | Tên công thức | Rủi ro | Gear bắt buộc (*critical*) | Tag bắt buộc (*critical*) |
| :---: | :--- | :--- | :---: | :--- | :--- |
| 26 | `bo_thao_moc_hun_khoi_xua_muoi` | Bó thảo mộc hun khói xua muỗi đầu gió | `medium` | `bat_lua`, `day_du` | `khoi_thao_moc_xua_muoi`, `xo_kho_de_chay` |
| 27 | `tinh_dau_thao_moc_xat_ong_quan` | Thảo mộc đập dập xát cổ giày, ống quần chống vắt và muỗi | `low` | `dao_gam` | `tinh_dau_xua_con_trung` |
| 28 | `o_than_khoi_am_i_duoi_vong` | Ổ than khói âm ỉ xua dĩn và muỗi dưới võng | `medium` | `bat_lua` | `khoi_thao_moc_xua_muoi`, `go_kho_nhom_lua` |
| 29 | `vanh_dai_tro_than_chong_kien` | Vành đai tro và than củi quanh lều chống kiến, côn trùng bò | `low` | `den_pin` | `than_hoat_tinh_loc` |
| 30 | `co_rua_ca_inox_xo_soi_cat_suoi` | Cọ rửa ca inox thực địa bằng xơ sợi và cát suối sạch | `low` | `ca_inox`, `binh_nuoc` | `xo_soi_ben_dai`, `cat_soi_loc_tho` |

### 4.6. Nhóm Dụng cụ bếp & Thiết bị trại (`Camp Utensils & Tools` — 6 công thức)

| # | `recipe_id` | Tên công thức | Rủi ro | Gear bắt buộc (*critical*) | Tag bắt buộc (*critical*) |
| :---: | :--- | :--- | :---: | :--- | :--- |
| 31 | `dua_kep_gap_than_tre_cat` | Đũa và kẹp gắp than từ thanh tre cật | `low` | `dao_gam` | `ong_tre_nua` |
| 32 | `ong_thoi_lua_tap_trung_oxy_tre` | Ống thổi lửa tập trung oxy từ gióng tre nhỏ | `low` | `dao_gam` | `ong_tre_nua` |
| 33 | `muoi_khay_dung_giong_tre_che_doi` | Muôi và khay đựng thực địa từ gióng tre chẻ đôi | `low` | `dao_gam`, `cua_gap` | `ong_tre_nua` |
| 34 | `vi_kep_nuong_tre_tuoi_an_toan` | Vỉ kẹp nướng từ tre tươi không độc | `medium` | `dao_gam` | `ong_tre_nua`*, `day_leo_deo` |
| 35 | `gian_hong_kho_cui_am_canh_bep` | Giàn hong khô củi ẩm và xơ bùi nhùi cạnh bếp lửa | `medium` | `cua_gap`, `dao_gam`, `day_du` | `go_kho_nhom_lua`, `xo_kho_de_chay` |
| 36 | `dui_duc_vo_go_cung_dong_coc` | Vồ gỗ cứng đóng cọc lều và dùi tách sợi | `low` | `dao_gam`, `cua_gap` | `go_kho_nhom_lua` |

> *(Dấu `*` biểu thị `isSafetyCritical: true`.)*

---

## 5. Độ phủ Từ vựng Chuẩn (`Material Tags` & `Gear Items`)

- **13/13 tag phi thực phẩm trong `CANONICAL_MATERIAL_TAGS` đều được khai thác:** `xo_kho_de_chay` (8), `nhua_bat_lua` (2), `go_kho_nhom_lua` (14), `ong_tre_nua` (10), `xo_soi_ben_dai` (3), `day_leo_deo` (6), `nhua_chong_tham` (2), `la_ban_to_che_mua` (4), `than_hoat_tinh_loc` (3), `cat_soi_loc_tho` (3), `tinh_dau_xua_con_trung` (1), `khoi_thao_moc_xua_muoi` (2), `da_cung_danh_lua` (1).
- **10/10 dụng cụ trong `CANONICAL_GEAR_IDS` đều có mặt:** `dao_gam`, `bat_lua`, `da_lua`, `ca_inox`, `day_du`, `binh_nuoc`, `vai_loc_tho`, `tam_bat_nho`, `cua_gap`, `den_pin`.
- **Không có công thức nào đòi hỏi đồng thời `bat_lua` và `da_lua`** để tránh loại nhầm người dùng chỉ mang 1 dụng cụ đánh lửa.
- **Tính sẵn sàng `NEAR_MATCH`:** 35/36 công thức sử dụng `1–2` tag bắt buộc; riêng công thức lọc nước `bo_loc_nuoc_tho_ba_tang_ong_tre` sử dụng 3 tag bắt buộc đều gắn `isSafetyCritical = true` nhằm thực thi nghiêm ngặt **Rule 6**.
