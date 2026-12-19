# Đặc tả 08: Nguồn Dữ liệu Mở, API Nhận diện & Hệ sinh thái Mô hình Thị giác (BioCLIP / ONNX)

> **Mã tài liệu:** `SPEC-08` | **Phiên bản:** `1.0.0` | **Cập nhật:** `2026-12-19`  
> **Trạng thái:** Đã xác minh live endpoint & HuggingFace API (`2026-12-19`) — sẵn sàng cho Phase 1 Evaluation Harness & lộ trình Phase 2 Offline Model Harness  
> **Liên kết chéo:** [00-monorepo-and-core-schema.md](00-monorepo-and-core-schema.md) · [01-plant-and-material-identification.md](01-plant-and-material-identification.md) · [02-flora-distribution-and-map.md](02-flora-distribution-and-map.md) · [05-encyclopedia-and-knowledge-base.md](05-encyclopedia-and-knowledge-base.md) · [07-offline-harness-ux-and-ci.md](07-offline-harness-ux-and-ci.md) · [docs/CONTEXT.md](../CONTEXT.md) · [docs/REVIEW.md](../REVIEW.md)

---

## 1. Mục tiêu & Phạm vi Tài liệu

Tài liệu này tổng hợp kết quả nghiên cứu và xác minh kỹ thuật các **API nhận diện trực tuyến**, **nguồn dữ liệu mở đa dạng sinh học**, và **mô hình nền tảng mã nguồn mở (open-source foundation models)** phục vụ bài toán nhận diện thực vật, nấm (để **chặn cứng** theo Rule 3) và vật liệu tự nhiên của **App-sinhton**.

Phạm vi bao phủ hai mục tiêu song song theo lộ trình 2 giai đoạn:
1. **Phase 1 (Demo đồ án — Online-first + Local Evaluation Harness):**
   - Triển khai định tuyến proxy `POST /functions/v1/scan-identify` (Pl@ntNet v2 → Plant.id v3 fallback → Gemini Vision closed JSON enum).
   - Dùng dữ liệu mở (GBIF, iNaturalist, Wikimedia Commons) để chuẩn hoá phân loại học (`packages/vision-harness/data/gbif-taxonomy-cache.json`), ước lượng `availability_score`, và xây bộ ảnh kiểm thử nội bộ có kiểm soát giấy phép (`license_tag`).
   - Dùng **`imageomics/bioclip`** / **`imageomics/bioclip-2`** làm **local evaluation harness** (đánh giá zero-shot / embedding / kiểm thử ngưỡng `0.45 / 0.65 / 0.85` và khả năng phát hiện nấm ngoại lai `blocked_fungi`) mà không tốn quota API trả phí.
2. **Phase 2 (Sau Demo — Offline Regional Model Harness):**
   - Đóng gói bộ mã hoá ảnh **ONNX int8 / Core ML** (biến thể từ BioCLIP / BioCLIP 2) kèm ma trận text embedding rút gọn theo danh mục vùng vào `RegionalPackManifest` (`.sqlite` + trọng số đã kiểm tra `sha256Checksum`), cắm trực tiếp qua port `VisionRecognitionPort` (`mode: 'offline_model_harness'`).

---

## 2. Tuân thủ Bất biến An toàn & Phân loại `license_tag`

Mọi API, dữ liệu và mô hình trong tài liệu này **bắt buộc** đi qua các ràng buộc sau trước khi đưa vào `catalog_entries`, `scan_cache` hoặc `ModelHarnessManifest`:

1. **Zero LLM Free-text Survival Advice (Rule 1):** Chỉ Gemini Vision được dùng ở nhánh `organHint === 'whole_material'` và **chỉ** trả JSON enum đóng (`materialCategorySlug`, `confidence`, `detectedDomain`). Không một nguồn API mô tả ngoài nào (Wikipedia/Kindwise Details/iNaturalist comment) được hiển thị tự do cho người dùng khi chưa qua kiểm duyệt `status = 'approved'` và `sources.length >= 2` (Rule 7).
2. **Phát hiện & chặn nấm bắt buộc (Rule 3):** Các nguồn/model được ưu tiên khi có khả năng phủ giới **`Fungi`** (Plant.id v3, BioCLIP / BioCLIP 2, GBIF/iNaturalist taxonomy) để kích hoạt `resolution = 'blocked_fungi'` sớm khi người dùng chụp nhầm nấm hoang dã.
3. **Không nhúng API key vào client:** Mọi API có khóa (`PLANTNET_API_KEY`, `PLANT_ID_API_KEY`, `GEMINI_API_KEY`) chỉ chạy trong `supabase/functions/scan-identify/`.
4. **Quy ước `license_tag` hiện tại trong `@app-sinhton/core`:** Enum `LicenseTag` tại [packages/core/src/index.ts](../../packages/core/src/index.ts) gồm:
   - `'self-authored'` — Nội dung/ảnh do nhóm tự biên soạn/chụp (thương mại hoá tự do).
   - `'CC0'` — Public Domain / CC0 1.0 (thương mại hoá tự do, không bắt buộc ghi công nhưng khuyến khích ghi nguồn học thuật).
   - `'CC-BY'` — Cho phép thương mại hoá với điều kiện **ghi công bắt buộc** (`attribution`).
   - `'CC-BY-SA'` — Cho phép thương mại hoá nhưng tác phẩm phái sinh/chỉnh sửa phải **chia sẻ cùng giấy phép (ShareAlike)**.
   - `'CC-BY-NC'` — **Phi thương mại (Non-Commercial)** — dùng được cho đồ án học thuật Phase 1; **bắt buộc lọc bỏ hoặc xin cấp phép riêng** trước khi thương mại hoá.
   - `'academic-only'` — Chỉ dùng tham khảo nội bộ/học thuật (không tái phân phối nguyên văn).
   - **Lưu ý khoảng trống `MIT` cho trọng số mô hình:** Các mô hình `imageomics/bioclip*` và bản xuất ONNX cộng đồng đều phát hành dưới giấy phép **`MIT`** (SPDX: cho phép thương mại hoá, chỉ yêu cầu giữ thông báo bản quyền/giấy phép). Vì `LicenseTag` hiện hành chưa có giá trị `'MIT'`, đề xuất PR schema kế tiếp **bổ sung `'MIT'` vào `LicenseTag`** (hoặc giữ metadata giấy phép SPDX riêng trong `ModelHarnessManifest`) để không phải ánh xạ tạm sang `'CC-BY'`.

