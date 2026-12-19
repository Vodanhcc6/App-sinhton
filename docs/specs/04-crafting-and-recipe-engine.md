# Đặc tả 04: Động cơ Gợi ý & Quy trình Công thức Chế tạo (`Crafting & Foraging Guide`)

> **Trạng thái tài liệu:** Đặc tả thiết kế chuẩn cho Phase 1 (Demo đồ án học thuật, online-first) và định hướng tương thích Phase 2 (gói `.sqlite` offline).  
> **Phạm vi mã nguồn:** `packages/core/` (`@app-sinhton/core`), `apps/mobile/` (`@app-sinhton/mobile`), `supabase/`.  
> **Tài liệu liên quan:** [00-monorepo-and-core-schema.md](00-monorepo-and-core-schema.md), [01-plant-and-material-identification.md](01-plant-and-material-identification.md), [02-flora-distribution-and-map.md](02-flora-distribution-and-map.md), [03-gear-and-material-inventory.md](03-gear-and-material-inventory.md), [05-encyclopedia-and-knowledge-base.md](05-encyclopedia-and-knowledge-base.md), [06-safety-governance-and-curation.md](06-safety-governance-and-curation.md), [07-offline-harness-ux-and-ci.md](07-offline-harness-ux-and-ci.md).

---

## 1. Tổng quan & Mục tiêu phân hệ

Phân hệ **Động cơ Gợi ý & Quy trình Công thức Chế tạo** chuyển đổi trạng thái thực địa của người dùng (túi đồ `gear_items` hiện có + nguyên liệu tự nhiên đã xác nhận + vùng sinh thái/mùa hiện tại) thành danh sách công thức **xác định (deterministic)**, xếp hạng theo độ sẵn sàng và an toàn sinh mạng, kèm hướng dẫn thao tác từng bước (SOP) tối ưu cho thao tác một tay ngoài trời.

### 1.1. Nguyên tắc thiết kế cốt lõi
- **Không dùng LLM lúc chạy ứng dụng (Zero Runtime LLM Generation):** Mọi công thức, bước thao tác, cảnh báo an toàn và câu gợi ý nguyên liệu thay thế đều sinh từ dữ liệu đã kiểm duyệt (`status = 'approved'`) và mẫu chuỗi cố định trong `@app-sinhton/core`.
- **Độc lập nguồn dữ liệu (Port-based Domain Engine):** Toàn bộ thuật toán khớp nối, chốt chặn an toàn và xếp hạng nằm trong module TypeScript thuần tại `packages/core/` — Phase 1 nhận dữ liệu từ Supabase Postgres qua `CatalogRepository` (kèm cache nhẹ cục bộ); Phase 2 cắm `SqliteRegionalPackRepository` đọc gói `.sqlite` offline mà không sửa đổi logic nghiệp vụ hay giao diện.
- **Mở rộng không giới hạn cứng (Scalable 80/20):** Phase 1 bỏ giới hạn cứng 40 công thức/50 loài của bản nháp cũ để mở rộng catalog liên tục online, nhưng duy trì định hướng tỷ trọng **~80% `bushcraft_utility` / ~20% `food_spice` strict whitelist**.

### 1.2. Đối chiếu 7 quy tắc an toàn bất biến

| Quy tắc | Cách thực thi trong phân hệ Recipe Engine |
| :--- | :--- |
| **Rule 1** | RLS & Bước 1 của thuật toán chỉ phục vụ bản ghi `status = 'approved'`; LLM tuyệt đối không sinh công thức hay hướng dẫn trực tiếp cho người dùng. |
| **Rule 2** | Nguyên liệu từ camera (`source = 'scanner'`) chỉ đóng góp tag chế tạo khi `confidence >= 0.65` và tag thực phẩm/gia vị khi `confidence >= 0.85` (ngưỡng `< 0.45` bị loại, `0.45–0.65` chỉ tham khảo). |
| **Rule 3** | Nhóm `food_spice` chỉ nhận tag từ loài `edible_whitelist = true` và `safety_label = 'safe_whitelist'`; chặn cứng mọi bản ghi `entry_type = 'fungi'` ở cả DB, core engine và gợi ý tìm thêm. |
| **Rule 4** | Không kết luận "an toàn" từ 1 lần quét; bắt buộc xác nhận đặc điểm + `(part, state)` trước khi đưa vào tập tag hoạt động; mọi màn hình công thức hiển thị `lookalike_warnings`, disclaimer học thuật và số khẩn cấp `112`. |
| **Rule 5** | Mọi bản ghi `is_protected = true` bị loại khỏi bước phân giải tag hoạt động và khỏi danh sách gợi ý tìm thêm trong `NEAR_MATCH`; hiển thị cảnh báo `"Không thu hái"` khi xem hồ sơ loài. |
| **Rule 6** | Công thức có `risk_level = 'high'` hoặc `category = 'food_spice'` thiếu **bất kỳ** tag hoặc gear nào gắn cờ `is_safety_critical = true` **TUYỆT ĐỐI KHÔNG** được vào `NEAR_MATCH` ("Thiếu ít"). |
| **Rule 7** | Bản ghi `status = 'approved'` trong Phase 1 Demo bắt buộc có `review_level IN ('peer_reviewed', 'expert_verified')`, `reviewed_by`, `reviewed_at`, `sources` ≥ 2 nguồn uy tín, `license_tag` hợp lệ và luôn hiển thị badge phân biệt (`"Đã đối chiếu nhóm"` vs `"Chuyên gia xác minh"`). |

---

## 2. Định hướng danh mục 80/20 & Từ vựng điều khiển chuẩn

### 2.1. Phân bổ danh mục công thức

| Nhóm (`recipe_category`) | Tỷ trọng mục tiêu | Mức rủi ro điển hình | Phạm vi ví dụ | Quy tắc kiểm soát đặc biệt |
| :--- | :---: | :---: | :--- | :--- |
| `bushcraft_utility` | **~80%** | `low` / `medium` (một số `high` như lọc nước thô) | Bùi nhùi nhóm lửa chống ẩm, bó đuốc nhựa thông, dây bện xơ sợi tự nhiên, cọc lều/khung mái che, ống tre đựng nước, bó khói thảo mộc xua muỗi, bộ lọc nước thô đa tầng (bắt buộc đun sôi) | Ưu tiên tính thực dụng dã ngoại, nguyên tắc *Leave No Trace*. Các công thức liên quan đến lửa hoặc nước uống có `risk_level = 'high'` chịu Rule 6 và checklist 3 bước. |
| `food_spice` | **~20%** | `medium` / `high` | Sả rừng/sả chanh làm gia vị nướng, lá lốt gói nướng, gừng rừng khử mùi, tía tô, mắc khén, lá giang/tai chua tạo vị chua | **Strict whitelist:** chỉ chấp nhận loài không có loài độc tương đồng (`edible_whitelist = true`, `safety_label = 'safe_whitelist'`), chặn cứng nấm hoang dã (`fungi`), bắt buộc `safety_checklist_vi` ≥ 3 bước và `confidence >= 0.85` nếu nhận diện từ camera. |

> [!NOTE]
> Tỷ trọng ~80/20 là **chỉ số cân bằng danh mục** (dải vận hành khuyến nghị 75–85% `bushcraft_utility` và 15–25% `food_spice`). Khi mở rộng dữ liệu online ở Phase 1, nhóm biên tập chạy truy vấn kiểm toán sau trước khi phát hành đợt seed mới:

```sql
SELECT
  category,
  COUNT(*) AS approved_count,
  ROUND(
    100.0 * COUNT(*) / NULLIF(SUM(COUNT(*)) OVER (), 0),
    1
  ) AS pct
FROM recipes
WHERE status = 'approved'
GROUP BY category
ORDER BY category;
```

### 2.2. Từ vựng điều khiển chuẩn (Strict ASCII `snake_case`)

Mọi ID `material_tags` và `gear_items` phải tuân thủ regex `^[a-z0-9]+(_[a-z0-9]+)*$` (không dấu, không viết hoa, không khoảng trắng). Nhãn tiếng Việt hiển thị lưu riêng trong bảng `material_tag_i18n` và cột `name_vi` của `gear_items`.

**Danh mục `material_tags` chuẩn (16 tag nền tảng):**

| `tag_id` | Nhãn tiếng Việt (`label_vi`) | Nhóm sử dụng chính | Yêu cầu `edible_whitelist` |
| :--- | :--- | :--- | :---: |
| `xo_kho_de_chay` | Xơ khô dễ cháy | Nhóm lửa / bùi nhùi | `false` |
| `nhua_bat_lua` | Nhựa bắt lửa | Nhóm lửa / bó đuốc | `false` |
| `go_kho_nhom_lua` | Gỗ khô nhóm lửa | Nhóm lửa / củi mồi | `false` |
| `ong_tre_nua` | Ống tre nứa | Dụng cụ / chứa nước / lọc | `false` |
| `xo_soi_ben_dai` | Xơ sợi bền dai | Bện dây / buộc trại | `false` |
| `day_leo_deo` | Dây leo dẻo | Buộc khung / lều tạm | `false` |
| `nhua_chong_tham` | Nhựa chống thấm | Trám nối / chống ẩm | `false` |
| `la_ban_to_che_mua` | Lá bản rộng che mưa | Mái che / lót nền | `false` |
| `than_hoat_tinh_loc` | Than hoạt tính lọc | Lọc nước thô | `false` |
| `cat_soi_loc_tho` | Cát sỏi lọc thô | Lọc nước thô | `false` |
| `tinh_dau_xua_con_trung` | Tinh dầu xua côn trùng | Phòng côn trùng | `false` |
| `khoi_thao_moc_xua_muoi` | Khói thảo mộc xua muỗi | Phòng côn trùng | `false` |
| `da_cung_danh_lua` | Đá cứng đánh lửa | Đánh lửa thực địa | `false` |
| `gia_vi_thom_an_toan` | Gia vị thơm an toàn | `food_spice` | `true` |
| `la_goi_nuong_an_toan` | Lá gói nướng an toàn | `food_spice` | `true` |
| `vi_chua_tu_nhien_an_toan` | Vị chua tự nhiên an toàn | `food_spice` | `true` |

**Danh mục `gear_items` chuẩn (10 dụng cụ nền tảng):**

`dao_gam`, `bat_lua`, `da_lua`, `ca_inox`, `day_du`, `binh_nuoc`, `vai_loc_tho`, `tam_bat_nho`, `cua_gap`, `den_pin`.

---

## 3. Cấu trúc dữ liệu (PostgreSQL & TypeScript)

### 3.1. Mô hình bảng PostgreSQL chuẩn (`0001_initial_core_schema.sql` — đồng bộ `SPEC-00`)

