# 03. Đặc tả Quản lý Túi đồ, Nguyên liệu Hiện có & Ghi nhớ Thực địa (Loadout & Field Memory)

> **Mã tài liệu:** `SPEC-03`  
> **Trạng thái:** Bản thiết kế chuẩn cho Phase 1 (Demo đồ án) — sẵn sàng mở rộng Phase 2  
> **Liên kết workspace:** `@app-sinhton/core` (logic quy đổi tag & kiểm tra an toàn thuần TS) · `@app-sinhton/mobile` (store, lưu trữ cục bộ & UI một tay) · `supabase/` (catalog chuẩn `gear_items`, `catalog_entries`, `entry_part_state_tags`, `material_tags`)  
> **Tài liệu liên quan:** [00-monorepo-and-core-schema.md](00-monorepo-and-core-schema.md) · [01-plant-and-material-identification.md](01-plant-and-material-identification.md) · [02-flora-distribution-and-map.md](02-flora-distribution-and-map.md) · [04-crafting-and-recipe-engine.md](04-crafting-and-recipe-engine.md) · [06-safety-governance-and-curation.md](06-safety-governance-and-curation.md) · [07-offline-harness-ux-and-ci.md](07-offline-harness-ux-and-ci.md)

---

## 1. Mục tiêu, Phạm vi & Nguyên tắc Thiết kế

Phân hệ **Loadout & Field Memory** đóng vai trò bộ nhớ trạng thái thực địa của **App-sinhton**, trả lời tức thời hai câu hỏi cốt lõi trước và trong mỗi chuyến đi:

1. *"Tôi đang mang theo những dụng cụ nào (và món nào còn dùng được)?"*
2. *"Tôi đã tìm thấy và xác nhận những nguyên liệu tự nhiên nào quanh trại, ở bộ phận/trạng thái nào, để ghép công thức ngay?"*

### 1.1. Định vị sản phẩm (Utility-first)
- **Không game hoá sưu tầm:** Không có huy hiệu "bắt đủ 100 loài", không điểm XP hay bảng xếp hạng. Túi đồ chỉ phản ánh vật dụng & nguyên liệu **thực sự hiện có** trong chuyến đi.
- **Thao tác nhanh một tay ngoài trời:** Nút bật/tắt lớn (`≥ 48×48dp`), bộ preset chuyến đi 1 chạm, chữ lớn tương phản cao cho môi trường nắng gắt và chế độ tối OLED ban đêm.
- **An toàn sinh mạng mặc định (Safety-by-Design):** Mọi dữ liệu quét đều phải qua bước con người xác nhận đặc điểm và chọn `(part, state)` trước khi kích hoạt; mọi loài nấm (`fungi`), loài bảo tồn (`is_protected = true`), loài độc (`safety_label = 'toxic'`) và bản ghi đang cách ly (`is_quarantined = true`) bị loại trừ tự động khỏi tập tag khả dụng.
- **Bền vững ngay cả khi mất sóng tạm thời:** Dù Phase 1 vận hành online-first cho catalog và nhận diện, toàn bộ túi đồ, nguyên liệu, phiên chuyến đi, lịch sử quét và ghi chú **bắt buộc lưu cục bộ trên máy** để không mất dữ liệu khi tắt app hoặc vào vùng lõm sóng.

### 1.2. Phạm vi Phase 1 vs Phase 2

| Hạng mục | Phase 1 (Demo đồ án — Online-first) | Phase 2 (Sau Demo — Offline Harness & Mở rộng) |
| :--- | :--- | :--- |
| Danh mục chuẩn (`gear_items`, `catalog_entries`, `entry_part_state_tags`, `material_tags`) | Đọc online qua `CatalogRepository` (Supabase Postgres, chỉ `status = 'approved'` và `is_quarantined = false`) kèm cache nhẹ cục bộ | Đọc từ gói vùng `.sqlite` offline có `version` + `sha256_checksum` (`SqliteRegionalPackRepository`) |
| Nguồn nguyên liệu đầu vào | Kết quả từ Edge Function proxy (`POST /functions/v1/scan-identify`) hoặc thêm thủ công từ từ điển | Cắm thêm **Model Harness** on-device qua `VisionRecognitionPort` + hàng đợi ảnh chờ quét khi có sóng |
| Dữ liệu túi đồ, chuyến đi, lịch sử quét & ghi chú | **100% cục bộ trên thiết bị** (`expo-sqlite` + `AsyncStorage`), không bắt buộc đăng nhập | Giữ local-first; tuỳ chọn bật đồng bộ cloud (Opt-in Supabase Auth, bảng riêng tách khỏi 11 bảng chuẩn) |
| Thuật toán quy đổi tag (`resolveActiveMaterialTags`) | Module thuần TypeScript trong `@app-sinhton/core` | **Tái sử dụng nguyên vẹn 100%**, không sửa UI hay domain logic |

### 1.3. Ràng buộc với 7 Quy tắc An toàn Bất biến
- **Rule 1:** Chỉ đối chiếu và kích hoạt tag từ bản ghi `catalog_entries` có `status = 'approved'` và `is_quarantined = false`; dụng cụ cá nhân tuỳ chỉnh không được tự động thoả mãn `recipe_required_gear`.
- **Rule 2:** Kết quả quét từ Vision proxy (`source = 'scanner'`) chỉ được phép kích hoạt craft tag khi `confidence ≥ 0.65` (`SAFETY_THRESHOLDS.CRAFT_MATCH_MIN`), và chỉ kích hoạt edible tag khi `confidence ≥ 0.85` (`SAFETY_THRESHOLDS.FOOD_SPICE_MATCH_MIN`) kèm checklist 3 bước vật lý; `< 0.45` (`'unidentified'`) và `0.45–0.65` (`'low_confidence'`) bị khoá không cho thêm vào túi đồ active từ kết quả quét.
- **Rule 3:** Cấm tuyệt đối mọi bản ghi `entry_type = 'fungi'` (hoặc `safety_label = 'prohibited_fungi'`) trở thành nguyên liệu active; nhóm `food_spice` chỉ cấp tag khi `edible_whitelist = true` và `safety_label = 'safe_whitelist'`.
- **Rule 4:** Không bao giờ tự động thêm vật liệu vừa quét vào túi đồ active. Bắt buộc người dùng xác nhận đặc điểm nhận dạng, tự chọn `(part, state)`, xác nhận đã đọc cảnh báo loài dễ nhầm (`lookalike_warnings`), disclaimer học thuật và số khẩn cấp `112` (`EMERGENCY_NUMBER`).
- **Rule 5:** Loài `is_protected = true` luôn hiển thị banner đỏ **"Không thu hái"**, khoá nút thêm vào kho nguyên liệu và bị loại trừ tuyệt đối trong `resolveActiveMaterialTags`.
- **Rule 6:** Nguyên liệu bị đánh dấu `is_damp = true`, `depleted`, `discarded`, `expired` hoặc dụng cụ bị `damaged` / `is_packed = false` bị loại khỏi tập active, đảm bảo động cơ xếp hạng (Spec `04`) không đẩy công thức rủi ro cao vào `READY_NOW` hay `NEAR_MATCH`.
- **Rule 7:** Metadata `review_level`, `reviewed_by`, `reviewed_at`, `sources` (`≥ 2` nguồn uy tín) và `license_tag` từ catalog được giữ nguyên để hiển thị minh bạch trên thẻ chi tiết nguyên liệu trong túi đồ.

---

## 2. Hợp đồng Chuẩn Dùng chung (Canonical Contract Alignment)

Phân hệ này tuân thủ 100% enum, tên bảng, hằng số an toàn và định dạng ID ASCII `snake_case` (`^[a-z0-9]+(_[a-z0-9]+)*$`, không dấu — `ASCII_SNAKE_CASE_REGEX`) từ [00-monorepo-and-core-schema.md](00-monorepo-and-core-schema.md) và [`packages/core/src/index.ts`](../../packages/core/src/index.ts):

- **11 bảng chuẩn trên Supabase Postgres (chỉ đọc từ client qua RLS):** `material_tags`, `material_tag_i18n`, `catalog_entries`, `entry_part_state_tags`, `entry_region_availability`, `gear_items`, `recipes`, `recipe_required_gear`, `recipe_required_tags`, `scan_cache`, `misidentification_reports`.
- **Enum cốt lõi sử dụng trực tiếp (SQL snake_case ↔ TS camelCase):**
  - `entry_type` / `EntryType`: `'plant' | 'fungi' | 'natural_material'`
  - `safety_label` / `SafetyLabel`: `'safe_whitelist' | 'craft_only' | 'caution_lookalike' | 'toxic' | 'prohibited_fungi'`
  - `part_type` / `PartType`: `'leaf' | 'stem' | 'bark' | 'wood_culm' | 'resin_sap' | 'fiber_husk' | 'rhizome_root' | 'fruit_seed' | 'flower' | 'whole_material'`
  - `material_state` / `MaterialState`: `'fresh' | 'dry' | 'aged' | 'raw' | 'any'`
  - `recipe_category` / `RecipeCategory`: `'bushcraft_utility' | 'food_spice'`
  - `risk_level` / `RiskLevel`: `'low' | 'medium' | 'high'`
  - `curation_status` / `CurationStatus`: `'draft' | 'approved' | 'archived'`
  - `review_level` / `ReviewLevel`: `'unreviewed' | 'peer_reviewed' | 'expert_verified'`
  - `license_tag` / `LicenseTag`: `'self-authored' | 'CC0' | 'CC-BY' | 'CC-BY-SA' | 'CC-BY-NC' | 'academic-only'`
  - `ScanResolution`: `'matched' | 'low_confidence' | 'unidentified' | 'blocked_fungi'`
