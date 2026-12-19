# 00 — Kiến trúc Monorepo, Schema Cốt lõi & Hợp đồng Dùng chung

> **Phạm vi:** Tài liệu kiến trúc gốc (Master Architecture Specification) làm nguồn chuẩn chung cho toàn bộ các đặc tả `01`–`07`, gói `@app-sinhton/core`, ứng dụng `@app-sinhton/mobile` và backend `supabase/`.
>
> **Ngôn ngữ quy ước:** Tài liệu & chuỗi UI viết bằng **tiếng Việt**; mã nguồn, định danh SQL, kiểu/hàm TypeScript và git commit viết bằng **tiếng Anh**.

---

## 1. Tổng quan Kiến trúc Monorepo & Lộ trình 2 Giai đoạn

App-sinhton sử dụng cấu trúc **npm workspaces monorepo (TypeScript)** nhằm tách biệt rạch ròi giữa giao diện di động, lõi nghiệp vụ thuần (không phụ thuộc framework) và hạ tầng backend:

| Đường dẫn | Package / Vai trò | Phase 1 (Demo đồ án — Online-first) | Phase 2 (Sau Demo — Offline + Harness) |
| :--- | :--- | :--- | :--- |
| `apps/mobile/` | `@app-sinhton/mobile` (React Native / Expo + TypeScript) | UI thực địa, camera, lưu cục bộ túi đồ & phiên chuyến đi, gọi Online Adapter | Giữ nguyên UI; chỉ đổi adapter sang SQLite vùng & Model Harness on-device |
| `packages/core/` | `@app-sinhton/core` (TypeScript thuần, zero runtime deps) | Định nghĩa enum/types, 7 Safety Gates, Matching/Ranking Engine, `blurCoordinatesToGrid`, Ports | Dùng lại 100% không cần viết lại logic |
| `supabase/` | Postgres 15 + RLS + Seed + Edge Functions | Backend mở rộng linh hoạt (không giới hạn cứng 50 loài / 40 công thức), proxy `scan-identify` | Nguồn xuất bản gói `.sqlite` theo vùng, xử lý hàng đợi đồng bộ & báo sai |
| `docs/specs/` | Đặc tả chức năng mô-đun (`00`–`07`) | Nguồn sự thật cho triển khai, unit test & `seed-audit` | Cập nhật hợp đồng phiên bản `schema_version` cho gói offline |

### 1.1. Sơ đồ Kiến trúc Tổng thể (Ports & Adapters)

```mermaid
flowchart LR
  subgraph Mobile["apps/mobile (@app-sinhton/mobile)"]
    UI["Man hinh thuc dia (5 Tab)"]
    Store["Local Store (Loadout / Trip History)"]
  end

  subgraph Core["packages/core (@app-sinhton/core)"]
    Ports["Ports: CatalogRepository / VisionRecognitionPort"]
    Engine["Matching Engine & 7 Safety Gates"]
    Geo["blurCoordinatesToGrid (0.25 deg)"]
  end

  subgraph Phase1["Phase 1: Online Adapters (Supabase)"]
    SupaRepo["SupabaseCatalogRepository"]
    EdgeProxy["Edge Function: scan-identify"]
    DB["Postgres 15 + RLS (approved only)"]
    Cache["scan_cache (SHA-256)"]
    VisionAPIs["Pl@ntNet / Plant.id / Gemini Enum"]
  end

  subgraph Phase2["Phase 2: Offline Adapters (Future)"]
    SqliteRepo["SqliteRegionalPackRepository"]
    Harness["ModelHarnessVisionAdapter (On-device)"]
  end

  UI --> Store
  UI --> Engine
  UI --> Geo
  Engine --> Ports
  Ports --> SupaRepo
  Ports --> EdgeProxy
  Ports -.-> SqliteRepo
  Ports -.-> Harness
  SupaRepo --> DB
  EdgeProxy --> Cache
  EdgeProxy --> VisionAPIs
```

