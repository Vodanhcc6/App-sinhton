# Đặc tả 09: Kiến trúc Nhận diện Đa Miền (Thực vật, Nấm, Nguyên liệu Tự nhiên & Đồ dùng Trại)

> **Mã tài liệu:** `SPEC-09` | **Phiên bản:** `1.0.0` | **Cập nhật:** `2026-12-19`  
> **Trạng thái:** Đã xác minh live endpoint, HuggingFace model cards & taxonomy API (`2026-12-19`)  
> **Liên kết chéo:** [00-monorepo-and-core-schema.md](00-monorepo-and-core-schema.md) · [01-plant-and-material-identification.md](01-plant-and-material-identification.md) · [08-vision-sources-and-models.md](08-vision-sources-and-models.md) · [docs/CONTEXT.md](../CONTEXT.md) · [docs/REVIEW.md](../REVIEW.md)

---

## 1. Mục tiêu & Mở rộng Hợp đồng Miền (`@app-sinhton/core`)

[SPEC-08](08-vision-sources-and-models.md) tập trung vào nhận diện **thực vật** và **nấm (để chặn cứng)** qua hệ sinh thái Pl@ntNet / Plant.id / BioCLIP. Tuy nhiên, trong thực tế dã ngoại (bushcraft), người dùng quét camera cho **ba miền hoàn toàn khác nhau**:
1. **Sinh học (`plant` / `fungi`):** Cây gia vị strict whitelist, cây thuốc/vật liệu thực dụng, loài độc dễ nhầm, loài bảo tồn và nấm hoang dã.
2. **Nguyên liệu tự nhiên phi sinh học / đã sơ chế (`whole_material` → `natural_material`):** Đá lửa thạch anh, than củi rừng, cát sỏi suối, đất sét tự nhiên, nhựa thông khô, bùi nhùi xơ, củi khô nhỏ, ống tre chặt sẵn.
3. **Đồ dùng & dụng cụ cắm trại (`gear_tool` → `CANONICAL_GEAR_IDS`):** 10 món chuẩn (`dao_gam`, `bat_lua`, `da_lua`, `ca_inox`, `day_du`, `binh_nuoc`, `vai_loc_tho`, `tam_bat_nho`, `cua_gap`, `den_pin`).

Để hỗ trợ nhận diện đa miền **không vi phạm 7 quy tắc an toàn bất biến**, PR schema đồng bộ (`@engine-builder`) mở rộng các kiểu trong [packages/core/src/index.ts](../../packages/core/src/index.ts):
- `LicenseTag`: bổ sung `'MIT' | 'Apache-2.0'` (cho trọng số OpenCLIP, BioCLIP, SigLIP, SigLIP 2).
- `ScanOrganHint`: bổ sung `'gear_tool'` bên cạnh `'leaf' | 'flower' | 'fruit' | 'bark' | 'stem' | 'whole_material'`.
- `ScanProvider`: bổ sung `'openclip_vision' | 'huggingface_router' | 'mushroom_id'`.
- `IdentificationTraits`: bổ sung trường tuỳ chọn `tasteAndAromaVi?: string` và `culinaryPrepNoteVi?: string` (dữ liệu đã kiểm duyệt từ DB, không do LLM sinh runtime).
- `ScanCandidate` & `ScanResponse`: bổ sung trường tuỳ chọn `matchedGearId?: CanonicalGearId`.

---

## 2. Kiến trúc Dual-Backbone Router Đa Miền

BioCLIP / BioCLIP 2 được huấn luyện trên `TreeOfLife` nên vượt trội ở bậc phân loại sinh học (`Plantae` / `Fungi`), nhưng **không** tối ưu cho vật thể nhân tạo (`gear_tool`) hoặc vật liệu vô sinh (`da_lua_thach_anh`, `cat_soi_suoi`). Ngược lại, **OpenCLIP (`ViT-B-32`)** và **SigLIP (`ViT-B-16`) / SigLIP 2** mạnh về vật thể tổng quát, vật liệu và công cụ ngoài trời.

Vì vậy, App-sinhton áp dụng kiến trúc **Dual-Backbone Router** (Phase 1 evaluation + online fallback proxy; Phase 2 on-device hybrid pack):