- **Quy ước đặt tên lớp:** Các bảng SQLite cục bộ được đặt tiền tố `local_` (`local_trip_sessions`, `local_user_gear`, `local_found_materials`, `local_scan_history`, `local_field_notes`, `local_meta`) để phân biệt rạch ròi với 11 bảng chuẩn trên server.

---

## 3. Quản lý Túi đồ Mang theo (`gear_items`)

### 3.1. Danh mục dụng cụ chuẩn (10 Canonical Gear IDs)

Dữ liệu danh mục gốc nằm ở bảng `gear_items` (`GearItem` trong `@app-sinhton/core`) trên server (Phase 1) hoặc gói `.sqlite` (Phase 2). Mười mã chuẩn trong `CANONICAL_GEAR_IDS`:

| `gear_id` | Nhãn tiếng Việt (UI) | Nhóm công năng (`GearItem.category`) | Vai trò điển hình trong công thức | Ghi chú gợi ý mặc định |
| :--- | :--- | :--- | :--- | :--- |
| `dao_gam` | Dao găm / dao đi rừng | `cutting` (Cắt & gia công) | Cạo bùi nhùi, vót tre nứa, tách vỏ cây | Kiểm tra bao dao & khoá an toàn |
| `bat_lua` | Bật lửa | `fire` (Nhóm lửa) | Đánh lửa nhanh (nguồn chính) | Kiểm tra mức gas & bọc túi zip chống ẩm |
| `da_lua` | Đá lửa (ferro rod) | `fire` (Nhóm lửa) | Đánh tia lửa dự phòng khi ướt | Cạo lớp phủ bảo vệ trước khi vào rừng |
| `ca_inox` | Ca inox / nồi nhỏ | `container` (Đun nấu) | Đun sôi nước, chưng/nấu sơ chế | Không dùng ca có lớp sơn cách nhiệt mỏng |
| `day_du` | Dây dù (paracord) | `cordage` (Dây buộc) | Buộc khung lều tạm, treo đồ, cứu hộ nhẹ | Khuyến nghị cuộn 5–10 m |
| `binh_nuoc` | Bình nước cá nhân | `water` (Nước) | Chứa nước sạch / nước sau lọc thô | Ghi chú dung tích (ví dụ 1 L) |
| `vai_loc_tho` | Vải lọc thô / khăn rằn | `water` (Nước) | Lọc cặn thô bước đầu trước khi đun sôi | Giặt sạch, chỉ dùng cho lọc/vệ sinh |
| `tam_bat_nho` | Tấm bạt nhỏ | `shelter` (Che trú) | Mái che mưa tạm, trải lót cách ẩm | Kiểm tra khoen buộc & dây neo |
| `cua_gap` | Cưa gấp cầm tay | `cutting` (Cắt & gia công) | Cắt cành khô, tre nứa an toàn | Gập gọn và khoá lưỡi khi di chuyển |
| `den_pin` | Đèn pin / đèn đội đầu | `lighting` (Chiếu sáng) | Thao tác ban đêm, phát tín hiệu SOS | Kiểm tra pin / mang pin dự phòng |

### 3.2. Bộ Preset chuyến đi (Trip Gear Presets)

Preset là tập cấu hình tĩnh kiểm duyệt sẵn (ship cùng `@app-sinhton/core`) giúp người dùng thiết lập túi đồ trong 1 chạm trước chuyến đi:

| `preset_id` | Tên hiển thị (UI) | Danh sách `gear_id` đi kèm | Số món | Ghi chú vận hành thực địa |
| :--- | :--- | :--- | :---: | :--- |
| `day_hike` | Dã ngoại trong ngày | `dao_gam`, `bat_lua`, `binh_nuoc`, `day_du`, `vai_loc_tho`, `den_pin` | 6 | Ưu tiên nhẹ gọn; có đèn pin phòng trường hợp xuống núi muộn |
| `overnight_camp` | Cắm trại qua đêm | `dao_gam`, `bat_lua`, `da_lua`, `ca_inox`, `day_du`, `binh_nuoc`, `vai_loc_tho`, `tam_bat_nho`, `cua_gap`, `den_pin` | 10 | Đủ 10 món chuẩn cho nhóm lửa dự phòng, lọc–đun nước và dựng trại |
| `deep_trek` | Trekking rừng sâu | `dao_gam`, `bat_lua`, `da_lua`, `ca_inox`, `day_du`, `binh_nuoc`, `vai_loc_tho`, `tam_bat_nho`, `cua_gap`, `den_pin` | 10 | Tự động kèm nhắc nhở: kiểm tra lửa kép (`bat_lua` + `da_lua`), bọc chống ẩm và chuẩn bị thông tin khẩn cấp `112` |
| `minimalist` | Tối giản | `dao_gam`, `da_lua`, `ca_inox`, `day_du`, `binh_nuoc` | 5 | Bộ cốt lõi siêu nhẹ; UI gợi ý cân nhắc thêm `bat_lua` và `den_pin` |

**Quy tắc áp dụng preset (Apply Mode):**
- **`merge` (Mặc định):** Bật `isPacked = true` cho các `gear_id` thuộc preset; **giữ nguyên** các món khác người dùng đã bật và giữ nguyên `customNoteVi`, `quantity`, `condition` của các món đã có.
- **`replace`:** Chỉ bật đúng danh sách thuộc preset, tắt `isPacked = false` cho các món chuẩn còn lại (hiện hộp thoại xác nhận trước khi chạy), vẫn **giữ lại** `customNoteVi` để không mất ghi chú cũ khi bật lại.

### 3.3. Tình trạng dụng cụ, ghi chú tuỳ chỉnh & đồ cá nhân ngoài danh mục

- **Ghi chú tuỳ chỉnh (`customNoteVi`):** Tối đa 200 ký tự trên từng món (ví dụ: `"Bật lửa xanh còn ~30% gas"`, `"Dây 550 dài 12m"`).
- **Trạng thái khả dụng (`condition`):**
  - `'ready'`: Sẵn sàng sử dụng → **được tính** vào `activeGearIds` (nếu `isPacked === true`).
  - `'low'`: Sắp hết / xuống cấp nhẹ (ví dụ gas yếu, pin yếu) → **vẫn được tính** vào `activeGearIds` nhưng hiển thị badge vàng cảnh báo trên công thức liên quan.
  - `'damaged'`: Hỏng / hết hoàn toàn (ví dụ bật lửa hết gas, bình nứt) → **bị loại trừ** khỏi `activeGearIds` để không tạo kết quả `READY_NOW` giả (bám sát Rule 6).
- **Dụng cụ cá nhân ngoài danh mục (`isCustom = true`):** Cho phép người dùng ghi nhớ thêm đồ riêng (ví dụ `"Còi cứu hộ"`, `"Áo mưa bộ"`, `"Sạc dự phòng"`). ID sinh nội bộ dạng `custom_<uuid>`. **Ràng buộc an toàn:** Dụng cụ tuỳ chỉnh **không bao giờ** được tự động ánh xạ vào 10 `gear_id` chuẩn để mở khoá công thức `recipes`, tránh vi phạm Rule 1.

### 3.4. Quy chuẩn UX bật/tắt nhanh một tay
- Thanh chuyển Preset & bộ lọc nhóm (*Tất cả / Đã mang / Chưa mang / Hỏng*) đặt ở nửa dưới màn hình (thumb zone).
- Mỗi dòng dụng cụ có vùng chạm switch tối thiểu `48×48dp`; chạm thân dòng để mở bottom sheet chỉnh `quantity`, `condition` và `customNoteVi`.
- Cập nhật lạc quan (optimistic update) ngay trên Zustand store và ghi xuống SQLite bất đồng bộ; nếu ghi lỗi thì rollback và hiện toast tiếng Việt rõ ràng kèm nút thử lại.
- Hiển thị bộ đếm nhanh trên header: *"Đang mang: 7/10 món chuẩn · 1 món cần lưu ý"*.

---

## 4. Quản lý Nguyên liệu Tự nhiên Hiện có (`FoundMaterialRecord`)

### 4.1. Mô hình dữ liệu mở rộng từ `@app-sinhton/core`

[`packages/core/src/index.ts`](../../packages/core/src/index.ts) đã khai báo hợp đồng cơ sở `FoundMaterialRecord` (`localId`, `entryId`, `part`, `state`, `quantityLevel`, `acquiredAt`, `source`, `confirmedChecklist`, `notesVi?`, `isActive`) cùng `CANONICAL_MATERIAL_TAGS` (16 mã) và `CANONICAL_GEAR_IDS` (10 mã). Phân hệ Loadout & Field Memory mở rộng hợp đồng đó thành `InventoryMaterialRecord` để lưu trữ đầy đủ checklist xác nhận, vòng đời trạng thái và ô lưới địa lý đã làm mờ:

```ts
import {
  CANONICAL_GEAR_IDS,
  CANONICAL_MATERIAL_TAGS,
  SAFETY_THRESHOLDS,
  type CatalogEntry,
  type EntryPartStateTag,
  type EntryType,
  type FoundMaterialRecord,
  type LicenseTag,
  type MaterialState,
  type PartType,
  type ReviewLevel,
  type SafetyLabel,
} from '@app-sinhton/core';

/**
 * Nhóm 3 tag liên quan thực phẩm/tiếp xúc đồ ăn trong CANONICAL_MATERIAL_TAGS.
 * Lớp phòng thủ phụ (defense-in-depth) đi kèm cờ `MaterialTag.isEdibleTag` từ DB.
 */
export const CANONICAL_EDIBLE_TAG_IDS: ReadonlySet<string> = new Set([
  'gia_vi_thom_an_toan',
  'la_goi_nuong_an_toan',
  'vi_chua_tu_nhien_an_toan',
]);

export type GearCondition = 'ready' | 'low' | 'damaged';
export type QuantityLevel = FoundMaterialRecord['quantityLevel']; // 'low' | 'medium' | 'high'
export type MaterialSource = FoundMaterialRecord['source']; // 'scanner' | 'manual'

export type MaterialLifecycleStatus =
  | 'pending_confirmation'
  | 'active'
  | 'depleted'
  | 'discarded'
  | 'blocked';

export type DiscardReason =
  | 'used_up'
  | 'spoiled_or_wet'
  | 'suspected_misid'
  | 'protected_release'
  | 'trip_ended';

export interface UserGearSelection {
  tripId: string;
  gearId: string; // Một trong CANONICAL_GEAR_IDS hoặc `custom_<uuid>`
  isCustom: boolean;
  displayNameVi: string;
  isPacked: boolean;
  quantity: number;
  condition: GearCondition;
  customNoteVi: string | null;
  updatedAt: string; // ISO 8601 UTC
}

export interface MaterialChecklistDetail {
  traitsConfirmed: boolean;
  partStateConfirmed: boolean;
  lookalikeWarningAcknowledged: boolean;
  food3StepCompleted: boolean;
  food3StepItems: Array<{
    stepKey: string;
    labelVi: string;
    checked: boolean;
  }>;
  confirmedAt: string | null; // ISO 8601 UTC
}

/**
 * Bản ghi mở rộng dùng trong lưu trữ chuyến đi và resolveActiveMaterialTags().
 * Kế thừa trực tiếp FoundMaterialRecord trong @app-sinhton/core:
 * - `confirmedChecklist` luôn bằng `true` khi 3 cờ cơ bản đều `true`
 * - `isActive` luôn bằng `lifecycleStatus === 'active'`
 */
export interface InventoryMaterialRecord extends FoundMaterialRecord {
  tripSessionId: string;
  entryTypeSnapshot: EntryType;
  safetyLabelSnapshot: SafetyLabel;
  edibleWhitelistSnapshot: boolean;
  isProtectedSnapshot: boolean;
  reviewLevelSnapshot: ReviewLevel;
  licenseTagSnapshot: LicenseTag;
  /** Cờ ẩm thực địa (ví dụ sau mưa) — độc lập với enum MaterialState */
  isDamp: boolean;
  lifecycleStatus: MaterialLifecycleStatus;
  updatedAt: string; // ISO 8601 UTC
  expiresAt: string | null; // Gợi ý kiểm tra lại độ tươi/chất lượng
  scanHistoryId: string | null;
  /** Độ tin cậy 0..1 khi source === 'scanner'; null khi source === 'manual' */
  scanConfidence: number | null;
  checklistDetail: MaterialChecklistDetail;
  /** Mã ô lưới 0.25° từ blurCoordinatesToGrid(), ví dụ "grid_21p00_105p75" */
  approxGridCellId: string | null;
  discardReason: DiscardReason | null;
  syncState: 'local_only' | 'pending_sync' | 'synced';
}
```

> **Ghi chú tương thích schema:** Các cột `*Snapshot` chỉ dùng để hiển thị tức thời khi chưa có mạng. Khi `resolveActiveMaterialTags()` chạy với dữ liệu `CatalogEntry` hiện hành, hàm **luôn ưu tiên bản ghi live trong catalog** (kể cả `status`, `isQuarantined`, `isProtected`, `safetyLabel`, `edibleWhitelist`) để bảo vệ người dùng ngay khi server cập nhật lại mức độ an toàn.

### 4.2. Cổng kiểm tra trước khi thêm vào kho (`stage` → `confirm`)

Không có lối tắt nào cho phép ghi thẳng từ camera thành `lifecycleStatus = 'active'`.

| Điều kiện đầu vào | Hành động của hệ thống |
| :--- | :--- |
| `entryType === 'fungi'` hoặc `safetyLabel === 'prohibited_fungi'` | Chuyển thẳng `lifecycleStatus = 'blocked'`, hiển thị banner **"Nấm hoang dã bị khoá an toàn — Không gợi ý ăn hoặc thu hái"**. Chỉ lưu lịch sử tham khảo (`resolution = 'blocked_fungi'`), không bao giờ xuất hiện trong danh sách nguyên liệu active. |
| `isProtected === true` | Chuyển `lifecycleStatus = 'blocked'`, hiển thị banner đỏ **"Không thu hái — Loài thuộc diện bảo tồn / Sách đỏ"**. Khoá nút thêm vào kho; chỉ mở nút xem thông tin nhận dạng & lưu ghi chú quan sát. |
| `safetyLabel === 'toxic'` | Chuyển `lifecycleStatus = 'blocked'`, hiển thị cảnh báo độc tính + hotline `112`. Không cho kích hoạt tag nguyên liệu. |
| `isQuarantined === true` hoặc `status !== 'approved'` | Chuyển `lifecycleStatus = 'blocked'`, không cho thêm vào kho (Rule 1). |
| `source === 'scanner'` và `confidence < 0.45` | Không tạo `InventoryMaterialRecord`; chỉ lưu `local_scan_history` với `resolution_status = 'unidentified'`. Gợi ý chụp lại hoặc tra cứu bằng bộ lọc đặc điểm (Spec `05`). |
| `source === 'scanner'` và `0.45 ≤ confidence < 0.65` | Không cho chuyển `active` từ kết quả quét (`low_confidence`). Chỉ xem hồ sơ tham khảo; tắt toàn bộ gợi ý thực phẩm. Nếu người dùng thực sự biết rõ vật liệu, phải mở quy trình chọn thủ công (`source = 'manual'`) từ từ điển và tự xác nhận. |
| `source === 'scanner'` và `0.65 ≤ confidence < 0.85` | Cho phép người dùng xác nhận vào `active` cho **craft tags** sau khi hoàn thành `traitsConfirmed`, `partStateConfirmed`, `lookalikeWarningAcknowledged`. **Tự động khoá edible tags** (hiển thị lý do *"Độ tin cậy chưa đạt 85% cho nhóm gia vị"*). |
| `source === 'scanner'` và `confidence ≥ 0.85` (hoặc `source === 'manual'`) | Cho phép `active` cho craft tags sau xác nhận cơ bản. Chỉ mở khoá thêm **edible tags** khi `edibleWhitelist === true`, `safetyLabel === 'safe_whitelist'`, `entryType !== 'fungi'`, `isProtected === false`, và hoàn thành đủ 3 bước kiểm tra vật lý (`food3StepCompleted === true`). |

### 4.3. Cơ chế quy đổi xác định sang active `MaterialTag[]` (`resolveActiveMaterialTags`)

Hàm thuần TypeScript đặt tại `packages/core/src/inventory.ts`, không phụ thuộc `expo-sqlite`, `AsyncStorage` hay React:

```ts
export type ExclusionReasonCode =
  | 'RECORD_NOT_ACTIVE'
  | 'ENTRY_NOT_APPROVED_OR_QUARANTINED'
  | 'BLOCKED_FUNGI'
  | 'BLOCKED_PROTECTED'
  | 'BLOCKED_TOXIC'
  | 'CHECKLIST_INCOMPLETE'
  | 'LOW_SCAN_CONFIDENCE_CRAFT'
  | 'LOW_SCAN_CONFIDENCE_FOOD'
  | 'EDIBLE_NOT_WHITELISTED'
  | 'EDIBLE_CHECKLIST_INCOMPLETE'
  | 'DAMP_REQUIRES_DRY'
  | 'MATERIAL_EXPIRED';

export interface ExcludedMaterialDetail {
  localId: string;
  entryId: string;
  tagId?: string;
  reason: ExclusionReasonCode;
}

export interface TagProvenance {
  localId: string;
  entryId: string;
  part: PartType;
  state: MaterialState;
  quantityLevel: QuantityLevel;
  isEdible: boolean;
}

export interface ActiveMaterialTagResolution {
  craftTagIds: string[]; // Tập tag chế tạo/tiện ích hợp lệ (đã dedupe & sort)
  edibleTagIds: string[]; // Tập tag gia vị/thực phẩm hợp lệ (đã qua whitelist + 3 bước)
  activeTagIds: string[]; // Hợp nhất craftTagIds ∪ edibleTagIds (chỉ phục vụ hiển thị tổng quan)
  provenanceByTagId: Record<string, TagProvenance[]>;
  excluded: ExcludedMaterialDetail[];
}

export interface ResolveTagsOptions {
  /** Truyền tường minh ISO 8601 UTC để unit test hoàn toàn xác định */
  referenceTimeIso: string;
  /** Cờ `MaterialTag.isEdibleTag === true` nạp từ bảng material_tags */
  edibleTagIdSet?: ReadonlySet<string>;
  craftMinConfidence?: number; // Mặc định SAFETY_THRESHOLDS.CRAFT_MATCH_MIN (0.65)
  foodMinConfidence?: number; // Mặc định SAFETY_THRESHOLDS.FOOD_SPICE_MATCH_MIN (0.85)
}

export type CatalogSafetyProjection = Pick<
  CatalogEntry,
  'id' | 'entryType' | 'safetyLabel' | 'edibleWhitelist' | 'isProtected' | 'status' | 'isQuarantined'
>;

export function resolveActiveMaterialTags(
  records: readonly InventoryMaterialRecord[],
  catalogByEntryId: ReadonlyMap<string, CatalogSafetyProjection>,
  mappingsByEntryId: ReadonlyMap<string, readonly EntryPartStateTag[]>,
  options: ResolveTagsOptions
): ActiveMaterialTagResolution {
  const craftMin = options.craftMinConfidence ?? SAFETY_THRESHOLDS.CRAFT_MATCH_MIN;
  const foodMin = options.foodMinConfidence ?? SAFETY_THRESHOLDS.FOOD_SPICE_MATCH_MIN;
  const nowMs = Date.parse(options.referenceTimeIso);

  const craftSet = new Set<string>();
  const edibleSet = new Set<string>();
  const provenanceByTagId: Record<string, TagProvenance[]> = {};
  const excluded: ExcludedMaterialDetail[] = [];

  for (const rec of records) {
    if (rec.lifecycleStatus !== 'active' || !rec.isActive) {
      excluded.push({ localId: rec.localId, entryId: rec.entryId, reason: 'RECORD_NOT_ACTIVE' });
      continue;
    }

    // Rule 1: Chỉ phục vụ catalog_entries đang approved và không bị quarantine
    const entry = catalogByEntryId.get(rec.entryId);
    if (!entry || entry.status !== 'approved' || entry.isQuarantined) {
      excluded.push({
        localId: rec.localId,
        entryId: rec.entryId,
        reason: 'ENTRY_NOT_APPROVED_OR_QUARANTINED',
      });
      continue;
    }

    // Rule 3: Chặn tuyệt đối nấm hoang dã
    if (entry.entryType === 'fungi' || entry.safetyLabel === 'prohibited_fungi') {
      excluded.push({ localId: rec.localId, entryId: rec.entryId, reason: 'BLOCKED_FUNGI' });
      continue;
    }

    // Rule 5: Loại trừ loài bảo tồn / Sách đỏ
    if (entry.isProtected) {
      excluded.push({ localId: rec.localId, entryId: rec.entryId, reason: 'BLOCKED_PROTECTED' });
      continue;
    }

    // An toàn độc tính: loại trừ loài có độc
    if (entry.safetyLabel === 'toxic') {
      excluded.push({ localId: rec.localId, entryId: rec.entryId, reason: 'BLOCKED_TOXIC' });
      continue;
    }

    // Kiểm tra hạn tươi/chất lượng
    if (rec.expiresAt !== null && Number.isFinite(nowMs) && Date.parse(rec.expiresAt) < nowMs) {
      excluded.push({ localId: rec.localId, entryId: rec.entryId, reason: 'MATERIAL_EXPIRED' });
      continue;
    }

    // Rule 4: Bắt buộc xác nhận đủ trước khi kích hoạt tag
    const c = rec.checklistDetail;
    if (
      !rec.confirmedChecklist ||
      !c.traitsConfirmed ||
      !c.partStateConfirmed ||
      !c.lookalikeWarningAcknowledged
    ) {
      excluded.push({ localId: rec.localId, entryId: rec.entryId, reason: 'CHECKLIST_INCOMPLETE' });
      continue;
    }

    // Rule 2: Ngưỡng confidence tối thiểu cho dữ liệu từ Vision proxy
    if (rec.source === 'scanner' && (rec.scanConfidence ?? 0) < craftMin) {
      excluded.push({
        localId: rec.localId,
        entryId: rec.entryId,
        reason: 'LOW_SCAN_CONFIDENCE_CRAFT',
      });
      continue;
    }

    const candidates = mappingsByEntryId.get(rec.entryId) ?? [];
    for (const map of candidates) {
      if (map.part !== rec.part) continue;
      // Chỉ khớp đúng state hoặc mapping 'any'; KHÔNG tự suy diễn fresh -> dry
      if (map.state !== 'any' && map.state !== rec.state) continue;

      // Vật liệu yêu cầu khô nhưng đang đánh dấu ẩm (sau mưa) -> tạm khoá tag đó
      if (map.state === 'dry' && rec.isDamp) {
        excluded.push({
          localId: rec.localId,
          entryId: rec.entryId,
          tagId: map.tagId,
          reason: 'DAMP_REQUIRES_DRY',
        });
        continue;
      }

      const isEdibleTag =
        CANONICAL_EDIBLE_TAG_IDS.has(map.tagId) ||
        Boolean(options.edibleTagIdSet?.has(map.tagId));

      if (isEdibleTag) {
        if (!entry.edibleWhitelist || entry.safetyLabel !== 'safe_whitelist') {
          excluded.push({
            localId: rec.localId,
            entryId: rec.entryId,
            tagId: map.tagId,
            reason: 'EDIBLE_NOT_WHITELISTED',
          });
          continue;
        }
        if (rec.source === 'scanner' && (rec.scanConfidence ?? 0) < foodMin) {
          excluded.push({
            localId: rec.localId,
            entryId: rec.entryId,
            tagId: map.tagId,
            reason: 'LOW_SCAN_CONFIDENCE_FOOD',
          });
          continue;
        }
        if (!c.food3StepCompleted) {
          excluded.push({
            localId: rec.localId,
            entryId: rec.entryId,
            tagId: map.tagId,
            reason: 'EDIBLE_CHECKLIST_INCOMPLETE',
          });
          continue;
        }
        edibleSet.add(map.tagId);
      } else {
        craftSet.add(map.tagId);
      }

      const provList = provenanceByTagId[map.tagId] ?? [];
      provList.push({
        localId: rec.localId,
        entryId: rec.entryId,
        part: rec.part,
        state: rec.state,
        quantityLevel: rec.quantityLevel,
        isEdible: isEdibleTag,
      });
      provenanceByTagId[map.tagId] = provList;
    }
  }

  const craftTagIds = [...craftSet].sort();
  const edibleTagIds = [...edibleSet].sort();
  const activeTagIds = [...new Set([...craftTagIds, ...edibleTagIds])].sort();

  return { craftTagIds, edibleTagIds, activeTagIds, provenanceByTagId, excluded };
}
```

### 4.4. Minh hoạ quy đổi `(entry_id, part, state)` sang bộ 16 Tag chuẩn

| `entry_id` mẫu | `entry_type` / `safety_label` | `part` | `state` | `is_damp` | `source` / `confidence` | Tag phát hành vào `craftTagIds` | Tag phát hành vào `edibleTagIds` | Ghi chú an toàn |
| :--- | :--- | :--- | :--- | :---: | :--- | :--- | :--- | :--- |
| `melaleuca_cajuputi` (Tràm) | `plant` / `craft_only` | `bark` | `dry` | `false` | `scanner` / `0.78` | `xo_kho_de_chay` | — | Đạt ngưỡng craft `≥ 0.65` |
| `melaleuca_cajuputi` (Tràm) | `plant` / `craft_only` | `bark` | `dry` | `true` | `manual` | *(bị tạm khoá)* | — | Lý do `DAMP_REQUIRES_DRY` cho tới khi phơi khô |
| `imperata_cylindrica` (Cỏ lau/tranh) | `plant` / `craft_only` | `flower` | `dry` | `false` | `manual` | `xo_kho_de_chay` | — | Dùng làm bùi nhùi nhạy lửa |
| `pinus_kesiya` (Thông ba lá) | `plant` / `craft_only` | `resin_sap` | `raw` | `false` | `scanner` / `0.81` | `nhua_bat_lua`, `nhua_chong_tham` | — | Nhựa thông giàu terpene |
| `bambusa_blumeana` (Tre gai) | `plant` / `craft_only` | `wood_culm` | `aged` | `false` | `manual` | `ong_tre_nua` | — | Ống tre già cứng làm dụng cụ |
| `flint_stone` (Đá lửa tự nhiên) | `natural_material` / `craft_only` | `whole_material` | `raw` | `false` | `scanner` / `0.74` | `da_cung_danh_lua` | — | Đá cứng tạo tia lửa với thép |
| `cymbopogon_citratus` (Sả) | `plant` / `safe_whitelist` | `stem` | `fresh` | `false` | `scanner` / `0.91` + 3 bước | `tinh_dau_xua_con_trung` | `gia_vi_thom_an_toan` | Đủ cả craft & edible |
| `cymbopogon_citratus` (Sả) | `plant` / `safe_whitelist` | `stem` | `fresh` | `false` | `scanner` / `0.79` | `tinh_dau_xua_con_trung` | *(bị khoá)* | Lý do `LOW_SCAN_CONFIDENCE_FOOD` (`< 0.85`) |
| `piper_lolot` (Lá lốt) | `plant` / `safe_whitelist` | `leaf` | `fresh` | `false` | `manual` + 3 bước | — | `la_goi_nuong_an_toan`, `gia_vi_thom_an_toan` | Whitelist gia vị/gói nướng |
| `wild_mushroom_generic` | `fungi` / `prohibited_fungi` | `whole_material` | `fresh` | `false` | `scanner` / `0.99` | *(bị chặn)* | *(bị chặn)* | Rule 3: `BLOCKED_FUNGI` |
| `panax_vietnamensis` (Sâm bảo tồn) | `plant` / `caution_lookalike` (`is_protected = true`) | `rhizome_root` | `fresh` | `false` | `manual` | *(bị chặn)* | *(bị chặn)* | Rule 5: `BLOCKED_PROTECTED` — **"Không thu hái"** |
| `nerium_oleander` (Trúc đào) | `plant` / `toxic` | `leaf` | `fresh` | `false` | `scanner` / `0.93` | *(bị chặn)* | *(bị chặn)* | `BLOCKED_TOXIC` + hiện `112` |

