import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  MATCHING_CONSTANTS,
  RANKING_WEIGHTS,
  SAFETY_THRESHOLDS,
  recommendRecipes,
  resolveActiveTags,
  type CatalogEntry,
  type EngineFoundMaterialInput,
  type EntryRegionAvailability,
  type PartStateTagInput,
  type RecipeEngineRecord,
} from '../index';

const TS = '2026-12-19T12:00:00Z';

function makeEntry(
  overrides: Partial<CatalogEntry> & Pick<CatalogEntry, 'id' | 'commonNameVi'>,
): CatalogEntry {
  return {
    entryType: 'plant',
    scientificName: 'Exampleus sp.',
    aliasesVi: [],
    safetyLabel: 'craft_only',
    edibleWhitelist: false,
    isProtected: false,
    descriptionVi: 'Mô tả',
    identificationTraits: { leafShapeVi: 'Lá bầu dục' },
    lookalikeWarnings: [
      {
        nameVi: 'Loài tương đồng',
        keyDifferencesVi: 'Khác mép lá',
        toxicitySummaryVi: 'Cần xác minh',
      },
    ],
    regionCodes: ['dong_nam_bo', 'tay_nguyen'],
    media: [],
    status: 'approved',
    reviewLevel: 'peer_reviewed',
    reviewedBy: 'app-sinhton-team',
    reviewedAt: TS,
    sources: [
      { title: 'Nguồn 1', licenseTag: 'academic-only' },
      { title: 'Nguồn 2', licenseTag: 'CC0' },
    ],
    licenseTag: 'self-authored',
    isQuarantined: false,
    createdAt: TS,
    updatedAt: TS,
    ...overrides,
  };
}

function makeRecipe(
  overrides: Partial<RecipeEngineRecord> & Pick<RecipeEngineRecord, 'id' | 'titleVi'>,
): RecipeEngineRecord {
  return {
    category: 'bushcraft_utility',
    riskLevel: 'low',
    difficulty: 1,
    estimatedMinutes: 10,
    summaryVi: 'Tóm tắt công thức',
    stepsVi: [{ stepNumber: 1, titleVi: 'Bước 1', instructionVi: 'Thực hiện bước 1.' }],
    safetyChecklistVi: [],
    safetyWarningsVi: [],
    requiredGear: [],
    requiredTags: [],
    status: 'approved',
    reviewLevel: 'peer_reviewed',
    reviewedBy: 'app-sinhton-team',
    reviewedAt: TS,
    sources: [
      { title: 'Nguồn A', licenseTag: 'self-authored' },
      { title: 'Nguồn B', licenseTag: 'CC-BY' },
    ],
    licenseTag: 'self-authored',
    isQuarantined: false,
    createdAt: TS,
    updatedAt: TS,
    ...overrides,
  };
}

function makeFound(
  overrides: Partial<EngineFoundMaterialInput> & Pick<EngineFoundMaterialInput, 'entryId' | 'part' | 'state'>,
): EngineFoundMaterialInput {
  return {
    localId: `mat_${overrides.entryId}`,
    quantityLevel: 'medium',
    acquiredAt: TS,
    source: 'manual',
    confidence: null,
    confirmedChecklist: false,
    userConfirmedTraits: true,
    lifecycleStatus: 'active',
    isActive: true,
    ...overrides,
  };
}

