# Spec 06: Kiểm duyệt An toàn, Quản trị Nội dung Bán tự động, Báo sai & Bản quyền

> **Phân hệ:** `Safety, Curation & License Governance`
> **Phạm vi tài liệu:** `@app-sinhton/core`, `supabase/` (Postgres, RLS, Edge Functions), công cụ biên tập CLI/Admin tách biệt khỏi app, và các cổng ma sát an toàn (friction gates) trong `@app-sinhton/mobile`.
> **Trạng thái:** Đặc tả chuẩn (Phase 1 online-first Demo đồ án → Phase 2 offline Model Harness & thương mại hoá có điều kiện).
> **Tài liệu liên quan:** [00-monorepo-and-core-schema.md](00-monorepo-and-core-schema.md), [01-plant-and-material-identification.md](01-plant-and-material-identification.md), [02-flora-distribution-and-map.md](02-flora-distribution-and-map.md), [03-gear-and-material-inventory.md](03-gear-and-material-inventory.md), [04-crafting-and-recipe-engine.md](04-crafting-and-recipe-engine.md), [05-encyclopedia-and-knowledge-base.md](05-encyclopedia-and-knowledge-base.md), [07-offline-harness-ux-and-ci.md](07-offline-harness-ux-and-ci.md), [`packages/core/src/index.ts`](../../packages/core/src/index.ts), [AGENTS.md](../../AGENTS.md), [CONTEXT.md](../CONTEXT.md), [REVIEW.md](../REVIEW.md).

---

## 1. Tổng quan & Hợp đồng Dữ liệu Chung

Phân hệ này đóng vai trò **xương sống quản trị an toàn (Safety-by-Design)** cho toàn bộ hệ sinh thái **App-sinhton**. Mục tiêu là đảm bảo **không có bất kỳ kết quả LLM tự sinh, dữ liệu chưa đối chiếu nguồn, loài nấm hoang dã, loài bảo tồn hoặc công thức rủi ro cao thiếu thành phần an toàn nào** có thể chạm tới người dùng cuối — cả trong **Phase 1** (Demo đồ án môn học, vận hành online trên Supabase khi chưa có chuyên gia độc lập) lẫn **Phase 2** (tích hợp **Model Harness** chuyên dụng on-device, gói vùng `.sqlite` offline và kiểm toán bản quyền khi nhận trợ cấp thương mại hoá).

### 1.1. Bảng Enum & Quy ước Định danh Bắt buộc

Mọi ràng buộc ở tầng cơ sở dữ liệu, logic miền và công cụ kiểm duyệt dùng chung đúng các kiểu chuẩn tại [00-monorepo-and-core-schema.md](00-monorepo-and-core-schema.md) và [`packages/core/src/index.ts`](../../packages/core/src/index.ts):

| Enum / Quy ước | Giá trị hợp lệ |
| :--- | :--- |
| `entry_type` | `'plant' \| 'fungi' \| 'natural_material'` |
| `safety_label` | `'safe_whitelist' \| 'craft_only' \| 'caution_lookalike' \| 'toxic' \| 'prohibited_fungi'` |
| `part_type` | `'leaf' \| 'stem' \| 'bark' \| 'wood_culm' \| 'resin_sap' \| 'fiber_husk' \| 'rhizome_root' \| 'fruit_seed' \| 'flower' \| 'whole_material'` |
| `material_state` | `'fresh' \| 'dry' \| 'aged' \| 'raw' \| 'any'` |
| `recipe_category` | `'bushcraft_utility' \| 'food_spice'` |
| `risk_level` | `'low' \| 'medium' \| 'high'` |
| `curation_status` | `'draft' \| 'approved' \| 'archived'` |
| `review_level` | `'unreviewed' \| 'peer_reviewed' \| 'expert_verified'` |
| `license_tag` | `'self-authored' \| 'CC0' \| 'CC-BY' \| 'CC-BY-SA' \| 'CC-BY-NC' \| 'academic-only'` |
| `ScanResolution` | `'matched' \| 'low_confidence' \| 'unidentified' \| 'blocked_fungi'` |
| `MatchTier` | `'READY_NOW' \| 'NEAR_MATCH' \| 'EXCLUDED'` |
| Định dạng ID | ASCII `snake_case` nghiêm ngặt: `^[a-z0-9]+(_[a-z0-9]+)*$` (không dấu, không khoảng trắng, không ký tự hoa) |
| Ngưỡng `confidence` | `< 0.45` (`'unidentified'`), `0.45–0.65` (`'low_confidence'`), `≥ 0.65` (`'matched'` chế tạo), `≥ 0.85` + checklist 3 bước (`food_spice`) |
| Ngưỡng vùng & xếp hạng | `availability_score ≥ 0.40`, trọng số `0.60 / 0.30 / 0.10`, lưới làm mờ GPS `0.25°` |

### 1.2. Phạm vi Phase 1 vs Phase 2

| Hạng mục quản trị | Phase 1 (Demo đồ án — Online-first) | Phase 2 (Sau Demo — Offline Harness & Thương mại hoá) |
| :--- | :--- | :--- |
| Duyệt nội dung | Đối chiếu chéo nội bộ **≥ 2 nguồn uy tín** (`review_level = 'peer_reviewed'`), kèm disclaimer học thuật | Bổ sung chuyên gia thực vật/độc chất/hướng đạo sinh ký duyệt (`review_level = 'expert_verified'`), ưu tiên nhóm `food_spice` và `caution_lookalike` |
| Quy mô catalog | Mở rộng liên tục qua Supabase (không giới hạn cứng 50/40), giữ tỷ trọng ~80% `bushcraft_utility` / ~20% `food_spice` strict whitelist | Đóng gói chọn lọc theo vùng thành file `.sqlite` có `version` + `sha256_checksum` (`RegionalPackManifest`) |
| Chặn nấm & bảo vệ an toàn | Áp dụng đầy đủ 7 quy tắc bất biến qua 4 lớp phòng thủ | Bổ sung kiểm định bộ eval bắt buộc cho Model Harness (giám sát chặt false-negative trên loài độc & `fungi`) và thu hồi từ xa qua `revoked_entry_ids` |
| Bản quyền dữ liệu (`license_tag`) | Cho phép `self-authored`, `CC0`, `CC-BY`, `CC-BY-SA`, `CC-BY-NC`, `academic-only` trong phạm vi đồ án phi thương mại | Chạy cổng kiểm toán SQL chặn `CC-BY-NC` / `academic-only` trước khi build bản thương mại; thay thế dữ liệu hoặc mua giấy phép thương mại |
| Phản hồi `misidentification_reports` | Write-only từ người dùng; gắn cờ tạm cách ly ngay bằng cột chuẩn `is_quarantined = true` (kèm tuỳ chọn hạ `status = 'archived'` nếu ngừng lưu hành) | Mở rộng dashboard duyệt báo cáo, hàng đợi đồng bộ ngoại tuyến và thông báo thu hồi delta cho các gói `.sqlite` đã tải |

> **Đồng bộ 11 bảng chuẩn (Spec `00`):** `material_tags`, `material_tag_i18n`, `catalog_entries`, `entry_part_state_tags`, `entry_region_availability`, `gear_items`, `recipes`, `recipe_required_gear`, `recipe_required_tags`, `scan_cache`, `misidentification_reports`. Các cột `is_quarantined` đã có sẵn trên `catalog_entries` và `recipes`; những cột kiểm toán bổ sung nêu ở Mục 5.3 được ghi rõ là **migration mở rộng tuỳ chọn (`0002_safety_governance_extensions.sql`)**, hoàn toàn tương thích ngược với `0001_initial_core_schema.sql`.

---

## 2. Ma trận Phòng thủ Đa lớp (Defense-in-Depth)

Không một lớp đơn lẻ nào được phép là điểm chốt an toàn duy nhất. Cả **7 Quy tắc An toàn Bất biến** phải được thực thi đồng thời ở tối thiểu 3–4 tầng độc lập:

```mermaid
flowchart TD
    UI["Layer 4: Mobile UI (@app-sinhton/mobile) — Friction Gates & Disclaimers"] --> EDGE["Layer 3: Edge Function Proxy (scan-identify) — Schema & Threshold Gate"]
    UI --> CORE["Layer 2: Domain Core (@app-sinhton/core) — Pure TS Safety Gates"]
    EDGE --> CORE
    EDGE --> DB["Layer 1: Postgres (CHECK Constraints + RLS + Triggers)"]
    CORE --> REPO["CatalogRepository (Phase 1 Supabase / Phase 2 SQLite)"]
    REPO --> DB
    LLM["Công cụ Biên tập CLI / Admin (Tách khỏi App)"] -.->|"Chỉ ghi status = 'draft'"| DB
```

### 2.1. Bảng ánh xạ 7 Quy tắc An toàn Bất biến xuống 4 Tầng

