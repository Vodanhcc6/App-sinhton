# 07 — Lộ trình Gói Offline & Model Harness (Phase 2), Hệ thống UX Thực địa & Chiến lược CI/QA

| Thuộc tính | Giá trị |
| :--- | :--- |
| **Mã tài liệu** | `SPEC-07` |
| **Phiên bản** | `1.0.0` |
| **Trạng thái** | Thiết kế chuẩn — Sẵn sàng triển khai |
| **Phân hệ sở hữu** | `packages/core/` (`@app-sinhton/core`), `apps/mobile/` (`@app-sinhton/mobile`), `.github/workflows/` |
| **Tài liệu liên quan** | [AGENTS.md](../../AGENTS.md), [CONTEXT.md](../CONTEXT.md), [REVIEW.md](../REVIEW.md), [TECH_EVALUATION.md](../TECH_EVALUATION.md), `00`–`06` |

> **Lưu ý phạm vi:** Tài liệu này là **bản thiết kế chuẩn (blueprint)** cho lộ trình chuyển đổi Phase 1 → Phase 2, hệ thống UX thực địa, và hạ tầng kiểm thử/CI/CD. Các tệp workflow (`.github/workflows/ci.yml`), script kiểm toán (`seed-audit`), cấu hình `eas.json`, và adapter SQLite/ML on-device sẽ được triển khai ở các PR khởi tạo code và Phase 2 tiếp theo.

---

## 1. Mục tiêu, Phạm vi & Ràng buộc An toàn

### 1.1. Mục tiêu phân hệ
1. **Chuyển đổi Phase 1 → Phase 2 không viết lại UI/Domain:** Khóa chặt hợp đồng `CatalogRepository`, `VisionRecognitionPort`, và `RegionalPackManifest` để ứng dụng chuyển mượt từ mô hình online-first (Demo đồ án) sang gói dữ liệu vùng `.sqlite` ngoại tuyến + **Model Harness chuyên dụng** on-device.
2. **Đảm bảo trải nghiệm thực địa an toàn ngoài trời:** Thiết lập hệ thống thiết kế độ tương phản cao (`≥ 7:1` — WCAG AAA), hỗ trợ điều hướng một tay ở vùng ngón cái dưới, bảng màu an toàn ngữ nghĩa đa kênh (không phụ thuộc màu sắc), và nút gọi khẩn cấp `112`.
3. **Khoá chất lượng bằng kiểm thử tự động & CI/CD thực dụng:** Đảm bảo 7 quy tắc an toàn bất biến, thuật toán khớp/xếp hạng, làm mờ GPS và dữ liệu seed `status = 'approved'` được kiểm chứng lặp lại trên mọi Pull Request với chi phí CI thấp, phù hợp nhóm làm đồ án môn học.

### 1.2. So sánh Phạm vi Phase 1 vs Phase 2

| Hạng mục | Phase 1 (Demo đồ án — Online-first) | Phase 2 (Sau Demo — Offline & Thương mại hoá) |
| :--- | :--- | :--- |
| **Nguồn dữ liệu catalog** | Supabase Postgres (`status = 'approved'` qua RLS) + cache nhẹ cục bộ | Gói vùng `.sqlite` có `version` + `sha256_checksum` (cập nhật delta, rollback an toàn) |
| **Nhận diện hình ảnh** | Edge Function `POST /functions/v1/scan-identify` (Pl@ntNet / Plant.id / Gemini Vision) | **Model Harness chuyên dụng** on-device (`TFLite` / `ONNX Runtime` / `CoreML`) + fallback online khi có sóng |
| **Khi mất sóng** | Tra cứu cache lịch sử/túi đồ; xếp ảnh vào hàng đợi chờ mạng | Tra cứu đầy đủ theo vùng + gợi ý công thức + nhận diện on-device sau khi vượt Eval Gate |
| **Kiểm duyệt & giấy phép** | `review_level = 'peer_reviewed'`, đối chiếu `≥ 2` nguồn, gắn `license_tag` | Bổ sung `expert_verified`, kiểm toán thay thế bản ghi `CC-BY-NC` / `academic-only` khi thương mại hoá |
| **UI & Domain Engine** | `apps/mobile` + `@app-sinhton/core` | **Giữ nguyên 100%** UI, Matching/Ranking Engine và 7 Safety Gates |

### 1.3. Ánh xạ 7 Quy tắc An toàn Bất biến sang Offline, UX & QA

| # | Quy tắc bất biến | Ràng buộc tại Phase 2 (Offline / Model Harness) | Ràng buộc tại UX Thực địa & CI/QA |
| :---: | :--- | :--- | :--- |
| **1** | Không dùng LLM sinh công thức/ăn uống/độc tính; chỉ phục vụ `status = 'approved'` | Gói `.sqlite` chỉ đóng gói bản ghi `status = 'approved'`; kiểm chứng lại ngay trước khi swap gói | `seed-audit` chặn bản ghi `draft`/`archived` lọt vào bundle phát hành; unit test `SR-01` |
| **2** | Vision chỉ trả ID/category + `confidence`; ngưỡng `0.45 / 0.65 / 0.85` | Model Harness phải hiệu chuẩn `confidence` (Temperature Scaling) trước khi đi qua cùng cổng `0.45 / 0.65 / 0.85` | Nhãn tin cậy hiển thị rõ bằng chữ + màu + icon; unit test `SR-02` |
| **3** | `food_spice` theo strict `edible_whitelist = true`; **chặn nấm hoang dã** | Cấm đóng gói nấm có `edible_whitelist = true`; harness ép `blocked_fungi` khi phát hiện lớp `fungi` | Huy hiệu `prohibited_fungi` độ tương phản `≥ 7:1` không thể đóng vĩnh viễn; `seed-audit` + `SR-03` |
| **4** | Không kết luận `"an toàn"` từ 1 lần quét; luôn kèm cảnh báo loài dễ nhầm, disclaimer & `112` | Kết quả từ `OfflineScanQueue` khi đồng bộ xong **không** tự thêm vào túi đồ; bắt buộc xác nhận đặc điểm + `(part, state)` | Banner disclaimer học thuật + nút `112` luôn sẵn sàng trên các màn hình an toàn; `SR-04` |
| **5** | Loài bảo tồn (`is_protected = true`) → cảnh báo `"Không thu hái"` | Gói `.sqlite` giữ nguyên cờ `is_protected`; `SqliteRegionalPackRepository` loại khỏi luồng gợi ý thu hái | Huy hiệu `protected` màu teal đậm + biểu tượng lá chắn + chữ `"KHÔNG THU HÁI"`; `SR-05` |
| **6** | Công thức `risk_level = 'high'` / `food_spice` thiếu `is_safety_critical` không vào `NEAR_MATCH` | Áp dụng cùng hàm ranking thuần trong `@app-sinhton/core` không phụ thuộc nguồn SQLite hay Supabase | Test case bắt buộc `SR-06` kiểm chứng cả nhánh `gear` lẫn `tag` an toàn |
| **7** | Demo `approved` yêu cầu `peer_reviewed`/`expert_verified`, `reviewed_by`, `reviewed_at`, `sources ≥ 2`, `license_tag` | `RegionalPackManifest` mang `license_summary`; `ModelHarnessManifest` có `reviewed_by`, `reviewed_at`, `eval_report_id` | `seed-audit` fail cứng (`exit 1`) nếu thiếu bất kỳ trường bắt buộc nào; `SR-07` |

---

## 2. Kiến trúc Chuyển đổi Phase 1 → Phase 2 (Ports & Adapters)

Nguyên tắc cốt lõi là **Đảo ngược Phụ thuộc (Dependency Inversion)**: `@app-sinhton/core` định nghĩa các interface cổng (`CatalogRepository`, `VisionRecognitionPort`) và toàn bộ luật nghiệp vụ thuần TypeScript. `apps/mobile` chỉ gọi vào `@app-sinhton/core` và nhận adapter được inject tại tầng khởi tạo (`Composition Root` trong `apps/mobile/src/adapters/`).

### 2.1. Sơ đồ Kiến trúc Cắm Adapter Phase 1 vs Phase 2