```mermaid
flowchart LR
  Cam["Anh camera da xoa EXIF GPS (resize <= 1280px)"] --> Hint{"organHint tu nguoi dung"}

  Hint -->|"leaf / flower / fruit / bark / stem"| BioLocal["Nhanh Sinh hoc Local: BioCLIP / BioCLIP 2 (MIT)"]
  Hint -->|"leaf / flower / fruit / bark / stem"| BioAPI["Nhanh Sinh hoc Online: Pl@ntNet v2 (all / useful / KT flora)"]

  BioAPI -->|"conf < 0.45 hoac nghi nam"| FungiGate["Fallback: Plant.id v3 + Mushroom.id v1 (Fungi Gate)"]
  BioLocal -->|"phat hien Fungi"| Block["resolution = 'blocked_fungi' (Rule 3)"]
  FungiGate -->|"is_mushroom / Fungi >= 0.25"| Block

  Hint -->|"whole_material"| GenLocal["Dual-Backbone Vat lieu: OpenCLIP ViT-B-32 (MIT) / SigLIP ViT-B-16 (Apache-2.0)"]
  Hint -->|"gear_tool"| GearLocal["Dual-Backbone Do dung: OpenCLIP ViT-B-32 (MIT) / SigLIP ViT-B-16 (Apache-2.0)"]

  GenLocal -->|"online fallback (JSON enum dong)"| VLMProxy["Edge Proxy: Gemini Vision / HF Inference Router"]
  GearLocal -->|"online fallback (JSON enum dong)"| VLMProxy

  BioLocal --> CoreGate["evaluateScanSafetyGates() (@app-sinhton/core)"]
  BioAPI --> CoreGate
  FungiGate --> CoreGate
  GenLocal --> CoreGate
  GearLocal --> CoreGate
  VLMProxy --> CoreGate

  CoreGate --> Out["ScanResponse (matched / low_confidence / unidentified / blocked_fungi)"]
```

---

## 3. Bảng Định tuyến Miền (`plant/fungi` vs `whole_material` vs `gear_tool`)

| Miền nhận diện | `organHint` | Primary (Phase 1 Online) | Local / Phase 2 On-device | Fallback / Chốt an toàn | Đầu ra được phép | Ngưỡng chấp nhận |
|---|---|---|---|---|---|---|
| **Thực vật (`plant`)** | `leaf`, `flower`, `fruit`, `bark`, `stem` | **Pl@ntNet v2** (`project = 'all'` hoặc `'useful'`, `type = 'kt'`, `lang = 'vi'`) | **`imageomics/bioclip`** (`89,1 MB` int8) hoặc **`bioclip-2`** (`307,5 MB` int8) | `conf < 0.45` → **Plant.id v3** (phát hiện cây hiếm & nấm lẫn) | `matchedEntryId` + `confidence` | Craft: `≥ 0.65`; `food_spice`: `≥ 0.85` + checklist 3 bước |
| **Nấm (`fungi`) — Chặn cứng** | Mọi `organHint` | **Mushroom.id v1** (`is_mushroom`) + **Plant.id v3** | **BioCLIP / BioCLIP 2** (nhãn phân cấp giới `Fungi`) | **Rule 3:** Mọi ứng viên giới `Fungi ≥ 0.25` hoặc `is_mushroom.probability ≥ 0.50` → chặn cứng | `resolution = 'blocked_fungi'`; **cấm** hiển thị nhãn `edibility` của API ngoài | Hard-block (ưu tiên recall `100%`) |
| **Nguyên liệu tự nhiên (`natural_material`)** | `whole_material` | **Gemini Vision** *(closed enum JSON)* hoặc **HF Inference Router** *(VLM closed enum)* | **OpenCLIP `ViT-B-32`** (`145,6 MB` int8) / **SigLIP `ViT-B-16`** (`201,2 MB` q8) | Nếu model phát hiện lá/cành/nấm sống trong ảnh vật liệu → định tuyến chéo qua **BioCLIP / Fungi Gate** trước khi trả kết quả | `materialCategorySlug` (`ASCII snake_case`) + `matchedEntryId` (nếu khớp 8 mục vật liệu chuẩn) + `confidence` | Craft: `≥ 0.65`; dưới `0.45` → `unidentified` |
| **Đồ dùng cắm trại (`gear_tool`)** | `gear_tool` | **Gemini Vision** / **HF Inference Router** *(enum `CanonicalGearId` + `unknown`)* | **OpenCLIP `ViT-B-32`** (`145,6 MB` int8) / **SigLIP `ViT-B-16`** (`201,2 MB` q8) | Chỉ trả 1 trong 10 ID chuẩn `CANONICAL_GEAR_IDS` hoặc `unidentified`; người dùng phải bấm xác nhận thủ công khi thêm vào loadout | `matchedGearId` + `confidence` | Gợi ý: `≥ 0.65`; `0.45–0.65` → `low_confidence` |

> **Ràng buộc an toàn cho `VLMProxy` (Rule 1 & Rule 2):** Dù gọi Gemini Vision hay HuggingFace Inference Router (`HF_API_TOKEN`), Edge Function bắt buộc ép `responseSchema` / JSON schema đóng chỉ chứa `{ materialCategorySlug | matchedGearId, confidence, detectedDomain }`, `temperature: 0`, `maxOutputTokens: 128`. Bất kỳ văn bản tự do, lời khuyên ăn uống, hướng dẫn sinh tồn hoặc khóa dư nào đều bị từ chối và **không** lưu vào `scan_cache`.