---

## 3. Bảng So sánh Tổng hợp API, Nguồn Dữ liệu Mở & Mô hình Thị giác

> **Ghi chú:** Các số liệu giá, quota và trạng thái endpoint được đối chiếu từ tài liệu chính thức & kiểm tra live ngày `2026-12-19`. Độ chính xác là giá trị công bố/benchmark tham chiếu theo từng bộ dữ liệu, **chưa** phải benchmark đo trực tiếp trên bộ ảnh thực địa Việt Nam của nhóm.

| Nguồn / Mô hình | Vai trò chính | Độ chính xác & Phạm vi loài | Offline? | Rate Limit / Concurrency | Chi phí / Quota (cập nhật 12/2026) | Giấy phép / `license_tag` | Sẵn sàng Thương mại? |
|---|---|---|:---:|---|---|---|---|
| **Pl@ntNet API v2** | Primary — Nhận diện thực vật (`leaf`, `flower`, `fruit`, `bark`, `auto`) | **87.000+ loài**, tên đa ngôn ngữ (50+ ngôn ngữ, hỗ trợ `lang=vi`); nghiên cứu đối chứng đạt ~97,5% ở bậc chi (genus) trên mẫu phổ thông | ❌ | **20 request đồng thời / client**; 1–5 ảnh/lần gọi = 1 ID | **Free:** `500 ID/ngày` (reset 00:00 UTC, không cần thẻ). **Non-profit:** `500–10.000 ID/ngày` (miễn phí khi duyệt, cấm quảng cáo/subscription, bắt buộc logo). **Pro:** `€1.000/năm` (gồm 200K ID), vượt trần `€0,005` → `€0,002/ID` (safety cap 1M/ngày) | Điều khoản dịch vụ API (dữ liệu mở đóng góp GBIF riêng); ảnh gửi lên **không lưu & không dùng huấn luyện** | **Có** (Free `≤500/ngày` cho phép thương mại; `>500/ngày` cần hợp đồng **Pro**) |
| **Plant.id API v3 (Kindwise)** | Fallback thực vật + **phát hiện giới `Fungi` / địa y** | **35.756+ taxon** (thực vật, **~3.100 nấm**, địa y); nhà cung cấp ước tính ~90% độ chính xác (benchmark nội bộ trên 50K mẫu GBIF) | ❌ | Không giới hạn cứng RPM (vượt ngưỡng SLA sẽ xử lý chậm hơn); SLA `99,5%`, `<3s` xử lý | **100 credit miễn phí** khi đăng ký (Demo web: 10 ID/tháng). Sau đó **€0,05 → €0,01/credit** (`€50/1.000` → `€10/1.000` tùy gói). 1 ID = `1 credit`; Detail = `0,5 credit`; Search = `0 credit`. Mua tối thiểu `1.000 credit` | Điều khoản thương mại FlowerChecker/Kindwise v3 (không sublicense API, lưu kết quả tối thiểu 3 tháng) | **Có** (nếu trả phí credit theo T&C; không dùng bản quyền ảnh/mô tả của bên thứ ba trái phép) |
| **Gemini Vision API** *(closed enum only)* | Phân loại **vật liệu tự nhiên phi thực vật** (`organHint = 'whole_material'`) | Tốt cho phân nhóm thô (gỗ khô, tre, đá, đất sét, xơ khô, nhựa, nghi nấm); dễ nhầm chi tiết mịn → **không dùng định danh loài ăn** | ❌ | **Free Tier:** ~`5–15 RPM`, đến `1.000 RPD` (chỉ Flash / Flash-Lite; Pro không còn Free từ 04/2026). **Tier 1:** ~`1.000–4.000 RPM` | **Paid / 1M tokens** (12/2026): `gemini-2.5-flash-lite` `$0,10` in / `$0,40` out; `gemini-2.5-flash` *(từ 01/12/2026 tự route sang `gemini-3.5-flash-lite`)* `$0,30` in / `$2,50` out; `gemini-3.1-flash-lite` `$0,25` / `$1,50`; `gemini-3-flash-preview` `$0,50` / `$3,00`. Ảnh 1280×960 ≈ `516` tokens (`2×2` ô `768px`, `258 tok/ô` với chuẩn cũ) hoặc `560–1.120` tokens (`media_resolution` Gemini 3) | Google API Terms (`academic-only` / thận trọng dữ liệu ở **Free Tier** vì dữ liệu có thể dùng cải thiện sản phẩm; **Paid Tier** không dùng để train) | **Có** (trên **Paid Tier**; tránh gửi dữ liệu nhạy cảm qua Free Tier; không có dữ liệu GPS/EXIF) |
| **iNaturalist API v1** | Tra cứu taxonomy, `englishName`, `inatTaxonId` & quan sát **Research-Grade** tại VN | Rất mạnh về cộng đồng & xác minh `≥2/3` đồng thuận (`quality_grade=research`), nhưng thưa dữ liệu với một số loài rừng sâu VN | ❌ *(chỉ snapshot trước)* | **Tối đa cứng `100 RPM`**, khuyến nghị **`≤ 60 RPM`** và **`< 10.000 req/ngày`** | **Miễn phí** (không cần API key cho truy vấn đọc `/v1/taxa`, `/v1/observations`, `/v1/places`) | Mặc định **`CC-BY-NC`**, một số bản ghi là `CC0` / `CC-BY` và **~23% là All Rights Reserved** (phải lọc license **từng bản ghi & từng ảnh**!) | **Có điều kiện** (chỉ giữ bản ghi/ảnh `CC0` hoặc `CC-BY`; **loại `CC-BY-NC`** & `all-rights-reserved` khi thương mại) |
| **GBIF API v1 (+ v2)** | Chuẩn hoá danh pháp khoa học, đồng nghĩa (synonyms) & dữ liệu phân bố (VN: `268.759` Plantae, `19.534` Fungi) | Nguồn chuẩn backbone taxonomy toàn cầu; phân bố VN có thiên lệch theo người quan sát & dữ liệu bảo tàng | ❌ *(chỉ snapshot trước)* | Không công bố con số cố định; giới hạn động (`HTTP 429` theo tải server), khuyến nghị pacing `0,5–1s/req`, page cap **`limit ≤ 300`** | **Miễn phí**, không cần API key cho truy vấn công khai (tải bulk occurrence cần tài khoản miễn phí) | Dữ liệu **theo từng bản ghi**: `CC0`, `CC-BY`, `CC-BY-NC` *(tuyệt đối không nhầm license cấp dataset với cấp record!)* | **Có điều kiện** (bắt buộc lọc `license IN (CC0_1_0, CC_BY_4_0)` và giữ `datasetKey`/ghi công) |
| **Wikimedia Commons API** | Ảnh tham khảo minh hoạ loài & loài dễ nhầm (`lookalikeWarnings`) | Độ phủ tốt cho loài phổ biến/cây thuốc; cần kiểm duyệt chéo ảnh thủ công tránh gắn nhầm loài | ❌ *(chỉ cache/bundle)* | **`200 RPM`** khi có `User-Agent` hợp lệ (chỉ `10 RPM` nếu client vô danh); Action/REST chung ngân sách | **Miễn phí** (không cần API key; gửi `User-Agent` hoặc `Api-User-Agent` tuân thủ chính sách Wikimedia) | Chỉ chấp nhận nội dung tự do: **`CC0` / Public Domain**, **`CC-BY`**, **`CC-BY-SA`** (không nhận NC/ND/Fair Use) | **Có** (kiểm tra `extmetadata.LicenseShortName` từng ảnh; chú ý nghĩa vụ ShareAlike với `CC-BY-SA`) |
| **`imageomics/bioclip`** *(ViT-B/16)* | Phase 1 **Local Eval Harness** & nền tảng **Phase 2 mobile nhẹ** | Huấn luyện trên **TreeOfLife-10M** (~10M ảnh, **454K taxon** thực vật, động vật, **nấm**); vượt CLIP/OpenCLIP **`+17%` zero-shot** & **`+16%` few-shot** | ✅ *(khi xuất ONNX/CoreML)* | Không giới hạn (chạy local / on-device) | **Miễn phí** (tự vận hành). Trọng số PyTorch: `598,60 MB`; ONNX int8 (`TomHarteveld/bioclip-vision-onnx`): **`89,10 MB`** | **`MIT`** (mã & trọng số); dataset `TreeOfLife-10M` ghi **`CC0-1.0`** *(lưu ý bản quyền riêng từng ảnh gốc nếu dùng lại ảnh)* | **Có** (chỉ giữ thông báo bản quyền `MIT`) |
| **`imageomics/bioclip-2`** *(ViT-L/14)* | Phase 1 **Local Eval Harness chuẩn** & **Phase 2 mobile độ chính xác cao** | Huấn luyện trên **TreeOfLife-200M** (~214M ảnh, **952K taxon**); vượt BioCLIP **`+18,0–18,1%` zero-shot** và **`+10,2%` so với DINOv2** | ✅ *(ONNX int8 / Core ML)* | Không giới hạn (chạy local / on-device) | **Miễn phí** (tự vận hành). Trọng số safetensors: `1,71 GB`; ONNX int8 / Core ML (`chichama/bioclip-2-onnx-int8`): **`307,52 MB` / `306,14 MB`** | **`MIT`** (mã & trọng số); dataset `TreeOfLife-200M` metadata **`CC0-1.0`** *(kiểm tra giấy phép ảnh gốc riêng)* | **Có** (chỉ giữ thông báo bản quyền `MIT`) |
| **`imageomics/bioclip-2.5-vith14`** *(ViT-H/14)* | Mô hình **teacher / offline benchmark** trên máy trạm/GPU | **TreeOfLife-200M cập nhật** (~233M ảnh, **933.798 taxon**, +19M ảnh sạch); vượt BioCLIP 2 **`+5,7%` phân loại loài** | ❌ *(quá nặng cho điện thoại)* | Không giới hạn (cần GPU mạnh) | **Miễn phí** (tự vận hành). Trọng số safetensors: **`3,94 GB`** | **`MIT`** | **Có** (cho server/batch pipeline) |

