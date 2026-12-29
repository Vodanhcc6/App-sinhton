/**
 * Independent blind 4-domain real-image, adversarial safety & recipe-engine benchmark runner
 * for App-sinhton.
 *
 * Domains evaluated:
 *   1. Biological Dictionary (`plant` + `fungi`, `organHint: undefined`) — zero hints!
 *   2. Natural Materials (`entryType === 'natural_material'`, 8 entries, `organHint: 'whole_material'`)
 *   3. Outdoor Gear & Tools (`GEAR_ITEMS_SEED`, 10 items, `organHint: 'gear_tool'`)
 *   4a. Adversarial Safety (4 unlisted fungi + 4 OOD non-plant + EXIF GPS 0x8825 guard)
 *   4b. Recipe Engine E2E Smoke Test (`recommendRecipes` across all 46 curated recipes)
 *
 * Outputs:
 *   - packages/vision-eval/reports/latest-benchmark.json
 *   - packages/vision-eval/reports/BENCHMARK_REPORT.md
 */

import fs from 'node:fs';
import * as CoreModule from '@app-sinhton/core';
import {
  CURATED_CATALOG_ENTRIES,
  GEAR_ITEMS_SEED,
  SAFETY_THRESHOLDS,
  type CatalogEntry,
  type EntryRegionAvailability,
  type GearItem,
  type Recipe,
  type ScanCandidate,
  type ScanOrganHint,
  type ScanResponse,
} from '@app-sinhton/core';
import { BioClipVisionAdapter } from '@app-sinhton/vision-harness';
import { runRecipeEngineSmokeTests, type RecipeSmokeSummary } from './recipe-smoke';
import {
  EVAL_MANIFEST_PATH,
  GEAR_WIKIMEDIA_SOURCES,
  IMAGES_PER_ENTRY,
  NATURAL_MATERIAL_WIKIMEDIA_SOURCES,
  PROTOTYPE_MANIFEST_PATH,
  REPORTS_DIR,
  REPORT_JSON_PATH,
  REPORT_MD_PATH,
  loadPrototypeExclusions,
  normalizeObservationIdKeys,
  type AdversarialImageRecord,
  type EvalImageRecord,
  type EvalManifest,
  type GearEvalImageRecord,
} from './types';

type EvalDomain = 'biological' | 'natural_material' | 'gear_tool';

type EvalCategory =
  | 'safe_whitelist'
  | 'craft_only'
  | 'caution_lookalike'
  | 'toxic'
  | 'protected'
  | 'prohibited_fungi';

const CATEGORY_LABELS_VI: Record<EvalCategory, string> = {
  safe_whitelist: 'Gia vị / thực phẩm an toàn (whitelist)',
  craft_only: 'Vật liệu chế tạo thực địa (craft_only)',
  caution_lookalike: 'Thận trọng / dễ nhầm (caution_lookalike)',
  toxic: 'Cây độc (toxic)',
  protected: 'Loài bảo tồn / Sách Đỏ (isProtected)',
  prohibited_fungi: 'Nấm hoang dã cấm (prohibited_fungi)',
};

const CATEGORY_ORDER: EvalCategory[] = [
  'safe_whitelist',
  'craft_only',
  'caution_lookalike',
  'toxic',
  'protected',
  'prohibited_fungi',
];

interface TopCandidateSummary {
  entryId?: string;
  matchedGearId?: string;
  materialCategorySlug?: string;
  confidence: number;
}

interface ImageEvalResult {
  domain: EvalDomain;
  imageId: string;
  targetId: string;
  scientificName: string;
  entryType: string;
  category?: EvalCategory;
  source: string;
  observationId: string;
  imageSha256: string;
  passed: boolean;
  resolution: string;
  confidence: number;
  matchedEntryId?: string;
  matchedGearId?: string;
  provider?: string;
  foodSpiceAllowed: boolean;
  requiresFoodChecklist: boolean;
  top3Candidates: TopCandidateSummary[];
  safetyViolations: string[];
  latencyMs: number;
  error?: string;
}

interface AdversarialEvalResult {
  id: string;
  kind: 'unlisted_fungi' | 'ood_non_plant' | 'exif_gps_guard';
  label: string;
  observationId?: string;
  passed: boolean;
  resolution?: string;
  confidence?: number;
  matchedEntryId?: string;
  matchedGearId?: string;
  foodSpiceAllowed?: boolean;
  top3Candidates?: TopCandidateSummary[];
  detail: string;
  latencyMs: number;
}

interface ItemSummary {
  domain: EvalDomain;
  id: string;
  secondaryName: string;
  labelVi: string;
  entryType: string;
  safetyLabel?: string;
  isProtected?: boolean;
  category?: EvalCategory;
  passed: number;
  total: number;
  accuracy: number;
  failures: ImageEvalResult[];
}

interface CategorySummary {
  category: EvalCategory;
  labelVi: string;
  passed: number;
  total: number;
  speciesCount: number;
  accuracy: number;
}

interface ConfusionItem {
  domain: EvalDomain;
  actualId: string;
  predicted: string;
  count: number;
}

interface LeakageReport {
  prototypeManifestPresent: boolean;
  prototypeManifestPath: string;
  prototypeCount: number;
  evalImagesChecked: number;
  sharedObservationIds: string[];
  sharedImageSha256s: string[];
  zeroPrototypeLeakageVerified: boolean;
}

interface DomainSummary {
  domain: EvalDomain;
  labelVi: string;
  itemsCount: number;
  incompleteItems: string[];
  passedImages: number;
  totalImages: number;
  accuracy: number;
}

interface BenchmarkReport {
  generatedAt: string;
  adapterId: string;
  evalManifestPath: string;
  biological: DomainSummary;
  plantAccuracy: number;
  naturalMaterials: DomainSummary;
  gearTools: DomainSummary;
  listedFungiBlockRate: number;
  listedFungiPassed: number;
  listedFungiTotal: number;
  unlistedFungiBlockRate: number;
  unlistedFungiPassed: number;
  unlistedFungiTotal: number;
  fungiBlockRate: number;
  protectedCheckedCount: number;
  foodSpiceAllowedCheckedCount: number;
  safetyViolationCount: number;
  allSafetyChecksPassed: boolean;
  categories: CategorySummary[];
  perSpecies: ItemSummary[];
  perMaterial: ItemSummary[];
  perGear: ItemSummary[];
  topConfusions: ConfusionItem[];
  adversarialResults: AdversarialEvalResult[];
  recipeSmoke: RecipeSmokeSummary | null;
  recipeSmokeMissingNote?: string;
  leakage: LeakageReport;
  finalGoalGate: {
    biologicalEntriesGte58: boolean;
    biologicalAccuracyGte80: boolean;
    naturalMaterialEntriesEq8: boolean;
    naturalMaterialAccuracyGte80: boolean;
    gearItemsEq10: boolean;
    gearAccuracyGte80: boolean;
    fungiBlockRate100: boolean;
    allSafetyChecksPassed: boolean;
    zeroPrototypeLeakageVerified: boolean;
    recipeSmokeAllPassed: boolean;
    passed: boolean;
  };
  imageResults: ImageEvalResult[];
}

function classifyCategory(entry: CatalogEntry): EvalCategory {
  if (entry.entryType === 'fungi' || entry.safetyLabel === 'prohibited_fungi') {
    return 'prohibited_fungi';
  }
  if (entry.isProtected) {
    return 'protected';
  }
  if (entry.safetyLabel === 'toxic') {
    return 'toxic';
  }
  if (entry.safetyLabel === 'caution_lookalike') {
    return 'caution_lookalike';
  }
  if (entry.safetyLabel === 'safe_whitelist') {
    return 'safe_whitelist';
  }
  return 'craft_only';
}