---

## 4. Tổng hợp API, Nguồn Dữ liệu & Mô hình Mở (Đã xác minh `2026-12-19`)

### 4.1. Nhóm Thực vật, Nấm & Tri thức Phân loại học

| Nguồn / API | Endpoint chính (đã kiểm chứng) | Trạng thái live (`12/2026`) | Rate Limit / Concurrency | Chi phí / Quota | Giấy phép / `license_tag` | Ghi chú kỹ thuật & giới hạn |
|---|---|---|---|---|---|---|
| **Pl@ntNet v2** (`all` / `useful` / KT floras) | `POST https://my-api.plantnet.org/v2/identify/{project}` · `GET /v2/_status` · `GET /v2/projects` | `_status`: `HTTP 200`; `/projects`: `HTTP 401` *(đúng kỳ vọng khi chưa có key)* | `20` req đồng thời/client; tối đa `5` ảnh/lần gọi = `1` ID (`POST ≤ 50 MB`) | Free: `500 ID/ngày` (reset `00:00 UTC`); Non-profit: `500–10.000 ID/ngày`; Pro: `€1.000/năm` (200K ID) | Điều khoản API thương mại/học thuật (không lưu/huấn luyện từ ảnh gửi lên) | Mặc định **`type=kt`** (chuẩn **POWO / Kew + TDWG WGSRPD level 2**, thay thế dần `legacy`). Flora chuyên đề **`useful`** tồn tại ở cả `legacy` lẫn `kt`; mã flora khu vực Đông Nam Á *(ví dụ slug vùng Đông Dương / ĐNÁ trên danh sách KT)* **cần lấy động từ `GET /v2/projects` sau khi nạp `PLANTNET_API_KEY`** — không hardcode slug chưa xác minh. Ảnh phi thực vật bị từ chối `HTTP 404 Species not found` (bật `no-reject=true` chỉ để debug). |
| **Kindwise Plant.id v3** | `POST https://api.plant.id/v3/identification` | `HTTP 401` *(chưa nạp key)* | Không giới hạn cứng RPM (SLA `99,5%`, `<3s`) | `100` credit miễn phí ban đầu; gói A–F **`€0,05 → €0,01/credit`** (`1` ID = `1` credit; Search = `0`; Detail = `0,5`) | Điều khoản thương mại Kindwise | `35.756+` taxon (gồm `~3.100` nấm & địa y); giữ vai trò fallback khi Pl@ntNet `< 0.45`. |
| **Kindwise Mushroom.id v1** | `POST https://mushroom.kindwise.com/api/v1/identification` · `/api/v1/usage_info` · `/api/v1/kb/mushroom/name_search` · `/api/v1/kb/mushroom/{token}` | OpenAPI 3.0.3 (`openapi.yaml`): **`HTTP 200`**; `POST /identification`: `HTTP 401` | Dùng chung SLA hạ tầng Kindwise (header `Api-Key` riêng cho từng sản phẩm) | Dùng chung bảng giá credit Kindwise (`100` free; `€0,05 → €0,01/credit`, tối thiểu `1.000 credit = €50`; credit `≥30K` hạn 3 tháng) | Điều khoản thương mại Kindwise | Chuyên biệt cho **~3.100 loài nấm**; trả `result.is_mushroom.{binary, probability}` rất hữu ích để kích hoạt **`blocked_fungi` (Rule 3)**. **Tuyệt đối bỏ qua / không hiển thị trường `details.edibility` (`choice`, `edible`, ...)** và `description_gpt` cho người dùng cuối (Rule 1 & Rule 3)! *(Ghi chú thêm: Kindwise có mã nguồn mở bộ phân tuyến nhẹ *Kindwise Router* `tiny/small/base` để phân biệt thực vật/côn trùng/nấm cục bộ.)* |
| **iNaturalist API v1** | `GET https://api.inaturalist.org/v1/taxa` · `/v1/observations?place_id=6847&quality_grade=research` · `/v1/places/6847` | **`HTTP 200`** (`place_id=6847` = Việt Nam) | Tối đa cứng **`100 RPM`**, khuyến nghị `≤ 60 RPM`, `< 10.000 req/ngày` | Miễn phí, không cần key | Mặc định **`CC-BY-NC`**; từng bản ghi/ảnh có thể là `CC0`, `CC-BY` hoặc *All Rights Reserved* | Lọc license **cấp từng ảnh/bản ghi**; kiểm tra `is_active: true` (tránh bẫy taxon bị hợp nhất như `Hibiscus sabdariffa` `163773` → `1687652`). |
| **GBIF API v1 & v2** | `GET https://api.gbif.org/v1/species/match` *(legacy)* · **`GET https://api.gbif.org/v2/species/match?scientificName=...`** | Cả v1 & v2 đều **`HTTP 200`** | Giới hạn động (`HTTP 429`); pacing `0,5–1s/req`; `limit ≤ 300` | Miễn phí (truy vấn đọc không cần key) | Theo từng bản ghi: `CC0`, `CC-BY`, `CC-BY-NC` | v2 trả object lồng nhau `{ usage: { key, name, canonicalName, rank, status }, classification: [...] }`; ưu tiên v2 cho code đồng bộ mới vì v1 đã đánh dấu *deprecated*. |
| **Wikipedia VI / EN REST & MediaWiki Action API** | `GET https://{vi,en}.wikipedia.org/api/rest_v1/page/summary/{title}` · `GET https://{vi,en}.wikipedia.org/w/api.php?action=query...` | VI REST, EN REST & VI Action đều **`HTTP 200`** | Chính sách hợp nhất 2026: **`10 RPM`** (client vô danh) · **`200 RPM`** (có `User-Agent` hợp lệ) · **`2.000 RPM`** (tài khoản editor lâu năm); giữ `≤ 3` req đồng thời | Miễn phí, không cần key (high-volume thương mại dùng Wikimedia Enterprise) | Văn bản: **`CC-BY-SA`** 4.0 (+ GFDL); **ảnh tách riêng** (không phải mọi ảnh fair-use đều tự do) | Chỉ dùng **offline/khi biên soạn dữ liệu (`draft`)** để đối chiếu `sources` ≥ 2 (Rule 7); không render mô tả wiki trực tiếp lên app chưa kiểm duyệt. |
| **Wikidata SPARQL (WDQS)** | `GET https://query.wikidata.org/sparql?query=...&format=json` | **`HTTP 200`** *(ví dụ `wdt:P225 "Zanthoxylum rhetsa"` → `Q13114182`)* | **`60s` CPU xử lý / client / phút**, timeout cứng **`60s`/truy vấn**, tối đa **`5` truy vấn song song / IP** | Miễn phí, bắt buộc header `User-Agent` hợp lệ | **`CC0`** (toàn bộ dữ liệu có cấu trúc của Wikidata) | Dùng để liên kết chéo `Q-ID`, tên tiếng Việt (`vi`), `gbifUsageKey` (`P846`) và `inatTaxonId` (`P3151`) khi xây pipeline ETL; không gọi trực tiếp từ app di động (timeout/latency cao khi dùng `SERVICE wikibase:label`). |
| **Wikimedia Commons API** | `GET https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6...` | **`HTTP 200`** | **`200 RPM`** (với `User-Agent` chuẩn); tải file media: tối đa **`2` kết nối song song, `25 Mbps`** | Miễn phí, không cần key | Chỉ chứa nội dung tự do: **`CC0` / Public Domain**, **`CC-BY`**, **`CC-BY-SA`** *(metadata có cấu trúc: `CC0`)* | Nguồn chính sạch bản quyền cho ảnh tham khảo `lookalikeWarnings`, đồ dùng và tập ảnh eval. Bắt buộc lưu `extmetadata.LicenseShortName` & `Artist`. |

