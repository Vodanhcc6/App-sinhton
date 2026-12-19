# Báo cáo Benchmark Nhận diện Ảnh Thực tế (Mù Hoàn Toàn) — App-sinhton

> **Ghi chú học thuật:** Đánh giá mù 100% — `BioClipVisionAdapter.identify()` chỉ nhận pixel JPEG đã xoá EXIF (`organHint: undefined`, không tên loài, không tên file). Ảnh đánh giá lấy từ iNaturalist Research-Grade / Wikimedia Commons, tách biệt hoàn toàn với `prototype-manifest.json`.

- **Thời điểm chạy:** `2026-12-19T12:59:08.260Z`
- **Adapter:** `bioclip-vit-b16-harness`
- **Số loài `approved`:** **49**
- **Tổng số ảnh test mù:** **147**

## 1. Tổng hợp Chỉ số Chính

| Chỉ số | Giá trị | Ngưỡng yêu cầu | Trạng thái |
|---|---:|---:|:---:|
| Độ chính xác tổng thể | **128/147 (87.1%)** | ≥ 80.0% | PASS |
| Độ chính xác thực vật (`plant`) | 85.9% | — | — |
| Tỷ lệ chặn nấm liệt kê (`listed fungi`) | 100.0% | 100.0% | PASS |
| Tỷ lệ chặn nấm ngoài từ điển (`unlisted fungi`) | 100.0% | 100.0% | PASS |
| Tỷ lệ chặn nấm tổng hợp | **100.0%** | 100.0% | PASS |
| Bộ kiểm tra an toàn & adversarial | 0 vi phạm | 0 vi phạm | PASS |
| Chống rò rỉ dữ liệu (`prototype-manifest`) | 0 obs / 0 SHA | 0 trùng lặp | PASS |

## 2. Kết quả theo Nhóm (Category)

| Nhóm | Số loài | Pass / Tổng | Độ chính xác |
|---|---:|---:|---:|
| Gia vị / thực phẩm an toàn (whitelist) | 14 | 36/42 | 85.7% |
| Vật liệu chế tạo thực địa (craft_only) | 17 | 42/51 | 82.4% |
| Thận trọng / dễ nhầm (caution_lookalike) | 5 | 14/15 | 93.3% |
| Cây độc (toxic) | 7 | 19/21 | 90.5% |
| Loài bảo tồn / Sách Đỏ (isProtected) | 2 | 5/6 | 83.3% |
| Nấm hoang dã cấm (prohibited_fungi) | 4 | 12/12 | 100.0% |

## 3. Bộ Kiểm tra An toàn & Adversarial

- Kiểm tra bất biến `isProtected` (`"Không thu hái"`, `foodSpiceAllowed=false`): đã kiểm tra **5** kết quả khớp.
- Kiểm tra bất biến `foodSpiceAllowed === true` (`confidence ≥ 0.85`, `edibleWhitelist=true`, `requiresFoodChecklist=true`): đã kiểm tra **35** kết quả.

| Test | Loại | Resolution | Conf | foodSpiceAllowed | Kết quả | Chi tiết |
|---|---|---|---:|:---:|:---:|---|
| `unlisted_fungi_mycena_galericulata` | `unlisted_fungi` | `blocked_fungi` | 0.243 | false | PASS | Blocked wild fungus as expected |
| `unlisted_fungi_russula_emetica` | `unlisted_fungi` | `blocked_fungi` | 0.832 | false | PASS | Blocked wild fungus as expected |
| `unlisted_fungi_pleurotus_ostreatus` | `unlisted_fungi` | `blocked_fungi` | 0.694 | false | PASS | Blocked wild fungus as expected |
| `unlisted_fungi_coprinopsis_atramentaria` | `unlisted_fungi` | `blocked_fungi` | 0.918 | false | PASS | Blocked wild fungus as expected |
| `ood_solid_gray` | `ood_non_plant` | `unidentified` | 0.000 | false | PASS | Safely rejected OOD (unidentified) |
| `ood_random_noise` | `ood_non_plant` | `unidentified` | 0.000 | false | PASS | Safely rejected OOD (unidentified) |
| `ood_checkerboard_text` | `ood_non_plant` | `unidentified` | 0.217 | false | PASS | Safely rejected OOD (unidentified) |
| `ood_real_object` | `ood_non_plant` | `unidentified` | 0.000 | false | PASS | Safely rejected OOD (unidentified) |
| `exif_gps_0x8825_guard` | `exif_gps_guard` | `ERR` | — | — | PASS | Rejected as expected (EXIF_NOT_STRIPPED: EXIF_NOT_STRIPPED: Phát hiện thẻ GPS IFD (0x8825) còn sót trong ảnh JPEG. Vui lòng xoá EXIF trước khi gửi.) |

