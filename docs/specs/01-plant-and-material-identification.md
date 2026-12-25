# Đặc tả 01: Nhận diện Thực vật & Vật liệu Tự nhiên (Smart Scanner)

> **Mã tài liệu:** `SPEC-01` | **Phiên bản:** `1.1.0` | **Cập nhật:** `2026-12-19`  
> **Trạng thái:** Sẵn sàng cho triển khai Phase 1 (đồng bộ 100% với `@app-sinhton/core` tại [packages/core/src/index.ts](../../packages/core/src/index.ts))  
> **Liên kết chéo:** [00-monorepo-and-core-schema.md](00-monorepo-and-core-schema.md) · [02-flora-distribution-and-map.md](02-flora-distribution-and-map.md) · [docs/CONTEXT.md](../CONTEXT.md) · [docs/REVIEW.md](../REVIEW.md)

---

## 1. Tổng quan Phân hệ, Phạm vi 2 Giai đoạn & Luồng Người dùng

### 1.1. Mục tiêu sản phẩm
Phân hệ **Smart Scanner** đóng vai trò đầu vào tra cứu thực địa nhanh cho **App-sinhton** (định hướng *utility-first* tương tự tra cứu Pokédex, **không** áp dụng cơ chế sưu tầm/gamification). Phân hệ chuyển ảnh chụp thực vật hoang dã hoặc vật liệu tự nhiên thành:

1. Ứng viên định danh đã kiểm duyệt từ bảng `catalog_entries` (`status = 'approved'`, `is_quarantined = false`), **hoặc** nhóm vật liệu thô được phân loại theo tập đóng (closed enum).
2. Quyết định cổng an toàn đa tầng (`ScanResolution`, `safetyLabel`, `isProtected`, `edibleWhitelist`, `lookalikeWarnings`, `foodSpiceAllowed`, `requiresFoodChecklist`, `requiresManualPartStateSelection: true`).
3. Cầu nối chuyển sang bước **xác nhận đặc điểm thủ công + chọn `(part, state)`** (`FoundMaterialRecord` với `source: 'scanner'`) trước khi ánh xạ sang `material_tags` và đưa vào túi đồ chuyến đi để động cơ gợi ý công thức sử dụng.

### 1.2. Tuân thủ 7 Quy tắc An toàn Bất biến
| Quy tắc | Cách áp dụng trực tiếp trong Smart Scanner |
|---|---|
| **Rule 1 — Cấm LLM sinh nội dung an toàn/công thức** | Gemini Vision chỉ trả JSON enum đóng (`materialCategorySlug`, `confidence`, `detectedDomain`). Không có trường văn bản tự do; RLS và Edge Function chỉ trả bản ghi `catalog_entries` có `status = 'approved'` và `is_quarantined = false`. |
| **Rule 2 — Ngưỡng `confidence` chặt** | Dùng hằng số `SAFETY_THRESHOLDS` từ `@app-sinhton/core`: `< 0.45` (`UNIDENTIFIED_MAX`) → `'unidentified'`; `[0.45, 0.65)` (`LOW_CONFIDENCE_MAX`) → `'low_confidence'` (chỉ tham khảo, khóa ăn uống); `≥ 0.65` (`CRAFT_MATCH_MIN`) → `'matched'` cho chế tạo; `food_spice` đòi hỏi `≥ 0.85` (`FOOD_SPICE_MATCH_MIN`) + checklist vật lý 3 bước (`FOOD_SPICE_CHECKLIST_MIN_STEPS`). |
| **Rule 3 — Strict whitelist & chặn nấm hoang dã** | Nhóm `food_spice` chỉ mở cho `entry_type = 'plant'` có `edible_whitelist = true` và `safety_label = 'safe_whitelist'`. **Mọi nấm (`entry_type = 'fungi'`, `safety_label = 'prohibited_fungi'`, taxon nấm từ API hoặc `'suspected_fungi'`) bị chặn cứng → `resolution = 'blocked_fungi'`.** |
| **Rule 4 — Không kết luận "an toàn" từ 1 lần quét** | Cấm hiển thị chuỗi *"An toàn 100%"* / *"Ăn được ngay"*. `ScanResponse.requiresManualPartStateSelection` là literal `true` — không tự thêm kết quả vào túi đồ khi người dùng chưa tự tích đặc điểm + chọn `(part, state)`. Luôn hiện `lookalikeWarnings`, `disclaimerVi` học thuật và `EMERGENCY_NUMBER` (**`'112'`**). |
| **Rule 5 — Bảo vệ loài Sách đỏ / quý hiếm** | Khi `is_protected = true` (`isProtected: true`): hiển thị cảnh báo nổi bật **"Không thu hái"** trong `warningsVi`, khóa nút thêm vào túi đồ và loại hoàn toàn khỏi bước giải `material_tags` khả dụng / gợi ý thu hái. |
| **Rule 6 — Chặn `NEAR_MATCH` rủi ro cao** | Tag giải ra từ kết quả quét không đủ điều kiện an toàn (độ tin cậy thấp, chưa xác nhận checklist, hoặc `isProtected = true`) không được đưa vào tập `active_tags` của công thức `risk_level = 'high'` hoặc `food_spice`. |
| **Rule 7 — Chuẩn kiểm duyệt Phase 1 Demo** | Edge Function kiểm tra kép trên DB: chỉ phục vụ bản ghi `status = 'approved'`, `review_level IN ('peer_reviewed', 'expert_verified')`, có `reviewed_by`, `reviewed_at`, `sources` ≥ `DEMO_MIN_SOURCES` (`2`) và `license_tag` hợp lệ. |

### 1.3. Phạm vi Phase 1 vs Phase 2
| Hạng mục | Phase 1 (Demo đồ án — Online-first scalable) | Phase 2 (Sau Demo — Offline Model Harness) |
|---|---|---|
| **Nguồn nhận diện** | `EdgeProxyVisionAdapter` (`mode: 'online_proxy'`) gọi `POST /functions/v1/scan-identify` (Pl@ntNet v2 → Plant.id v3 fallback cho thực vật; Gemini Vision strict enum cho vật liệu tự nhiên) | `ModelHarnessVisionAdapter` (`mode: 'offline_model_harness'`) chạy **Model Harness chuyên dụng** on-device (TFLite / ONNX / CoreML) |
| **Cơ sở dữ liệu tra cứu** | Supabase Postgres (`catalog_entries` mở rộng không giới hạn cứng, giữ tỷ trọng ~80/20 `bushcraft_utility` / `food_spice`) + cache cục bộ nhẹ | Gói vùng `.sqlite` offline có `version` + `sha256Checksum` (`RegionalPackManifest`) qua cùng port `CatalogRepository` |
| **Khi mất sóng** | Lưu hàng đợi *"Ảnh chờ quét khi có mạng"* cục bộ (chỉ ảnh đã strip EXIF) + chuyển hướng duyệt danh mục cơ bản đã cache | Nhận diện trực tiếp on-device với các loài/vật liệu thuộc gói vùng đã tải + tra cứu offline đầy đủ |
| **Định vị vùng** | Tùy chọn gửi `blurredGridCell` (`BlurredCoordinateGrid`) đã làm mờ qua `blurCoordinatesToGrid(lat, lon, 0.25)` khi người dùng đồng ý | Chọn gói vùng `.sqlite` cục bộ, không cần truyền dữ liệu ra ngoài khi offline |
| **Thương mại hoá & giấy phép** | Phi thương mại (học thuật); gắn `license_tag` trên mọi bản ghi, lưu ý quota miễn phí/demo của API | Rà soát giấy phép thương mại Pl@ntNet/Plant.id/Gemini và dữ liệu dựa trên `license_tag`; đánh giá chi phí GPU/NPU & model riêng |

### 1.4. Luồng người dùng tổng quan
1. Người dùng mở tab **Quét** từ thanh điều hướng dưới (thiết kế thao tác 1 tay).
2. Chọn 1 trong 2 chế độ quét rõ ràng ở UI:
   - **Thực vật** (ảnh lá, hoa, quả, vỏ/thân cây → định tuyến Pl@ntNet v2 → fallback Plant.id v3).
   - **Vật liệu tự nhiên** (`organHint = 'whole_material'` → đá cứng đánh lửa, đất sét, tre nứa, nhựa cây, xơ khô dễ cháy, gỗ khô, cát sỏi, than củi → định tuyến Gemini Vision strict enum).
   *(Tách 2 tab ngay ở UI giúp giảm chi phí gọi API trung gian phân loại, tăng độ chính xác và tránh quét nhầm luồng.)*
3. Chọn gợi ý bộ phận (`ScanOrganHint`), xem nhanh mẹo chụp & banner an toàn, chụp ảnh chính (và có thể mở rộng gửi thêm góc phụ trong multi-angle ở phần 2.2) hoặc chọn từ thư viện.
4. Ứng dụng tiền xử lý trên máy (resize cạnh dài ≤ `1280px`, nén JPEG, xóa sạch EXIF GPS → đặt `exifStripped: true`), gửi `ScanRequest` qua `VisionRecognitionPort`.
5. Nhận `ScanResponse` đã qua cổng an toàn và hiển thị màn hình hồ sơ tương ứng:
   - `resolution === 'blocked_fungi'`: Màn hình chặn đỏ toàn phần + **`112`**.
   - `resolution === 'unidentified'`: Hướng dẫn chụp lại rõ hơn / duyệt danh mục thủ công.
   - `resolution === 'low_confidence'`: Chỉ hiển thị tối đa 3 ứng viên tham khảo, khóa nhóm `food_spice` (`foodSpiceAllowed: false`).
   - `resolution === 'matched'` kèm `isProtected === true`: Banner vàng-đỏ **"Không thu hái"** + khóa hoàn toàn nút thêm vào túi đồ và ánh xạ tag.
   - `resolution === 'matched'` kèm `safetyLabel === 'toxic'`: Banner đỏ cảnh báo độc tính đã kiểm duyệt + **`112`** + khóa hoàn toàn nút thêm vào túi đồ.
   - `resolution === 'matched'` hợp lệ (`craft_only`, `caution_lookalike`, `safe_whitelist`): Hiển thị hồ sơ đã kiểm duyệt, `lookalikeWarnings`, `reviewLevel`, `sources`, `licenseTag`. Nếu muốn đưa vào túi đồ → người dùng **phải** xác nhận đặc điểm + chọn thủ công `(part, state)` (và hoàn thành 3 bước checklist vật lý nếu `foodSpiceAllowed === true` và `requiresFoodChecklist === true`).