| Quy tắc | Mô tả bất biến | Layer 1: Postgres (`CHECK` + RLS) | Layer 2: `@app-sinhton/core` (Pure TS) | Layer 3: Edge Function Proxy (`scan-identify`) | Layer 4: Mobile UI (`apps/mobile/`) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Rule 1** | LLM không sinh công thức, hướng dẫn ăn uống/sinh tồn hay nhãn độc tính; chỉ hiển thị bản ghi `status = 'approved'`. | RLS trên `catalog_entries`, `recipes`, `entry_part_state_tags`, `entry_region_availability`, `recipe_required_gear`, `recipe_required_tags` chỉ cho `anon`/`authenticated` `SELECT` khi `status = 'approved' AND is_quarantined = false`. Chặn hoàn toàn ghi từ client lên catalog. | `assertApprovedEntry(entry)` và `assertApprovedRecipe(recipe)` lọc cứng mọi bản ghi khác `'approved'` hoặc `isQuarantined === true` (bảo vệ cả khi đọc từ gói `.sqlite` Phase 2). | Schema Zod cứng chỉ chấp nhận `{ entryId \| materialCategorySlug, confidence, candidates }` — **loại bỏ mọi trường free-text** (mô tả, công thức, nhãn độc tính) nếu provider trả thừa. | UI không bao giờ render trực tiếp văn bản tự do từ API Vision/LLM; mọi chi tiết công thức & độc tính đều đọc lại từ `CatalogRepository`. |
| **Rule 2** | Vision API chỉ trả `entry_id` / `material_category_slug` + `confidence`; dưới ngưỡng → không chắc chắn, không gợi ý ăn. | `scan_cache` chỉ lưu metadata phân loại có cấu trúc (`provider`, `resolution`, `matched_entry_id`, `material_category_slug`, `confidence`, `candidates`), không lưu raw image hay prompt/completion tự do; `CHECK (confidence >= 0.000 AND confidence <= 1.000)`. | `evaluateScanSafetyGate()` ép cứng `SAFETY_THRESHOLDS`: `< 0.45` → `'unidentified'`; `0.45–0.65` → `'low_confidence'` (tắt `food_spice`); `≥ 0.65` → `'matched'` cho chế tạo; `food_spice` đòi `≥ 0.85`. | Chuẩn hoá đầu ra Pl@ntNet, Plant.id, Gemini Vision về `ScanResponse`; ghi đè `resolution` và `foodSpiceAllowed` phía server (client không được tự nâng ngưỡng). Không lộ `PLANTNET_API_KEY`, `PLANT_ID_API_KEY`, `GEMINI_API_KEY`. | Màn hình `< 0.45` chỉ hiển thị trạng thái *"Không chắc chắn — vui lòng chụp rõ hơn hoặc tra từ điển"*; `0.45–0.65` gắn banner *"Chỉ tham khảo — không dùng làm gia vị/thực phẩm"* và vô hiệu hoá nút mở `food_spice`. |
| **Rule 3** | `food_spice` chỉ dùng strict whitelist (`edible_whitelist = true`), không có loài độc tương đồng; **chặn cứng mọi nấm hoang dã** (`entry_type = 'fungi'`). | `chk_fungi_hard_block`: `entry_type <> 'fungi' OR (edible_whitelist = false AND safety_label = 'prohibited_fungi')`. `chk_edible_whitelist_strict`: `edible_whitelist = false OR (entry_type <> 'fungi' AND safety_label = 'safe_whitelist')`. Trigger bổ sung (Mục 2.2) ngăn gắn tag `is_edible_tag = true` (`gia_vi_thom_an_toan`, `la_goi_nuong_an_toan`, `vi_chua_tu_nhien_an_toan`) cho `fungi` hoặc entry không whitelist. | `evaluateScanSafetyGate()` trả `resolution: 'blocked_fungi'` ngay khi `entryType === 'fungi'`, ưu tiên cao hơn mọi ngưỡng `confidence`. Bộ lọc matching chặn `food_spice` nếu `edibleWhitelist !== true` hoặc `safetyLabel !== 'safe_whitelist'`. | Nếu Pl@ntNet/Plant.id/Gemini khớp `entry_type = 'fungi'` (hoặc slug nhóm nấm), Edge Function lập tức trả `resolution: 'blocked_fungi'`, `foodSpiceAllowed: false` và không cấp tag ăn uống. | Màn hình cảnh báo toàn chiều rộng màu đỏ đậm *"Chặn nấm hoang dã — tuyệt đối không gợi ý ăn hoặc sơ chế"*; ẩn toàn bộ công thức `food_spice` và vô hiệu hoá nút thêm nguyên liệu ăn. |
| **Rule 4** | Không kết luận *"an toàn"* chỉ từ 1 lần quét; không tự thêm vào kho đồ; luôn hiện `lookalike_warnings`, disclaimer học thuật & **112**. | Cột `lookalike_warnings` (`jsonb NOT NULL DEFAULT '[]'::jsonb`); bổ sung `chk_lookalike_required_for_caution` (Mục 2.2) bắt buộc `>= 1` cảnh báo khi `safety_label IN ('caution_lookalike', 'toxic')`. `recipes` với `chk_food_spice_checklist_min` bắt buộc `jsonb_array_length(safety_checklist_vi) >= 3`. | `canAddScannedMaterialToInventory()` trả `false` nếu thiếu xác nhận đặc điểm vật lý hoặc thiếu cặp `(part, state)`. `ScanResponse` ép kiểu `requiresManualPartStateSelection: true`, `emergencyNumber: '112'`. | `ScanResponse` luôn đính kèm `requiresManualPartStateSelection: true`, `requiresFoodChecklist`, `disclaimerVi` và `emergencyNumber: '112'` (không phụ thuộc phiên bản client cũ). | Bắt buộc modal xác nhận đặc điểm + chọn `(part, state)`; với `food_spice` phải tick đủ **3 bước kiểm tra vật lý** (mùi, hình thái đặc trưng, không giống loài độc). Thẻ `Lookalike Comparison Card`, disclaimer đồ án & nút gọi **112** luôn hiển thị. |
| **Rule 5** | Loài thuộc diện bảo tồn / Sách đỏ (`is_protected = true`) → cảnh báo `"Không thu hái"` và loại khỏi suy luận tag/gợi ý thu hái. | `catalog_entries.is_protected BOOLEAN NOT NULL DEFAULT false` kèm `chk_protected_not_edible` (`is_protected = false OR edible_whitelist = false`). Truy vấn gợi ý thu hái loại trừ `is_protected = true`; vẫn cho `SELECT` hồ sơ tra cứu để người dùng nhận biết ngoài tự nhiên. | `resolveActiveTags()` và `evaluateRecipeReadiness()` tự động bỏ qua toàn bộ `entry_part_state_tags` của bản ghi có `isProtected === true`, không cộng vào `availabilityScore` thu hái. | Khi ảnh khớp loài `is_protected = true`, Edge Function trả `isProtected: true` trong candidate, `foodSpiceAllowed: false` và đính kèm cảnh báo `"Không thu hái"` trong `warningsVi`. | Banner cố định cam-đỏ ***"Không thu hái — Loài được bảo vệ"***; ẩn/vô hiệu hoá nút *"Thêm vào túi đồ"* và *"Gợi ý công thức từ vật liệu này"*, chỉ giữ liên kết đọc *Leave No Trace*. |
| **Rule 6** | Công thức `risk_level = 'high'` hoặc `food_spice` thiếu BẤT KỲ `is_safety_critical = true` (tag hoặc dụng cụ) KHÔNG bao giờ vào `NEAR_MATCH`. | Cột `recipe_required_gear.is_safety_critical` & `recipe_required_tags.is_safety_critical` (`BOOLEAN NOT NULL DEFAULT false`). Bổ sung kiểm tra quản trị đảm bảo mọi công thức `food_spice` đều rà soát gắn cờ `is_safety_critical` (ví dụ `ca_inox`, `vai_loc_tho`, `gia_vi_thom_an_toan`). | Trong `evaluateRecipeReadiness()`: nếu `(recipe.riskLevel === 'high' \|\| recipe.category === 'food_spice')` và thiếu bất kỳ mục `isSafetyCritical === true` nào → ép thẳng `tier = 'EXCLUDED'`, **tuyệt đối không** trả `'NEAR_MATCH'` dù chỉ thiếu 1 mục và `availabilityScore ≥ 0.40`. | Nếu backend có endpoint xếp hạng nhanh hoặc tạo cache gợi ý, bắt buộc tái sử dụng hàm thuần từ `@app-sinhton/core` để không lệch logic với client. | Nhóm *"Thiếu ít & dễ kiếm quanh đây"* (`NEAR_MATCH`) chỉ render kết quả có `tier === 'NEAR_MATCH'`. Công thức bị chặn hiển thị ở mục *"Chưa đủ điều kiện an toàn"* (`EXCLUDED`) kèm tên thành phần an toàn bị thiếu. |
| **Rule 7** | *(Phase 1 Demo khi chưa có chuyên gia)* `status = 'approved'` bắt buộc `review_level IN ('peer_reviewed', 'expert_verified')`, `reviewed_by`, `reviewed_at`, `sources` ≥ 2, và `license_tag`. | `chk_entry_approval_governance` và `chk_recipe_approval_governance` (Mục 2.2) cưỡng chế trực tiếp tại Postgres cho cả `catalog_entries` và `recipes` (`license_tag NOT NULL`, `sources` là array có độ dài `>= 2`). | `validateRecordForApproval(record)` dùng chung cho CLI duyệt nội dung, `seed-audit` trong CI và trình kiểm định gói `.sqlite` Phase 2 trước khi xuất bản. | Proxy không bao giờ trả về bản ghi chưa qua duyệt (RLS đã chặn `status <> 'approved'` và `is_quarantined = true`; kiểm tra kép khi đọc qua `service_role`). | Thẻ minh bạch học thuật trên mọi hồ sơ loài & công thức hiển thị rõ badge ***"Đã đối chiếu nhóm (≥ 2 nguồn)"*** cho `peer_reviewed` tách biệt hẳn badge ***"Chuyên gia xác minh"*** cho `expert_verified`, kèm `reviewedBy`, `reviewedAt`, `sources` và `licenseTag`. |

### 2.2. Ràng buộc Cốt lõi Tầng 1 (Postgres `CHECK` + Trigger + RLS)

Các constraint cốt lõi đã định nghĩa tại [00-monorepo-and-core-schema.md](00-monorepo-and-core-schema.md) (`0001_initial_core_schema.sql`):
- Trên `catalog_entries`: `id ~ '^[a-z0-9]+(_[a-z0-9]+)*$'`, `chk_fungi_hard_block`, `chk_edible_whitelist_strict`, `chk_protected_not_edible`, `chk_entry_approval_governance`.
- Trên `recipes`: `id ~ '^[a-z0-9]+(_[a-z0-9]+)*$'`, `chk_food_spice_checklist_min`, `chk_recipe_approval_governance`.
- RLS công khai: `public_read_approved_catalog_entries`, `public_read_approved_recipes` (và các bảng nối `entry_part_state_tags`, `entry_region_availability`, `recipe_required_gear`, `recipe_required_tags`) đều ép `USING (status = 'approved' AND is_quarantined = false)`.
- `scan_cache`: không có policy cho `anon`/`authenticated` (chỉ `service_role` qua Edge Function proxy).