const ENTRIES = new Map<string, CatalogEntry>([
  ['tram_gio', makeEntry({ id: 'tram_gio', commonNameVi: 'Tràm gió' })],
  ['co_lau', makeEntry({ id: 'co_lau', commonNameVi: 'Cỏ lau' })],
  ['dua_kho', makeEntry({ id: 'dua_kho', commonNameVi: 'Dừa khô' })],
  ['co_tranh', makeEntry({ id: 'co_tranh', commonNameVi: 'Cỏ tranh' })],
  ['thong_ba_la', makeEntry({ id: 'thong_ba_la', commonNameVi: 'Thông ba lá' })],
  ['tre_gai', makeEntry({ id: 'tre_gai', commonNameVi: 'Tre gai' })],
  ['cat_soi_suoi', makeEntry({ id: 'cat_soi_suoi', commonNameVi: 'Cát sỏi suối', entryType: 'natural_material' })],
  ['than_cui_rung', makeEntry({ id: 'than_cui_rung', commonNameVi: 'Than củi rừng', entryType: 'natural_material' })],
  [
    'sa_chanh',
    makeEntry({
      id: 'sa_chanh',
      commonNameVi: 'Sả chanh',
      safetyLabel: 'safe_whitelist',
      edibleWhitelist: true,
    }),
  ],
  [
    'nam_rung',
    makeEntry({
      id: 'nam_rung',
      commonNameVi: 'Nấm rừng giả định',
      entryType: 'fungi',
      safetyLabel: 'prohibited_fungi',
    }),
  ],
  [
    'loai_bao_ton',
    makeEntry({
      id: 'loai_bao_ton',
      commonNameVi: 'Loài bảo tồn',
      isProtected: true,
      protectedNoteVi: 'Không thu hái — Loài Sách đỏ.',
    }),
  ],
  [
    'cay_doc',
    makeEntry({
      id: 'cay_doc',
      commonNameVi: 'Cây độc',
      safetyLabel: 'toxic',
    }),
  ],
  [
    'cay_cach_ly',
    makeEntry({
      id: 'cay_cach_ly',
      commonNameVi: 'Cây cách ly',
      isQuarantined: true,
    }),
  ],
]);

const PART_TAGS: PartStateTagInput[] = [
  { entryId: 'tram_gio', part: 'bark', state: 'dry', tagId: 'xo_kho_de_chay', displayPhraseVi: 'Vỏ tràm gió (khô)' },
  { entryId: 'co_lau', part: 'flower', state: 'dry', tagId: 'xo_kho_de_chay', displayPhraseVi: 'Bông cỏ lau (khô)' },
  { entryId: 'dua_kho', part: 'fiber_husk', state: 'dry', tagId: 'xo_kho_de_chay', displayPhraseVi: 'Xơ dừa (khô)' },
  { entryId: 'co_tranh', part: 'leaf', state: 'dry', tagId: 'xo_kho_de_chay', displayPhraseVi: 'Lá cỏ tranh (khô)' },
  { entryId: 'loai_bao_ton', part: 'bark', state: 'dry', tagId: 'xo_kho_de_chay', displayPhraseVi: 'Vỏ loài bảo tồn (khô)' },
  { entryId: 'nam_rung', part: 'whole_material', state: 'dry', tagId: 'xo_kho_de_chay', displayPhraseVi: 'Nấm rừng' },
  { entryId: 'cay_doc', part: 'bark', state: 'dry', tagId: 'xo_kho_de_chay', displayPhraseVi: 'Vỏ cây độc' },
  { entryId: 'cay_cach_ly', part: 'bark', state: 'dry', tagId: 'xo_kho_de_chay', displayPhraseVi: 'Vỏ cây cách ly' },
  { entryId: 'thong_ba_la', part: 'resin_sap', state: 'raw', tagId: 'nhua_bat_lua', displayPhraseVi: 'Nhựa thông ba lá' },
  { entryId: 'thong_ba_la', part: 'wood_culm', state: 'dry', tagId: 'go_kho_nhom_lua', displayPhraseVi: 'Gỗ thông khô' },
  { entryId: 'tre_gai', part: 'wood_culm', state: 'dry', tagId: 'ong_tre_nua', displayPhraseVi: 'Ống tre khô' },
  { entryId: 'cat_soi_suoi', part: 'whole_material', state: 'raw', tagId: 'cat_soi_loc_tho', displayPhraseVi: 'Cát sỏi suối' },
  { entryId: 'than_cui_rung', part: 'whole_material', state: 'dry', tagId: 'than_hoat_tinh_loc', displayPhraseVi: 'Than củi sạch' },
  { entryId: 'sa_chanh', part: 'stem', state: 'fresh', tagId: 'gia_vi_thom_an_toan', displayPhraseVi: 'Thân sả tươi' },
  { entryId: 'sa_chanh', part: 'leaf', state: 'fresh', tagId: 'tinh_dau_xua_con_trung', displayPhraseVi: 'Lá sả tươi' },
];