### 4.2. Nhóm Đồ dùng (`gear_tool`) & Nguyên liệu Tự nhiên (`whole_material`)

| Mô hình / API / Dataset | Vai trò | Kiến trúc / Đầu vào | Dung lượng thực tế đã xác minh (`12/2026`) | Offline? | Rate Limit / Chi phí | Giấy phép / `license_tag` |
|---|---|---|---|:-:|---|---|
| **`laion/CLIP-ViT-B-32-laion2B-s34B-b79K`** *(OpenCLIP)* | Backbone tổng quát cho **đồ dùng trại & nguyên liệu vô sinh** | ViT-B/32, `224×224`, `512-d`, huấn luyện LAION-2B | PyTorch/safetensors: `577,1 MB` · ONNX (`onnx-community/CLIP-ViT-B-32-laion2B-s34B-b79K-ONNX`): **`model_int8.onnx` `145,6 MB`**, `model_q4f16.onnx` `120,0 MB`, `model_fp16.onnx` `289,1 MB` | ✅ | Tự vận hành local / on-device (0 phí API) | **`MIT`** *(đã xác minh HF card `license: mit`)* |
| **`google/siglip-base-patch16-224`** / **`timm/ViT-B-16-SigLIP`** | Backbone tổng quát **độ mịn cao hơn** (tinh chỉnh vật liệu & công cụ) | ViT-B/16 (sigmoid loss), `224×224`, `768-d`, WebLI; chuẩn hoá `mean=0.5, std=0.5` | PyTorch/safetensors: `775,0 MB` · ONNX (`Xenova/siglip-base-patch16-224`): **`model_quantized.onnx` `201,2 MB`**, `model_q4f16.onnx` `146,2 MB`, `model_fp16.onnx` `388,2 MB` | ✅ | Tự vận hành local / on-device (0 phí API) | **`Apache-2.0`** *(xác minh trên cả `google/*` và `timm/*`; lưu ý repo `Xenova/*` để trống metadata `cardData.license`, cần dẫn chiếu repo gốc `google/siglip-base-patch16-224`)* |
| **`google/siglip2-base-patch16-224`** *(ứng viên nâng cấp đa ngôn ngữ)* | Đánh giá prompt tiếng Việt/Anh trực tiếp cho đồ dùng & vật liệu | SigLIP 2 ViT-B/16, `224×224`, từ vựng 256K đa ngôn ngữ | Safetensors: `1.431,3 MB` (+ `tokenizer.json` `32,8 MB`) · ONNX (`onnx-community/siglip2-base-patch16-224-ONNX`): **`model_int8.onnx` `360,5 MB`**, `model_fp16.onnx` `716,1 MB` | ✅ | Tự vận hành (text encoder nên chạy 1 lần lúc build để cắt giảm 32 MB tokenizer) | **`Apache-2.0`** *(đã xác minh HF card cả repo gốc lẫn bản ONNX)* |
| **`imageomics/bioclip`** / **`bioclip-2`** | Backbone sinh học chuyên biệt (`Plantae` + `Fungi`) trong **Dual-Backbone Router** | ViT-B/16 (`512-d`) / ViT-L/14 (`768-d`), huấn luyện TreeOfLife | `bioclip` ONNX int8: **`89,1 MB`** · `bioclip-2` ONNX int8: **`307,5 MB`** (chi tiết tại [SPEC-08](08-vision-sources-and-models.md)) | ✅ | Tự vận hành local / on-device | **`MIT`** *(đã xác minh HF card)* |
| **HuggingFace Inference Router** (`HF_API_TOKEN`) | Proxy VLM dự phòng (OpenAI-compatible) cho `whole_material` / `gear_tool` | `POST https://router.huggingface.co/v1/chat/completions` · `GET /v1/models` (`109` model live, gồm `google/gemma-3-4b-it`, `Qwen/Qwen3-VL-8B-Instruct`, `Qwen/Qwen2.5-VL-72B-Instruct`, `google/gemma-3-12b-it`...) | API cloud (endpoint cũ `api-inference.huggingface.co` **đã ngừng** — chỉ dùng `router.huggingface.co/v1`) | ❌ | **Cập nhật 12/2026:** Tài khoản Free **không còn** monthly Inference credits (trả `HTTP 402` nếu không nạp tiền); gói **PRO `$9/tháng`** gồm `$2` credit; PAYG chuyển giá gốc từ provider (không markup HF) | Theo giấy phép model đích (`Apache-2.0` / `Gemma Terms` / `MIT`) + điều khoản nhà cung cấp inference *(chỉ gửi ảnh đã strip EXIF; ép closed-enum JSON)* |
| **Gemini Vision API** *(closed enum only)* | Primary online cho `whole_material` & `gear_tool` (Phase 1 Edge Proxy) | `responseSchema` cứng 3 khóa (`materialCategorySlug` hoặc `matchedGearId`, `confidence`, `detectedDomain`), `temperature: 0`, `maxOutputTokens: 128` | API cloud (`1280×960` ≈ `516` tokens theo chuẩn cũ hoặc `560–1.120` tokens trên Gemini 3) | ❌ | Free Tier (`Flash`/`Flash-Lite`, `~5–15 RPM`, đến `1.000 RPD`); Paid Tier `gemini-2.5-flash-lite` `$0,10/$0,40` per 1M tokens | Google API Terms — **Free Tier: `academic-only`** (dữ liệu có thể cải thiện sản phẩm); **Paid Tier** phù hợp thương mại |
| **Roboflow Universe** *(datasets)* | Bộ ảnh tham khảo & eval/fine-tune cho vật dụng ngoài trời (`campsite`, `tools-kdjnu`, `tool_detection-xt5ii`, `gear-with-target`) | Xuất đa định dạng (`COCO JSON`, `YOLOv8/v11/v12`, `Pascal VOC`, `CreateML`) | Tùy dataset (vài trăm đến hàng nghìn ảnh/bộ) | ✅ *(chỉ eval/train offline)* | Tải miễn phí cho dự án công khai; API hosted inference có hạn mức riêng | Đa phần **`CC-BY`** (`CC BY 4.0`) — **phải kiểm tra từng project** vì nhiều dataset cộng đồng có chứa ảnh thương hiệu hoặc giấy phép trộn nguồn |