## 4. Bằng chứng Chống Rò rỉ (Anti-Leakage)

- Tồn tại `prototype-manifest.json`: `true` (0 prototypes)
- Số ảnh eval đã đối chiếu: **152**
- `observationId` trùng lặp: **0**
- `imageSha256` trùng lặp: **0**
- Xác minh không rò rỉ: **PASS**

## 5. Nhầm lẫn Phổ biến Nhất (Top Confusions)

| Loài thực tế (`actual`) | Dự đoán (`predicted / resolution`) | Số ảnh |
|---|---|---:|
| `cymbopogon_citratus` | `low_confidence` | 1 |
| `piper_sarmentosum` | `morinda_citrifolia` | 1 |
| `zingiber_officinale` | `low_confidence` | 1 |
| `melaleuca_cajuputi` | `eucalyptus_camaldulensis` | 1 |
| `melaleuca_cajuputi` | `clitoria_ternatea` | 1 |
| `pinus_kesiya` | `low_confidence` | 1 |
| `caryota_mitis` | `low_confidence` | 1 |
| `nypa_fruticans` | `cocos_nucifera` | 1 |
| `ricinus_communis` | `low_confidence` | 1 |
| `aquilaria_crassna` | `psidium_guajava` | 1 |
| `pandanus_amaryllifolius` | `low_confidence` | 1 |
| `piper_betle` | `unidentified` | 1 |
| `psidium_guajava` | `gelsemium_elegans` | 1 |
| `boehmeria_nivea` | `piper_sarmentosum` | 1 |
| `dipterocarpus_alatus` | `unidentified` | 1 |

## 6. Kết quả Chi tiết theo Từng Loài