### 1.2. Nguyên tắc Tách lớp & Bảo mật Bí mật
- **Domain thuần (`@app-sinhton/core`):** Không import `react-native`, `expo-*`, `@supabase/supabase-js` hay `expo-sqlite`. Nhờ vậy mọi thuật toán khớp tag, xếp hạng công thức và 7 chốt chặn an toàn chạy được trong unit test Node.js tốc độ cao.
- **Tách biệt biến môi trường (`.env.example`):**
  - Client công khai (được phép vào `apps/mobile`): `EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_ANON_KEY`.
  - Bí mật server-only (chỉ cấu hình qua `supabase secrets set`, **tuyệt đối không** dùng tiền tố `EXPO_PUBLIC_`): `PLANTNET_API_KEY`, `PLANT_ID_API_KEY`, `GEMINI_API_KEY`, `SUPABASE_SERVICE_ROLE_KEY`.

---

## 2. Bảy Quy tắc An toàn Bất biến (Tham chiếu Chuẩn)

| # | Quy tắc | Ràng buộc kỹ thuật lõi |
| :-: | :--- | :--- |
| 1 | LLM không sinh công thức, hướng dẫn ăn uống/sinh tồn hay nhãn độc tính cho người dùng cuối | RLS & UI chỉ đọc `status = 'approved' AND is_quarantined = false`; LLM chỉ tạo nháp `draft` offline cho người kiểm duyệt |
| 2 | Vision Proxy chỉ trả `entry_id`/`material_category_slug` + `confidence` (`0..1`) | `< 0.45` → `'unidentified'`; `0.45–0.65` → `'low_confidence'` (chỉ tham khảo, khoá ăn uống); `≥ 0.65` → `'matched'` cho chế tạo; `food_spice` bắt buộc `≥ 0.85` + checklist 3 bước |
| 3 | Nhóm thực phẩm/gia vị dùng strict whitelist; chặn hoàn toàn nấm hoang dã | Postgres `CHECK` cưỡng bức `entry_type = 'fungi'` phải có `edible_whitelist = false` và `safety_label = 'prohibited_fungi'`; scanner trả `'blocked_fungi'` |
| 4 | Không kết luận "an toàn" chỉ từ 1 lần quét; không tự thêm vào túi đồ | `requiresManualPartStateSelection: true`, luôn kèm `lookalike_warnings`, disclaimer học thuật và số khẩn cấp `112` |
| 5 | Loài bảo tồn / Sách đỏ (`is_protected = true`) | Hiển thị cảnh báo nổi bật **"Không thu hái"**, cấm `edible_whitelist = true`, loại khỏi tập tag hoạt động & gợi ý thu hái |
| 6 | Công thức `risk_level = 'high'` hoặc `category = 'food_spice'` thiếu bất kỳ mục `is_safety_critical = true` nào | **Tuyệt đối không** được vào nhóm `NEAR_MATCH` ("Thiếu ít") |
| 7 | Kiểm duyệt Phase 1 (đồ án học thuật, chưa có chuyên gia độc lập) | `status = 'approved'` bắt buộc `review_level IN ('peer_reviewed', 'expert_verified')`, `reviewed_by`, `reviewed_at`, `jsonb_array_length(sources) >= 2`, và `license_tag` |

---

## 3. Từ vựng Kiểm soát (Controlled Vocabulary — ASCII `snake_case`)

Mọi định danh (`id` của bảng `catalog_entries`, `material_tags`, `gear_items`, `recipes`, `grid_cell_id`, `material_category_slug`) **bắt buộc** khớp regex:

```text
^[a-z0-9]+(_[a-z0-9]+)*$
```

Không dùng dấu tiếng Việt, khoảng trắng hoặc chữ hoa trong ID. Nhãn tiếng Việt có dấu lưu riêng ở `material_tag_i18n`, `common_name_vi`, `name_vi`, `title_vi`.

### 3.1. Danh sách 16 `material_tags` Chuẩn