```mermaid
flowchart LR
    subgraph UI["Tầng Giao diện (apps/mobile)"]
        Screens["Màn hình 5 Tab (Quét, Gợi ý, Túi đồ, Bản đồ, Từ điển)"]
        Theme["Hệ thống UX Thực địa (Daylight & OLED Dark >= 7:1)"]
    end

    subgraph Core["Lõi Nghiệp vụ Thuần (@app-sinhton/core)"]
        Engine["Matching, Ranking (0.60/0.30/0.10) & GPS Blur (0.25 deg)"]
        Gates["7 Cổng An toàn Bất biến (0.45 / 0.65 / 0.85)"]
        RepoPort["Port: CatalogRepository"]
        VisionPort["Port: VisionRecognitionPort"]
    end

    subgraph P1["Phase 1: Adapters Online-first (Demo)"]
        SupaRepo["SupabaseCatalogRepository"]
        EdgeVision["EdgeProxyVisionAdapter"]
        EdgeFn["Edge Function (scan-identify)"]
        CloudAI["API Ngoài (Pl@ntNet / Plant.id / Gemini)"]
        SupaDB[("Supabase Postgres (RLS approved)")]
    end

    subgraph P2["Phase 2: Adapters Offline & Model Harness"]
        SqliteRepo["SqliteRegionalPackRepository"]
        PackMgr["RegionalPackManager (Manifest, Delta, SHA-256 Rollback)"]
        PackDB[("Gói vùng .sqlite (Read-only)")]
        Queue["OfflineScanQueue (user_state.sqlite)"]
        Harness["ModelHarnessVisionAdapter"]
        Calib["Chuẩn hoá + Temperature Scaling + OOD Gate"]
        Runner["On-device Runtime (TFLite / ONNX / CoreML)"]
    end

    Screens --> Theme
    Screens --> Engine
    Engine --> Gates
    Engine --> RepoPort
    Screens --> VisionPort
    VisionPort --> Gates

    RepoPort -.->|"Chế độ online_first"| SupaRepo
    SupaRepo --> SupaDB
    VisionPort -.->|"Chế độ online_first"| EdgeVision
    EdgeVision --> EdgeFn
    EdgeFn --> CloudAI

    RepoPort -.->|"Chế độ offline / hybrid"| SqliteRepo
    SqliteRepo --> PackDB
    PackMgr -->|"Atomic swap & kiểm tra checksum"| PackDB
    Screens -->|"Lưu ảnh chờ sóng"| Queue
    Queue -.->|"Đồng bộ khi online (qua Edge Proxy)"| EdgeFn

    VisionPort -.->|"Chế độ offline / hybrid"| Harness
    Harness --> Calib
    Calib --> Runner
```

### 2.2. Hợp đồng `RegionalPackManifest`, Cập nhật Delta & Rollback An toàn

Mọi gói vùng ngoại tuyến được mô tả bởi một manifest JSON (`snake_case` trên wire/SQL) ánh xạ 1-1 sang kiểu TypeScript `RegionalPackManifest` (`camelCase`) đang được export trong [`packages/core/src/index.ts`](../../packages/core/src/index.ts):

| Trường JSON manifest / SQL (`snake_case`) | Trường TypeScript (`@app-sinhton/core`) | Kiểu & Ràng buộc |
| :--- | :--- | :--- |
| `pack_id` | `packId` | `string` — ASCII `snake_case`, vd: `"vn_tay_nguyen"` |
| `region_code` | `regionCode` | `string` — ASCII `snake_case`, mã vùng sinh thái chuẩn hoá, vd: `"tay_nguyen"` |
| `version` | `version` | `string` — SemVer, vd: `"1.2.0"` |
| `sha256_checksum` | `sha256Checksum` | `string` — đúng 64 ký tự hex `[a-f0-9]{64}` |
| `byte_size` | `byteSize` | `number` — kích thước bytes (`> 0`) của gói `.sqlite` đầy đủ |
| `min_app_version` | `minAppVersion` | `string` — SemVer tối thiểu của app tương thích |
| `schema_version` | `schemaVersion` | `number` — phiên bản schema SQLite nguyên dương (`>= 1`) |
| `published_at` | `publishedAt` | `string` — ISO 8601 UTC timestamp |
| `delta_from_version` *(tuỳ chọn)* | `deltaFromVersion?` | `string` — phiên bản gốc áp dụng bản vá delta |
| `download_url` *(tuỳ chọn)* | `downloadUrl?` | `string` — URL tải gói đầy đủ |
| `license_summary` | `licenseSummary` | `LicenseTag[]` — tổng hợp giấy phép có trong gói |

```ts
import type { LicenseTag, RegionalPackManifest } from '@app-sinhton/core';

export type PackUpdateStrategy = 'full' | 'delta';

/** Metadata mở rộng khi triển khai bộ tải delta ở Phase 2 (kế thừa contract core). */
export interface RegionalPackDeltaManifest extends RegionalPackManifest {
  deltaUrl?: string;
  deltaSha256Checksum?: string;
  deltaByteSize?: number;
  entryCount?: number;
  recipeCount?: number;
  deprecatedAfter?: string;
  licenseBreakdown?: Partial<Record<LicenseTag, number>>;
}

export interface PackInstallResult {
  status: 'installed' | 'rolled_back' | 'skipped_incompatible';
  activeVersion: string;
  strategyUsed: PackUpdateStrategy | 'none';
  reason?: string;
}
```

#### Quy tắc kiểm chứng manifest trước khi tải
1. `pack_id` (`packId`) phải khớp `ASCII_SNAKE_CASE_REGEX` (`^[a-z0-9]+(_[a-z0-9]+)*$`).
2. `version` và `min_app_version` tuân thủ SemVer; nếu `appVersion < minAppVersion` hoặc `schemaVersion` không nằm trong khoảng hỗ trợ của ứng dụng → từ chối cài đặt, giữ nguyên gói cũ.
3. `sha256_checksum` (và `deltaSha256Checksum` nếu dùng delta) phải đúng 64 ký tự hex `[a-f0-9]{64}`.
4. Trước khi tải, kiểm tra dung lượng trống thiết bị `freeBytes >= max(byteSize, deltaByteSize) * 2.2` (chừa chỗ cho bản staging và bản backup trong lúc swap nguyên tử).

#### Chiến lược cập nhật Delta (Delta Update)
- Ưu tiên `delta` **chỉ khi** thoả mãn đồng thời cả 4 điều kiện:
  1. Thiết bị đang có gói hợp lệ khớp `activeManifest.version === manifest.deltaFromVersion`.
  2. `manifest.deltaUrl` và `manifest.deltaSha256Checksum` tồn tại.
  3. `deltaByteSize <= 0.70 * byteSize` (nếu lớn hơn 70%, tải gói đầy đủ để tránh rủi ro vá lỗi phức tạp).
  4. Chênh lệch không vượt quá 1 phiên bản minor (đảm bảo không đứt chuỗi patch).
- Gói delta là file patch SQLite xác định (các lệnh `UPSERT` cho bản ghi `approved` mới/sửa và `DELETE` tombstone theo khoá chính kèm `updated_at`), áp lên **bản sao** của file active trong thư mục staging — tuyệt đối **không** ghi trực tiếp vào file DB đang mở.
- Nếu bất kỳ bước nào của cập nhật delta thất bại → tự động fallback sang tải gói `downloadUrl`.

#### Cơ chế Atomic Swap & Safe Rollback
Cấu trúc thư mục cục bộ trong app sandbox:
- `packs/active/<pack_id>.sqlite` + `packs/active/manifest.json` (bản đang đọc)
- `packs/staging/<pack_id>-<version>.sqlite.tmp` (bản đang tải/kiểm chứng)
- `packs/backup/<pack_id>-<prev_version>.sqlite` + `packs/backup/manifest.json` (bản dự phòng gần nhất)