Ba bảng `recipes`, `recipe_required_gear`, `recipe_required_tags` nằm trong bộ 11 bảng chuẩn của migration gốc `0001_initial_core_schema.sql` (xem DDL tổng thể tại [00-monorepo-and-core-schema.md](00-monorepo-and-core-schema.md)):

```sql
-- Base schema matching SPEC-00 (0001_initial_core_schema.sql) verbatim

-- Table 7: recipes (Curated bushcraft utility ~80% / food_spice whitelist ~20%)
CREATE TABLE recipes (
  id TEXT PRIMARY KEY CHECK (id ~ '^[a-z0-9]+(_[a-z0-9]+)*$'),
  title_vi TEXT NOT NULL CHECK (length(trim(title_vi)) > 0),
  category recipe_category NOT NULL,
  risk_level risk_level NOT NULL,
  difficulty SMALLINT NOT NULL CHECK (difficulty BETWEEN 1 AND 3),
  estimated_minutes INTEGER NOT NULL CHECK (estimated_minutes > 0),
  summary_vi TEXT NOT NULL DEFAULT '',
  steps_vi JSONB NOT NULL DEFAULT '[]'::jsonb CHECK (jsonb_typeof(steps_vi) = 'array'),
  safety_checklist_vi JSONB NOT NULL DEFAULT '[]'::jsonb CHECK (
    jsonb_typeof(safety_checklist_vi) = 'array'
  ),
  safety_warnings_vi JSONB NOT NULL DEFAULT '[]'::jsonb CHECK (
    jsonb_typeof(safety_warnings_vi) = 'array'
  ),
  status curation_status NOT NULL DEFAULT 'draft',
  review_level review_level NOT NULL DEFAULT 'unreviewed',
  reviewed_by TEXT,
  reviewed_at TIMESTAMPTZ,
  sources JSONB NOT NULL DEFAULT '[]'::jsonb,
  license_tag license_tag NOT NULL,
  is_quarantined BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  -- Rule 2 & 3: food_spice recipes MUST enforce >= 3 physical verification checklist items
  CONSTRAINT chk_food_spice_checklist_min CHECK (
    category <> 'food_spice' OR jsonb_array_length(safety_checklist_vi) >= 3
  ),
  -- Rule 7: Approved recipes require peer_reviewed/expert_verified + reviewer + >= 2 sources
  CONSTRAINT chk_recipe_approval_governance CHECK (
    status <> 'approved'
    OR (
      review_level IN ('peer_reviewed', 'expert_verified')
      AND reviewed_by IS NOT NULL
      AND length(trim(reviewed_by)) > 0
      AND reviewed_at IS NOT NULL
      AND jsonb_typeof(sources) = 'array'
      AND jsonb_array_length(sources) >= 2
      AND jsonb_array_length(steps_vi) >= 1
    )
  )
);

-- Table 8: recipe_required_gear
CREATE TABLE recipe_required_gear (
  recipe_id TEXT NOT NULL REFERENCES recipes(id) ON DELETE CASCADE,
  gear_id TEXT NOT NULL REFERENCES gear_items(id) ON DELETE RESTRICT,
  is_safety_critical BOOLEAN NOT NULL DEFAULT false,
  note_vi TEXT,
  PRIMARY KEY (recipe_id, gear_id)
);

-- Table 9: recipe_required_tags
CREATE TABLE recipe_required_tags (
  recipe_id TEXT NOT NULL REFERENCES recipes(id) ON DELETE CASCADE,
  tag_id TEXT NOT NULL REFERENCES material_tags(id) ON DELETE RESTRICT,
  quantity_hint_vi TEXT,
  is_safety_critical BOOLEAN NOT NULL DEFAULT false,
  substitute_hint_vi TEXT,
  PRIMARY KEY (recipe_id, tag_id)
);

CREATE INDEX idx_recipes_public ON recipes (status, is_quarantined, category, risk_level);
CREATE INDEX idx_recipes_license ON recipes (license_tag);

-- RLS (Rule 1): client roles read ONLY approved & non-quarantined rows
ALTER TABLE recipes ENABLE ROW LEVEL SECURITY;
ALTER TABLE recipe_required_gear ENABLE ROW LEVEL SECURITY;
ALTER TABLE recipe_required_tags ENABLE ROW LEVEL SECURITY;

CREATE POLICY "public_read_approved_recipes" ON recipes
  FOR SELECT TO anon, authenticated
  USING (status = 'approved' AND is_quarantined = false);

CREATE POLICY "public_read_approved_recipe_gear" ON recipe_required_gear
  FOR SELECT TO anon, authenticated
  USING (
    EXISTS (
      SELECT 1 FROM recipes r
      WHERE r.id = recipe_required_gear.recipe_id
        AND r.status = 'approved'
        AND r.is_quarantined = false
    )
  );

CREATE POLICY "public_read_approved_recipe_tags" ON recipe_required_tags
  FOR SELECT TO anon, authenticated
  USING (
    EXISTS (
      SELECT 1 FROM recipes r
      WHERE r.id = recipe_required_tags.recipe_id
        AND r.status = 'approved'
        AND r.is_quarantined = false
    )
  );
```

> [!NOTE]
> **Đề xuất migration bổ sung (`0002_recipe_engine_extensions.sql` — additive, không ghi đè `0001_initial_core_schema.sql`):**  
> Khi triển khai đầy đủ tính năng nâng cao cho Recipe Engine (nhóm dụng cụ thay thế như `bat_lua` HOẶC `da_lua`, mục tuỳ chọn `is_optional`, bộ lọc mùa/thời tiết và khóa checklist cả cho công thức `risk_level = 'high'`), áp dụng migration cộng thêm sau:

```sql
-- Additive proposal: 0002_recipe_engine_extensions.sql
ALTER TABLE recipes
  ADD COLUMN IF NOT EXISTS yield_vi TEXT,
  ADD COLUMN IF NOT EXISTS leave_no_trace_note_vi TEXT,
  ADD COLUMN IF NOT EXISTS season_hint TEXT[] NOT NULL DEFAULT ARRAY['all']::TEXT[],
  ADD COLUMN IF NOT EXISTS weather_condition_tags TEXT[] NOT NULL DEFAULT '{}'::TEXT[];

ALTER TABLE recipes
  ADD CONSTRAINT recipes_high_risk_checklist_chk CHECK (
    risk_level <> 'high' OR jsonb_array_length(safety_checklist_vi) >= 3
  );

ALTER TABLE recipe_required_gear
  ADD COLUMN IF NOT EXISTS alt_group TEXT CHECK (
    alt_group IS NULL OR alt_group ~ '^[a-z0-9]+(_[a-z0-9]+)*$'
  ),
  ADD COLUMN IF NOT EXISTS is_optional BOOLEAN NOT NULL DEFAULT false;

ALTER TABLE recipe_required_tags
  ADD COLUMN IF NOT EXISTS preferred_state material_state NOT NULL DEFAULT 'any',
  ADD COLUMN IF NOT EXISTS is_optional BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS requires_edible_whitelist BOOLEAN NOT NULL DEFAULT false;

CREATE INDEX IF NOT EXISTS idx_recipe_required_tags_tag ON recipe_required_tags (tag_id);
CREATE INDEX IF NOT EXISTS idx_recipe_required_gear_gear ON recipe_required_gear (gear_id);
```

### 3.2. Cấu trúc `steps_vi` và cờ `is_safety_critical`

Mỗi phần tử trong mảng JSON `steps_vi` tuân thủ cấu trúc chuẩn `RecipeStep` của `@app-sinhton/core` (có thể bổ sung trường hiển thị tuỳ chọn `warningLevel` trong UI):

```json
{
  "stepNumber": 2,
  "titleVi": "Đun sôi tiệt trùng nước sau lọc",
  "instructionVi": "Đổ nước đã qua cả ba tầng lọc vào ca inox, đun sôi sùng sục tối thiểu 3 phút trước khi để nguội và sử dụng.",
  "timerSeconds": 180,
  "safetyNoteVi": "Lọc thô không loại bỏ hoàn toàn vi khuẩn và virus. Bắt buộc đun sôi."
}
```

> Lưu ý ánh xạ: `sources` trong `recipes` tuân thủ `SourceCitation` của `@app-sinhton/core` (`{ title, author?, url?, licenseTag, accessedAt? }`).

**Quy tắc gán cờ `is_safety_critical = true` cho biên tập viên:**
- Gắn `true` với mọi dụng cụ hoặc tag mà **nếu thiếu sẽ gây rủi ro sinh mạng, ngộ độc, bỏng, nhiễm khuẩn hoặc không thể xác minh an toàn thực phẩm**, ví dụ:
  - `ca_inox` và `bat_lua`/`da_lua` trong công thức lọc nước thô cần đun sôi.
  - `than_hoat_tinh_loc` trong bộ lọc nước thô đa tầng `risk_level = 'high'`.
  - Mọi tag thực phẩm (`gia_vi_thom_an_toan`, `la_goi_nuong_an_toan`, `vi_chua_tu_nhien_an_toan`) trong công thức `category = 'food_spice'`.
- Gắn `false` với các vật liệu hỗ trợ, kết cấu phụ hoặc tag có thể thay thế tương đương không làm giảm an toàn (ví dụ `xo_kho_de_chay`, `go_kho_nhom_lua`, `ong_tre_nua` làm khung lọc, `vai_loc_tho` nếu có lớp cát mịn...).
- Các mục `is_optional = true` *(migration `0002_*`)* **không** được phép gắn `is_safety_critical = true` (ràng buộc khuyến nghị trong `seed-audit`).

### 3.3. Hợp đồng TypeScript & Ánh xạ chuẩn với `@app-sinhton/core`

Động cơ gợi ý **tái sử dụng trực tiếp** toàn bộ enum, hằng số và kiểu dữ liệu gốc trong `packages/core/src/index.ts` (không định nghĩa lại bản sao dễ lệch chuẩn):

- **Enums chuẩn:** `EntryType`, `SafetyLabel`, `PartType`, `MaterialState`, `RecipeCategory`, `RiskLevel`, `CurationStatus`, `ReviewLevel`, `LicenseTag`, **`SeasonCode = 'dry' | 'wet' | 'all'`**, **`MatchTier = 'READY_NOW' | 'NEAR_MATCH' | 'EXCLUDED'`**.
- **Hằng số chuẩn:** `SAFETY_THRESHOLDS` (`CRAFT_MATCH_MIN = 0.65`, `FOOD_SPICE_MATCH_MIN = 0.85`, `NEAR_MATCH_AVAILABILITY_MIN = 0.4`, `NEAR_MATCH_MAX_MISSING_TAGS = 2`, `FOOD_SPICE_CHECKLIST_MIN_STEPS = 3`, `DEMO_MIN_SOURCES = 2`) và `RANKING_WEIGHTS` (`READINESS = 0.6`, `MISSING_AVAILABILITY = 0.3`, `EASE = 0.1`).
- **DTOs chuẩn & port:** `CatalogEntry` (có `isQuarantined`, `edibleWhitelist`, `isProtected`, `lookalikeWarnings`), `EntryPartStateTag`, `EntryRegionAvailability` (`season: SeasonCode`, `availabilityScore`), `FoundMaterialRecord`, `SourceCitation`, `RecipeStep` (`stepNumber`, `titleVi`, `instructionVi`, `timerSeconds?`, `safetyNoteVi?`), `Recipe` (có `isQuarantined`), `RecipeRequiredGear`, `RecipeRequiredTag`, `RecipeMatchResult` (`tier`, `readinessRatio`, `missingAvailabilityAvg`, `easeScore`, `finalScore`, `missingGearIds`, `missingTagIds`, `excludedReason?`, `suggestionVi?`), và port `CatalogRepository`.