*(Ghi chú: các `entry_id` trên là ví dụ minh hoạ tuân thủ `ASCII_SNAKE_CASE_REGEX`; danh mục thực tế trong DB có thể mở rộng liên tục không giới hạn cứng và bao phủ đủ 16 tag trong `CANONICAL_MATERIAL_TAGS`: `xo_kho_de_chay`, `nhua_bat_lua`, `go_kho_nhom_lua`, `ong_tre_nua`, `xo_soi_ben_dai`, `day_leo_deo`, `nhua_chong_tham`, `la_ban_to_che_mua`, `than_hoat_tinh_loc`, `cat_soi_loc_tho`, `tinh_dau_xua_con_trung`, `khoi_thao_moc_xua_muoi`, `gia_vi_thom_an_toan`, `la_goi_nuong_an_toan`, `vi_chua_tu_nhien_an_toan`, `da_cung_danh_lua`.)*

### 4.5. Vòng đời trạng thái & Biến đổi ngoài thực địa

- **Chuyển trạng thái khô/ẩm:**
  - Người dùng có thể nâng trạng thái `fresh` → `dry` (ví dụ sau khi phơi/sấy khô vỏ cây, cỏ tranh), lúc đó tự động đặt `isDamp = false`, tính lại `expiresAt` (kéo dài hoặc bỏ hạn tươi) và chạy lại `resolveActiveMaterialTags`.
  - Khi gặp mưa, người dùng bấm nút **"Đánh dấu bị ẩm"** (`isDamp = true`) trên nguyên liệu `dry`; hệ thống tạm vô hiệu hoá các tag yêu cầu `state = 'dry'` (không tự sửa enum `state` sang `'fresh'` vì bản chất vật liệu vẫn là vỏ/gỗ đã thu hoạch khô, chỉ tạm ẩm!). Khi sấy khô lại, người dùng tắt `isDamp = false`.
  - **An toàn khi đổi `(part, state)`:** Nếu người dùng chỉnh sửa `part` hoặc `state` khác với lúc xác nhận ban đầu, hệ thống **reset** `checklistDetail.partStateConfirmed = false`, `confirmedChecklist = false` và (nếu là loài `edibleWhitelist`) reset `food3StepCompleted = false` để buộc kiểm tra lại.
- **Hạn sử dụng kiểm tra lại (`expiresAt` mặc định):**
  - Nguyên liệu `state === 'fresh'` thuộc nhóm `food_spice` (`edibleWhitelist = true`): gợi ý kiểm tra lại sau **24 giờ**.
  - Nguyên liệu `state === 'fresh'` nhóm tiện ích: gợi ý kiểm tra lại sau **48 giờ**.
  - Nguyên liệu `dry` / `aged` / `natural_material` (`raw`): `expiresAt = null` (trừ khi người dùng tự đánh dấu ẩm/hỏng).
- **Tiêu hao & Loại bỏ:**
  - Khi người dùng hoàn thành công thức ở Spec `04` và bấm **"Trừ nguyên liệu đã dùng"**: giảm 1 nấc `high → medium → low → depleted` (khi xuống `depleted` gắn `discardReason = 'used_up'`).
  - Nút **"Loại bỏ"** cho phép chọn lý do (`spoiled_or_wet`, `suspected_misid`, `protected_release`, `trip_ended`). Riêng lý do `suspected_misid` hiển thị gợi ý mở màn hình **"Báo sai"** (`misidentification_reports`, Spec `06`).
  - **Hoàn tác ngắn hạn (`undo`):** Trong **8 giây** sau thao tác `depleted` hoặc `discarded` (trừ `suspected_misid`), hiện thanh toast *"Đã đánh dấu hết — Hoàn tác"*. Không áp dụng undo cho trạng thái `blocked`.

### 4.6. Sơ đồ vòng đời nguyên liệu (Mermaid `stateDiagram-v2`)

```mermaid
stateDiagram-v2
    [*] --> PendingConfirmation : "Quét camera (scanner) hoặc chọn từ điển (manual)"

    state "Chờ xác nhận (pending_confirmation)" as PendingConfirmation
    state "Bị khoá an toàn (blocked)" as Blocked
    state "Đang khả dụng (active)" as Active {
        state "Tươi hoặc thô (fresh / raw)" as FreshOrRaw
        state "Khô hoặc già (dry / aged)" as DryOrAged
        state "Tạm ẩm sau mưa (is_damp = true)" as DampPaused

        FreshOrRaw --> DryOrAged : "Phơi / sấy khô ngoài trại (tính lại tag)"
        DryOrAged --> DampPaused : "Đánh dấu bị ẩm (tạm khoá tag khô)"
        DampPaused --> DryOrAged : "Đã sấy khô lại (is_damp = false)"
    }
    state "Đã dùng hết (depleted)" as Depleted
    state "Đã loại bỏ (discarded)" as Discarded

    PendingConfirmation --> Blocked : "Nấm (fungi) / Bảo tồn / Độc / Scan < 0.65"
    PendingConfirmation --> Active : "Đã tích checklist + chọn (part, state)"
    PendingConfirmation --> [*] : "Người dùng huỷ"

    Active --> Blocked : "Đồng bộ catalog mới gắn bảo tồn / độc / quarantine"
    Active --> Depleted : "Trừ sau công thức đến hết (used_up)"
    Active --> Discarded : "Hỏng / Nghi nhận nhầm / Thả lại / Kết thúc chuyến"

    Depleted --> Active : "Hoàn tác trong 8 giây (undo)"
    Discarded --> Active : "Hoàn tác trong 8 giây (undo, không áp dụng nếu nghi độc)"

    Blocked --> [*] : "Chỉ lưu tham khảo ở lịch sử quét"
    Depleted --> [*] : "Lưu trữ theo phiên chuyến đi"
    Discarded --> [*] : "Lưu trữ theo phiên chuyến đi"
```

### 4.7. Sơ đồ luồng quy đổi `resolveActiveMaterialTags` (Mermaid `flowchart TD`)

```mermaid
flowchart TD
    A["Đọc InventoryMaterialRecord[] trong phiên active"] --> B{"lifecycleStatus === 'active'?"}
    B -- "Không" --> X1["Loại trừ (RECORD_NOT_ACTIVE)"]
    B -- "Có" --> C{"entry approved & !isQuarantined?"}
    C -- "Không" --> X2["Loại trừ (ENTRY_NOT_APPROVED_OR_QUARANTINED)"]
    C -- "Có" --> D{"fungi / protected / toxic?"}
    D -- "Có" --> X3["Chặn cứng theo Rule 3 & Rule 5"]
    D -- "Không" --> E{"Chưa hết hạn & đủ checklist cơ bản?"}
    E -- "Không" --> X4["Loại trừ (EXPIRED / CHECKLIST_INCOMPLETE)"]
    E -- "Có" --> F{"source === 'scanner' và conf < 0.65?"}
    F -- "Có" --> X5["Loại trừ (LOW_SCAN_CONFIDENCE_CRAFT)"]
    F -- "Không" --> G["Khớp mapping (entryId, part, state hoặc 'any')"]
    G --> H{"mapping.state === 'dry' và isDamp?"}
    H -- "Có" --> X6["Tạm khoá tag khô (DAMP_REQUIRES_DRY)"]
    H -- "Không" --> I{"Tag thuộc nhóm thực phẩm (edible)?"}
    I -- "Không" --> J["Thêm vào craftTagIds + ghi provenance"]
    I -- "Có" --> K{"whitelist + safe_whitelist + 3 bước + conf >= 0.85 (nếu scan)?"}
    K -- "Không" --> X7["Khoá tag thực phẩm (giữ log lý do)"]
    K -- "Có" --> L["Thêm vào edibleTagIds + ghi provenance"]
```

---

## 5. Phiên chuyến đi (`TripSession`), Lịch sử quét & Ghi chú thực địa

### 5.1. Chiến lược lưu trữ cục bộ Phase 1 (`expo-sqlite` + `AsyncStorage`)

- **`AsyncStorage` (Key–Value siêu nhẹ, prefix `@app_sinhton:`):**
  - `@app_sinhton:active_trip_id` — `string | null`
  - `@app_sinhton:theme_mode` — `'daylight' | 'oled_dark' | 'system'`
  - `@app_sinhton:last_preset_id` — `'day_hike' | 'overnight_camp' | 'deep_trek' | 'minimalist' | null`
  - `@app_sinhton:last_region_code` — `string | null` (vùng chọn thủ công hoặc từ lưới `0.25°`)
  - `@app_sinhton:gps_consent_granted` — `'true' | 'false'`
  - `@app_sinhton:save_scan_thumbnails` — `'true' | 'false'` (mặc định `'false'`)
  - `@app_sinhton:disclaimer_ack_version` — `string`
  - `@app_sinhton:last_catalog_sync_at` — ISO 8601 string
- **`expo-sqlite` (`app_sinhton_local.db`, quản lý migration qua `PRAGMA user_version`):** Lưu toàn bộ dữ liệu có cấu trúc, cần truy vấn/lọc/index, bảo đảm toàn vẹn giao dịch (transaction) khi tạo chuyến đi, trừ nguyên liệu hoặc dọn dẹp dữ liệu hết hạn.

### 5.2. Schema DDL `expo-sqlite` (bản `user_version = 1`)