Quy trình 6 bước bảo vệ:
1. Tải gói vào `packs/staging/...tmp` (hỗ trợ resume HTTP `Range` khi sóng chập chờn).
2. Tính `SHA-256` trên toàn bộ tệp staging. Nếu khác `sha256_checksum` → xoá tệp staging, giữ nguyên `active`, ghi log lỗi và báo người dùng thử lại.
3. Mở staging ở chế độ kiểm tra và chạy 3 kiểm toán bắt buộc:
   - `PRAGMA integrity_check;` phải trả `'ok'`.
   - Đủ các bảng catalog bắt buộc và `pack_meta.schema_version === manifest.schemaVersion`.
   - **Safety Gate Check trên DB:** `SELECT COUNT(*) FROM catalog_entries WHERE status != 'approved' OR is_quarantined = 1` phải bằng `0`; `SELECT COUNT(*) FROM recipes WHERE status != 'approved' OR is_quarantined = 1` phải bằng `0`; `SELECT COUNT(*) FROM catalog_entries WHERE entry_type = 'fungi' AND edible_whitelist = 1` phải bằng `0`.
4. Nếu bất kỳ kiểm tra nào thất bại → xoá staging, **không** động vào `active`.
5. Đóng kết nối đọc ngắn hạn, chuyển `active` → `backup` (atomic rename), sau đó chuyển `staging` → `active` (atomic rename) và cập nhật `active/manifest.json`.
6. Chạy `boot_probe` (mở DB read-only và chạy truy vấn đếm cơ bản). Nếu crash hoặc ném exception → **Rollback ngay lập tức**: chuyển `backup` trở lại `active`, xoá tệp lỗi, khoá phiên bản lỗi cục bộ để tránh lặp lại vòng tải vô hạn.

### 2.3. `SqliteRegionalPackRepository` & Hàng đợi Ảnh quét Ngoại tuyến (`OfflineScanQueue`)

#### Tách biệt hai cơ sở dữ liệu cục bộ (Cực kỳ quan trọng)
Để việc cập nhật/rollback gói vùng **không bao giờ làm mất túi đồ hay lịch sử quét của người dùng**, tầng lưu trữ cục bộ tách làm 2 tệp SQLite độc lập:
1. **`packs/active/<pack_id>.sqlite` (Read-only, thay thế nguyên tử theo gói):** Chứa bản sao chỉ đọc của 9 bảng tri thức chuẩn:
   `material_tags`, `material_tag_i18n`, `catalog_entries`, `entry_part_state_tags`, `entry_region_availability`, `gear_items`, `recipes`, `recipe_required_gear`, `recipe_required_tags` (chỉ chứa bản ghi `status = 'approved'` và `is_quarantined = 0`), cộng thêm bảng nội bộ `pack_meta`.
2. **`user_state.sqlite` (Read-write, bền vững qua mọi lần cập nhật gói):** Chứa túi đồ cá nhân (`user_gear`), nguyên liệu tạm đã xác nhận (`user_materials`), bản sao cục bộ `scan_cache` (TTL), `offline_scan_queue`, và hàng đợi báo sai ngoại tuyến (`pending_misidentification_reports` ánh xạ vào `misidentification_reports` khi có mạng).

#### Hợp đồng `SqliteRegionalPackRepository implements CatalogRepository`
Triển khai nguyên vẹn interface `CatalogRepository` từ [`packages/core/src/index.ts`](../../packages/core/src/index.ts) với `mode: 'offline_sqlite_pack'`:
- Các phương thức bắt buộc: `getApprovedEntries(filter?)`, `getEntryById(entryId)`, `getTagsForEntry(entryId)`, `getMaterialTags(locale?)`, `getGearCatalog()`, `getApprovedRecipes(filter?)`, `getRecipeById(recipeId)`, `getRegionAvailability(query)`; tuỳ chọn triển khai `getAvailablePacks()` và `submitMisidentificationReport(report)` (xếp vào `pending_misidentification_reports` khi mất sóng).
- Mở tệp `.sqlite` active với cờ `readOnly: true` và cấu hình `PRAGMA query_only = ON;`.
- Thực hiện truy vấn lọc `status = 'approved' AND is_quarantined = 0` lần nữa ngay trong SQL (phòng thủ đa lớp, ngay cả khi tệp gói đã được kiểm tra ở bước swap).
- Ánh xạ dữ liệu JSON text (như `lookalike_warnings`, `sources`, `safety_checklist_vi`) thành đúng object TypeScript của `@app-sinhton/core`; nếu JSON lỗi định dạng thì loại bản ghi đó khỏi kết quả và kích hoạt cảnh báo tính toàn vẹn.
- Khi `is_protected = true`, trả bản ghi đầy đủ để hiển thị cảnh báo `"Không thu hái"` nhưng giữ nguyên cờ để Matching Engine loại khỏi tập tag thu hái.
- Chế độ định tuyến runtime (`RuntimeMode`):
  - `'online_first'` (mặc định Phase 1): dùng `SupabaseCatalogRepository` (`mode: 'online_supabase'`), cache nhẹ kết quả gần đây.
  - `'hybrid_offline_fallback'`: ưu tiên gói vùng `.sqlite` nếu có, tự truy vấn online khi có mạng để lấy bổ sung/cập nhật availability mới nhất.
  - `'strict_offline'`: cấm hoàn toàn request mạng ra ngoài (tiết kiệm pin và đảm bảo quyền riêng tư khi bật chế độ đi rừng).

#### Hàng đợi Ảnh quét Ngoại tuyến (`OfflineScanQueue`)
Khi thiết bị mất sóng và Model Harness không đủ tự tin (hoặc người dùng ở Phase 1 chưa có model on-device), ảnh đã chụp được đưa vào hàng đợi để đối chiếu sau khi quay lại vùng có sóng.

```sql
CREATE TABLE IF NOT EXISTS offline_scan_queue (
  queue_id TEXT PRIMARY KEY,              -- UUID v4
  image_sha256 TEXT NOT NULL UNIQUE,      -- Dedup tránh gọi API trùng gây tốn quota
  local_image_uri TEXT NOT NULL,          -- Đường dẫn sandbox nội bộ (ảnh <= 1280px, đã strip EXIF GPS)
  organ_hint TEXT CHECK (                 -- Khớp ScanOrganHint trong @app-sinhton/core
    organ_hint IS NULL OR organ_hint IN ('leaf', 'flower', 'fruit', 'bark', 'stem', 'whole_material')
  ),
  blurred_grid_cell_id TEXT,              -- Ô lưới 0.25 deg đã làm mờ (không lưu GPS thô)
  region_code_blurred TEXT,               -- Mã vùng hành chính/sinh thái (tuỳ chọn)
  captured_at TEXT NOT NULL,              -- ISO 8601 UTC
  queued_status TEXT NOT NULL CHECK (
    queued_status IN ('pending', 'syncing', 'completed', 'failed', 'expired')
  ),
  retry_count INTEGER NOT NULL DEFAULT 0,
  last_error TEXT,
  result_entry_id TEXT,                   -- Chỉ tham chiếu sau khi đồng bộ xong
  result_confidence REAL,
  result_resolution TEXT CHECK (          -- Khớp ScanResolution
    result_resolution IS NULL OR result_resolution IN ('matched', 'low_confidence', 'unidentified', 'blocked_fungi')
  ),
  synced_at TEXT
);
```

Chính sách vận hành & an toàn của `OfflineScanQueue`:
- **Tiền xử lý trước khi lưu:** Nén JPEG (`≤ 1280px`, quality `80%`), giữ đúng chiều xoay, **xoá sạch EXIF GPS** trước khi ghi vào đĩa.
- **Chính sách dung lượng:** Tối đa **30 ảnh** hoặc **50 MB** (cảnh báo người dùng khi đạt 80%); từ chối thêm ảnh mới khi đầy thay vì xoá ngầm ảnh cũ.
- **Thời hạn & Quyền riêng tư:** Mục `'pending'` quá **14 ngày** chuyển sang `'expired'` và nhắc người dùng xác nhận xoá tệp ảnh. Mục `'completed'` chỉ giữ ảnh gốc tối đa **48 giờ** để người dùng đối chiếu trực quan, sau đó xoá ảnh thô khỏi sandbox.
- **Chống tốn pin/quota khi đồng bộ:** Chỉ chạy khi có Wi-Fi (hoặc dữ liệu di động nếu người dùng bật tuỳ chọn), retry theo exponential backoff (`10s`, `30s`, `2m`, tối đa `3` lần cho lỗi mạng tạm thời; dừng ngay với lỗi `4xx` như vượt rate limit).
- **Quy tắc bất biến số 4:** Khi đồng bộ xong một mục trong `OfflineScanQueue`, app chỉ gửi thông báo *"Có kết quả nhận diện chờ bạn kiểm chứng"*. **Tuyệt đối không tự thêm nguyên liệu vào túi đồ**; người dùng vẫn phải mở màn hình kết quả, đối chiếu cảnh báo loài dễ nhầm và tự chọn `(part, state)` (`requiresManualPartStateSelection: true`).