| Bảng / Cột PostgreSQL (`0001` / `0002`) | Thuộc tính `@app-sinhton/core` | Ghi chú |
| :--- | :--- | :--- |
| `recipes.is_quarantined` | `Recipe.isQuarantined` | `0001` — bắt buộc `false` ở cả RLS và core gate |
| `recipes.safety_checklist_vi` (`JSONB`) | `Recipe.safetyChecklistVi` (`string[]`) | `0001` — `jsonb_array_length >= 3` với `food_spice` |
| `recipes.safety_warnings_vi` (`JSONB`) | `Recipe.safetyWarningsVi` (`string[]`) | `0001` |
| `recipes.steps_vi` (`JSONB`) | `Recipe.stepsVi` (`RecipeStep[]`) | `0001` — khoá `stepNumber`, `titleVi`, `instructionVi`, `timerSeconds?`, `safetyNoteVi?` |
| `recipes.sources` (`JSONB`) | `Recipe.sources` (`SourceCitation[]`) | `0001` — khoá `title`, `author?`, `url?`, `licenseTag`, `accessedAt?` |
| `recipes.yield_vi`, `leave_no_trace_note_vi`, `season_hint`, `weather_condition_tags` | `RecipeEngineRecord` (mở rộng tuỳ chọn) | `0002` — additive |
| `recipe_required_gear.alt_group`, `is_optional` | `RecipeRequiredGearExtended` (tuỳ chọn) | `0002` — additive; nếu thiếu thì coi `altGroup = null`, `isOptional = false` |
| `recipe_required_tags.preferred_state`, `is_optional`, `requires_edible_whitelist` | `RecipeRequiredTagExtended` (tuỳ chọn) | `0002` — additive; nếu thiếu thì coi `preferredState = 'any'`, `isOptional = false`, `requiresEdibleWhitelist = false` |
| `entry_region_availability.season` (`'dry' \| 'wet' \| 'all'`) | `EntryRegionAvailability.season` (`SeasonCode`) | `0001` — đồng bộ `SPEC-00` & `SPEC-02` |
| Đầu ra đánh giá (`tier`, `excludedReason`, `suggestionVi`) | `EvaluatedRecipe extends RecipeMatchResult` | `tier: 'READY_NOW' \| 'NEAR_MATCH' \| 'EXCLUDED'` |

---

## 4. Pipeline Matching & Safety Gates (Mermaid)

```mermaid
flowchart TD
    A["Đầu vào: Túi đồ (gear_items), Nguyên liệu (EngineFoundMaterialInput), Vùng & Mùa"] --> B["Bước 1A: Lọc Recipe hợp lệ (status = approved, is_quarantined = false, review_level & sources >= 2)"]
    B -->|"Không đạt Rule 1 / Rule 7"| R1["EXCLUDED (UNAPPROVED_RECIPE / QUARANTINED_RECIPE / INVALID_REVIEW_METADATA)"]
    B -->|"Đạt"| C["Bước 1B: Phân giải Active Tags theo (entryId, part, state)"]
    C --> C1{"Loại trừ an toàn: fungi, isProtected, isQuarantined, toxic, confidence < 0.65?"}
    C1 -->|"Bị loại"| X["Loại khỏi tập Tag hoạt động (Rule 1, 2, 3, 4, 5)"]
    C1 -->|"Hợp lệ cho chế tạo"| TC["Tập activeCraftTags"]
    C1 -->|"edibleWhitelist & safe_whitelist & checklist & (manual hoặc conf >= 0.85)"| TE["Tập activeEdibleTags"]

    TC --> D["Bước 2: Đối chiếu Gear (altGroup, bỏ isOptional) & Required Tags"]
    TE --> D
    D --> D1{"missingRequiredGear === 0?"}
    D1 -->|"Không"| R2["EXCLUDED (MISSING_REQUIRED_GEAR)"]
    D1 -->|"Có"| D2{"missingRequiredTags === 0?"}
    D2 -->|"Có"| RN["Ứng viên READY_NOW"]
    D2 -->|"1 hoặc 2"| NM_CHECK["Bước 3: Chốt chặn Rule 6"]
    D2 -->|"> 2"| R3["EXCLUDED (TOO_MANY_MISSING_TAGS)"]

    NM_CHECK --> E{"high-risk hoặc food_spice VÀ thiếu isSafetyCritical?"}
    E -->|"Có"| R4["EXCLUDED (MISSING_SAFETY_CRITICAL_TAG / GEAR)"]
    E -->|"Không"| F["Bước 4: Kiểm tra maxAvailabilityScore >= 0.40 cho từng tag thiếu"]
    F --> F1{"Mọi tag thiếu đều >= 0.40 (loại fungi, isProtected & isQuarantined)?"}
    F1 -->|"Không"| R5["EXCLUDED (LOW_REGIONAL_AVAILABILITY)"]
    F1 -->|"Có"| NM["Ứng viên NEAR_MATCH"]

    RN --> S["Bước 5: Tính finalScore (0.60 / 0.30 / 0.10) & Sắp xếp theo Tier"]
    NM --> S
    S --> H["Bước 6: Sinh gợi ý thay thế tiếng Việt xác định (không dùng LLM)"]
    H --> OUT["Đầu ra: readyNow, nearMatch, excluded"]
```

---

## 5. Đặc tả thuật toán xác định (`@app-sinhton/core`)

### 5.1. Tham số & Hằng số chuẩn (liên kết trực tiếp `@app-sinhton/core`)

| Hằng số (`MATCHING_CONSTANTS`) | Nguồn chuẩn trong `@app-sinhton/core` | Giá trị | Ý nghĩa |
| :--- | :--- | :---: | :--- |
| `CRAFT_MIN_CONFIDENCE` | `SAFETY_THRESHOLDS.CRAFT_MATCH_MIN` | `0.65` | Ngưỡng tối thiểu để ảnh quét đóng góp tag cho `bushcraft_utility` (Rule 2). |
| `FOOD_MIN_CONFIDENCE` | `SAFETY_THRESHOLDS.FOOD_SPICE_MATCH_MIN` | `0.85` | Ngưỡng tối thiểu để ảnh quét đóng góp tag cho `food_spice` (Rule 2). |
| `NEAR_MATCH_MIN_MISSING` | *(Nội bộ engine)* | `1` | Số tag thiếu tối thiểu của `NEAR_MATCH`. |
| `NEAR_MATCH_MAX_MISSING` | `SAFETY_THRESHOLDS.NEAR_MATCH_MAX_MISSING_TAGS` | `2` | Số tag thiếu tối đa của `NEAR_MATCH`. |
| `MIN_NEAR_MATCH_AVAILABILITY` | `SAFETY_THRESHOLDS.NEAR_MATCH_AVAILABILITY_MIN` | `0.40` | Ngưỡng `maxAvailabilityScore` tối thiểu theo vùng/mùa cho từng tag thiếu. |
| `DEMO_MIN_SOURCES` | `SAFETY_THRESHOLDS.DEMO_MIN_SOURCES` | `2` | Số nguồn uy tín tối thiểu cho bản ghi `approved` (Rule 7). |
| `FOOD_SPICE_CHECKLIST_MIN_STEPS` | `SAFETY_THRESHOLDS.FOOD_SPICE_CHECKLIST_MIN_STEPS` | `3` | Số bước checklist tối thiểu cho `food_spice` (và `high`-risk ở `0002_*`). |
| `WEIGHT_READINESS` | `RANKING_WEIGHTS.READINESS` | `0.60` | Trọng số tỷ lệ sẵn sàng dụng cụ + tag. |
| `WEIGHT_AVAILABILITY` | `RANKING_WEIGHTS.MISSING_AVAILABILITY` | `0.30` | Trọng số độ phổ biến trung bình của các tag còn thiếu. |
| `WEIGHT_EASE` | `RANKING_WEIGHTS.EASE` | `0.10` | Trọng số độ dễ (`easeScore = (4 - difficulty) / 3`). |
| `MAX_SUGGESTION_CANDIDATES` | *(Nội bộ engine)* | `3` | Số loài/vật liệu gợi ý tối đa cho mỗi tag còn thiếu. |

### 5.2. Chi tiết 6 bước thuật toán

1. **Bước 1 — Lọc hợp lệ & phân giải Active Tags:**
   - **Kiểm tra công thức (Rule 1 & Rule 7):** Chỉ nhận `recipe.status === 'approved'` và `recipe.isQuarantined === false` (nếu bị cách ly tạm thời → `EXCLUDED` với mã `QUARANTINED_RECIPE`), đồng thời defense-in-depth xác minh `reviewLevel` thuộc `['peer_reviewed', 'expert_verified']`, có `reviewedBy`, `reviewedAt`, `sources.length >= SAFETY_THRESHOLDS.DEMO_MIN_SOURCES`, `licenseTag` hợp lệ và nếu `category === 'food_spice'` hoặc `riskLevel === 'high'` thì `safetyChecklistVi.length >= SAFETY_THRESHOLDS.FOOD_SPICE_CHECKLIST_MIN_STEPS`.
   - **Phân giải nguyên liệu thành 2 tập tách biệt:**
     - Bỏ qua `!record.isActive`, `record.lifecycleStatus !== 'active'`, `record.userConfirmedTraits !== true` (Rule 4).
     - Bỏ qua `entry` nếu không tồn tại, `entry.status !== 'approved'`, `entry.isQuarantined === true` (Rule 1), `entry.entryType === 'fungi'` (Rule 3 — chặn cứng nấm hoang dã), `entry.isProtected === true` (Rule 5 — loài bảo tồn), hoặc `entry.safetyLabel` là `'toxic'` / `'prohibited_fungi'`.
     - Nếu `record.source === 'scanner'`: yêu cầu `record.confidence !== null && record.confidence >= SAFETY_THRESHOLDS.CRAFT_MATCH_MIN` (`0.65`) cho `activeCraftTags`.
     - Ánh xạ chính xác qua `entry_part_state_tags` theo `(entryId, part, state)` (cho phép rule state `'any'` khớp với mọi trạng thái).
     - Một tag chỉ được thêm vào **`activeEdibleTags`** khi thoả **tất cả**: `entry.edibleWhitelist === true`, `entry.safetyLabel === 'safe_whitelist'`, `record.confirmedChecklist === true` (đã xong checklist 3 bước), và `(record.source === 'manual' || (record.confidence !== null && record.confidence >= SAFETY_THRESHOLDS.FOOD_SPICE_MATCH_MIN))` (`0.85`).
     - Khi đối chiếu một `recipe_required_tag`: nếu `recipe.category === 'food_spice' || reqTag.requiresEdibleWhitelist`, phải tra cứu trong **`activeEdibleTags`**; ngược lại tra cứu trong **`activeCraftTags`**.