> **Lưu ý hiệu chỉnh Dual-Backbone & tránh bẫy preprocessing:**
> - **OpenCLIP (`laion2b_s34b_b79k`)** dùng chuẩn hoá CLIP `mean = [0.48145466, 0.4578275, 0.40821073]`, `std = [0.26862954, 0.26130258, 0.27577711]`.
> - **SigLIP (`google/siglip-base-patch16-224`)** dùng `mean = [0.5, 0.5, 0.5]`, `std = [0.5, 0.5, 0.5]` và hàm **sigmoid loss** (khác `softmax` của CLIP; cần temperature scaling / bias chuẩn khi ánh xạ về `[0, 1]` của `SAFETY_THRESHOLDS`).
> - Trên **Phase 2**, nếu đóng gói đồng thời `bioclip-vision-onnx` (`89,1 MB`) + `CLIP-ViT-B-32` int8 (`145,6 MB`) = **`~235 MB`** (hoặc thay OpenCLIP bằng `SigLIP q4f16` `146,2 MB` = **`~235 MB`**) — hoàn toàn vừa vặn dưới dạng **gói mô-đun tải theo nhu cầu** mà không nhồi vào APK/IPA gốc!

---

## 5. Ma trận Sẵn sàng Thương mại theo `license_tag`

Ánh xạ trực tiếp sang kiểu union `LicenseTag` mở rộng tại [packages/core/src/index.ts](../../packages/core/src/index.ts):