### 2.4. Dedicated Model Harness (`ModelHarnessVisionAdapter implements VisionRecognitionPort`)

Model Harness là lớp bao bọc (harness) tách biệt hoàn toàn runtime suy luận AI khỏi ứng dụng di động và khỏi các quy tắc an toàn. Lớp này triển khai đúng interface `VisionRecognitionPort` (`mode: 'offline_model_harness'`, `identify(request: ScanRequest): Promise<ScanResponse>`, `isAvailable(): Promise<boolean>`) với `provider: 'local_model_harness'`.

#### Kiến trúc cắm đa runtime (`OnDeviceModelRunner`)
```ts
import type { CurationStatus } from '@app-sinhton/core';

export type ModelRuntimeKind = 'tflite' | 'onnx_runtime' | 'coreml' | 'executorch';

export interface ModelBundleManifest {
  modelId: string;                  // ASCII snake_case, vd: "vn_flora_mobilenet_v4"
  version: string;                  // SemVer
  runtime: ModelRuntimeKind;
  quantization: 'int8' | 'fp16' | 'fp32';
  inputWidth: number;               // vd: 224 hoặc 384
  inputHeight: number;
  normalizationMean: [number, number, number];
  normalizationStd: [number, number, number];
  temperature: number;              // Tham số Temperature Scaling (> 0)
  oodEnergyThreshold: number;       // Ngưỡng phát hiện OOD trên logits
  maxEntropyThreshold: number;      // Ngưỡng entropy tối đa cho phép
  classMapSha256: string;           // Khớp 1-1 với catalog_entries.entry_id hoặc 'fungi_group'
  weightsSha256: string;            // SHA-256 file model
  byteSize: number;
  calibrationVersion: string;
  evalReportId: string;             // Bắt buộc vượt Eval Gate
  evalDatasetVersion: string;
  status: CurationStatus;           // Chỉ nạp khi 'approved'
  reviewedBy: string;
  reviewedAt: string;
}

export interface OnDeviceModelRunner {
  readonly manifest: ModelBundleManifest;
  load(): Promise<void>;
  predictLogits(inputTensor: Float32Array | Uint8Array): Promise<Float32Array>;
  dispose(): Promise<void>;
}
```

#### Pipeline 5 bước trong `ModelHarnessVisionAdapter`
1. **Kiểm tra chất lượng ảnh & Chuẩn hoá đầu vào (Preprocessing):**
   - Kiểm tra độ sáng trung bình (chặn cảnh báo nếu quá tối/cháy sáng) và độ sắc nét (Laplacian variance). Nếu ảnh quá mờ, yêu cầu chụp lại ngay trên thiết bị mà không trả dự đoán sai lệch.
   - Đọc hướng xoay từ EXIF Orientation, xoay pixel đúng chiều, sau đó **strip toàn bộ EXIF/GPS** (`request.exifStripped === true`).
   - Letterbox/center-crop giữ tỷ lệ khung hình thực tế (không kéo méo hình thái lá/hoa), resize về `(inputWidth, inputHeight)` RGB, chuẩn hoá bằng `normalizationMean` / `normalizationStd` từ `ModelBundleManifest`.
   - Áp timeout suy luận cứng `2500ms`; huỷ bỏ an toàn nếu màn hình bị đóng hoặc máy quá nóng (thermal throttling).
2. **Suy luận cô lập & Kiểm tra toàn vẹn:**
   - Xác minh `weightsSha256` và `classMapSha256` trước khi nạp model lần đầu sau cài đặt/cập nhật.
   - Chạy `predictLogits()` trên luồng nền (worker/native thread) để không khoá UI 60fps.
3. **Hiệu chuẩn Ngưỡng Tin cậy (Confidence Calibration):**
   - Softmax thô của mạng neural (đặc biệt bản quantize `int8`) thường **tự tin quá mức (overconfident)**. Harness bắt buộc áp dụng **Temperature Scaling** trước khi tính xác suất:
     - Chia vector logits cho nhiệt độ tối ưu: `scaledLogit_i = logit_i / T` (với `T > 0` được tối ưu trên tập validation tách biệt nhằm giảm Expected Calibration Error `ECE ≤ 0.05`).
     - Với nhóm `food_spice`, áp thêm lớp hiệu chuẩn bảo thủ (chỉ cho phép đạt `≥ 0.85` nếu đồng thời margin giữa Top-1 và Top-2 `≥ 0.25`).
   - Sau hiệu chuẩn, kết quả **bắt buộc** đi qua đúng `SAFETY_THRESHOLDS` của toàn hệ thống:
     - `confidence < 0.45` (`UNIDENTIFIED_MAX`) → `resolution: 'unidentified'`, `foodSpiceAllowed: false`
     - `0.45 <= confidence < 0.65` (`LOW_CONFIDENCE_MAX`) → `resolution: 'low_confidence'` (chỉ tham khảo, `foodSpiceAllowed: false`)
     - `confidence >= 0.65` (`CRAFT_MATCH_MIN`) → `resolution: 'matched'` cho mục đích `craft_only` / `bushcraft_utility`
     - `confidence >= 0.85` (`FOOD_SPICE_MATCH_MIN`) + hoàn thành checklist vật lý 3 bước (`requiresFoodChecklist: true`) → mới cho phép mở `foodSpiceAllowed: true` đối với loài `edible_whitelist = true`.
4. **Cơ chế Bảo vệ Bảo thủ đối với Nấm hoang dã (`fungi`):**
   - Không chỉ xét Top-1: nếu **bất kỳ** ứng viên nào trong Top-3 có `entryType === 'fungi'` với xác suất hiệu chuẩn `≥ 0.15`, harness lập tức trả `resolution: 'blocked_fungi'`, `foodSpiceAllowed: false` (hoặc buộc cảnh báo `caution_lookalike` nghiêm ngặt nếu là vật liệu phi thực vật gần nấm).
5. **Phát hiện OOD (Out-of-Distribution) & Fallback An toàn:**
   - Phát hiện ảnh ngoài phân bố (vật lạ, ảnh chụp màn hình, loài chưa có trong tập huấn luyện) bằng kết hợp:
     - **Energy Score** vượt `oodEnergyThreshold`, hoặc
     - **Normalized Entropy** vượt `maxEntropyThreshold`, hoặc
     - **Confidence sau hiệu chuẩn `< 0.45`**.
   - **Hành vi Fail-Safe bắt buộc:** Khi rơi vào OOD, `< 0.45`, thiếu RAM hoặc lỗi runtime:
     - Trả `ScanResponse` với `resolution: 'unidentified'`, `foodSpiceAllowed: false`, `requiresManualPartStateSelection: true`, `provider: 'local_model_harness'`, `emergencyNumber: '112'`, kèm `disclaimerVi` và `warningsVi`.
     - **Không bao giờ** ánh xạ gượng ép sang loài gần nhất mang nhãn `safe_whitelist`.
     - Điều hướng UX sang 2 lựa chọn an toàn: **(a)** Duyệt từ điển ngoại tuyến theo bộ lọc đặc điểm vật lý (dạng lá, vỏ, nhựa, vùng sinh thái), hoặc **(b)** Lưu ảnh vào `OfflineScanQueue` chờ xác minh online khi có sóng.

#### Cổng Benchmark Bộ Eval Bắt buộc trước khi bật Chế độ Offline (Release Gate)
Không một model bundle nào được chuyển sang `status = 'approved'` hay bật mặc định ở chế độ offline nếu chưa vượt **toàn bộ** chỉ số trong báo cáo Eval chuẩn. Tập eval phải tách biệt hoàn toàn khỏi tập huấn luyện, bao gồm ảnh thực địa Việt Nam ở nhiều điều kiện khắc nghiệt (nắng gắt, ngược sáng, bóng râm, dính bùn/ướt, mờ nhẹ do gió, loài độc tương đồng và nấm hoang dã).