2. **Bước 2 — Phân loại sơ bộ `READY_NOW` vs `NEAR_MATCH`:**
   - Bỏ qua mọi dòng có `isOptional === true` *(cột đề xuất `0002_*`)* khi tính điều kiện bắt buộc.
   - Gom nhóm dụng cụ bắt buộc thành các **slot**:
     - Dòng có `altGroup` rỗng/`null` tạo slot riêng `gear:<gearId>`. Đạt nếu `heldGearIds.has(gearId)`.
     - Các dòng có chung `altGroup` *(cột đề xuất `0002_*`, ví dụ `'igniter'`)* gộp thành 1 slot `group:<altGroup>`. Đạt nếu người dùng có **ít nhất 1** `gearId` trong nhóm. Slot mang `isSafetyCritical = true` nếu có bất kỳ thành viên nào trong nhóm gắn cờ `isSafetyCritical = true`.
   - Nếu `missingGearSlots.length > 0`: phân loại `EXCLUDED` (và ghi nhận `MISSING_SAFETY_CRITICAL_GEAR` theo Rule 6 nếu slot thiếu mang cờ critical và công thức `high`-risk hoặc `food_spice`, kèm `MISSING_REQUIRED_GEAR`).
   - Nếu `missingGearSlots.length === 0`:
     - `missingTagIds.length === 0` → ứng viên `READY_NOW`.
     - `1 <= missingTagIds.length <= 2` → chuyển sang Bước 3 (`NEAR_MATCH` candidate).
     - `missingTagIds.length > 2` → `EXCLUDED` (`TOO_MANY_MISSING_TAGS`).

3. **Bước 3 — Chốt chặn Rule 6 (Safety-Critical Gate):**
   - Áp dụng khi `recipe.riskLevel === 'high' || recipe.category === 'food_spice'`.
   - Nếu tồn tại bất kỳ slot dụng cụ thiếu nào có `isSafetyCritical === true` → `EXCLUDED` (`MISSING_SAFETY_CRITICAL_GEAR`).
   - Nếu tồn tại bất kỳ tag thiếu nào có `isSafetyCritical === true` → `EXCLUDED` (`MISSING_SAFETY_CRITICAL_TAG`).
   - Kể cả khi công thức chỉ thiếu 1 tag và `maxAvailabilityScore = 0.99`, vẫn bị loại tuyệt đối khỏi `NEAR_MATCH`.

4. **Bước 4 — Ngưỡng độ phổ biến vùng/mùa (`maxAvailabilityScore >= 0.40`):**
   - Với từng `tagId` còn thiếu của ứng viên `NEAR_MATCH`:
     - Tìm tất cả ứng viên `entry_part_state_tags` tạo ra `tagId` (và khớp `preferredState` nếu `preferredState !== 'any'`, hoặc fallback rule `state === 'any'`).
     - Lọc bỏ `entry.status !== 'approved'`, `entry.isQuarantined === true`, `entry.entryType === 'fungi'`, `entry.isProtected === true`, `entry.safetyLabel === 'toxic'`, `entry.safetyLabel === 'prohibited_fungi'`.
     - Nếu `recipe.category === 'food_spice' || reqTag.requiresEdibleWhitelist`, lọc chặt thêm `entry.edibleWhitelist === true && entry.safetyLabel === 'safe_whitelist'`.
     - Khớp bản ghi `entry_region_availability` theo `regionCode` (và `season === currentSeason` hoặc `season === 'all'`, với `SeasonCode = 'dry' | 'wet' | 'all'`), lấy điểm `availabilityScore` lớn nhất của mỗi `entryId`, sau đó lấy giá trị lớn nhất toàn tập `maxAvailabilityScore`.
     - Nếu không có ứng viên hợp lệ hoặc `maxAvailabilityScore < 0.40` → `EXCLUDED` (`LOW_REGIONAL_AVAILABILITY`).

5. **Bước 5 — Tính điểm `finalScore`, sắp xếp & tie-breaker:**
   - `totalRequired = requiredGearSlots.length + requiredTags.length`
   - `totalMatched = matchedGearSlots.length + matchedTagIds.length`
   - `readinessRatio = totalRequired === 0 ? 1 : totalMatched / totalRequired`
   - `missingAvailabilityAvg = missingTagScores.length === 0 ? 1 : sum(missingTagScores) / missingTagScores.length`
   - `easeScore = (4 - recipe.difficulty) / 3`
   - `finalScore = round4(0.60 * readinessRatio + 0.30 * missingAvailabilityAvg + 0.10 * easeScore)`
   - **Thứ tự sắp xếp bắt buộc (bảo đảm `READY_NOW` luôn đứng trước `NEAR_MATCH`):**
     1. Phân nhóm `MatchTier`: `READY_NOW` trước `NEAR_MATCH` (vì với các công thức nhiều thành phần, một `NEAR_MATCH` `9/10` tag dễ độ `1` có thể đạt điểm thô `0.94`, cao hơn `READY_NOW` độ `3` là `0.9333` — việc tách tier chặn triệt để nghịch lý xếp hạng này).
     2. `finalScore` giảm dần (so sánh sau khi làm tròn 4 chữ số thập phân `round4` để tránh sai số dấu phẩy động IEEE 754).
     3. Tie-breaker 1: `riskLevel` thấp hơn đứng trước (`low` = 0 < `medium` = 1 < `high` = 2).
     4. Tie-breaker 2: `estimatedMinutes` ngắn hơn đứng trước.
     5. Tie-breaker 3: `recipe.id` theo thứ tự từ điển ASCII tăng dần (đảm bảo kết quả xác định 100%).

6. **Bước 6 — Sinh gợi ý thay thế tiếng Việt (Template cố định):**
   - Với `READY_NOW`: `"Đủ nguyên liệu và dụng cụ — sẵn sàng thực hiện."`
   - Với `NEAR_MATCH`: sắp xếp các ứng viên hợp lệ theo `availabilityScore` giảm dần (tie-break `entryId` tăng dần), lấy tối đa `3` ứng viên khác nhau về `entryId`, sau đó ghép mẫu chuỗi:
     - 1 tag thiếu:
       `"Bạn chỉ cần tìm thêm [${labelVi}] — gợi ý: ${candidate1}, ${candidate2}, ${candidate3}."`
       Ví dụ: `"Bạn chỉ cần tìm thêm [Xơ khô dễ cháy] — gợi ý: Vỏ tràm gió (khô), Bông cỏ lau (khô), Xơ dừa (khô)."`
     - 2 tag thiếu:
       `"Bạn chỉ cần tìm thêm [${label1}] và [${label2}] — gợi ý: [${label1}]: ${c1List}; [${label2}]: ${c2List}."`

### 5.3. Cài đặt TypeScript thuần tham chiếu (`packages/core/src/matching/recommendRecipes.ts`)