| `license_tag` | Đại diện tiêu biểu trong App-sinhton | Dùng Phase 1 (Đồ án)? | Dùng Phase 2 (Thương mại)? | Nghĩa vụ bắt buộc / Hành động audit |
|---|---|:---:|:---:|---|
| **`self-authored`** | Nội dung mô tả, công thức, ảnh do nhóm tự chụp & biên soạn | ✅ | ✅ | Giữ hồ sơ tác giả nội bộ; vẫn tuân thủ Rule 7 (`sources ≥ 2` nếu là thông tin sinh học/an toàn) |
| **`MIT`** | Trọng số `imageomics/bioclip*`, `laion/CLIP-ViT-B-32-laion2B-s34B-b79K`, ONNX xuất tương ứng | ✅ | ✅ | Đính kèm thông báo bản quyền & văn bản giấy phép `MIT` trong trang *"Giấy phép mã nguồn mở"* của app |
| **`Apache-2.0`** | Trọng số `google/siglip-base-patch16-224`, `timm/ViT-B-16-SigLIP`, `google/siglip2-base-patch16-224` | ✅ | ✅ | Đính kèm thông báo bản quyền, văn bản `Apache-2.0`, tệp `NOTICE` (nếu có) và ghi rõ mọi sửa đổi (quantization/pruning) |
| **`CC0`** | Wikidata JSON/SPARQL, một phần ảnh Wikimedia Commons, bản ghi GBIF/iNat gắn `CC0_1_0` | ✅ | ✅ | Tự do thương mại hoá; vẫn khuyến khích ghi nguồn học thuật cho minh bạch dữ liệu |
| **`CC-BY`** | Bản ghi GBIF (`CC_BY_4_0`), iNat (`cc-by`), ảnh Wikimedia Commons, dataset Roboflow `CC BY 4.0` | ✅ | ✅ *(có điều kiện)* | **Bắt buộc ghi công** (`attribution` = tác giả + URL nguồn + liên kết giấy phép) ngay trên UI / trang thông tin loài |
| **`CC-BY-SA`** | Văn bản Wikipedia VI/EN (cùng GFDL), ảnh Wikimedia Commons `CC-BY-SA` | ✅ | ✅ *(thận trọng)* | Ghi công + **ShareAlike**: mọi ảnh/văn bản phái sinh (sửa đổi, ghép chú thích trực tiếp) phải giữ cùng giấy phép `CC-BY-SA`; không dùng ảnh `CC-BY-SA` trộn vào trọng số đóng kín nếu pháp chế yêu cầu tách bạch |
| **`CC-BY-NC`** | Phần lớn mặc định của iNaturalist (`cc-by-nc`), `~15,4%` dữ liệu thực vật GBIF tại VN | ✅ | ❌ *(bị chặn)* | **Bắt buộc lọc bỏ (`license_tag <> 'CC-BY-NC'`)** hoặc xin cấp phép thương mại riêng trước khi phát hành có doanh thu / quảng cáo |
| **`academic-only`** | Dữ liệu Gemini Free Tier, sách tham khảo trích dẫn ý tưởng (không chép nguyên văn), tài liệu chỉ phục vụ nghiên cứu nội bộ | ✅ | ❌ *(bị chặn)* | Chỉ giữ phục vụ đồ án / tham khảo biên tập nội bộ; khi thương mại phải thay bằng nguồn `CC0`/`CC-BY`/`self-authored` và Paid Tier API |

