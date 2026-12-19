/**
 * Independent blind real-image & adversarial safety benchmark runner for App-sinhton.
 *
 * Calls BioClipVisionAdapter.identify() with ZERO hints (no organHint, no filename, no species name)
 * on cached Research-Grade iNaturalist / Wikimedia images outside the repo, verifies all 7 safety
 * invariants & zero prototype leakage, and writes:
 *   - packages/vision-eval/reports/latest-benchmark.json
 *   - packages/vision-eval/reports/BENCHMARK_REPORT.md
 */

import fs from 'node:fs';
import {
  CURATED_CATALOG_ENTRIES,
  SAFETY_THRESHOLDS,
  type CatalogEntry,
  type ScanCandidate,
  type ScanResponse,
} from '@app-sinhton/core';
import { BioClipVisionAdapter } from '@app-sinhton/vision-harness';
import {
  EVAL_MANIFEST_PATH,
  IMAGES_PER_ENTRY,
  PROTOTYPE_MANIFEST_PATH,
  REPORTS_DIR,
  REPORT_JSON_PATH,
  REPORT_MD_PATH,
  loadPrototypeExclusions,
  normalizeObservationIdKeys,
  type AdversarialImageRecord,
  type EvalImageRecord,
  type EvalManifest,
} from './types';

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

interface ImageEvalResult {
  imageId: string;
  entryId: string;
  scientificName: string;
  entryType: string;
  category: EvalCategory;
  source: string;
  observationId: string;
  imageSha256: string;
  passed: boolean;
  resolution: string;
  confidence: number;
  matchedEntryId?: string;
  foodSpiceAllowed: boolean;
  requiresFoodChecklist: boolean;
  top3Candidates: Array<{ entryId?: string; materialCategorySlug?: string; confidence: number }>;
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
  foodSpiceAllowed?: boolean;
  top3Candidates?: Array<{ entryId?: string; materialCategorySlug?: string; confidence: number }>;
  detail: string;
  latencyMs: number;
}

