/**
 * @app-sinhton/core — Canonical domain contracts, safety constants, and hexagonal ports.
 *
 * Pure TypeScript module: zero dependencies on React Native, Expo, Supabase SDK, or SQLite.
 * Phase 1 uses online adapters (Supabase + Edge Function proxy);
 * Phase 2 plugs in regional `.sqlite` packs and an on-device Model Harness without changing UI/domain logic.
 */

// -----------------------------------------------------------------------------
// Canonical Enums (must stay 100% aligned with PostgreSQL DDL in docs/specs/00)
// -----------------------------------------------------------------------------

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

export type RecipeCategory = 'bushcraft_utility' | 'food_spice';

export type RiskLevel = 'low' | 'medium' | 'high';

export type CurationStatus = 'draft' | 'approved' | 'archived';

export type ReviewLevel = 'unreviewed' | 'peer_reviewed' | 'expert_verified';

export type LicenseTag =
  | 'self-authored'
  | 'CC0'
  | 'CC-BY'
  | 'CC-BY-SA'
  | 'CC-BY-NC'
  | 'MIT'
  | 'Apache-2.0'
  | 'academic-only';

export type SeasonCode = 'dry' | 'wet' | 'all';

export type AvailabilitySourceType =
  | 'gbif_hybrid'
  | 'inaturalist_hybrid'
  | 'curated_baseline';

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
  | 'whole_material'
  | 'gear_tool';

export type ScanProvider =
  | 'plantnet'
  | 'plant_id'
  | 'mushroom_id'
  | 'gemini_vision'
  | 'openclip_vision'
  | 'huggingface_router'
  | 'local_model_harness'
  | 'cache';

export type MatchTier = 'READY_NOW' | 'NEAR_MATCH' | 'EXCLUDED';

// -----------------------------------------------------------------------------
// Controlled Vocabulary & Safety Constants
// -----------------------------------------------------------------------------

/** Strict ASCII snake_case without Vietnamese diacritics. */
export const ASCII_SNAKE_CASE_REGEX = /^[a-z0-9]+(_[a-z0-9]+)*$/;

export const EMERGENCY_NUMBER = '112' as const;

export const SAFETY_THRESHOLDS = {
  /** Vision confidence strictly below 0.45 -> 'unidentified'. */
  UNIDENTIFIED_MAX: 0.45,
  /** Vision confidence in [0.45, 0.65) -> 'low_confidence' (reference only). */
  LOW_CONFIDENCE_MAX: 0.65,
  /** Vision confidence >= 0.65 -> 'matched' for craft / bushcraft lookup. */
  CRAFT_MATCH_MIN: 0.65,
  /** Vision confidence >= 0.85 + 3-step physical checklist required for food_spice. */
  FOOD_SPICE_MATCH_MIN: 0.85,
  /** Minimum regional availability_score (0..1) for missing tags in NEAR_MATCH. */
  NEAR_MATCH_AVAILABILITY_MIN: 0.4,
  /** Maximum missing required tags allowed for NEAR_MATCH. */
  NEAR_MATCH_MAX_MISSING_TAGS: 2,
  /** Minimum physical verification steps required for food_spice recipes. */
  FOOD_SPICE_CHECKLIST_MIN_STEPS: 3,
  /** Rule 7: minimum cross-checked authoritative sources for peer_reviewed Demo entries. */
  DEMO_MIN_SOURCES: 2,
  /** Client-side GPS grid snapping cell size in decimal degrees (~25-28 km). */
  GPS_BLUR_GRID_DEGREES: 0.25,
} as const;

export const RANKING_WEIGHTS = {
  READINESS: 0.6,
  MISSING_AVAILABILITY: 0.3,
  EASE: 0.1,
} as const;

export const CANONICAL_MATERIAL_TAGS = [
  'xo_kho_de_chay',
  'nhua_bat_lua',
  'go_kho_nhom_lua',
  'ong_tre_nua',
  'xo_soi_ben_dai',
  'day_leo_deo',
  'nhua_chong_tham',
  'la_ban_to_che_mua',
  'than_hoat_tinh_loc',
  'cat_soi_loc_tho',
  'tinh_dau_xua_con_trung',
  'khoi_thao_moc_xua_muoi',
  'gia_vi_thom_an_toan',
  'la_goi_nuong_an_toan',
  'vi_chua_tu_nhien_an_toan',
  'da_cung_danh_lua',
] as const;

export type CanonicalMaterialTagId = (typeof CANONICAL_MATERIAL_TAGS)[number];