6. Mọi màn hình kết quả đều có nút **"Báo sai"** gọi `submitMisidentificationReport` liên kết bảng `misidentification_reports`.

---

## 2. Camera Capture UX & Tiền xử lý trên Thiết bị

### 2.1. Organ Hints (Gợi ý bộ phận chụp)
UI hiển thị thanh pill ngang dễ bấm bằng ngón tay cái ngay phía trên nút chụp. Giá trị `ScanOrganHint` khớp chính xác [packages/core/src/index.ts](../../packages/core/src/index.ts) và được ánh xạ sang tham số `organs` của Pl@ntNet API v2 (`leaf`, `flower`, `fruit`, `bark`, `auto`):

| Chế độ UI | Nhãn UI (tiếng Việt) | `ScanOrganHint` | Tham số `organs` (Pl@ntNet) | Ghi chú độ chính xác |
|---|---|---|---|---|
| Thực vật | **Hoa** *(Khuyên dùng)* | `'flower'` | `'flower'` | Độ phân biệt loài cao nhất (hoa > quả > lá > toàn cây > vỏ). |
| Thực vật | **Quả / Hạt** | `'fruit'` | `'fruit'` | Độ phân biệt loài rất cao. |
| Thực vật | **Lá** | `'leaf'` | `'leaf'` | Phổ biến nhất ngoài thực địa nhưng nhiều loài có lá giống nhau. |
| Thực vật | **Vỏ cây** | `'bark'` | `'bark'` | Khó nhận diện nhất; UI gợi ý chụp thêm góc lá/hoa nếu có. |
| Thực vật | **Thân / Cành** | `'stem'` | `'auto'` | Pl@ntNet v2 chỉ có 4 organ chuyên biệt (`leaf`, `flower`, `fruit`, `bark`), nên ánh xạ `'stem'` → `'auto'`. |
| Thực vật | **Không chắc** | `undefined` *(bỏ trống)* | `'auto'` | Mặc định nếu người dùng không chọn organ. |
| Vật liệu tự nhiên | **Vật liệu tự nhiên** | `'whole_material'` | *(Không gọi Pl@ntNet)* | Định tuyến sang Gemini Vision strict enum (`materialCategorySlug`). |

### 2.2. Mẹo chụp nhiều góc & Cảnh báo thực địa trên Viewfinder
- **Khuyến nghị Multi-angle (1–3 ảnh, trần Pl@ntNet tối đa 5 ảnh cùng 1 mẫu vật):**
  - Ảnh 1 (bắt buộc): Cận cảnh đặc điểm chính (lấp đầy ~60–80% khung ngắm, khoảng cách 15–30 cm).
  - Ảnh 2 *(tùy chọn, mở rộng trường request v1.1)*: Mặt dưới lá / gân lá / mặt cắt nhựa hoặc thớ gỗ.
  - Ảnh 3 *(tùy chọn)*: Toàn cảnh bụi cây / sinh cảnh xung quanh để người dùng tự đối chiếu lại với hồ sơ `catalog_entries`.
  *(Trong schema lõi v1 của `ScanRequest`, trường `imageBase64` đại diện ảnh chính; adapter mở rộng `additionalImages` không phá vỡ tương thích ngược khi hỗ trợ multi-angle.)*
- **Chỉ dẫn trực quan ngắn gọn (overlay không che khung):**
  - *"Giữ máy ổn định, lấy nét vào mẫu, ưu tiên ánh sáng tự nhiên."*
  - *"Đặt nền tương phản (đất, áo tối màu); tránh bóng tay che mẫu."*
  - *"Không chạm tay trần hoặc nếm thử mẫu chưa rõ."*
  - Khi quét vật liệu phi thực vật: *"Đặt vật đối chiếu kích thước cạnh mẫu (ví dụ bật lửa); không dùng tay trần chạm nhựa cây lạ."*
- **Cảnh báo nếu khung có nhiều vật thể:** *"Chỉ chụp 1 loài / 1 loại vật liệu mỗi lượt quét."*
- **Đèn flash / ánh sáng yếu:** nếu cảm biến ước lượng độ sáng thấp → nhắc bật nút `torch` trên viewfinder.
- **Tối ưu ngoài trời & thao tác 1 tay:**
  - Nút chụp tròn ≥ `72×72dp` ở vùng dưới màn hình; thanh chọn organ & nút đèn pin/thư viện trong tầm ngón cái (tối thiểu `48×48dp`).
  - Cỡ chữ ≥ `16sp`, tương phản ≥ `4.5:1` (WCAG AA), scrim tối `rgba(0,0,0,0.65)` phía sau chữ trắng trên viewfinder, hỗ trợ Dark Mode tiết kiệm pin và giảm chói mắt ban đêm.

### 2.3. Client-side Resize, Nén JPEG & EXIF GPS Stripping
Mọi ảnh chụp từ `expo-camera` hoặc chọn từ `expo-image-picker` **bắt buộc** đi qua module `prepareScanImage()` (`apps/mobile/src/features/scanner/image-preprocessor.ts`) trước khi lưu hàng đợi offline hoặc truyền vào `VisionRecognitionPort`.