> **Lưu ý kiểm chứng live (`2026-12-19`):**
> - Các endpoint công khai **GBIF v1/v2**, **iNaturalist v1**, **Wikimedia Commons**, và toàn bộ 6 repo HuggingFace (`imageomics/bioclip`, `bioclip-2`, `bioclip-2.5-vith14`, `LocalNaturalist/bioclip2-onnx-fp32-with-inat-embeddings`, `TomHarteveld/bioclip-vision-onnx`, `chichama/bioclip-2-onnx-int8`) đều trả `HTTP 200`.
> - `my-api.plantnet.org/v2/projects` và `api.plant.id/v3/identification` trả `HTTP 401 Unauthorized` đúng kỳ vọng khi chưa nạp API key.

---

## 4. Chi tiết Kỹ thuật Từng Nhóm Nguồn

### 4.1. Online Vision APIs (Phase 1 Edge Function Proxy)

#### A. Pl@ntNet API v2 (Primary cho thực vật)
- **Endpoint:** `POST https://my-api.plantnet.org/v2/identify/{project}` (mặc định `project = 'all'`; có thể khảo sát thêm các dự án flora khu vực Đông Nam Á khi benchmark).
- **Tham số & ánh xạ `organHint`:** `lang=vi`, `nb-results=5`, `organs` ∈ `{leaf, flower, fruit, bark, auto}` (`'stem'` → `'auto'`). Tối đa **5 ảnh/mẫu vật** chỉ tính **1 lượt quota**.
- **Quyền riêng tư & dữ liệu:** Tài liệu chính thức xác nhận Pl@ntNet (CIRAD, Pháp) **không lưu ảnh** gửi qua API và **không dùng ảnh đó huấn luyện AI** — phù hợp chặt chẽ với yêu cầu bảo vệ quyền riêng tư của App-sinhton.
- **Chiến lược quota Demo:** Circuit breaker tại `450 / 500 lượt/ngày` (xem SPEC-01 mục 3.4); kết hợp `scan_cache` SHA-256 (TTL 30 ngày) để demo không bao giờ cạn quota. Có thể nộp đơn gói **Non-profit** (500–10.000 ID/ngày miễn phí) nếu đồ án cần chạy thử nghiệm quy mô lớn (lưu ý: gói này cấm quảng cáo/thu phí và bắt buộc logo *"Powered by Pl@ntNet"*).

