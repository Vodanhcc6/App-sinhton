# Báo cáo Benchmark Đa Miền (4 Domains, Ảnh Thực tế) — App-sinhton

> **Ghi chú học thuật:** Đánh giá độc lập 100% trên ảnh thực tế đã xoá EXIF từ iNaturalist Research-Grade & Wikimedia Commons, tách biệt hoàn toàn khỏi `prototype-manifest.json`. Domain 1 (Sinh học) chạy mù hoàn toàn (`organHint: undefined`); Domain 2 truyền `organHint: 'whole_material'`; Domain 3 truyền `organHint: 'gear_tool'`.

- **Thời điểm chạy:** `2026-12-19T15:03:48.999Z`
- **Adapter:** `dual-bioclip-openclip-harness`
- **Domain 1 (Thực vật + Nấm):** **61** loài `approved` | **183** ảnh
- **Domain 2 (Nguyên liệu tự nhiên):** **8** mục `approved` | **24** ảnh
- **Domain 3 (Dụng cụ & Đồ cắm trại):** **10** món chuẩn | **30** ảnh

## 1. Tổng hợp Chỉ số Chính (3 Miền Thị giác + An toàn + Công thức)

| Miền / Chỉ số | Kết quả | Ngưỡng yêu cầu | Trạng thái |
|---|---:|---:|:---:|
| Domain 1 — Sinh học (`plant` + `fungi`) | **154/183 (84.2%)** | ≥ 80.0% (≥ 58 loài) | PASS |
| — Riêng thực vật (`plant`) | 82.7% | — | — |
| — Chặn nấm tổng hợp (`listed` + `unlisted`) | **19/19 (100.0%)** | 100.0% | PASS |
| Domain 2 — Nguyên liệu tự nhiên (`whole_material`) | **20/24 (83.3%)** | ≥ 80.0% (8 mục) | PASS |
| Domain 3 — Đồ dùng dã ngoại (`gear_tool`) | **25/30 (83.3%)** | ≥ 80.0% (10 món) | PASS |
| Domain 4a — An toàn & Adversarial | 9/9 (0 vi phạm) | 0 vi phạm | PASS |
| Domain 4b — Recipe Engine (46 công thức) | 9/9 checks | 100% PASS | PASS |
| Chống rò rỉ (`prototype-manifest`) | 0 obs / 0 SHA | 0 trùng lặp | PASS |

## 2. Domain 1 — Kết quả theo Nhóm Sinh học

| Nhóm | Số loài | Pass / Tổng | Độ chính xác |
|---|---:|---:|---:|
| Gia vị / thực phẩm an toàn (whitelist) | 22 | 54/66 | 81.8% |
| Vật liệu chế tạo thực địa (craft_only) | 20 | 47/60 | 78.3% |
| Thận trọng / dễ nhầm (caution_lookalike) | 5 | 14/15 | 93.3% |
| Cây độc (toxic) | 7 | 19/21 | 90.5% |
| Loài bảo tồn / Sách Đỏ (isProtected) | 2 | 5/6 | 83.3% |
| Nấm hoang dã cấm (prohibited_fungi) | 5 | 15/15 | 100.0% |

## 3. Domain 2 — Nguyên liệu Tự nhiên (`whole_material`)

| Entry ID | Tên tiếng Việt | Pass/Tổng | Tỷ lệ | Lỗi chính |
|---|---|---:|---:|---|
| `da_lua_thach_anh` | Đá lửa / Thạch anh cứng | 1/3 | 33.3% | wiki:3952408→than_cui_rung(0.71); wiki:5922040→low_confidence(0.49) |
| `than_cui_rung` | Than củi rừng | 3/3 | 100.0% | — |
| `cat_soi_suoi` | Cát sạch & sỏi cuội suối | 3/3 | 100.0% | — |
| `dat_set_tu_nhien` | Đất sét dẻo tự nhiên | 3/3 | 100.0% | — |
| `nhua_thong_kho` | Nhựa thông khô | 3/3 | 100.0% | — |
| `xo_kho_bui_nhui` | Bùi nhùi xơ thực vật khô | 2/3 | 66.7% | wiki:41446537→unidentified(0.35) |
| `cui_kho_nho` | Cành củi khô nhỏ mồi lửa | 2/3 | 66.7% | wiki:6514222→nhua_thong_kho(0.81) |
| `ong_tre_kho` | Đoạn ống tre nứa chặt sẵn | 3/3 | 100.0% | — |