const TAG_LABELS = new Map<string, string>([
  ['xo_kho_de_chay', 'Xơ khô dễ cháy'],
  ['nhua_bat_lua', 'Nhựa bắt lửa'],
  ['go_kho_nhom_lua', 'Gỗ khô nhóm lửa'],
  ['ong_tre_nua', 'Ống tre / nứa'],
  ['cat_soi_loc_tho', 'Cát sỏi lọc thô'],
  ['than_hoat_tinh_loc', 'Than hoạt tính lọc'],
  ['gia_vi_thom_an_toan', 'Gia vị thơm an toàn'],
  ['tinh_dau_xua_con_trung', 'Tinh dầu xua côn trùng'],
  ['day_leo_deo', 'Dây leo dẻo'],
]);

const BASE_AVAIL: EntryRegionAvailability[] = [
  { entryId: 'loai_bao_ton', regionCode: 'dong_nam_bo', gridCellId: 'r', biome: 'forest', season: 'dry', availabilityScore: 0.95, observationCount: 5, sourceType: 'curated_baseline', updatedAt: TS },
  { entryId: 'nam_rung', regionCode: 'dong_nam_bo', gridCellId: 'r', biome: 'forest', season: 'dry', availabilityScore: 0.99, observationCount: 5, sourceType: 'curated_baseline', updatedAt: TS },
  { entryId: 'cay_doc', regionCode: 'dong_nam_bo', gridCellId: 'r', biome: 'forest', season: 'dry', availabilityScore: 0.99, observationCount: 5, sourceType: 'curated_baseline', updatedAt: TS },
  { entryId: 'cay_cach_ly', regionCode: 'dong_nam_bo', gridCellId: 'r', biome: 'forest', season: 'dry', availabilityScore: 0.99, observationCount: 5, sourceType: 'curated_baseline', updatedAt: TS },
  { entryId: 'tram_gio', regionCode: 'dong_nam_bo', gridCellId: 'r', biome: 'wetland', season: 'dry', availabilityScore: 0.86, observationCount: 10, sourceType: 'curated_baseline', updatedAt: TS },
  { entryId: 'co_lau', regionCode: 'dong_nam_bo', gridCellId: 'r', biome: 'grassland', season: 'dry', availabilityScore: 0.78, observationCount: 10, sourceType: 'curated_baseline', updatedAt: TS },
  { entryId: 'dua_kho', regionCode: 'dong_nam_bo', gridCellId: 'r', biome: 'coastal', season: 'all', availabilityScore: 0.72, observationCount: 10, sourceType: 'curated_baseline', updatedAt: TS },
  { entryId: 'co_tranh', regionCode: 'dong_nam_bo', gridCellId: 'r', biome: 'grassland', season: 'dry', availabilityScore: 0.55, observationCount: 10, sourceType: 'curated_baseline', updatedAt: TS },
  { entryId: 'than_cui_rung', regionCode: 'tay_nguyen', gridCellId: 'r', biome: 'forest', season: 'wet', availabilityScore: 0.75, observationCount: 10, sourceType: 'curated_baseline', updatedAt: TS },
];

