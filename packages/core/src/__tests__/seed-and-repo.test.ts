import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { validateCatalogDataset } from '../safety/seed-validator';
import { InMemoryCatalogRepository } from '../catalog/in-memory-catalog-repository';
import type { CatalogEntry, EntryPartStateTag, GearItem, MaterialTag, MaterialTagI18n } from '../index';

const SAMPLE_TAGS: MaterialTag[] = [
  { id: 'xo_kho_de_chay', category: 'fire', isEdibleTag: false, createdAt: '2026-12-19T00:00:00Z' },
  { id: 'gia_vi_thom_an_toan', category: 'food_spice', isEdibleTag: true, createdAt: '2026-12-19T00:00:00Z' },
];

const SAMPLE_I18N: MaterialTagI18n[] = [
  { tagId: 'xo_kho_de_chay', locale: 'vi', label: 'Xơ khô dễ cháy' },
  { tagId: 'gia_vi_thom_an_toan', locale: 'vi', label: 'Gia vị thơm an toàn' },
];

const SAMPLE_GEAR: GearItem[] = [
  { id: 'dao_gam', nameVi: 'Dao găm', category: 'cutting', isDefaultPreset: true },
];

const BASE_ENTRY: CatalogEntry = {
  id: 'melaleuca_cajuputi',
  entryType: 'plant',
  scientificName: 'Melaleuca cajuputi',
  commonNameVi: 'Tràm gió',
  aliasesVi: ['Tràm'],
  safetyLabel: 'craft_only',
  edibleWhitelist: false,
  isProtected: false,
  descriptionVi: 'Cây gỗ nhỏ phổ biến',
  identificationTraits: { stemBarkVi: 'Vỏ xốp nhiều lớp' },
  lookalikeWarnings: [],
  regionCodes: ['dong_nam_bo'],
  media: [],
  status: 'approved',
  reviewLevel: 'peer_reviewed',
  reviewedBy: 'team',
  reviewedAt: '2026-12-19T12:00:00Z',
  sources: [
    { title: 'Sách 1', licenseTag: 'academic-only' },
    { title: 'GBIF', licenseTag: 'CC0' },
  ],
  licenseTag: 'academic-only',
  isQuarantined: false,
  createdAt: '2026-12-19T12:00:00Z',
  updatedAt: '2026-12-19T12:00:00Z',
};

describe('validateCatalogDataset', () => {
  it('passes a clean dataset', () => {
    const res = validateCatalogDataset({
      catalogEntries: [BASE_ENTRY],
      entryPartStateTags: [
        { entryId: 'melaleuca_cajuputi', part: 'bark', state: 'dry', tagId: 'xo_kho_de_chay' },
      ],
      materialTags: SAMPLE_TAGS,
      materialTagsI18n: SAMPLE_I18N,
      gearItems: SAMPLE_GEAR,
    });
    assert.equal(res.ok, true);
    assert.equal(res.violations.length, 0);
  });

  it('catches fungi whitelist, missing sources, toxic active tags, and protected note violations', () => {
    const badEntries: CatalogEntry[] = [
      {
        ...BASE_ENTRY,
        id: 'Bad-Id',
        entryType: 'fungi',
        safetyLabel: 'prohibited_fungi',
        edibleWhitelist: true,
        sources: [{ title: 'Only 1', licenseTag: 'CC0' }],
        lookalikeWarnings: [],
      },
      {
        ...BASE_ENTRY,
        id: 'protected_tree',
        isProtected: true,
        protectedNoteVi: 'Cần bảo tồn',
      },
    ];
    const badTags: EntryPartStateTag[] = [
      { entryId: 'Bad-Id', part: 'whole_material', state: 'raw', tagId: 'xo_kho_de_chay' },
      { entryId: 'protected_tree', part: 'bark', state: 'dry', tagId: 'gia_vi_thom_an_toan' },
    ];
    const res = validateCatalogDataset({
      catalogEntries: badEntries,
      entryPartStateTags: badTags,
      materialTags: SAMPLE_TAGS,
      materialTagsI18n: SAMPLE_I18N,
      gearItems: SAMPLE_GEAR,
    });
    assert.equal(res.ok, false);
    const codes = new Set(res.violations.map((v) => v.code));
    assert.ok(codes.has('ENTRY_ID_FORMAT'));
    assert.ok(codes.has('FUNGI_WHITELIST_FORBIDDEN'));
    assert.ok(codes.has('APPROVED_MIN_SOURCES'));
    assert.ok(codes.has('LOOKALIKE_WARNING_MISSING'));
    assert.ok(codes.has('PROTECTED_NOTE_MISSING'));
    assert.ok(codes.has('FORBIDDEN_ACTIVE_TAG'));
    assert.ok(codes.has('EDIBLE_TAG_ON_NON_WHITELIST'));
  });

  it('validates MIT/Apache-2.0 license tags, recipes, regionAvailability, and survivalGuides invariants', () => {
    const res = validateCatalogDataset({
      catalogEntries: [
        { ...BASE_ENTRY, licenseTag: 'MIT' },
        { ...BASE_ENTRY, id: 'protected_tree', isProtected: true, protectedNoteVi: 'Không thu hái' },
      ],
      entryPartStateTags: [],
      materialTags: SAMPLE_TAGS,
      materialTagsI18n: SAMPLE_I18N,
      gearItems: SAMPLE_GEAR,
      recipes: [
        {
          id: 'bad_food',
          titleVi: 'Gia vị thiếu checklist',
          category: 'food_spice',
          riskLevel: 'medium',
          difficulty: 1,
          estimatedMinutes: 10,
          summaryVi: 'Test',
          stepsVi: [{ stepNumber: 1, titleVi: 'B1', instructionVi: 'Làm.' }],
          safetyChecklistVi: ['Chỉ 1 bước'],
          safetyWarningsVi: [],
          requiredGear: [{ recipeId: 'wrong_id', gearId: 'not_real_gear', isSafetyCritical: true }],
          requiredTags: [{ recipeId: 'bad_food', tagId: 'gia_vi_thom_an_toan', isSafetyCritical: false }],
          status: 'approved',
          reviewLevel: 'peer_reviewed',
          reviewedBy: 'team',
          reviewedAt: '2026-12-19T12:00:00Z',
          sources: [{ title: '1 source only', licenseTag: 'Apache-2.0' }],
          licenseTag: 'MIT',
          isQuarantined: false,
          createdAt: '2026-12-19T12:00:00Z',
          updatedAt: '2026-12-19T12:00:00Z',
        },
      ],
      regionAvailability: [
        {
          entryId: 'protected_tree',
          regionCode: 'tay_nguyen',
          gridCellId: 'grid_11p75_108p25',
          biome: 'forest',
          season: 'all',
          availabilityScore: 0.8,
          observationCount: 0,
          sourceType: 'curated_baseline',
          updatedAt: '2026-12-19T12:00:00Z',
        },
      ],
      survivalGuides: [
        {
          id: 'bad_guide',
          pillar: 'firecraft',
          titleVi: 'Cẩm nang lỗi',
          summaryVi: 'Tóm tắt',
          keyPrinciplesVi: ['P1'],
          fieldWarningsVi: ['W1'],
          relatedRecipeIds: ['missing_recipe'],
          relatedTagIds: ['xo_kho_de_chay'],
          emergencyNumber: '112',
          sources: [{ title: 'Only 1', licenseTag: 'MIT' }],
          licenseTag: 'MIT',
        },
      ],
      enforceCategoryRatio: true,
    });
    assert.equal(res.ok, false);
    const codes = new Set(res.violations.map((v) => v.code));
    assert.ok(codes.has('RECIPE_CHECKLIST_MIN'));
    assert.ok(codes.has('RECIPE_MIN_SOURCES'));
    assert.ok(codes.has('RECIPE_GEAR_ID_MISMATCH'));
    assert.ok(codes.has('RECIPE_GEAR_NOT_CANONICAL'));
    assert.ok(codes.has('RECIPE_FOOD_TAG_MUST_BE_CRITICAL'));
    assert.ok(codes.has('RECIPE_CATEGORY_RATIO'));
    assert.ok(codes.has('AVAILABILITY_FORBIDDEN_ENTRY'));
    assert.ok(codes.has('GUIDE_MIN_SOURCES'));
    assert.ok(codes.has('GUIDE_RECIPE_NOT_FOUND'));
  });
});