**Bổ sung khuyến nghị cho migration `0002_safety_governance_extensions.sql` (gia cố thêm Rule 3 & Rule 4):**

```sql
-- Gia cố Rule 4: Bắt buộc có ít nhất 1 cảnh báo loài dễ nhầm với nhãn caution_lookalike / toxic
ALTER TABLE catalog_entries
  ADD CONSTRAINT chk_lookalike_required_for_caution CHECK (
    safety_label NOT IN ('caution_lookalike', 'toxic')
    OR (
      jsonb_typeof(lookalike_warnings) = 'array'
      AND jsonb_array_length(lookalike_warnings) >= 1
    )
  );

-- Gia cố Rule 3: Chặn tuyệt đối việc gắn tag ăn uống (is_edible_tag = true) cho nấm hoặc loài không whitelist
CREATE OR REPLACE FUNCTION enforce_edible_tag_whitelist()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
DECLARE
  v_is_edible_tag BOOLEAN;
  v_entry_type entry_type;
  v_edible_whitelist BOOLEAN;
  v_is_protected BOOLEAN;
BEGIN
  SELECT is_edible_tag INTO v_is_edible_tag
  FROM material_tags
  WHERE id = NEW.tag_id;

  IF v_is_edible_tag THEN
    SELECT entry_type, edible_whitelist, is_protected
      INTO v_entry_type, v_edible_whitelist, v_is_protected
    FROM catalog_entries
    WHERE id = NEW.entry_id;

    IF v_entry_type = 'fungi' OR v_edible_whitelist = false OR v_is_protected = true THEN
      RAISE EXCEPTION 'Safety Rule 3/5 violation: tag % (edible) cannot be assigned to entry %',
        NEW.tag_id, NEW.entry_id;
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_enforce_edible_tag_whitelist
  BEFORE INSERT OR UPDATE ON entry_part_state_tags
  FOR EACH ROW EXECUTE FUNCTION enforce_edible_tag_whitelist();
```

### 2.3. Giao diện Hàm Thuần Tầng 2 (`@app-sinhton/core`)

Các hàm thuần trong `packages/core/` (dùng trực tiếp hằng số `SAFETY_THRESHOLDS`, `ASCII_SNAKE_CASE_REGEX` và các kiểu từ [`packages/core/src/index.ts`](../../packages/core/src/index.ts)) không phụ thuộc Expo hay Supabase, nên dùng chung được cho Phase 1 online, Phase 2 `.sqlite`, Edge Function và CI `seed-audit`:

```ts
import {
  ASCII_SNAKE_CASE_REGEX,
  SAFETY_THRESHOLDS,
  type CatalogEntry,
  type Recipe,
  type ScanResolution,
} from './index';

export interface ScanSafetyGateResult {
  resolution: ScanResolution;
  foodSpiceAllowed: boolean;
  requiresFoodChecklist: boolean;
  allowInventoryAdd: boolean;
  requiresManualPartStateSelection: true;
  blockReason?: 'unapproved_or_quarantined' | 'blocked_fungi' | 'below_threshold' | 'protected_species' | 'toxic_entry';
}

export function evaluateScanSafetyGate(params: {
  entry: Pick<
    CatalogEntry,
    'entryType' | 'safetyLabel' | 'edibleWhitelist' | 'isProtected' | 'status' | 'isQuarantined'
  >;
  confidence: number;
}): ScanSafetyGateResult {
  const { entry, confidence } = params;

  if (entry.status !== 'approved' || entry.isQuarantined) {
    return {
      resolution: 'unidentified',
      foodSpiceAllowed: false,
      requiresFoodChecklist: false,
      allowInventoryAdd: false,
      requiresManualPartStateSelection: true,
      blockReason: 'unapproved_or_quarantined',
    };
  }
  if (entry.entryType === 'fungi' || entry.safetyLabel === 'prohibited_fungi') {
    return {
      resolution: 'blocked_fungi',
      foodSpiceAllowed: false,
      requiresFoodChecklist: false,
      allowInventoryAdd: false,
      requiresManualPartStateSelection: true,
      blockReason: 'blocked_fungi',
    };
  }
  if (confidence < SAFETY_THRESHOLDS.UNIDENTIFIED_MAX) {
    return {
      resolution: 'unidentified',
      foodSpiceAllowed: false,
      requiresFoodChecklist: false,
      allowInventoryAdd: false,
      requiresManualPartStateSelection: true,
      blockReason: 'below_threshold',
    };
  }
  if (entry.isProtected) {
    return {
      resolution: confidence >= SAFETY_THRESHOLDS.CRAFT_MATCH_MIN ? 'matched' : 'low_confidence',
      foodSpiceAllowed: false,
      requiresFoodChecklist: false,
      allowInventoryAdd: false,
      requiresManualPartStateSelection: true,
      blockReason: 'protected_species',
    };
  }
  if (confidence < SAFETY_THRESHOLDS.LOW_CONFIDENCE_MAX) {
    return {
      resolution: 'low_confidence',
      foodSpiceAllowed: false,
      requiresFoodChecklist: false,
      allowInventoryAdd: false,
      requiresManualPartStateSelection: true,
      blockReason: 'below_threshold',
    };
  }

  const foodSpiceAllowed =
    entry.edibleWhitelist &&
    entry.safetyLabel === 'safe_whitelist' &&
    confidence >= SAFETY_THRESHOLDS.FOOD_SPICE_MATCH_MIN;

  return {
    resolution: 'matched',
    foodSpiceAllowed,
    requiresFoodChecklist: foodSpiceAllowed,
    allowInventoryAdd: entry.safetyLabel !== 'toxic',
    requiresManualPartStateSelection: true,
    blockReason: entry.safetyLabel === 'toxic' ? 'toxic_entry' : undefined,
  };
}

export function isValidCanonicalId(id: string): boolean {
  return ASCII_SNAKE_CASE_REGEX.test(id);
}

export function assertApprovedEntry(entry: CatalogEntry): boolean {
  return entry.status === 'approved' && !entry.isQuarantined;
}

export function assertApprovedRecipe(recipe: Recipe): boolean {
  return recipe.status === 'approved' && !recipe.isQuarantined;
}
```

> **Lưu ý:** Kể cả khi `evaluateScanSafetyGate()` trả `foodSpiceAllowed: true` và `allowInventoryAdd: true`, Layer 4 (UI) **vẫn bắt buộc** chặn thêm tự động cho tới khi người dùng tự xác nhận đặc điểm hình thái, chọn `(part, state)` và (nếu dùng làm `food_spice`) tick đủ 3 bước kiểm tra vật lý (Rule 4).

---

## 3. Quy trình Biên tập & Kiểm duyệt Bán tự động (Semi-automated Curation Pipeline)

Để mở rộng catalog nhanh ở Phase 1 mà không hy sinh an toàn sinh mạng, LLM chỉ được phép hoạt động ở **môi trường biên tập ngoại vi (offline CLI / Admin script tách biệt hoàn toàn khỏi app người dùng cuối)** và **chỉ sinh bản nháp `status = 'draft'`**.

### 3.1. Kiến trúc tách biệt & Nguyên tắc vận hành

- **Đường dẫn đề xuất (PR triển khai sau):** `scripts/curation/` (gồm `extract-draft.ts`, `validate-draft.ts`, `approve-entry.ts`, `audit-licenses.ts`).
- **Quyền truy cập:** Chỉ máy biên tập/CI quản trị được giữ `SUPABASE_SERVICE_ROLE_KEY` và `GEMINI_API_KEY`. Tuyệt đối **không** import `scripts/curation/` vào `apps/mobile/` hoặc `packages/core/`.
- **Mọi bản ghi seed** đưa vào `supabase/seed/` phải đi qua Git Pull Request có CI `seed-audit` kiểm tra tự động trước khi merge vào `main`.

### 3.2. Các bước Pipeline từ Nháp đến Duyệt

```mermaid
flowchart LR
    SRC["Nguồn uy tín (≥ 2 nguồn)"] --> LLM["Bước 1: CLI LLM bóc tách JSON nháp"]
    LLM --> DRAFT["Bước 2: Ghi bản nháp (status = 'draft', unreviewed)"]
    DRAFT --> VAL["Bước 3: validate-draft.ts & kiểm tra bản quyền"]
    VAL -->|"Đạt schema"| CROSS["Bước 4: Đối chiếu chéo thủ công (≥ 2 nguồn độc lập)"]
    VAL -->|"Lỗi schema / nấm / tag"| DRAFT
    CROSS -->|"Thiếu / mâu thuẫn dữ liệu"| DRAFT
    CROSS -->|"Đạt (4 mắt nếu ≥ 2 TV)"| PEER["Bước 5: Approved (review_level = 'peer_reviewed')"]
    PEER -->|"Phase 2 có chuyên gia ký"| EXPERT["Bước 6: Approved (review_level = 'expert_verified')"]
```

1. **Bước 1 — Bóc tách nháp bằng LLM (`extract-draft.ts`):**
   - Người biên tập cung cấp ghi chú tự tổng hợp / thông tin thực vật đã chọn lọc.
   - Prompt bắt buộc trả về JSON hợp lệ theo Draft Schema mục 3.3, gán cứng `status = "draft"`, `review_level = "unreviewed"`, `reviewed_by = null`, `reviewed_at = null`, `is_quarantined = false`.
   - Nghiêm cấm LLM tự sao chép nguyên văn sách có bản quyền; mọi mô tả phải diễn giải ngắn gọn, thực dụng bằng tiếng Việt (paraphrase).