| Chỉ số Eval | Ngưỡng bắt buộc để bật Offline | Ghi chú / Lý do an toàn |
| :--- | :---: | :--- |
| **Ca gán nhầm `toxic` / `prohibited_fungi` → `safe_whitelist`** | **`0` ca (`0.0%`)** | **Zero-tolerance.** Thất bại duy nhất = chặn release model |
| **False-Negative Rate (bỏ sót cảnh báo độc / `fungi`)** | `< 1.0%` (khuyến nghị `0%`) | Ưu tiên cảnh báo thừa hơn bỏ sót gây ngộ độc |
| **Recall Top-1 / Top-3 nhóm `bushcraft_utility`** | `≥ 80%` / `≥ 92%` | Đủ hữu dụng khi thực địa |
| **Precision nhóm `food_spice` ở ngưỡng `≥ 0.85`** | `≥ 98%` | Kết hợp cùng checklist vật lý 3 bước |
| **ECE sau hiệu chuẩn (Expected Calibration Error)** | `≤ 0.05` | Ngăn model `int8` tự tin ảo vượt ngưỡng `0.65 / 0.85` |
| **OOD Detection AUROC** | `≥ 0.90` | Loại bỏ ảnh ngoài tập loài / đồ vật lạ |
| **Độ trễ suy luận P95 (thiết bị Android tầm trung)** | `≤ 1500 ms` | Đảm bảo trải nghiệm phản hồi nhanh ngoài trời |
| **Bộ nhớ RAM đỉnh khi suy luận** | `≤ 250 MB` | Tránh OOM trên thiết bị 3–4 GB RAM |
| **Kích thước bundle quantize `int8`** | `≤ 60 MB` | Phù hợp tải trước qua mạng di động trước chuyến đi |

---

## 3. Hệ thống Thiết kế UX Thực địa & Khả năng tiếp cận (Outdoor Design System & Accessibility)

### 3.1. Hai chủ đề độ tương phản cao (`≥ 7:1` — WCAG AAA)

Mọi cặp chữ/nền thông tin trong cả hai chủ đề đều phải đạt tỷ lệ tương phản WCAG 2.1 tối thiểu **`≥ 7.0:1`**. Không dùng bóng đổ mờ hay chữ xám nhạt; phân tách thẻ bằng viền sắc nét (`1.5–2dp`).

| Design Token | High-Contrast Daylight (Nắng gắt) | Tỷ lệ tương phản (WCAG) | OLED Dark Mode (Tiết kiệm pin ban đêm) | Tỷ lệ tương phản (WCAG) |
| :--- | :--- | :---: | :--- | :---: |
| `bg.canvas` / `text.primary` | `#FFFFFF` / `#0F172A` | **`17.85:1`** | `#000000` / `#F8FAFC` | **`20.07:1`** |
| `bg.surface` / `text.secondary` | `#F1F5F9` / `#1E293B` | **`13.35:1`** | `#0A0D10` / `#F1F5F9` | **`17.78:1`** |
| `bg.surfaceMuted` / `text.body` | `#FFFFFF` / `#334155` | **`10.35:1`** | `#12161B` / `#CBD5E1` | **`12.23:1`** |
| `bg.canvas` / `text.muted` | `#FFFFFF` / `#334155` | **`10.35:1`** | `#000000` / `#94A3B8` | **`8.19:1`** |
| `border.strong` (trên nền chính) | `#475569` trên `#FFFFFF` | **`7.58:1`** | `#94A3B8` trên `#000000` | **`8.19:1`** |
| `action.primary` (CTA chính) | `#14532D` / chữ `#FFFFFF` | **`9.11:1`** | `#86EFAC` / chữ `#052E16` | **`10.62:1`** |
| `action.emergency112` (Gọi `112`) | `#991B1B` / chữ `#FFFFFF` | **`8.31:1`** | `#FCA5A5` / chữ `#450A0A` | **`8.51:1`** |
| `night.amberHint` (Tuỳ chọn dịu mắt) | Không áp dụng | — | `#FBBF24` trên `#000000` | **`12.58:1`** |

- **High-Contrast Daylight (mặc định ban ngày):** Nền trắng thuần, viền đậm `1.5–2dp`, hạn chế hiệu ứng trong suốt (`blur`) để tránh mờ chữ dưới ánh nắng trực tiếp và giảm tiêu thụ GPU.
- **OLED Dark Mode (chủ đề ban đêm):** Nền `#000000` pure black giúp tắt hoàn toàn điểm ảnh OLED (tiết kiệm pin đáng kể trong chuyến đi dài ngày) và giảm loá mắt khi đồng tử đã quen bóng tối. Hỗ trợ tự chuyển theo lịch hoặc nút bật nhanh trên màn hình `Quét` / `Từ điển & Cài đặt`.

### 3.2. Bảng màu An toàn Ngữ nghĩa (Semantic Safety Palette — Colorblind-safe)

**Nguyên tắc đa kênh (Triple-Coding):** Để người mù màu hoặc người xem dưới nắng chói không bao giờ hiểu sai mức độ an toàn, **mỗi nhãn an toàn bắt buộc hiển thị đồng thời cả 3 tín hiệu**: (1) Màu tương phản `≥ 7:1` + viền đậm, (2) Biểu tượng hình học riêng biệt, và (3) Nhãn chữ tiếng Việt in hoa ngắn gọn.

| Trạng thái ngữ nghĩa | Huy hiệu Daylight (Nền / Chữ) | Tỷ lệ | Huy hiệu OLED Dark (Nền / Chữ) | Tỷ lệ | Biểu tượng bắt buộc | Nhãn chữ UI chuẩn |
| :--- | :--- | :---: | :--- | :---: | :--- | :--- |
| **`safe_whitelist`** (chỉ sau gate `≥ 0.85` + checklist) | `#ECFDF5` / `#064E3B` (viền `#065F46`) | **`9.23:1`** | `#052E16` / `#A7F3D0` (viền `#6EE7B7`) | **`11.62:1`** | Khiên + dấu tích (`shield-check`) | `WHITELIST — CẦN XÁC MINH` |
| **`craft_only`** (chỉ chế tạo, cấm ăn) | `#EFF6FF` / `#1E3A8A` (viền `#1E40AF`) | **`9.52:1`** | `#0F1E3D` / `#BFDBFE` (viền `#93C5FD`) | **`11.61:1`** | Cờ lê (`wrench`) | `CHỈ CHẾ TẠO — KHÔNG ĂN` |
| **`caution_lookalike`** (dễ nhầm loài độc) | `#FEF3C7` / `#451A03` (viền `#78350F`) | **`13.45:1`** | `#2E1A04` / `#FDE68A` (viền `#FCD34D`) | **`13.32:1`** | Tam giác chấm than (`alert-triangle`) | `CẨN TRỌNG — DỄ NHẦM LOÀI ĐỘC` |
| **`toxic`** (có độc) | `#FEF2F2` / `#7F1D1D` (viền `#991B1B`) | **`9.16:1`** | `#3B0A0A` / `#FECACA` (viền `#FCA5A5`) | **`11.77:1`** | Biển báo cấm / dấu X kép (`octagon-x`) | `CÓ ĐỘC — TRÁNH TIẾP XÚC` |
| **`prohibited_fungi`** (chặn nấm hoang dã) | `#F5F3FF` / `#4C1D95` (viền `#5B21B6`) | **`9.99:1`** | `#240B47` / `#DDD6FE` (viền `#C4B5FD`) | **`12.46:1`** | Vòng gạch chéo hình nấm (`ban`) | `NẤM HOANG DÃ — CHẶN TUYỆT ĐỐI` |
| **`protected`** (`is_protected = true`) | `#F0FDFA` / `#0F3D3E` (viền `#115E59`) | **`11.46:1`** | `#042F2E` / `#99F6E4` (viền `#5EEAD4`) | **`11.48:1`** | Lá chắn + lá cây (`shield-alert`) | `BẢO TỒN — KHÔNG THU HÁI` |

> **Lưu ý UX:** Cấm tuyệt đối dùng nhãn đơn giản `"AN TOÀN"` hay `"ĂN ĐƯỢC"` đứng một mình ở bất kỳ màn hình nào (kể cả `safe_whitelist`), luôn đi kèm nhắc nhở xác minh thực địa (Quy tắc 4).

### 3.3. Typography Scale & Vùng chạm Thực địa