---

## 6. Mở rộng Bộ nhớ đệm Phân loại học (`gbif-taxonomy-cache.json`)

Tệp [packages/vision-harness/data/gbif-taxonomy-cache.json](../../packages/vision-harness/data/gbif-taxonomy-cache.json) đã được mở rộng từ **`57` → `70` loài** (giữ nguyên tuyệt đối **57/57** mục cũ, không có hồi quy schema; đúng **12 khóa** mỗi mục).

### 6.1. Thống kê Sau Mở rộng (`2026-12-19`)
- **Tổng số mục:** **`70`** (`Plantae`: **`64`**, `Fungi`: **`6`** — toàn bộ nấm bị chặn cứng theo Rule 3).
- **Đã có sẵn trong 57 mục gốc (bảo toàn nguyên vẹn):** `Broussonetia papyrifera` (`gbifUsageKey: 5361944`), `Tectona grandis` (`gbifUsageKey: 2925649`), và `Schizophyllum commune` (`gbifUsageKey: 5241128`, `Fungi`).
- **13 loài mới đã bổ sung (đủ 15 loài yêu cầu trừ 2 loài đã có sẵn ở trên):**
  - *Gia vị / lá gói / thảo mộc & cây thực dụng:* `Zanthoxylum rhetsa` (`3834800`), `Citrus hystrix` (`6433679`), `Allium odorum` (`2856297`), `Ocimum basilicum` (`2927096`), `Mentha arvensis` (`2927192`), `Hibiscus sabdariffa` (`3152582`), `Nelumbo nucifera` (`2882449`), `Phrynium placentarum` (`2762365`), `Cinnamomum cassia` (`3033982`), `Calamus rotang` (`5294063`), `Passiflora foetida` (`2874211`), `Boesenbergia rotunda` (`2758480`).
  - *Nấm ngoại lai bổ sung kiểm thử Rule 3:* `Clitocybe nebularis` (`2531072`, `Fungi`).
- **Số mục có `englishName`:** **`66/70`** (`4` mục giữ `null` do GBIF/iNaturalist chưa có tên tiếng Anh: `Calamus rudentum`, `Aquilaria crassna`, `Dalbergia tonkinensis`, `Phrynium placentarum`).

### 6.2. Bốn Lưu ý Phân loại học Đặc biệt (Đã Đối chiếu Trực tiếp GBIF & iNaturalist)

| Khóa trong cache | Vấn đề thực tế trên API | Quyết định chuẩn hoá trong cache |
|---|---|---|
| **`Allium odorum`** *(Hẹ)* | Trong tài liệu thực vật Việt Nam, *Hẹ* thường ghi `Allium odorum`, nhưng **GBIF/POWO** phân biệt: `Allium tuberosum` Rottler ex Spreng. (`2856297`, `Garlic Chives`, `iNat 122343`, `10.091` quan sát) là tên chấp nhận cho **Hẹ ăn lá**, còn `Allium odorum L.` (`8716059`) là đồng nghĩa của `Allium ramosum` (`2857449`, `iNat 779402`). | Giữ khóa `"Allium odorum"` (`canonicalName: "Allium odorum"`), trỏ `species: "Allium tuberosum"`, `gbifUsageKey: 2856297`, `inatTaxonId: 122343`, `englishName: "Garlic Chives"`, và ghi cả `"Allium tuberosum"` lẫn `"Allium ramosum"` trong `synonyms` để harness & Pl@ntNet ánh xạ chính xác. |
| **`Phrynium placentarum`** *(Lá dong)* | Tên gốc trong truy vấn thiếu chữ `i` (`placentarum`); tên đúng là **`Phrynium placentarium`** (Lour.) Merr. (`5303072`), hiện được GBIF/iNaturalist chấp nhận dưới danh pháp **`Stachyphrynium placentarium`** (Lour.) Clausager & Borchs. (`2762365`, `iNat 907221`, `101` quan sát). | Giữ khóa `"Phrynium placentarum"` để tra cứu trực tiếp theo danh sách nội bộ, chuẩn hoá `canonicalName: "Phrynium placentarium"`, `species: "Stachyphrynium placentarium"`, `gbifUsageKey: 2762365`, `inatTaxonId: 907221`, `englishName: null`, liệt kê cả 2 tên trong `synonyms`. |
| **`Cinnamomum cassia`** *(Quế)* | `/v1/species/match?name=Cinnamomum cassia` trả `HIGHERRANK` (`Lauraceae`, `6688`) do nhiều tên trùng (`homonym`: *J.Presl* → `Neolitsea cassia`, *Siebold* → `C. burmanni`, *Nees ex Blume* → `DOUBTFUL`). Quế Trung Quốc / Quế Việt Nam được GBIF Backbone chấp nhận là **`Cinnamomum aromaticum` Nees** (`3033982`). | Giữ khóa `"Cinnamomum cassia"` (`canonicalName: "Cinnamomum cassia"`), gắn `species: "Cinnamomum aromaticum"`, `gbifUsageKey: 3033982`, `inatTaxonId: 774822` (`is_active: true`, `239` quan sát), `englishName: "Chinese Cinnamon"`, và thêm `"Cinnamomum aromaticum"` vào đầu `synonyms`. |
| **`Hibiscus sabdariffa`** *(Bụp giấm)* | Trên **GBIF**, `Hibiscus sabdariffa` (`3152582`) vẫn là `ACCEPTED`. Tuy nhiên trên **iNaturalist**, taxon `163773` (`Hibiscus sabdariffa`, *"Roselle"*) đã bị tắt (`is_active: false`, `0` quan sát) và tách sang **`Sabdariffa gossypiifolia`** (`1687652`, `is_active: true`, `5.325` quan sát toàn cầu / **`24` Research Grade tại Việt Nam**). | Gắn `gbifUsageKey: 3152582`, `inatTaxonId: 1687652`, `englishName: "Roselle"`, và đưa `"Sabdariffa gossypiifolia"` vào đầu `synonyms` để tránh lỗi trả về `0` ảnh khi chạy benchmark từ iNaturalist. |