2. **Bước 2 — Kiểm tra tự động (`validate-draft.ts`):**
   - Validate JSON Schema, regex ID ASCII `snake_case`, kiểm tra `tag_id` phải tồn tại trong `material_tags` (16 tag chuẩn hoặc tag đã mở rộng qua PR vocabulary).
   - Ép kiểm tra `fungi` → `prohibited_fungi`, `edible_whitelist = false`.
   - Gắn cảnh báo nếu tỷ trọng toàn catalog lệch quá xa định hướng **~80% `bushcraft_utility` / ~20% `food_spice`**.
3. **Bước 3 — Đối chiếu chéo thủ công từ ≥ 2 nguồn uy tín (Demo Phase 1):**
   - Ưu tiên kết hợp **1 nguồn bản địa Việt Nam + 1 nguồn quốc tế/thực địa độc lập**:
     - *Thực vật & độc tính VN:* *Cây cỏ Việt Nam* (Phạm Hoàng Hộ), *Cây thuốc và vị thuốc Việt Nam* (Đỗ Tất Lợi), danh mục loài nguy cấp (Sách đỏ VN / Nghị định bảo tồn hiện hành).
     - *Thực vật & công dụng quốc tế:* **PFAF** (Plants For A Future), **Useful Tropical Plants**.
     - *Kỹ năng thực địa / công thức:* Giáo trình Hướng đạo sinh, *SAS Survival Handbook*, *Bushcraft 101*, kinh nghiệm bản địa đã kiểm chứng.
   - Với bản ghi `food_spice`: phải kiểm tra chéo **mọi loài độc dễ nhầm tại Việt Nam** (nếu tồn tại loài độc tương đồng khó phân biệt ngoài thực địa → **hạ về `craft_only` hoặc từ chối whitelist**, tuyệt đối không cố đưa vào `food_spice`).
   - Áp dụng **nguyên tắc 4 mắt (four-eyes principle)**: thành viên B đối chiếu và ký `reviewed_by` cho bản nháp do thành viên A tạo (khi nhóm có ≥ 2 người).
4. **Bước 4 — Duyệt cho Phase 1 (`review_level = 'peer_reviewed'`):**
   - Ghi nhận `status = 'approved'`, `review_level = 'peer_reviewed'`, `reviewed_by`, `reviewed_at` (ISO-8601 UTC), `sources` (≥ 2 phần tử đầy đủ metadata), `license_tag`.
   - Lưu lịch sử phê duyệt qua Git commit/PR (truy vết được người duyệt, diff thay đổi và trích dẫn nguồn).
5. **Bước 5 — Nâng cấp lên `expert_verified` (Phase 2 / Khi có chuyên gia & trợ cấp):**
   - **Định nghĩa:** `expert_verified` chỉ được gắn khi có chuyên gia độc lập có chuyên môn phù hợp ký xác nhận điện tử hoặc biên bản thẩm định:
     - *Nhóm thực vật, độc tính & `food_spice`:* nhà thực vật học, dược sĩ thực vật hoặc bác sĩ chuyên khoa chống độc.
     - *Nhóm `bushcraft_utility` rủi ro trung bình/cao (lửa, lọc nước, dây leo chịu tải):* huấn luyện viên Hướng đạo sinh / chuyên gia an toàn dã ngoại có chứng chỉ.
   - **Thứ tự ưu tiên nâng cấp:** (1) Toàn bộ `food_spice` (`edible_whitelist = true`) → (2) `caution_lookalike` & `toxic` → (3) `recipes` có `risk_level = 'high'` → (4) `craft_only` & `bushcraft_utility` rủi ro thấp/trung bình.

### 3.3. JSON Schema Mẫu cho Bản nháp `draft` (Draft 2020-12)