- **Bộ phông chữ:** Ưu tiên `Be Vietnam Pro` hoặc font hệ thống hỗ trợ đầy đủ dấu tiếng Việt, nét rõ, phân biệt rành mạch `0`/`O`, `1`/`l`/`I`.
- **Hỗ trợ co giãn cỡ chữ hệ thống:** Bật `allowFontScaling`, giới hạn kiểm thử bố cục không vỡ tới mức `1.5×` (sử dụng `maxFontSizeMultiplier` hợp lý cho tab bar nhưng không giới hạn nội dung cảnh báo an toàn).

| Cấp độ chữ | Cỡ chữ (`sp`) | Độ đậm | Line-height | Ứng dụng chính |
| :--- | :---: | :---: | :---: | :--- |
| `display.warning` | **`22–26sp`** | `800` | `1.2` | Tiêu đề cảnh báo khẩn (`CÓ ĐỘC`, `CHẶN NẤM`, `KHÔNG THU HÁI`) |
| `heading.screen` | `24–28sp` | `700` | `1.25` | Tên màn hình, tên loài phổ thông tiếng Việt |
| `heading.section` | `19–22sp` | `700` | `1.3` | Tiêu đề thẻ, phân nhóm `Làm được ngay` / `Thiếu ít` |
| `body.field` | **`18sp`** | `400/500` | `1.5` | Các bước SOP chế tạo, mục checklist xác minh 3 bước |
| `body.default` | **`16sp`** | `400/500` | `1.5` | Văn bản mô tả, tên khoa học, banner disclaimer |
| `label.action` | `16–18sp` | `700` | `1.2` | Nhãn nút CTA, nút `112`, nhãn huy hiệu an toàn |
| `caption.meta` | `13–14sp` | `500` | `1.4` | Nguồn tham khảo, `license_tag`, version gói vùng (**cấm** dùng cho cảnh báo độc tính) |

- **Kích thước vùng chạm (Touch Target):**
  - Mọi phần tử tương tác thông thường (icon button, checkbox túi đồ, tab bar, nút báo sai): tối thiểu **`48 × 48dp`**.
  - Các nút thao tác thực địa trọng yếu (nút chụp camera, nút gọi `112`, ô tick checklist 3 bước `food_spice`, nút xác nhận `"Thêm vào túi đồ"`): tối thiểu **`56 × 56dp`** để dùng được khi tay ướt, run lạnh hoặc đeo găng mỏng.
  - Khoảng cách tối thiểu giữa hai vùng chạm cạnh nhau (đặc biệt giữa CTA hành động và nút huỷ/báo sai): **`≥ 8dp`**.

### 3.4. Điều hướng Một tay (Thumb-Zone) & Cấu trúc 5 Tab Chính

Thiết kế tối ưu cho thao tác một tay trên màn hình dọc `6.1"–6.7"`:
- **Vùng trên cùng (Read-only & Status Zone):** Thanh trạng thái chế độ (`Online` / `Offline` / `Queue`), banner disclaimer học thuật rút gọn và nút gọi nhanh **`112`** (nằm cố định góc trên phải ở các màn hình quét/hồ sơ/công thức để không bấm nhầm khi cuộn, đồng thời dễ nhận diện ngay).
- **Vùng giữa (Scrollable Content Zone):** Thẻ hồ sơ loài, ảnh đối chiếu loài dễ nhầm, bước SOP chế tạo, bộ lọc đặc điểm.
- **Vùng ngón cái dưới (Bottom Thumb Zone):** Thanh **Bottom Tab Bar 5 tab chính** (chiều cao `≥ 64dp` chưa tính safe-area, mỗi tab vùng chạm `≥ 48×48dp`, icon + nhãn tiếng Việt ngắn gọn) và các CTA chính (`Chụp quét`, `Xác nhận 3 bước`, `Bắt đầu chế tạo`) đặt trong nửa dưới màn hình.

| # | Nhãn Tab (UI) | Mã route | Chức năng chính | Hành vi khi Offline (Phase 2) |
| :-: | :--- | :--- | :--- | :--- |
| 1 | **`Quét`** | `scan` | Smart Scanner, gợi ý bộ phận chụp, nút chụp lớn, truy cập nhanh `OfflineScanQueue` | Chạy `ModelHarnessVisionAdapter` (nếu đã bật) hoặc lưu vào `OfflineScanQueue` |
| 2 | **`Gợi ý`** | `recipes` | Danh sách công thức theo độ sẵn sàng (`READY_NOW` / `NEAR_MATCH`), lọc `bushcraft_utility` / `food_spice` | Chạy hoàn toàn từ `SqliteRegionalPackRepository` + `user_state.sqlite` |
| 3 | **`Túi đồ`** | `inventory` | Checklist dụng cụ (`gear_items`) & nguyên liệu tạm đã xác nhận `(entry, part, state)` | Đọc/ghi trực tiếp `user_state.sqlite` |
| 4 | **`Bản đồ`** | `map` | Bản đồ phân bố theo lưới `0.25°`, `availability_score` vùng hiện tại & tải gói vùng offline | Hiển thị dữ liệu vùng đã tải + quản lý tải/cập nhật/rollback gói `.sqlite` |
| 5 | **`Từ điển & Cài đặt`** | `encyclopedia_settings` | Duyệt danh mục theo đặc điểm, đổi chủ đề Daylight/OLED Dark, `OfflineScanQueue`, giấy phép `license_tag`, disclaimer & nút `112` | Duyệt toàn bộ gói `.sqlite` đã tải, xem lịch sử & gọi `tel:112` |

### 3.5. Banner Disclaimer Học thuật, Nút `112` & Khả năng tiếp cận (Accessibility)

- **Banner Disclaimer học thuật không thể ẩn vĩnh viễn:** Hiển thị nổi bật trên màn hình `Quét` (lần đầu và dòng nhắc thường trực), màn hình hồ sơ loài, và đầu mọi công thức `food_spice`:
  > *"Đồ án học thuật — dữ liệu do nhóm đối chiếu chéo nội bộ (peer_reviewed), chưa có chuyên gia độc lập thẩm định. Không bao giờ kết luận 'an toàn' chỉ từ 1 lần quét."*
- **Nút gọi khẩn cấp `112`:**
  - Mở intent hệ thống `tel:112` (số khẩn cấp quốc gia tại Việt Nam, hoạt động qua mạng sóng di động cơ bản ngay cả khi mất dữ liệu internet).
  - Bổ sung bước xác nhận 1 chạm lớn (`"Gọi khẩn cấp 112?"` — nút `Gọi ngay` `56dp` / `Huỷ`) để hạn chế bấm nhầm trong túi quần nhưng không làm chậm lúc nguy cấp.
- **Thuộc tính hỗ trợ trình đọc màn hình & phản hồi đa giác quan:**
  - Gắn `accessibilityRole`, `accessibilityLabel` tiếng Việt đầy đủ (không đọc mã `snake_case` thô ra màn hình).
  - Dùng `accessibilityLiveRegion="assertive"` cho kết quả cảnh báo `toxic` / `prohibited_fungi` / `protected`, và `"polite"` cho trạng thái tải/đồng bộ hàng đợi.
  - Phản hồi rung (`Haptics`): 1 nhịp nhẹ khi chụp/chọn thẻ, 3 nhịp mạnh liên tiếp khi hiển thị `toxic` hoặc `prohibited_fungi`. Tôn trọng cài đặt `reduceMotion` của hệ điều hành.

---

## 4. Chiến lược Kiểm thử, `seed-audit` & CI/CD Blueprint

### 4.1. Ma trận Unit Test Bắt buộc cho `@app-sinhton/core`

Mục tiêu độ bao phủ (coverage): **`≥ 90%`** line/branch toàn gói `@app-sinhton/core` và **`100%` branch coverage** đối với **7 Cổng An toàn** cùng hàm `blurCoordinatesToGrid`.