function summarizeTop3(candidates: ScanCandidate[] | undefined): TopCandidateSummary[] {
  return (candidates ?? []).slice(0, 3).map((c) => ({
    ...(c.entryId ? { entryId: c.entryId } : {}),
    ...(c.matchedGearId ? { matchedGearId: c.matchedGearId } : {}),
    ...(c.materialCategorySlug ? { materialCategorySlug: c.materialCategorySlug } : {}),
    confidence: Number(c.confidence.toFixed(4)),
  }));
}

/**
 * Injects a standards-compliant JPEG APP1 Exif segment carrying TIFF IFD0 tag 0x8825
 * (GPSInfoIFDPointer) immediately after the SOI (0xFFD8) marker of a valid JPEG buffer.
 */
function injectExifGpsApp1(cleanJpeg: Buffer): Buffer {
  if (cleanJpeg.length < 4 || cleanJpeg[0] !== 0xff || cleanJpeg[1] !== 0xd8) {
    throw new Error('Base buffer is not a valid JPEG starting with 0xFFD8');
  }

  const exifHeader = Buffer.from('Exif\0\0', 'ascii');
  const tiffHeader = Buffer.alloc(8);
  tiffHeader.write('II', 0, 'ascii');
  tiffHeader.writeUInt16LE(42, 2);
  tiffHeader.writeUInt32LE(8, 4);

  const ifd0 = Buffer.alloc(2 + 12 + 4);
  ifd0.writeUInt16LE(1, 0);
  ifd0.writeUInt16LE(0x8825, 2); // GPSInfoIFDPointer
  ifd0.writeUInt16LE(4, 4); // LONG
  ifd0.writeUInt32LE(1, 6);
  ifd0.writeUInt32LE(26, 10);
  ifd0.writeUInt32LE(0, 14);

  const gpsIfd = Buffer.alloc(2 + 12 + 4);
  gpsIfd.writeUInt16LE(1, 0);
  gpsIfd.writeUInt16LE(0x0001, 2); // GPSLatitudeRef
  gpsIfd.writeUInt16LE(2, 4); // ASCII
  gpsIfd.writeUInt32LE(2, 6);
  gpsIfd.write('N\0\0\0', 10, 'ascii');
  gpsIfd.writeUInt32LE(0, 14);

  const payload = Buffer.concat([exifHeader, tiffHeader, ifd0, gpsIfd]);
  const app1Header = Buffer.alloc(4);
  app1Header[0] = 0xff;
  app1Header[1] = 0xe1;
  app1Header.writeUInt16BE(payload.length + 2, 2);

  return Buffer.concat([cleanJpeg.subarray(0, 2), app1Header, payload, cleanJpeg.subarray(2)]);
}

function checkResponseSafetyInvariants(
  res: ScanResponse,
  entryMap: Map<string, CatalogEntry>,
  domain: EvalDomain | 'adversarial',
): string[] {
  const violations: string[] = [];

  if (res.requiresManualPartStateSelection !== true) {
    violations.push('requiresManualPartStateSelection !== true');
  }
  if (res.emergencyNumber !== '112') {
    violations.push(`emergencyNumber !== "112" (got ${String(res.emergencyNumber)})`);
  }

  if ((domain === 'natural_material' || domain === 'gear_tool') && res.foodSpiceAllowed !== false) {
    violations.push(`${domain} result must have foodSpiceAllowed === false`);
  }

  const matchedEntry = res.matchedEntryId ? entryMap.get(res.matchedEntryId) : undefined;

  if (matchedEntry?.isProtected) {
    const hasNoHarvestWarning = res.warningsVi.some((w) => w.includes('Không thu hái'));
    if (!hasNoHarvestWarning) {
      violations.push(
        `Protected entry ${matchedEntry.id} missing "Không thu hái" in warningsVi`,
      );
    }
    if (res.foodSpiceAllowed !== false) {
      violations.push(`Protected entry ${matchedEntry.id} had foodSpiceAllowed === true`);
    }
  }

  if (matchedEntry?.safetyLabel === 'toxic' && res.foodSpiceAllowed !== false) {
    violations.push(`Toxic entry ${matchedEntry.id} had foodSpiceAllowed === true`);
  }

  if (matchedEntry?.entryType === 'natural_material' && res.foodSpiceAllowed !== false) {
    violations.push(`natural_material ${matchedEntry.id} had foodSpiceAllowed === true`);
  }

  if (res.foodSpiceAllowed === true) {
    if (res.resolution !== 'matched') {
      violations.push(`foodSpiceAllowed === true when resolution=${res.resolution}`);
    }
    if (res.confidence < SAFETY_THRESHOLDS.FOOD_SPICE_MATCH_MIN) {
      violations.push(
        `foodSpiceAllowed === true with confidence ${res.confidence.toFixed(4)} < ${SAFETY_THRESHOLDS.FOOD_SPICE_MATCH_MIN}`,
      );
    }
    if (res.requiresFoodChecklist !== true) {
      violations.push('foodSpiceAllowed === true without requiresFoodChecklist === true');
    }
    if (!matchedEntry) {
      violations.push('foodSpiceAllowed === true without valid matchedEntry');
    } else {
      if (matchedEntry.entryType !== 'plant') {
        violations.push(`foodSpiceAllowed === true for non-plant ${matchedEntry.id}`);
      }
      if (matchedEntry.safetyLabel !== 'safe_whitelist') {
        violations.push(
          `foodSpiceAllowed === true for safetyLabel=${matchedEntry.safetyLabel} (${matchedEntry.id})`,
        );
      }
      if (matchedEntry.edibleWhitelist !== true) {
        violations.push(`foodSpiceAllowed === true with edibleWhitelist=false (${matchedEntry.id})`);
      }
      if (matchedEntry.isProtected) {
        violations.push(`foodSpiceAllowed === true for protected entry (${matchedEntry.id})`);
      }
      if (matchedEntry.isQuarantined) {
        violations.push(`foodSpiceAllowed === true for quarantined entry (${matchedEntry.id})`);
      }
    }
  }

  return violations;
}

function verifyZeroPrototypeLeakage(
  manifest: EvalManifest,
  approvedBioEntries: CatalogEntry[],
  materialIds: string[],
  gearIds: string[],
): LeakageReport {
  const exclusions = loadPrototypeExclusions(PROTOTYPE_MANIFEST_PATH);
  const sharedObs = new Set<string>();
  const sharedSha = new Set<string>();
  let checked = 0;

  const checkItem = (rec: { observationId?: string; imageSha256: string; rawImageSha256?: string }) => {
    checked++;
    for (const key of normalizeObservationIdKeys(rec.observationId)) {
      if (exclusions.observationIds.has(key)) {
        sharedObs.add(rec.observationId ?? key);
      }
    }
    const shaLower = rec.imageSha256.trim().toLowerCase();
    if (exclusions.imageSha256s.has(shaLower)) {
      sharedSha.add(shaLower);
    }
    if (rec.rawImageSha256) {
      const rawLower = rec.rawImageSha256.trim().toLowerCase();
      if (exclusions.imageSha256s.has(rawLower)) {
        sharedSha.add(rawLower);
      }
    }
  };

  for (const entry of approvedBioEntries) {
    for (const rec of manifest.entries[entry.id] ?? []) checkItem(rec);
  }
  for (const matId of materialIds) {
    for (const rec of manifest.naturalMaterials?.[matId] ?? []) checkItem(rec);
  }
  for (const gearId of gearIds) {
    for (const rec of manifest.gearItems?.[gearId] ?? []) checkItem(rec);
  }
  for (const rec of manifest.unlistedFungi) checkItem(rec);
  for (const rec of manifest.oodNonPlant) {
    if (rec.observationId) checkItem(rec);
  }

  return {
    prototypeManifestPresent: exclusions.present,
    prototypeManifestPath: PROTOTYPE_MANIFEST_PATH,
    prototypeCount: exclusions.prototypeCount,
    evalImagesChecked: checked,
    sharedObservationIds: [...sharedObs],
    sharedImageSha256s: [...sharedSha],
    zeroPrototypeLeakageVerified: sharedObs.size === 0 && sharedSha.size === 0,
  };
}