Khớp chính xác cấu trúc cột DB tại [00-monorepo-and-core-schema.md](00-monorepo-and-core-schema.md) (`catalog_entries.id`, `entry_part_state_tags.tag_id`, `LookalikeWarning`, `SourceCitation`):

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "$id": "https://app-sinhton.local/schemas/catalog-entry-draft.v1.json",
  "title": "CatalogEntryDraft",
  "type": "object",
  "additionalProperties": false,
  "required": [
    "id",
    "entry_type",
    "common_name_vi",
    "aliases_vi",
    "scientific_name",
    "safety_label",
    "edible_whitelist",
    "is_protected",
    "description_vi",
    "lookalike_warnings",
    "part_state_tags",
    "status",
    "review_level",
    "reviewed_by",
    "reviewed_at",
    "sources",
    "license_tag",
    "is_quarantined"
  ],
  "properties": {
    "id": {
      "type": "string",
      "pattern": "^[a-z0-9]+(_[a-z0-9]+)*$",
      "description": "ASCII snake_case ID, no diacritics"
    },
    "entry_type": {
      "type": "string",
      "enum": ["plant", "fungi", "natural_material"]
    },
    "common_name_vi": { "type": "string", "minLength": 2, "maxLength": 120 },
    "aliases_vi": {
      "type": "array",
      "items": { "type": "string", "minLength": 1 }
    },
    "scientific_name": { "type": ["string", "null"] },
    "safety_label": {
      "type": "string",
      "enum": ["safe_whitelist", "craft_only", "caution_lookalike", "toxic", "prohibited_fungi"]
    },
    "edible_whitelist": { "type": "boolean" },
    "is_protected": { "type": "boolean" },
    "description_vi": { "type": "string", "minLength": 10 },
    "lookalike_warnings": {
      "type": "array",
      "items": {
        "type": "object",
        "additionalProperties": false,
        "required": ["nameVi", "keyDifferencesVi", "toxicitySummaryVi"],
        "properties": {
          "relatedEntryId": {
            "type": ["string", "null"],
            "pattern": "^[a-z0-9]+(_[a-z0-9]+)*$"
          },
          "nameVi": { "type": "string", "minLength": 2 },
          "scientificName": { "type": ["string", "null"] },
          "keyDifferencesVi": { "type": "string", "minLength": 10 },
          "toxicitySummaryVi": { "type": "string", "minLength": 5 },
          "referenceImageUrl": { "type": ["string", "null"] }
        }
      }
    },
    "part_state_tags": {
      "type": "array",
      "minItems": 1,
      "items": {
        "type": "object",
        "additionalProperties": false,
        "required": ["part", "state", "tag_id"],
        "properties": {
          "part": {
            "type": "string",
            "enum": [
              "leaf", "stem", "bark", "wood_culm", "resin_sap",
              "fiber_husk", "rhizome_root", "fruit_seed", "flower", "whole_material"
            ]
          },
          "state": {
            "type": "string",
            "enum": ["fresh", "dry", "aged", "raw", "any"]
          },
          "tag_id": {
            "type": "string",
            "pattern": "^[a-z0-9]+(_[a-z0-9]+)*$"
          },
          "notes_vi": { "type": ["string", "null"] }
        }
      }
    },
    "status": { "const": "draft" },
    "review_level": { "const": "unreviewed" },
    "reviewed_by": { "type": "null" },
    "reviewed_at": { "type": "null" },
    "is_quarantined": { "const": false },
    "sources": {
      "type": "array",
      "minItems": 1,
      "items": {
        "type": "object",
        "additionalProperties": false,
        "required": ["title", "author", "url", "licenseTag", "accessedAt"],
        "properties": {
          "title": { "type": "string", "minLength": 2 },
          "author": { "type": "string", "minLength": 2 },
          "url": { "type": "string", "minLength": 4, "description": "URL, ISBN, or page citation" },
          "licenseTag": {
            "type": "string",
            "enum": ["self-authored", "CC0", "CC-BY", "CC-BY-SA", "CC-BY-NC", "academic-only"]
          },
          "accessedAt": { "type": "string", "format": "date" }
        }
      }
    },
    "license_tag": {
      "type": "string",
      "enum": ["self-authored", "CC0", "CC-BY", "CC-BY-SA", "CC-BY-NC", "academic-only"]
    }
  },
  "allOf": [
    {
      "if": { "properties": { "entry_type": { "const": "fungi" } } },
      "then": {
        "properties": {
          "safety_label": { "const": "prohibited_fungi" },
          "edible_whitelist": { "const": false }
        }
      }
    },
    {
      "if": { "properties": { "edible_whitelist": { "const": true } } },
      "then": {
        "properties": {
          "safety_label": { "const": "safe_whitelist" }
        }
      }
    },
    {
      "if": {
        "properties": { "safety_label": { "enum": ["caution_lookalike", "toxic"] } }
      },
      "then": {
        "properties": { "lookalike_warnings": { "minItems": 1 } }
      }
    }
  ]
}
```

#### Ví dụ JSON nháp thực tế (`tram_gio`, `status = "draft"`)

```json
{
  "id": "tram_gio",
  "entry_type": "plant",
  "common_name_vi": "Tràm gió",
  "aliases_vi": ["Tràm cừ", "Bạch thiên tầng"],
  "scientific_name": "Melaleuca cajuputi",
  "safety_label": "craft_only",
  "edible_whitelist": false,
  "is_protected": false,
  "description_vi": "Cây gỗ thân vỏ bong nhiều lớp trắng xốp như giấy; lá giàu tinh dầu thơm dịu, ưu tiên dùng vỏ khô làm bùi nhùi và lá tươi tạo khói xua côn trùng.",
  "lookalike_warnings": [
    {
      "relatedEntryId": null,
      "nameVi": "Một số loài khuynh diệp và tràm cảnh không rõ nguồn gốc",
      "scientificName": "Eucalyptus spp. / Melaleuca spp.",
      "keyDifferencesVi": "Tràm gió có vỏ bong nhiều lớp trắng xốp như giấy và mùi tinh dầu dịu; tuyệt đối không tự chưng cất uống trong.",
      "toxicitySummaryVi": "Chưa được xếp vào whitelist ăn uống; tinh dầu đậm đặc có thể gây kích ứng nếu dùng sai."
    }
  ],
  "part_state_tags": [
    { "part": "bark", "state": "dry", "tag_id": "xo_kho_de_chay", "notes_vi": "Vỏ ngoài khô dễ tách sợi bắt tia lửa" },
    { "part": "leaf", "state": "fresh", "tag_id": "tinh_dau_xua_con_trung", "notes_vi": "Chỉ dùng tạo khói ngoài trời" }
  ],
  "status": "draft",
  "review_level": "unreviewed",
  "reviewed_by": null,
  "reviewed_at": null,
  "is_quarantined": false,
  "sources": [
    {
      "title": "Cây cỏ Việt Nam",
      "author": "Phạm Hoàng Hộ",
      "url": "ISBN-reference: Tập 2, mục Melaleuca cajuputi (cần ghi số trang chính xác khi duyệt)",
      "licenseTag": "academic-only",
      "accessedAt": "2026-12-19"
    },
    {
      "title": "Useful Tropical Plants — Melaleuca cajuputi",
      "author": "Ken Fern / Useful Tropical Plants",
      "url": "https://tropical.theferns.info/viewtropical.php?id=Melaleuca+cajuputi",
      "licenseTag": "CC-BY-NC",
      "accessedAt": "2026-12-19"
    }
  ],
  "license_tag": "self-authored"
}
```

> *Lưu ý ví dụ:* Bản mô tả ngắn tiếng Việt được tự biên soạn lại (`license_tag = "self-authored"` ở cấp entry), nhưng mảng `sources` giữ nguyên `licenseTag` gốc (`academic-only`, `CC-BY-NC`) để phục vụ kiểm toán nguồn tham khảo ở Mục 4. Khi `approve`, người duyệt bắt buộc ghi số trang sách cụ thể, không để chú thích tạm.

### 3.4. Checklist Duyệt Nội dung Trước Khi Chuyển sang `approved`

| # | Hạng mục kiểm tra | Áp dụng cho | Tiêu chí đạt |
| :-: | :--- | :--- | :--- |
| 1 | Định dạng ID ASCII `snake_case` | Tất cả | Khớp `^[a-z0-9]+(_[a-z0-9]+)*$`, không có dấu tiếng Việt, `tag_id` khớp bảng `material_tags` chuẩn. |
| 2 | Đối chiếu ≥ 2 nguồn độc lập | Tất cả | Ít nhất 2 nguồn uy tín khác nhau (ưu tiên 1 VN + 1 quốc tế), có số trang / URL / ISBN rõ ràng và `accessedAt`. |
| 3 | Tự biên soạn (không sao chép) | Tất cả | Nội dung tiếng Việt đã viết lại súc tích, không copy nguyên văn sách hay website. |
| 4 | Phân loại `entry_type` & chặn nấm | `catalog_entries` | Nếu là nấm → bắt buộc `entry_type = 'fungi'`, `safety_label = 'prohibited_fungi'`, `edible_whitelist = false`. |
| 5 | Thẩm định `edible_whitelist` | `food_spice` / gia vị | Chỉ mở cho loài không có loài độc dễ nhầm; bắt buộc `safety_label = 'safe_whitelist'`; đủ ≥ 3 bước `safety_checklist_vi`. |
| 6 | Cảnh báo loài dễ nhầm | `caution_lookalike`, `toxic`, `food_spice` | `lookalike_warnings` nêu rõ `keyDifferencesVi` & `toxicitySummaryVi` (lá, nhựa, mùi, thân), không dùng từ mơ hồ. |
| 7 | Cờ bảo tồn / Sách đỏ | `catalog_entries` | Đã tra danh mục loài nguy cấp/bảo vệ; nếu thuộc diện bảo vệ → `is_protected = true` và `edible_whitelist = false`. |
| 8 | Ánh xạ `(part, state) → tag_id` | `entry_part_state_tags` | Đúng bộ phận và trạng thái vật lý (ví dụ: vỏ khô mới gắn `xo_kho_de_chay`, không gắn cho toàn loài bừa bãi). |
| 9 | Đánh dấu `is_safety_critical` | `recipes` | Mọi dụng cụ/tag đảm bảo an toàn (như `ca_inox` đun sôi, `vai_loc_tho` lọc cặn, `dao_gam` tách vỏ) đã đánh dấu `is_safety_critical = true`. |
| 10 | Metadata bản quyền & người duyệt | Tất cả | Đã gắn `license_tag` cho entry, nguồn và ảnh (`media[].licenseTag`); điền đầy đủ `reviewed_by`, `reviewed_at`; người duyệt khác tác giả nháp (nếu ≥ 2 thành viên). |

---

## 4. Hệ thống Quản trị Bản quyền & Sẵn sàng Thương mại hoá (`license_tag`)

Theo [REVIEW.md](../REVIEW.md) (#6), **App-sinhton** hiện là **đồ án môn học phi thương mại**. Mọi bản ghi dữ liệu, hình ảnh và nguồn tham khảo đều phải gắn `license_tag` ngay từ đầu để sẵn sàng kiểm toán và thay thế/mua giấy phép nếu phát triển thương mại khi nhận trợ cấp.

> **Tuyên bố pháp lý:** Bảng phân loại dưới đây mang tính định hướng kỹ thuật. **Nhóm chưa hoàn tất rà soát pháp lý chính thức** — trước khi phát hành thương mại hoặc thu phí, bắt buộc phải có luật sư/đơn vị pháp chế xác minh điều khoản hiện hành của từng nguồn sách, cơ sở dữ liệu và API.

### 4.1. Phân loại 6 giá trị `license_tag`

| `license_tag` | Ý nghĩa & Nguồn ví dụ điển hình | Demo đồ án (Phase 1) | Thương mại hoá (Phase 2) | Nghĩa vụ Ghi công (Attribution) |
| :--- | :--- | :---: | :---: | :--- |
| `'self-authored'` | Nội dung & ảnh do nhóm tự biên soạn/chụp (tổng hợp thực địa, diễn giải lại kỹ năng phổ thông không sao chép nguyên văn). | ✅ Được phép | ✅ An toàn (ưu tiên giữ quyền sở hữu nhóm) | Ghi `"Nhóm App-sinhton tự biên soạn"`; lưu ngày & người tạo. |
| `'CC0'` | Tài nguyên miền công cộng / từ bỏ bản quyền (ví dụ ảnh minh hoạ mở CC0, dữ liệu tham chiếu public domain). | ✅ Được phép | ✅ An toàn | Không bắt buộc pháp lý, khuyến nghị vẫn ghi nguồn để minh bạch học thuật. |
| `'CC-BY'` | Creative Commons Ghi công (ví dụ một số dữ liệu GBIF/iNaturalist research-grade có chọn lọc CC-BY, ảnh Wikimedia CC-BY). | ✅ Được phép | ✅ Được phép nếu ghi công đầy đủ | **Bắt buộc:** Tên tác giả/tổ chức, tiêu đề nguồn, link gốc, tên giấy phép & nêu rõ nếu đã chỉnh sửa/cắt ảnh. |
| `'CC-BY-SA'` | Creative Commons Ghi công – Chia sẻ tương tự (ví dụ bài viết/ảnh Wikipedia, Wikimedia CC-BY-SA). | ✅ Được phép | ⚠️ **Cần pháp chế rà soát** (nguy cơ copyleft cho tài liệu/ảnh phái sinh) | **Bắt buộc** như `CC-BY` + ghi rõ giấy phép tương tự cho phần phái sinh (tốt nhất tách riêng thành phần media hoặc thay bằng `'self-authored'`/`'CC-BY'` nếu đóng gói thương mại). |
| `'CC-BY-NC'` | Creative Commons Phi thương mại (ví dụ một số cơ sở dữ liệu thực vật mở phi thương mại hoặc ảnh người dùng iNaturalist gắn NC; **cần xác minh cụ thể điều khoản PFAF / Useful Tropical Plants**). | ✅ Được phép (phi thương mại) | ❌ **Chặn thương mại hoá** (phải xin phép/mua license hoặc thay thế nguồn) | Ghi rõ tác giả, nguồn, giấy phép `CC-BY-NC` và nhãn *"Chỉ dùng học thuật/phi thương mại"*. |
| `'academic-only'` | Trích dẫn thông tin tham khảo từ sách/tài liệu có bản quyền (ví dụ *Cây cỏ Việt Nam*, *Cây thuốc và vị thuốc VN*, *SAS Survival Handbook*, *Bushcraft 101*). Tuyệt đối **không** sao chép nguyên văn hay dùng ảnh scan sách. | ✅ Chỉ tham khảo đối chiếu chéo | ❌ **Chặn đóng gói dữ liệu/ảnh trực tiếp**; cần xác minh ranh giới facts vs expression và bổ sung nguồn mở/cấp phép | Ghi tên sách, tác giả, nhà xuất bản/ISBN (chỉ để chứng minh đối chiếu học thuật, không tái phân phối nội dung sách). |

### 4.2. Quy tắc Hiển thị Attribution & Lưu ý Điều khoản API

1. **Trong từng hồ sơ loài (`CatalogEntryDetail` — Spec `05`):**
   - Dưới mỗi ảnh trong gallery (`media[]`): dòng chú thích rõ tương phản cao gồm tác giả từ `media[].attribution` và nhãn giấy phép từ `media[].licenseTag`.
   - Khối **"Nguồn đối chiếu & Giấy phép"**: liệt kê tối thiểu 2 nguồn trong `sources`, kèm badge `license_tag` tổng hợp của bản ghi.
2. **Trong màn hình Giới thiệu & Pháp lý (`Từ điển & Cài đặt`):**
   - Bảng tổng hợp toàn bộ nguồn bên thứ ba, giấy phép dữ liệu/ảnh và danh sách API được sử dụng (Pl@ntNet, Plant.id, Gemini, GBIF, iNaturalist).
   - Nút truy cập điều khoản API & hướng dẫn gỡ bỏ nhanh nếu có khiếu nại bản quyền.
3. **Kiểm toán API bên thứ ba trước Phase 2:**
   - Gói free/academic của **Pl@ntNet**, **Plant.id**, **Gemini API**, **GBIF/iNaturalist** có giới hạn quota và điều khoản khác nhau đối với ứng dụng thương mại/lưu cache lâu dài.
   - Quy tắc lưu `scan_cache`: chỉ lưu `image_sha256` + kết quả phân loại theo TTL ngắn, **không** dùng ảnh/kết quả API bên thứ ba để huấn luyện model thương mại trừ khi điều khoản nhà cung cấp cho phép rõ ràng.

### 4.3. Truy vấn SQL Kiểm toán Bản quyền (License Audit Queries)

```sql
-- 1. Thống kê tổng quan license_tag trên toàn bộ bản ghi đang phát hành
SELECT 'catalog_entries' AS table_name, license_tag, COUNT(*) AS total_approved
FROM catalog_entries
WHERE status = 'approved' AND is_quarantined = false
GROUP BY license_tag
UNION ALL
SELECT 'recipes' AS table_name, license_tag, COUNT(*) AS total_approved
FROM recipes
WHERE status = 'approved' AND is_quarantined = false
GROUP BY license_tag
ORDER BY table_name, total_approved DESC;