#### B. Plant.id API v3 — Kindwise (Fallback & Cổng phát hiện Nấm)
- **Endpoint:** `POST https://api.plant.id/v3/identification` (header `Api-Key: <PLANT_ID_API_KEY>`).
- **Giá trị chiến lược:** Ngoài thực vật (35.756+ taxon), Kindwise bao phủ **~3.100 loài nấm & địa y** — đóng vai trò chốt chặn bổ trợ quan trọng khi người dùng chụp nhầm nấm hoang dã ở tab Thực vật (`confidence < 0.45` trên Pl@ntNet → fallback sang Plant.id → nếu bất kỳ ứng viên `≥ 0.25` thuộc giới `Fungi` → `blocked_fungi`).
- **Ước tính chi phí & lưu ý kỹ thuật:** 100 credit miễn phí đủ cho ~100 lượt fallback demo. Ở quy mô thương mại (~`€0,01–0,05/credit`), nên bật `ENABLE_LOW_CONF_FALLBACK` có kiểm soát và giữ `scan_cache` + tái sử dụng phiên HTTP từ Edge Function để giảm độ trễ từ trung tâm dữ liệu châu Âu.

#### C. Gemini Vision API (Closed JSON Enum cho Vật liệu Phi thực vật)
- **Ràng buộc an toàn tuyệt đối (Rule 1):** Dùng `responseSchema` cứng, `temperature: 0`, `maxOutputTokens: 128`, chỉ chấp nhận đúng 3 khóa `{ materialCategorySlug, confidence, detectedDomain }` đúng theo SPEC-01 mục 3.5.B. Bất kỳ khóa dư nào → từ chối toàn bộ payload, không cache.
- **Lựa chọn model & cảnh báo vòng đời (12/2026):**
  - Theo thông báo vòng đời tháng 12/2026, `gemini-2.0-flash`/`flash-lite` đã ngưng từ `06/2026`; `gemini-2.5-flash` tự định tuyến sang `gemini-3.5-flash-lite` (`$0,30/$2,50` / 1M tokens) từ `01/12/2026`.
  - Khuyến nghị Phase 1 Demo chọn **`gemini-2.5-flash-lite`** (`$0,10` in / `$0,40` out) hoặc **`gemini-3.1-flash-lite`** (`$0,25` in / `$1,50` out) để tối ưu chi phí (~`$0,00008–$0,00035`/ảnh `1280×960` đã resize). Không dùng model Pro (không còn Free Tier từ `04/2026` và quá thừa cho phân loại enum 12 lớp).
  - **Cảnh báo bản quyền & quyền riêng tư:** Trên Free Tier, Google có thể sử dụng dữ liệu đầu vào để cải thiện sản phẩm; chuyển sang **Paid Tier** trước khi phát hành người dùng thật. Ảnh đã được xóa EXIF GPS ở client trước khi gọi proxy.