describe('InMemoryCatalogRepository', () => {
  it('filters out draft and quarantined entries and hides protected/toxic tags and grid cells', async () => {
    const repo = new InMemoryCatalogRepository({
      catalogEntries: [
        BASE_ENTRY,
        { ...BASE_ENTRY, id: 'draft_one', status: 'draft' },
        { ...BASE_ENTRY, id: 'quar_one', isQuarantined: true },
        {
          ...BASE_ENTRY,
          id: 'protected_one',
          isProtected: true,
          protectedNoteVi: 'Không thu hái',
        },
      ],
      entryPartStateTags: [
        { entryId: 'melaleuca_cajuputi', part: 'bark', state: 'dry', tagId: 'xo_kho_de_chay' },
        { entryId: 'protected_one', part: 'bark', state: 'dry', tagId: 'xo_kho_de_chay' },
      ],
      materialTags: SAMPLE_TAGS,
      materialTagsI18n: SAMPLE_I18N,
      gearItems: SAMPLE_GEAR,
      regionAvailability: [
        {
          entryId: 'protected_one',
          regionCode: 'tay_nguyen',
          gridCellId: 'grid_11p75_108p25',
          biome: 'forest',
          season: 'all',
          availabilityScore: 0.3,
          observationCount: 2,
          sourceType: 'curated_baseline',
          updatedAt: '2026-12-19T12:00:00Z',
        },
        {
          entryId: 'protected_one',
          regionCode: 'tay_nguyen',
          gridCellId: 'region_tay_nguyen',
          biome: 'forest',
          season: 'all',
          availabilityScore: 0.3,
          observationCount: 2,
          sourceType: 'curated_baseline',
          updatedAt: '2026-12-19T12:00:00Z',
        },
      ],
    });

    const approved = await repo.getApprovedEntries();
    assert.deepEqual(
      approved.map((e) => e.id).sort(),
      ['melaleuca_cajuputi', 'protected_one'],
    );
    assert.equal(await repo.getEntryById('draft_one'), null);
    assert.equal(await repo.getEntryById('quar_one'), null);
    assert.equal((await repo.getTagsForEntry('melaleuca_cajuputi')).length, 1);
    assert.equal((await repo.getTagsForEntry('protected_one')).length, 0);

    const avail = await repo.getRegionAvailability({ regionCode: 'tay_nguyen' });
    assert.equal(avail.length, 1);
    assert.equal(avail[0]?.gridCellId, 'region_tay_nguyen');
  });
});