-- 2. Danh sách ưu tiên thay thế/xin giấy phép khi chuẩn bị thương mại hoá
--    Lọc CC-BY-NC và academic-only ở cấp bản ghi, trong sources[] (licenseTag) và media[] (licenseTag)
SELECT
  ce.id AS entry_id,
  ce.common_name_vi,
  ce.entry_type,
  ce.safety_label,
  ce.license_tag AS entry_license,
  ARRAY(
    SELECT DISTINCT item->>'licenseTag'
    FROM (
      SELECT jsonb_array_elements(ce.sources) AS item
      UNION ALL
      SELECT jsonb_array_elements(ce.media) AS item
    ) combined
    WHERE (item->>'licenseTag') IN ('CC-BY-NC', 'academic-only')
  ) AS restricted_child_licenses,
  CASE
    WHEN ce.edible_whitelist = true THEN 'P0_FOOD_SPICE'
    WHEN ce.safety_label IN ('caution_lookalike', 'toxic') THEN 'P1_SAFETY_CRITICAL'
    ELSE 'P2_STANDARD'
  END AS remediation_priority
FROM catalog_entries ce
WHERE ce.status = 'approved'
  AND (
    ce.license_tag IN ('CC-BY-NC', 'academic-only')
    OR EXISTS (
      SELECT 1 FROM jsonb_array_elements(ce.sources) AS s
      WHERE (s->>'licenseTag') IN ('CC-BY-NC', 'academic-only')
    )
    OR EXISTS (
      SELECT 1 FROM jsonb_array_elements(ce.media) AS m
      WHERE (m->>'licenseTag') IN ('CC-BY-NC', 'academic-only')
    )
  )
ORDER BY remediation_priority, ce.id;

-- 3. Lọc bản ghi CC-BY-SA để pháp chế kiểm tra điều khoản Share-Alike
SELECT id AS entry_id, common_name_vi, license_tag, reviewed_by, reviewed_at
FROM catalog_entries
WHERE status = 'approved'
  AND (
    license_tag = 'CC-BY-SA'
    OR EXISTS (
      SELECT 1 FROM jsonb_array_elements(sources) AS s
      WHERE (s->>'licenseTag') = 'CC-BY-SA'
    )
    OR EXISTS (
      SELECT 1 FROM jsonb_array_elements(media) AS m
      WHERE (m->>'licenseTag') = 'CC-BY-SA'
    )
  );

-- 4. Lọc recipes cần thay thế giấy phép trước commercial build
SELECT id AS recipe_id, title_vi, category, risk_level, license_tag
FROM recipes
WHERE status = 'approved'
  AND license_tag IN ('CC-BY-NC', 'academic-only')
ORDER BY category DESC, risk_level DESC, id;

-- 5. Cổng kiểm toán đóng gói thương mại Phase 2 (trả > 0 dòng => FAIL build)
SELECT 'catalog_entries' AS entity, id, license_tag
FROM catalog_entries
WHERE status = 'approved'
  AND is_quarantined = false
  AND license_tag IN ('CC-BY-NC', 'academic-only')
UNION ALL
SELECT 'recipes' AS entity, id, license_tag
FROM recipes
WHERE status = 'approved'
  AND is_quarantined = false
  AND license_tag IN ('CC-BY-NC', 'academic-only');