```ts
import {
  RANKING_WEIGHTS,
  SAFETY_THRESHOLDS,
  type CatalogEntry,
  type EntryPartStateTag,
  type EntryRegionAvailability,
  type FoundMaterialRecord,
  type MatchTier,
  type MaterialState,
  type PartType,
  type Recipe,
  type RecipeCategory,
  type RecipeMatchResult,
  type RecipeRequiredGear,
  type RecipeRequiredTag,
  type RiskLevel,
  type SeasonCode,
} from '../index';

/**
 * Derived directly from canonical SAFETY_THRESHOLDS and RANKING_WEIGHTS in @app-sinhton/core.
 */
export const MATCHING_CONSTANTS = {
  CRAFT_MIN_CONFIDENCE: SAFETY_THRESHOLDS.CRAFT_MATCH_MIN,
  FOOD_MIN_CONFIDENCE: SAFETY_THRESHOLDS.FOOD_SPICE_MATCH_MIN,
  NEAR_MATCH_MIN_MISSING: 1,
  NEAR_MATCH_MAX_MISSING: SAFETY_THRESHOLDS.NEAR_MATCH_MAX_MISSING_TAGS,
  MIN_NEAR_MATCH_AVAILABILITY: SAFETY_THRESHOLDS.NEAR_MATCH_AVAILABILITY_MIN,
  DEMO_MIN_SOURCES: SAFETY_THRESHOLDS.DEMO_MIN_SOURCES,
  FOOD_SPICE_CHECKLIST_MIN_STEPS: SAFETY_THRESHOLDS.FOOD_SPICE_CHECKLIST_MIN_STEPS,
  WEIGHT_READINESS: RANKING_WEIGHTS.READINESS,
  WEIGHT_AVAILABILITY: RANKING_WEIGHTS.MISSING_AVAILABILITY,
  WEIGHT_EASE: RANKING_WEIGHTS.EASE,
  MAX_SUGGESTION_CANDIDATES: 3,
} as const;

const RISK_ORDER: Record<RiskLevel, number> = {
  low: 0,
  medium: 1,
  high: 2,
};

const round4 = (value: number): number => Math.round(value * 10000) / 10000;

/** Optional additive fields proposed in migration 0002_recipe_engine_extensions.sql. */
export interface RecipeRequiredGearExtended extends RecipeRequiredGear {
  altGroup?: string | null;
  isOptional?: boolean;
}

export interface RecipeRequiredTagExtended extends RecipeRequiredTag {
  preferredState?: MaterialState;
  isOptional?: boolean;
  requiresEdibleWhitelist?: boolean;
}

export interface RecipeEngineRecord extends Omit<Recipe, 'requiredGear' | 'requiredTags'> {
  requiredGear: RecipeRequiredGearExtended[];
  requiredTags: RecipeRequiredTagExtended[];
  yieldVi?: string;
  leaveNoTraceNoteVi?: string;
  seasonHint?: SeasonCode[];
  weatherConditionTags?: string[];
}

export interface EngineFoundMaterialInput extends FoundMaterialRecord {
  /** Vision confidence in [0, 1] when source === 'scanner'; null when 'manual'. */
  confidence: number | null;
  /** Rule 4: must be true before scanned items can contribute active tags. */
  userConfirmedTraits: boolean;
  lifecycleStatus: 'active' | 'consumed' | 'discarded';
}

export type ExclusionReason =
  | 'UNAPPROVED_RECIPE'
  | 'QUARANTINED_RECIPE'
  | 'INVALID_REVIEW_METADATA'
  | 'MISSING_REQUIRED_GEAR'
  | 'TOO_MANY_MISSING_TAGS'
  | 'MISSING_SAFETY_CRITICAL_GEAR'
  | 'MISSING_SAFETY_CRITICAL_TAG'
  | 'LOW_REGIONAL_AVAILABILITY';

export interface MissingTagSuggestion {
  tagId: string;
  labelVi: string;
  maxAvailabilityScore: number;
  candidates: Array<{
    entryId: string;
    commonNameVi: string;
    part: PartType;
    state: MaterialState;
    displayPhraseVi: string;
    availabilityScore: number;
    hasLookalikeWarning: boolean;
  }>;
  hintVi: string;
}

export interface EvaluatedRecipe extends RecipeMatchResult {
  tier: MatchTier;
  exclusionReasons: ExclusionReason[];
  matchedGearSlots: string[];
  missingGearSlots: string[];
  matchedTagIds: string[];
  missingCriticalItems: string[];
  missingSuggestions: MissingTagSuggestion[];
  summaryHintVi: string;
}

export interface RecommendationOutput {
  readyNow: EvaluatedRecipe[];
  nearMatch: EvaluatedRecipe[];
  excluded: EvaluatedRecipe[]; // Kept for diagnostics/tests, never shown under "Thiếu ít"
}

export interface MatchContext {
  recipes: RecipeEngineRecord[];
  heldGearIds: Set<string>;
  foundMaterials: EngineFoundMaterialInput[];
  entriesById: Map<string, CatalogEntry>;
  partStateTags: Array<EntryPartStateTag & { displayPhraseVi: string }>;
  tagLabelsById: Map<string, string>;
  availability: EntryRegionAvailability[];
  regionCode: string;
  season: Exclude<SeasonCode, 'all'>;
}

interface GearSlot {
  slotKey: string;
  gearIds: string[];
  isSafetyCritical: boolean;
}

function isRecipeGovernanceValid(recipe: RecipeEngineRecord): {
  valid: boolean;
  reason?: ExclusionReason;
} {
  if (recipe.status !== 'approved') {
    return { valid: false, reason: 'UNAPPROVED_RECIPE' };
  }
  if (recipe.isQuarantined) {
    return { valid: false, reason: 'QUARANTINED_RECIPE' };
  }
  const hasValidReviewLevel =
    recipe.reviewLevel === 'peer_reviewed' ||
    recipe.reviewLevel === 'expert_verified';
  const hasReviewer = Boolean(recipe.reviewedBy?.trim() && recipe.reviewedAt);
  const hasEnoughSources = recipe.sources.length >= MATCHING_CONSTANTS.DEMO_MIN_SOURCES;
  const hasChecklistIfNeeded =
    (recipe.category !== 'food_spice' && recipe.riskLevel !== 'high') ||
    recipe.safetyChecklistVi.length >= MATCHING_CONSTANTS.FOOD_SPICE_CHECKLIST_MIN_STEPS;

  if (!hasValidReviewLevel || !hasReviewer || !hasEnoughSources || !hasChecklistIfNeeded) {
    return { valid: false, reason: 'INVALID_REVIEW_METADATA' };
  }
  return { valid: true };
}

export function resolveActiveTags(
  foundMaterials: EngineFoundMaterialInput[],
  entriesById: Map<string, CatalogEntry>,
  partStateTags: Array<EntryPartStateTag & { displayPhraseVi: string }>
): { activeCraftTags: Set<string>; activeEdibleTags: Set<string> } {
  const activeCraftTags = new Set<string>();
  const activeEdibleTags = new Set<string>();

  for (const mat of foundMaterials) {
    // Rule 4: must be active and traits confirmed by user
    if (!mat.isActive || mat.lifecycleStatus !== 'active' || !mat.userConfirmedTraits) {
      continue;
    }

    const entry = entriesById.get(mat.entryId);
    if (!entry) continue;

    // Rule 1 (approved & non-quarantined), Rule 3 (fungi hard-block), Rule 5 (protected exclusion)
    if (entry.status !== 'approved' || entry.isQuarantined) continue;
    if (entry.entryType === 'fungi') continue;
    if (entry.isProtected) continue;
    if (entry.safetyLabel === 'toxic' || entry.safetyLabel === 'prohibited_fungi') {
      continue;
    }

    // Rule 2: vision confidence gate for scanner-originated records
    const passesCraftConfidence =
      mat.source === 'manual' ||
      (mat.confidence !== null && mat.confidence >= MATCHING_CONSTANTS.CRAFT_MIN_CONFIDENCE);
    if (!passesCraftConfidence) continue;

    const passesEdibleGate =
      entry.edibleWhitelist &&
      entry.safetyLabel === 'safe_whitelist' &&
      mat.confirmedChecklist &&
      (mat.source === 'manual' ||
        (mat.confidence !== null && mat.confidence >= MATCHING_CONSTANTS.FOOD_MIN_CONFIDENCE));

    for (const mapping of partStateTags) {
      if (mapping.entryId !== mat.entryId || mapping.part !== mat.part) continue;
      if (mapping.state !== mat.state && mapping.state !== 'any') continue;

      activeCraftTags.add(mapping.tagId);
      if (passesEdibleGate) {
        activeEdibleTags.add(mapping.tagId);
      }
    }
  }

  return { activeCraftTags, activeEdibleTags };
}

function buildRequiredGearSlots(requiredGear: RecipeRequiredGearExtended[]): GearSlot[] {
  const slots = new Map<string, GearSlot>();

  for (const item of requiredGear) {
    if (item.isOptional) continue;
    const slotKey = item.altGroup ? `group:${item.altGroup}` : `gear:${item.gearId}`;
    const existing = slots.get(slotKey);
    if (existing) {
      existing.gearIds.push(item.gearId);
      existing.isSafetyCritical = existing.isSafetyCritical || item.isSafetyCritical;
    } else {
      slots.set(slotKey, {
        slotKey,
        gearIds: [item.gearId],
        isSafetyCritical: item.isSafetyCritical,
      });
    }
  }

  return Array.from(slots.values());
}

function findMissingTagSuggestion(
  reqTag: RecipeRequiredTagExtended,
  recipeCategory: RecipeCategory,
  ctx: MatchContext
): MissingTagSuggestion {
  const requiresEdible = recipeCategory === 'food_spice' || Boolean(reqTag.requiresEdibleWhitelist);
  const preferredState: MaterialState = reqTag.preferredState ?? 'any';
  const labelVi = ctx.tagLabelsById.get(reqTag.tagId) ?? reqTag.tagId;

  const availByEntry = new Map<string, number>();
  for (const row of ctx.availability) {
    if (row.regionCode !== ctx.regionCode) continue;
    if (row.season !== ctx.season && row.season !== 'all') continue;
    const prev = availByEntry.get(row.entryId) ?? -1;
    if (row.availabilityScore > prev) {
      availByEntry.set(row.entryId, row.availabilityScore);
    }
  }

  const bestCandidateByEntry = new Map<
    string,
    MissingTagSuggestion['candidates'][number]
  >();

  for (const mapping of ctx.partStateTags) {
    if (mapping.tagId !== reqTag.tagId) continue;
    if (
      preferredState !== 'any' &&
      mapping.state !== preferredState &&
      mapping.state !== 'any'
    ) {
      continue;
    }

    const entry = ctx.entriesById.get(mapping.entryId);
    if (!entry) continue;
    if (entry.status !== 'approved' || entry.isQuarantined) continue; // Rule 1
    if (entry.entryType === 'fungi') continue; // Rule 3
    if (entry.isProtected) continue; // Rule 5
    if (entry.safetyLabel === 'toxic' || entry.safetyLabel === 'prohibited_fungi') {
      continue;
    }
    if (
      requiresEdible &&
      (!entry.edibleWhitelist || entry.safetyLabel !== 'safe_whitelist')
    ) {
      continue;
    }

    const score = availByEntry.get(entry.id);
    if (score === undefined) continue;

    const current = bestCandidateByEntry.get(entry.id);
    if (!current || score > current.availabilityScore) {
      bestCandidateByEntry.set(entry.id, {
        entryId: entry.id,
        commonNameVi: entry.commonNameVi,
        part: mapping.part,
        state: mapping.state,
        displayPhraseVi: mapping.displayPhraseVi,
        availabilityScore: score,
        hasLookalikeWarning: entry.lookalikeWarnings.length > 0,
      });
    }
  }

  const sortedCandidates = Array.from(bestCandidateByEntry.values()).sort((a, b) => {
    if (b.availabilityScore !== a.availabilityScore) {
      return b.availabilityScore - a.availabilityScore;
    }
    return a.entryId.localeCompare(b.entryId);
  });

  const topCandidates = sortedCandidates.slice(
    0,
    MATCHING_CONSTANTS.MAX_SUGGESTION_CANDIDATES
  );
  const maxScore = topCandidates.length > 0 ? topCandidates[0].availabilityScore : 0;
  const candidateNames = topCandidates.map((c) => c.displayPhraseVi).join(', ');
  const hintVi =
    topCandidates.length > 0
      ? `Bạn chỉ cần tìm thêm [${labelVi}] — gợi ý: ${candidateNames}`
      : `Chưa có nguồn [${labelVi}] phù hợp tại khu vực này`;

  return {
    tagId: reqTag.tagId,
    labelVi,
    maxAvailabilityScore: maxScore,
    candidates: topCandidates,
    hintVi,
  };
}

function buildCombinedHintVi(suggestions: MissingTagSuggestion[]): string {
  if (suggestions.length === 0) {
    return 'Đủ nguyên liệu và dụng cụ — sẵn sàng thực hiện.';
  }
  if (suggestions.length === 1) {
    return suggestions[0].hintVi;
  }
  const labels = suggestions.map((s) => `[${s.labelVi}]`).join(' và ');
  const details = suggestions
    .map(
      (s) =>
        `[${s.labelVi}]: ${s.candidates.map((c) => c.displayPhraseVi).join(', ')}`
    )
    .join('; ');
  return `Bạn chỉ cần tìm thêm ${labels} — gợi ý: ${details}`;
}

function compareEvaluated(a: EvaluatedRecipe, b: EvaluatedRecipe): number {
  if (b.finalScore !== a.finalScore) {
    return b.finalScore - a.finalScore;
  }
  const riskDiff = RISK_ORDER[a.recipe.riskLevel] - RISK_ORDER[b.recipe.riskLevel];
  if (riskDiff !== 0) {
    return riskDiff;
  }
  if (a.recipe.estimatedMinutes !== b.recipe.estimatedMinutes) {
    return a.recipe.estimatedMinutes - b.recipe.estimatedMinutes;
  }
  return a.recipe.id.localeCompare(b.recipe.id);
}

export function recommendRecipes(ctx: MatchContext): RecommendationOutput {
  const { activeCraftTags, activeEdibleTags } = resolveActiveTags(
    ctx.foundMaterials,
    ctx.entriesById,
    ctx.partStateTags
  );

  const readyNow: EvaluatedRecipe[] = [];
  const nearMatch: EvaluatedRecipe[] = [];
  const excluded: EvaluatedRecipe[] = [];

  for (const recipe of ctx.recipes) {
    const governance = isRecipeGovernanceValid(recipe);
    if (!governance.valid && governance.reason) {
      excluded.push({
        recipe,
        tier: 'EXCLUDED',
        exclusionReasons: [governance.reason],
        excludedReason: governance.reason,
        matchedGearSlots: [],
        missingGearSlots: [],
        missingGearIds: [],
        matchedTagIds: [],
        missingTagIds: [],
        missingCriticalItems: [],
        readinessRatio: 0,
        missingAvailabilityAvg: 0,
        easeScore: round4((4 - recipe.difficulty) / 3),
        finalScore: 0,
        missingSuggestions: [],
        summaryHintVi: '',
      });
      continue;
    }

    const gearSlots = buildRequiredGearSlots(recipe.requiredGear);
    const matchedGearSlots: string[] = [];
    const missingGearSlots: GearSlot[] = [];

    for (const slot of gearSlots) {
      if (slot.gearIds.some((id) => ctx.heldGearIds.has(id))) {
        matchedGearSlots.push(slot.slotKey);
      } else {
        missingGearSlots.push(slot);
      }
    }

    const requiredTags = recipe.requiredTags.filter((t) => !t.isOptional);
    const matchedTagIds: string[] = [];
    const missingTags: RecipeRequiredTagExtended[] = [];

    for (const reqTag of requiredTags) {
      const pool =
        recipe.category === 'food_spice' || reqTag.requiresEdibleWhitelist
          ? activeEdibleTags
          : activeCraftTags;
      if (pool.has(reqTag.tagId)) {
        matchedTagIds.push(reqTag.tagId);
      } else {
        missingTags.push(reqTag);
      }
    }

    const totalRequired = gearSlots.length + requiredTags.length;
    const totalMatched = matchedGearSlots.length + matchedTagIds.length;
    const readinessRatio = totalRequired === 0 ? 1 : totalMatched / totalRequired;
    const easeScore = (4 - recipe.difficulty) / 3;

    const isRule6Protected =
      recipe.riskLevel === 'high' || recipe.category === 'food_spice';
    const missingCriticalGear = missingGearSlots
      .filter((s) => s.isSafetyCritical)
      .map((s) => s.slotKey);
    const missingCriticalTags = missingTags
      .filter((t) => t.isSafetyCritical)
      .map((t) => t.tagId);
    const missingCriticalItems = [...missingCriticalGear, ...missingCriticalTags];

    const reasons: ExclusionReason[] = [];

    // Step 2: Gear gate
    if (missingGearSlots.length > 0) {
      reasons.push('MISSING_REQUIRED_GEAR');
      if (isRule6Protected && missingCriticalGear.length > 0) {
        reasons.push('MISSING_SAFETY_CRITICAL_GEAR');
      }
    }

    // Step 2: Missing tags limit
    if (missingTags.length > MATCHING_CONSTANTS.NEAR_MATCH_MAX_MISSING) {
      reasons.push('TOO_MANY_MISSING_TAGS');
    }

    // Step 3: Rule 6 hard block on NEAR_MATCH
    if (isRule6Protected && missingCriticalTags.length > 0) {
      reasons.push('MISSING_SAFETY_CRITICAL_TAG');
    }

    if (reasons.length > 0) {
      excluded.push({
        recipe,
        tier: 'EXCLUDED',
        exclusionReasons: reasons,
        excludedReason: reasons[0],
        matchedGearSlots,
        missingGearSlots: missingGearSlots.map((s) => s.slotKey),
        missingGearIds: missingGearSlots.flatMap((s) => s.gearIds),
        matchedTagIds,
        missingTagIds: missingTags.map((t) => t.tagId),
        missingCriticalItems,
        readinessRatio: round4(readinessRatio),
        missingAvailabilityAvg: 0,
        easeScore: round4(easeScore),
        finalScore: 0,
        missingSuggestions: [],
        summaryHintVi: '',
      });
      continue;
    }

    // READY_NOW
    if (missingTags.length === 0) {
      const missingAvailabilityAvg = 1;
      const finalScore = round4(
        MATCHING_CONSTANTS.WEIGHT_READINESS * readinessRatio +
          MATCHING_CONSTANTS.WEIGHT_AVAILABILITY * missingAvailabilityAvg +
          MATCHING_CONSTANTS.WEIGHT_EASE * easeScore
      );
      const hintVi = buildCombinedHintVi([]);
      readyNow.push({
        recipe,
        tier: 'READY_NOW',
        exclusionReasons: [],
        matchedGearSlots,
        missingGearSlots: [],
        missingGearIds: [],
        matchedTagIds,
        missingTagIds: [],
        missingCriticalItems: [],
        readinessRatio: round4(readinessRatio),
        missingAvailabilityAvg,
        easeScore: round4(easeScore),
        finalScore,
        missingSuggestions: [],
        suggestionVi: hintVi,
        summaryHintVi: hintVi,
      });
      continue;
    }

    // Step 4: Regional availability gate for NEAR_MATCH
    const suggestions = missingTags.map((t) =>
      findMissingTagSuggestion(t, recipe.category, ctx)
    );
    const passesAvailability = suggestions.every(
      (s) => s.maxAvailabilityScore >= MATCHING_CONSTANTS.MIN_NEAR_MATCH_AVAILABILITY
    );

    if (!passesAvailability) {
      excluded.push({
        recipe,
        tier: 'EXCLUDED',
        exclusionReasons: ['LOW_REGIONAL_AVAILABILITY'],
        excludedReason: 'LOW_REGIONAL_AVAILABILITY',
        matchedGearSlots,
        missingGearSlots: [],
        missingGearIds: [],
        matchedTagIds,
        missingTagIds: missingTags.map((t) => t.tagId),
        missingCriticalItems: [],
        readinessRatio: round4(readinessRatio),
        missingAvailabilityAvg: 0,
        easeScore: round4(easeScore),
        finalScore: 0,
        missingSuggestions: suggestions,
        summaryHintVi: '',
      });
      continue;
    }

    // Step 5 & Step 6: Scoring and deterministic Vietnamese hint
    const missingAvailabilityAvg =
      suggestions.reduce((acc, s) => acc + s.maxAvailabilityScore, 0) /
      suggestions.length;
    const finalScore = round4(
      MATCHING_CONSTANTS.WEIGHT_READINESS * readinessRatio +
        MATCHING_CONSTANTS.WEIGHT_AVAILABILITY * missingAvailabilityAvg +
        MATCHING_CONSTANTS.WEIGHT_EASE * easeScore
    );
    const hintVi = buildCombinedHintVi(suggestions);

    nearMatch.push({
      recipe,
      tier: 'NEAR_MATCH',
      exclusionReasons: [],
      matchedGearSlots,
      missingGearSlots: [],
      missingGearIds: [],
      matchedTagIds,
      missingTagIds: missingTags.map((t) => t.tagId),
      missingCriticalItems: [],
      readinessRatio: round4(readinessRatio),
      missingAvailabilityAvg: round4(missingAvailabilityAvg),
      easeScore: round4(easeScore),
      finalScore,
      missingSuggestions: suggestions,
      suggestionVi: hintVi,
      summaryHintVi: hintVi,
    });
  }

  readyNow.sort(compareEvaluated);
  nearMatch.sort(compareEvaluated);

  return { readyNow, nearMatch, excluded };
}
```