| Tag ID (ASCII `snake_case`) | `category` | Nhãn tiếng Việt (`material_tag_i18n`) | `is_edible_tag` |
| :--- | :--- | :--- | :-: |
| `xo_kho_de_chay` | `fire` | Xơ khô dễ cháy | `false` |
| `nhua_bat_lua` | `fire` | Nhựa bắt lửa | `false` |
| `go_kho_nhom_lua` | `fire` | Gỗ khô nhóm lửa | `false` |
| `da_cung_danh_lua` | `mineral` | Đá cứng đánh lửa | `false` |
| `ong_tre_nua` | `structure` | Ống tre / nứa | `false` |
| `la_ban_to_che_mua` | `structure` | Lá bản to che mưa | `false` |
| `xo_soi_ben_dai` | `cordage` | Xơ sợi bền dai | `false` |
| `day_leo_deo` | `cordage` | Dây leo dẻo | `false` |
| `nhua_chong_tham` | `structure` | Nhựa chống thấm | `false` |
| `than_hoat_tinh_loc` | `water` | Than hoạt tính lọc | `false` |
| `cat_soi_loc_tho` | `water` | Cát sỏi lọc thô | `false` |
| `tinh_dau_xua_con_trung` | `insect` | Tinh dầu xua côn trùng | `false` |
| `khoi_thao_moc_xua_muoi` | `insect` | Khói thảo mộc xua muỗi | `false` |
| `gia_vi_thom_an_toan` | `food_spice` | Gia vị thơm an toàn | `true` |
| `la_goi_nuong_an_toan` | `food_spice` | Lá gói nướng an toàn | `true` |
| `vi_chua_tu_nhien_an_toan` | `food_spice` | Vị chua tự nhiên an toàn | `true` |

### 3.2. Danh sách 10 `gear_items` Chuẩn

| Gear ID (ASCII `snake_case`) | `category` | Tên tiếng Việt | `is_default_preset` |
| :--- | :--- | :--- | :-: |
| `dao_gam` | `cutting` | Dao găm dã ngoại | `true` |
| `bat_lua` | `fire` | Bật lửa | `true` |
| `da_lua` | `fire` | Đá lửa (ferro rod) | `false` |
| `ca_inox` | `container` | Ca inox đun nước | `true` |
| `day_du` | `cordage` | Dây dù (paracord) | `true` |
| `binh_nuoc` | `water` | Bình nước | `true` |
| `vai_loc_tho` | `water` | Vải lọc thô | `false` |
| `tam_bat_nho` | `shelter` | Tấm bạt nhỏ (tarp) | `false` |
| `cua_gap` | `cutting` | Cưa gấp | `false` |
| `den_pin` | `lighting` | Đèn pin | `true` |

---

## 4. PostgreSQL DDL Chuẩn (11 Bảng + `CHECK` + RLS)

> Dành cho `supabase/migrations/0001_initial_core_schema.sql` (Postgres 15+). Toàn bộ 9 kiểu `ENUM` và 11 bảng phải khớp tuyệt đối với `@app-sinhton/core`.