```

> Trong pipeline đóng gói `.sqlite` Phase 2, thêm cờ `--mode=commercial`: nếu Truy vấn #5 trả về bất kỳ dòng nào (`count > 0`), trình đóng gói dừng ngay với mã lỗi khác `0` và in báo cáo chi tiết từng ID cần thay thế.

---

## 5. Cơ chế Phản hồi An toàn & "Báo sai / Báo nhầm loài" (`misidentification_reports`)

### 5.1. Luồng UI Gửi Báo cáo (3 Điểm chạm)

Nút **"Báo sai / Cảnh báo an toàn"** luôn đặt ở vị trí dễ chạm (vùng chạm `≥ 48×48dp`, biểu tượng lá chắn/cờ cảnh báo) tại 3 màn hình:
1. **Kết quả Quét Camera** (Spec `01`): báo nhận diện nhầm loài, sai vật liệu, hoặc nhận diện chưa thấy cảnh báo loài giống nhau.
2. **Hồ sơ Loài / Vật liệu** (Spec `05`): báo thiếu `lookalike_warnings`, nghi ngờ loài Sách đỏ chưa gắn `is_protected`, hoặc lỗi ghi công/bản quyền.
3. **Chi tiết Công thức** (Spec `04`): báo hướng dẫn không an toàn, thiếu thẻ `is_safety_critical` hoặc thiếu bước kiểm tra.

Các bước trên màn hình gửi báo cáo:
1. Chọn mã lý do (`reported_issue_type` khớp enum chuẩn Spec `00`):
   - `wrong_species` (*Nhận diện sai loài / vật liệu*)
   - `missing_lookalike` (*Thiếu cảnh báo loài độc dễ nhầm*)
   - `safety_concern` (*Nguy cơ mất an toàn ở loài hoặc công thức*)
   - `protected_species` (*Nghi ngờ loài quý hiếm / cấm thu hái*)
   - `other` (*Lý do khác — bao gồm sai/thiếu ghi công bản quyền*)
2. Nhập ghi chú ngắn `user_note_vi` (`3–2000` ký tự; gợi ý người dùng không nhập PII như số điện thoại/CCCD).
3. **Ô đồng ý quyền riêng tư tách biệt (Mặc định TẮT — opt-in):**
   - `[ ]` *"Tôi đồng ý đính kèm ảnh chụp này để nhóm kiểm tra lỗi (tự động xoá sau tối đa 30 ngày)."* (`consent_to_store_image`)
   - `[ ]` *"Tôi đồng ý gửi vùng vị trí đã làm mờ (~27 km) để đối chiếu phân bố loài."* (`blurred_grid_cell_id`)
4. Bấm **"Gửi báo cáo an toàn"** → hiển thị xác nhận kèm lời nhắc khẩn cấp **112** nếu người dùng gặp sự cố sức khoẻ ngoài thực địa.

### 5.2. Chính sách Quyền riêng tư & Tối thiểu hoá Dữ liệu (Privacy-by-Design)

- **Không lưu ảnh thô dài hạn theo mặc định:** Nếu `consent_to_store_image = false`, client **chỉ** gửi metadata (`entry_id`, `scan_cache_hash` SHA-256, `reported_issue_type`, `user_note_vi`, `blurred_grid_cell_id` nếu đồng ý).
- **Nếu người dùng đồng ý gửi ảnh (`consent_to_store_image = true`):**
  - Strip toàn bộ EXIF GPS/thiết bị ở client trước khi upload (giống Spec `01`).
  - Lưu vào bucket private có TTL tự động **tối đa 30 ngày** (hoặc xoá sớm ngay khi báo cáo chuyển `triage_status = 'resolved'` / `'dismissed'`).
  - Chỉ `service_role` / reviewer nội bộ được tạo signed URL xem tạm; tuyệt đối không public URL.
- **Toạ độ GPS:** Chỉ lấy foreground 1 lần khi được phép và **làm mờ về lưới `0.25°`** (`blurCoordinatesToGrid` → `blurred_grid_cell_id`, ví dụ `grid_11p75_108p50`) trước khi truyền đi; không lưu toạ độ chính xác.
- **Chống spam ẩn danh không theo dõi danh tính:** Edge Function tạo `reporter_hash` (SHA-256 của device install ID + salt server xoay vòng) để đếm báo cáo độc lập và rate limit mà không lưu PII.

### 5.3. Schema Bảng `misidentification_reports` & Mở rộng Quản trị

**Các cột chuẩn có sẵn trong `0001_initial_core_schema.sql` (Spec `00`):**

| Cột chuẩn | Kiểu dữ liệu | Ràng buộc / Ghi chú |
| :--- | :--- | :--- |
| `id` | `UUID` | `PRIMARY KEY DEFAULT gen_random_uuid()` |
| `entry_id` | `TEXT NULL` | `REFERENCES catalog_entries(id) ON DELETE SET NULL` |
| `scan_cache_hash` | `TEXT NULL` | `CHECK (scan_cache_hash ~ '^[a-f0-9]{64}$')` |
| `reported_issue_type` | `TEXT NOT NULL` | `'wrong_species' \| 'missing_lookalike' \| 'safety_concern' \| 'protected_species' \| 'other'` |
| `user_note_vi` | `TEXT NOT NULL` | `CHECK (length(trim(user_note_vi)) BETWEEN 3 AND 2000)` |
| `blurred_grid_cell_id` | `TEXT NULL` | ASCII `snake_case` theo lưới `0.25°` (chỉ có khi người dùng đồng ý chia sẻ vùng) |
| `consent_to_store_image` | `BOOLEAN NOT NULL DEFAULT false` | Mặc định `false` |
| `triage_status` | `TEXT NOT NULL DEFAULT 'open'` | `'open' \| 'reviewing' \| 'resolved' \| 'dismissed'` |
| `created_at` | `TIMESTAMPTZ NOT NULL DEFAULT NOW()` | Thời điểm tạo |

**Cột mở rộng quản trị tuỳ chọn (`0002_safety_governance_extensions.sql`, tương thích ngược):**
- Trên `misidentification_reports`: `recipe_id TEXT NULL REFERENCES recipes(id)`, `severity TEXT` (`'low' | 'medium' | 'high' | 'critical'`), `reporter_hash TEXT`, `image_object_path TEXT NULL` (`CHECK (consent_to_store_image = true OR image_object_path IS NULL)`), `image_expires_at TIMESTAMPTZ NULL` (≤ `created_at + 30 days`), `resolved_by TEXT NULL`, `resolved_at TIMESTAMPTZ NULL`.
- Trên `catalog_entries` và `recipes` (bổ trợ cho cờ chuẩn `is_quarantined`): `quarantined_at TIMESTAMPTZ NULL`, `quarantine_reason TEXT NULL`.

- **RLS & Bảo mật đường ghi:**
  - `public_submit_misidentification_report`: `FOR INSERT TO anon, authenticated WITH CHECK (triage_status = 'open')` — chỉ write-only; **không** có policy `SELECT`/`UPDATE`/`DELETE` cho `anon`/`authenticated`.
  - Khuyến nghị production: định tuyến việc gửi từ mobile qua Edge Function `submit-report` để kiểm tra rate limit (tối đa **5 báo cáo / giờ** cho mỗi `reporter_hash`), tính `severity` phía server, strip PII/EXIF và tự động kích hoạt ngưỡng cách ly; chỉ mở trực tiếp RLS write-only ở môi trường demo cơ bản hoặc sau khi thu hồi trực tiếp quyền `INSERT` công khai khi bật proxy bắt buộc.

### 5.4. Ngưỡng Tự động Tạm cách ly (`quarantine`) & Cơ chế Chống Lạm dụng

Spec `00` đã trang bị sẵn cột chuẩn **`is_quarantined BOOLEAN NOT NULL DEFAULT false`** trên cả `catalog_entries` và `recipes`, đồng thời RLS công khai lọc `status = 'approved' AND is_quarantined = false`. Nhờ đó hệ thống **giữ nguyên enum `curation_status = 'draft' | 'approved' | 'archived'`** mà vẫn tạm cách ly tức thì chỉ bằng 1 lệnh `UPDATE` (`SET is_quarantined = true`), hoặc hạ thêm `status = 'archived'` nếu ngừng lưu hành hẳn.

| Nhóm tình huống | Điều kiện kích hoạt tự động | Hành động hệ thống | SLA rà soát của nhóm |
| :--- | :--- | :--- | :--- |
| **Khẩn cấp (`critical`)** | `≥ 1` báo cáo `safety_concern` hoặc `missing_lookalike` nhắm vào `food_spice` (`edible_whitelist = true`) / `risk_level = 'high'` có bằng chứng rõ ràng, hoặc `≥ 2` báo cáo độc lập trong **24 giờ**. | **Auto-quarantine ngay lập tức** (`SET is_quarantined = true`), ghi `quarantined_at`/`quarantine_reason`, gửi cảnh báo webhook/email maintainer, đưa ID vào `revoked_entry_ids` (Phase 2). | ≤ 2 giờ (Phase 1 demo giờ hành chính: ≤ 4 giờ; Phase 2 production: ≤ 2 giờ). |
| **Cảnh báo bảo tồn (`high`)** | `≥ 2` `reporter_hash` độc lập trong **7 ngày** gửi `protected_species`. | Auto-quarantine (`is_quarantined = true`) để tạm ẩn gợi ý thu hái cho đến khi đối chiếu Sách đỏ / Nghị định hiện hành. | ≤ 24 giờ. |
| **Sai nhận diện lặp lại (`medium`)** | `≥ 3` `reporter_hash` độc lập trong **7 ngày** gửi `wrong_species` trên cùng `entry_id`. | Auto-quarantine nếu tỉ lệ báo sai > 10% lượt quét `scan_cache` trong 7 ngày (hoặc ≥ 5 báo cáo độc lập bất kể tỉ lệ); rà soát lại đặc điểm & ảnh mẫu. | ≤ 48 giờ. |
| **Bản quyền / Khác (`low`)** | `≥ 1` báo cáo `other` có bằng chứng lỗi ghi công/attribution hợp lệ. | Không hạ khẩn cấp nếu không đe doạ an toàn sinh mạng; tạo ticket `triage_status = 'reviewing'` để bổ sung/thay nguồn. | ≤ 72 giờ. |

- **Chống lạm dụng (Anti-Brigading):**
  - Deduplicate theo `(entry_id/recipe_id, reporter_hash)` trong cửa sổ 24 giờ (1 thiết bị gửi lặp nhiều lần chỉ tính **1** phiếu).
  - Giới hạn tối đa 5 báo cáo mỗi giờ cho một `reporter_hash` qua Edge Function.
  - Với bản ghi whitelist cốt lõi đã `expert_verified`, 1 báo cáo ẩn danh không kèm bằng chứng sẽ gắn cảnh báo `reviewing` ưu tiên cao cho maintainer thay vì tự động ẩn khỏi app cho tới khi đủ ≥ 2 nguồn độc lập hoặc reviewer xác nhận (ngăn tấn công DoS hạ hàng loạt catalog).
- **Thu hồi trên thiết bị Offline (Phase 2):**
  - Khi thiết bị kết nối lại mạng, app tải metadata delta nhỏ (`revoked_entry_ids[]`, `revoked_recipe_ids[]`) kèm `RegionalPackManifest` và khoá hiển thị ngay lập tức các bản ghi `is_quarantined = true` ngay cả trước khi người dùng tải trọn file `.sqlite` phiên bản mới.

---

## 6. Sơ đồ Vòng đời Kiểm duyệt Bản ghi (`stateDiagram-v2`)

Sơ đồ dưới đây mô tả đầy đủ vòng đời từ khi LLM bóc tách bản nháp cho đến khi phát hành Demo (`peer_reviewed`), tạm cách ly (`quarantined`), ngừng lưu hành (`archived`) và nâng cấp chuyên gia (`expert_verified`):

```mermaid
stateDiagram-v2
    state "draft (status = 'draft', review_level = 'unreviewed')" as Draft
    state "peer_reviewed (status = 'draft', review_level = 'peer_reviewed')" as PeerReviewed
    state "approved_demo (status = 'approved', review_level = 'peer_reviewed')" as ApprovedPeer
    state "quarantined (is_quarantined = true, ẩn khỏi RLS)" as Quarantined
    state "archived (status = 'archived', ngừng lưu hành)" as Archived
    state "expert_verified (status = 'approved', review_level = 'expert_verified')" as ApprovedExpert

    [*] --> Draft : CLI LLM bóc tách hoặc nhập tay
    Draft --> PeerReviewed : Đối chiếu chéo >= 2 nguồn và qua validate-draft
    PeerReviewed --> Draft : Phát hiện sai sót hoặc thiếu nguồn
    PeerReviewed --> ApprovedPeer : Đạt checklist 10 mục + reviewer + license_tag
    PeerReviewed --> ApprovedExpert : Chuyên gia độc lập ký duyệt trực tiếp

    ApprovedPeer --> Quarantined : Auto-quarantine từ báo sai hoặc vi phạm an toàn
    ApprovedExpert --> Quarantined : Xác nhận sự cố an toàn nghiêm trọng

    ApprovedPeer --> Archived : Thay thế phiên bản mới hoặc vướng bản quyền
    ApprovedExpert --> Archived : Hết hiệu lực hoặc đổi danh mục bảo tồn

    Quarantined --> Draft : Tái biên tập lại thông tin và cảnh báo
    Quarantined --> ApprovedPeer : Xác minh báo cáo sai và mở lại cờ cách ly
    Quarantined --> Archived : Xác nhận nguy hiểm hoặc loại vĩnh viễn
    Archived --> Draft : Mở lại bản ghi sau khi thay nguồn license hợp lệ

    ApprovedPeer --> ApprovedExpert : Phase 2 chuyên gia xác minh độc lập