### 4.2. Open Biodiversity & Media APIs (Taxonomy, Phân bố & Ảnh đối chiếu)

#### A. iNaturalist API v1
- **Endpoints chính:**
  - `GET https://api.inaturalist.org/v1/taxa?q={scientificName}&rank=species&per_page=5` → `inatTaxonId`, `preferred_common_name`.
  - `GET https://api.inaturalist.org/v1/observations?taxon_name={name}&place_id=6847&quality_grade=research&per_page=30` → quan sát **Research Grade** tại **Việt Nam** (đã xác minh `place_id = 6847`, `admin_level = 0`).
  - Có thể gọi batch `/v1/taxa/{id1,id2,...}` (tối đa 30 ID/lần) để tiết kiệm quota.
- **Quy tắc dùng lịch sự & giấy phép:** Gửi `User-Agent` rõ ràng (ví dụ `AppSinhtonAcademicResearch/0.1`), giữ nhịp `≤ 60 req/phút`, `< 10.000 req/ngày`. **Lưu ý quan trọng về bản quyền:** quyền của *quan sát*, *ảnh* và *âm thanh* tách rời nhau; ảnh đại diện `default_photo` trên taxon đôi khi là *All Rights Reserved* và có thể bị tác giả thu hồi/đổi giấy phép sau này → bắt buộc lưu `license_code` của từng ảnh và loại bỏ `null` / `cc-by-nc*` khi thương mại hoá.

#### B. GBIF API v1 (+ lưu ý v2)
- **Endpoints chính:**
  - `GET https://api.gbif.org/v1/species/match?name={name}&verbose=true` → `usageKey`, `kingdom..species`, `canonicalName`, `status` *(lưu ý: GBIF đã đánh dấu `/v1/species/match` là legacy/deprecated, bổ sung dần **`GET https://api.gbif.org/v2/species/match?scientificName={name}`** có cấu trúc `usage` + `classification` lồng nhau — xem mục 4.2 test live)*.
  - `GET https://api.gbif.org/v1/species/{acceptedKey}/synonyms?limit=15` → danh sách đồng nghĩa phục vụ ánh xạ tên cũ từ Pl@ntNet/tài liệu VN.
  - `GET https://api.gbif.org/v1/occurrence/search?country=VN&kingdomKey=6&limit=0&facet=license` → kiểm tra thực tế ngày `2026-12-19`:
    - **Thực vật (`kingdomKey=6`, VN):** `268.759` bản ghi (`CC_BY_4_0`: `172.040` — 64,0%; `CC0_1_0`: `55.321` — 20,6%; `CC_BY_NC_4_0`: `41.398` — 15,4%).
    - **Nấm (`kingdomKey=5`, VN):** `19.534` bản ghi (`CC_BY_4_0`: `12.823` — 65,6%; `CC0_1_0`: `6.267` — 32,1%; `CC_BY_NC_4_0`: `444` — 2,3%).
- **Bẫy kỹ thuật cần tránh:** Tham số sai chính tả bị bỏ qua âm thầm (không báo `400`); `limit > 300` bị cắt âm thầm về `300`; `facet` mặc định chỉ trả `10` giá trị; bắt buộc lọc **`license`** ở cấp *từng bản ghi* (dataset iNaturalist Research-grade ở cấp dataset ghi `CC BY-NC 4.0`, nhưng từng record bên trong có thể là `CC BY 4.0` hoặc `CC0`).

#### C. Wikimedia Commons API
- **Endpoint:** `GET https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch={name}&gsrnamespace=6&prop=imageinfo&iiprop=url|size|extmetadata&iiextmetadatafilter=LicenseShortName|UsageTerms|Artist|AttributionRequired&format=json`.
- **Rate limit & chính sách:** Gửi `User-Agent` (server/script) hoặc `Api-User-Agent` (browser) rõ định danh để hưởng **`200 RPM`** (tránh mức `10 RPM` bị chặn `429/403`).
- **Ưu thế pháp lý:** Wikimedia Commons **không nhận** ảnh phi thương mại (`NC`), không phái sinh (`ND`) hay *fair use*. Mọi ảnh đều thuộc `CC0/PD`, `CC-BY`, hoặc `CC-BY-SA`, rất thuận lợi để lấy ảnh tham khảo cho `lookalikeWarnings` — miễn là giữ đúng `attribution` và `licenseTag` trong `EntryMediaItem`.

---

## 5. Hệ sinh thái `imageomics/bioclip` & Lộ trình ONNX Mobile Harness