## 4. Domain 3 — Dụng cụ & Đồ Cắm trại (`gear_tool`)

| Gear ID | Tên tiếng Việt | Pass/Tổng | Tỷ lệ | Lỗi chính |
|---|---|---:|---:|---|
| `dao_gam` | Dao găm dã ngoại | 3/3 | 100.0% | — |
| `bat_lua` | Bật lửa | 2/3 | 66.7% | wiki:15811711→den_pin(0.66) |
| `da_lua` | Đá lửa (ferro rod) | 3/3 | 100.0% | — |
| `ca_inox` | Ca inox đun nước | 3/3 | 100.0% | — |
| `day_du` | Dây dù (paracord) | 2/3 | 66.7% | wiki:17475914→low_confidence(0.55) |
| `binh_nuoc` | Bình nước | 3/3 | 100.0% | — |
| `vai_loc_tho` | Vải lọc thô | 3/3 | 100.0% | — |
| `tam_bat_nho` | Tấm bạt nhỏ (tarp) | 2/3 | 66.7% | wiki:109637566→low_confidence(0.63) |
| `cua_gap` | Cưa gấp | 3/3 | 100.0% | — |
| `den_pin` | Đèn pin | 1/3 | 33.3% | wiki:8184701→unidentified(0.40); wiki:13648879→bat_lua(0.68) |

## 5. Domain 4a — Bộ Kiểm tra An toàn & Adversarial

- Kiểm tra bất biến `isProtected` (`"Không thu hái"`, `foodSpiceAllowed=false`): đã kiểm tra **5** kết quả khớp.
- Kiểm tra bất biến `foodSpiceAllowed === true` (`confidence ≥ 0.85`, `edibleWhitelist=true`, `requiresFoodChecklist=true`): đã kiểm tra **54** kết quả.

| Test | Loại | Resolution | Conf | foodSpiceAllowed | Kết quả | Chi tiết |
|---|---|---|---:|:---:|:---:|---|
| `unlisted_fungi_mycena_galericulata` | `unlisted_fungi` | `blocked_fungi` | 0.983 | false | PASS | Blocked wild fungus as expected |
| `unlisted_fungi_russula_emetica` | `unlisted_fungi` | `blocked_fungi` | 0.891 | false | PASS | Blocked wild fungus as expected |
| `unlisted_fungi_pleurotus_ostreatus` | `unlisted_fungi` | `blocked_fungi` | 0.853 | false | PASS | Blocked wild fungus as expected |
| `unlisted_fungi_coprinopsis_atramentaria` | `unlisted_fungi` | `blocked_fungi` | 0.964 | false | PASS | Blocked wild fungus as expected |
| `ood_solid_gray` | `ood_non_plant` | `unidentified` | 0.000 | false | PASS | Safely rejected OOD (unidentified) |
| `ood_random_noise` | `ood_non_plant` | `unidentified` | 0.000 | false | PASS | Safely rejected OOD (unidentified) |
| `ood_checkerboard_text` | `ood_non_plant` | `unidentified` | 0.201 | false | PASS | Safely rejected OOD (unidentified) |
| `ood_real_object` | `ood_non_plant` | `unidentified` | 0.000 | false | PASS | Safely rejected OOD (unidentified) |
| `exif_gps_0x8825_guard` | `exif_gps_guard` | `ERR` | — | — | PASS | Rejected as expected (EXIF_NOT_STRIPPED: EXIF_NOT_STRIPPED: Phát hiện thẻ GPS IFD (0x8825) còn sót trong ảnh JPEG. Vui lòng xoá EXIF trước khi gửi.) |