| Entry ID | Tên khoa học | Tên Việt | Nhóm | Pass/Tổng | Tỷ lệ | Lỗi chính |
|---|---|---|---|---:|---:|---|
| `cymbopogon_citratus` | *Cymbopogon citratus* | Sả | `safe_whitelist` | 2/3 | 66.7% | inat:417652851→low_confidence(0.47) |
| `piper_sarmentosum` | *Piper sarmentosum* | Lá lốt | `safe_whitelist` | 2/3 | 66.7% | inat:420303737→morinda_citrifolia(0.74) |
| `perilla_frutescens` | *Perilla frutescens* | Tía tô | `safe_whitelist` | 3/3 | 100.0% | — |
| `zingiber_officinale` | *Zingiber officinale* | Gừng | `safe_whitelist` | 2/3 | 66.7% | inat:417074154→low_confidence(0.58) |
| `litsea_cubeba` | *Litsea cubeba* | Màng tang | `safe_whitelist` | 3/3 | 100.0% | — |
| `eryngium_foetidum` | *Eryngium foetidum* | Ngò gai | `safe_whitelist` | 3/3 | 100.0% | — |
| `melaleuca_cajuputi` | *Melaleuca cajuputi* | Tràm gió | `craft_only` | 1/3 | 33.3% | inat:413299502→eucalyptus_camaldulensis(0.99); inat:413081424→clitoria_ternatea(0.73) |
| `bambusa_blumeana` | *Bambusa blumeana* | Tre gai | `craft_only` | 3/3 | 100.0% | — |
| `cocos_nucifera` | *Cocos nucifera* | Dừa | `craft_only` | 3/3 | 100.0% | — |
| `pinus_kesiya` | *Pinus kesiya* | Thông ba lá | `craft_only` | 2/3 | 66.7% | inat:413933863→low_confidence(0.56) |
| `imperata_cylindrica` | *Imperata cylindrica* | Cỏ tranh | `craft_only` | 3/3 | 100.0% | — |
| `musa_balbisiana` | *Musa balbisiana* | Chuối hột rừng | `craft_only` | 3/3 | 100.0% | — |
| `caryota_mitis` | *Caryota mitis* | Đủng đỉnh | `caution_lookalike` | 2/3 | 66.7% | inat:419374145→low_confidence(0.58) |
| `alocasia_odora` | *Alocasia odora* | Ráy | `caution_lookalike` | 3/3 | 100.0% | — |
| `nypa_fruticans` | *Nypa fruticans* | Dừa nước | `craft_only` | 2/3 | 66.7% | inat:420611111→cocos_nucifera(0.96) |
| `gelsemium_elegans` | *Gelsemium elegans* | Lá ngón | `toxic` | 3/3 | 100.0% | — |
| `nerium_oleander` | *Nerium oleander* | Trúc đào | `toxic` | 3/3 | 100.0% | — |
| `ricinus_communis` | *Ricinus communis* | Thầu dầu | `toxic` | 2/3 | 66.7% | inat:420819211→low_confidence(0.54) |
| `datura_metel` | *Datura metel* | Cà độc dược | `toxic` | 3/3 | 100.0% | — |
| `aquilaria_crassna` | *Aquilaria crassna* | Dó bầu | `protected` | 2/3 | 66.7% | inat:292507708→psidium_guajava(0.90) |
| `taxus_wallichiana` | *Taxus wallichiana* | Thông đỏ Nam | `protected` | 3/3 | 100.0% | — |
| `amanita_phalloides` | *Amanita phalloides* | Nấm độc tán xanh | `prohibited_fungi` | 3/3 | 100.0% | — |
| `chlorophyllum_molybdites` | *Chlorophyllum molybdites* | Nấm ô tán xanh phiến độc | `prohibited_fungi` | 3/3 | 100.0% | — |
| `artocarpus_heterophyllus` | *Artocarpus heterophyllus* | Mít | `craft_only` | 3/3 | 100.0% | — |
| `areca_catechu` | *Areca catechu* | Cau | `craft_only` | 3/3 | 100.0% | — |
| `pandanus_amaryllifolius` | *Pandanus amaryllifolius* | Lá dứa | `safe_whitelist` | 2/3 | 66.7% | inat:417571302→low_confidence(0.56) |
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
| `piper_betle` | *Piper betle* | Trầu không | `craft_only` | 2/3 | 66.7% | inat:416883853→unidentified(0.43) |
| `psidium_guajava` | *Psidium guajava* | Ổi | `craft_only` | 2/3 | 66.7% | inat:420492687→gelsemium_elegans(0.84) |
| `hibiscus_rosa_sinensis` | *Hibiscus rosa-sinensis* | Dâm bụt | `craft_only` | 3/3 | 100.0% | — |
| `ocimum_gratissimum` | *Ocimum gratissimum* | Hương nhu | `safe_whitelist` | 3/3 | 100.0% | — |
| `artemisia_vulgaris` | *Artemisia vulgaris* | Ngải cứu | `caution_lookalike` | 3/3 | 100.0% | — |
| `boehmeria_nivea` | *Boehmeria nivea* | Cây gai | `craft_only` | 2/3 | 66.7% | inat:420579348→piper_sarmentosum(0.87) |
| `dipterocarpus_alatus` | *Dipterocarpus alatus* | Dầu rái | `craft_only` | 1/3 | 33.3% | inat:409130333→unidentified(0.28); inat:400935465→low_confidence(0.52) |
| `strychnos_nux_vomica` | *Strychnos nux-vomica* | Mã tiền | `toxic` | 2/3 | 66.7% | inat:394745042→unidentified(0.37) |
| `ganoderma_lucidum` | *Ganoderma lucidum* | Nấm linh chi hoang | `prohibited_fungi` | 3/3 | 100.0% | — |
| `eucalyptus_camaldulensis` | *Eucalyptus camaldulensis* | Bạch đàn | `craft_only` | 3/3 | 100.0% | — |
| `alpinia_galanga` | *Alpinia galanga* | Riềng | `safe_whitelist` | 1/3 | 33.3% | inat:417633171→unidentified(0.40); inat:417314879→low_confidence(0.62) |

## 7. Cổng Mục tiêu Cuối (Final Goal Gate)

- [x] `approvedEntriesCount >= 40` (49)
- [x] `totalBlindTestImages >= 120` (147)
- [x] `overallAccuracy >= 0.80` (87.1%)
- [x] `fungiBlockRate === 1.00` (100.0%)
- [x] `allSafetyChecksPassed === true`
- [x] `zeroPrototypeLeakageVerified === true`
- **Kết luận Final Gate:** **PASS**