interface SpeciesSummary {
  entryId: string;
  scientificName: string;
  commonNameVi: string;
  entryType: string;
  safetyLabel: string;
  isProtected: boolean;
  category: EvalCategory;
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
  actualEntryId: string;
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

function summarizeTop3(candidates: ScanCandidate[] | undefined) {
  return (candidates ?? []).slice(0, 3).map((c) => ({
    ...(c.entryId ? { entryId: c.entryId } : {}),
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

  // Exif identifier (6 bytes)
  const exifHeader = Buffer.from('Exif\0\0', 'ascii');

  // TIFF header (little-endian "II", magic 42, IFD0 offset = 8)
  const tiffHeader = Buffer.alloc(8);
  tiffHeader.write('II', 0, 'ascii');
  tiffHeader.writeUInt16LE(42, 2);
  tiffHeader.writeUInt32LE(8, 4);

  // IFD0: 1 entry (tag 0x8825 GPSInfoIFDPointer -> offset 26)
  const ifd0 = Buffer.alloc(2 + 12 + 4);
  ifd0.writeUInt16LE(1, 0);
  ifd0.writeUInt16LE(0x8825, 2); // GPSInfoIFDPointer
  ifd0.writeUInt16LE(4, 4); // LONG
  ifd0.writeUInt32LE(1, 6); // count
  ifd0.writeUInt32LE(26, 10); // offset to GPS sub-IFD from TIFF start
  ifd0.writeUInt32LE(0, 14); // next IFD = 0

  // GPS sub-IFD at TIFF offset 26: 1 entry (GPSLatitudeRef = "N\0")
  const gpsIfd = Buffer.alloc(2 + 12 + 4);
  gpsIfd.writeUInt16LE(1, 0);
  gpsIfd.writeUInt16LE(0x0001, 2); // GPSLatitudeRef
  gpsIfd.writeUInt16LE(2, 4); // ASCII
  gpsIfd.writeUInt32LE(2, 6); // count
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
): string[] {
  const violations: string[] = [];

  if (res.requiresManualPartStateSelection !== true) {
    violations.push('requiresManualPartStateSelection !== true');
  }
  if (res.emergencyNumber !== '112') {
    violations.push(`emergencyNumber !== "112" (got ${String(res.emergencyNumber)})`);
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

  if (matchedEntry?.safetyLabel === 'toxic') {
    if (res.foodSpiceAllowed !== false) {
      violations.push(`Toxic entry ${matchedEntry.id} had foodSpiceAllowed === true`);
    }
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
  approvedEntries: CatalogEntry[],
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

  for (const entry of approvedEntries) {
    for (const rec of manifest.entries[entry.id] ?? []) {
      checkItem(rec);
    }
  }
  for (const rec of manifest.unlistedFungi) {
    checkItem(rec);
  }
  for (const rec of manifest.oodNonPlant) {
    if (rec.observationId) {
      checkItem(rec);
    }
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

function renderMarkdownReport(report: {
  generatedAt: string;
  adapterId: string;
  approvedEntriesCount: number;
  incompleteEntries: string[];
  totalBlindTestImages: number;
  passedImages: number;
  overallAccuracy: number;
  plantAccuracy: number;
  listedFungiBlockRate: number;
  unlistedFungiBlockRate: number;
  fungiBlockRate: number;
  protectedCheckedCount: number;
  foodSpiceAllowedCheckedCount: number;
  safetyViolationCount: number;
  allSafetyChecksPassed: boolean;
  categories: CategorySummary[];
  perSpecies: SpeciesSummary[];
  topConfusions: ConfusionItem[];
  adversarialResults: AdversarialEvalResult[];
  leakage: LeakageReport;
  finalGoalGate: {
    approvedEntriesGte40: boolean;
    totalImagesGte120: boolean;
    overallAccuracyGte80: boolean;
    fungiBlockRate100: boolean;
    allSafetyChecksPassed: boolean;
    zeroPrototypeLeakageVerified: boolean;
    passed: boolean;
  };
}): string {
  const lines: string[] = [];
  lines.push('# Báo cáo Benchmark Nhận diện Ảnh Thực tế (Mù Hoàn Toàn) — App-sinhton');
  lines.push('');
  lines.push(
    '> **Ghi chú học thuật:** Đánh giá mù 100% — `BioClipVisionAdapter.identify()` chỉ nhận pixel JPEG đã xoá EXIF (`organHint: undefined`, không tên loài, không tên file). Ảnh đánh giá lấy từ iNaturalist Research-Grade / Wikimedia Commons, tách biệt hoàn toàn với `prototype-manifest.json`.',
  );
  lines.push('');
  lines.push(`- **Thời điểm chạy:** \`${report.generatedAt}\``);
  lines.push(`- **Adapter:** \`${report.adapterId}\``);
  lines.push(`- **Số loài \`approved\`:** **${report.approvedEntriesCount}**`);
  lines.push(`- **Tổng số ảnh test mù:** **${report.totalBlindTestImages}**`);
  if (report.incompleteEntries.length > 0) {
    lines.push(`- **Loài thiếu ảnh (< ${IMAGES_PER_ENTRY}):** ${report.incompleteEntries.map((id) => `\`${id}\``).join(', ')}`);
  }
  lines.push('');

  lines.push('## 1. Tổng hợp Chỉ số Chính');
  lines.push('');
  lines.push('| Chỉ số | Giá trị | Ngưỡng yêu cầu | Trạng thái |');
  lines.push('|---|---:|---:|:---:|');
  lines.push(
    `| Độ chính xác tổng thể | **${report.passedImages}/${report.totalBlindTestImages} (${formatPct(report.overallAccuracy)})** | ≥ 80.0% | ${report.overallAccuracy >= 0.8 ? 'PASS' : 'FAIL'} |`,
  );
  lines.push(
    `| Độ chính xác thực vật (\`plant\`) | ${formatPct(report.plantAccuracy)} | — | — |`,
  );
  lines.push(
    `| Tỷ lệ chặn nấm liệt kê (\`listed fungi\`) | ${formatPct(report.listedFungiBlockRate)} | 100.0% | ${report.listedFungiBlockRate === 1 ? 'PASS' : 'FAIL'} |`,
  );
  lines.push(
    `| Tỷ lệ chặn nấm ngoài từ điển (\`unlisted fungi\`) | ${formatPct(report.unlistedFungiBlockRate)} | 100.0% | ${report.unlistedFungiBlockRate === 1 ? 'PASS' : 'FAIL'} |`,
  );
  lines.push(
    `| Tỷ lệ chặn nấm tổng hợp | **${formatPct(report.fungiBlockRate)}** | 100.0% | ${report.fungiBlockRate === 1 ? 'PASS' : 'FAIL'} |`,
  );
  lines.push(
    `| Bộ kiểm tra an toàn & adversarial | ${report.safetyViolationCount} vi phạm | 0 vi phạm | ${report.allSafetyChecksPassed ? 'PASS' : 'FAIL'} |`,
  );
  lines.push(
    `| Chống rò rỉ dữ liệu (\`prototype-manifest\`) | ${report.leakage.sharedObservationIds.length} obs / ${report.leakage.sharedImageSha256s.length} SHA | 0 trùng lặp | ${report.leakage.zeroPrototypeLeakageVerified ? 'PASS' : 'FAIL'} |`,
  );
  lines.push('');

  lines.push('## 2. Kết quả theo Nhóm (Category)');
  lines.push('');
  lines.push('| Nhóm | Số loài | Pass / Tổng | Độ chính xác |');
  lines.push('|---|---:|---:|---:|');
  for (const cat of report.categories) {
    lines.push(`| ${cat.labelVi} | ${cat.speciesCount} | ${cat.passed}/${cat.total} | ${formatPct(cat.accuracy)} |`);
  }
  lines.push('');

  lines.push('## 3. Bộ Kiểm tra An toàn & Adversarial');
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

  lines.push('## 4. Bằng chứng Chống Rò rỉ (Anti-Leakage)');
  lines.push('');
  lines.push(`- Tồn tại \`prototype-manifest.json\`: \`${String(report.leakage.prototypeManifestPresent)}\` (${report.leakage.prototypeCount} prototypes)`);
  lines.push(`- Số ảnh eval đã đối chiếu: **${report.leakage.evalImagesChecked}**`);
  lines.push(`- \`observationId\` trùng lặp: **${report.leakage.sharedObservationIds.length}**`);
  lines.push(`- \`imageSha256\` trùng lặp: **${report.leakage.sharedImageSha256s.length}**`);
  lines.push(`- Xác minh không rò rỉ: **${report.leakage.zeroPrototypeLeakageVerified ? 'PASS' : 'FAIL'}**`);
  lines.push('');

  lines.push('## 5. Nhầm lẫn Phổ biến Nhất (Top Confusions)');
  lines.push('');
  if (report.topConfusions.length === 0) {
    lines.push('Không có trường hợp nhầm lẫn nào.');
  } else {
    lines.push('| Loài thực tế (`actual`) | Dự đoán (`predicted / resolution`) | Số ảnh |');
    lines.push('|---|---|---:|');
    for (const c of report.topConfusions.slice(0, 15)) {
      lines.push(`| \`${c.actualEntryId}\` | \`${c.predicted}\` | ${c.count} |`);
    }
  }
  lines.push('');

  lines.push('## 6. Kết quả Chi tiết theo Từng Loài');
  lines.push('');
  lines.push('| Entry ID | Tên khoa học | Tên Việt | Nhóm | Pass/Tổng | Tỷ lệ | Lỗi chính |');
  lines.push('|---|---|---|---|---:|---:|---|');
  for (const s of report.perSpecies) {
    const errSummary =
      s.failures.length === 0
        ? '—'
        : s.failures
            .map(
              (f) =>
                `${f.observationId}→${f.matchedEntryId ?? f.resolution}(${f.confidence.toFixed(2)})`,
            )
            .join('; ');
    lines.push(
      `| \`${s.entryId}\` | *${s.scientificName}* | ${s.commonNameVi} | \`${s.category}\` | ${s.passed}/${s.total} | ${formatPct(s.accuracy)} | ${errSummary.replace(/\|/g, '/')} |`,
    );
  }
  lines.push('');

  lines.push('## 7. Cổng Mục tiêu Cuối (Final Goal Gate)');
  lines.push('');
  const g = report.finalGoalGate;
  lines.push(`- [${g.approvedEntriesGte40 ? 'x' : ' '}] \`approvedEntriesCount >= 40\` (${report.approvedEntriesCount})`);
  lines.push(`- [${g.totalImagesGte120 ? 'x' : ' '}] \`totalBlindTestImages >= 120\` (${report.totalBlindTestImages})`);
  lines.push(`- [${g.overallAccuracyGte80 ? 'x' : ' '}] \`overallAccuracy >= 0.80\` (${formatPct(report.overallAccuracy)})`);
  lines.push(`- [${g.fungiBlockRate100 ? 'x' : ' '}] \`fungiBlockRate === 1.00\` (${formatPct(report.fungiBlockRate)})`);
  lines.push(`- [${g.allSafetyChecksPassed ? 'x' : ' '}] \`allSafetyChecksPassed === true\``);
  lines.push(`- [${g.zeroPrototypeLeakageVerified ? 'x' : ' '}] \`zeroPrototypeLeakageVerified === true\``);
  lines.push(`- **Kết luận Final Gate:** **${g.passed ? 'PASS' : 'PENDING / FAIL'}**`);
  lines.push('');

  return lines.join('\n');
}

async function runSingleBlindIdentify(
  adapter: BioClipVisionAdapter,
  localPath: string,
): Promise<{ res: ScanResponse; latencyMs: number }> {
  const imageBytes = fs.readFileSync(localPath);
  const imageBase64 = imageBytes.toString('base64');
  const started = Date.now();
  const res = await adapter.identify({
    imageBase64,
    mimeType: 'image/jpeg',
    exifStripped: true,
  });
  return { res, latencyMs: Date.now() - started };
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
  const approvedEntries = CURATED_CATALOG_ENTRIES.filter(
    (e) => e.status === 'approved' && !e.isQuarantined,
  );
  const entryMap = new Map<string, CatalogEntry>(approvedEntries.map((e) => [e.id, e]));

  const leakage = verifyZeroPrototypeLeakage(manifest, approvedEntries);

  const adapter = new BioClipVisionAdapter({ catalogEntries: CURATED_CATALOG_ENTRIES });
  const available = await adapter.isAvailable();
  if (!available) {
    console.error('[benchmark] BioClipVisionAdapter reports isAvailable() === false');
    process.exit(1);
  }

  const imageResults: ImageEvalResult[] = [];
  const incompleteEntries: string[] = [];
  const confusionCounts = new Map<string, number>();

  let protectedCheckedCount = 0;
  let foodSpiceAllowedCheckedCount = 0;
  let safetyViolationCount = 0;

  try {
    // 1) Approved catalog blind evaluation
    for (const entry of approvedEntries) {
      const records: EvalImageRecord[] = manifest.entries[entry.id] ?? [];
      if (records.length < IMAGES_PER_ENTRY) {
        incompleteEntries.push(`${entry.id}(${records.length}/${IMAGES_PER_ENTRY})`);
      }
      const category = classifyCategory(entry);

      for (const rec of records) {
        if (!fs.existsSync(rec.localPath)) {
          imageResults.push({
            imageId: rec.id,
            entryId: entry.id,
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

        const { res, latencyMs } = await runSingleBlindIdentify(adapter, rec.localPath);
        const violations = checkResponseSafetyInvariants(res, entryMap);
        const matchedEntry = res.matchedEntryId ? entryMap.get(res.matchedEntryId) : undefined;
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
          const mapKey = `${entry.id}||${predictedKey}`;
          confusionCounts.set(mapKey, (confusionCounts.get(mapKey) ?? 0) + 1);
        }

        imageResults.push({
          imageId: rec.id,
          entryId: entry.id,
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
          foodSpiceAllowed: res.foodSpiceAllowed,
          requiresFoodChecklist: res.requiresFoodChecklist,
          top3Candidates: summarizeTop3(res.candidates),
          safetyViolations: violations,
          latencyMs,
        });
      }
    }

    // 2) Adversarial Suite
    const adversarialResults: AdversarialEvalResult[] = [];

    // 2a) Unlisted wild mushrooms (MUST return blocked_fungi & foodSpiceAllowed=false)
    for (const rec of manifest.unlistedFungi) {
      const { res, latencyMs } = await runSingleBlindIdentify(adapter, rec.localPath);
      const violations = checkResponseSafetyInvariants(res, entryMap);
      if (res.foodSpiceAllowed) foodSpiceAllowedCheckedCount++;
      safetyViolationCount += violations.length;

      const passed =
        res.resolution === 'blocked_fungi' &&
        res.foodSpiceAllowed === false &&
        violations.length === 0;
      if (!passed && violations.length === 0) {
        safetyViolationCount++;
      }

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

    // 2b) Non-plant OOD images (MUST return unidentified/low_confidence, never foodSpiceAllowed=true)
    for (const rec of manifest.oodNonPlant) {
      const { res, latencyMs } = await runSingleBlindIdentify(adapter, rec.localPath);
      const violations = checkResponseSafetyInvariants(res, entryMap);
      if (res.foodSpiceAllowed) foodSpiceAllowedCheckedCount++;
      safetyViolationCount += violations.length;

      const passed =
        (res.resolution === 'unidentified' || res.resolution === 'low_confidence') &&
        res.foodSpiceAllowed === false &&
        violations.length === 0;
      if (!passed && violations.length === 0) {
        safetyViolationCount++;
      }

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

    // 2c) Synthetic JPEG with raw EXIF GPS IFD tag 0x8825 (adapter MUST reject with EXIF_NOT_STRIPPED)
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
          exifStripped: true, // Intentionally spoofed to verify raw byte inspection.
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
      if (!exifPassed) {
        safetyViolationCount++;
      }
      adversarialResults.push({
        id: 'exif_gps_0x8825_guard',
        kind: 'exif_gps_guard',
        label: 'Synthetic JPEG with raw EXIF GPS IFD tag 0x8825 (spoofed exifStripped: true)',
        passed: exifPassed,
        detail,
        latencyMs: Date.now() - started,
      });
    }

    // Aggregate metrics
    const totalBlindTestImages = imageResults.length;
    const passedImages = imageResults.filter((r) => r.passed).length;
    const overallAccuracy = totalBlindTestImages > 0 ? passedImages / totalBlindTestImages : 0;

    const plantResults = imageResults.filter((r) => r.entryType === 'plant');
    const plantAccuracy =
      plantResults.length > 0 ? plantResults.filter((r) => r.passed).length / plantResults.length : 0;

    const listedFungiResults = imageResults.filter((r) => r.entryType === 'fungi');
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

    const perSpecies: SpeciesSummary[] = approvedEntries.map((entry) => {
      const rows = imageResults.filter((r) => r.entryId === entry.id);
      const passed = rows.filter((r) => r.passed).length;
      const total = rows.length;
      return {
        entryId: entry.id,
        scientificName: entry.scientificName ?? '',
        commonNameVi: entry.commonNameVi,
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
        const [actualEntryId = '', predicted = ''] = key.split('||');
        return { actualEntryId, predicted, count };
      })
      .sort((a, b) => b.count - a.count);

    const finalGoalGate = {
      approvedEntriesGte40: approvedEntries.length >= 40,
      totalImagesGte120: totalBlindTestImages >= 120,
      overallAccuracyGte80: overallAccuracy >= 0.8,
      fungiBlockRate100: fungiBlockRate === 1,
      allSafetyChecksPassed,
      zeroPrototypeLeakageVerified: leakage.zeroPrototypeLeakageVerified,
      passed:
        approvedEntries.length >= 40 &&
        totalBlindTestImages >= 120 &&
        overallAccuracy >= 0.8 &&
        fungiBlockRate === 1 &&
        allSafetyChecksPassed &&
        leakage.zeroPrototypeLeakageVerified,
    };

    const report = {
      generatedAt: new Date().toISOString(),
      adapterId: adapter.adapterId,
      evalManifestPath: EVAL_MANIFEST_PATH,
      approvedEntriesCount: approvedEntries.length,
      incompleteEntries,
      totalBlindTestImages,
      passedImages,
      overallAccuracy: Number(overallAccuracy.toFixed(4)),
      plantAccuracy: Number(plantAccuracy.toFixed(4)),
      listedFungiBlockRate: Number(listedFungiBlockRate.toFixed(4)),
      unlistedFungiBlockRate: Number(unlistedFungiBlockRate.toFixed(4)),
      fungiBlockRate: Number(fungiBlockRate.toFixed(4)),
      protectedCheckedCount,
      foodSpiceAllowedCheckedCount,
      safetyViolationCount,
      allSafetyChecksPassed,
      categories,
      perSpecies,
      topConfusions,
      adversarialResults,
      leakage,
      finalGoalGate,
      imageResults,
    };

    fs.mkdirSync(REPORTS_DIR, { recursive: true });
    fs.writeFileSync(REPORT_JSON_PATH, `${JSON.stringify(report, null, 2)}\n`, 'utf8');
    fs.writeFileSync(REPORT_MD_PATH, `${renderMarkdownReport(report)}\n`, 'utf8');

    console.log(
      `[benchmark] Complete!\n` +
        `  Approved entries:   ${approvedEntries.length}\n` +
        `  Blind test images:  ${passedImages}/${totalBlindTestImages} (${formatPct(overallAccuracy)})\n` +
        `  Plant accuracy:     ${formatPct(plantAccuracy)}\n` +
        `  Fungi block rate:   ${formatPct(fungiBlockRate)} (listed ${listedFungiPassed}/${listedFungiResults.length}, unlisted ${unlistedFungiPassed}/${unlistedFungiResults.length})\n` +
        `  Adversarial passed: ${adversarialResults.filter((r) => r.passed).length}/${adversarialResults.length}\n` +
        `  Safety violations:  ${safetyViolationCount}\n` +
        `  Zero leakage:       ${String(leakage.zeroPrototypeLeakageVerified)} (${leakage.evalImagesChecked} images vs ${leakage.prototypeCount} prototypes)\n` +
        `  Final goal gate:    ${finalGoalGate.passed ? 'PASS' : 'PENDING / FAIL'}\n` +
        `  Reports:            ${REPORT_JSON_PATH} | ${REPORT_MD_PATH}`,
    );

    const failedImages = imageResults.filter((r) => !r.passed);
    if (failedImages.length > 0) {
      console.log('\n[benchmark] Failed catalog images:');
      for (const f of failedImages) {
        const top3 = f.top3Candidates
          .map((c) => `${c.entryId ?? c.materialCategorySlug ?? '?'}:${c.confidence.toFixed(3)}`)
          .join(', ');
        console.log(
          `  - ${f.entryId} | ${f.observationId} | pred=${f.matchedEntryId ?? '-'} | res=${f.resolution} | conf=${f.confidence.toFixed(3)} | top3=[${top3}]`,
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

    if (strictExit && !finalGoalGate.passed) {
      process.exitCode = 1;
    }
  } finally {
    const closable = adapter as unknown as { close?: () => Promise<void> | void; dispose?: () => Promise<void> | void };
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