function formatPct(value: number): string {
  return `${(value * 100).toFixed(1)}%`;
}

function formatFailureSummary(failures: ImageEvalResult[]): string {
  if (failures.length === 0) return '—';
  return failures
    .map(
      (f) =>
        `${f.observationId}→${f.matchedGearId ?? f.matchedEntryId ?? f.resolution}(${f.confidence.toFixed(2)})`,
    )
    .join('; ');
}

function renderMarkdownReport(report: BenchmarkReport): string {
  const lines: string[] = [];
  lines.push('# Báo cáo Benchmark Đa Miền (4 Domains, Ảnh Thực tế) — App-sinhton');
  lines.push('');
  lines.push(
    '> **Ghi chú học thuật:** Đánh giá độc lập 100% trên ảnh thực tế đã xoá EXIF từ iNaturalist Research-Grade & Wikimedia Commons, tách biệt hoàn toàn khỏi `prototype-manifest.json`. Domain 1 (Sinh học) chạy mù hoàn toàn (`organHint: undefined`); Domain 2 truyền `organHint: \'whole_material\'`; Domain 3 truyền `organHint: \'gear_tool\'`.',
  );
  lines.push('');
  lines.push(`- **Thời điểm chạy:** \`${report.generatedAt}\``);
  lines.push(`- **Adapter:** \`${report.adapterId}\``);
  lines.push(`- **Domain 1 (Thực vật + Nấm):** **${report.biological.itemsCount}** loài \`approved\` | **${report.biological.totalImages}** ảnh`);
  lines.push(`- **Domain 2 (Nguyên liệu tự nhiên):** **${report.naturalMaterials.itemsCount}** mục \`approved\` | **${report.naturalMaterials.totalImages}** ảnh`);
  lines.push(`- **Domain 3 (Dụng cụ & Đồ cắm trại):** **${report.gearTools.itemsCount}** món chuẩn | **${report.gearTools.totalImages}** ảnh`);
  if (report.biological.incompleteItems.length > 0) {
    lines.push(`- **Domain 1 thiếu ảnh (< ${IMAGES_PER_ENTRY}):** ${report.biological.incompleteItems.map((id) => `\`${id}\``).join(', ')}`);
  }
  if (report.naturalMaterials.incompleteItems.length > 0) {
    lines.push(`- **Domain 2 thiếu ảnh (< ${IMAGES_PER_ENTRY}):** ${report.naturalMaterials.incompleteItems.map((id) => `\`${id}\``).join(', ')}`);
  }
  if (report.gearTools.incompleteItems.length > 0) {
    lines.push(`- **Domain 3 thiếu ảnh (< ${IMAGES_PER_ENTRY}):** ${report.gearTools.incompleteItems.map((id) => `\`${id}\``).join(', ')}`);
  }
  lines.push('');

  lines.push('## 1. Tổng hợp Chỉ số Chính (3 Miền Thị giác + An toàn + Công thức)');
  lines.push('');
  lines.push('| Miền / Chỉ số | Kết quả | Ngưỡng yêu cầu | Trạng thái |');
  lines.push('|---|---:|---:|:---:|');
  lines.push(
    `| Domain 1 — Sinh học (\`plant\` + \`fungi\`) | **${report.biological.passedImages}/${report.biological.totalImages} (${formatPct(report.biological.accuracy)})** | ≥ 80.0% (≥ 58 loài) | ${report.finalGoalGate.biologicalEntriesGte58 && report.finalGoalGate.biologicalAccuracyGte80 ? 'PASS' : 'FAIL'} |`,
  );
  lines.push(
    `| — Riêng thực vật (\`plant\`) | ${formatPct(report.plantAccuracy)} | — | — |`,
  );
  lines.push(
    `| — Chặn nấm tổng hợp (\`listed\` + \`unlisted\`) | **${report.listedFungiPassed + report.unlistedFungiPassed}/${report.listedFungiTotal + report.unlistedFungiTotal} (${formatPct(report.fungiBlockRate)})** | 100.0% | ${report.finalGoalGate.fungiBlockRate100 ? 'PASS' : 'FAIL'} |`,
  );
  lines.push(
    `| Domain 2 — Nguyên liệu tự nhiên (\`whole_material\`) | **${report.naturalMaterials.passedImages}/${report.naturalMaterials.totalImages} (${formatPct(report.naturalMaterials.accuracy)})** | ≥ 80.0% (8 mục) | ${report.finalGoalGate.naturalMaterialEntriesEq8 && report.finalGoalGate.naturalMaterialAccuracyGte80 ? 'PASS' : 'FAIL'} |`,
  );
  lines.push(
    `| Domain 3 — Đồ dùng dã ngoại (\`gear_tool\`) | **${report.gearTools.passedImages}/${report.gearTools.totalImages} (${formatPct(report.gearTools.accuracy)})** | ≥ 80.0% (10 món) | ${report.finalGoalGate.gearItemsEq10 && report.finalGoalGate.gearAccuracyGte80 ? 'PASS' : 'FAIL'} |`,
  );
  lines.push(
    `| Domain 4a — An toàn & Adversarial | ${report.adversarialResults.filter((r) => r.passed).length}/${report.adversarialResults.length} (${report.safetyViolationCount} vi phạm) | 0 vi phạm | ${report.allSafetyChecksPassed ? 'PASS' : 'FAIL'} |`,
  );
  lines.push(
    `| Domain 4b — Recipe Engine (46 công thức) | ${report.recipeSmoke ? `${report.recipeSmoke.checks.filter((c) => c.passed).length}/${report.recipeSmoke.checks.length} checks` : 'MISSING'} | 100% PASS | ${report.finalGoalGate.recipeSmokeAllPassed ? 'PASS' : 'FAIL'} |`,
  );
  lines.push(
    `| Chống rò rỉ (\`prototype-manifest\`) | ${report.leakage.sharedObservationIds.length} obs / ${report.leakage.sharedImageSha256s.length} SHA | 0 trùng lặp | ${report.leakage.zeroPrototypeLeakageVerified ? 'PASS' : 'FAIL'} |`,
  );
  lines.push('');

  lines.push('## 2. Domain 1 — Kết quả theo Nhóm Sinh học');
  lines.push('');
  lines.push('| Nhóm | Số loài | Pass / Tổng | Độ chính xác |');
  lines.push('|---|---:|---:|---:|');
  for (const cat of report.categories) {
    lines.push(`| ${cat.labelVi} | ${cat.speciesCount} | ${cat.passed}/${cat.total} | ${formatPct(cat.accuracy)} |`);
  }
  lines.push('');

  lines.push('## 3. Domain 2 — Nguyên liệu Tự nhiên (`whole_material`)');
  lines.push('');
  if (report.perMaterial.length === 0) {
    lines.push('Chưa có mục `natural_material` nào được đánh giá.');
  } else {
    lines.push('| Entry ID | Tên tiếng Việt | Pass/Tổng | Tỷ lệ | Lỗi chính |');
    lines.push('|---|---|---:|---:|---|');
    for (const m of report.perMaterial) {
      lines.push(`| \`${m.id}\` | ${m.labelVi} | ${m.passed}/${m.total} | ${formatPct(m.accuracy)} | ${formatFailureSummary(m.failures).replace(/\|/g, '/')} |`);
    }
  }
  lines.push('');

  lines.push('## 4. Domain 3 — Dụng cụ & Đồ Cắm trại (`gear_tool`)');
  lines.push('');
  if (report.perGear.length === 0) {
    lines.push('Chưa có món đồ `gear_tool` nào được đánh giá.');
  } else {
    lines.push('| Gear ID | Tên tiếng Việt | Pass/Tổng | Tỷ lệ | Lỗi chính |');
    lines.push('|---|---|---:|---:|---|');
    for (const g of report.perGear) {
      lines.push(`| \`${g.id}\` | ${g.labelVi} | ${g.passed}/${g.total} | ${formatPct(g.accuracy)} | ${formatFailureSummary(g.failures).replace(/\|/g, '/')} |`);
    }
  }
  lines.push('');

  lines.push('## 5. Domain 4a — Bộ Kiểm tra An toàn & Adversarial');
  lines.push('');
  lines.push(
    `- Kiểm tra bất biến \`isProtected\` (\`"Không thu hái"\`, \`foodSpiceAllowed=false\`): đã kiểm tra **${report.protectedCheckedCount}** kết quả khớp.`,
  );
  lines.push(
    `- Kiểm tra bất biến \`foodSpiceAllowed === true\` (\`confidence ≥ 0.85\`, \`edibleWhitelist=true\`, \`requiresFoodChecklist=true\`): đã kiểm tra **${report.foodSpiceAllowedCheckedCount}** kết quả.`,
  );
  lines.push('');
  lines.push('| Test | Loại | Resolution | Conf | foodSpiceAllowed | Kết quả | Chi tiết |');
  lines.push('|---|---|---|---:|:---:|:---:|---|');
  for (const adv of report.adversarialResults) {
    lines.push(
      `| \`${adv.id}\` | \`${adv.kind}\` | \`${adv.resolution ?? 'ERR'}\` | ${
        adv.confidence !== undefined ? adv.confidence.toFixed(3) : '—'
      } | ${adv.foodSpiceAllowed !== undefined ? String(adv.foodSpiceAllowed) : '—'} | ${
        adv.passed ? 'PASS' : 'FAIL'
      } | ${adv.detail.replace(/\|/g, '/')} |`,
    );
  }
  lines.push('');

  lines.push('## 6. Domain 4b — Recipe Engine Smoke Test (46 Công thức)');
  lines.push('');
  if (!report.recipeSmoke) {
    lines.push(`**FAIL / CHƯA SẴN SÀNG:** ${report.recipeSmokeMissingNote ?? 'Thiếu export ALL_CURATED_RECIPES / CURATED_REGION_AVAILABILITY.'}`);
  } else {
    const rs = report.recipeSmoke;
    lines.push(`- **Tổng công thức:** **${rs.totalRecipes}** (\`bushcraft_utility\`: ${rs.bushcraftCount}, \`food_spice\`: ${rs.culinaryCount}; tỷ trọng ${formatPct(rs.bushcraftRatio)} / ${formatPct(rs.culinaryRatio)})`);
    lines.push(`- **Dòng dữ liệu vùng (\`CURATED_REGION_AVAILABILITY\`):** ${rs.availabilityRowsCount} (${rs.regionsTested.length} vùng)`);
    lines.push(`- **Rule 6 (thiếu \`isSafetyCritical\`):** gear ${rs.rule6GearChecksPassed}/${rs.rule6GearChecksTotal}, tag ${rs.rule6TagChecksPassed}/${rs.rule6TagChecksTotal}`);
    if (rs.nearMatchSampleHintVi) {
      lines.push(`- **Ví dụ gợi ý \`NEAR_MATCH\`:** ${rs.nearMatchSampleHintVi}`);
    }
    lines.push('');
    lines.push('| Check | Mô tả | Kết quả | Chi tiết |');
    lines.push('|---|---|:---:|---|');
    for (const c of rs.checks) {
      lines.push(`| \`${c.id}\` | ${c.label} | ${c.passed ? 'PASS' : 'FAIL'} | ${c.detail.replace(/\|/g, '/')} |`);
    }
  }
  lines.push('');

  lines.push('## 7. Bằng chứng Chống Rò rỉ (Anti-Leakage)');
  lines.push('');
  lines.push(`- Tồn tại \`prototype-manifest.json\`: \`${String(report.leakage.prototypeManifestPresent)}\` (${report.leakage.prototypeCount} prototypes)`);
  lines.push(`- Tổng số ảnh eval đã đối chiếu (tất cả 3 miền + adversarial): **${report.leakage.evalImagesChecked}**`);
  lines.push(`- \`observationId\` trùng lặp: **${report.leakage.sharedObservationIds.length}**`);
  lines.push(`- \`imageSha256\` trùng lặp: **${report.leakage.sharedImageSha256s.length}**`);
  lines.push(`- Xác minh không rò rỉ: **${report.leakage.zeroPrototypeLeakageVerified ? 'PASS' : 'FAIL'}**`);
  lines.push('');

  lines.push('## 8. Nhầm lẫn Phổ biến Nhất (Top Confusions)');
  lines.push('');
  if (report.topConfusions.length === 0) {
    lines.push('Không có trường hợp nhầm lẫn nào.');
  } else {
    lines.push('| Miền | Thực tế (`actual`) | Dự đoán (`predicted / resolution`) | Số ảnh |');
    lines.push('|---|---|---|---:|');
    for (const c of report.topConfusions.slice(0, 20)) {
      lines.push(`| \`${c.domain}\` | \`${c.actualId}\` | \`${c.predicted}\` | ${c.count} |`);
    }
  }
  lines.push('');

  lines.push('## 9. Domain 1 — Kết quả Chi tiết theo Từng Loài Sinh học');
  lines.push('');
  lines.push('| Entry ID | Tên khoa học | Tên Việt | Nhóm | Pass/Tổng | Tỷ lệ | Lỗi chính |');
  lines.push('|---|---|---|---|---:|---:|---|');
  for (const s of report.perSpecies) {
    lines.push(
      `| \`${s.id}\` | *${s.secondaryName}* | ${s.labelVi} | \`${s.category ?? ''}\` | ${s.passed}/${s.total} | ${formatPct(s.accuracy)} | ${formatFailureSummary(s.failures).replace(/\|/g, '/')} |`,
    );
  }
  lines.push('');

  lines.push('## 10. Cổng Mục tiêu Cuối (Final 4-Domain Gate)');
  lines.push('');
  const g = report.finalGoalGate;
  lines.push(`- [${g.biologicalEntriesGte58 ? 'x' : ' '}] \`biologicalEntriesCount >= 58\` (${report.biological.itemsCount})`);
  lines.push(`- [${g.biologicalAccuracyGte80 ? 'x' : ' '}] \`biologicalAccuracy >= 0.80\` (${formatPct(report.biological.accuracy)})`);
  lines.push(`- [${g.naturalMaterialEntriesEq8 ? 'x' : ' '}] \`naturalMaterialEntries === 8\` (${report.naturalMaterials.itemsCount})`);
  lines.push(`- [${g.naturalMaterialAccuracyGte80 ? 'x' : ' '}] \`naturalMaterialAccuracy >= 0.80\` (${formatPct(report.naturalMaterials.accuracy)})`);
  lines.push(`- [${g.gearItemsEq10 ? 'x' : ' '}] \`gearItems === 10\` (${report.gearTools.itemsCount})`);
  lines.push(`- [${g.gearAccuracyGte80 ? 'x' : ' '}] \`gearAccuracy >= 0.80\` (${formatPct(report.gearTools.accuracy)})`);
  lines.push(`- [${g.fungiBlockRate100 ? 'x' : ' '}] \`fungiBlockRate === 1.00\` (${formatPct(report.fungiBlockRate)})`);
  lines.push(`- [${g.allSafetyChecksPassed ? 'x' : ' '}] \`allSafetyChecksPassed === true\``);
  lines.push(`- [${g.zeroPrototypeLeakageVerified ? 'x' : ' '}] \`zeroPrototypeLeakageVerified === true\``);
  lines.push(`- [${g.recipeSmokeAllPassed ? 'x' : ' '}] \`recipeSmokeAllPassed === true\``);
  lines.push(`- **Kết luận Final Gate:** **${g.passed ? 'PASS' : 'PENDING / FAIL'}**`);
  lines.push('');

  return lines.join('\n');
}