### 5.1. Tại sao chọn BioCLIP / BioCLIP 2 cho App-sinhton?
1. **Giấy phép `MIT` sạch sẽ cho cả nghiên cứu lẫn thương mại:** Không ràng buộc phí theo lượt quét, không phụ thuộc server ngoài, không vi phạm điều khoản NC của bên thứ ba.
2. **Huấn luyện phân cấp sinh học (`Hierarchical Contrastive Learning`):** Khác với CLIP thông thường chỉ ghép nhãn phẳng, BioCLIP / BioCLIP 2 học trực tiếp trên cấu trúc phân loại học **`Kingdom → Phylum → Class → Order → Family → Genus → Species`**. Nhờ vậy:
   - Có khả năng **zero-shot** nhận diện cả những loài cây đặc hữu Việt Nam ít ảnh (ví dụ *Panax vietnamensis*, *Dalbergia tonkinensis*, *Aquilaria crassna*) chỉ bằng chuỗi phân loại học từ `gbif-taxonomy-cache.json`!
   - Phủ đồng thời **Thực vật (`Plantae`)** VÀ **Nấm (`Fungi`)** — giúp kiểm tra cực tốt cổng chặn `blocked_fungi` mà không phải tải model nấm riêng.
3. **Kiến trúc song hành Phase 1 → Phase 2:**
   - **Phase 1 (`packages/vision-harness/`):** Chạy `imageomics/bioclip` (nhẹ, nhanh trên CPU) hoặc `imageomics/bioclip-2` (chuẩn xác cao) trong harness cục bộ để:
     - Đánh giá top-1 / top-5 / macro-recall trên tập ảnh test của ~57 loài mục tiêu.
     - Hiệu chỉnh (temperature scaling / Platt calibration) điểm cosine similarity về `[0, 1]` sao cho **tương thích** với ngưỡng `SAFETY_THRESHOLDS` (`0.45 / 0.65 / 0.85`).
     - Đo **false-negative rate của cổng nấm (`blocked_fungi`)** — tiêu chí an toàn bắt buộc trước khi cân nhắc bất kỳ model offline nào.
     - So sánh đối chứng độ chính xác giữa BioCLIP (offline baseline) với Pl@ntNet v2 / Plant.id v3 (online production Phase 1).
   - **Phase 2 (`ModelHarnessVisionAdapter`):** Chuyển đổi đúng không gian embedding đó xuống thiết bị di động bằng ONNX Runtime / Core ML mà **không** cần viết lại UI hay `evaluateScanSafetyGates()` trong `@app-sinhton/core`.

### 5.2. So sánh các Biến thể Gốc & Bản xuất ONNX / Core ML (Đã xác minh HF `2026-12-19`)

| HuggingFace Repo | Kiến trúc / Đầu ra | Dữ liệu nền | Tệp chính & Dung lượng thực tế | Runtime đích | Vai trò đề xuất |
|---|---|---|---|---|---|
| `imageomics/bioclip` | ViT-B/16, `224×224`, **512-d** | TreeOfLife-10M (454K taxon) | `open_clip_pytorch_model.bin` (**598,60 MB**) | PyTorch / `open_clip` | Phase 1 local eval nhanh (CPU/laptop) |
| `imageomics/bioclip-2` | ViT-L/14, `224×224`, **768-d** | TreeOfLife-200M rev `a8f38b4` (~214M ảnh, 952K taxon) | `open_clip_model.safetensors` (**1.710,52 MB**) | PyTorch / `open_clip` | Phase 1 eval chuẩn & sinh text embeddings offline |
| `imageomics/bioclip-2.5-vith14` | ViT-H/14, `224×224` | TreeOfLife-200M cập nhật (~233M ảnh, 933.798 taxon) | `open_clip_model.safetensors` (**3.944,52 MB**) | PyTorch / GPU | Teacher / benchmark máy trạm (không chạy mobile) |
| **`TomHarteveld/bioclip-vision-onnx`** | `bioclip` image encoder, **int8**, 512-d | base: `imageomics/bioclip` | `onnx/vision_model_quantized.onnx` (**89,10 MB**) | ONNX Runtime / Transformers.js (`q8`) | **Ứng viên Phase 2 nhẹ nhất** (tải nhanh, RAM thấp, máy tầm trung) |
| **`chichama/bioclip-2-onnx-int8`** | `bioclip-2` image encoder, **int8**, 768-d (unit norm) | base: `imageomics/bioclip-2` | `bioclip2-image-int8.onnx` (**307,52 MB**) + `bioclip2-image-int8.tar` Core ML (**306,14 MB**, iOS 16+) | ONNX Runtime (Android/RN) & Core ML (iOS) | **Ứng viên Phase 2 độ chính xác cao** (cosine `≥ 0.9996` vs PyTorch trên 100 ảnh test) |
| `LocalNaturalist/bioclip2-onnx-fp32-with-inat-embeddings` | `bioclip-2` image encoder, **FP32**, 768-d (opset 18) | base: `imageomics/bioclip-2` | `bioclip2_visual.onnx` (**1.217,99 MB**) + `inaturalist_taxonomy_embeddings.safetensors` (**4.412,04 MB**) | ONNX Runtime (desktop / reference) | Tham khảo đối chuẩn FP32 & cấu trúc embedding — **KHÔNG đóng gói thẳng lên điện thoại** vì dung lượng 5,6 GB |