describe('recipe-engine constants parity', () => {
  it('stays 100% aligned with SAFETY_THRESHOLDS and RANKING_WEIGHTS', () => {
    assert.equal(MATCHING_CONSTANTS.CRAFT_MIN_CONFIDENCE, SAFETY_THRESHOLDS.CRAFT_MATCH_MIN);
    assert.equal(MATCHING_CONSTANTS.FOOD_MIN_CONFIDENCE, SAFETY_THRESHOLDS.FOOD_SPICE_MATCH_MIN);
    assert.equal(MATCHING_CONSTANTS.NEAR_MATCH_MAX_MISSING, SAFETY_THRESHOLDS.NEAR_MATCH_MAX_MISSING_TAGS);
    assert.equal(MATCHING_CONSTANTS.MIN_NEAR_MATCH_AVAILABILITY, SAFETY_THRESHOLDS.NEAR_MATCH_AVAILABILITY_MIN);
    assert.equal(MATCHING_CONSTANTS.DEMO_MIN_SOURCES, SAFETY_THRESHOLDS.DEMO_MIN_SOURCES);
    assert.equal(MATCHING_CONSTANTS.FOOD_SPICE_CHECKLIST_MIN_STEPS, SAFETY_THRESHOLDS.FOOD_SPICE_CHECKLIST_MIN_STEPS);
    assert.equal(MATCHING_CONSTANTS.WEIGHT_READINESS, RANKING_WEIGHTS.READINESS);
    assert.equal(MATCHING_CONSTANTS.WEIGHT_AVAILABILITY, RANKING_WEIGHTS.MISSING_AVAILABILITY);
    assert.equal(MATCHING_CONSTANTS.WEIGHT_EASE, RANKING_WEIGHTS.EASE);
  });
});

describe('resolveActiveTags', () => {
  it('blocks fungi, protected, toxic, quarantined, unconfirmed, consumed, and low-confidence records', () => {
    const mats: EngineFoundMaterialInput[] = [
      makeFound({ entryId: 'nam_rung', part: 'whole_material', state: 'dry', confidence: 0.99, confirmedChecklist: true }),
      makeFound({ entryId: 'loai_bao_ton', part: 'bark', state: 'dry', confidence: 0.99, confirmedChecklist: true }),
      makeFound({ entryId: 'cay_doc', part: 'bark', state: 'dry', confidence: 0.99, confirmedChecklist: true }),
      makeFound({ entryId: 'cay_cach_ly', part: 'bark', state: 'dry', confidence: 0.99, confirmedChecklist: true }),
      makeFound({ entryId: 'tram_gio', part: 'bark', state: 'dry', source: 'scanner', confidence: 0.6499 }),
      makeFound({ entryId: 'co_lau', part: 'flower', state: 'dry', userConfirmedTraits: false }),
      makeFound({ entryId: 'dua_kho', part: 'fiber_husk', state: 'dry', lifecycleStatus: 'consumed' }),
    ];
    const resolved = resolveActiveTags(mats, ENTRIES, PART_TAGS);
    assert.equal(resolved.activeCraftTags.size, 0);
    assert.equal(resolved.activeEdibleTags.size, 0);
  });

  it('separates craft (0.65) and food_spice whitelist (0.85 + confirmedChecklist)', () => {
    const r074 = resolveActiveTags(
      [makeFound({ entryId: 'sa_chanh', part: 'stem', state: 'fresh', source: 'scanner', confidence: 0.74, confirmedChecklist: true })],
      ENTRIES,
      PART_TAGS,
    );
    assert.ok(r074.activeCraftTags.has('gia_vi_thom_an_toan'));
    assert.equal(r074.activeEdibleTags.has('gia_vi_thom_an_toan'), false);

    const rNoChecklist = resolveActiveTags(
      [makeFound({ entryId: 'sa_chanh', part: 'stem', state: 'fresh', source: 'manual', confirmedChecklist: false })],
      ENTRIES,
      PART_TAGS,
    );
    assert.ok(rNoChecklist.activeCraftTags.has('gia_vi_thom_an_toan'));
    assert.equal(rNoChecklist.activeEdibleTags.has('gia_vi_thom_an_toan'), false);

    const r085 = resolveActiveTags(
      [makeFound({ entryId: 'sa_chanh', part: 'stem', state: 'fresh', source: 'scanner', confidence: 0.85, confirmedChecklist: true })],
      ENTRIES,
      PART_TAGS,
    );
    assert.ok(r085.activeEdibleTags.has('gia_vi_thom_an_toan'));
  });
});