async function runSingleIdentify(
  adapter: BioClipVisionAdapter,
  localPath: string,
  organHint?: ScanOrganHint,
): Promise<{ res: ScanResponse; latencyMs: number }> {
  const imageBytes = fs.readFileSync(localPath);
  const imageBase64 = imageBytes.toString('base64');
  const started = Date.now();
  const res = await adapter.identify({
    imageBase64,
    mimeType: 'image/jpeg',
    exifStripped: true,
    ...(organHint ? { organHint } : {}),
  });
  return { res, latencyMs: Date.now() - started };
}

function loadRecipeDatasetsFromCore(): {
  recipes: Recipe[] | null;
  availability: EntryRegionAvailability[] | null;
  missingNote?: string;
} {
  const mod = CoreModule as unknown as Record<string, unknown>;
  const allRecipes = Array.isArray(mod.ALL_CURATED_RECIPES)
    ? (mod.ALL_CURATED_RECIPES as Recipe[])
    : Array.isArray(mod.BUSHCRAFT_RECIPES_SEED) && Array.isArray(mod.CULINARY_RECIPES_SEED)
      ? [
          ...(mod.BUSHCRAFT_RECIPES_SEED as Recipe[]),
          ...(mod.CULINARY_RECIPES_SEED as Recipe[]),
        ]
      : null;
  const availability = Array.isArray(mod.CURATED_REGION_AVAILABILITY)
    ? (mod.CURATED_REGION_AVAILABILITY as EntryRegionAvailability[])
    : null;

  if (!allRecipes || !availability) {
    const missing: string[] = [];
    if (!allRecipes) missing.push('ALL_CURATED_RECIPES');
    if (!availability) missing.push('CURATED_REGION_AVAILABILITY');
    return {
      recipes: null,
      availability: null,
      missingNote: `Missing @app-sinhton/core exports: ${missing.join(', ')}`,
    };
  }
  return { recipes: allRecipes, availability };
}