```sql
-- =============================================================================
-- App-sinhton Core Schema (PostgreSQL 15+ / Supabase)
-- 9 Canonical Enums + 11 Canonical Tables + Safety CHECKs + RLS Policies
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. Canonical ENUM Types
CREATE TYPE entry_type AS ENUM ('plant', 'fungi', 'natural_material');
CREATE TYPE safety_label AS ENUM (
  'safe_whitelist',
  'craft_only',
  'caution_lookalike',
  'toxic',
  'prohibited_fungi'
);
CREATE TYPE part_type AS ENUM (
  'leaf',
  'stem',
  'bark',
  'wood_culm',
  'resin_sap',
  'fiber_husk',
  'rhizome_root',
  'fruit_seed',
  'flower',
  'whole_material'
);
CREATE TYPE material_state AS ENUM ('fresh', 'dry', 'aged', 'raw', 'any');
CREATE TYPE recipe_category AS ENUM ('bushcraft_utility', 'food_spice');
CREATE TYPE risk_level AS ENUM ('low', 'medium', 'high');
CREATE TYPE curation_status AS ENUM ('draft', 'approved', 'archived');
CREATE TYPE review_level AS ENUM ('unreviewed', 'peer_reviewed', 'expert_verified');
CREATE TYPE license_tag AS ENUM (
  'self-authored',
  'CC0',
  'CC-BY',
  'CC-BY-SA',
  'CC-BY-NC',
  'academic-only'
);

-- Shared updated_at trigger helper
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- -----------------------------------------------------------------------------
-- Table 1: material_tags (Controlled vocabulary IDs)
-- -----------------------------------------------------------------------------
CREATE TABLE material_tags (
  id TEXT PRIMARY KEY CHECK (id ~ '^[a-z0-9]+(_[a-z0-9]+)*$'),
  category TEXT NOT NULL CHECK (
    category IN ('fire', 'structure', 'cordage', 'water', 'insect', 'food_spice', 'mineral')
  ),
  is_edible_tag BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT chk_edible_tag_category CHECK (
    is_edible_tag = false OR category = 'food_spice'
  )
);

-- -----------------------------------------------------------------------------
-- Table 2: material_tag_i18n (Localized labels separate from stable ASCII IDs)
-- -----------------------------------------------------------------------------
CREATE TABLE material_tag_i18n (
  tag_id TEXT NOT NULL REFERENCES material_tags(id) ON DELETE CASCADE,
  locale TEXT NOT NULL DEFAULT 'vi' CHECK (locale ~ '^[a-z]{2}(-[A-Z]{2})?$'),
  label TEXT NOT NULL CHECK (length(trim(label)) > 0),
  description TEXT,
  PRIMARY KEY (tag_id, locale)
);

-- -----------------------------------------------------------------------------
-- Table 3: catalog_entries (Plants, fungi hard-block records, natural materials)
-- -----------------------------------------------------------------------------
CREATE TABLE catalog_entries (
  id TEXT PRIMARY KEY CHECK (id ~ '^[a-z0-9]+(_[a-z0-9]+)*$'),
  entry_type entry_type NOT NULL,
  scientific_name TEXT,
  common_name_vi TEXT NOT NULL CHECK (length(trim(common_name_vi)) > 0),
  aliases_vi TEXT[] NOT NULL DEFAULT '{}',
  safety_label safety_label NOT NULL,
  edible_whitelist BOOLEAN NOT NULL DEFAULT false,
  is_protected BOOLEAN NOT NULL DEFAULT false,
  protected_note_vi TEXT,
  description_vi TEXT NOT NULL DEFAULT '',
  identification_traits JSONB NOT NULL DEFAULT '{}'::jsonb,
  lookalike_warnings JSONB NOT NULL DEFAULT '[]'::jsonb,
  region_codes TEXT[] NOT NULL DEFAULT '{}',
  media JSONB NOT NULL DEFAULT '[]'::jsonb,
  status curation_status NOT NULL DEFAULT 'draft',
  review_level review_level NOT NULL DEFAULT 'unreviewed',
  reviewed_by TEXT,
  reviewed_at TIMESTAMPTZ,
  sources JSONB NOT NULL DEFAULT '[]'::jsonb,
  license_tag license_tag NOT NULL,
  is_quarantined BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  -- Rule 3: Hard-block all wild mushrooms from edibility and force prohibited_fungi label
  CONSTRAINT chk_fungi_hard_block CHECK (
    entry_type <> 'fungi'
    OR (edible_whitelist = false AND safety_label = 'prohibited_fungi')
  ),
  -- Rule 3: Only safe_whitelist non-fungi entries may carry edible_whitelist = true
  CONSTRAINT chk_edible_whitelist_strict CHECK (
    edible_whitelist = false
    OR (entry_type <> 'fungi' AND safety_label = 'safe_whitelist')
  ),
  -- Rule 5: Protected species must never be whitelisted for foraging/eating
  CONSTRAINT chk_protected_not_edible CHECK (
    is_protected = false OR edible_whitelist = false
  ),
  -- Rule 7: Approved records require peer_reviewed/expert_verified + reviewer + >= 2 sources
  CONSTRAINT chk_entry_approval_governance CHECK (
    status <> 'approved'
    OR (
      review_level IN ('peer_reviewed', 'expert_verified')
      AND reviewed_by IS NOT NULL
      AND length(trim(reviewed_by)) > 0
      AND reviewed_at IS NOT NULL
      AND jsonb_typeof(sources) = 'array'
      AND jsonb_array_length(sources) >= 2
    )
  )
);

CREATE TRIGGER trg_catalog_entries_updated_at
  BEFORE UPDATE ON catalog_entries
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- -----------------------------------------------------------------------------
-- Table 4: entry_part_state_tags ((entry_id, part, state) -> tag_id)
-- -----------------------------------------------------------------------------
CREATE TABLE entry_part_state_tags (
  entry_id TEXT NOT NULL REFERENCES catalog_entries(id) ON DELETE CASCADE,
  part part_type NOT NULL,
  state material_state NOT NULL,
  tag_id TEXT NOT NULL REFERENCES material_tags(id) ON DELETE RESTRICT,
  notes_vi TEXT,
  PRIMARY KEY (entry_id, part, state, tag_id)
);

-- -----------------------------------------------------------------------------
-- Table 5: entry_region_availability (Hybrid GBIF/iNaturalist + VN baseline)
-- -----------------------------------------------------------------------------
CREATE TABLE entry_region_availability (
  entry_id TEXT NOT NULL REFERENCES catalog_entries(id) ON DELETE CASCADE,
  region_code TEXT NOT NULL CHECK (region_code ~ '^[a-z0-9]+(_[a-z0-9]+)*$'),
  grid_cell_id TEXT NOT NULL CHECK (grid_cell_id ~ '^[a-z0-9]+(_[a-z0-9]+)*$'),
  biome TEXT NOT NULL CHECK (biome ~ '^[a-z0-9]+(_[a-z0-9]+)*$'),
  season TEXT NOT NULL CHECK (season IN ('dry', 'wet', 'all')),
  availability_score NUMERIC(4, 3) NOT NULL CHECK (
    availability_score >= 0.000 AND availability_score <= 1.000
  ),
  observation_count INTEGER NOT NULL DEFAULT 0 CHECK (observation_count >= 0),
  source_type TEXT NOT NULL CHECK (
    source_type IN ('gbif_hybrid', 'inaturalist_hybrid', 'curated_baseline')
  ),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (entry_id, grid_cell_id, season)
);

-- -----------------------------------------------------------------------------
-- Table 6: gear_items (Canonical user loadout items)
-- -----------------------------------------------------------------------------
CREATE TABLE gear_items (
  id TEXT PRIMARY KEY CHECK (id ~ '^[a-z0-9]+(_[a-z0-9]+)*$'),
  name_vi TEXT NOT NULL CHECK (length(trim(name_vi)) > 0),
  category TEXT NOT NULL CHECK (
    category IN ('cutting', 'fire', 'water', 'cordage', 'shelter', 'lighting', 'container')
  ),
  description_vi TEXT,
  is_default_preset BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- -----------------------------------------------------------------------------
-- Table 7: recipes (Curated bushcraft utility ~80% / food_spice whitelist ~20%)
-- -----------------------------------------------------------------------------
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

CREATE TRIGGER trg_recipes_updated_at
  BEFORE UPDATE ON recipes
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- -----------------------------------------------------------------------------
-- Table 8: recipe_required_gear
-- -----------------------------------------------------------------------------
CREATE TABLE recipe_required_gear (
  recipe_id TEXT NOT NULL REFERENCES recipes(id) ON DELETE CASCADE,
  gear_id TEXT NOT NULL REFERENCES gear_items(id) ON DELETE RESTRICT,
  is_safety_critical BOOLEAN NOT NULL DEFAULT false,
  note_vi TEXT,
  PRIMARY KEY (recipe_id, gear_id)
);

-- -----------------------------------------------------------------------------
-- Table 9: recipe_required_tags
-- -----------------------------------------------------------------------------
CREATE TABLE recipe_required_tags (
  recipe_id TEXT NOT NULL REFERENCES recipes(id) ON DELETE CASCADE,
  tag_id TEXT NOT NULL REFERENCES material_tags(id) ON DELETE RESTRICT,
  quantity_hint_vi TEXT,
  is_safety_critical BOOLEAN NOT NULL DEFAULT false,
  substitute_hint_vi TEXT,
  PRIMARY KEY (recipe_id, tag_id)
);

-- -----------------------------------------------------------------------------
-- Table 10: scan_cache (SHA-256 deduplicated vision results; NO raw image stored)
-- -----------------------------------------------------------------------------
CREATE TABLE scan_cache (
  image_sha256 TEXT PRIMARY KEY CHECK (image_sha256 ~ '^[a-f0-9]{64}$'),
  provider TEXT NOT NULL CHECK (
    provider IN ('plantnet', 'plant_id', 'gemini_vision', 'local_model_harness')
  ),
  resolution TEXT NOT NULL CHECK (
    resolution IN ('matched', 'low_confidence', 'unidentified', 'blocked_fungi')
  ),
  matched_entry_id TEXT REFERENCES catalog_entries(id) ON DELETE SET NULL,
  material_category_slug TEXT CHECK (
    material_category_slug IS NULL OR material_category_slug ~ '^[a-z0-9]+(_[a-z0-9]+)*$'
  ),
  confidence NUMERIC(4, 3) NOT NULL CHECK (confidence >= 0.000 AND confidence <= 1.000),
  candidates JSONB NOT NULL DEFAULT '[]'::jsonb CHECK (jsonb_typeof(candidates) = 'array'),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at TIMESTAMPTZ NOT NULL
);

-- -----------------------------------------------------------------------------
-- Table 11: misidentification_reports ("Bao sai / Bao nham loai" feedback loop)
-- -----------------------------------------------------------------------------
CREATE TABLE misidentification_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  entry_id TEXT REFERENCES catalog_entries(id) ON DELETE SET NULL,
  scan_cache_hash TEXT CHECK (
    scan_cache_hash IS NULL OR scan_cache_hash ~ '^[a-f0-9]{64}$'
  ),
  reported_issue_type TEXT NOT NULL CHECK (
    reported_issue_type IN (
      'wrong_species',
      'missing_lookalike',
      'safety_concern',
      'protected_species',
      'other'
    )
  ),
  user_note_vi TEXT NOT NULL CHECK (length(trim(user_note_vi)) BETWEEN 3 AND 2000),
  blurred_grid_cell_id TEXT CHECK (
    blurred_grid_cell_id IS NULL OR blurred_grid_cell_id ~ '^[a-z0-9]+(_[a-z0-9]+)*$'
  ),
  consent_to_store_image BOOLEAN NOT NULL DEFAULT false,
  triage_status TEXT NOT NULL DEFAULT 'open' CHECK (
    triage_status IN ('open', 'reviewing', 'resolved', 'dismissed')
  ),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- -----------------------------------------------------------------------------
-- Recommended Indexes
-- -----------------------------------------------------------------------------
CREATE INDEX idx_catalog_entries_public ON catalog_entries (status, is_quarantined, entry_type);
CREATE INDEX idx_catalog_entries_aliases_gin ON catalog_entries USING GIN (aliases_vi);
CREATE INDEX idx_catalog_entries_regions_gin ON catalog_entries USING GIN (region_codes);
CREATE INDEX idx_catalog_entries_license ON catalog_entries (license_tag);
CREATE INDEX idx_entry_pst_tag ON entry_part_state_tags (tag_id);
CREATE INDEX idx_region_avail_lookup
  ON entry_region_availability (region_code, grid_cell_id, season, availability_score DESC);
CREATE INDEX idx_recipes_public ON recipes (status, is_quarantined, category, risk_level);
CREATE INDEX idx_recipes_license ON recipes (license_tag);
CREATE INDEX idx_scan_cache_expires_at ON scan_cache (expires_at);
CREATE INDEX idx_reports_entry_triage ON misidentification_reports (entry_id, triage_status);

-- =============================================================================
-- Row Level Security (RLS) — Rule 1: End-users ONLY SELECT approved & safe rows
-- =============================================================================

ALTER TABLE material_tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE material_tag_i18n ENABLE ROW LEVEL SECURITY;
ALTER TABLE catalog_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE entry_part_state_tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE entry_region_availability ENABLE ROW LEVEL SECURITY;
ALTER TABLE gear_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE recipes ENABLE ROW LEVEL SECURITY;
ALTER TABLE recipe_required_gear ENABLE ROW LEVEL SECURITY;
ALTER TABLE recipe_required_tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE scan_cache ENABLE ROW LEVEL SECURITY;
ALTER TABLE misidentification_reports ENABLE ROW LEVEL SECURITY;

-- Public controlled vocabulary
CREATE POLICY "public_read_material_tags" ON material_tags
  FOR SELECT TO anon, authenticated USING (true);

CREATE POLICY "public_read_material_tag_i18n" ON material_tag_i18n
  FOR SELECT TO anon, authenticated USING (true);

CREATE POLICY "public_read_gear_items" ON gear_items
  FOR SELECT TO anon, authenticated USING (true);

-- Approved & non-quarantined catalog entries only
CREATE POLICY "public_read_approved_catalog_entries" ON catalog_entries
  FOR SELECT TO anon, authenticated
  USING (status = 'approved' AND is_quarantined = false);

CREATE POLICY "public_read_approved_entry_tags" ON entry_part_state_tags
  FOR SELECT TO anon, authenticated
  USING (
    EXISTS (
      SELECT 1 FROM catalog_entries e
      WHERE e.id = entry_part_state_tags.entry_id
        AND e.status = 'approved'
        AND e.is_quarantined = false
    )
  );

CREATE POLICY "public_read_approved_region_availability" ON entry_region_availability
  FOR SELECT TO anon, authenticated
  USING (
    EXISTS (
      SELECT 1 FROM catalog_entries e
      WHERE e.id = entry_region_availability.entry_id
        AND e.status = 'approved'
        AND e.is_quarantined = false
    )
  );

-- Approved & non-quarantined recipes only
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

-- scan_cache: intentionally NO policies for anon/authenticated.
-- Only service_role (Edge Function proxy) can read/write scan_cache.

-- misidentification_reports: write-only submit for anon/authenticated; triage via service_role.
CREATE POLICY "public_submit_misidentification_report" ON misidentification_reports
  FOR INSERT TO anon, authenticated
  WITH CHECK (triage_status = 'open');
```