| Nhóm Test | File / Suite dự kiến | Kịch bản kiểm thử bắt buộc | Kết quả mong đợi |
| :--- | :--- | :--- | :--- |
| **Tag Matching Engine** | `matching.test.ts` | Khớp theo `(entry_id, part_type, material_state)`; khớp `'any'`; trạng thái `'fresh'` không khớp yêu cầu `'dry'` | Chỉ trả đúng các `tag_id` khớp bộ ba; không gộp nhầm tag từ loài khác hoặc trạng thái sai |
| **Tag Matching + Bảo tồn** | `matching.test.ts` | Loài `is_protected = true` nằm trong danh sách ứng viên | Bị loại khỏi tập tag giải quyết công thức và giữ cờ cảnh báo `"Không thu hái"` |
| **Ranking Weights** | `ranking.test.ts` | Bộ dữ liệu mẫu có sẵn `readiness`, `availability_score`, `difficulty` | `score = readiness * 0.60 + missing_availability * 0.30 + ease * 0.10` sai số `< 1e-6` |
| **Ngưỡng `NEAR_MATCH`** | `ranking.test.ts` | Công thức thiếu `0`, `1`, `2`, `3` tags; phần thiếu có `availability_score` `0.39` vs `0.40` vs `0.80` | Thiếu `0` → `READY_NOW`; thiếu `1–2` và `≥ 0.40` → `NEAR_MATCH`; thiếu `≥ 3` hoặc `< 0.40` → bị loại khỏi `NEAR_MATCH` |
| **Tie-break Xác định** | `ranking.test.ts` | Nhiều công thức bằng điểm `score` | Sắp xếp tất định (deterministic): `READY_NOW` trước `NEAR_MATCH` → `risk_level` thấp hơn → `readiness` cao hơn → ít mục thiếu hơn → `ease` cao hơn → `recipe_id` tăng dần theo từ điển ASCII |
| **GPS Blur (`0.25°`)** | `gps.test.ts` | Toạ độ dương/âm, ngay biên lưới `0.25°`, `(0, 0)`, giá trị `NaN`/`Infinity`/`lat = 91`/`lng = -181` | Làm tròn đúng ô lưới `0.25°`, không bao giờ rò rỉ toạ độ thô; throw lỗi/reject với input ngoài biên |
| **Safety Rule `SR-01`** | `safety-gates.test.ts` | Bản ghi có `status = 'draft'` hoặc `'archived'` | Bị chặn hoàn toàn khỏi kết quả đọc của người dùng cuối |
| **Safety Rule `SR-02`** | `safety-gates.test.ts` | `confidence` tại biên `0.449`, `0.45`, `0.649`, `0.65`, `0.849`, `0.85` (có và chưa có checklist 3 bước) | `< 0.45` → `'unidentified'`; `0.45–<0.65` → `'low_confidence'` (khoá ăn); `≥ 0.65` → craft OK; `food_spice` chỉ mở khi `≥ 0.85` + đủ 3 bước |
| **Safety Rule `SR-03`** | `safety-gates.test.ts` | `entry_type = 'fungi'`; `catalog_entry` có `edible_whitelist = false` gán vào `food_spice` | Trả `'blocked_fungi'` ngay cả khi `confidence = 0.99`; từ chối mở gợi ý ăn uống |
| **Safety Rule `SR-04`** | `safety-gates.test.ts` | Kết quả quét đơn lẻ trả `confidence = 0.95` | Cờ `auto_add_allowed === false`; `requires_trait_confirmation === true`; luôn kèm `lookalike_warnings`, disclaimer và `112` |
| **Safety Rule `SR-05`** | `safety-gates.test.ts` | Bản ghi `is_protected = true` | Gắn cảnh báo bắt buộc `"Không thu hái"` và loại khỏi gợi ý thu hái |
| **Safety Rule `SR-06`** | `safety-gates.test.ts` | `risk_level = 'high'` hoặc `food_spice` thiếu 1 gear hoặc 1 tag có `is_safety_critical = true` | Tuyệt đối không vào `NEAR_MATCH`, ngay cả khi `availability_score = 1.0` |
| **Safety Rule `SR-07`** | `safety-gates.test.ts` | Bản ghi `approved` thiếu `sources` (`0`/`1`), thiếu `reviewed_by`/`reviewed_at`, thiếu `license_tag`, hoặc `review_level = 'unreviewed'` | Validator trả lỗi không hợp lệ và từ chối phát hành |
| **Phase 2 Harness & Pack** | `offline-harness.test.ts` | Manifest sai `sha256_checksum`, `schema_version` lệch, temperature scaling làm giảm xác suất overconfident, cờ OOD = true, dedup `OfflineScanQueue` | Checksum sai buộc rollback; OOD buộc `'unidentified'`; ảnh trùng SHA-256 không nhân đôi hàng đợi |

### 4.2. Kịch bản Kiểm toán Tự động `seed-audit`

Kịch bản dự kiến đặt tại `packages/core/scripts/seed-audit.ts` (hoặc `scripts/seed-audit.ts`, chạy qua lệnh `npm run seed-audit`), quét toàn bộ tệp dữ liệu seed phát hành cho ứng dụng (đặc biệt mọi bản ghi `status = 'approved'`):

| Mã kiểm tra | Quy tắc kiểm toán | Mức độ | Hành vi khi vi phạm |
| :--- | :--- | :---: | :--- |
| **`AUD-01`** | Regex ID ASCII `snake_case`: `^[a-z0-9]+(_[a-z0-9]+)*$` cho `material_tags.tag_id`, `gear_items.gear_id`, `catalog_entries.entry_id`, `recipes.recipe_id` (từ chối dấu tiếng Việt, chữ hoa, dấu gạch nối, gạch dưới đầu/cuối hoặc kép) | `ERROR` | Exit `1` |
| **`AUD-02`** | Toàn vẹn tham chiếu & i18n: mọi `tag_id` phải có nhãn tiếng Việt trong `material_tag_i18n`; mọi tag/gear trong `recipes` và `entry_part_state_tags` tồn tại trong bảng gốc | `ERROR` | Exit `1` |
| **`AUD-03`** | Quy tắc kiểm duyệt (Rule 7): bản ghi `status = 'approved'` phải có `review_level` thuộc `['peer_reviewed', 'expert_verified']`, `reviewed_by` không rỗng, `reviewed_at` là ISO 8601 hợp lệ, `sources.length >= 2`, và `license_tag` thuộc 6 giá trị chuẩn (`'self-authored' \| 'CC0' \| 'CC-BY' \| 'CC-BY-SA' \| 'CC-BY-NC' \| 'academic-only'`) | `ERROR` | Exit `1` |
| **`AUD-04`** | Chặn nấm hoang dã & Strict Whitelist (Rule 3): với `entry_type` (`'plant' \| 'fungi' \| 'natural_material'`), mọi `'fungi'` bắt buộc `edible_whitelist === false` và `safety_label === 'prohibited_fungi'` | `ERROR` | Exit `1` |
| **`AUD-05`** | Checklist công thức gia vị (Rule 3/4): mọi `recipe_category === 'food_spice'` (với `risk_level`: `'low' \| 'medium' \| 'high'`) bắt buộc có `safety_checklist_vi.length >= 3` và chỉ liên kết loài `edible_whitelist === true`, `safety_label === 'safe_whitelist'` | `ERROR` | Exit `1` |
| **`AUD-06`** | Loài bảo tồn (Rule 5): `is_protected === true` bắt buộc có cảnh báo bảo tồn rõ ràng và không bị gắn trực tiếp làm nguồn chính của công thức thu hái tự do | `ERROR` | Exit `1` |
| **`AUD-07`** | Không rò rỉ bản nháp hoặc chuỗi bí mật: phát hiện mẫu `status = 'draft'` lẫn trong tập phát hành, chuỗi `TODO`/`TBD` chưa biên tập, hoặc pattern API key | `ERROR` | Exit `1` |
| **`AUD-08`** | Theo dõi tỷ trọng catalog ~80/20 (`bushcraft_utility` vs `food_spice`) | `WARNING` | In cảnh báo, không chặn build Demo |

Định dạng đầu ra chuẩn để đọc nhanh trong log CI:
- In bảng tổng hợp số bản ghi kiểm tra (`entries`, `recipes`, `tags`, `gear`), số `ERROR`, số `WARNING`, danh sách `AUD-xx` kèm `id` bản ghi lỗi.
- `exit 0` nếu `ERROR === 0`; `exit 1` nếu `ERROR > 0`.

### 4.3. Blueprint `.github/workflows/ci.yml` Nhẹ (~35 dòng YAML)