describe('recommendRecipes (SPEC-04 worked traces & invariants)', () => {
  it('computes Worked Trace (a) READY_NOW = 1.0000 and (b) NEAR_MATCH = 0.8247 with protected/fungi excluded from hints', () => {
    const traceA = makeRecipe({
      id: 'bui_nhui_chong_am',
      titleVi: 'Bùi nhùi nhóm lửa chống ẩm',
      difficulty: 1,
      requiredGear: [
        { recipeId: 'bui_nhui_chong_am', gearId: 'bat_lua', isSafetyCritical: true, altGroup: 'igniter' },
        { recipeId: 'bui_nhui_chong_am', gearId: 'da_lua', isSafetyCritical: true, altGroup: 'igniter' },
        { recipeId: 'bui_nhui_chong_am', gearId: 'dao_gam', isSafetyCritical: false },
      ],
      requiredTags: [
        { recipeId: 'bui_nhui_chong_am', tagId: 'xo_kho_de_chay', isSafetyCritical: false },
        { recipeId: 'bui_nhui_chong_am', tagId: 'nhua_bat_lua', isSafetyCritical: false },
      ],
    });

    const traceB = makeRecipe({
      id: 'bo_duoc_nhom_lua_nhua',
      titleVi: 'Bó đuốc nhóm lửa từ gỗ khô & nhựa',
      riskLevel: 'medium',
      difficulty: 2,
      estimatedMinutes: 20,
      requiredGear: [
        { recipeId: 'bo_duoc_nhom_lua_nhua', gearId: 'bat_lua', isSafetyCritical: true, altGroup: 'igniter' },
        { recipeId: 'bo_duoc_nhom_lua_nhua', gearId: 'da_lua', isSafetyCritical: true, altGroup: 'igniter' },
        { recipeId: 'bo_duoc_nhom_lua_nhua', gearId: 'dao_gam', isSafetyCritical: false },
        { recipeId: 'bo_duoc_nhom_lua_nhua', gearId: 'day_du', isSafetyCritical: false },
      ],
      requiredTags: [
        { recipeId: 'bo_duoc_nhom_lua_nhua', tagId: 'go_kho_nhom_lua', isSafetyCritical: false },
        { recipeId: 'bo_duoc_nhom_lua_nhua', tagId: 'nhua_bat_lua', isSafetyCritical: false },
        { recipeId: 'bo_duoc_nhom_lua_nhua', tagId: 'xo_kho_de_chay', isSafetyCritical: false },
      ],
    });

    const resA = recommendRecipes({
      recipes: [traceA],
      heldGearIds: new Set(['dao_gam', 'bat_lua', 'binh_nuoc']),
      foundMaterials: [
        makeFound({ entryId: 'tram_gio', part: 'bark', state: 'dry', source: 'scanner', confidence: 0.78 }),
        makeFound({ entryId: 'thong_ba_la', part: 'resin_sap', state: 'raw', source: 'scanner', confidence: 0.81 }),
      ],
      entriesById: ENTRIES,
      partStateTags: PART_TAGS,
      tagLabelsById: TAG_LABELS,
      availability: BASE_AVAIL,
      regionCode: 'dong_nam_bo',
      season: 'dry',
    });
    assert.equal(resA.readyNow.length, 1);
    assert.equal(resA.readyNow[0]!.finalScore, 1.0);
    assert.equal(resA.readyNow[0]!.suggestionVi, 'Đủ nguyên liệu và dụng cụ — sẵn sàng thực hiện.');

    const resB = recommendRecipes({
      recipes: [traceB],
      heldGearIds: new Set(['dao_gam', 'da_lua', 'day_du']),
      foundMaterials: [
        makeFound({ entryId: 'thong_ba_la', part: 'wood_culm', state: 'dry', source: 'manual' }),
        makeFound({ entryId: 'thong_ba_la', part: 'resin_sap', state: 'raw', source: 'scanner', confidence: 0.74 }),
      ],
      entriesById: ENTRIES,
      partStateTags: PART_TAGS,
      tagLabelsById: TAG_LABELS,
      availability: BASE_AVAIL,
      regionCode: 'dong_nam_bo',
      season: 'dry',
    });
    assert.equal(resB.nearMatch.length, 1);
    assert.equal(resB.nearMatch[0]!.finalScore, 0.8247);
    assert.equal(
      resB.nearMatch[0]!.suggestionVi,
      'Bạn chỉ cần tìm thêm [Xơ khô dễ cháy] — gợi ý: Vỏ tràm gió (khô), Bông cỏ lau (khô), Xơ dừa (khô)',
    );
    const suggestedIds = resB.nearMatch[0]!.missingSuggestions[0]!.candidates.map((c) => c.entryId);
    assert.deepEqual(suggestedIds, ['tram_gio', 'co_lau', 'dua_kho']);
  });

  it('enforces Rule 6 exclusion on high-risk and food_spice recipes missing safety-critical items', () => {
    const waterFilter = makeRecipe({
      id: 'bo_loc_nuoc_tho_da_tang',
      titleVi: 'Bộ lọc nước thô đa tầng khẩn cấp',
      riskLevel: 'high',
      difficulty: 3,
      estimatedMinutes: 45,
      safetyChecklistVi: ['Có nguồn lửa đun sôi', 'Tránh nước ô nhiễm hoá chất', 'Đun sôi >= 3 phút'],
      requiredGear: [
        { recipeId: 'bo_loc_nuoc_tho_da_tang', gearId: 'ca_inox', isSafetyCritical: true },
        { recipeId: 'bo_loc_nuoc_tho_da_tang', gearId: 'bat_lua', isSafetyCritical: true, altGroup: 'igniter' },
        { recipeId: 'bo_loc_nuoc_tho_da_tang', gearId: 'vai_loc_tho', isSafetyCritical: false },
        { recipeId: 'bo_loc_nuoc_tho_da_tang', gearId: 'binh_nuoc', isSafetyCritical: false },
      ],
      requiredTags: [
        { recipeId: 'bo_loc_nuoc_tho_da_tang', tagId: 'ong_tre_nua', isSafetyCritical: false },
        { recipeId: 'bo_loc_nuoc_tho_da_tang', tagId: 'cat_soi_loc_tho', isSafetyCritical: false },
        { recipeId: 'bo_loc_nuoc_tho_da_tang', tagId: 'than_hoat_tinh_loc', isSafetyCritical: true },
      ],
    });

    const spiceTea = makeRecipe({
      id: 'tra_thao_moc_sa_rung',
      titleVi: 'Trà thảo mộc sả chanh',
      category: 'food_spice',
      riskLevel: 'medium',
      difficulty: 1,
      estimatedMinutes: 15,
      safetyChecklistVi: ['Kiểm tra mùi chanh đặc trưng', 'Không có nhựa trắng', 'Rửa sạch đun sôi'],
      requiredGear: [{ recipeId: 'tra_thao_moc_sa_rung', gearId: 'ca_inox', isSafetyCritical: true }],
      requiredTags: [{ recipeId: 'tra_thao_moc_sa_rung', tagId: 'gia_vi_thom_an_toan', isSafetyCritical: true }],
    });

    const out = recommendRecipes({
      recipes: [waterFilter, spiceTea],
      heldGearIds: new Set(['ca_inox', 'bat_lua', 'vai_loc_tho', 'binh_nuoc']),
      foundMaterials: [
        makeFound({ entryId: 'tre_gai', part: 'wood_culm', state: 'dry' }),
        makeFound({ entryId: 'cat_soi_suoi', part: 'whole_material', state: 'raw' }),
        makeFound({ entryId: 'sa_chanh', part: 'stem', state: 'fresh', source: 'scanner', confidence: 0.74, confirmedChecklist: true }),
      ],
      entriesById: ENTRIES,
      partStateTags: PART_TAGS,
      tagLabelsById: TAG_LABELS,
      availability: BASE_AVAIL,
      regionCode: 'tay_nguyen',
      season: 'wet',
    });

    assert.equal(out.readyNow.length, 0);
    assert.equal(out.nearMatch.length, 0);
    assert.equal(out.excluded.length, 2);
    assert.ok(out.excluded[0]!.exclusionReasons.includes('MISSING_SAFETY_CRITICAL_TAG'));
    assert.ok(out.excluded[1]!.exclusionReasons.includes('MISSING_SAFETY_CRITICAL_TAG'));
  });

  it('enforces regional availability threshold 0.3999 vs 0.4000, unapproved/quarantined filtering, and tie-breaking', () => {
    const missingOne = makeRecipe({
      id: 'b_low_risk_fast',
      titleVi: 'Công thức A',
      requiredTags: [{ recipeId: 'b_low_risk_fast', tagId: 'xo_kho_de_chay', isSafetyCritical: false }],
    });
    const outBelow = recommendRecipes({
      recipes: [missingOne],
      heldGearIds: new Set(),
      foundMaterials: [],
      entriesById: ENTRIES,
      partStateTags: PART_TAGS,
      tagLabelsById: TAG_LABELS,
      availability: [
        { entryId: 'tram_gio', regionCode: 'tay_nguyen', gridCellId: 'r', biome: 'forest', season: 'dry', availabilityScore: 0.3999, observationCount: 1, sourceType: 'curated_baseline', updatedAt: TS },
      ],
      regionCode: 'tay_nguyen',
      season: 'dry',
    });
    assert.equal(outBelow.nearMatch.length, 0);
    assert.equal(outBelow.excluded[0]!.excludedReason, 'LOW_REGIONAL_AVAILABILITY');

    const outAt = recommendRecipes({
      recipes: [missingOne],
      heldGearIds: new Set(),
      foundMaterials: [],
      entriesById: ENTRIES,
      partStateTags: PART_TAGS,
      tagLabelsById: TAG_LABELS,
      availability: [
        { entryId: 'tram_gio', regionCode: 'tay_nguyen', gridCellId: 'r', biome: 'forest', season: 'dry', availabilityScore: 0.4, observationCount: 1, sourceType: 'curated_baseline', updatedAt: TS },
      ],
      regionCode: 'tay_nguyen',
      season: 'dry',
    });
    assert.equal(outAt.nearMatch.length, 1);

    // Tier precedence + tie-breakers + governance filtering
    const readyHard = makeRecipe({ id: 'hard_ready', titleVi: 'Khó đủ', difficulty: 3, estimatedMinutes: 40 });
    const nearEasy = makeRecipe({
      id: 'easy_near',
      titleVi: 'Dễ thiếu',
      difficulty: 1,
      requiredTags: [
        ...Array.from({ length: 9 }, () => ({ recipeId: 'easy_near', tagId: 'nhua_bat_lua', isSafetyCritical: false })),
        { recipeId: 'easy_near', tagId: 'xo_kho_de_chay', isSafetyCritical: false },
      ],
    });
    const draftR = makeRecipe({ id: 'draft_r', titleVi: 'Nháp', status: 'draft' });
    const quarR = makeRecipe({ id: 'quar_r', titleVi: 'Cách ly', isQuarantined: true });
    const lowSrc = makeRecipe({
      id: 'low_src',
      titleVi: 'Thiếu nguồn',
      sources: [{ title: 'Only 1', licenseTag: 'self-authored' }],
    });
    const tieHighRisk = makeRecipe({ id: 'tie_high', titleVi: 'Cao', riskLevel: 'high', difficulty: 1, estimatedMinutes: 5, safetyChecklistVi: ['1', '2', '3'] });
    const tieLowSlow = makeRecipe({ id: 'tie_low_slow', titleVi: 'Chậm', riskLevel: 'low', difficulty: 1, estimatedMinutes: 30 });
    const tieLowFast = makeRecipe({ id: 'tie_low_fast', titleVi: 'Nhanh', riskLevel: 'low', difficulty: 1, estimatedMinutes: 5 });

    const outOrder = recommendRecipes({
      recipes: [draftR, quarR, lowSrc, nearEasy, tieHighRisk, tieLowSlow, tieLowFast, readyHard],
      heldGearIds: new Set(),
      foundMaterials: [makeFound({ entryId: 'thong_ba_la', part: 'resin_sap', state: 'raw' })],
      entriesById: ENTRIES,
      partStateTags: PART_TAGS,
      tagLabelsById: TAG_LABELS,
      availability: BASE_AVAIL,
      regionCode: 'dong_nam_bo',
      season: 'dry',
    });

    assert.deepEqual(
      outOrder.readyNow.map((x) => x.recipe.id),
      ['tie_low_fast', 'tie_low_slow', 'tie_high', 'hard_ready'],
    );
    assert.deepEqual(outOrder.nearMatch.map((x) => x.recipe.id), ['easy_near']);
    assert.equal(outOrder.excluded.length, 3);
    assert.ok(outOrder.excluded.some((x) => x.excludedReason === 'UNAPPROVED_RECIPE'));
    assert.ok(outOrder.excluded.some((x) => x.excludedReason === 'QUARANTINED_RECIPE'));
    assert.ok(outOrder.excluded.some((x) => x.excludedReason === 'INVALID_REVIEW_METADATA'));
  });

  it('resolves non-edible helper tags (ong_tre_nua) from activeCraftTags on food_spice recipes while strictly gating edible tags', () => {
    const comLam = makeRecipe({
      id: 'com_lam_test',
      titleVi: 'Cơm lam gia vị rừng',
      category: 'food_spice',
      riskLevel: 'medium',
      safetyChecklistVi: ['1', '2', '3'],
      requiredGear: [{ recipeId: 'com_lam_test', gearId: 'bat_lua', isSafetyCritical: true }],
      requiredTags: [
        { recipeId: 'com_lam_test', tagId: 'gia_vi_thom_an_toan', isSafetyCritical: true },
        { recipeId: 'com_lam_test', tagId: 'ong_tre_nua', isSafetyCritical: false },
      ],
    });

    const ready = recommendRecipes({
      recipes: [comLam],
      heldGearIds: new Set(['bat_lua']),
      foundMaterials: [
        makeFound({ entryId: 'sa_chanh', part: 'stem', state: 'fresh', source: 'scanner', confidence: 0.9, confirmedChecklist: true }),
        makeFound({ entryId: 'tre_gai', part: 'wood_culm', state: 'dry', source: 'manual' }),
      ],
      entriesById: ENTRIES,
      partStateTags: PART_TAGS,
      tagLabelsById: TAG_LABELS,
      availability: BASE_AVAIL,
      regionCode: 'dong_nam_bo',
      season: 'dry',
    });
    assert.equal(ready.readyNow.length, 1);

    const blockedLowConfSpice = recommendRecipes({
      recipes: [comLam],
      heldGearIds: new Set(['bat_lua']),
      foundMaterials: [
        makeFound({ entryId: 'sa_chanh', part: 'stem', state: 'fresh', source: 'scanner', confidence: 0.75, confirmedChecklist: true }),
        makeFound({ entryId: 'tre_gai', part: 'wood_culm', state: 'dry', source: 'manual' }),
      ],
      entriesById: ENTRIES,
      partStateTags: PART_TAGS,
      tagLabelsById: TAG_LABELS,
      availability: BASE_AVAIL,
      regionCode: 'dong_nam_bo',
      season: 'dry',
    });
    assert.equal(blockedLowConfSpice.readyNow.length, 0);
    assert.equal(blockedLowConfSpice.nearMatch.length, 0);
    assert.ok(blockedLowConfSpice.excluded[0]!.exclusionReasons.includes('MISSING_SAFETY_CRITICAL_TAG'));
  });
});