export const CANONICAL_GEAR_IDS = [
  'dao_gam',
  'bat_lua',
  'da_lua',
  'ca_inox',
  'day_du',
  'binh_nuoc',
  'vai_loc_tho',
  'tam_bat_nho',
  'cua_gap',
  'den_pin',
] as const;

export type CanonicalGearId = (typeof CANONICAL_GEAR_IDS)[number];

// -----------------------------------------------------------------------------
// Provenance, Warnings & Geographic Privacy Types
// -----------------------------------------------------------------------------

export interface SourceCitation {
  title: string;
  author?: string;
  url?: string;
  licenseTag: LicenseTag;
  accessedAt?: string;
}

export interface LookalikeWarning {
  nameVi: string;
  scientificName?: string;
  keyDifferencesVi: string;
  toxicitySummaryVi: string;
  referenceImageUrl?: string;
  relatedEntryId?: string;
}

export interface EntryMediaItem {
  url: string;
  part: PartType;
  captionVi: string;
  attribution: string;
  licenseTag: LicenseTag;
}

export interface IdentificationTraits {
  leafShapeVi?: string;
  stemBarkVi?: string;
  sapResinVi?: string;
  odorVi?: string;
  habitatVi?: string;
  textureVi?: string;
  tasteAndAromaVi?: string;
  culinaryPrepNoteVi?: string;
}

export interface BlurredCoordinateGrid {
  /** Snapped latitude in decimal degrees (multiple of gridSizeDegrees). */
  gridLat: number;
  /** Snapped longitude in decimal degrees (multiple of gridSizeDegrees). */
  gridLon: number;
  /** Grid step size in degrees; default 0.25 (~25-28 km). */
  gridSizeDegrees: number;
  /** Deterministic ASCII cell identifier, e.g. "grid_11p75_108p50". */
  gridCellId: string;
}

// -----------------------------------------------------------------------------
// Core Catalog & Inventory Domain Models
// -----------------------------------------------------------------------------

export interface MaterialTag {
  id: string;
  category: 'fire' | 'structure' | 'cordage' | 'water' | 'insect' | 'food_spice' | 'mineral';
  isEdibleTag: boolean;
  createdAt: string;
}

export interface MaterialTagI18n {
  tagId: string;
  locale: string;
  label: string;
  description?: string;
}

export interface LocalizedMaterialTag extends MaterialTag {
  label: string;
  description?: string;
}