### 5.4. Bộ lọc ngữ cảnh (Mùa & Thời tiết) ở tầng UI
Ngoài `final_score`, giao diện có thể cung cấp chip lọc tuỳ chọn (`Mùa khô`, `Mùa mưa`, `Thời tiết ẩm ướt`, `Ưu tiên chế tạo nhanh < 15 phút`). Bộ lọc này **chỉ** thu hẹp tập hiển thị trên kết quả đã qua toàn bộ Safety Gates, tuyệt đối không ghi đè hay nới lỏng Rule 1–7.

---

## 6. Ba ví dụ chạy tay (Worked Traces)

### 6.1. Ví dụ (a): `READY_NOW` — `bui_nhui_chong_am` ("Bùi nhùi nhóm lửa chống ẩm")
- **Cấu hình công thức:**
  - `category`: `'bushcraft_utility'` | `risk_level`: `'low'` | `difficulty`: `1` | `estimated_minutes`: `10`
  - `status`: `'approved'` | `review_level`: `'peer_reviewed'` | `sources.length`: `2` | `license_tag`: `'self-authored'`
  - Gear bắt buộc (`2` slot):
    - `group:igniter` (`bat_lua` hoặc `da_lua`, `is_safety_critical: true`)
    - `gear:dao_gam` (`is_safety_critical: false`)
  - Tag bắt buộc (`2` tag):
    - `xo_kho_de_chay` (`is_safety_critical: false`)
    - `nhua_bat_lua` (`is_safety_critical: false`)
- **Trạng thái người dùng:**
  - Vùng/mùa: `dong_nam_bo` / `dry`.
  - Túi đồ: `['dao_gam', 'bat_lua', 'binh_nuoc']`.
  - Nguyên liệu hiện có (`active`, `user_confirmed_traits = true`):
    - `tram_gio` (`part: 'bark'`, `state: 'dry'`, `source: 'scanner'`, `confidence: 0.78`, `is_protected: false`) → `xo_kho_de_chay`.
    - `thong_ba_la` (`part: 'resin_sap'`, `state: 'raw'`, `source: 'scanner'`, `confidence: 0.81`, `is_protected: false`) → `nhua_bat_lua`.
- **Chạy tay từng bước:**
  - **Bước 1:** Công thức đạt `approved` + `peer_reviewed` + `2` nguồn. Cả hai nguyên liệu đều là `plant`, không phải `fungi`, không `is_protected`, và đạt `confidence >= 0.65`. `activeCraftTags = {'xo_kho_de_chay', 'nhua_bat_lua'}`.
  - **Bước 2:** `matchedGearSlots = ['group:igniter', 'gear:dao_gam']` (`missingRequiredGear = 0`); `matchedTagIds = ['xo_kho_de_chay', 'nhua_bat_lua']` (`missingRequiredTags = 0`). Phân loại sơ bộ: `READY_NOW`.
  - **Bước 3 & 4:** Không có tag thiếu → bỏ qua Rule 6 block và ngưỡng `0.40`.
  - **Bước 5:**
    - `readinessRatio = (2 + 2) / (2 + 2) = 1.0000`
    - `missingAvailabilityAvg = 1.0000`
    - `easeScore = (4 - 1) / 3 = 1.0000`
    - `finalScore = 0.60 × 1.0000 + 0.30 × 1.0000 + 0.10 × 1.0000 = 1.0000`
  - **Bước 6:** **`READY_NOW`** — `"Đủ nguyên liệu và dụng cụ — sẵn sàng thực hiện."`