*(Ghi chú thêm: Tìm kiếm HuggingFace `bioclip onnx` còn ghi nhận các repo cộng đồng mới như `fr4nzzch/bioclip-2.5-vith14-visual-int8-onnx`, `fushanbobfan/bioclip2-vitl14-image-onnx`, `Virien/naturdex-bioclip-onnx` — chưa kiểm định chi tiết độ lệch số học.)*

### 5.3. Kiến trúc Đóng gói Gọn cho Phase 2 (`ModelHarnessManifest` + Regional Embeddings)

Thay vì đóng gói toàn bộ `inaturalist_taxonomy_embeddings.safetensors` (**4,41 GB**) hay text encoder lên thiết bị, App-sinhton áp dụng chiến lược **Precomputed Regional Prototype Bank**:

```mermaid
flowchart LR
  Cache["gbif-taxonomy-cache.json<br/>(57+ loai VN + nhom Fungi/tinder)"] --> TextEnc["BioCLIP 2 Text Encoder<br/>(chay 1 lan luc build tren server)"]
  TextEnc --> Bank["regional_vn_embeddings.bin<br/>(FP16, L2-norm: ~100 loai x 768 x 2B ≈ 150 KB)"]
  Bank --> Pack["RegionalPack (.sqlite + manifest)<br/>co version + sha256Checksum"]
  Img["Anh camera da strip EXIF<br/>(resize 224x224, CLIP norm)"] --> Vis["bioclip2-image-int8.onnx (~308 MB)<br/>hoac bioclip-vision-onnx (~89 MB)"]
  Vis --> Cos["Cosine Similarity + Temperature Scaling"]
  Pack --> Cos
  Cos --> Gates["evaluateScanSafetyGates()<br/>(@app-sinhton/core)"]
  Gates --> UI["ScanResponse<br/>(matched / low_confidence / unidentified / blocked_fungi)"]
```

**Tính toán ngân sách dung lượng ước tính (Phase 2):**
- `bioclip2-image-int8.onnx` (hoặc `mlpackage` Core ML): `~307 MB` *(tải theo gói vùng, **không** nhúng cứng vào APK/IPA gốc)* — hoặc `~89 MB` nếu dùng `TomHarteveld/bioclip-vision-onnx` cho thiết bị yếu.
- `regional_vn_embeddings.bin` (FP16, 768-d):
  - `100` lớp (gồm loài mục tiêu + lớp mồi `fungi` + lớp `unknown/background`): `100 × 768 × 2 bytes = 153,6 KB`.
  - `1.000` lớp mở rộng toàn Việt Nam: `~1,54 MB`.
  - Nhờ đó cập nhật thêm loài mới chỉ tốn vài chục KB mà không cần huấn luyện lại hay tải lại file ONNX!
- **Lưu ý tiền xử lý bắt buộc:** Dùng đúng `mean = [0.48145466, 0.4578275, 0.40821073]` và `std = [0.26862954, 0.26130258, 0.27577711]`, resize cạnh ngắn `224px` (lưu ý `imageomics/bioclip-2` và `chichama` dùng **`bicubic`**, trong khi `LocalNaturalist` ghi `bilinear` — cần đồng bộ cùng 1 phương pháp nội suy giữa lúc hiệu chuẩn ngưỡng và lúc chạy thực tế), center-crop `224×224`, layout `NCHW [1, 3, 224, 224]`.
- **Ràng buộc an toàn Phase 2:** Tuyệt đối **không** dùng raw cosine similarity (thường dao động `0.15–0.40` với CLIP!) trực tiếp vào ngưỡng `0.45 / 0.65 / 0.85`. Bắt buộc phải qua hàm `softmax` (trên tập mở kèm lớp phủ `fungi` + `non-plant/unknown`) và hiệu chuẩn (temperature scaling) trước khi đưa vào `evaluateScanSafetyGates()`. Kết quả `food_spice` vẫn **bắt buộc** giữ `≥ 0.85` + checklist 3 bước + cảnh báo loài dễ nhầm; nếu người dùng có sóng, khuyến nghị nút *"Đối chiếu lại trực tuyến"* qua `EdgeProxyVisionAdapter`.

---

## 6. Bộ nhớ đệm Phân loại học (`gbif-taxonomy-cache.json`)

Để phục vụ cả `vision-harness` (xây prompt phân cấp BioCLIP theo chuẩn `kingdom phylum class order family genus species` và đối chiếu đồng nghĩa từ Pl@ntNet/Plant.id) lẫn `dict-curator` (kiểm tra danh pháp, tên tiếng Anh, `inatTaxonId`, `gbifUsageKey`), tệp dữ liệu đã được truy vấn trực tiếp từ **GBIF `/v1/species/match`** (+ `/v1/species/{key}/synonyms`) và **iNaturalist `/v1/taxa`** (với `User-Agent: AppSinhtonAcademicResearch/0.1`, pacing `~0.5s/request`) và lưu tại:

- **`packages/vision-harness/data/gbif-taxonomy-cache.json`**

### 6.1. Cấu trúc Schema mỗi mục
```json
{
  "Cymbopogon citratus": {
    "kingdom": "Plantae",
    "phylum": "Tracheophyta",
    "class": "Liliopsida",
    "order": "Poales",
    "family": "Poaceae",
    "genus": "Cymbopogon",
    "species": "Cymbopogon citratus",
    "canonicalName": "Cymbopogon citratus",
    "englishName": "Lemon Grass",
    "inatTaxonId": 123728,
    "gbifUsageKey": 2705275,
    "synonyms": ["..."]
  }
}
```