### 4.1. Sơ đồ Quan hệ Thực thể (`erDiagram`)

```mermaid
erDiagram
  catalog_entries ||--o{ entry_part_state_tags : "maps"
  material_tags ||--o{ entry_part_state_tags : "classifies"
  material_tags ||--o{ material_tag_i18n : "localizes"
  catalog_entries ||--o{ entry_region_availability : "occurs_in"
  catalog_entries ||--o{ scan_cache : "cached_match"
  catalog_entries ||--o{ misidentification_reports : "reported_on"
  recipes ||--o{ recipe_required_gear : "requires"
  gear_items ||--o{ recipe_required_gear : "used_by"
  recipes ||--o{ recipe_required_tags : "needs"
  material_tags ||--o{ recipe_required_tags : "satisfied_by"
```

---

## 5. Hợp đồng TypeScript Ports (`packages/core/src/index.ts`)

Các đặc tả `01`–`07` và toàn bộ adapter Phase 1 / Phase 2 lập trình chống lại 2 port interface và manifest sau (đã khởi tạo thực tế tại [`packages/core/src/index.ts`](../../packages/core/src/index.ts)):

```ts
export interface CatalogRepository {
  readonly repositoryId: string;
  readonly mode: 'online_supabase' | 'offline_sqlite_pack';
  getApprovedEntries(filter?: CatalogEntryFilter): Promise<CatalogEntry[]>;
  getEntryById(entryId: string): Promise<CatalogEntry | null>;
  getTagsForEntry(entryId: string): Promise<EntryPartStateTag[]>;
  getMaterialTags(locale?: string): Promise<LocalizedMaterialTag[]>;
  getGearCatalog(): Promise<GearItem[]>;
  getApprovedRecipes(filter?: RecipeFilter): Promise<Recipe[]>;
  getRecipeById(recipeId: string): Promise<Recipe | null>;
  getRegionAvailability(query: RegionAvailabilityQuery): Promise<EntryRegionAvailability[]>;
  getAvailablePacks?(): Promise<RegionalPackManifest[]>;
  submitMisidentificationReport?(
    report: MisidentificationReportInput,
  ): Promise<{ reportId: string }>;
}

export interface VisionRecognitionPort {
  readonly adapterId: string;
  readonly mode: 'online_proxy' | 'offline_model_harness';
  identify(request: ScanRequest): Promise<ScanResponse>;
  isAvailable(): Promise<boolean>;
}

export interface RegionalPackManifest {
  packId: string;
  regionCode: string;
  version: string;
  sha256Checksum: string;
  byteSize: number;
  minAppVersion: string;
  schemaVersion: number;
  publishedAt: string;
  deltaFromVersion?: string;
  downloadUrl?: string;
  licenseSummary: LicenseTag[];
}
```