```sql
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS local_trip_sessions (
  trip_id TEXT PRIMARY KEY,
  title_vi TEXT NOT NULL,
  region_code TEXT,
  habitat_code TEXT,
  preset_id TEXT,
  status TEXT NOT NULL CHECK (status IN ('planning', 'active', 'completed', 'archived')),
  started_at TEXT,
  ended_at TEXT,
  notes_vi TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS local_user_gear (
  trip_id TEXT NOT NULL,
  gear_id TEXT NOT NULL,
  is_custom INTEGER NOT NULL DEFAULT 0 CHECK (is_custom IN (0, 1)),
  display_name_vi TEXT NOT NULL,
  is_packed INTEGER NOT NULL DEFAULT 0 CHECK (is_packed IN (0, 1)),
  quantity INTEGER NOT NULL DEFAULT 1 CHECK (quantity >= 1),
  condition TEXT NOT NULL DEFAULT 'ready' CHECK (condition IN ('ready', 'low', 'damaged')),
  custom_note_vi TEXT,
  updated_at TEXT NOT NULL,
  PRIMARY KEY (trip_id, gear_id),
  FOREIGN KEY (trip_id) REFERENCES local_trip_sessions(trip_id) ON DELETE CASCADE
);

-- Tạo trước local_found_materials để thoả FK nghiêm ngặt khi bật PRAGMA foreign_keys = ON
CREATE TABLE IF NOT EXISTS local_scan_history (
  scan_id TEXT PRIMARY KEY,
  trip_id TEXT,
  image_sha256 TEXT NOT NULL,
  thumbnail_local_uri TEXT, -- Mặc định NULL; chỉ lưu opt-in ≤ 256px, không EXIF, tự xoá ≤ 7 ngày
  provider TEXT NOT NULL CHECK (
    provider IN ('plantnet', 'plant_id', 'gemini_vision', 'local_model_harness', 'cache')
  ),
  resolution_status TEXT NOT NULL CHECK (
    resolution_status IN ('matched', 'low_confidence', 'unidentified', 'blocked_fungi')
  ),
  has_protected_warning INTEGER NOT NULL DEFAULT 0 CHECK (has_protected_warning IN (0, 1)),
  entry_id TEXT,
  confidence REAL CHECK (confidence IS NULL OR (confidence >= 0.0 AND confidence <= 1.0)),
  selected_part TEXT,
  selected_state TEXT,
  added_to_inventory INTEGER NOT NULL DEFAULT 0 CHECK (added_to_inventory IN (0, 1)),
  reported_misid INTEGER NOT NULL DEFAULT 0 CHECK (reported_misid IN (0, 1)),
  approx_grid_cell_id TEXT,
  scanned_at TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  FOREIGN KEY (trip_id) REFERENCES local_trip_sessions(trip_id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS local_found_materials (
  local_id TEXT PRIMARY KEY,
  trip_session_id TEXT NOT NULL,
  entry_id TEXT NOT NULL,
  entry_type_snapshot TEXT NOT NULL CHECK (entry_type_snapshot IN ('plant', 'fungi', 'natural_material')),
  safety_label_snapshot TEXT NOT NULL CHECK (
    safety_label_snapshot IN ('safe_whitelist', 'craft_only', 'caution_lookalike', 'toxic', 'prohibited_fungi')
  ),
  edible_whitelist_snapshot INTEGER NOT NULL DEFAULT 0 CHECK (edible_whitelist_snapshot IN (0, 1)),
  is_protected_snapshot INTEGER NOT NULL DEFAULT 0 CHECK (is_protected_snapshot IN (0, 1)),
  review_level_snapshot TEXT NOT NULL CHECK (
    review_level_snapshot IN ('unreviewed', 'peer_reviewed', 'expert_verified')
  ),
  license_tag_snapshot TEXT NOT NULL CHECK (
    license_tag_snapshot IN ('self-authored', 'CC0', 'CC-BY', 'CC-BY-SA', 'CC-BY-NC', 'academic-only')
  ),
  part TEXT NOT NULL CHECK (
    part IN ('leaf', 'stem', 'bark', 'wood_culm', 'resin_sap', 'fiber_husk', 'rhizome_root', 'fruit_seed', 'flower', 'whole_material')
  ),
  state TEXT NOT NULL CHECK (state IN ('fresh', 'dry', 'aged', 'raw', 'any')),
  is_damp INTEGER NOT NULL DEFAULT 0 CHECK (is_damp IN (0, 1)),
  quantity_level TEXT NOT NULL CHECK (quantity_level IN ('low', 'medium', 'high')),
  lifecycle_status TEXT NOT NULL CHECK (
    lifecycle_status IN ('pending_confirmation', 'active', 'depleted', 'discarded', 'blocked')
  ),
  is_active INTEGER NOT NULL DEFAULT 0 CHECK (is_active IN (0, 1)),
  acquired_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  expires_at TEXT,
  source TEXT NOT NULL CHECK (source IN ('scanner', 'manual')),
  scan_history_id TEXT,
  scan_confidence REAL CHECK (scan_confidence IS NULL OR (scan_confidence >= 0.0 AND scan_confidence <= 1.0)),
  confirmed_checklist INTEGER NOT NULL DEFAULT 0 CHECK (confirmed_checklist IN (0, 1)),
  checklist_detail_json TEXT NOT NULL,
  notes_vi TEXT CHECK (notes_vi IS NULL OR length(notes_vi) <= 500),
  approx_grid_cell_id TEXT,
  discard_reason TEXT CHECK (
    discard_reason IS NULL OR discard_reason IN ('used_up', 'spoiled_or_wet', 'suspected_misid', 'protected_release', 'trip_ended')
  ),
  sync_state TEXT NOT NULL DEFAULT 'local_only' CHECK (sync_state IN ('local_only', 'pending_sync', 'synced')),
  FOREIGN KEY (trip_session_id) REFERENCES local_trip_sessions(trip_id) ON DELETE CASCADE,
  FOREIGN KEY (scan_history_id) REFERENCES local_scan_history(scan_id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS local_field_notes (
  note_id TEXT PRIMARY KEY,
  trip_id TEXT NOT NULL,
  linked_entry_id TEXT,
  linked_local_id TEXT,
  linked_recipe_id TEXT,
  content_vi TEXT NOT NULL CHECK (length(content_vi) <= 1000),
  approx_grid_cell_id TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY (trip_id) REFERENCES local_trip_sessions(trip_id) ON DELETE CASCADE,
  FOREIGN KEY (linked_local_id) REFERENCES local_found_materials(local_id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS local_meta (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_local_found_trip_status
  ON local_found_materials (trip_session_id, lifecycle_status);
CREATE INDEX IF NOT EXISTS idx_local_scan_time
  ON local_scan_history (scanned_at DESC);
CREATE INDEX IF NOT EXISTS idx_local_notes_trip
  ON local_field_notes (trip_id, updated_at DESC);
```

### 5.3. Quy tắc ánh xạ SQLite (`snake_case`) ↔ TypeScript (`camelCase`)
Tầng repository cục bộ (`apps/mobile/src/adapters/localInventoryStorage.ts`) chịu trách nhiệm duy nhất chuyển đổi giữa cột SQLite (`local_id`, `trip_session_id`, `is_damp` `0|1`, `checklist_detail_json`, `approx_grid_cell_id`) và đối tượng `InventoryMaterialRecord` trong `@app-sinhton/core`, giữ domain logic thuần TS không bị dính cú pháp SQL.

### 5.4. Quy tắc vòng đời Phiên chuyến đi (`TripSession`) & Lịch sử quét
- **Khởi tạo mặc định lần đầu mở app:** Nếu chưa có phiên `active`, tự động tạo phiên `"Chuyến đi mặc định"` (status `'active'`) để người dùng bật/tắt dụng cụ ngay mà không bị chặn bởi form tạo chuyến đi.
- **Kết thúc chuyến đi (`completeTrip`):**
  1. Hiển thị bản tóm tắt gọn (số vật liệu còn lại, phân tách *Tươi / Gia vị* vs *Khô / Bền*).
  2. Khuyến nghị mặc định **loại bỏ** toàn bộ nguyên liệu `fresh` và `edibleWhitelist` (`discardReason = 'trip_ended'`) để tránh nhầm đồ cũ.
  3. Cho phép tuỳ chọn giữ sang chuyến mới đối với **túi đồ (`local_user_gear`)** và nguyên liệu khô bền nếu người dùng xác nhận còn dùng tốt.
  4. Xoá toàn bộ `thumbnail_local_uri` (nếu từng bật opt-in) gắn với chuyến đi đó.
- **Giới hạn Lịch sử quét (`local_scan_history`):** Giữ tối đa **200 bản ghi gần nhất** (cắt theo LRU) và **TTL 30 ngày**; hàm `pruneExpiredData()` chạy tự động khi mở app (cold start) và khi chuyển nền.
- **Ghi chú thực địa (`local_field_notes`):** Có thể gắn liên kết tới 1 `entry_id`, 1 `local_id` trong túi đồ, hoặc 1 `recipe_id` (ví dụ *"Bãi cỏ tranh khô nằm phía đông suối chính — dễ lấy sau trưa"*). Hỗ trợ sửa/xoá hoàn toàn offline.

### 5.5. Hợp đồng Zustand Store (`apps/mobile/src/store/inventoryStore.ts`)