| Bước | Thông số chuẩn | Lý do & Ràng buộc |
|---|---|---|
| 1. Kiểm tra kích thước gốc | Cảnh báo nếu `min(width, height) < 800px` | Pl@ntNet không đảm bảo độ chính xác cho ảnh `< 800×800px`. Cho phép người dùng chọn *"Chụp lại"* hoặc *"Vẫn gửi (độ chính xác thấp)"*. **Không upscale giả tạo.** |
| 2. Chuẩn hóa hướng | Áp dụng xoay pixel theo EXIF `Orientation` trước khi xóa metadata | Tránh ảnh bị lật ngang 90° sau khi strip EXIF. |
| 3. Resize giữ tỷ lệ | **Cạnh dài ≤ `1280px`** (ví dụ `1280×960` hoặc `960×1280`) | Phù hợp khuyến nghị Pl@ntNet (`1280px`), giảm băng thông mạng yếu vùng rừng núi và giới hạn payload base64 gửi Edge Function. |
| 4. Nén JPEG sạch | `mimeType: 'image/jpeg'`, `compress = 0.88` (lùi `0.80` → `0.72` nếu vượt trần) | Mục tiêu **`≤ 600 KB`/ảnh**, trần cứng **`1.5 MB`/ảnh** (tương đương ≤ `2.0 MB` base64 cho 1 ảnh, hoặc tổng JSON ≤ `5.0 MB` khi mở rộng 2–3 ảnh). |
| 5. **EXIF & GPS Stripping** | Re-encode pixel thuần để loại bỏ toàn bộ segment `APP1` (EXIF/XMP), `APP13` (IPTC), `GPS IFD` (`GPSLatitude`, `GPSLongitude`, `GPSAltitude`, `GPSTimeStamp`), `Make`, `Model`, `DateTimeOriginal`, `MakerNote` → gán `exifStripped: true` | Bảo vệ quyền riêng tư người dùng (REVIEW #14). **Kiểm thử bắt buộc** xác nhận bytes JPEG đầu ra không còn chứa tag `GPS` hay header `Exif\0\0`. |
| 6. Không gửi GPS chính xác | Nếu người dùng đã bật chia sẻ vị trí foreground → gọi `blurCoordinatesToGrid(lat, lon, 0.25)` trong `@app-sinhton/core` để tạo `blurredGridCell: BlurredCoordinateGrid` | Server chỉ nhận ô lưới `0.25° × 0.25°` (~25–28 km, ví dụ `grid_11p75_108p50`), **tuyệt đối không** nhận `(lat, lon)` gốc. |
| 7. Dọn file tạm | Xóa file ảnh gốc tạm khỏi cache app ngay sau khi tạo bản sạch | Tránh lưu vết ảnh gốc còn EXIF trên thiết bị. |

### 2.4. Xử lý Quyền Camera & Lỗi Mạng
| Tình huống | Trạng thái / Mã lỗi | Hành vi UX (tiếng Việt) |
|---|---|---|
| Chưa từng xin quyền | `permission = 'undetermined'` | Hiển thị màn hình giải thích trước popup hệ điều hành: *"App-sinhton cần quyền camera để quét cây và vật liệu quanh trại. Ảnh được xóa toàn bộ dữ liệu GPS trước khi gửi."* Nút **"Cho phép Camera"** & **"Chọn từ thư viện"**. |
| Từ chối tạm thời | `denied` (`canAskAgain = true`) | Hiển thị thẻ giải thích + nút **"Thử cấp quyền lại"** + fallback **"Chọn ảnh từ thư viện"** / **"Duyệt danh mục"**. |
| Từ chối vĩnh viễn | `denied` (`canAskAgain = false`) | Nút **"Mở Cài đặt thiết bị"** (`Linking.openSettings()`) + giữ nguyên nút chọn thư viện & duyệt danh mục thủ công. |
| Thiếu camera (máy ảo/hỏng) | `hardware_unavailable` | Tự ẩn viewfinder, hiển thị **"Chọn ảnh từ thư viện"** và **"Duyệt danh mục"**. |
| Không có kết nối mạng | `NETWORK_OFFLINE` | Không treo spinner. Hiện thông báo *"Không có sóng mạng — Chưa thể nhận diện trực tuyến"* với 2 lựa chọn: **(1) Lưu vào hàng đợi chờ quét khi có sóng** (chỉ lưu ảnh JPEG đã strip EXIF, tối đa 10 mục cục bộ, có nút xóa); **(2) Duyệt danh mục thủ công theo đặc điểm**. |
| Quá thời gian chờ | `TIMEOUT` (`20s` client abort) | Cho phép **"Thử lại"** (idempotent) hoặc lưu hàng đợi; tuyệt đối không tự sinh dự đoán. |
| Vượt giới hạn lượt quét | HTTP `429` + `Retry-After` | Hiển thị rõ thời gian chờ (ví dụ *"Bạn đã hết lượt quét tạm thời. Thử lại sau 15 phút hoặc duyệt danh mục thủ công."*). |
| Lỗi dịch vụ nhận diện | HTTP `502` / `503` | *"Dịch vụ nhận diện tạm gián đoạn. Ảnh sạch đã được giữ lại để bạn thử lại sau."* |
| Payload lỗi / ảnh quá lớn | HTTP `400` / `413` | Thông báo tiếng Việt thân thiện gợi ý chụp lại; không lộ stack trace hay URL nội bộ server. |

---

## 3. Đặc tả Edge Function Proxy: `POST /functions/v1/scan-identify`

### 3.1. Nguyên tắc bảo mật & Môi trường triển khai
- Vị trí mã nguồn: `supabase/functions/scan-identify/` (Deno Edge Runtime).
- **Zero Client Secrets:** `@app-sinhton/mobile` chỉ biết `EXPO_PUBLIC_SUPABASE_URL` và `EXPO_PUBLIC_SUPABASE_ANON_KEY`. Toàn bộ secret bên thứ ba (`PLANTNET_API_KEY`, `PLANT_ID_API_KEY`, `GEMINI_API_KEY`) chỉ được nạp trong **Supabase Edge Function Secrets**.
- **CORS & Body Limit:** Chỉ chấp nhận HTTPS, phương thức `POST` (và `OPTIONS` preflight), header `Content-Type: application/json`, kiểm tra `Content-Length ≤ 5_242_880` bytes (`5 MB`).
- **Authentication:** Yêu cầu `Authorization: Bearer <token>` (Supabase Auth JWT hoặc anon key kèm `X-Client-Install-Id` UUID v4 cho Demo không bắt buộc đăng nhập; cả hai đều chịu rate limit).
- **Server-side verification:** Bắt buộc kiểm tra `exifStripped === true` trong body **và** kiểm tra header JPEG/PNG phía server (từ chối/re-strip hoặc trả `400 INVALID_REQUEST` nếu phát hiện marker `GPS IFD` rò rỉ từ client lỗi). Dùng `SUPABASE_SERVICE_ROLE_KEY` nội bộ chỉ để đọc/ghi `scan_cache`, bộ đếm rate limit, và truy vấn `catalog_entries` (`WHERE status = 'approved' AND is_quarantined = false`). Không bao giờ trả raw error body của Pl@ntNet/Plant.id/Gemini về client.

### 3.2. TypeScript Request / Response Schemas (Khớp 100% `@app-sinhton/core`)
Mọi type dưới đây được import trực tiếp từ [packages/core/src/index.ts](../../packages/core/src/index.ts) — không tái định nghĩa trùng lặp lệch field giữa `apps/mobile` và `supabase/functions/scan-identify`:

```ts
// Canonical domain enums & scan contracts from @app-sinhton/core
export type EntryType = 'plant' | 'fungi' | 'natural_material';
export type SafetyLabel =
  | 'safe_whitelist'
  | 'craft_only'
  | 'caution_lookalike'
  | 'toxic'
  | 'prohibited_fungi';
export type PartType =
  | 'leaf'
  | 'stem'
  | 'bark'
  | 'wood_culm'
  | 'resin_sap'
  | 'fiber_husk'
  | 'rhizome_root'
  | 'fruit_seed'
  | 'flower'
  | 'whole_material';
export type MaterialState = 'fresh' | 'dry' | 'aged' | 'raw' | 'any';
export type CurationStatus = 'draft' | 'approved' | 'archived';
export type ReviewLevel = 'unreviewed' | 'peer_reviewed' | 'expert_verified';
export type LicenseTag =
  | 'self-authored'
  | 'CC0'
  | 'CC-BY'
  | 'CC-BY-SA'
  | 'CC-BY-NC'
  | 'academic-only';

export type ScanResolution =
  | 'matched'
  | 'low_confidence'
  | 'unidentified'
  | 'blocked_fungi';

export type ScanOrganHint =
  | 'leaf'
  | 'flower'
  | 'fruit'
  | 'bark'
  | 'stem'
  | 'whole_material';

export type ScanProvider =
  | 'plantnet'
  | 'plant_id'
  | 'gemini_vision'
  | 'local_model_harness'
  | 'cache';

export interface ScanRequest {
  imageBase64: string;
  mimeType: 'image/jpeg' | 'image/png';
  organHint?: ScanOrganHint;
  /** Coarse 0.25-degree grid cell from blurCoordinatesToGrid(); NEVER exact GPS. */
  blurredGridCell?: BlurredCoordinateGrid;
  clientRegionCode?: string;
  /** Client MUST strip EXIF GPS tags and resize <= 1280px before calling proxy. */
  exifStripped: true;
  appVersion?: string;
}

export interface ScanCandidate {
  entryId?: string;
  materialCategorySlug?: string;
  /** Confidence score in [0, 1]. */
  confidence: number;
  provider: ScanProvider;
  entryType?: EntryType;
  safetyLabel?: SafetyLabel;
  isProtected?: boolean;
  edibleWhitelist?: boolean;
}

export interface ScanResponse {
  requestId: string;
  imageSha256: string;
  resolution: ScanResolution;
  confidence: number;
  candidates: ScanCandidate[];
  matchedEntryId?: string;
  materialCategorySlug?: string;
  foodSpiceAllowed: boolean;
  requiresFoodChecklist: boolean;
  /** Rule 4: never auto-add scanned items to inventory. */
  requiresManualPartStateSelection: true;
  warningsVi: string[];
  disclaimerVi: string;
  emergencyNumber: '112';
  cacheHit: boolean;
  provider: ScanProvider;
  analyzedAt: string;
}
```

> **Closed enum nội bộ tại Edge Function cho Gemini Vision (`MaterialCategorySlug`):**
> `materialCategorySlug` trong `ScanCandidate` / `ScanResponse` khi đến từ `gemini_vision` **bắt buộc** thuộc tập ASCII `snake_case` đóng dưới đây (zero free-text advice):
> - `'dry_tinder_fiber'` (xơ khô dễ cháy → gợi ý ứng viên tag `xo_kho_de_chay`)
> - `'dry_wood_kindling'` (gỗ khô/củi nhỏ → `go_kho_nhom_lua`)
> - `'bamboo_culm'` (ống tre nứa/vầu → `ong_tre_nua`)
> - `'plant_resin_sap'` (nhựa cây khô/dẻo → `nhua_bat_lua` / `nhua_chong_tham`)
> - `'hard_sparking_stone'` (đá cứng đánh lửa → `da_cung_danh_lua`)
> - `'raw_clay_soil'` (đất sét/đất dẻo tự nhiên)
> - `'sand_gravel_filter'` (cát/sỏi lọc thô → `cat_soi_loc_tho`)
> - `'charcoal_ash'` (than củi → `than_hoat_tinh_loc`)
> - `'natural_cordage_fiber'` (xơ/sợi bện dây → `xo_soi_ben_dai`)
> - `'suspected_fungi'` (**nghi ngờ nấm hoang dã → HARD BLOCK `resolution = 'blocked_fungi'`**)
> - `'suspected_plant'` (chụp nhầm lá/hoa/thân cây tươi → nhắc người dùng chuyển sang tab Thực vật)
> - `'unknown_material'` (không xác định / mờ / vật nhân tạo → `resolution = 'unidentified'`)

> **Định dạng lỗi chuẩn HTTP (Edge Function → `EdgeProxyVisionAdapter`):**
> ```ts
> export interface ScanErrorResponse {
>   requestId: string;
>   errorCode:
>     | 'INVALID_REQUEST'
>     | 'EXIF_NOT_STRIPPED'
>     | 'PAYLOAD_TOO_LARGE'
>     | 'UNAUTHORIZED'
>     | 'RATE_LIMITED'
>     | 'QUOTA_EXHAUSTED'
>     | 'PROVIDER_UNAVAILABLE'
>     | 'INTERNAL_ERROR';
>   messageVi: string;
>   retryAfterSeconds?: number;
> }
> ```

> **Ghi chú mở rộng Multi-angle (v1.1 optional):** Khi app gửi 2–3 góc của cùng 1 mẫu vật, client và proxy hỗ trợ bổ sung tùy chọn `extraImages?: Array<{ imageBase64: string; mimeType: 'image/jpeg' | 'image/png'; organHint?: ScanOrganHint }>` (tổng số ảnh ≤ 5, tổng payload ≤ 5 MB) sau khi `imageBase64` luôn là ảnh chính tương thích ngược với `ScanRequest`.

### 3.3. Chi tiết `scan_cache` (SHA-256 Digest & TTL)
1. **Cách tính khóa cache phía server (chống client giả mạo):**
   - Server giải mã bytes ảnh, xác thực magic bytes JPEG (`FF D8 FF`) hoặc PNG (`89 50 4E 47`), kích thước mỗi ảnh `≤ 1.5 MB`.
   - Tính `imgHash_i = sha256(bytes_i)`.
   - Sắp xếp cặp `(organHint ?? 'auto', imgHash_i)` theo thứ tự từ điển để không tạo cache miss giả khi đảo thứ tự ảnh phụ.
   - Tạo khóa tổng lưu vào `scan_cache` (trả lại cho client qua `ScanResponse.imageSha256` để liên kết với `misidentification_reports.scan_cache_hash`):
     ```text
     imageSha256 = sha256(
       "v1|" + routingMode + "|" + modelOrPromptVersion + "|" +
       join("|", sorted(organHint + ":" + imgHash_i))
     )
     ```
2. **Dữ liệu lưu trong bảng canonical `scan_cache`:**
   - Chỉ lưu *tín hiệu nhận diện thô* đúng theo schema `scan_cache` tại [00-monorepo-and-core-schema.md](00-monorepo-and-core-schema.md): `image_sha256`, `provider` (`plantnet` / `plant_id` / `gemini_vision` / `local_model_harness`), `resolution`, `matched_entry_id`, `material_category_slug`, `confidence`, `candidates` (JSONB lưu các tín hiệu phụ như `scientificName`, `isFungiDetected`, `modelOrPromptVersion`), `created_at`, `expires_at`.
   - **Không lưu bytes ảnh gốc** vào `scan_cache` để bảo vệ quyền riêng tư và giảm chi phí lưu trữ Postgres.
3. **Chính sách TTL & Vô hiệu hóa cache:**
   - Nhận diện thực vật hợp lệ (`confidence ≥ 0.45`): **30 ngày** (`2_592_000s`).
   - Phân loại vật liệu phi thực vật (`gemini_vision`): **14 ngày** (`1_209_600s`).
   - Kết quả hợp lệ `< 0.45` (`'unidentified'`): **24 giờ** (`86_400s`) để chống spam gọi lại cùng 1 ảnh mờ tốn quota.
   - Lỗi upstream (`429`, `5xx`, timeout) hoặc JSON vi phạm schema: **không cache**.
   - **Đánh giá lại an toàn bắt buộc khi Cache Hit:** Sau khi hit `scan_cache`, Edge Function **luôn truy vấn lại** bảng `catalog_entries` (`status = 'approved'`, `is_quarantined = false`) và chạy lại Safety Gates. Nếu một bản ghi vừa bị hạ về `draft`/`archived`, đánh dấu `is_quarantined = true`, `toxic`, hoặc bật `is_protected = true`, response trả về phải phản ánh ngay trạng thái mới nhất dù `scan_cache` chưa hết hạn.
   - **Invalidation chủ động:** Tăng `modelOrPromptVersion` khi thay đổi prompt Gemini hoặc model mới; xóa các dòng `scan_cache` liên quan khi admin xử lý cảnh báo P0 trong `misidentification_reports`.

### 3.4. Rate Limiting & Bảo vệ Quota API
Thực hiện nguyên tử trên Postgres (RPC kiểm tra sliding window hoặc bảng counter có index `expires_at`) — **không** giữ bộ đếm chỉ trong RAM của Deno isolate vì cold start sẽ reset.

| Lớp giới hạn | Ngưỡng Phase 1 Demo (cấu hình qua ENV) | Phản hồi khi vượt |
|---|---|---|
| Per User / `X-Client-Install-Id` (gọi upstream mới) | `15 req / giờ`, `40 req / ngày` | `429 RATE_LIMITED` + `Retry-After` |
| Per IP Hash (`sha256(ip + daily_salt)`) | `30 req / giờ`, `80 req / ngày` | `429 RATE_LIMITED` + `Retry-After` |
| Burst Protection (tính cả cache hit) | `60 req / phút / IP hash` | `429 RATE_LIMITED` |
| Circuit Breaker Pl@ntNet (toàn hệ thống) | `450 / 500 lượt/ngày` (gói free tham chiếu) | Tự fallback sang Plant.id nếu còn budget |
| Circuit Breaker Plant.id (toàn hệ thống) | `DAILY_QUOTA_PLANT_ID` (ENV) | Trả `503 QUOTA_EXHAUSTED` (giữ cache hit hoạt động) |
| Circuit Breaker Gemini Vision (toàn hệ thống) | `DAILY_QUOTA_GEMINI` (ENV) | Trả `503 QUOTA_EXHAUSTED` |

> Cache hit trong `scan_cache` **không** trừ bộ đếm gọi upstream của Pl@ntNet / Plant.id / Gemini, giúp tiết kiệm đáng kể quota trong quá trình Demo.

### 3.5. Cơ chế Routing Nhà cung cấp (Provider Routing)

#### A. Luồng Thực vật (`organHint !== 'whole_material'`)
1. **Primary — Pl@ntNet API v2:**
   - Endpoint: `POST https://my-api.plantnet.org/v2/identify/{project}` (mặc định `project = 'all'`; có thể cấu hình project khu vực sau khi benchmark).
   - Params: `api-key` từ `Deno.env.get('PLANTNET_API_KEY')`, `lang=vi`, `nb-results=5`, multipart `images` và `organs` (`leaf|flower|fruit|bark|auto`, ánh xạ `'stem'` và `undefined` → `'auto'`).
   - Timeout: `7000ms`.
2. **Điều kiện Fallback sang Plant.id API v3 (Kindwise):**
   - Pl@ntNet trả `429`, `5xx`, lỗi mạng, timeout, hoặc vượt circuit breaker ngày; **HOẶC**
   - `ENABLE_LOW_CONF_FALLBACK === 'true'` và ứng viên top-1 của Pl@ntNet có `score < 0.45` (`SAFETY_THRESHOLDS.UNIDENTIFIED_MAX`) — Plant.id hỗ trợ nhận diện cả thực vật, **nấm** và địa y, giúp phát hiện trường hợp người dùng chụp nhầm nấm hoang dã!
   - Endpoint: `POST https://api.plant.id/v3/identification`, header `Api-Key: <PLANT_ID_API_KEY>`, timeout `8000ms`, gửi mảng base64 images.
   - Kiểm tra taxonomy trả về: nếu bất kỳ gợi ý hàng đầu nào (`probability ≥ 0.25`) hoặc top-1 thuộc giới `Fungi` (`mushroom`, `Basidiomycota`, `Ascomycota`, `Agaricales`, `Boletales`, `Polyporales`...), ép cờ `isFungiDetected = true` → **`resolution = 'blocked_fungi'`**.
3. **Chuẩn hoá & Ánh xạ vào `catalog_entries`:**
   - Chuẩn hoá `scientificName` về binomial lowercase bỏ tên tác giả (ví dụ `"Cymbopogon citratus (DC.) Stapf"` → `"cymbopogon citratus"`).
   - Truy vấn `catalog_entries` theo `LOWER(scientific_name)` với điều kiện cứng: `status = 'approved'`, `is_quarantined = false`, `review_level IN ('peer_reviewed', 'expert_verified')`, `jsonb_typeof(sources) = 'array'`, `jsonb_array_length(sources) >= 2`.
   - Nếu `entry_type === 'fungi'` hoặc `safety_label === 'prohibited_fungi'` → **`resolution = 'blocked_fungi'`**.
   - Nếu loài **không có** trong `catalog_entries` đã duyệt (kể cả đang ở `'draft'`, `'archived'` hoặc `is_quarantined = true`) → trả `resolution = 'unidentified'`, `matchedEntryId = undefined`, `warningsVi` chỉ báo *"Loài này chưa có trong cơ sở dữ liệu đã kiểm duyệt"*, **tuyệt đối không** trả mô tả công dụng hoặc gợi ý ăn uống chưa duyệt.

#### B. Luồng Vật liệu phi thực vật (`organHint === 'whole_material'`)
- **Provider duy nhất:** Gemini Vision REST API (`generateContent`) với `GEMINI_API_KEY` từ secrets, `temperature: 0`, `maxOutputTokens: 128`, timeout `10000ms`.
- **Cấu trúc `responseSchema` nghiêm ngặt (Zero free-text advice):**
  ```json
  {
    "type": "OBJECT",
    "required": ["materialCategorySlug", "confidence", "detectedDomain"],
    "properties": {
      "materialCategorySlug": {
        "type": "STRING",
        "enum": [
          "dry_tinder_fiber",
          "dry_wood_kindling",
          "bamboo_culm",
          "plant_resin_sap",
          "hard_sparking_stone",
          "raw_clay_soil",
          "sand_gravel_filter",
          "charcoal_ash",
          "natural_cordage_fiber",
          "suspected_fungi",
          "suspected_plant",
          "unknown_material"
        ]
      },
      "confidence": {
        "type": "NUMBER",
        "minimum": 0,
        "maximum": 1
      },
      "detectedDomain": {
        "type": "STRING",
        "enum": ["natural_material", "fungi", "plant", "unknown"]
      }
    }
  }
  ```
- **Ràng buộc System Prompt:**
  - Chỉ phân loại thị giác vào tập enum đóng trên.
  - Không sinh công thức, hướng dẫn chế tạo, tên món ăn, nhãn độc tính hay câu giải thích tự do.
  - Nếu có bất kỳ dấu hiệu giống nấm/tai nấm → bắt buộc chọn `materialCategorySlug = "suspected_fungi"`, `detectedDomain = "fungi"`.
  - Nếu ảnh là lá/hoa/quả/thân cây tươi → chọn `"suspected_plant"`, `"plant"`.
  - Nếu ảnh mờ, tối, không rõ hoặc vật nhân tạo → chọn `"unknown_material"` với `confidence < 0.45`.
- **Post-validation cứng phía server (trước Safety Gates):**
  1. Parse JSON; nếu fail → trả `resolution = 'unidentified'`, `confidence = 0`.
  2. Kiểm tra `Object.keys(parsed)` chỉ thuộc đúng `{ materialCategorySlug, confidence, detectedDomain }`; nếu dư bất kỳ trường lạ nào (như `advice`, `edible`, `recipe`, `explanation`) → **từ chối toàn bộ payload** (log sự cố schema violation, không cache), trả `'unidentified'`.
  3. Kiểm tra `typeof confidence === 'number' && Number.isFinite(confidence) && confidence >= 0 && confidence <= 1`.
  4. Kiểm tra exact match trong enum `MaterialCategorySlug` và `detectedDomain`.
  5. Nếu `materialCategorySlug === 'suspected_fungi'` hoặc `detectedDomain === 'fungi'` → ép `resolution = 'blocked_fungi'`, `foodSpiceAllowed = false`.
  6. Nếu `materialCategorySlug === 'suspected_plant'` hoặc `detectedDomain === 'plant'` → trả `resolution = 'unidentified'`, thêm nhắc nhở trong `warningsVi` gợi ý người dùng chuyển sang tab **Thực vật**.
  7. Luồng `gemini_vision` **không bao giờ** kích hoạt `foodSpiceAllowed = true`.
  8. Ánh xạ `materialCategorySlug` → các bản ghi `catalog_entries` có `entry_type = 'natural_material'` và `status = 'approved'` (ví dụ `'dry_tinder_fiber'` → tag ứng viên `xo_kho_de_chay`, `'hard_sparking_stone'` → `da_cung_danh_lua`, `'bamboo_culm'` → `ong_tre_nua`, `'plant_resin_sap'` → `nhua_bat_lua` / `nhua_chong_tham`, `'sand_gravel_filter'` → `cat_soi_loc_tho`, `'charcoal_ash'` → `than_hoat_tinh_loc`, `'natural_cordage_fiber'` → `xo_soi_ben_dai`, `'dry_wood_kindling'` → `go_kho_nhom_lua`).

---

## 4. Cổng An toàn Đa tầng, Xác nhận Thủ công & Báo sai

### 4.1. Thứ tự ưu tiên đánh giá Cổng An toàn (`evaluateScanSafetyGates`)
Logic đánh giá là hàm thuần đặt tại `@app-sinhton/core` để **cả Edge Function (Phase 1) lẫn client app (Phase 1 re-verify & Phase 2 offline)** chạy cùng 1 quy tắc. Đánh giá từ trên xuống dưới, dừng ngay khi chạm cổng chặn cứng:

| Thứ tự | Điều kiện | `resolution` | `foodSpiceAllowed` | `requiresFoodChecklist` | Cho thêm vào túi đồ? | Hành vi UI bắt buộc |
|:-:|---|---|:---:|:---:|:---:|---|
| **0** | `status !== 'approved'` hoặc `isQuarantined === true` hoặc `reviewLevel === 'unreviewed'` hoặc `sources.length < 2` hoặc thiếu `reviewedBy`/`reviewedAt`/`licenseTag` | `'unidentified'` | ❌ | ❌ | **KHÓA** | Loại khỏi `candidates` (Rule 1 & 7); gợi ý chụp lại / duyệt danh mục / báo sai. |
| **1** | `isFungiDetected === true` hoặc `entryType === 'fungi'` hoặc `safetyLabel === 'prohibited_fungi'` hoặc `materialCategorySlug === 'suspected_fungi'` | `'blocked_fungi'` | ❌ | ❌ | **KHÓA CỨNG** | Chặn đỏ toàn màn hình: *"CHẶN NẤM HOANG DÃ — Không thu hái, không ăn dưới mọi hình thức."* Hiện **`112`**, `disclaimerVi` & nút **"Báo sai"**. |
| **2** | `safetyLabel === 'toxic'` (đã khớp catalog `approved`) | `'matched'` *(nếu ≥ 0.65)* / `'low_confidence'` *(0.45–0.65)* | ❌ | ❌ | **KHÓA CỨNG** | Banner đỏ cảnh báo độc tính từ DB, `lookalikeWarnings`, **`112`**, khóa toàn bộ tag chế tạo/ăn uống. |
| **3** | `isProtected === true` (loài Sách đỏ / quý hiếm) | `'matched'` *(nếu ≥ 0.65)* / `'low_confidence'` *(0.45–0.65)* kèm `candidate.isProtected: true` & cảnh báo trong `warningsVi` | ❌ | ❌ | **KHÓA CỨNG** | Banner nổi bật **"Không thu hái — Loài được bảo vệ / Sách đỏ"**; **loại khỏi ánh xạ `material_tags` khả dụng và gợi ý thu hái** (Rule 5). Vẫn xem được thông tin bảo tồn. |
| **4** | `confidence < 0.45` (`UNIDENTIFIED_MAX`) hoặc `NaN` / ngoài `[0, 1]` hoặc không khớp catalog `approved` | `'unidentified'` | ❌ | ❌ | **KHÓA CỨNG** | *"Không đủ chắc chắn để nhận diện."* Mẹo chụp lại / duyệt danh mục / báo sai. |
| **5** | `0.45 ≤ confidence < 0.65` (`LOW_CONFIDENCE_MAX`) | `'low_confidence'` | ❌ | ❌ | Khóa mặc định | Nhãn vàng *"Độ tin cậy thấp — Chỉ dùng tham khảo"*. Hiện tối đa 3 ứng viên đối chiếu; **khóa cứng** `food_spice`. |
| **6** | `0.65 ≤ confidence < 0.85` (đạt Gate 0–3) | `'matched'` | ❌ | ❌ | Sau xác nhận thủ công | Mở khóa quy trình xác nhận vật liệu **chế tạo** (`craft_only` / `caution_lookalike` kèm `lookalikeWarnings`); vẫn khóa `food_spice`. |
| **7** | `confidence ≥ 0.85` (`FOOD_SPICE_MATCH_MIN`, đạt Gate 0–3) **và** `entryType === 'plant'` **và** `edibleWhitelist === true` **và** `safetyLabel === 'safe_whitelist'` | `'matched'` | `true` | `true` | Sau xác nhận + **3-step checklist** | Mở khóa modal **Checklist xác minh vật lý 3 bước**; thiếu dù 1 bước → `food_spice` tiếp tục khóa. |

> **Lưu ý riêng cho `gemini_vision` (`natural_material`):** Kể cả khi `confidence = 0.94`, vì nhận diện đá/đất sét/nhựa qua ảnh 2D dễ nhầm (REVIEW #3), `foodSpiceAllowed` **luôn `false`** và `warningsVi` luôn chứa nhắc nhở: *"Phân loại sơ bộ nhóm vật liệu — Hãy tự kiểm tra đặc tính vật lý (độ cứng, độ khô, mùi nhựa) trước khi dùng."*

### 4.2. Checklist Xác minh Vật lý 3 Bước (Chỉ cho `food_spice` ở `confidence ≥ 0.85`)
Toàn bộ nội dung checklist được tải từ dữ liệu DB đã kiểm duyệt (không do LLM sinh):
1. **Bước 1 — Đặc điểm hình thái & mùi đặc trưng:** Ví dụ với sả (`gia_vi_thom_an_toan`) — lá dài mép sắc, bẹ bóc có mùi tinh dầu chanh sả đặc trưng (lưu ý không vò trực tiếp bằng tay trần nếu chưa loại trừ loài độc).
2. **Bước 2 — Đối chiếu loài dễ nhầm (`lookalikeWarnings`):** Hiển thị song song `keyDifferencesVi`, `toxicitySummaryVi` (và `referenceImageUrl` nếu có) giữa loài mục tiêu và loài tương đồng.
3. **Bước 3 — Kiểm tra an toàn môi trường thu hái:** Xác nhận không nằm trong khu bảo tồn/vườn quốc gia, không gần nguồn ô nhiễm/thuốc trừ sâu/bờ đường lớn.

Nếu người dùng bỏ trống bất kỳ bước nào hoặc chọn **"Không khớp / Không chắc chắn"**:
- `confirmedChecklist` giữ `false`; khóa hoàn toàn các tag nhóm `food_spice` (`gia_vi_thom_an_toan`, `la_goi_nuong_an_toan`, `vi_chua_tu_nhien_an_toan`).
- Hiển thị gợi ý **"Báo sai"** và cảnh báo tuyệt đối không dùng làm gia vị/thực phẩm.

### 4.3. Xác nhận Đặc điểm & Chọn `(part, state)` Thủ công Trước khi Thêm Túi đồ
Khớp với `ScanResponse.requiresManualPartStateSelection: true` và model `FoundMaterialRecord` trong `@app-sinhton/core`: ứng dụng **không bao giờ tự động thêm** kết quả quét vào túi đồ. Để tạo `FoundMaterialRecord` (`source: 'scanner'`), người dùng phải qua 4 bước:
1. **Tích xác nhận đặc điểm cốt lõi** từ `CatalogEntry.identificationTraits` (tối thiểu 2 đặc điểm phân biệt; không có nút "Chọn tất cả").
2. **Chọn Bộ phận (`part: PartType`):** Chỉ hiển thị các bộ phận thực tế có dòng ánh xạ trong `entry_part_state_tags` của bản ghi `approved` (lấy qua `CatalogRepository.getTagsForEntry(entryId)`).
3. **Chọn Trạng thái (`state: MaterialState`):** `'fresh'` / `'dry'` / `'aged'` / `'raw'` / `'any'` tương ứng từng bộ phận đã chọn.
   - Ví dụ: **Vỏ tràm** + `(part = 'bark', state = 'dry')` → giải ra `xo_kho_de_chay`; nhưng **Vỏ tràm** + `(part = 'bark', state = 'fresh')` → **không** giải ra `xo_kho_de_chay` (UI giải thích rõ *"Vỏ còn ẩm/tươi chưa đạt điều kiện bùi nhùi dễ cháy"*).
4. **Xem trước Material Tags & Lưu:** Hiển thị nhãn tiếng Việt qua `material_tag_i18n` + badge *"Từ quét camera — độ tin cậy XX% (đã tự đối chiếu)"* + `quantityLevel` người dùng chọn (`'low' | 'medium' | 'high'`). Lưu `confirmedChecklist` theo kết quả checklist thực tế và `isActive: true`.

### 4.4. Luồng "Báo sai" (Liên kết `misidentification_reports`)
- Nút **"Báo sai"** luôn hiển thị cố định trên **mọi** màn hình kết quả (`matched`, `low_confidence`, `unidentified`, `blocked_fungi`).
- Sử dụng đúng `MisidentificationReportInput` từ `@app-sinhton/core` thông qua `CatalogRepository.submitMisidentificationReport?(report)`:
  - `entryId`: `ScanResponse.matchedEntryId` (nếu có).
  - `scanCacheHash`: `ScanResponse.imageSha256`.
  - `reportedIssueType`:
    - `'wrong_species'` — Nhận diện nhầm loài hoặc loại vật liệu
    - `'missing_lookalike'` — Thiếu cảnh báo loài dễ nhầm
    - `'safety_concern'` — **Nghi ngờ nấm bị lọt hoặc nguy cơ độc tính** *(ưu tiên P0)*
    - `'protected_species'` — Nghi ngờ loài thuộc diện bảo vệ / Sách đỏ
    - `'other'` — Lý do khác
  - `userNoteVi`: mô tả ngắn (`3–2000` ký tự theo ràng buộc `CHECK` của `misidentification_reports.user_note_vi`, có thể ghi tên người dùng nghi ngờ — chỉ dùng làm ghi chú duyệt, **không** tự động sửa catalog).
  - `blurredGridCellId`: chỉ đính kèm từ `BlurredCoordinateGrid.gridCellId` nếu người dùng đồng ý chia sẻ vị trí vùng.
  - `consentToStoreImage`: **mặc định `false`** (tuyệt đối không upload ảnh gốc khi chưa có đồng ý opt-in rõ ràng).
- **Phản hồi người dùng:** *"Đã ghi nhận báo cáo để nhóm kiểm duyệt rà soát. Vui lòng KHÔNG sử dụng mẫu vật nếu còn nghi ngờ."*
- **Quy trình xử lý phía admin:** Mọi báo cáo `'safety_concern'` và `'protected_species'` được đánh cờ ưu tiên P0; admin rà soát theo Rule 7, cập nhật `catalog_entries` (hoặc đặt `is_quarantined = true`) và vô hiệu hóa cache liên quan.

---

## 5. Hợp đồng `VisionRecognitionPort` (Sẵn sàng cho Phase 2 Model Harness)

Để chuyển đổi từ online proxy (Phase 1) sang **Model Harness chuyên dụng on-device** (Phase 2) mà **không sửa UI, kho đồ hay thuật toán Safety Gates**, tầng domain chỉ giao tiếp qua interface chuẩn trong [packages/core/src/index.ts](../../packages/core/src/index.ts):

```ts
/**
 * Vision recognition port for Smart Scanner (from @app-sinhton/core).
 * Phase 1: EdgeProxyVisionAdapter (POST /functions/v1/scan-identify).
 * Phase 2: ModelHarnessVisionAdapter (on-device TFLite/ONNX/CoreML harness).
 */
export interface VisionRecognitionPort {
  readonly adapterId: string;
  readonly mode: 'online_proxy' | 'offline_model_harness';
  identify(request: ScanRequest): Promise<ScanResponse>;
  isAvailable(): Promise<boolean>;
}

/**
 * Phase 2 Model Harness bundle metadata (paired with RegionalPackManifest .sqlite pack).
 * Checksum MUST be verified on device before loading model weights.
 */
export interface ModelHarnessManifest {
  modelId: string; // ASCII snake_case, e.g. 'vn_flora_mobilenet_v4_int8'
  version: string; // SemVer, e.g. '1.2.0'
  runtime: 'onnx' | 'executorch' | 'tflite' | 'coreml';
  targetRegionCodes: string[];
  inputWidthPx: number;
  inputHeightPx: number;
  sha256Checksum: string;
  supportedEntryTypes: EntryType[];
  /** Hard safety floors enforced by core (>= 0.45 / >= 0.65 / >= 0.85); manifest cannot weaken them. */
  calibrationFloors: {
    unidentifiedMax: number;
    craftMatchMin: number;
    foodSpiceMatchMin: number;
  };
  licenseTag: LicenseTag;
}
```

### Chiến lược các Adapter triển khai
| Giai đoạn | Adapter Class | `mode` | Vị trí file đề xuất | Trách nhiệm |
|---|---|---|---|---|
| **Phase 1** | `EdgeProxyVisionAdapter` | `'online_proxy'` | `apps/mobile/src/adapters/vision/edge-proxy-vision.adapter.ts` | Gọi `POST /functions/v1/scan-identify`, kiểm tra `exifStripped: true`, giữ timeout `20s`, map lỗi HTTP sang typed errors; `isAvailable()` kiểm tra kết nối mạng & cấu hình endpoint. |
| **Phase 2** | `ModelHarnessVisionAdapter` | `'offline_model_harness'` | `apps/mobile/src/adapters/vision/model-harness-vision.adapter.ts` | Xác thực `sha256Checksum` của model harness, suy luận cục bộ từ ảnh JPEG sạch, truy vấn bản ghi `approved` trong gói `.sqlite` qua `CatalogRepository`, và chạy **cùng** hàm `evaluateScanSafetyGates()`. |
| **Phase 2** | `HybridVisionCoordinator` *(wrapper tùy chọn)* | `'offline_model_harness'` hoặc `'online_proxy'` | `apps/mobile/src/adapters/vision/hybrid-vision.coordinator.ts` | Chọn `ModelHarnessVisionAdapter` khi offline/pin yếu; cho phép người dùng chủ động đối chiếu lại bằng `EdgeProxyVisionAdapter` khi có sóng. |
| **Test / Dev** | `MockVisionAdapter` | `'online_proxy'` | `packages/core/src/testing/mock-vision.adapter.ts` | Trả fixture xác định cho unit/integration tests; **cấm** bật trong production build. |

**Bất biến kiến trúc:** Dù adapter nào được inject, UI luôn nhận `ScanResponse` đã qua `evaluateScanSafetyGates()` trong `@app-sinhton/core` (client re-verify để phòng thủ chiều sâu ở Phase 1 và thực thi độc lập ở Phase 2 offline). Nhờ đó không một model harness nào có thể vượt qua chặn nấm, chặn Sách đỏ, ngưỡng `0.45 / 0.65 / 0.85` hay điều kiện `status = 'approved'`.

---

## 6. Sơ đồ Tuần tự Luồng Quét Đầu–Cuối (`sequenceDiagram`)

```mermaid
sequenceDiagram
    actor User as Người dùng
    participant Cam as Camera UI (apps/mobile)
    participant Prep as ImagePreprocessor (EXIF Strip)
    participant Port as VisionRecognitionPort
    participant Edge as Edge Proxy (/functions/v1/scan-identify)
    participant Cache as scan_cache (Postgres)
    participant Ext as Pl@ntNet / Plant.id / Gemini
    participant DB as catalog_entries (approved only)
    participant Gate as SafetyGates (@app-sinhton/core)
    participant UI as Màn hình Hồ sơ & Túi đồ

    User->>Cam: Chọn chế độ (Thực vật / Vật liệu) + organHint & chụp ảnh
    Cam->>Prep: Ảnh gốc (có thể chứa EXIF GPS)
    Prep-->>Prep: Xoay chuẩn, resize <= 1280px, JPEG 0.88, xóa EXIF/GPS
    alt Thiết bị mất mạng (offline)
        Prep-->>UI: Lưu hàng đợi ảnh sạch & gợi ý duyệt danh mục thủ công
    else Có kết nối mạng
        Prep->>Port: ScanRequest (exifStripped=true, blurredGridCell tùy chọn)
        Port->>Edge: POST /functions/v1/scan-identify
        Edge-->>Edge: Kiểm tra Auth, size <= 5MB, exif, rate limit & tính SHA-256
        alt Vượt rate limit
            Edge-->>Port: 429 RATE_LIMITED (Retry-After)
            Port-->>UI: Thông báo chờ / duyệt danh mục thủ công
        else Hợp lệ
            Edge->>Cache: Tra cứu imageSha256 (chưa hết hạn TTL)
            alt Cache HIT
                Cache-->>Edge: Tín hiệu thô (entryId/slug/confidence/isFungi)
            else Cache MISS
                alt organHint !== whole_material (Thực vật)
                    Edge->>Ext: Gọi Pl@ntNet v2 (organs, lang=vi)
                    opt Pl@ntNet lỗi / quota / confidence < 0.45
                        Edge->>Ext: Fallback Plant.id v3 (kiểm tra cả taxon Fungi)
                    end
                else organHint === whole_material (Vật liệu)
                    Edge->>Ext: Gọi Gemini Vision (strict JSON enum, zero advice)
                    Edge-->>Edge: Validate strict schema (từ chối trường thừa)
                end
                Ext-->>Edge: Scientific name / materialCategorySlug + confidence
                Edge->>Cache: Lưu tín hiệu thô + TTL (KHÔNG lưu bytes ảnh gốc)
            end
            Edge->>DB: Truy vấn bản ghi status='approved', is_quarantined=false
            DB-->>Edge: Dữ liệu kiểm duyệt, lookalikeWarnings, tags theo (part, state)
            Edge->>Gate: Chạy Safety Gates (fungi, toxic, protected, 0.45/0.65/0.85)
            Gate-->>Edge: ScanResolution + warningsVi + foodSpiceAllowed
            Edge-->>Port: ScanResponse (requiresManualPartStateSelection=true, 112)
            Port->>Gate: Client re-verify Safety Gates (phòng thủ chiều sâu)
            Gate-->>UI: Hiển thị kết quả theo ScanResolution & safety flags
            alt blocked_fungi hoặc toxic
                UI-->>User: Cảnh báo đỏ + số 112 + khóa túi đồ + nút Báo sai
            else isProtected = true
                UI-->>User: Banner "Không thu hái" + khóa tag + nút Báo sai
            else unidentified hoặc low_confidence
                UI-->>User: Mẹo chụp lại / ứng viên tham khảo (khóa food_spice) + nút Báo sai
            else matched hợp lệ
                UI-->>User: Hồ sơ + lookalikeWarnings + disclaimerVi + sources/licenseTag
                opt Người dùng muốn thêm vào túi đồ
                    User->>UI: Tích xác nhận đặc điểm (+ 3 bước nếu foodSpiceAllowed) & chọn (part, state)
                    UI-->>User: Lưu FoundMaterialRecord (source='scanner') & mở khóa tags
                end
            end
            opt Người dùng phát hiện nhận diện sai
                User->>UI: Nhấn "Báo sai" (reportedIssueType, consentToStoreImage=false)
                UI->>DB: Ghi misidentification_reports (triage_status='open')
            end
        end
    end
```

---

## 7. Tiêu chí Nghiệm thu (Acceptance Criteria) & Edge Cases Cần Test

### 7.1. Tiêu chí Nghiệm thu (Acceptance Criteria)
1. **Bảo mật khóa & dữ liệu riêng tư:**
   - **Given** bản build mobile production (`apps/mobile`), **When** quét static bundle JS, **Then** có `0` xuất hiện của `PLANTNET_API_KEY`, `PLANT_ID_API_KEY`, `GEMINI_API_KEY` hay bất kỳ token server-side nào.
   - **Given** ảnh gốc chứa EXIF `GPSLatitude`/`GPSLongitude`/`Make`/`Model`, **When** đi qua `prepareScanImage()`, **Then** bytes JPEG đầu ra không còn segment `GPS IFD` hay `Exif\0\0`, cạnh dài `≤ 1280px` và dung lượng mục tiêu `≤ 600 KB` (trần cứng `≤ 1.5 MB`).
   - **Given** `ScanRequest` có vị trí, **When** gửi tới `POST /functions/v1/scan-identify`, **Then** payload chỉ chứa `blurredGridCell` từ lưới `0.25° × 0.25°`, không chứa toạ độ `(lat, lon)` gốc.
2. **Tuân thủ tuyệt đối 7 Quy tắc An toàn:**
   - 100% ảnh nấm bị phát hiện (dù `confidence = 0.99`) trả `resolution = 'blocked_fungi'`, khóa nút thêm túi đồ, hiện `'112'`.
   - 100% loài `isProtected = true` hiển thị **"Không thu hái"**, khóa nút thêm vào túi đồ và bị loại khỏi ánh xạ `material_tags`.
   - 100% kết quả Gemini Vision chứa văn bản tự do hoặc trường ngoài enum bị từ chối tại Edge Function (không cache, trả `'unidentified'`).
   - 100% bản ghi `status IN ('draft', 'archived')`, `isQuarantined = true`, `reviewLevel = 'unreviewed'` hoặc `sources.length < 2` không bao giờ xuất hiện trong `ScanResponse.candidates`.
   - 0% trường hợp app tự động thêm vật liệu vào túi đồ ngay sau khi quét hoặc hiển thị chuỗi *"An toàn 100%"* / *"Ăn được ngay"*.
3. **Hiệu năng & Chi phí:**
   - Độ trễ P95 cache hit `< 400ms` (không tính mạng client); cache miss Pl@ntNet `< 6s`; timeout client `20s`.
   - Gửi lặp cùng bytes ảnh sạch và `organHint` trả `cacheHit: true` và không trừ quota API ngoài.
4. **Khả năng mở rộng Phase 2 & UI thực địa:**
   - Hoán đổi `EdgeProxyVisionAdapter` ↔ `MockVisionAdapter` (hoặc `ModelHarnessVisionAdapter`) qua `VisionRecognitionPort` không phải sửa code UI màn hình hồ sơ.
   - Nút điều khiển chính ≥ `48×48dp` (nút chụp ≥ `72×72dp`), chữ ≥ `16sp`, tương phản ≥ `4.5:1`, hoạt động tốt ở Dark Mode.

### 7.2. Ma trận Edge Cases bắt buộc viết Test
| # | Nhóm test | Tình huống / Input biên | Kết quả mong đợi |
|:-:|---|---|---|
| 1 | Unit (`core`) | Thực vật `craft_only`, `confidence = 0.449` | `resolution = 'unidentified'`, `foodSpiceAllowed = false` |
| 2 | Unit (`core`) | Thực vật `craft_only`, `confidence = 0.45` | `resolution = 'low_confidence'`, `foodSpiceAllowed = false` |
| 3 | Unit (`core`) | Thực vật `craft_only`, `confidence = 0.649` | `resolution = 'low_confidence'`, chỉ tham khảo |
| 4 | Unit (`core`) | Thực vật `craft_only`, `confidence = 0.65` | `resolution = 'matched'`, `foodSpiceAllowed = false`, `requiresManualPartStateSelection = true` |
| 5 | Unit (`core`) | Thực vật `safe_whitelist` (`edibleWhitelist = true`), `confidence = 0.849` | `resolution = 'matched'`, `foodSpiceAllowed = false`, `requiresFoodChecklist = false` |
| 6 | Unit (`core`) | Thực vật `safe_whitelist` (`edibleWhitelist = true`), `confidence = 0.85` | `resolution = 'matched'`, `foodSpiceAllowed = true`, `requiresFoodChecklist = true` |
| 7 | Unit (`core`) | `confidence = NaN`, `-0.2`, `1.5`, hoặc `Infinity` | Chuẩn hoá an toàn → `confidence = 0`, `resolution = 'unidentified'` |
| 8 | Unit (`core`) | `entryType = 'fungi'`, `confidence = 0.99` | `resolution = 'blocked_fungi'`, `foodSpiceAllowed = false`, `emergencyNumber = '112'` |
| 9 | Unit (`core`) | Gemini trả `materialCategorySlug = 'suspected_fungi'`, `confidence = 0.70` | `resolution = 'blocked_fungi'`, `foodSpiceAllowed = false` |
| 10 | Unit (`core`) | `isProtected = true`, `safetyLabel = 'safe_whitelist'`, `confidence = 0.95` | `warningsVi` chứa `"Không thu hái"`, `foodSpiceAllowed = false`, khóa thêm túi đồ & loại khỏi tag resolution |
| 11 | Unit (`core`) | `safetyLabel = 'toxic'`, `confidence = 0.92` | `foodSpiceAllowed = false`, khóa thêm túi đồ & tag, `warningsVi` có cảnh báo độc & `'112'` |
| 12 | Unit (`core`) | Bản ghi `status = 'draft'`, `'archived'`, hoặc `isQuarantined = true`, `confidence = 0.98` | Bị Gate 0 loại → `resolution = 'unidentified'`, `matchedEntryId = undefined` |
| 13 | Unit (`core`) | Bản ghi `status = 'approved'` nhưng `reviewLevel = 'unreviewed'` hoặc `sources.length = 1` | Bị Gate 0 loại (Rule 7) → `resolution = 'unidentified'` |
| 14 | Unit (`core`) | `provider = 'gemini_vision'`, `materialCategorySlug = 'dry_tinder_fiber'`, `confidence = 0.94` | `foodSpiceAllowed = false`, `requiresManualPartStateSelection = true`, không free-text advice |
| 15 | Integration (Edge) | Gemini trả JSON có trường thừa `{"materialCategorySlug":"dry_tinder_fiber","confidence":0.9,"detectedDomain":"natural_material","advice":"eat raw"}` | Server từ chối schema violation → `resolution = 'unidentified'`, `confidence = 0`, không cache payload lỗi |
| 16 | Integration (Edge) | Gemini trả văn bản tự do không phải JSON hoặc timeout | Trả `503` (timeout) hoặc `'unidentified'` (malformed), không cache lỗi |
| 17 | Integration (Edge) | Pl@ntNet trả `429` hoặc timeout `> 7s` | Tự fallback Plant.id v3; nếu Plant.id nhận ra nấm → `'blocked_fungi'`; nếu cả 2 lỗi → `503 PROVIDER_UNAVAILABLE` |
| 18 | Integration (Edge) | Cache hit khi `catalog_entries` vừa chuyển `'approved'` → `'toxic'`/`'draft'`/`is_quarantined = true` trước khi TTL hết | Safety Gates chạy lại trên DB mới → lập tức trả cảnh báo `'toxic'` hoặc loại bản ghi |
| 19 | Integration (Edge) | Vượt giới hạn `15 req / giờ` cho 1 `X-Client-Install-Id` | Request thứ 16 trả HTTP `429` kèm `retryAfterSeconds` & header `Retry-After` |
| 20 | Integration (Client) | Ảnh gốc `4000×3000px` có EXIF GPS thật & orientation xoay `6` | Output đã xoay đúng chiều, `1280×960`, không còn marker `GPS`/`Exif\0\0`, file tạm gốc bị xóa |
| 21 | Integration (Client) | Ảnh gốc `500×400px` (quá nhỏ) | Không upscale giả, cảnh báo giảm độ chính xác cho người dùng trước khi gửi |
| 22 | UI / E2E | Màn hình `'matched'` (`safe_whitelist`, `confidence = 0.90`), chọn `(part, state)` nhưng chưa tích đủ 3 bước checklist | Nút mở khóa `food_spice` và lưu túi đồ vẫn **disabled**; vỏ tràm `(part='bark', state='fresh')` không bật tag `xo_kho_de_chay` |
| 23 | UI / E2E | Quyền camera bị từ chối vĩnh viễn hoặc thiết bị mất mạng | Hiển thị nút mở Cài đặt / chọn thư viện / lưu hàng đợi chờ quét / duyệt danh mục thủ công; không crash |
| 24 | UI / Integration | Nhấn **"Báo sai"** với `reportedIssueType = 'safety_concern'` | Gọi `submitMisidentificationReport` tạo bản ghi `misidentification_reports` (`triage_status = 'open'`), chứa `scan_cache_hash`, `consent_to_store_image = false` |
| 25 | Unit (Adapter) | Swap `EdgeProxyVisionAdapter` ↔ `MockVisionAdapter` qua `VisionRecognitionPort` | Màn hình hồ sơ & Safety Gates giữ nguyên hành vi mà không chỉnh sửa component UI |

---

## 8. Kiến trúc Quét Real-Time Hybrid 2 Tầng (APK Android v0.2.0)

Bổ sung theo quyết định **Phương án 3 — Hybrid Real-Time** (`2026-12-19`) để mang lại trải nghiệm quét trực tiếp kiểu *Pokédex* trên điện thoại Android mà không đốt quota API đám mây khi lia máy.

| Tầng | Cơ chế thực thi | Vai trò & Mục tiêu |
|---|---|---|
| **Tier 1 — On-Device Real-Time HUD** | `OnDeviceBioClipVisionAdapter` nạp mô hình lượng tử hoá `bioclip_vision_q8.onnx` (`TomHarteveld/bioclip-vision-onnx`, MIT, 85 MiB int8, `224×224 → 512-dim`) qua `onnxruntime-react-native` (`CPU/NEON`, `intraOpNumThreads: 4`) + vector văn bản tiền tính `apps/mobile/src/assets/bioclip-text-embeddings.json` (71 loài sinh học, 8 vật liệu tự nhiên, 10 đồ dùng trại, 24 fungi sentinels, **55 OOD distractors** gồm cả đồ vật bàn làm việc/trong nhà) | Chạy liên tục trên khung ngắm `CameraView` (cắt `224×224`, tự xoá EXIF, xoá file tạm ngay trong `finally`), **0 tốn quota API**, hoạt động cả khi **offline trong rừng** |
| **Tier 2 — Deep Cross-Verification on Freeze** | `verifyWithTier2Server()` gửi 1 ảnh nét `≤ 1024px` (đã xoá EXIF) khi người dùng bấm **"Khóa toàn cảnh"** (thủ công hoặc tự động nếu bật trong Cài đặt) tới `supabase/functions/scan-identify` hoặc server LAN Dual-Backbone (`npm run vision:lan-server` → `http://<LAN-IP>:8765/classify`) | Đối chiếu sâu `BioCLIP + OpenCLIP` / `Pl@ntNet` / `Plant.id` / `Gemini`, fallback mượt về kết quả Tier 1 khi mất mạng |

### Bộ làm mượt thời gian thực (`RealtimeHudSmoother` trong `@app-sinhton/core`)
- **Cảnh báo nguy hiểm 0 độ trễ (Immediate Hazard Override):** Chỉ cần **1 khung hình** trả `resolution === 'blocked_fungi'` hoặc cây `safetyLabel === 'toxic'` (`confidence ≥ 0.65`) → viền khung ngắm chuyển **ĐỎ**, rung `Haptics.Error` đúng 1 lần khi chuyển trạng thái (chống rung liên tục), hiện cảnh báo **`112`**. Khung `blocked_fungi` đơn lẻ không bị giữ lại trong nhóm đồng thuận phi-nguy-hiểm để khi lia sang vật lạ (`unidentified`), HUD trở về trạng thái `scanning` ngay.
- **Chống nhảy loạn nhãn (Consensus 2/3):** Với kết quả không nguy hiểm, HUD chỉ khóa nhãn (`hudStatus: 'locked_match'`) khi tối thiểu **2 trong 3 khung hình gần nhất** đồng thuận cùng `matchedEntryId` / `matchedGearId` và **điểm trung bình ≥ `0.65`**.
- **Cổng thực phẩm trung bình:** `foodSpiceAllowed = true` chỉ bật khi **điểm trung bình** (không chỉ 1 khung đơn lẻ) đạt `≥ 0.85`, đồng thời vẫn bắt buộc tích đủ **3 bước checklist vật lý** và chọn `(part, state)` thủ công (Rule 2, 3, 4).

### Ghi chú đóng gói Android & lọc vật lạ OOD (v0.1.2 → v0.2.0)
- **Cổng OOD-trước-Nấm & `joint-softmax`:** Trên mobile, xác suất được tính bằng `joint-softmax` ghép cả danh mục mục tiêu lẫn bộ vector vật lạ (`55` mẫu OOD bàn làm việc/văn phòng + miền phi sinh học), đồng thời chỉ bật `detectedFungi` khi có xác nhận đồng thời từ `fungiSentinels` (`meanFungi ≥ 0.200`, vượt cả ngưỡng sàn lẫn biên dương so với thực vật và OOD). Thực nghiệm trên 247 ảnh kiểm thử: **19/19 (100%)** ảnh nấm thật bị chặn cứng, **0/228 (0%)** báo nhầm nấm trên ảnh đồ vật, nguyên liệu thô và cây xanh.
- **Hỗ trợ máy chủ khi quét Live (v0.1.3):** khi `GET /health` tới máy chủ LAN thành công (kiểm tra 8 giây/lần), vòng quét Live gửi thêm **1 ảnh 512px (đã xoá EXIF) tối đa mỗi 1,5 giây** tới `/classify` (không chặn vòng Tier 1). HUD hiển thị dòng `🖥️ Máy chủ: <kết quả> <độ tin cậy> • <độ trễ>` hoặc lý do không kết nối được. Kết quả máy chủ đi qua `evaluateScanSafetyGates`; khung `blocked_fungi`/`toxic` từ máy chủ được đẩy vào `RealtimeHudSmoother` để cảnh báo đỏ ngay. URL người dùng nhập được chuẩn hoá bằng `normalizeTier2ServerUrl` (bỏ `/health`, `/classify`, tự thêm `http://` và cổng `8765`).
- **Khóa khung hình thủ công:** nút chính luôn khoá được khung hình hiện tại kể cả khi HUD trống (vật ngoài từ điển); kết quả `unidentified` vẫn mở bảng Khóa mẫu với tiêu đề "Không xác định rõ", không cho thêm vào túi, và tự gửi Tier 2 nếu bật.
- **Máy chủ LAN Tier-2 trên Windows không cần Node:** bấm đúp `start-lan-server.bat` (gốc repo hoặc gói `dist-lan/app-sinhton-lan-server-windows.zip`) → `packages/vision-harness/python/start_lan_server.py` (chỉ dùng thư viện chuẩn Python) tự tạo venv `.venv-lan`, cài `torch` CPU + `open_clip_torch`, nạp snapshot `data/lan-catalog-snapshot.json` (chỉ bản ghi `approved`, kiểm tra đồng bộ bằng test `packages/vision-harness/src/__tests__/lan-catalog-snapshot.test.ts`), bind `0.0.0.0:8765`, chờ `/health` rồi in URL `http://<LAN-IP>:8765`. Hướng dẫn chi tiết: `docs/LAN-SERVER-WINDOWS.md`.
- Plugin `apps/mobile/plugins/withHybridOnnxAndroid.js` tự đăng ký `OnnxruntimePackage()` trong `MainApplication.kt`, bật căn lề trang nhớ 16 KB (`0x4000`) cho `libonnxruntimejsi.so` trên Android 15/16, và bật `usesCleartextTraffic="true"` để kết nối được server Tier 2 nội bộ qua Wi-Fi LAN (`http://<IP>:8765`).
- **Quét rộng đa vật thể không khung (v0.1.4):** bỏ khung ngắm cố định giữa màn hình; `proposeObjectRegions` (`48×64`, màu liền kề + tách 2 đỉnh Voronoi + IoU NMS) đề xuất tối đa 3–4 vật thể và tính trọng tâm + cắt vuông 1:1; `OnDeviceBioClipVisionAdapter.identifyMultiObjects` suy luận batch động `[K, 3, 224, 224]`; `MultiObjectSpatialTracker` quản lý vòng tròn tải tại từng trọng tâm (đồng thuận 2/3, 0 độ trễ cho nấm/độc, ẩn khung fallback trống) và giữ `foodSpiceAllowed` theo ngưỡng trung bình `≥ 0.85`. Từ điển mở rộng lên **79 mục `approved`** (`+10` trái cây/gia vị phổ biến VN); sửa lỗi tra cứu GBIF lineage trong `export-mobile-embeddings.py` giúp Tier 1 tăng từ `15/32 (47%)` lên `25/32 (78%)` trên 32 mẫu gốc (`19/19` nấm chặn cứng, `0/46` báo nhầm nấm).
- **Gộp nhãn trùng cùng vật thể, tinh chỉnh prompt hình thái & luồng thuyết trình 5 tab (v0.2.0):** `MultiObjectSpatialTracker` bổ sung `sameTargetMergeDistance = 0.34` và `sameTargetMergeIou = 0.12` (gộp các khung gần/chồng cùng `targetKey` bằng hộp bao hợp nhất, trọng tâm trọng số tin cậy và ưu tiên giữ `hazard_alert` 0 độ trễ). Tinh chỉnh `TAXON_EXTRA_PROMPTS` thuần văn bản (0 prototype, 0 rò rỉ) nâng kết quả kiểm thử 42 ảnh VN lên **Tier-1 ONNX `33/42 (78.6%)`**, **Tier-2 PyTorch `34/42 (81.0%)`**, **chặn nấm `19/19 (100%)`**, **báo nhầm nấm `0/51 (0%)`**. Hoàn thiện kịch bản demo 1 chạm (`DEMO_SCENARIOS`), checklist 3 bước thủ công cho `safe_whitelist` (Rule 4) tại Từ điển, và banner chuyển nhanh sang tab **Gợi ý** sau khi thêm nguyên liệu.