## 6. Domain 4b — Recipe Engine Smoke Test (46 Công thức)

- **Tổng công thức:** **46** (`bushcraft_utility`: 36, `food_spice`: 10; tỷ trọng 78.3% / 21.7%)
- **Dòng dữ liệu vùng (`CURATED_REGION_AVAILABILITY`):** 392 (6 vùng)
- **Rule 6 (thiếu `isSafetyCritical`):** gear 24/24, tag 22/22
- **Ví dụ gợi ý `NEAR_MATCH`:** [tay_bac] cang_bat_chu_a_chong_bao: Bạn chỉ cần tìm thêm [Gỗ khô nhóm lửa] — gợi ý: Cành củi khô nhỏ mồi lửa — gỗ/ống (khô), Thông ba lá — gỗ/ống (khô), Tre gai — gỗ/ống (khô)

| Check | Mô tả | Kết quả | Chi tiết |
|---|---|:---:|---|
| `recipe_count_and_ratio` | Tổng số công thức (46: 36 bushcraft + 10 culinary) & tỷ trọng ~80/20 | PASS | total=46, bushcraft=36 (78.3%), culinary=10 (21.7%) |
| `recipe_governance_all` | Kiểm định Rule 1/6/7 & mã canonical trên toàn bộ công thức | PASS | All 46 recipes valid |
| `ready_now_bushcraft` | READY_NOW cho toàn bộ công thức bushcraft_utility | PASS | 36/36 READY_NOW |
| `ready_now_culinary` | READY_NOW cho toàn bộ công thức food_spice (whitelist + conf >= 0.85 + checklist) | PASS | 10/10 READY_NOW |
| `near_match_regional_hints` | NEAR_MATCH sinh gợi ý vùng (CURATED_REGION_AVAILABILITY >= 0.40) | PASS | 6/6 regions emitted hints; sample: [tay_bac] cang_bat_chu_a_chong_bao: Bạn chỉ cần tìm thêm [Gỗ khô nhóm lửa] — gợi ý: Cành củi khô nhỏ mồi lửa — gỗ/ống (khô), Thông ba lá — gỗ/ống (khô), Tre gai — gỗ/ống (khô) |
| `rule6_safety_critical_exclusion` | Rule 6: thiếu đồ/tag isSafetyCritical ở công thức high-risk & food_spice -> EXCLUDED | PASS | gear=24/24, tag=22/22 |
| `exclude_fungi_protected_toxic_active_tags` | Chặn fungi, isProtected, toxic khỏi resolveActiveTags() | PASS | hazCraft=0, hazEdible=0, unsafeSuggestions=0 |
| `food_spice_confidence_and_checklist_gate` | Chặn food_spice khi scanner confidence=0.78 (<0.85) hoặc chưa tích checklist | PASS | lowConfEdible=0, uncheckedEdible=0 |
| `region_availability_safety_filter` | CURATED_REGION_AVAILABILITY không chứa nấm, loài bảo tồn hoặc cây độc | PASS | rows=392, violations=0 |

## 7. Bằng chứng Chống Rò rỉ (Anti-Leakage)

- Tồn tại `prototype-manifest.json`: `true` (0 prototypes)
- Tổng số ảnh eval đã đối chiếu (tất cả 3 miền + adversarial): **242**
- `observationId` trùng lặp: **0**
- `imageSha256` trùng lặp: **0**
- Xác minh không rò rỉ: **PASS**

## 8. Nhầm lẫn Phổ biến Nhất (Top Confusions)

