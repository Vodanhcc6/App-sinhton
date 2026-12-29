-- =============================================================================
-- App-sinhton Initial Core Schema & Row-Level Security (PostgreSQL 15+ / Supabase)
-- 9 Canonical Enums + 11 Canonical Tables + Safety CHECKs + Indexes + RLS
-- Aligned 100% with docs/specs/00-monorepo-and-core-schema.md and @app-sinhton/core.
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- -----------------------------------------------------------------------------
-- 1. Canonical ENUM Types
-- -----------------------------------------------------------------------------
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

-- Includes MIT & Apache-2.0 to match LicenseTag in @app-sinhton/core & seed-validator.ts
CREATE TYPE license_tag AS ENUM (
  'self-authored',
  'CC0',
  'CC-BY',
  'CC-BY-SA',
  'CC-BY-NC',
  'MIT',
  'Apache-2.0',
  'academic-only'
);

-- -----------------------------------------------------------------------------
-- Shared updated_at trigger helper
-- -----------------------------------------------------------------------------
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
  -- Rule 3: Only safe_whitelist plant entries may carry edible_whitelist = true
  CONSTRAINT chk_edible_whitelist_strict CHECK (
    edible_whitelist = false
    OR (entry_type = 'plant' AND safety_label = 'safe_whitelist')
  ),
  -- Rule 5: Protected species must never be whitelisted for foraging/eating
  CONSTRAINT chk_protected_not_edible CHECK (
    is_protected = false OR edible_whitelist = false
  ),
  -- Rule 5: Protected entries must carry explicit non-harvesting warning text
  CONSTRAINT chk_protected_note_required CHECK (
    is_protected = false
    OR (protected_note_vi IS NOT NULL AND position('Không thu hái' IN protected_note_vi) > 0)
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

CREATE TRIGGER trg_entry_region_availability_updated_at
  BEFORE UPDATE ON entry_region_availability
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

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

  -- Rules 2, 3 & 4: food_spice and high-risk recipes MUST enforce >= 3 verification checklist items
  CONSTRAINT chk_food_spice_checklist_min CHECK (
    (category <> 'food_spice' AND risk_level <> 'high')
    OR jsonb_array_length(safety_checklist_vi) >= 3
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
    provider IN (
      'plantnet',
      'plant_id',
      'mushroom_id',
      'gemini_vision',
      'openclip_vision',
      'huggingface_router',
      'local_model_harness',
      'cache'
    )
  ),
  resolution TEXT NOT NULL CHECK (
    resolution IN ('matched', 'low_confidence', 'unidentified', 'blocked_fungi')
  ),
  matched_entry_id TEXT REFERENCES catalog_entries(id) ON DELETE SET NULL,
  matched_gear_id TEXT REFERENCES gear_items(id) ON DELETE SET NULL,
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
-- Indexes
-- -----------------------------------------------------------------------------
CREATE INDEX idx_catalog_entries_public ON catalog_entries (status, is_quarantined, entry_type);
CREATE INDEX idx_catalog_entries_aliases_gin ON catalog_entries USING GIN (aliases_vi);
CREATE INDEX idx_catalog_entries_regions_gin ON catalog_entries USING GIN (region_codes);
CREATE INDEX idx_catalog_entries_license ON catalog_entries (license_tag);
CREATE INDEX idx_entry_pst_tag ON entry_part_state_tags (tag_id);
CREATE INDEX idx_region_avail_lookup
  ON entry_region_availability (region_code, grid_cell_id, season, availability_score DESC);
CREATE INDEX idx_region_avail_biome
  ON entry_region_availability (region_code, biome, season, availability_score DESC);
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

-- Approved & non-quarantined catalog entries only (Rule 1)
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

-- Approved & non-quarantined recipes only (Rule 1)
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