```ts
import type {
  ActiveMaterialTagResolution,
  CatalogSafetyProjection,
  DiscardReason,
  GearCondition,
  InventoryMaterialRecord,
  MaterialChecklistDetail,
  QuantityLevel,
  UserGearSelection,
} from '@app-sinhton/core';
import type {
  EntryPartStateTag,
  MaterialState,
  PartType,
  ScanProvider,
  ScanResolution,
} from '@app-sinhton/core';

export type TripPresetId =
  | 'day_hike'
  | 'overnight_camp'
  | 'deep_trek'
  | 'minimalist';

export interface TripSession {
  tripId: string;
  titleVi: string;
  regionCode: string | null;
  habitatCode: string | null;
  presetId: TripPresetId | null;
  status: 'planning' | 'active' | 'completed' | 'archived';
  startedAt: string | null;
  endedAt: string | null;
  notesVi: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface LocalScanHistoryRecord {
  scanId: string;
  tripId: string | null;
  imageSha256: string;
  thumbnailLocalUri: string | null;
  provider: ScanProvider;
  resolutionStatus: ScanResolution;
  hasProtectedWarning: boolean;
  entryId: string | null;
  confidence: number | null;
  selectedPart: PartType | null;
  selectedState: MaterialState | null;
  addedToInventory: boolean;
  reportedMisid: boolean;
  approxGridCellId: string | null;
  scannedAt: string;
  expiresAt: string;
}

export interface FieldNoteRecord {
  noteId: string;
  tripId: string;
  linkedEntryId: string | null;
  linkedLocalId: string | null;
  linkedRecipeId: string | null;
  contentVi: string;
  approxGridCellId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface UndoMaterialSnapshot {
  localId: string;
  previousStatus: 'active';
  previousQuantity: QuantityLevel;
  previousDiscardReason: DiscardReason | null;
  expiresUndoAtMs: number; // Date.now() + 8000
}

export interface InventoryStoreState {
  isHydrated: boolean;
  persistenceError: string | null;
  activeTripId: string | null;
  trips: TripSession[];
  gearSelections: Record<string, UserGearSelection>; // key: gearId
  foundMaterials: InventoryMaterialRecord[];
  scanHistory: LocalScanHistoryRecord[];
  fieldNotes: FieldNoteRecord[];
  lastUndo: UndoMaterialSnapshot | null;

  // Actions — Hydration & Trips
  hydrate: () => Promise<void>;
  createTrip: (input: {
    titleVi: string;
    regionCode?: string | null;
    habitatCode?: string | null;
    presetId?: TripPresetId | null;
    carryOverGear?: boolean;
  }) => Promise<string>;
  switchTrip: (tripId: string) => Promise<void>;
  completeTrip: (tripId: string, options: { keepDryMaterials: boolean }) => Promise<void>;

  // Actions — Gear
  applyGearPreset: (presetId: TripPresetId, mode: 'merge' | 'replace') => Promise<void>;
  toggleGear: (gearId: string) => Promise<void>;
  updateGearMeta: (
    gearId: string,
    patch: { quantity?: number; condition?: GearCondition; customNoteVi?: string | null }
  ) => Promise<void>;
  addCustomGear: (displayNameVi: string, customNoteVi?: string | null) => Promise<string>;
  removeCustomGear: (gearId: string) => Promise<void>;

  // Actions — Found Materials
  stageScanCandidate: (
    candidate: Omit<InventoryMaterialRecord, 'lifecycleStatus' | 'isActive'>
  ) => Promise<string>;
  confirmAndActivateMaterial: (
    localId: string,
    confirmation: {
      part: PartType;
      state: MaterialState;
      quantityLevel: QuantityLevel;
      traitsConfirmed: boolean;
      partStateConfirmed: boolean;
      lookalikeWarningAcknowledged: boolean;
      food3StepCompleted?: boolean;
      food3StepItems?: MaterialChecklistDetail['food3StepItems'];
      notesVi?: string;
    },
    liveEntry: CatalogSafetyProjection
  ) => Promise<{ activated: boolean; reason?: string }>;
  transitionMaterialState: (localId: string, nextState: MaterialState) => Promise<void>;
  toggleMaterialDamp: (localId: string, isDamp: boolean) => Promise<void>;
  adjustMaterialQuantity: (localId: string, nextLevel: QuantityLevel) => Promise<void>;
  consumeMaterialsForRecipe: (localIds: string[]) => Promise<void>;
  discardMaterial: (localId: string, reason: DiscardReason) => Promise<void>;
  undoLastMaterialChange: () => Promise<boolean>;

  // Actions — History, Notes, Safety Sync & Retention
  recordScanHistory: (entry: Omit<LocalScanHistoryRecord, 'scanId' | 'expiresAt'>) => Promise<string>;
  markScanReported: (scanId: string) => Promise<void>;
  addFieldNote: (note: Omit<FieldNoteRecord, 'noteId' | 'createdAt' | 'updatedAt'>) => Promise<string>;
  updateFieldNote: (noteId: string, contentVi: string) => Promise<void>;
  deleteFieldNote: (noteId: string) => Promise<void>;
  reconcileWithCatalog: (
    catalogByEntryId: ReadonlyMap<string, CatalogSafetyProjection>
  ) => Promise<{ blockedCount: number }>;
  pruneExpiredData: () => Promise<void>;
  clearAllLocalData: () => Promise<void>;
}

/**
 * Selector chuẩn giao tiếp sang Động cơ Công thức (Spec 04):
 * - selectActiveGearIds: chỉ lấy gear chuẩn (!isCustom && isPacked && condition !== 'damaged')
 * - selectResolvedActiveTags: gọi trực tiếp resolveActiveMaterialTags() trong @app-sinhton/core
 */
export type SelectActiveGearIds = (state: InventoryStoreState) => string[];
export type SelectResolvedActiveTags = (
  state: InventoryStoreState,
  catalogByEntryId: ReadonlyMap<string, CatalogSafetyProjection>,
  mappingsByEntryId: ReadonlyMap<string, readonly EntryPartStateTag[]>,
  referenceTimeIso: string
) => ActiveMaterialTagResolution;
```

### 5.6. Phương án mở rộng đồng bộ cloud (Phase 2 — Tuỳ chọn tài khoản)
- **Không nằm trong 11 bảng chuẩn của Phase 1.** Khi triển khai tài khoản opt-in sau Demo:
  - Đề xuất tạo nhóm bảng riêng `user_trip_sessions`, `user_gear_inventory`, `user_found_materials`, `user_field_notes` trên Supabase Postgres với chính sách RLS bắt buộc `auth.uid() = user_id` cho mọi thao tác `SELECT / INSERT / UPDATE / DELETE`.
  - **Không đồng bộ `image_sha256` kèm ảnh thô** hay toạ độ GPS chính xác lên cloud; chỉ đồng bộ `approx_grid_cell_id` (nếu người dùng cho phép).
  - **Chiến lược giải quyết xung đột (Conflict Resolution):**
    - Ghi chú và cài đặt dụng cụ: `Last-Write-Wins` theo `updatedAt` UTC.
    - Trạng thái an toàn của `InventoryMaterialRecord`: **Safety-first merge** — nếu một thiết bị hoặc bản catalog mới đánh dấu `blocked` hoặc `discarded (suspected_misid)`, trạng thái nghiêm ngặt hơn **luôn thắng**, không bao giờ tự hồi sinh thành `active`.
    - Khi đồng bộ xong, chạy lại `reconcileWithCatalog()` để bảo đảm không có loài đã bị rút duyệt/cách ly nào lọt vào `active`.

---

## 6. Chính sách Không lưu Ảnh thô & Toạ độ Chính xác Dài hạn

| Loại dữ liệu nhạy cảm | Cơ chế xử lý tại thiết bị | Có lưu `expo-sqlite` / `AsyncStorage`? | Có gửi lên server / lưu dài hạn? | Thời gian lưu & Cơ chế xoá |
| :--- | :--- | :---: | :---: | :--- |
| Ảnh camera gốc độ phân giải cao | Resize ≤ 1280px JPEG, strip toàn bộ metadata EXIF/GPS trước khi gửi proxy (Spec `01`) | **Không** | Chỉ gửi qua `POST /functions/v1/scan-identify` để phân loại; không lưu kho dài hạn trên server | Xoá file tạm trong cache HĐH ngay sau khi nhận response (hoặc khi lỗi mạng hoàn tất) |
| Mã băm ảnh (`image_sha256`) | Tính SHA-256 trên byte ảnh đã strip EXIF | Có (`local_scan_history`) | Có (phục vụ lookup `scan_cache`, Spec `01`) | Tự xoá sau 30 ngày / vượt quá 200 bản ghi LRU |
| Thumbnail tham khảo cục bộ | Mặc định **TẮT** (`save_scan_thumbnails = false`). Nếu người dùng bật: nén ≤ 256px JPEG, không EXIF | Chỉ lưu URI file sandbox nội bộ | **Không** (chỉ đính kèm khi người dùng chủ động tick đồng ý gửi `misidentification_reports`, Spec `06`) | Tự động xoá sau **7 ngày** hoặc ngay khi kết thúc chuyến đi |
| Toạ độ GPS chính xác (`lat`, `lon`) | Chỉ xin quyền foreground khi người dùng bật; gọi `blurCoordinatesToGrid(lat, lon, 0.25)` trên RAM (Spec `02`) | **Không** | **Không bao giờ** | Huỷ khỏi RAM ngay sau khi tính ra `approxGridCellId` |
| Ô lưới thô (`approx_grid_cell_id`, ~25–28 km) | Chuỗi ví dụ `"grid_21p00_105p75"` | Có (nullable) | Chỉ dùng để truy vấn `entry_region_availability` (Spec `02`) | Xoá cùng bản ghi chuyến đi/lịch sử khi người dùng xoá dữ liệu |

**Minh bạch & Quyền kiểm soát của người dùng:** Trong mục *Cài đặt & Quyền riêng tư*, cung cấp 2 nút hành động rõ ràng:
1. **"Xoá lịch sử quét & thumbnail"** (giữ lại túi đồ và ghi chú).
2. **"Xoá toàn bộ dữ liệu chuyến đi cục bộ"** (kèm xác nhận 2 bước, reset về trạng thái sạch và xoá sạch cache file ảnh tạm).

---

## 7. Tiêu chí Nghiệm thu (Acceptance Criteria) & Test Cases Bắt buộc

### 7.1. Tiêu chí nghiệm thu (AC)

