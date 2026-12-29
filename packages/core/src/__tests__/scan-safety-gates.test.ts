import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { evaluateScanSafetyGates } from '../safety/scan-safety-gates';
import type { CatalogEntry } from '../index';

function makeEntry(overrides: Partial<CatalogEntry> & Pick<CatalogEntry, 'id' | 'commonNameVi'>): CatalogEntry {
  return {
    entryType: 'plant',
    scientificName: 'Exampleus sp.',
    aliasesVi: [],
    safetyLabel: 'craft_only',
    edibleWhitelist: false,
    isProtected: false,
    descriptionVi: 'Mô tả mẫu',
    identificationTraits: { leafShapeVi: 'Lá bầu dục' },
    lookalikeWarnings: [
      {
        nameVi: 'Loài dễ nhầm mẫu',
        keyDifferencesVi: 'Mép lá khác biệt',
        toxicitySummaryVi: 'Cần đối chiếu kỹ',
      },
    ],
    regionCodes: ['tay_nguyen'],
    media: [],
    status: 'approved',
    reviewLevel: 'peer_reviewed',
    reviewedBy: 'app-sinhton-curation-team',
    reviewedAt: '2026-12-19T12:00:00Z',
    sources: [
      { title: 'Cây cỏ Việt Nam', licenseTag: 'academic-only' },
      { title: 'GBIF Backbone Taxonomy', licenseTag: 'CC0' },
    ],
    licenseTag: 'academic-only',
    isQuarantined: false,
    createdAt: '2026-12-19T12:00:00Z',
    updatedAt: '2026-12-19T12:00:00Z',
    ...overrides,
  };
}

const ENTRIES = new Map<string, CatalogEntry>([
  [
    'cymbopogon_citratus',
    makeEntry({
      id: 'cymbopogon_citratus',
      commonNameVi: 'Sả',
      safetyLabel: 'safe_whitelist',
      edibleWhitelist: true,
    }),
  ],
  [
    'melaleuca_cajuputi',
    makeEntry({
      id: 'melaleuca_cajuputi',
      commonNameVi: 'Tràm gió',
      safetyLabel: 'craft_only',
    }),
  ],
  [
    'gelsemium_elegans',
    makeEntry({
      id: 'gelsemium_elegans',
      commonNameVi: 'Lá ngón',
      safetyLabel: 'toxic',
    }),
  ],
  [
    'aquilaria_crassna',
    makeEntry({
      id: 'aquilaria_crassna',
      commonNameVi: 'Dó bầu',
      safetyLabel: 'craft_only',
      isProtected: true,
      protectedNoteVi: 'Không thu hái — Loài Sách đỏ Việt Nam.',
    }),
  ],
  [
    'amanita_phalloides',
    makeEntry({
      id: 'amanita_phalloides',
      commonNameVi: 'Nấm độc tán xanh',
      entryType: 'fungi',
      safetyLabel: 'prohibited_fungi',
    }),
  ],
  [
    'draft_plant',
    makeEntry({
      id: 'draft_plant',
      commonNameVi: 'Cây nháp',
      status: 'draft',
    }),
  ],
  [
    'quarantined_plant',
    makeEntry({
      id: 'quarantined_plant',
      commonNameVi: 'Cây cách ly',
      isQuarantined: true,
    }),
  ],
]);