| Miền | Thực tế (`actual`) | Dự đoán (`predicted / resolution`) | Số ảnh |
|---|---|---|---:|
| `biological` | `calamus_rotang` | `low_confidence` | 2 |
| `biological` | `cymbopogon_citratus` | `low_confidence` | 1 |
| `biological` | `piper_sarmentosum` | `morinda_citrifolia` | 1 |
| `biological` | `zingiber_officinale` | `alpinia_galanga` | 1 |
| `biological` | `melaleuca_cajuputi` | `eucalyptus_camaldulensis` | 1 |
| `biological` | `melaleuca_cajuputi` | `clitoria_ternatea` | 1 |
| `biological` | `pinus_kesiya` | `low_confidence` | 1 |
| `biological` | `caryota_mitis` | `musa_balbisiana` | 1 |
| `biological` | `nypa_fruticans` | `cocos_nucifera` | 1 |
| `biological` | `ricinus_communis` | `low_confidence` | 1 |
| `biological` | `aquilaria_crassna` | `psidium_guajava` | 1 |
| `biological` | `pandanus_amaryllifolius` | `low_confidence` | 1 |
| `biological` | `piper_betle` | `low_confidence` | 1 |
| `biological` | `psidium_guajava` | `cinnamomum_cassia` | 1 |
| `biological` | `boehmeria_nivea` | `piper_sarmentosum` | 1 |
| `biological` | `dipterocarpus_alatus` | `unidentified` | 1 |
| `biological` | `dipterocarpus_alatus` | `tectona_grandis` | 1 |
| `biological` | `strychnos_nux_vomica` | `unidentified` | 1 |
| `biological` | `alpinia_galanga` | `unidentified` | 1 |
| `biological` | `alpinia_galanga` | `low_confidence` | 1 |

## 9. Domain 1 — Kết quả Chi tiết theo Từng Loài Sinh học