| Mã | Tiêu chí nghiệm thu | Cách kiểm chứng |
| :--- | :--- | :--- |
| `AC-INV-01` | Hiển thị đầy đủ 10 `gear_id` chuẩn ASCII `snake_case`, không chứa ký tự tiếng Việt có dấu trong ID. | Kiểm tra seed + unit test `ASCII_SNAKE_CASE_REGEX`. |
| `AC-INV-02` | Áp dụng đủ 4 preset (`day_hike`, `overnight_camp`, `deep_trek`, `minimalist`) với cả 2 chế độ `merge` (giữ ghi chú cũ) và `replace` (có hộp thoại xác nhận). | Unit test store + test UI. |
| `AC-INV-03` | Dụng cụ `condition = 'damaged'` và dụng cụ tuỳ chỉnh (`isCustom = true`) **không** xuất hiện trong `selectActiveGearIds()`. | Unit test selector. |
| `AC-INV-04` | Kết quả quét camera không bao giờ tự động vào `lifecycleStatus = 'active'` khi chưa đủ xác nhận đặc điểm, `(part, state)` và cảnh báo loài dễ nhầm. | Test luồng `stage` → `confirm`. |
| `AC-INV-05` | Mọi bản ghi `entryType = 'fungi'`, `safetyLabel = 'toxic'`, `isProtected = true`, hoặc `isQuarantined = true` bị chặn (`blocked`) và loại trừ tuyệt đối khỏi `resolveActiveMaterialTags()`. | Unit test `@app-sinhton/core`. |
| `AC-INV-06` | Ngưỡng confidence từ Vision proxy thực thi đúng: `< 0.65` loại khỏi craft tags; `0.65–0.85` chỉ mở craft tags, khoá edible tags; `≥ 0.85` + whitelist + 3 bước vật lý mới mở edible tags. | Unit test boundary `0.44`, `0.45`, `0.64`, `0.65`, `0.84`, `0.85`. |
| `AC-INV-07` | Ánh xạ đúng theo `(entryId, part, state)` hoặc `state = 'any'`; không tự nâng cấp `fresh` thành `dry`; khi `isDamp = true` trên mapping `state = 'dry'` thì tạm khoá tag đó. | Unit test `@app-sinhton/core`. |
| `AC-INV-08` | Chỉnh sửa `part` hoặc `state` của bản ghi đã active tự động yêu cầu xác nhận lại (`partStateConfirmed = false`, `confirmedChecklist = false`, và reset `food3StepCompleted` nếu là loài ăn được). | Unit test store. |
| `AC-INV-09` | Tắt app đột ngột hoặc bật chế độ máy bay vẫn giữ nguyên túi đồ, nguyên liệu active, chuyến đi, lịch sử quét và ghi chú thực địa. | Integration test trên Expo Dev Build. |
| `AC-INV-10` | `reconcileWithCatalog()` tự động vô hiệu hoá ngay các bản ghi cũ nếu catalog mới rút `status` khỏi `'approved'`, bật `isQuarantined = true`, đổi sang `toxic`, hoặc bật `isProtected = true`. | Unit test store. |
| `AC-INV-11` | Hoàn tác (`undo`) khôi phục được trạng thái `depleted`/`discarded` trong vòng 8 giây, nhưng **không** hoàn tác được `blocked` hoặc `suspected_misid`. | Unit test store với fake timer. |
| `AC-INV-12` | Hoàn tất chuyến đi khuyến nghị dọn bỏ nguyên liệu `fresh`/gia vị, tự xoá thumbnail opt-in gắn với chuyến đó. | Unit test + kiểm tra file system. |
| `AC-INV-13` | `local_scan_history` cắt đúng giới hạn LRU 200 bản ghi & TTL 30 ngày; không chứa URI ảnh gốc full-res hay toạ độ GPS chính xác ở bất kỳ cột nào. | Unit test migration + privacy audit. |
| `AC-INV-14` | Mọi thao tác bật/tắt túi đồ và ghi chú đạt kích thước vùng chạm `≥ 48×48dp`, đọc tốt ở cả Daylight & OLED Dark Mode. | Manual QA thiết bị thật. |

### 7.2. Ma trận Unit Test & Edge Cases bắt buộc

| Mã test | Lớp kiểm thử | Kịch bản / Edge case | Kết quả mong đợi |
| :--- | :--- | :--- | :--- |
| `TC-INV-01` | `@app-sinhton/core` | `ASCII_SNAKE_CASE_REGEX` kiểm tra `CANONICAL_GEAR_IDS` (10) và `CANONICAL_MATERIAL_TAGS` (16) | 100% khớp `^[a-z0-9]+(_[a-z0-9]+)*$`, không dấu |
| `TC-INV-02` | `@app-sinhton/core` | `melaleuca_cajuputi` + `bark` + `dry` + `isDamp=false` | `craftTagIds = ['xo_kho_de_chay']`, `edibleTagIds = []` |
| `TC-INV-03` | `@app-sinhton/core` | Cùng bản ghi trên nhưng `state = 'fresh'` (khi DB chỉ map `dry`) | Không phát hành `xo_kho_de_chay` (không tự suy diễn) |
| `TC-INV-04` | `@app-sinhton/core` | `melaleuca_cajuputi` + `bark` + `dry` + `isDamp=true` | Tag bị tạm khoá, `excluded` có reason `DAMP_REQUIRES_DRY` |
| `TC-INV-05` | `@app-sinhton/core` | Mapping DB có `state = 'any'` khớp bản ghi `fresh` và `dry` | Phát hành tag cho cả 2 trạng thái |
| `TC-INV-06` | `@app-sinhton/core` | `entryType = 'fungi'` với `confidence = 0.99`, checklist đủ 100% | Loại trừ với `BLOCKED_FUNGI`, cả craft & edible đều rỗng |
| `TC-INV-07` | `@app-sinhton/core` | `isProtected = true` dù `safetyLabel = 'safe_whitelist'` | Loại trừ với `BLOCKED_PROTECTED` |
| `TC-INV-08` | `@app-sinhton/core` | `safetyLabel = 'toxic'` dù có mapping craft trong DB | Loại trừ với `BLOCKED_TOXIC` |
| `TC-INV-09` | `@app-sinhton/core` | Entry có `status = 'draft'`, `'archived'`, `isQuarantined = true`, hoặc không tồn tại | Loại trừ với `ENTRY_NOT_APPROVED_OR_QUARANTINED` |
| `TC-INV-10` | `@app-sinhton/core` | `cymbopogon_citratus` từ `scanner` với `confidence = 0.849` + đủ 3 bước | Mở `tinh_dau_xua_con_trung`, **khoá** `gia_vi_thom_an_toan` (`LOW_SCAN_CONFIDENCE_FOOD`) |
| `TC-INV-11` | `@app-sinhton/core` | `cymbopogon_citratus` từ `scanner` với `confidence = 0.85` + thiếu `food3StepCompleted` | Mở craft tag, **khoá** edible tag (`EDIBLE_CHECKLIST_INCOMPLETE`) |
| `TC-INV-12` | `@app-sinhton/core` | `cymbopogon_citratus` từ `scanner` với `confidence = 0.85` + đủ 3 bước | Mở cả craft tag lẫn edible tag, `provenanceByTagId` chính xác |
| `TC-INV-13` | `@app-sinhton/core` | `source = 'scanner'` với `confidence = 0.649` (craft) hoặc `null` | Loại trừ toàn bộ với `LOW_SCAN_CONFIDENCE_CRAFT` |
| `TC-INV-14` | `@app-sinhton/core` | `source = 'manual'` với `entry.edibleWhitelist = false` nhưng DB nhầm map `gia_vi_thom_an_toan` | Khoá edible tag với `EDIBLE_NOT_WHITELISTED` (chốt chặn kép) |
| `TC-INV-15` | `@app-sinhton/core` | Bản ghi `fresh` có `expiresAt < referenceTimeIso` | Loại trừ với `MATERIAL_EXPIRED` |
| `TC-INV-16` | `@app-sinhton/core` | 2 bản ghi khác nhau cùng tạo ra `xo_kho_de_chay` (`bark` khô + `flower` khô) | `craftTagIds` dedupe còn 1 phần tử; `provenanceByTagId['xo_kho_de_chay']` dài 2 |
| `TC-INV-17` | `@app-sinhton/mobile` | `applyGearPreset('day_hike', 'merge')` khi `dao_gam` đang có `customNoteVi` & `da_lua` đang bật | Giữ nguyên note `dao_gam`, giữ `da_lua` đang bật, bật thêm các món thiếu |
| `TC-INV-18` | `@app-sinhton/mobile` | `toggleGear` với món `condition = 'damaged'` hoặc `isCustom = true` | `selectActiveGearIds()` không bao gồm 2 mục này |
| `TC-INV-19` | `@app-sinhton/mobile` | `consumeMaterialsForRecipe`: `high → medium → low → depleted` + `undoLastMaterialChange()` trong 5s và sau 9s | Trong 5s khôi phục về `active` (`low`); sau 9s trả `false` |
| `TC-INV-20` | `@app-sinhton/mobile` | `pruneExpiredData()` với 250 bản ghi scan (có bản > 30 ngày & thumbnail > 7 ngày) | Cắt còn ≤ 200 bản, xoá hết bản > 30 ngày & file thumbnail > 7 ngày |
| `TC-INV-21` | `@app-sinhton/mobile` | `reconcileWithCatalog()` khi 1 loài active bị đổi sang `isProtected = true` hoặc `isQuarantined = true` | Tự động chuyển sang `blocked`, trả `blockedCount = 1`, tag biến mất ngay |
| `TC-INV-22` | `@app-sinhton/mobile` | Lưu `local_found_materials` và `local_scan_history` kiểm tra payload GPS | Cột `approx_grid_cell_id` chỉ nhận chuỗi ô lưới `0.25°` (ví dụ `"grid_21p00_105p75"`), từ chối lưu raw lat/lon |