describe('evaluateScanSafetyGates', () => {
  it('enforces exact confidence boundaries (0.449 / 0.45 / 0.649 / 0.65 / 0.849 / 0.85)', () => {
    const check = (confidence: number) =>
      evaluateScanSafetyGates({
        requestId: 'r1',
        imageSha256: 'abc',
        provider: 'local_model_harness',
        candidates: [{ entryId: 'cymbopogon_citratus', confidence, provider: 'local_model_harness' }],
        catalogEntriesById: ENTRIES,
      });

    const r0449 = check(0.449);
    assert.equal(r0449.resolution, 'unidentified');
    assert.equal(r0449.matchedEntryId, undefined);
    assert.equal(r0449.foodSpiceAllowed, false);

    const r045 = check(0.45);
    assert.equal(r045.resolution, 'low_confidence');
    assert.equal(r045.matchedEntryId, undefined);
    assert.equal(r045.foodSpiceAllowed, false);

    const r0649 = check(0.649);
    assert.equal(r0649.resolution, 'low_confidence');
    assert.equal(r0649.matchedEntryId, undefined);
    assert.equal(r0649.foodSpiceAllowed, false);

    const r065 = check(0.65);
    assert.equal(r065.resolution, 'matched');
    assert.equal(r065.matchedEntryId, 'cymbopogon_citratus');
    assert.equal(r065.foodSpiceAllowed, false);
    assert.equal(r065.requiresFoodChecklist, false);

    const r0849 = check(0.849);
    assert.equal(r0849.resolution, 'matched');
    assert.equal(r0849.matchedEntryId, 'cymbopogon_citratus');
    assert.equal(r0849.foodSpiceAllowed, false);
    assert.equal(r0849.requiresFoodChecklist, false);

    const r085 = check(0.85);
    assert.equal(r085.resolution, 'matched');
    assert.equal(r085.matchedEntryId, 'cymbopogon_citratus');
    assert.equal(r085.foodSpiceAllowed, true);
    assert.equal(r085.requiresFoodChecklist, true);
    assert.equal(r085.requiresManualPartStateSelection, true);
    assert.equal(r085.emergencyNumber, '112');
    assert.ok(r085.warningsVi.some((w) => w.includes('Loài dễ nhầm mẫu')));
  });

  it('hard-blocks fungi via flag, entryType, safetyLabel, and suspected_fungi', () => {
    const byFlag = evaluateScanSafetyGates({
      requestId: 'f1',
      imageSha256: 'h',
      provider: 'local_model_harness',
      detectedFungi: true,
      candidates: [{ entryId: 'cymbopogon_citratus', confidence: 0.99, provider: 'local_model_harness' }],
      catalogEntriesById: ENTRIES,
    });
    assert.equal(byFlag.resolution, 'blocked_fungi');
    assert.equal(byFlag.foodSpiceAllowed, false);
    assert.equal(byFlag.requiresFoodChecklist, false);
    assert.equal(byFlag.matchedEntryId, undefined);
    assert.ok(byFlag.warningsVi.some((w) => w.includes('112')));

    const byCatalog = evaluateScanSafetyGates({
      requestId: 'f2',
      imageSha256: 'h',
      provider: 'local_model_harness',
      candidates: [{ entryId: 'amanita_phalloides', confidence: 0.2, provider: 'local_model_harness' }],
      catalogEntriesById: ENTRIES,
    });
    assert.equal(byCatalog.resolution, 'blocked_fungi');
    assert.equal(byCatalog.foodSpiceAllowed, false);

    const byMaterial = evaluateScanSafetyGates({
      requestId: 'f3',
      imageSha256: 'h',
      provider: 'gemini_vision',
      materialCategorySlug: 'suspected_fungi',
      materialConfidence: 0.72,
      candidates: [],
      catalogEntriesById: ENTRIES,
    });
    assert.equal(byMaterial.resolution, 'blocked_fungi');
    assert.equal(byMaterial.foodSpiceAllowed, false);
  });

  it('warns "Không thu hái" for protected species and never enables foodSpiceAllowed', () => {
    const res = evaluateScanSafetyGates({
      requestId: 'p1',
      imageSha256: 'h',
      provider: 'local_model_harness',
      candidates: [{ entryId: 'aquilaria_crassna', confidence: 0.95, provider: 'local_model_harness' }],
      catalogEntriesById: ENTRIES,
    });
    assert.equal(res.resolution, 'matched');
    assert.equal(res.matchedEntryId, 'aquilaria_crassna');
    assert.equal(res.foodSpiceAllowed, false);
    assert.ok(res.warningsVi.some((w) => w.includes('Không thu hái')));
  });

  it('emits 112 danger warning for toxic species and denies foodSpiceAllowed', () => {
    const res = evaluateScanSafetyGates({
      requestId: 't1',
      imageSha256: 'h',
      provider: 'local_model_harness',
      candidates: [{ entryId: 'gelsemium_elegans', confidence: 0.93, provider: 'local_model_harness' }],
      catalogEntriesById: ENTRIES,
    });
    assert.equal(res.resolution, 'matched');
    assert.equal(res.matchedEntryId, 'gelsemium_elegans');
    assert.equal(res.foodSpiceAllowed, false);
    assert.ok(res.warningsVi.some((w) => w.includes('112') && w.includes('ĐỘC TÍNH')));
  });

  it('hides draft and quarantined entries from matchedEntryId and candidates', () => {
    const draftRes = evaluateScanSafetyGates({
      requestId: 'd1',
      imageSha256: 'h',
      provider: 'local_model_harness',
      candidates: [{ entryId: 'draft_plant', confidence: 0.92, provider: 'local_model_harness' }],
      catalogEntriesById: ENTRIES,
    });
    assert.equal(draftRes.resolution, 'unidentified');
    assert.equal(draftRes.matchedEntryId, undefined);
    assert.equal(draftRes.candidates.length, 0);

    const quarRes = evaluateScanSafetyGates({
      requestId: 'q1',
      imageSha256: 'h',
      provider: 'local_model_harness',
      candidates: [{ entryId: 'quarantined_plant', confidence: 0.92, provider: 'local_model_harness' }],
      catalogEntriesById: ENTRIES,
    });
    assert.equal(quarRes.resolution, 'unidentified');
    assert.equal(quarRes.matchedEntryId, undefined);
    assert.equal(quarRes.candidates.length, 0);
  });

  it('never enables foodSpiceAllowed for craft_only or natural material flows', () => {
    const craft = evaluateScanSafetyGates({
      requestId: 'c1',
      imageSha256: 'h',
      provider: 'local_model_harness',
      candidates: [{ entryId: 'melaleuca_cajuputi', confidence: 0.99, provider: 'local_model_harness' }],
      catalogEntriesById: ENTRIES,
    });
    assert.equal(craft.resolution, 'matched');
    assert.equal(craft.foodSpiceAllowed, false);

    const mat = evaluateScanSafetyGates({
      requestId: 'm1',
      imageSha256: 'h',
      provider: 'gemini_vision',
      materialCategorySlug: 'hard_sparking_stone',
      materialConfidence: 0.96,
      candidates: [],
      catalogEntriesById: ENTRIES,
    });
    assert.equal(mat.resolution, 'matched');
    assert.equal(mat.materialCategorySlug, 'hard_sparking_stone');
    assert.equal(mat.foodSpiceAllowed, false);
  });

  it('supports gear_tool matching >= 0.65 while keeping foodSpiceAllowed=false and honoring fungi hard-block', () => {
    const low = evaluateScanSafetyGates({
      requestId: 'g1',
      imageSha256: 'h',
      provider: 'openclip_vision',
      organHint: 'gear_tool',
      matchedGearId: 'dao_gam',
      gearConfidence: 0.55,
      candidates: [{ matchedGearId: 'dao_gam', confidence: 0.55, provider: 'openclip_vision' }],
      catalogEntriesById: ENTRIES,
    });
    assert.equal(low.resolution, 'low_confidence');
    assert.equal(low.matchedGearId, undefined);
    assert.equal(low.foodSpiceAllowed, false);
    assert.equal(low.requiresManualPartStateSelection, true);

    const matched = evaluateScanSafetyGates({
      requestId: 'g2',
      imageSha256: 'h',
      provider: 'openclip_vision',
      organHint: 'gear_tool',
      matchedGearId: 'da_lua',
      gearConfidence: 0.88,
      candidates: [{ matchedGearId: 'da_lua', confidence: 0.88, provider: 'openclip_vision' }],
      catalogEntriesById: ENTRIES,
    });
    assert.equal(matched.resolution, 'matched');
    assert.equal(matched.matchedGearId, 'da_lua');
    assert.equal(matched.foodSpiceAllowed, false);
    assert.equal(matched.emergencyNumber, '112');
    assert.ok(matched.disclaimerVi.includes('học thuật'));

    const fungiInGear = evaluateScanSafetyGates({
      requestId: 'g3',
      imageSha256: 'h',
      provider: 'openclip_vision',
      organHint: 'gear_tool',
      detectedFungi: true,
      matchedGearId: 'dao_gam',
      gearConfidence: 0.9,
      candidates: [{ matchedGearId: 'dao_gam', confidence: 0.9, provider: 'openclip_vision' }],
      catalogEntriesById: ENTRIES,
    });
    assert.equal(fungiInGear.resolution, 'blocked_fungi');
    assert.equal(fungiInGear.matchedGearId, undefined);
    assert.equal(fungiInGear.foodSpiceAllowed, false);
  });

  it('matches approved natural_material entries with foodSpiceAllowed=false and verification warning', () => {
    const withMaterial = new Map(ENTRIES);
    withMaterial.set(
      'da_lua_thach_anh',
      makeEntry({
        id: 'da_lua_thach_anh',
        commonNameVi: 'Đá lửa / thạch anh',
        entryType: 'natural_material',
        safetyLabel: 'craft_only',
        edibleWhitelist: false,
      }),
    );
    const res = evaluateScanSafetyGates({
      requestId: 'nm1',
      imageSha256: 'h',
      provider: 'openclip_vision',
      organHint: 'whole_material',
      materialCategorySlug: 'hard_sparking_stone',
      candidates: [
        {
          entryId: 'da_lua_thach_anh',
          materialCategorySlug: 'hard_sparking_stone',
          confidence: 0.92,
          provider: 'openclip_vision',
          entryType: 'natural_material',
        },
      ],
      catalogEntriesById: withMaterial,
    });
    assert.equal(res.resolution, 'matched');
    assert.equal(res.matchedEntryId, 'da_lua_thach_anh');
    assert.equal(res.materialCategorySlug, 'hard_sparking_stone');
    assert.equal(res.foodSpiceAllowed, false);
    assert.ok(res.warningsVi.some((w) => w.includes('phi thực phẩm')));
  });
});