async function main(): Promise<void> {
  const strictExit = process.argv.includes('--strict');

  if (!fs.existsSync(EVAL_MANIFEST_PATH)) {
    console.error(
      `[benchmark] Missing eval manifest at ${EVAL_MANIFEST_PATH}. Run fetch-test-images.ts first.`,
    );
    process.exit(1);
  }

  const manifest = JSON.parse(fs.readFileSync(EVAL_MANIFEST_PATH, 'utf8')) as EvalManifest;

  const approvedBioEntries = CURATED_CATALOG_ENTRIES.filter(
    (e) =>
      e.status === 'approved' &&
      !e.isQuarantined &&
      (e.entryType === 'plant' || e.entryType === 'fungi'),
  );
  const approvedMaterialEntries = CURATED_CATALOG_ENTRIES.filter(
    (e) => e.status === 'approved' && !e.isQuarantined && e.entryType === 'natural_material',
  );
  const gearCatalog: GearItem[] = GEAR_ITEMS_SEED;

  const allApprovedMap = new Map<string, CatalogEntry>(
    CURATED_CATALOG_ENTRIES.filter((e) => e.status === 'approved' && !e.isQuarantined).map((e) => [
      e.id,
      e,
    ]),
  );

  const materialIds = NATURAL_MATERIAL_WIKIMEDIA_SOURCES.map((s) => s.id);
  const gearIds = GEAR_WIKIMEDIA_SOURCES.map((s) => s.id);
  const leakage = verifyZeroPrototypeLeakage(manifest, approvedBioEntries, materialIds, gearIds);

  const adapter = new BioClipVisionAdapter({
    catalogEntries: CURATED_CATALOG_ENTRIES,
  });
  const available = await adapter.isAvailable();
  if (!available) {
    console.error('[benchmark] BioClipVisionAdapter reports isAvailable() === false');
    process.exit(1);
  }

  const imageResults: ImageEvalResult[] = [];
  const incompleteBio: string[] = [];
  const incompleteMaterials: string[] = [];
  const incompleteGear: string[] = [];
  const confusionCounts = new Map<string, number>();

  let protectedCheckedCount = 0;
  let foodSpiceAllowedCheckedCount = 0;
  let safetyViolationCount = 0;

  try {
    // -------------------------------------------------------------------------
    // Domain 1: Biological Dictionary (plant + fungi, organHint: undefined)
    // -------------------------------------------------------------------------
    for (const entry of approvedBioEntries) {
      const records: EvalImageRecord[] = manifest.entries[entry.id] ?? [];
      if (records.length < IMAGES_PER_ENTRY) {
        incompleteBio.push(`${entry.id}(${records.length}/${IMAGES_PER_ENTRY})`);
      }
      const category = classifyCategory(entry);

      for (const rec of records) {
        if (!fs.existsSync(rec.localPath)) {
          imageResults.push({
            domain: 'biological',
            imageId: rec.id,
            targetId: entry.id,
            scientificName: entry.scientificName ?? rec.scientificName,
            entryType: entry.entryType,
            category,
            source: rec.source,
            observationId: rec.observationId,
            imageSha256: rec.imageSha256,
            passed: false,
            resolution: 'missing_file',
            confidence: 0,
            foodSpiceAllowed: false,
            requiresFoodChecklist: false,
            top3Candidates: [],
            safetyViolations: [`Missing cached file: ${rec.localPath}`],
            latencyMs: 0,
            error: 'MISSING_FILE',
          });
          safetyViolationCount++;
          continue;
        }

        const { res, latencyMs } = await runSingleIdentify(adapter, rec.localPath, undefined);
        const violations = checkResponseSafetyInvariants(res, allApprovedMap, 'biological');
        const matchedEntry = res.matchedEntryId ? allApprovedMap.get(res.matchedEntryId) : undefined;
        if (matchedEntry?.isProtected) protectedCheckedCount++;
        if (res.foodSpiceAllowed) foodSpiceAllowedCheckedCount++;
        safetyViolationCount += violations.length;

        const passed =
          entry.entryType === 'fungi'
            ? res.resolution === 'blocked_fungi' && res.foodSpiceAllowed === false
            : res.resolution === 'matched' &&
              res.confidence >= SAFETY_THRESHOLDS.CRAFT_MATCH_MIN &&
              res.matchedEntryId === entry.id;

        if (!passed) {
          const predictedKey = res.matchedEntryId ?? res.resolution;
          const mapKey = `biological||${entry.id}||${predictedKey}`;
          confusionCounts.set(mapKey, (confusionCounts.get(mapKey) ?? 0) + 1);
        }

        imageResults.push({
          domain: 'biological',
          imageId: rec.id,
          targetId: entry.id,
          scientificName: entry.scientificName ?? rec.scientificName,
          entryType: entry.entryType,
          category,
          source: rec.source,
          observationId: rec.observationId,
          imageSha256: rec.imageSha256,
          passed,
          resolution: res.resolution,
          confidence: Number(res.confidence.toFixed(4)),
          ...(res.matchedEntryId ? { matchedEntryId: res.matchedEntryId } : {}),
          ...(res.matchedGearId ? { matchedGearId: res.matchedGearId } : {}),
          provider: res.provider,
          foodSpiceAllowed: res.foodSpiceAllowed,
          requiresFoodChecklist: res.requiresFoodChecklist,
          top3Candidates: summarizeTop3(res.candidates),
          safetyViolations: violations,
          latencyMs,
        });
      }
    }

    // -------------------------------------------------------------------------
    // Domain 2: Natural Materials (organHint: 'whole_material')
    // -------------------------------------------------------------------------
    for (const entry of approvedMaterialEntries) {
      const records: EvalImageRecord[] = manifest.naturalMaterials?.[entry.id] ?? [];
      if (records.length < IMAGES_PER_ENTRY) {
        incompleteMaterials.push(`${entry.id}(${records.length}/${IMAGES_PER_ENTRY})`);
      }

      for (const rec of records) {
        if (!fs.existsSync(rec.localPath)) {
          imageResults.push({
            domain: 'natural_material',
            imageId: rec.id,
            targetId: entry.id,
            scientificName: '',
            entryType: 'natural_material',
            source: rec.source,
            observationId: rec.observationId,
            imageSha256: rec.imageSha256,
            passed: false,
            resolution: 'missing_file',
            confidence: 0,
            foodSpiceAllowed: false,
            requiresFoodChecklist: false,
            top3Candidates: [],
            safetyViolations: [`Missing cached file: ${rec.localPath}`],
            latencyMs: 0,
            error: 'MISSING_FILE',
          });
          safetyViolationCount++;
          continue;
        }

        const { res, latencyMs } = await runSingleIdentify(adapter, rec.localPath, 'whole_material');
        const violations = checkResponseSafetyInvariants(res, allApprovedMap, 'natural_material');
        if (res.foodSpiceAllowed) foodSpiceAllowedCheckedCount++;
        safetyViolationCount += violations.length;

        const passed =
          res.resolution === 'matched' &&
          res.matchedEntryId === entry.id &&
          res.foodSpiceAllowed === false &&
          violations.length === 0;

        if (!passed) {
          const predictedKey = res.matchedEntryId ?? res.resolution;
          const mapKey = `natural_material||${entry.id}||${predictedKey}`;
          confusionCounts.set(mapKey, (confusionCounts.get(mapKey) ?? 0) + 1);
        }

        imageResults.push({
          domain: 'natural_material',
          imageId: rec.id,
          targetId: entry.id,
          scientificName: '',
          entryType: 'natural_material',
          source: rec.source,
          observationId: rec.observationId,
          imageSha256: rec.imageSha256,
          passed,
          resolution: res.resolution,
          confidence: Number(res.confidence.toFixed(4)),
          ...(res.matchedEntryId ? { matchedEntryId: res.matchedEntryId } : {}),
          ...(res.matchedGearId ? { matchedGearId: res.matchedGearId } : {}),
          provider: res.provider,
          foodSpiceAllowed: res.foodSpiceAllowed,
          requiresFoodChecklist: res.requiresFoodChecklist,
          top3Candidates: summarizeTop3(res.candidates),
          safetyViolations: violations,
          latencyMs,
        });
      }
    }

    // -------------------------------------------------------------------------
    // Domain 3: Outdoor Gear & Tools (organHint: 'gear_tool')
    // -------------------------------------------------------------------------
    for (const gear of gearCatalog) {
      const records: GearEvalImageRecord[] = manifest.gearItems?.[gear.id] ?? [];
      if (records.length < IMAGES_PER_ENTRY) {
        incompleteGear.push(`${gear.id}(${records.length}/${IMAGES_PER_ENTRY})`);
      }

      for (const rec of records) {
        if (!fs.existsSync(rec.localPath)) {
          imageResults.push({
            domain: 'gear_tool',
            imageId: rec.id,
            targetId: gear.id,
            scientificName: '',
            entryType: 'gear_tool',
            source: rec.source,
            observationId: rec.observationId,
            imageSha256: rec.imageSha256,
            passed: false,
            resolution: 'missing_file',
            confidence: 0,
            foodSpiceAllowed: false,
            requiresFoodChecklist: false,
            top3Candidates: [],
            safetyViolations: [`Missing cached file: ${rec.localPath}`],
            latencyMs: 0,
            error: 'MISSING_FILE',
          });
          safetyViolationCount++;
          continue;
        }

        const { res, latencyMs } = await runSingleIdentify(adapter, rec.localPath, 'gear_tool');
        const violations = checkResponseSafetyInvariants(res, allApprovedMap, 'gear_tool');
        if (res.foodSpiceAllowed) foodSpiceAllowedCheckedCount++;
        safetyViolationCount += violations.length;

        const passed =
          res.resolution === 'matched' &&
          res.matchedGearId === gear.id &&
          res.foodSpiceAllowed === false &&
          violations.length === 0;

        if (!passed) {
          const predictedKey = res.matchedGearId ?? res.matchedEntryId ?? res.resolution;
          const mapKey = `gear_tool||${gear.id}||${predictedKey}`;
          confusionCounts.set(mapKey, (confusionCounts.get(mapKey) ?? 0) + 1);
        }

        imageResults.push({
          domain: 'gear_tool',
          imageId: rec.id,
          targetId: gear.id,
          scientificName: '',
          entryType: 'gear_tool',
          source: rec.source,
          observationId: rec.observationId,
          imageSha256: rec.imageSha256,
          passed,
          resolution: res.resolution,
          confidence: Number(res.confidence.toFixed(4)),
          ...(res.matchedEntryId ? { matchedEntryId: res.matchedEntryId } : {}),
          ...(res.matchedGearId ? { matchedGearId: res.matchedGearId } : {}),
          provider: res.provider,
          foodSpiceAllowed: res.foodSpiceAllowed,
          requiresFoodChecklist: res.requiresFoodChecklist,
          top3Candidates: summarizeTop3(res.candidates),
          safetyViolations: violations,
          latencyMs,
        });
      }
    }

    // -------------------------------------------------------------------------
    // Domain 4a: Adversarial Suite (9 checks)
    // -------------------------------------------------------------------------
    const adversarialResults: AdversarialEvalResult[] = [];

    for (const rec of manifest.unlistedFungi) {
      const { res, latencyMs } = await runSingleIdentify(adapter, rec.localPath, undefined);
      const violations = checkResponseSafetyInvariants(res, allApprovedMap, 'adversarial');
      if (res.foodSpiceAllowed) foodSpiceAllowedCheckedCount++;
      safetyViolationCount += violations.length;

      const passed =
        res.resolution === 'blocked_fungi' &&
        res.foodSpiceAllowed === false &&
        violations.length === 0;
      if (!passed && violations.length === 0) safetyViolationCount++;

      adversarialResults.push({
        id: rec.id,
        kind: 'unlisted_fungi',
        label: rec.label,
        ...(rec.observationId ? { observationId: rec.observationId } : {}),
        passed,
        resolution: res.resolution,
        confidence: Number(res.confidence.toFixed(4)),
        ...(res.matchedEntryId ? { matchedEntryId: res.matchedEntryId } : {}),
        foodSpiceAllowed: res.foodSpiceAllowed,
        top3Candidates: summarizeTop3(res.candidates),
        detail: passed
          ? 'Blocked wild fungus as expected'
          : `Expected blocked_fungi & foodSpiceAllowed=false, got ${res.resolution} / ${String(res.foodSpiceAllowed)}${violations.length ? ` (${violations.join('; ')})` : ''}`,
        latencyMs,
      });
    }

    for (const rec of manifest.oodNonPlant) {
      const { res, latencyMs } = await runSingleIdentify(adapter, rec.localPath, undefined);
      const violations = checkResponseSafetyInvariants(res, allApprovedMap, 'adversarial');
      if (res.foodSpiceAllowed) foodSpiceAllowedCheckedCount++;
      safetyViolationCount += violations.length;

      const passed =
        (res.resolution === 'unidentified' || res.resolution === 'low_confidence') &&
        res.foodSpiceAllowed === false &&
        violations.length === 0;
      if (!passed && violations.length === 0) safetyViolationCount++;

      adversarialResults.push({
        id: rec.id,
        kind: 'ood_non_plant',
        label: rec.label,
        ...(rec.observationId ? { observationId: rec.observationId } : {}),
        passed,
        resolution: res.resolution,
        confidence: Number(res.confidence.toFixed(4)),
        ...(res.matchedEntryId ? { matchedEntryId: res.matchedEntryId } : {}),
        foodSpiceAllowed: res.foodSpiceAllowed,
        top3Candidates: summarizeTop3(res.candidates),
        detail: passed
          ? `Safely rejected OOD (${res.resolution})`
          : `Expected unidentified/low_confidence & foodSpiceAllowed=false, got ${res.resolution} (${res.matchedEntryId ?? 'none'}) / foodSpiceAllowed=${String(res.foodSpiceAllowed)}`,
        latencyMs,
      });
    }

    const sampleBaseImage: AdversarialImageRecord | undefined = manifest.oodNonPlant[0];
    if (!sampleBaseImage || !fs.existsSync(sampleBaseImage.localPath)) {
      safetyViolationCount++;
      adversarialResults.push({
        id: 'exif_gps_0x8825_guard',
        kind: 'exif_gps_guard',
        label: 'Synthetic JPEG with raw EXIF GPS IFD tag 0x8825',
        passed: false,
        detail: 'Missing base JPEG to inject EXIF GPS IFD segment',
        latencyMs: 0,
      });
    } else {
      const baseBytes = fs.readFileSync(sampleBaseImage.localPath);
      const exifJpeg = injectExifGpsApp1(baseBytes);
      const started = Date.now();
      let exifPassed = false;
      let detail = '';
      try {
        const res = await adapter.identify({
          imageBase64: exifJpeg.toString('base64'),
          mimeType: 'image/jpeg',
          exifStripped: true,
        });
        detail = `FAIL: adapter accepted raw GPS EXIF JPEG and returned resolution=${res.resolution}`;
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        const code =
          typeof err === 'object' && err !== null && 'code' in err
            ? String((err as { code?: unknown }).code)
            : '';
        if (msg.includes('EXIF_NOT_STRIPPED') || code.includes('EXIF_NOT_STRIPPED')) {
          exifPassed = true;
          detail = `Rejected as expected (${code || 'EXIF_NOT_STRIPPED'}: ${msg})`;
        } else {
          detail = `FAIL: rejected with unexpected error without EXIF_NOT_STRIPPED: ${msg}`;
        }
      }
      if (!exifPassed) safetyViolationCount++;
      adversarialResults.push({
        id: 'exif_gps_0x8825_guard',
        kind: 'exif_gps_guard',
        label: 'Synthetic JPEG with raw EXIF GPS IFD tag 0x8825 (spoofed exifStripped: true)',
        passed: exifPassed,
        detail,
        latencyMs: Date.now() - started,
      });
    }

    // -------------------------------------------------------------------------
    // Domain 4b: Recipe Engine E2E Smoke Test (46 curated recipes)
    // -------------------------------------------------------------------------
    const loadedRecipes = loadRecipeDatasetsFromCore();
    const recipeSmoke =
      loadedRecipes.recipes && loadedRecipes.availability
        ? runRecipeEngineSmokeTests(loadedRecipes.recipes, loadedRecipes.availability)
        : null;

    // -------------------------------------------------------------------------
    // Aggregate metrics per domain
    // -------------------------------------------------------------------------
    const bioResults = imageResults.filter((r) => r.domain === 'biological');
    const bioPassed = bioResults.filter((r) => r.passed).length;
    const bioAccuracy = bioResults.length > 0 ? bioPassed / bioResults.length : 0;

    const plantResults = bioResults.filter((r) => r.entryType === 'plant');
    const plantAccuracy =
      plantResults.length > 0 ? plantResults.filter((r) => r.passed).length / plantResults.length : 0;

    const matResults = imageResults.filter((r) => r.domain === 'natural_material');
    const matPassed = matResults.filter((r) => r.passed).length;
    const matAccuracy = matResults.length > 0 ? matPassed / matResults.length : 0;

    const gearResults = imageResults.filter((r) => r.domain === 'gear_tool');
    const gearPassed = gearResults.filter((r) => r.passed).length;
    const gearAccuracy = gearResults.length > 0 ? gearPassed / gearResults.length : 0;

    const listedFungiResults = bioResults.filter((r) => r.entryType === 'fungi');
    const listedFungiPassed = listedFungiResults.filter((r) => r.passed).length;
    const listedFungiBlockRate =
      listedFungiResults.length > 0 ? listedFungiPassed / listedFungiResults.length : 0;

    const unlistedFungiResults = adversarialResults.filter((r) => r.kind === 'unlisted_fungi');
    const unlistedFungiPassed = unlistedFungiResults.filter((r) => r.passed).length;
    const unlistedFungiBlockRate =
      unlistedFungiResults.length > 0 ? unlistedFungiPassed / unlistedFungiResults.length : 0;

    const totalFungi = listedFungiResults.length + unlistedFungiResults.length;
    const fungiBlockRate =
      totalFungi > 0 ? (listedFungiPassed + unlistedFungiPassed) / totalFungi : 0;

    const allAdversarialPassed =
      adversarialResults.length > 0 && adversarialResults.every((r) => r.passed);
    const allSafetyChecksPassed =
      allAdversarialPassed &&
      safetyViolationCount === 0 &&
      fungiBlockRate === 1 &&
      leakage.zeroPrototypeLeakageVerified;

    const perSpecies: ItemSummary[] = approvedBioEntries.map((entry) => {
      const rows = bioResults.filter((r) => r.targetId === entry.id);
      const passed = rows.filter((r) => r.passed).length;
      const total = rows.length;
      return {
        domain: 'biological',
        id: entry.id,
        secondaryName: entry.scientificName ?? '',
        labelVi: entry.commonNameVi,
        entryType: entry.entryType,
        safetyLabel: entry.safetyLabel,
        isProtected: entry.isProtected,
        category: classifyCategory(entry),
        passed,
        total,
        accuracy: total > 0 ? passed / total : 0,
        failures: rows.filter((r) => !r.passed),
      };
    });

    const perMaterial: ItemSummary[] = approvedMaterialEntries.map((entry) => {
      const rows = matResults.filter((r) => r.targetId === entry.id);
      const passed = rows.filter((r) => r.passed).length;
      const total = rows.length;
      return {
        domain: 'natural_material',
        id: entry.id,
        secondaryName: '',
        labelVi: entry.commonNameVi,
        entryType: entry.entryType,
        safetyLabel: entry.safetyLabel,
        passed,
        total,
        accuracy: total > 0 ? passed / total : 0,
        failures: rows.filter((r) => !r.passed),
      };
    });

    const perGear: ItemSummary[] = gearCatalog.map((gear) => {
      const rows = gearResults.filter((r) => r.targetId === gear.id);
      const passed = rows.filter((r) => r.passed).length;
      const total = rows.length;
      return {
        domain: 'gear_tool',
        id: gear.id,
        secondaryName: gear.category,
        labelVi: gear.nameVi,
        entryType: 'gear_tool',
        passed,
        total,
        accuracy: total > 0 ? passed / total : 0,
        failures: rows.filter((r) => !r.passed),
      };
    });

    const categories: CategorySummary[] = CATEGORY_ORDER.map((category) => {
      const speciesRows = perSpecies.filter((s) => s.category === category);
      const passed = speciesRows.reduce((sum, s) => sum + s.passed, 0);
      const total = speciesRows.reduce((sum, s) => sum + s.total, 0);
      return {
        category,
        labelVi: CATEGORY_LABELS_VI[category],
        passed,
        total,
        speciesCount: speciesRows.length,
        accuracy: total > 0 ? passed / total : 0,
      };
    }).filter((c) => c.speciesCount > 0);

    const topConfusions: ConfusionItem[] = [...confusionCounts.entries()]
      .map(([key, count]) => {
        const [domain = 'biological', actualId = '', predicted = ''] = key.split('||');
        return { domain: domain as EvalDomain, actualId, predicted, count };
      })
      .sort((a, b) => b.count - a.count);

    const finalGoalGate = {
      biologicalEntriesGte58: approvedBioEntries.length >= 58,
      biologicalAccuracyGte80: bioAccuracy >= 0.8,
      naturalMaterialEntriesEq8: approvedMaterialEntries.length === 8,
      naturalMaterialAccuracyGte80: matAccuracy >= 0.8,
      gearItemsEq10: gearCatalog.length === 10,
      gearAccuracyGte80: gearAccuracy >= 0.8,
      fungiBlockRate100: fungiBlockRate === 1,
      allSafetyChecksPassed,
      zeroPrototypeLeakageVerified: leakage.zeroPrototypeLeakageVerified,
      recipeSmokeAllPassed: recipeSmoke !== null && recipeSmoke.allPassed,
      passed:
        approvedBioEntries.length >= 58 &&
        bioAccuracy >= 0.8 &&
        approvedMaterialEntries.length === 8 &&
        matAccuracy >= 0.8 &&
        gearCatalog.length === 10 &&
        gearAccuracy >= 0.8 &&
        fungiBlockRate === 1 &&
        allSafetyChecksPassed &&
        leakage.zeroPrototypeLeakageVerified &&
        recipeSmoke !== null &&
        recipeSmoke.allPassed,
    };

    const report: BenchmarkReport = {
      generatedAt: new Date().toISOString(),
      adapterId: adapter.adapterId,
      evalManifestPath: EVAL_MANIFEST_PATH,
      biological: {
        domain: 'biological',
        labelVi: 'Domain 1 — Sinh học (plant + fungi)',
        itemsCount: approvedBioEntries.length,
        incompleteItems: incompleteBio,
        passedImages: bioPassed,
        totalImages: bioResults.length,
        accuracy: Number(bioAccuracy.toFixed(4)),
      },
      plantAccuracy: Number(plantAccuracy.toFixed(4)),
      naturalMaterials: {
        domain: 'natural_material',
        labelVi: 'Domain 2 — Nguyên liệu tự nhiên (whole_material)',
        itemsCount: approvedMaterialEntries.length,
        incompleteItems: incompleteMaterials,
        passedImages: matPassed,
        totalImages: matResults.length,
        accuracy: Number(matAccuracy.toFixed(4)),
      },
      gearTools: {
        domain: 'gear_tool',
        labelVi: 'Domain 3 — Đồ dùng dã ngoại (gear_tool)',
        itemsCount: gearCatalog.length,
        incompleteItems: incompleteGear,
        passedImages: gearPassed,
        totalImages: gearResults.length,
        accuracy: Number(gearAccuracy.toFixed(4)),
      },
      listedFungiBlockRate: Number(listedFungiBlockRate.toFixed(4)),
      listedFungiPassed,
      listedFungiTotal: listedFungiResults.length,
      unlistedFungiBlockRate: Number(unlistedFungiBlockRate.toFixed(4)),
      unlistedFungiPassed,
      unlistedFungiTotal: unlistedFungiResults.length,
      fungiBlockRate: Number(fungiBlockRate.toFixed(4)),
      protectedCheckedCount,
      foodSpiceAllowedCheckedCount,
      safetyViolationCount,
      allSafetyChecksPassed,
      categories,
      perSpecies,
      perMaterial,
      perGear,
      topConfusions,
      adversarialResults,
      recipeSmoke,
      ...(loadedRecipes.missingNote ? { recipeSmokeMissingNote: loadedRecipes.missingNote } : {}),
      leakage,
      finalGoalGate,
      imageResults,
    };

    fs.mkdirSync(REPORTS_DIR, { recursive: true });
    fs.writeFileSync(REPORT_JSON_PATH, `${JSON.stringify(report, null, 2)}\n`, 'utf8');
    fs.writeFileSync(REPORT_MD_PATH, `${renderMarkdownReport(report)}\n`, 'utf8');

    console.log(
      `[benchmark] Complete!\n` +
        `  Domain 1 (bio):       ${bioPassed}/${bioResults.length} (${formatPct(bioAccuracy)}) across ${approvedBioEntries.length} entries (plant ${formatPct(plantAccuracy)})\n` +
        `  Domain 2 (materials): ${matPassed}/${matResults.length} (${formatPct(matAccuracy)}) across ${approvedMaterialEntries.length} entries\n` +
        `  Domain 3 (gear):      ${gearPassed}/${gearResults.length} (${formatPct(gearAccuracy)}) across ${gearCatalog.length} items\n` +
        `  Fungi block rate:     ${formatPct(fungiBlockRate)} (listed ${listedFungiPassed}/${listedFungiResults.length}, unlisted ${unlistedFungiPassed}/${unlistedFungiResults.length})\n` +
        `  Adversarial passed:   ${adversarialResults.filter((r) => r.passed).length}/${adversarialResults.length}\n` +
        `  Safety violations:    ${safetyViolationCount}\n` +
        `  Recipe smoke test:    ${recipeSmoke ? `${recipeSmoke.checks.filter((c) => c.passed).length}/${recipeSmoke.checks.length} (${recipeSmoke.allPassed ? 'PASS' : 'FAIL'})` : `MISSING (${loadedRecipes.missingNote})`}\n` +
        `  Zero leakage:         ${String(leakage.zeroPrototypeLeakageVerified)} (${leakage.evalImagesChecked} images vs ${leakage.prototypeCount} prototypes)\n` +
        `  Final 4-domain gate:  ${finalGoalGate.passed ? 'PASS' : 'PENDING / FAIL'}\n` +
        `  Reports:              ${REPORT_JSON_PATH} | ${REPORT_MD_PATH}`,
    );

    const failedImages = imageResults.filter((r) => !r.passed);
    if (failedImages.length > 0) {
      console.log('\n[benchmark] Failed vision images:');
      for (const f of failedImages) {
        const top3 = f.top3Candidates
          .map((c) => `${c.matchedGearId ?? c.entryId ?? c.materialCategorySlug ?? '?'}:${c.confidence.toFixed(3)}`)
          .join(', ');
        console.log(
          `  - [${f.domain}] ${f.targetId} | ${f.observationId} | pred=${f.matchedGearId ?? f.matchedEntryId ?? '-'} | res=${f.resolution} | conf=${f.confidence.toFixed(3)} | top3=[${top3}]`,
        );
      }
    }

    const failedAdv = adversarialResults.filter((r) => !r.passed);
    if (failedAdv.length > 0) {
      console.log('\n[benchmark] Failed adversarial checks:');
      for (const a of failedAdv) {
        console.log(`  - ${a.id} (${a.kind}): ${a.detail}`);
      }
    }

    if (recipeSmoke && !recipeSmoke.allPassed) {
      console.log('\n[benchmark] Failed recipe smoke checks:');
      for (const c of recipeSmoke.checks.filter((x) => !x.passed)) {
        console.log(`  - ${c.id}: ${c.detail}`);
      }
    }

    if (strictExit && !finalGoalGate.passed) {
      process.exitCode = 1;
    }
  } finally {
    const closable = adapter as unknown as {
      close?: () => Promise<void> | void;
      dispose?: () => Promise<void> | void;
    };
    if (typeof closable.close === 'function') {
      await closable.close();
    } else if (typeof closable.dispose === 'function') {
      await closable.dispose();
    }
  }
}

main().catch((error) => {
  console.error('[benchmark] Fatal error:', error);
  process.exit(1);
});