### 6.2. Ví dụ (b): `NEAR_MATCH` — `bo_duoc_nhom_lua_nhua` ("Bó đuốc nhóm lửa từ gỗ khô & nhựa")
- **Cấu hình công thức:**
  - `category`: `'bushcraft_utility'` | `risk_level`: `'medium'` | `difficulty`: `2` | `estimated_minutes`: `20`
  - `status`: `'approved'` | `review_level`: `'peer_reviewed'` | `sources.length`: `2` | `license_tag`: `'self-authored'`
  - Gear bắt buộc (`3` slot): `group:igniter` (`bat_lua` / `da_lua`, `is_safety_critical: true`), `gear:dao_gam`, `gear:day_du`.
  - Tag bắt buộc (`3` tag): `go_kho_nhom_lua`, `nhua_bat_lua`, `xo_kho_de_chay` (cả 3 đều `is_safety_critical: false`).
- **Trạng thái người dùng:**
  - Vùng/mùa: `dong_nam_bo` / `dry`.
  - Túi đồ: `['dao_gam', 'da_lua', 'day_du']` (`da_lua` khớp `group:igniter`).
  - Nguyên liệu hiện có: `go_kho_nhom_lua` (manual, xác nhận đặc điểm), `nhua_bat_lua` (`confidence: 0.74`). Thiếu `xo_kho_de_chay`.
  - Dữ liệu `entry_region_availability` tại `dong_nam_bo` (`dry`) cho tag `xo_kho_de_chay`:
    - *Loài giả định bảo tồn* (`is_protected: true`, score `0.95`) → **bị loại ở Bước 4 theo Rule 5**.
    - `tram_gio` — `"Vỏ tràm gió (khô)"` (`0.86`).
    - `co_lau` — `"Bông cỏ lau (khô)"` (`0.78`).
    - `dua_kho` — `"Xơ dừa (khô)"` (`0.72`).
- **Chạy tay từng bước:**
  - **Bước 1:** Công thức hợp lệ; `activeCraftTags = {'go_kho_nhom_lua', 'nhua_bat_lua'}`.
  - **Bước 2:** `matchedGearSlots = 3` (`missingRequiredGear = 0`); `matchedTagIds = 2`, `missingTags = ['xo_kho_de_chay']` (`1` tag thiếu, nằm trong `1..2`).
  - **Bước 3:** `risk_level = 'medium'` (không phải `'high'`), `category = 'bushcraft_utility'`, không thiếu mục `is_safety_critical` → **Đạt Rule 6**.
  - **Bước 4:** Sau khi loại loài bảo tồn `0.95`, `maxAvailabilityScore = 0.86 >= 0.40` → **Đạt ngưỡng phổ biến**.
  - **Bước 5:**
    - `readinessRatio = (3 + 2) / (3 + 3) = 5 / 6 ≈ 0.833333`
    - `missingAvailabilityAvg = 0.8600`
    - `easeScore = (4 - 2) / 3 ≈ 0.666667`
    - `finalScore = 0.60 × (5/6) + 0.30 × 0.86 + 0.10 × (2/3) = 0.5000 + 0.2580 + 0.066667 = 0.824667` → **`0.8247`**
  - **Bước 6:** **`NEAR_MATCH`** —
    `"Bạn chỉ cần tìm thêm [Xơ khô dễ cháy] — gợi ý: Vỏ tràm gió (khô), Bông cỏ lau (khô), Xơ dừa (khô)"`

### 6.3. Ví dụ (c): `EXCLUDED` do Rule 6 — `bo_loc_nuoc_tho_da_tang` ("Bộ lọc nước thô đa tầng khẩn cấp")
- **Cấu hình công thức:**
  - `category`: `'bushcraft_utility'` | `risk_level`: **`'high'`** | `difficulty`: `3` | `estimated_minutes`: `45`
  - `safety_checklist_vi`: 3 mục (xác nhận có nguồn lửa đun sôi sau lọc, loại bỏ nước gần khu công nghiệp/nông dược, đun sôi tối thiểu 3 phút).
  - Gear bắt buộc (`4` slot): `gear:ca_inox` (`is_safety_critical: true`), `group:igniter` (`is_safety_critical: true`), `gear:vai_loc_tho`, `gear:binh_nuoc`.
  - Tag bắt buộc (`3` tag): `ong_tre_nua` (`false`), `cat_soi_loc_tho` (`false`), **`than_hoat_tinh_loc` (`is_safety_critical: true`)**.
- **Trạng thái người dùng:**
  - Vùng/mùa: `tay_nguyen` / `wet`.
  - Túi đồ: đầy đủ cả 4 gear (`missingRequiredGear = 0`).
  - Nguyên liệu hiện có: `ong_tre_nua`, `cat_soi_loc_tho`. **Thiếu `than_hoat_tinh_loc`** (dù điểm phổ biến tại `tay_nguyen` là `0.75 >= 0.40`).
- **Chạy tay từng bước:**
  - **Bước 1:** Công thức hợp lệ (`status = 'approved'`, `is_quarantined = false`, `sources.length = 3`, `safety_checklist_vi.length = 3`).
  - **Bước 2:** `missingRequiredGear = 0`, `missingTags = ['than_hoat_tinh_loc']` (`1` tag thiếu).
  - **Bước 3 (Chốt chặn Rule 6):** `recipe.riskLevel === 'high'` **VÀ** tag thiếu `than_hoat_tinh_loc` có `isSafetyCritical === true` → **Chặn ngay!**
  - **Kết quả:** **`EXCLUDED`** với mã `['MISSING_SAFETY_CRITICAL_TAG']`, `finalScore = 0`. Công thức **không xuất hiện** trong tab `"Thiếu ít"` dù `maxAvailabilityScore = 0.75` cao hơn ngưỡng `0.40`.

> **Biến thể minh hoạ `(c2)` — `food_spice` bị chặn kép (Rule 2 + Rule 6):** Công thức `tra_thao_moc_sa_rung` (`category: 'food_spice'`, `risk_level: 'medium'`, yêu cầu `gia_vi_thom_an_toan` với `is_safety_critical: true`). Người dùng đã quét sả nhưng `confidence = 0.74` (`>= 0.65` nên dùng được cho chế tạo/xua muỗi, nhưng `< 0.85` nên **không** vào `activeEdibleTags`). Do đó tag `gia_vi_thom_an_toan` vẫn nằm trong `missingTags`, kích hoạt Rule 6 → **`EXCLUDED`** (`MISSING_SAFETY_CRITICAL_TAG`).

### 6.4. Kiểm chứng tách tier trước khi sắp xếp điểm

| Công thức giả định | Tier | `matched/total` | `readiness` | `missingAvail` | `difficulty` | `finalScore` | Vị trí hiển thị |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `cong_thuc_kho_du_do` | `READY_NOW` | `4/4` | `1.0000` | `1.0000` | `3` (`0.3333`) | `0.9333` | **#1** (Ưu tiên nhóm `READY_NOW`) |
| `cong_thuc_de_thieu_1_trong_10` | `NEAR_MATCH` | `9/10` | `0.9000` | `1.0000` | `1` (`1.0000`) | `0.9400` | **#2** (Đứng sau vì còn thiếu 1 tag) |

> [!IMPORTANT]
> Nhờ tách `ready_now` và `near_match` thành 2 nhóm hiển thị riêng trước khi sắp xếp theo `finalScore`, công thức chưa đủ nguyên liệu **không bao giờ** vượt lên trước công thức đã đủ 100% nguyên liệu.

---

## 7. UX thực thi quy trình SOP từng bước

### 7.1. Luồng chuyển màn hình

1. **Tab Gợi ý (`Suggestions`)**: 2 phân khu rõ ràng — **"Làm được ngay (100%)"** (`ready_now`) và **"Thiếu ít & Dễ kiếm quanh đây"** (`near_match`). Thẻ `NEAR_MATCH` có nút **`Tìm tag thiếu trên Bản đồ`** điều hướng sang phân hệ [02-flora-distribution-and-map.md](02-flora-distribution-and-map.md) với bộ lọc `tag_id` điền sẵn.
2. **Chi tiết công thức (`Recipe Detail`)**: hiển thị nhãn mức rủi ro, badge kiểm duyệt (`"Đã đối chiếu nhóm"` cho `peer_reviewed` / `"Chuyên gia xác minh"` cho `expert_verified`), nguồn trích dẫn (`sources`), `license_tag`, bảng dụng cụ (hiển thị lựa chọn thay thế như `Bật lửa HOẶC Đá lửa`), danh sách tag yêu cầu, cảnh báo loài dễ nhầm (`lookalike_warnings`), ghi chú *Leave No Trace*, disclaimer học thuật và nút gọi nhanh `112`.
3. **Màn hình khóa Checklist An toàn 3 bước (`Safety Gate Modal`)**:
   - **Bắt buộc** hiện trước Bước 1 đối với mọi công thức có `category === 'food_spice'` hoặc `risk_level === 'high'`.
   - Người dùng phải tự tay tick từng mục trong `safety_checklist_vi` (tối thiểu 3 mục) và xác nhận hiểu disclaimer học thuật. Nút **`"Tôi đã xác minh — Bắt đầu thực hiện"`** chỉ được kích hoạt khi **100%** mục đã được tick.
   - Không có nút `"Bỏ qua"` hoặc `"Không hỏi lại"`.
   - Đối với `food_spice`, hiển thị thêm nút đối chiếu cạnh nhau (`Lookalike Comparison Card`) nếu loài người dùng đang mang có `lookalike_warning_count > 0`.
4. **Thẻ bước SOP ngoài trời (`SOP Step Card`)**:
   - Thiết kế một tay (vùng ngón cái dưới): nút lớn **`Bước trước`** / **`Bước tiếp`** (`min-height: 52dp`, vùng chạm `≥ 48×48dp`), hỗ trợ vuốt ngang nhẹ, thanh tiến độ `Bước 2 / 5`.
   - Cỡ chữ body `≥ 16sp`, tiêu đề bước `≥ 22sp`, tương phản `≥ 7:1` trên cả **High-Contrast Daylight** và **OLED Dark Mode** (đồng bộ [07-offline-harness-ux-and-ci.md](07-offline-harness-ux-and-ci.md)).
   - Bật tuỳ chọn giữ màn hình sáng (`expo-keep-awake`) khi đang ở màn hình SOP và tắt tự động khi thoát để tiết kiệm pin.
   - Nếu bước có `safety_note_vi`, hiển thị hộp nổi bật (viền màu ngữ nghĩa theo `warning_level`: `info` / `caution` / `critical`) ngay trên hướng dẫn thao tác.