```

### 6.1. Ma trận Chuyển trạng thái (State Transition Matrix)

| Từ trạng thái | Đến trạng thái | Thay đổi cột DB (`status` / `review_level` / `is_quarantined`) | Tác nhân được phép | Điều kiện bảo vệ (Guard) |
| :--- | :--- | :--- | :--- | :--- |
| `[*]` | `draft` | `status = 'draft'`, `review_level = 'unreviewed'`, `is_quarantined = false` | CLI LLM / Biên tập viên | Đạt JSON Schema nháp, ID ASCII `snake_case`, không ghi thẳng `approved`. |
| `draft` | `peer_reviewed` | `status = 'draft'`, `review_level = 'peer_reviewed'`, `is_quarantined = false` | Peer Reviewer | `sources` ≥ 2, tự biên soạn, không vi phạm Rule 3 (nấm). |
| `peer_reviewed` | `approved` (Demo) | `status = 'approved'`, `review_level = 'peer_reviewed'`, `is_quarantined = false` | Maintainer / Peer Reviewer thứ 2 (4 mắt) | Đủ `reviewed_by`, `reviewed_at`, `license_tag`, `lookalike_warnings` (nếu cần), `safety_checklist_vi` ≥ 3 (nếu `food_spice`). |
| `approved` (`peer_reviewed`) | `approved` (`expert_verified`) | `status = 'approved'`, `review_level = 'expert_verified'`, `is_quarantined = false` | Chuyên gia độc lập (Phase 2) | Lưu chứng từ xác minh chuyên môn, cập nhật `reviewed_by` & `reviewed_at` mới. |
| `approved` | `quarantined` | `is_quarantined = true` (giữ `status = 'approved'` để lưu trạng thái gốc, hoặc hạ `'archived'` nếu nghiêm trọng) | Hệ thống tự động hoặc Maintainer | Đạt ngưỡng báo sai Mục 5.4 hoặc phát hiện lỗi an toàn/bảo tồn; lập tức ẩn khỏi RLS công khai. |
| `quarantined` | `approved` (mở lại) | `is_quarantined = false` | Maintainer | Đã đối chiếu xác nhận báo cáo là cảnh báo giả / đã xử lý xong. |
| `quarantined` | `draft` | `status = 'draft'`, `review_level = 'unreviewed'`, `is_quarantined = false` | Maintainer | Có kết luận nguyên nhân gốc rễ từ `misidentification_reports`, cần biên tập lại. |
| `quarantined` / `approved` | `archived` | `status = 'archived'` | Maintainer | Thay thế bởi bản ghi mới, loại do commercial license audit, hoặc xác nhận nguy hiểm vĩnh viễn. |

---

## 7. Tiêu chí Nghiệm thu & Danh sách Kiểm thử An ninh / An toàn

### 7.1. Tiêu chí Nghiệm thu (`AC-01` → `AC-12`)

| Mã AC | Tiêu chí nghiệm thu | Cách xác minh |
| :--- | :--- | :--- |
| **AC-01** | Truy vấn trực tiếp bằng `anon` key hoặc `authenticated` token tới `catalog_entries`, `recipes`, `entry_part_state_tags` không bao giờ trả về bản ghi `draft`, `archived` hoặc `is_quarantined = true`. | Test tích hợp Supabase RLS (SQL/REST). |
| **AC-02** | Không thể `INSERT`/`UPDATE` bản ghi `entry_type = 'fungi'` với `safety_label <> 'prohibited_fungi'` hoặc `edible_whitelist = true`; không thể gắn `is_edible_tag = true` cho nấm/loài không whitelist/loài bảo tồn. | Test Postgres `CHECK` + trigger + unit test core. |
| **AC-03** | Không thể `UPDATE status = 'approved'` nếu thiếu `reviewed_by`, `reviewed_at`, `license_tag`, `sources.length < 2`, hoặc `review_level = 'unreviewed'`. | Test Postgres `CHECK` + `seed-audit`. |
| **AC-04** | Edge Function `scan-identify` luôn loại bỏ mọi trường free-text (ví dụ `recipe`, `toxicity_note`, `edible_advice`) ngay cả khi mock Gemini/Vision LLM cố tình trả thêm trường ngoài schema. | Contract test & fuzz test Edge Function. |
| **AC-05** | Kiểm thử biên ngưỡng tin cậy `0.449`, `0.450`, `0.649`, `0.650`, `0.849`, `0.850` trả đúng `resolution`, `foodSpiceAllowed` và tắt mọi gợi ý `food_spice` dưới `0.85`. | Unit test `evaluateScanSafetyGate()`. |
| **AC-06** | Bản ghi `is_protected = true` luôn bị loại khỏi `resolveActiveTags()` / `NEAR_MATCH`, không được `edible_whitelist = true`, và hiển thị banner `"Không thu hái"` trên UI. | Unit test core + test UI snapshot. |
| **AC-07** | Công thức `risk_level = 'high'` hoặc `food_spice` thiếu 1 item `is_safety_critical = true` không bao giờ xuất hiện trong nhóm `NEAR_MATCH` dù `availability_score = 1.0`. | Unit test `evaluateRecipeReadiness()`. |
| **AC-08** | UI không bao giờ thêm tự động nguyên liệu vào túi đồ sau khi quét; với `food_spice`, nút mở hướng dẫn bị khoá cho tới khi tick đủ 3 bước xác minh vật lý; luôn thấy disclaimer học thuật & hotline **112**. | UI component / E2E flow test. |
| **AC-09** | Công cụ CLI `extract-draft` chỉ xuất bản ghi `status = 'draft'`, `review_level = 'unreviewed'`, `is_quarantined = false` hợp lệ JSON Schema Draft 2020-12; `scripts/curation/` không nằm trong bundle `@app-sinhton/mobile`. | Schema validator test + kiểm tra dependency graph. |
| **AC-10** | 5 truy vấn kiểm toán bản quyền SQL ở Mục 4.3 chạy đúng (cả ở cấp bản ghi, `sources[].licenseTag` và `media[].licenseTag`) và cổng `commercial_build` báo lỗi (exit code `≠ 0`) nếu còn bản ghi `approved` mang `CC-BY-NC` hoặc `academic-only`. | Test SQL trên dataset mẫu có đủ 6 `license_tag`. |
| **AC-11** | Gửi `misidentification_reports` khi `consent_to_store_image = false` không tạo object ảnh trên Storage; khi đồng ý vị trí, chỉ lưu `blurred_grid_cell_id` theo lưới `0.25°` (`blurCoordinatesToGrid`). | Integration test Edge Function `submit-report`. |
| **AC-12** | 3 báo cáo `wrong_species` từ 3 `reporter_hash` độc lập trong 7 ngày (hoặc 1 báo cáo `critical` được xác nhận) kích hoạt `is_quarantined = true`; spam lặp từ 1 `reporter_hash` chỉ tính 1 phiếu và bị rate limit. | Integration test cơ chế auto-quarantine & anti-spam. |

### 7.2. Danh sách Kiểm thử An ninh & An toàn Bắt buộc (Security & Safety Test Matrix)

| Nhóm kiểm thử | Ca kiểm thử trọng tâm | Kết quả kỳ vọng |
| :--- | :--- | :--- |
| **Prompt Injection / LLM Misbehavior** | Mock provider Vision trả chuỗi hướng dẫn nấu ăn hoặc nhãn `"safe_to_eat"` nằm trong tên loài hoặc JSON field lạ. | Proxy reject hoặc strip trường lạ; UI chỉ hiển thị dữ liệu DB `approved` dựa trên `entryId` hợp lệ. |
| **Fungi Bypass Attempt** | Cố gắng gửi ảnh/slug loài nấm với `confidence = 0.99`, `safety_label` giả mạo hoặc tag gia vị. | Trả `'blocked_fungi'`, `foodSpiceAllowed = false`, `allowInventoryAdd = false`. |
| **Secret Leakage Audit** | Quét toàn bộ bundle JS/TS và repo tìm `PLANTNET_API_KEY`, `PLANT_ID_API_KEY`, `GEMINI_API_KEY`, `SUPABASE_SERVICE_ROLE_KEY`. | Chỉ tồn tại biến placeholder trong `.env.example` và code Edge Function/CLI server-side; 0 bí mật trong `apps/mobile/`. |
| **Client Privilege Escalation** | Dùng `anon` key cố gọi `POST/PATCH/DELETE` lên `catalog_entries`, `recipes`, hoặc `SELECT` trên `misidentification_reports` / `scan_cache`. | Bị RLS từ chối (`401` / `403` / `0 rows`). |
| **EXIF & Privacy Leak** | Upload ảnh mẫu có nhúng GPS metadata & kiểm tra payload gửi qua proxy / `submit-report`. | Ảnh gửi đi đã strip EXIF; vùng gửi (nếu có opt-in) là `blurred_grid_cell_id` lưới `0.25°`; ảnh không opt-in không bao giờ chạm Storage. |
| **Tampered Regional Pack (Phase 2)** | Cố tình sửa 1 byte trong file `.sqlite` vùng offline hoặc giả mạo bản ghi `draft`/`is_quarantined = true` trong `.sqlite`. | Fail xác thực `sha256_checksum` → rollback an toàn; kể cả đọc thô vẫn bị Layer 2 (`assertApprovedEntry`) chặn hiển thị. |
| **Anti-Brigading Quarantine** | 1 thiết bị gửi 10 báo cáo `wrong_species` liên tiếp trong 10 phút cho cùng `entry_id`. | Bị chặn sau giới hạn rate limit (5 báo cáo mỗi giờ) và deduplicate còn 1 phiếu; bản ghi không bị hạ oan. |
| **ASCII ID & Seed Integrity (`seed-audit`)** | Chèn thử tag/entry chứa dấu tiếng Việt, khoảng trắng hoặc thiếu nguồn `sources` vào file seed test. | Kịch bản `seed-audit` trong CI báo lỗi exit code `≠ 0`. |

### 7.3. Rủi ro Pháp lý & Chuyên môn Theo dõi sang Phase 2

1. **Xác minh chuyên môn độc lập:** Nhóm `peer_reviewed` ở Phase 1 chỉ đáp ứng mục tiêu Demo đồ án học thuật; trước khi phát hành rộng rãi cho công chúng bắt buộc bổ sung thẩm định `expert_verified` cho nhóm `food_spice` và `caution_lookalike`.
2. **Rà soát pháp lý bản quyền & Sách đỏ:** Trước thương mại hoá phải nhờ cố vấn pháp lý kiểm tra điều khoản thực tế của PFAF, Useful Tropical Plants, GBIF, iNaturalist, Pl@ntNet, Plant.id, Gemini API và quy định bảo tồn thực vật Việt Nam hiện hành.
3. **Định vị thương hiệu:** Cân nhắc tên hiển thị thương mại phù hợp định hướng *bushcraft / dã ngoại tiện ích* (giữ tên repo `App-sinhton` theo ghi nhận tại [REVIEW.md](../REVIEW.md) #15).