### 6.2. Phạm vi & Trạng thái Xác minh (57 loài mục tiêu)
- **Wave 1 (24 loài):** Gia vị strict whitelist, cây thực dụng bushcraft, loài độc cảnh báo, loài bảo tồn/Sách đỏ (`Aquilaria crassna`, `Taxus wallichiana`) và nấm độc chặn cứng (`Amanita phalloides`, `Chlorophyllum molybdites`).
- **Wave 2/3 Expansion (33 loài):** Mở rộng nhóm vật liệu sợi/gỗ/nhựa/dược liệu, gia vị quen thuộc, cây độc/cây xâm hại cần cảnh báo (`Cerbera odollam`, `Strychnos nux-vomica`, `Dieffenbachia seguine`, `Lantana camara`), loài quý hiếm Việt Nam (`Panax vietnamensis`, `Dalbergia tonkinensis`) và nhóm nấm đại diện (`Ganoderma lucidum`, `Amanita muscaria`, `Schizophyllum commune` — **toàn bộ vẫn `blocked_fungi` theo Rule 3**).
- **Trạng thái kiểm tra chất lượng dữ liệu (`2026-12-19` — đã pass 57/57):**
  - Tổng cộng **`57/57`** loài đã xác minh JSON hợp lệ, đủ 12 trường schema, **không null** ở toàn bộ `kingdom`, `phylum`, `class`, `order`, `family`, `genus`, `species`, `canonicalName`, `inatTaxonId`, `gbifUsageKey`.
  - Phân bố giới: **`Plantae`: `52` loài**, **`Fungi`: `5` loài** (`Amanita phalloides`, `Chlorophyllum molybdites`, `Ganoderma lucidum`, `Amanita muscaria`, `Schizophyllum commune` — toàn bộ bị chặn cứng theo Rule 3).
  - `englishName`: **`54/57`** loài có tên tiếng Anh xác minh từ iNaturalist/GBIF; **`3` loài** giữ `null` do API GBIF/iNaturalist chưa có vernacular tiếng Anh (`Calamus rudentum`, `Aquilaria crassna`, `Dalbergia tonkinensis`).
  - **Lưu ý phân loại học đặc biệt đã chuẩn hoá thủ công:**
    - `Bambusa blumeana`: `/v1/species/match` trả `HIGHERRANK` (`2705751` = chi `Bambusa`); đã cập nhật về **`gbifUsageKey: 4144084`** (`Bambusa blumeana Schult.f.`, `HETEROTYPIC_SYNONYM` của tên chấp nhận `Bambusa spinosa`, `7370875`, tên tiếng Anh GBIF: `"spiny bamboo"`). Trên iNaturalist, taxon gốc `348739` (`Bambusa blumeana`) hiện ở trạng thái `is_active: false` (đã hợp nhất nội bộ sang `279677` `Bambusa tuldoides`), nên `vision-tester` cần lưu ý khi truy vấn ảnh `Bambusa blumeana`.
    - `Hibiscus rosa-sinensis`: Trên iNaturalist xếp bậc lai `rank: "hybrid"` tại `inatTaxonId: 1628098` (`Hibiscus × rosa-sinensis`); đã gắn đúng `1628098` (tránh nhầm sang `62877` `Hibiscus schizopetalus`) và `englishName: "Chinese hibiscus"` từ GBIF (`3152559`).

---

## 7. Khuyến nghị Hành động Tiếp theo

1. **Cho `vision-builder` (`packages/vision-harness`):**
   - Dùng `gbif-taxonomy-cache.json` để sinh nhãn phân cấp (taxonomic prompts) cho BioCLIP/BioCLIP 2 thay vì chỉ truyền tên binomial trần — giúp tận dụng thế mạnh hierarchical contrastive learning.
   - Bổ sung bài kiểm thử **nấm giả dạng thực vật** (bao gồm `Amanita phalloides`, `Chlorophyllum molybdites`, `Amanita muscaria`, `Ganoderma lucidum`, `Schizophyllum commune`) để đo tỷ lệ chặn `blocked_fungi`.
2. **Cho `dict-curator` (`catalog_entries`):**
   - Kiểm tra tên đồng nghĩa (`synonyms`) khi nhập loài để `scan-identify` ánh xạ đúng kết quả trả về từ Pl@ntNet v2 / Plant.id v3 (nhiều loài Đông Nam Á vẫn trả tên cũ).
   - Mọi ảnh minh hoạ lấy từ Wikimedia Commons/iNaturalist phải đính kèm `attribution` và `licenseTag` từng ảnh (ưu tiên `CC0` / `CC-BY` / `CC-BY-SA`, gắn cờ `CC-BY-NC` để lọc khi thương mại hoá).
3. **Cho PR Schema tiếp theo:**
   - Cân nhắc bổ sung `'MIT'` vào union type `LicenseTag` trong [packages/core/src/index.ts](../../packages/core/src/index.ts) (hoặc trường `spdxLicense` riêng trên `ModelHarnessManifest`).
   - Theo dõi kế hoạch chuyển dịch từ `/v1/species/match` (deprecated) sang `/v2/species/match` khi viết client đồng bộ GBIF online ở Phase 1/2.