export interface CatalogEntry {
  id: string;
  entryType: EntryType;
  scientificName?: string;
  commonNameVi: string;
  aliasesVi: string[];
  safetyLabel: SafetyLabel;
  /** Rule 3: true ONLY for unmistakable edible/spice whitelist items; never true for fungi. */
  edibleWhitelist: boolean;
  /** Rule 5: protected/Red Book species must show "Khong thu hai" and be excluded from active tags. */
  isProtected: boolean;
  protectedNoteVi?: string;
  descriptionVi: string;
  identificationTraits: IdentificationTraits;
  lookalikeWarnings: LookalikeWarning[];
  regionCodes: string[];
  media: EntryMediaItem[];
  status: CurationStatus;
  reviewLevel: ReviewLevel;
  reviewedBy: string | null;
  reviewedAt: string | null;
  sources: SourceCitation[];
  licenseTag: LicenseTag;
  isQuarantined: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface EntryPartStateTag {
  entryId: string;
  part: PartType;
  state: MaterialState;
  tagId: string;
  notesVi?: string;
}

export interface EntryRegionAvailability {
  entryId: string;
  regionCode: string;
  gridCellId: string;
  biome: string;
  season: SeasonCode;
  /** Normalized availability score in [0.00, 1.00]. */
  availabilityScore: number;
  observationCount: number;
  sourceType: AvailabilitySourceType;
  updatedAt: string;
}

export interface GearItem {
  id: string;
  nameVi: string;
  category: 'cutting' | 'fire' | 'water' | 'cordage' | 'shelter' | 'lighting' | 'container';
  descriptionVi?: string;
  isDefaultPreset: boolean;
}

export interface FoundMaterialRecord {
  localId: string;
  entryId: string;
  part: PartType;
  state: MaterialState;
  quantityLevel: 'low' | 'medium' | 'high';
  acquiredAt: string;
  source: 'scanner' | 'manual';
  confirmedChecklist: boolean;
  notesVi?: string;
  isActive: boolean;
}

// -----------------------------------------------------------------------------
// Recipes & Matching Engine Contracts
// -----------------------------------------------------------------------------

export interface RecipeRequiredGear {
  recipeId: string;
  gearId: string;
  isSafetyCritical: boolean;
  noteVi?: string;
}

export interface RecipeRequiredTag {
  recipeId: string;
  tagId: string;
  quantityHintVi?: string;
  isSafetyCritical: boolean;
  substituteHintVi?: string;
}

export interface RecipeStep {
  stepNumber: number;
  titleVi: string;
  instructionVi: string;
  timerSeconds?: number;
  safetyNoteVi?: string;
}

export interface Recipe {
  id: string;
  titleVi: string;
  category: RecipeCategory;
  riskLevel: RiskLevel;
  difficulty: 1 | 2 | 3;
  estimatedMinutes: number;
  summaryVi: string;
  stepsVi: RecipeStep[];
  /** Mandatory >= 3 physical verification checks when category === 'food_spice'. */
  safetyChecklistVi: string[];
  safetyWarningsVi: string[];
  requiredGear: RecipeRequiredGear[];
  requiredTags: RecipeRequiredTag[];
  status: CurationStatus;
  reviewLevel: ReviewLevel;
  reviewedBy: string | null;
  reviewedAt: string | null;
  sources: SourceCitation[];
  licenseTag: LicenseTag;
  isQuarantined: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface RecipeMatchResult {
  recipe: Recipe;
  tier: MatchTier;
  readinessRatio: number;
  missingAvailabilityAvg: number;
  easeScore: number;
  finalScore: number;
  missingGearIds: string[];
  missingTagIds: string[];
  excludedReason?: string;
  suggestionVi?: string;
}

// -----------------------------------------------------------------------------
// Smart Scanner (Vision Proxy & Phase 2 On-Device Model Harness)
// -----------------------------------------------------------------------------

export interface ScanRequest {
  imageBase64: string;
  mimeType: 'image/jpeg' | 'image/png';
  organHint?: ScanOrganHint;
  blurredGridCell?: BlurredCoordinateGrid;
  clientRegionCode?: string;
  /** Client MUST strip EXIF GPS tags and resize <= 1280px before calling proxy. */
  exifStripped: true;
  appVersion?: string;
}

export interface ScanCandidate {
  entryId?: string;
  matchedGearId?: CanonicalGearId;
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
  matchedGearId?: CanonicalGearId;
  materialCategorySlug?: string;
  foodSpiceAllowed: boolean;
  requiresFoodChecklist: boolean;
  /** Rule 4: never auto-add scanned items to inventory. */
  requiresManualPartStateSelection: true;
  warningsVi: string[];
  disclaimerVi: string;
  emergencyNumber: typeof EMERGENCY_NUMBER;
  cacheHit: boolean;
  provider: ScanProvider;
  analyzedAt: string;
}

// -----------------------------------------------------------------------------
// Field Survival Knowledge Guides (SPEC-05 & SPEC-04 companion handbook)
// -----------------------------------------------------------------------------

export interface SurvivalKnowledgeGuide {
  id: string;
  pillar:
    | 'priorities_and_emergency'
    | 'firecraft'
    | 'water_purification'
    | 'cordage_and_knots'
    | 'shelter_and_thermoregulation'
    | 'insect_and_hazard_defense'
    | 'leave_no_trace_and_ethics';
  titleVi: string;
  summaryVi: string;
  keyPrinciplesVi: string[];
  fieldWarningsVi: string[];
  relatedRecipeIds: string[];
  relatedTagIds: CanonicalMaterialTagId[];
  emergencyNumber: typeof EMERGENCY_NUMBER;
  sources: SourceCitation[];
  licenseTag: LicenseTag;
}

// -----------------------------------------------------------------------------
// Safety Reports & Phase 2 Offline Regional Packs
// -----------------------------------------------------------------------------

export interface MisidentificationReportInput {
  entryId?: string;
  scanCacheHash?: string;
  reportedIssueType:
    | 'wrong_species'
    | 'missing_lookalike'
    | 'safety_concern'
    | 'protected_species'
    | 'other';
  userNoteVi: string;
  blurredGridCellId?: string;
  /** Explicitly opt-in only; app never persists raw images by default. */
  consentToStoreImage: boolean;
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

// -----------------------------------------------------------------------------
// Hexagonal Ports (Phase 1 Online Adapters <-> Phase 2 Offline Adapters)
// -----------------------------------------------------------------------------

export interface CatalogEntryFilter {
  entryType?: EntryType;
  safetyLabel?: SafetyLabel;
  regionCode?: string;
  tagId?: string;
  searchQuery?: string;
}

export interface RecipeFilter {
  category?: RecipeCategory;
  riskLevel?: RiskLevel;
}

export interface RegionAvailabilityQuery {
  gridCellId?: string;
  regionCode?: string;
  season?: SeasonCode;
}

/**
 * Data-access port for curated catalog & availability records.
 * Implementations MUST only expose `status === 'approved'` and non-quarantined entries to end users.
 */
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
  getSurvivalGuides?(): Promise<SurvivalKnowledgeGuide[]>;
  getAvailablePacks?(): Promise<RegionalPackManifest[]>;
  submitMisidentificationReport?(
    report: MisidentificationReportInput,
  ): Promise<{ reportId: string }>;
}

/**
 * Vision recognition port for Smart Scanner.
 * Phase 1: EdgeProxyVisionAdapter (POST /functions/v1/scan-identify).
 * Phase 2: ModelHarnessVisionAdapter (on-device TFLite/ONNX/CoreML harness).
 */
export interface VisionRecognitionPort {
  readonly adapterId: string;
  readonly mode: 'online_proxy' | 'offline_model_harness';
  identify(request: ScanRequest): Promise<ScanResponse>;
  isAvailable(): Promise<boolean>;
}

// -----------------------------------------------------------------------------
// Pure Domain Implementations (Phase 1 & Phase 2 Shared)
// -----------------------------------------------------------------------------

export {
  blurCoordinatesToGrid,
  MIN_PRIVACY_GRID_SIZE_DEGREES,
} from './geo/blur-coordinates';

export {
  assertExifStripped,
  decodeBase64ToBytes,
  detectJpegExifGps,
  ExifNotStrippedError,
  type ExifGpsDetectionResult,
} from './vision/exif-guard';

export {
  RealtimeHudSmoother,
  type RealtimeHudSmootherOptions,
  type RealtimeHudState,
  type RealtimeHudStatus,
} from './vision/realtime-hud-smoother';

export {
  DEFAULT_LAN_TIER2_PORT,
  isEdgeFunctionUrl,
  normalizeTier2ServerUrl,
  type NormalizedTier2Url,
  type Tier2ServerKind,
} from './vision/tier2-url';

export {
  ACADEMIC_SCAN_DISCLAIMER_VI,
  evaluateScanSafetyGates,
  isCatalogEntryApprovedForEndUser,
  mergeTier1AndTier2Responses,
  type RawScanCandidate,
  type ScanSafetyGateInput,
  type TierMergeResult,
} from './safety/scan-safety-gates';

export {
  validateCatalogDataset,
  type SeedAuditInput,
  type SeedAuditResult,
  type SeedAuditViolation,
} from './safety/seed-validator';

export {
  InMemoryCatalogRepository,
  type InMemoryCatalogData,
} from './catalog/in-memory-catalog-repository';

export {
  isRecipeGovernanceValid,
  MATCHING_CONSTANTS,
  recommendRecipes,
  resolveActiveTags,
  type EngineFoundMaterialInput,
  type EvaluatedRecipe,
  type ExclusionReason,
  type MatchContext,
  type MissingTagSuggestion,
  type PartStateTagInput,
  type RecipeEngineRecord,
  type RecipeRequiredGearExtended,
  type RecipeRequiredTagExtended,
  type RecommendationOutput,
} from './matching/recipe-engine';

export {
  computeFillCenterViewport,
  proposeObjectRegions,
  type ProposedObjectRegion,
  type ProposeRegionsOptions,
  type VisibleViewportRect,
} from './vision/multi-object-region-proposer';

export {
  MultiObjectSpatialTracker,
  type MultiObjectFrameDetection,
  type MultiObjectTrackerOptions,
  type TrackedObjectState,
  type TrackedObjectStatus,
} from './vision/multi-object-tracker';

export {
  ALL_CURATED_RECIPES,
  BUSHCRAFT_RECIPES_SEED,
  CULINARY_RECIPES_SEED,
  CURATED_CATALOG_ENTRIES,
  CURATED_ENTRY_PART_STATE_TAGS,
  CURATED_REGION_AVAILABILITY,
  GEAR_ITEMS_SEED,
  MATERIAL_TAG_I18N_SEED,
  MATERIAL_TAGS_SEED,
  SURVIVAL_KNOWLEDGE_GUIDES,
} from './data/index';