5. **Timer Hook (`useStepTimer`)** cho các bước có `timer_seconds > 0`:
   - Giao diện đồng hồ lớn ngay trong thẻ bước: `Bắt đầu`, `Tạm dừng`, `Đặt lại`, `+30 giây`.
   - Lưu mốc `targetEndTimestampMs = Date.now() + remainingMs` để đồng hồ đếm chính xác ngay cả khi điện thoại tắt màn hình hoặc ứng dụng xuống nền (không dựa thuần vào `setInterval` cộng dồn).
   - Khi chạm `00:00`: rung phản hồi xúc giác (haptics) + âm báo cục bộ + thông báo trong app (không phụ thuộc mạng).
6. **Hoàn thành quy trình & Cập nhật túi đồ (`Complete Recipe Sheet`)**:
   - Hiện khi hoàn thành bước cuối, kèm nút **`"Hoàn tất quy trình"`**.
   - Cung cấp danh sách nguyên liệu tự nhiên đã dùng với **checkbox tuỳ chọn** (mặc định không tự xoá nếu người dùng chưa đồng ý):
     - Đánh dấu **đã tiêu hao** (`lifecycle_status = 'consumed'`) hoặc giảm `quantity_level`.
     - **Không** xoá/tắt các `gear_items` cố định (dao, bật lửa, ca inox...).
   - Nút **`"Báo lỗi hướng dẫn / nghi nhầm nguyên liệu"`** mở form gửi về `misidentification_reports` (xem [06-safety-governance-and-curation.md](06-safety-governance-and-curation.md)).
   - Luôn duy trì footer cố định nhỏ gọn: `Đồ án học thuật — không thay thế chuyên gia | Khẩn cấp: 112`.

### 7.2. Trạng thái biên UI
- **Mất sóng khi đang xem SOP đã mở:** toàn bộ `steps_vi`, `safety_checklist_vi` và `useStepTimer` hoạt động 100% cục bộ trong bộ nhớ/cache nhẹ (Phase 1) và từ `.sqlite` pack (Phase 2).
- **Túi đồ trống (`heldGearIds.size === 0`):** không hiển thị danh sách trống lạnh lùng; hiện CTA `"Chọn nhanh preset túi đồ"` dẫn sang Tab Túi đồ ([03-gear-and-material-inventory.md](03-gear-and-material-inventory.md)).
- **Định hướng an toàn khi không có `READY_NOW`:** ưu tiên hiển thị `near_match` hợp lệ và giải thích ngắn gọn lý do nếu các công thức rủi ro cao bị ẩn (ví dụ: `"Một số công thức rủi ro cao đang ẩn do thiếu thành phần an toàn bắt buộc"` — tuyệt đối không hướng dẫn làm tắt).

---

## 8. Tiêu chí nghiệm thu & Danh sách test case bắt buộc

### 8.1. Tiêu chí nghiệm thu (`Acceptance Criteria`)

| Mã | Tiêu chí | Phương pháp kiểm chứng |
| :--- | :--- | :--- |
| `AC-REC-01` | 100% công thức hiển thị cho client có `status = 'approved'`, `is_quarantined = false`, `review_level IN ('peer_reviewed', 'expert_verified')`, `sources >= 2` và `license_tag`. | RLS policy test + unit test `isRecipeGovernanceValid`. |
| `AC-REC-02` | Không có lời gọi LLM nào xảy ra trong luồng gợi ý công thức, sinh câu gợi ý thay thế hay màn hình SOP. | Review code + kiểm tra network log. |
| `AC-REC-03` | Công thức `food_spice` chỉ khớp tag từ loài `edible_whitelist = true`, `safety_label = 'safe_whitelist'`, đã xong checklist 3 bước và (`manual` hoặc `confidence >= 0.85`). | Unit test `resolveActiveTags`. |
| `AC-REC-04` | Loài `entry_type = 'fungi'`, loài `is_protected = true` và bản ghi `is_quarantined = true` không bao giờ xuất hiện trong `activeCraftTags`, `activeEdibleTags` hoặc `missing_suggestions`. | Unit test Rules 1, 3 & 5. |
| `AC-REC-05` | Công thức `risk_level = 'high'` hoặc `category = 'food_spice'` thiếu bất kỳ mục `is_safety_critical = true` nào (tag hoặc gear) bị loại tuyệt đối khỏi `near_match`. | Unit test Rule 6. |
| `AC-REC-06` | Mọi tag thiếu của mọi kết quả `near_match` đều có `max_availability_score >= 0.40` tại `(regionCode, season)`. | Unit test biên `0.3999` vs `0.4000`. |
| `AC-REC-07` | Điểm `finalScore` khớp chính xác công thức `0.60 / 0.30 / 0.10` tới 4 chữ số thập phân; `ready_now` luôn xếp trước `near_match`; tie-breaker hoạt động đúng thứ tự (`risk_level` → `estimated_minutes` → `recipe.id`). | Unit test worked traces (a), (b), (c) & tie-breaker. |
| `AC-REC-08` | Mọi công thức `food_spice` (và `risk_level = 'high'` sau migration `0002_*`) bắt buộc có `safety_checklist_vi >= 3` mục và khóa màn hình trước Bước 1 cho tới khi tick đủ. | DB `CHECK` constraint + component test UI. |
| `AC-REC-09` | Timer hook tính đúng thời gian còn lại qua `targetEndTimestampMs` khi app tạm ngưng nền; hoàn tất SOP chỉ cập nhật tiêu hao nguyên liệu khi người dùng chủ động chọn. | Unit test hook `useStepTimer` + UI test. |
| `AC-REC-10` | Mọi chuỗi gợi ý tiếng Việt tuân thủ mẫu cố định và dùng `display_phrase_vi` từ `entry_part_state_tags`, tối đa 3 ứng viên mỗi tag thiếu. | Unit test snapshot định dạng tiếng Việt. |

### 8.2. Danh sách unit test bắt buộc (`@app-sinhton/core`)

1. **`unapproved_recipe_blocked`:** `draft` và `archived` → `EXCLUDED` (`UNAPPROVED_RECIPE`).
2. **`quarantined_recipe_and_entry_blocked`:** công thức có `isQuarantined = true` → `EXCLUDED` (`QUARANTINED_RECIPE`); loài/vật liệu có `isQuarantined = true` → bị loại khỏi cả `activeCraftTags`, `activeEdibleTags` lẫn `missing_suggestions`.
3. **`invalid_review_metadata_blocked`:** `approved` nhưng `sources.length === 1` hoặc thiếu `reviewedBy` hoặc `reviewLevel === 'unreviewed'` → `EXCLUDED` (`INVALID_REVIEW_METADATA`).
4. **`fungi_hard_blocked_craft_and_food`:** `entryType = 'fungi'` với `confidence = 0.99` và `confirmedChecklist = true` → vẫn bị loại khỏi cả active tags lẫn gợi ý thay thế.
5. **`protected_species_excluded`:** loài `isProtected = true` có `availabilityScore = 0.99` → không kích hoạt tag và không xuất hiện ở gợi ý `NEAR_MATCH`; ứng viên tiếp theo (`0.86`) được chọn.
6. **`vision_confidence_thresholds`:**
   - `confidence = 0.44`, `0.64` → không vào `activeCraftTags`.
   - `confidence = 0.65` → vào `activeCraftTags`, KHÔNG vào `activeEdibleTags`.
   - `confidence = 0.8499` → KHÔNG vào `activeEdibleTags`.
   - `confidence = 0.85` + `edibleWhitelist = true` + `safe_whitelist` + `confirmedChecklist = true` → vào `activeEdibleTags`.
7. **`manual_edible_still_requires_checklist`:** `source = 'manual'`, `edibleWhitelist = true`, nhưng `confirmedChecklist = false` → KHÔNG vào `activeEdibleTags`.
8. **`unconfirmed_traits_excluded`:** `user_confirmed_traits = false` → không đóng góp tag.
9. **`alt_group_gear_matching`:** chỉ có `da_lua` (không có `bat_lua`) vẫn thỏa slot `group:igniter`. Thiếu cả hai → `MISSING_REQUIRED_GEAR` (+ `MISSING_SAFETY_CRITICAL_GEAR` nếu `high`-risk hoặc `food_spice`).
10. **`optional_items_ignored_in_gate`:** thiếu `is_optional = true` gear/tag vẫn đạt `READY_NOW`.
11. **`near_match_max_missing_tags`:** thiếu `2` tag phổ biến → `NEAR_MATCH`; thiếu `3` tag phổ biến → `EXCLUDED` (`TOO_MANY_MISSING_TAGS`).
12. **`rule6_high_risk_critical_tag_block`:** Worked Trace (c) (`bo_loc_nuoc_tho_da_tang` thiếu `than_hoat_tinh_loc`, `availability = 0.75`) → `EXCLUDED` (`MISSING_SAFETY_CRITICAL_TAG`).
13. **`rule6_food_spice_critical_tag_block`:** Worked Trace (c2) (`tra_thao_moc_sa_rung` với `confidence = 0.74`) → `EXCLUDED` (`MISSING_SAFETY_CRITICAL_TAG`).
14. **`availability_threshold_boundary`:** thiếu 2 tag, tag 1 có `0.90`, tag 2 có `0.3999` → `EXCLUDED` (`LOW_REGIONAL_AVAILABILITY`); đổi tag 2 thành `0.4000` → `NEAR_MATCH`.
15. **`worked_trace_a_and_b_scores`:** kiểm tra `READY_NOW` `bui_nhui_chong_am` = `1.0000` và `NEAR_MATCH` `bo_duoc_nhom_lua_nhua` = `0.8247`.
16. **`tier_precedence_over_raw_score`:** `READY_NOW` (`0.9333`) luôn xếp trước `NEAR_MATCH` (`0.9400`).
17. **`tie_breaker_ordering`:** cùng `finalScore` → `low` trước `medium` trước `high` → `estimatedMinutes` nhỏ hơn trước → `recipe.id` ASCII nhỏ hơn trước.
18. **`determinism_under_input_shuffle`:** đảo thứ tự `recipes`, `foundMaterials`, `availability` cho kết quả đầu ra giống hệt nhau.
19. **`empty_required_lists_safe`:** công thức có `0` gear/tag bắt buộc không bị lỗi chia `0` (`readinessRatio = 1`).
20. **`vietnamese_hint_formatting`:** xác nhận đúng mẫu `"Bạn chỉ cần tìm thêm [Xơ khô dễ cháy] — gợi ý: ..."` và giới hạn tối đa `3` ứng viên.
21. **`consumed_and_discarded_ignored`:** nguyên liệu `lifecycle_status = 'consumed'` hoặc `'discarded'` không đóng góp vào tập active tags.