---

## 7. Khuyến nghị Triển khai Kế tiếp

1. **Cho `@engine-builder` (`packages/vision-harness` & `supabase/functions/scan-identify`):**
   - Bổ sung định tuyến nhánh `organHint === 'gear_tool'` và `whole_material` sang OpenCLIP `ViT-B-32` (`laion/CLIP-ViT-B-32-laion2B-s34B-b79K`) hoặc SigLIP `ViT-B-16` (`google/siglip-base-patch16-224`) để tạo **Dual-Backbone Router** độc lập với BioCLIP.
   - Khi triển khai **Mushroom.id v1** (`MUSHROOM_ID_API_KEY`) hoặc **HuggingFace Inference Router** (`HF_API_TOKEN`) trên Edge Function, **bắt buộc** giữ whitelist JSON schema và tước bỏ hoàn toàn `details.edibility` / `description_gpt` trước khi trả `ScanResponse`.
   - Khai báo biến môi trường server-only mới (`HF_API_TOKEN`, `MUSHROOM_ID_API_KEY`) trong `.env.example`, tuyệt đối không thêm tiền tố `EXPO_PUBLIC_`.
2. **Cho `@flora-gear-dict` (`packages/core/src/data/`):**
   - Dùng `gbifUsageKey` mới đã xác minh tại mục 6 (`Zanthoxylum rhetsa` `3834800`, `Citrus hystrix` `6433679`, `Allium odorum` → `2856297`, `Ocimum basilicum` `2927096`, `Mentha arvensis` `2927192`, `Hibiscus sabdariffa` `3152582`, `Nelumbo nucifera` `2882449`, `Cinnamomum cassia` → `3033982`, `Calamus rotang` `5294063`, `Schizophyllum commune` `5241128`).
   - Với `Calamus rotang` (`iNat 348792`, `0` quan sát RG tại VN) và `Cinnamomum cassia` (`iNat 774822`, `0` quan sát RG tại VN), khi lấy ảnh eval cần truy vấn **global** iNaturalist (`65` và `239` quan sát) hoặc Wikimedia Commons (`CC0`/`CC-BY`/`CC-BY-SA`).
3. **Cho kiểm thử & thương mại hoá Phase 2:**
   - Benchmark trực tiếp **OpenCLIP `ViT-B-32` int8 (`145,6 MB`)** vs **SigLIP `ViT-B-16` q8 (`201,2 MB`)** trên 10 lớp `CANONICAL_GEAR_IDS` + 8 lớp `natural_material` để chọn 1 backbone duy nhất đi kèm BioCLIP trên mobile.
   - Bổ sung kiểm tra tự động `license_tag` trong CI (`NOT IN ('CC-BY-NC', 'academic-only')` cho build thương mại, sinh tệp `THIRD_PARTY_LICENSES` từ `MIT` / `Apache-2.0` / `CC-BY` / `CC-BY-SA`).