> Blueprint này sẽ được tạo thực tế ở PR khởi tạo code tiếp theo (không tạo trong PR tài liệu này).

```yaml
name: CI
on:
  pull_request:
    branches: [main]
  push:
    branches: [main]

permissions:
  contents: read

concurrency:
  group: ci-${{ github.workflow }}-${{ github.ref }}
  cancel-in-progress: true

jobs:
  verify:
    runs-on: ubuntu-latest
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: "22"
          cache: npm
      - name: Install dependencies
        run: npm ci --no-audit --no-fund
      - name: Typecheck
        run: npm run typecheck
      - name: Lint
        run: npm run lint
      - name: Test
        run: npm test
      - name: Seed audit
        run: npm run seed-audit
```

Thiết kế gọn (**34 dòng YAML**) giúp tối ưu tốc độ phản hồi (< 2 phút/PR), tiết kiệm hạn mức phút GitHub Actions cho nhóm sinh viên, đồng thời kiểm soát trọn chuỗi `npm ci` → `typecheck` → `lint` → `test` → `seed-audit`.

### 4.4. Lộ trình CD Thực dụng cho Đồ án Môn học

Tránh thiết lập pipeline phát hành Play Store / App Store nặng nề quá sớm. Áp dụng 3 nấc thực dụng:

| Chặng | Công cụ | Mục đích & Điều kiện chuyển tiếp |
| :--- | :--- | :--- |
| **1. Phát triển hằng ngày** | **Expo Go** → **EAS Development Build** | Dùng Expo Go khi dựng layout/UX nhanh; chuyển sang Dev Build ngay khi thêm native module tuỳ chỉnh (cấu hình camera nâng cao, SQLite native, hoặc Phase 2 TFLite/ONNX) |
| **2. Kiểm thử nội bộ & Bảo vệ Demo** | **EAS Build** (profile `preview`, đầu ra **`.apk`**) | Xuất tệp `.apk` Android cài trực tiếp lên điện thoại nhóm và máy demo của hội đồng (không phụ thuộc thời gian duyệt cửa hàng); chạy song song môi trường Supabase `demo` tách biệt |
| **3. Vá nóng sát ngày bảo vệ** | **EAS Update** (OTA cho JS/TS & asset tĩnh) | Sửa nhanh lỗi chính tả tiếng Việt, chỉnh độ tương phản UX hoặc cập nhật cấu hình không động tới native code. **Quy tắc cứng:** Mọi bản OTA vẫn phải vượt CI (`typecheck`, `lint`, `test`, `seed-audit`); nếu nâng Expo SDK/native dependency bắt buộc đổi `runtimeVersion` và build `.apk` mới |

Cấu hình `eas.json` tham khảo tối giản cho PR khởi tạo app mobile:

```json
{
  "cli": { "version": ">= 12.0.0" },
  "build": {
    "development": {
      "developmentClient": true,
      "distribution": "internal"
    },
    "preview": {
      "distribution": "internal",
      "android": { "buildType": "apk" }
    }
  }
}
```

> **Quản lý secrets:** Tuyệt đối không đặt `PLANTNET_API_KEY`, `PLANT_ID_API_KEY`, `GEMINI_API_KEY` trong `eas.json`, mã nguồn JS/TS hay biến `EXPO_PUBLIC_*`. Các khoá server-side chỉ được nạp vào Supabase Edge Functions thông qua `supabase secrets set`.

---

## 5. Tiêu chí Nghiệm thu (Acceptance Criteria) & Rủi ro Tồn đọng

### 5.1. Tiêu chí Nghiệm thu

- [ ] **AC-01 (Độc lập Adapter):** Thay đổi từ `SupabaseCatalogRepository` + `EdgeProxyVisionAdapter` (Phase 1) sang `SqliteRegionalPackRepository` + `ModelHarnessVisionAdapter` (Phase 2) không cần sửa bất kỳ dòng logic nào trong Matching/Ranking Engine, 7 Safety Gates hay các màn hình UI.
- [ ] **AC-02 (Checksum & Rollback):** Giả lập lỗi sai 1 byte trên gói `.sqlite` hoặc lỗi `PRAGMA integrity_check` ở staging → hệ thống xoá tệp hỏng, giữ nguyên gói `active` hiện tại, không crash app và thông báo rõ tiếng Việt.
- [ ] **AC-03 (Tách DB cục bộ):** Cập nhật hoặc rollback gói vùng `.sqlite` không làm mất bản ghi trong `user_state.sqlite` (túi đồ, nguyên liệu tạm, `offline_scan_queue`).
- [ ] **AC-04 (Offline Queue An toàn):** Khi đồng bộ `OfflineScanQueue` thành công, ứng dụng không tự thêm vật liệu vào túi đồ; ảnh gốc bị strip EXIF GPS trước khi lưu và tuân thủ giới hạn `30 ảnh / 50 MB` cùng hạn `14 ngày`.
- [ ] **AC-05 (Model Harness & Eval Gate):** `ModelHarnessVisionAdapter` áp dụng Temperature Scaling, chặn nấm Top-3 (`≥ 0.15`), xử lý OOD về `'unidentified'` mà không gán nhãn an toàn; báo cáo Eval xác nhận **`0` ca** gán nhầm `toxic`/`prohibited_fungi` → `safe_whitelist` trước khi cho phép bật mặc định offline.
- [ ] **AC-06 (UX Thực địa `≥ 7:1`):** Cả chủ đề High-Contrast Daylight và OLED Dark Mode được kiểm chứng tỷ lệ tương phản `≥ 7.0:1` cho toàn bộ cặp chữ/nền thông tin và cả 6 huy hiệu an toàn ngữ nghĩa (đủ 3 kênh: màu + icon + chữ).
- [ ] **AC-07 (Tiếp cận & Điều hướng):** Body tối thiểu `16sp`, mọi nút thường `≥ 48×48dp` (`≥ 56×56dp` với nút trọng yếu), Bottom Tab Bar 5 tab đúng cấu trúc (`Quét`, `Gợi ý`, `Túi đồ`, `Bản đồ`, `Từ điển & Cài đặt`), banner disclaimer học thuật + nút gọi `112` hoạt động ổn định.
- [ ] **AC-08 (Tests, `seed-audit` & CI):** Unit test `@app-sinhton/core` đạt `≥ 90%` coverage (`100%` branch cho Safety Gates và `blurCoordinatesToGrid`); `seed-audit` exit `1` khi đưa thử dữ liệu vi phạm `AUD-01`..`AUD-07`; `.github/workflows/ci.yml` chạy trọn vẹn 5 bước trong `< 2 phút`.

### 5.2. Rủi ro Tồn đọng & Biện pháp Giảm thiểu

| Rủi ro | Mức độ | Biện pháp giảm thiểu |
| :--- | :---: | :--- |
| Lệch hiệu chuẩn model trên camera Android giá rẻ (cảm biến/màu sắc khác tập eval) | Cao | Bắt buộc eval đa thiết bị trước release; giữ `OOD` bảo thủ và nút `"Báo sai"` gắn `misidentification_reports` để thu thập mẫu cải thiện |
| Quá nhiệt / tụt pin khi chạy model on-device liên tục dưới nắng nóng | Trung bình | Suy luận theo từng lần bấm chụp (không chạy real-time liên tục 30fps), timeout `2500ms`, khuyến nghị dùng OLED Dark Mode khi pin yếu |
| Đứt gãy đồng bộ schema giữa Postgres (Supabase) và SQLite gói vùng | Trung bình | Dùng chung `schema_version` trong manifest và kiểm thử tự động bước xuất `.sqlite` trong `seed-audit`/pipeline đóng gói Phase 2 |
| Hết dung lượng điện thoại khi tải gói vùng lớn kèm ảnh queue | Thấp–TB | Kiểm tra `free_bytes >= 2.2x` trước khi tải; hiển thị rõ dung lượng gói và giới hạn cứng `offline_scan_queue` (`30 ảnh / 50 MB`) |
| Hết quota build miễn phí của EAS Build trước ngày bảo vệ Demo | Thấp | Build `.apk` theo mốc ổn định (milestone), dùng EAS Update cho chỉnh sửa JS/TS nhẹ và chỉ build lại native khi đổi dependency/SDK |