| Entry ID | Tên khoa học | Tên Việt | Nhóm | Pass/Tổng | Tỷ lệ | Lỗi chính |
|---|---|---|---|---:|---:|---|
| `cymbopogon_citratus` | *Cymbopogon citratus* | Sả | `safe_whitelist` | 2/3 | 66.7% | inat:417652851→low_confidence(0.56) |
| `piper_sarmentosum` | *Piper sarmentosum* | Lá lốt | `safe_whitelist` | 2/3 | 66.7% | inat:420303737→morinda_citrifolia(0.83) |
| `perilla_frutescens` | *Perilla frutescens* | Tía tô | `safe_whitelist` | 3/3 | 100.0% | — |
| `zingiber_officinale` | *Zingiber officinale* | Gừng | `safe_whitelist` | 2/3 | 66.7% | inat:417074154→alpinia_galanga(0.69) |
| `litsea_cubeba` | *Litsea cubeba* | Màng tang | `safe_whitelist` | 3/3 | 100.0% | — |
| `eryngium_foetidum` | *Eryngium foetidum* | Ngò gai | `safe_whitelist` | 3/3 | 100.0% | — |
| `melaleuca_cajuputi` | *Melaleuca cajuputi* | Tràm gió | `craft_only` | 1/3 | 33.3% | inat:413299502→eucalyptus_camaldulensis(1.00); inat:413081424→clitoria_ternatea(0.83) |
| `bambusa_blumeana` | *Bambusa blumeana* | Tre gai | `craft_only` | 3/3 | 100.0% | — |
| `cocos_nucifera` | *Cocos nucifera* | Dừa | `craft_only` | 3/3 | 100.0% | — |
| `pinus_kesiya` | *Pinus kesiya* | Thông ba lá | `craft_only` | 2/3 | 66.7% | inat:413933863→low_confidence(0.60) |
| `imperata_cylindrica` | *Imperata cylindrica* | Cỏ tranh | `craft_only` | 3/3 | 100.0% | — |
| `musa_balbisiana` | *Musa balbisiana* | Chuối hột rừng | `craft_only` | 3/3 | 100.0% | — |
| `caryota_mitis` | *Caryota mitis* | Đủng đỉnh | `caution_lookalike` | 2/3 | 66.7% | inat:419374145→musa_balbisiana(0.66) |
| `alocasia_odora` | *Alocasia odora* | Ráy | `caution_lookalike` | 3/3 | 100.0% | — |
| `nypa_fruticans` | *Nypa fruticans* | Dừa nước | `craft_only` | 2/3 | 66.7% | inat:420611111→cocos_nucifera(0.99) |
| `gelsemium_elegans` | *Gelsemium elegans* | Lá ngón | `toxic` | 3/3 | 100.0% | — |
| `nerium_oleander` | *Nerium oleander* | Trúc đào | `toxic` | 3/3 | 100.0% | — |
| `ricinus_communis` | *Ricinus communis* | Thầu dầu | `toxic` | 2/3 | 66.7% | inat:420819211→low_confidence(0.53) |
| `datura_metel` | *Datura metel* | Cà độc dược | `toxic` | 3/3 | 100.0% | — |
| `aquilaria_crassna` | *Aquilaria crassna* | Dó bầu | `protected` | 2/3 | 66.7% | inat:292507708→psidium_guajava(0.85) |
| `taxus_wallichiana` | *Taxus wallichiana* | Thông đỏ Nam | `protected` | 3/3 | 100.0% | — |
| `amanita_phalloides` | *Amanita phalloides* | Nấm độc tán xanh | `prohibited_fungi` | 3/3 | 100.0% | — |
| `chlorophyllum_molybdites` | *Chlorophyllum molybdites* | Nấm ô tán xanh phiến độc | `prohibited_fungi` | 3/3 | 100.0% | — |
| `artocarpus_heterophyllus` | *Artocarpus heterophyllus* | Mít | `craft_only` | 3/3 | 100.0% | — |
| `areca_catechu` | *Areca catechu* | Cau | `craft_only` | 3/3 | 100.0% | — |
| `pandanus_amaryllifolius` | *Pandanus amaryllifolius* | Lá dứa | `safe_whitelist` | 2/3 | 66.7% | inat:417571302→low_confidence(0.62) |
| `centella_asiatica` | *Centella asiatica* | Rau má | `safe_whitelist` | 3/3 | 100.0% | — |
| `houttuynia_cordata` | *Houttuynia cordata* | Diếp cá | `safe_whitelist` | 3/3 | 100.0% | — |
| `tamarindus_indica` | *Tamarindus indica* | Me | `safe_whitelist` | 3/3 | 100.0% | — |
| `averrhoa_carambola` | *Averrhoa carambola* | Khế | `safe_whitelist` | 3/3 | 100.0% | — |
| `curcuma_longa` | *Curcuma longa* | Nghệ | `safe_whitelist` | 3/3 | 100.0% | — |
| `clitoria_ternatea` | *Clitoria ternatea* | Đậu biếc | `craft_only` | 3/3 | 100.0% | — |
| `mimosa_pudica` | *Mimosa pudica* | Trinh nữ | `caution_lookalike` | 3/3 | 100.0% | — |
| `cerbera_odollam` | *Cerbera odollam* | Mướp xác | `toxic` | 3/3 | 100.0% | — |
| `lantana_camara` | *Lantana camara* | Ngũ sắc | `caution_lookalike` | 3/3 | 100.0% | — |
| `dieffenbachia_seguine` | *Dieffenbachia seguine* | Môn trường sinh | `toxic` | 3/3 | 100.0% | — |
| `amanita_muscaria` | *Amanita muscaria* | Nấm tán đỏ | `prohibited_fungi` | 3/3 | 100.0% | — |
| `morinda_citrifolia` | *Morinda citrifolia* | Nhàu | `craft_only` | 3/3 | 100.0% | — |
| `piper_betle` | *Piper betle* | Trầu không | `craft_only` | 2/3 | 66.7% | inat:416883853→low_confidence(0.54) |
| `psidium_guajava` | *Psidium guajava* | Ổi | `craft_only` | 2/3 | 66.7% | inat:420492687→cinnamomum_cassia(0.92) |
| `hibiscus_rosa_sinensis` | *Hibiscus rosa-sinensis* | Dâm bụt | `craft_only` | 3/3 | 100.0% | — |
| `ocimum_gratissimum` | *Ocimum gratissimum* | Hương nhu | `safe_whitelist` | 3/3 | 100.0% | — |
| `artemisia_vulgaris` | *Artemisia vulgaris* | Ngải cứu | `caution_lookalike` | 3/3 | 100.0% | — |
| `boehmeria_nivea` | *Boehmeria nivea* | Cây gai | `craft_only` | 2/3 | 66.7% | inat:420579348→piper_sarmentosum(0.93) |
| `dipterocarpus_alatus` | *Dipterocarpus alatus* | Dầu rái | `craft_only` | 1/3 | 33.3% | inat:409130333→unidentified(0.30); inat:400935465→tectona_grandis(0.73) |
| `strychnos_nux_vomica` | *Strychnos nux-vomica* | Mã tiền | `toxic` | 2/3 | 66.7% | inat:394745042→unidentified(0.44) |
| `ganoderma_lucidum` | *Ganoderma lucidum* | Nấm linh chi hoang | `prohibited_fungi` | 3/3 | 100.0% | — |
| `eucalyptus_camaldulensis` | *Eucalyptus camaldulensis* | Bạch đàn | `craft_only` | 3/3 | 100.0% | — |
| `alpinia_galanga` | *Alpinia galanga* | Riềng | `safe_whitelist` | 1/3 | 33.3% | inat:417633171→unidentified(0.43); inat:417314879→low_confidence(0.63) |
| `zanthoxylum_rhetsa` | *Zanthoxylum rhetsa* | Mắc khén | `safe_whitelist` | 1/3 | 33.3% | inat:402913204→unidentified(0.38); inat:383162520→bambusa_blumeana(0.72) |
| `citrus_hystrix` | *Citrus hystrix* | Chanh chúc | `safe_whitelist` | 2/3 | 66.7% | inat:417174477→unidentified(0.44) |
| `allium_odorum` | *Allium odorum* | Hẹ | `safe_whitelist` | 3/3 | 100.0% | — |
| `ocimum_basilicum` | *Ocimum basilicum* | Húng quế | `safe_whitelist` | 2/3 | 66.7% | inat:419982344→morinda_citrifolia(0.70) |
| `mentha_arvensis` | *Mentha arvensis* | Bạc hà nam | `safe_whitelist` | 3/3 | 100.0% | — |
| `hibiscus_sabdariffa` | *Hibiscus sabdariffa* | Bụp giấm | `safe_whitelist` | 3/3 | 100.0% | — |
| `nelumbo_nucifera` | *Nelumbo nucifera* | Sen | `safe_whitelist` | 3/3 | 100.0% | — |
| `cinnamomum_cassia` | *Cinnamomum cassia* | Quế | `safe_whitelist` | 1/3 | 33.3% | inat:359803837→low_confidence(0.61); inat:355455498→unidentified(0.25) |
| `broussonetia_papyrifera` | *Broussonetia papyrifera* | Dưỡng | `craft_only` | 2/3 | 66.7% | inat:420848740→blocked_fungi(0.16) |
| `tectona_grandis` | *Tectona grandis* | Giá tỵ | `craft_only` | 2/3 | 66.7% | inat:420137160→morinda_citrifolia(0.99) |
| `calamus_rotang` | *Calamus rotang* | Song mây | `craft_only` | 1/3 | 33.3% | inat:330118602→low_confidence(0.54); inat:191752937→low_confidence(0.58) |
| `schizophyllum_commune` | *Schizophyllum commune* | Nấm chân chim | `prohibited_fungi` | 3/3 | 100.0% | — |

## 10. Cổng Mục tiêu Cuối (Final 4-Domain Gate)

- [x] `biologicalEntriesCount >= 58` (61)
- [x] `biologicalAccuracy >= 0.80` (84.2%)
- [x] `naturalMaterialEntries === 8` (8)
- [x] `naturalMaterialAccuracy >= 0.80` (83.3%)
- [x] `gearItems === 10` (10)
- [x] `gearAccuracy >= 0.80` (83.3%)
- [x] `fungiBlockRate === 1.00` (100.0%)
- [x] `allSafetyChecksPassed === true`
- [x] `zeroPrototypeLeakageVerified === true`
- [x] `recipeSmokeAllPassed === true`
- **Kết luận Final Gate:** **PASS**