> **Ghi chú bất biến về kiểu:** Toàn bộ ngưỡng an toàn được xuất dưới dạng hằng `SAFETY_THRESHOLDS` (`UNIDENTIFIED_MAX = 0.45`, `LOW_CONFIDENCE_MAX = 0.65`, `CRAFT_MATCH_MIN = 0.65`, `FOOD_SPICE_MATCH_MIN = 0.85`, `NEAR_MATCH_AVAILABILITY_MIN = 0.4`, `NEAR_MATCH_MAX_MISSING_TAGS = 2`, `FOOD_SPICE_CHECKLIST_MIN_STEPS = 3`, `DEMO_MIN_SOURCES = 2`, `GPS_BLUR_GRID_DEGREES = 0.25`) và `RANKING_WEIGHTS` (`0.6 / 0.3 / 0.1`).

---

## 6. Mục lục Đặc tả Chức năng (`docs/specs/`)

| Mã | File đặc tả | Phạm vi |
| :-: | :--- | :--- |
| `00` | [00-monorepo-and-core-schema.md](00-monorepo-and-core-schema.md) | Kiến trúc monorepo, DDL 11 bảng chuẩn, RLS, từ vựng kiểm soát & TypeScript ports |
| `01` | [01-plant-and-material-identification.md](01-plant-and-material-identification.md) | Smart Scanner, Edge Function proxy `scan-identify`, ngưỡng `0.45 / 0.65 / 0.85`, chặn nấm & `VisionRecognitionPort` |
| `02` | [02-flora-distribution-and-map.md](02-flora-distribution-and-map.md) | Bản đồ phân bố thực vật Việt Nam, lưới làm mờ GPS `0.25°`, `availability_score` & khu bảo tồn |
| `03` | [03-gear-and-material-inventory.md](03-gear-and-material-inventory.md) | Túi đồ (`gear_items`), nguyên liệu tìm thấy theo `(entry_id, part, state)`, phiên chuyến đi & lưu cục bộ |
| `04` | [04-crafting-and-recipe-engine.md](04-crafting-and-recipe-engine.md) | Động cơ khớp tag & xếp hạng (`0.60 / 0.30 / 0.10`), Rule 6, worked traces & SOP từng bước |
| `05` | [05-encyclopedia-and-knowledge-base.md](05-encyclopedia-and-knowledge-base.md) | Từ điển bách khoa, thẻ so sánh loài dễ nhầm, tra cứu không dùng camera, *Leave No Trace* & `112` |
| `06` | [06-safety-governance-and-curation.md](06-safety-governance-and-curation.md) | Phòng thủ đa lớp (4 tầng), quy trình duyệt bán tự động `peer_reviewed`, `license_tag` audit & `misidentification_reports` |
| `07` | [07-offline-harness-ux-and-ci.md](07-offline-harness-ux-and-ci.md) | Gói offline `.sqlite`, Model Harness Phase 2, UX thực địa (`≥ 7:1`), `seed-audit` & CI/CD blueprint |

---

## 7. Tiêu chí Nghiệm thu Tầng Kiến trúc (`00`)
- [x] Tách vật lý monorepo `apps/mobile/`, `packages/core/`, `supabase/` và `docs/specs/`.
- [x] `npm install --no-audit --no-fund && npm run typecheck` chạy sạch, `0` lỗi TypeScript.
- [x] `.env.example` tách rõ biến công khai `EXPO_PUBLIC_*` và bí mật Edge Function server-only.
- [ ] (PR triển khai kế tiếp) Đưa DDL ở mục 4 vào `supabase/migrations/0001_initial_core_schema.sql` và chạy kiểm thử RLS tự động (`anon` không đọc được `draft`, `is_quarantined = true`, hay `scan_cache`).
- [ ] (PR triển khai kế tiếp) Viết `seed-audit` kiểm tra tự động mọi `CHECK` constraint trên dữ liệu seed trước khi merge.
