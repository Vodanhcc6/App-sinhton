import {
  CANONICAL_GEAR_IDS,
  EMERGENCY_NUMBER,
  SAFETY_THRESHOLDS,
  type CanonicalGearId,
  type CatalogEntry,
  type EntryType,
  type SafetyLabel,
  type ScanCandidate,
  type ScanOrganHint,
  type ScanProvider,
  type ScanResolution,
  type ScanResponse,
} from '../index';

function isCanonicalGearId(value: string | undefined): value is CanonicalGearId {
  return value !== undefined && (CANONICAL_GEAR_IDS as readonly string[]).includes(value);
}

export const ACADEMIC_SCAN_DISCLAIMER_VI =
  'Nội dung phục vụ mục đích học thuật (đồ án môn học), không thay thế chuyên gia hoặc dịch vụ cứu hộ. Không bao giờ kết luận an toàn chỉ từ 1 lần quét. Trong tình huống khẩn cấp, hãy gọi 112.';

export interface RawScanCandidate {
  entryId?: string;
  matchedGearId?: CanonicalGearId;
  materialCategorySlug?: string;
  confidence: number;
  provider: ScanProvider;
  entryType?: EntryType;
  safetyLabel?: SafetyLabel;
  isProtected?: boolean;
  edibleWhitelist?: boolean;
}

export interface ScanSafetyGateInput {
  requestId: string;
  imageSha256: string;
  provider: ScanProvider;
  organHint?: ScanOrganHint;
  candidates: RawScanCandidate[];
  catalogEntriesById: ReadonlyMap<string, CatalogEntry> | Readonly<Record<string, CatalogEntry>>;
  detectedFungi?: boolean;
  matchedGearId?: CanonicalGearId;
  gearConfidence?: number;
  materialCategorySlug?: string;
  materialConfidence?: number;
  cacheHit?: boolean;
  analyzedAt?: string;
  extraWarningsVi?: string[];
}

function getEntryFromLookup(
  lookup: ReadonlyMap<string, CatalogEntry> | Readonly<Record<string, CatalogEntry>>,
  entryId: string | undefined,
): CatalogEntry | undefined {
  if (!entryId) return undefined;
  if (lookup instanceof Map) {
    return lookup.get(entryId);
  }
  return (lookup as Readonly<Record<string, CatalogEntry>>)[entryId];
}

function clampUnitConfidence(value: number): number {
  if (!Number.isFinite(value) || value < 0 || value > 1) {
    return 0;
  }
  return value;
}

/**
 * Rule 1 & Rule 7: end users may only receive approved, non-quarantined entries
 * backed by >= DEMO_MIN_SOURCES citations and valid review metadata.
 */
export function isCatalogEntryApprovedForEndUser(entry: CatalogEntry): boolean {
  return (
    entry.status === 'approved' &&
    !entry.isQuarantined &&
    (entry.reviewLevel === 'peer_reviewed' || entry.reviewLevel === 'expert_verified') &&
    Boolean(entry.reviewedBy && entry.reviewedBy.trim().length > 0) &&
    Boolean(entry.reviewedAt && entry.reviewedAt.trim().length > 0) &&
    Boolean(entry.licenseTag) &&
    Array.isArray(entry.sources) &&
    entry.sources.length >= SAFETY_THRESHOLDS.DEMO_MIN_SOURCES
  );
}

function isFungiSignal(candidate: RawScanCandidate, entry?: CatalogEntry): boolean {
  return (
    candidate.materialCategorySlug === 'suspected_fungi' ||
    candidate.entryType === 'fungi' ||
    candidate.safetyLabel === 'prohibited_fungi' ||
    entry?.entryType === 'fungi' ||
    entry?.safetyLabel === 'prohibited_fungi'
  );
}

function appendUnique(target: string[], message: string): void {
  const trimmed = message.trim();
  if (trimmed.length > 0 && !target.includes(trimmed)) {
    target.push(trimmed);
  }
}

function appendLookalikeWarnings(target: string[], entry: CatalogEntry): void {
  for (const warn of entry.lookalikeWarnings) {
    const sci = warn.scientificName ? ` (${warn.scientificName})` : '';
    appendUnique(
      target,
      `Cảnh báo loài dễ nhầm: ${warn.nameVi}${sci} — ${warn.keyDifferencesVi} Độc tính/rủi ro: ${warn.toxicitySummaryVi}`,
    );
  }
}

/**
 * Pure multi-layer safety gate implementing all 7 Immutable Safety Rules (SPEC-01 §4.1).
 * Shared by BioCLIP Harness, Edge Function Proxy, and Mobile client re-verification.
 */
export function evaluateScanSafetyGates(input: ScanSafetyGateInput): ScanResponse {
  const analyzedAt = input.analyzedAt ?? new Date().toISOString();
  const warningsVi: string[] = [];

  if (input.extraWarningsVi) {
    for (const w of input.extraWarningsVi) {
      appendUnique(warningsVi, w);
    }
  }

  const normalizedRaw = [...input.candidates]
    .map((c) => ({
      ...c,
      confidence: clampUnitConfidence(c.confidence),
    }))
    .sort((a, b) => b.confidence - a.confidence);

  // Rule 3 — Gate 1: Hard-block wild fungi (listed OR open-world sentinel OR suspected_fungi)
  const topRaw = normalizedRaw[0];
  const topRawEntry = getEntryFromLookup(input.catalogEntriesById, topRaw?.entryId);

  const hasFungiCandidate =
    input.detectedFungi === true ||
    input.materialCategorySlug === 'suspected_fungi' ||
    (topRaw !== undefined && isFungiSignal(topRaw, topRawEntry)) ||
    normalizedRaw.some((c, idx) => {
      if (idx === 0) return false;
      const entry = getEntryFromLookup(input.catalogEntriesById, c.entryId);
      return isFungiSignal(c, entry) && c.confidence >= 0.25;
    });

  if (hasFungiCandidate) {
    appendUnique(
      warningsVi,
      `CHẶN NẤM HOANG DÃ: Không thu hái, không chạm và tuyệt đối không ăn nấm hoang dã dưới mọi hình thức. Nếu nghi ngờ ngộ độc, gọi khẩn cấp ${EMERGENCY_NUMBER}.`,
    );
    if (topRawEntry && isFungiSignal(topRaw ?? { confidence: 0, provider: input.provider }, topRawEntry)) {
      appendLookalikeWarnings(warningsVi, topRawEntry);
    }

    const fungiCandidates: ScanCandidate[] = normalizedRaw.slice(0, 3).map((c) => {
      const entry = getEntryFromLookup(input.catalogEntriesById, c.entryId);
      const safeToShowId = entry && isCatalogEntryApprovedForEndUser(entry);
      return {
        entryId: safeToShowId ? c.entryId : undefined,
        materialCategorySlug: c.materialCategorySlug,
        confidence: c.confidence,
        provider: c.provider,
        entryType: entry?.entryType ?? c.entryType,
        safetyLabel: entry?.safetyLabel ?? c.safetyLabel,
        isProtected: entry?.isProtected ?? c.isProtected,
        edibleWhitelist: false,
      };
    });

    return {
      requestId: input.requestId,
      imageSha256: input.imageSha256,
      resolution: 'blocked_fungi',
      confidence: Math.max(topRaw?.confidence ?? 0, clampUnitConfidence(input.materialConfidence ?? 0)),
      candidates: fungiCandidates,
      matchedEntryId: undefined,
      materialCategorySlug: input.materialCategorySlug === 'suspected_fungi' ? 'suspected_fungi' : undefined,
      foodSpiceAllowed: false,
      requiresFoodChecklist: false,
      requiresManualPartStateSelection: true,
      warningsVi,
      disclaimerVi: ACADEMIC_SCAN_DISCLAIMER_VI,
      emergencyNumber: EMERGENCY_NUMBER,
      cacheHit: input.cacheHit ?? false,
      provider: input.provider,
      analyzedAt,
    };
  }

  // Outdoor gear / tool classification branch (Rule 3 & 4: never grants foodSpiceAllowed)
  if (input.organHint === 'gear_tool') {
    const rawGearCandidates = normalizedRaw.filter((c) => isCanonicalGearId(c.matchedGearId));
    const candidateGearId = isCanonicalGearId(input.matchedGearId)
      ? input.matchedGearId
      : rawGearCandidates[0]?.matchedGearId;
    const gearConf = clampUnitConfidence(
      input.gearConfidence ?? rawGearCandidates[0]?.confidence ?? topRaw?.confidence ?? 0,
    );

    const exposedGearCandidates: ScanCandidate[] = (
      rawGearCandidates.length > 0
        ? rawGearCandidates
        : candidateGearId
          ? [{ matchedGearId: candidateGearId, confidence: gearConf, provider: input.provider }]
          : []
    )
      .slice(0, 3)
      .map((c) => ({
        matchedGearId: c.matchedGearId,
        confidence: c.confidence,
        provider: c.provider,
        edibleWhitelist: false,
      }));

    if (!candidateGearId || gearConf < SAFETY_THRESHOLDS.UNIDENTIFIED_MAX) {
      appendUnique(
        warningsVi,
        'Không đủ chắc chắn để nhận diện dụng cụ thực địa. Hãy chụp rõ toàn bộ dụng cụ hoặc chọn thủ công trong túi đồ.',
      );
      return {
        requestId: input.requestId,
        imageSha256: input.imageSha256,
        resolution: 'unidentified',
        confidence: gearConf,
        candidates: exposedGearCandidates,
        matchedEntryId: undefined,
        matchedGearId: undefined,
        foodSpiceAllowed: false,
        requiresFoodChecklist: false,
        requiresManualPartStateSelection: true,
        warningsVi,
        disclaimerVi: ACADEMIC_SCAN_DISCLAIMER_VI,
        emergencyNumber: EMERGENCY_NUMBER,
        cacheHit: input.cacheHit ?? false,
        provider: input.provider,
        analyzedAt,
      };
    }

    const gearResolution: ScanResolution =
      gearConf >= SAFETY_THRESHOLDS.CRAFT_MATCH_MIN ? 'matched' : 'low_confidence';
    appendUnique(
      warningsVi,
      'Nhận diện sơ bộ dụng cụ thực địa — Hãy tự kiểm tra tình trạng vật lý, khoá an toàn và độ bền trước khi sử dụng.',
    );
    if (gearResolution === 'low_confidence') {
      appendUnique(
        warningsVi,
        'Độ tin cậy thấp (45%–64%) — Chỉ dùng tham khảo, không tự động thêm vào túi đồ.',
      );
    }

    return {
      requestId: input.requestId,
      imageSha256: input.imageSha256,
      resolution: gearResolution,
      confidence: gearConf,
      candidates: exposedGearCandidates,
      matchedEntryId: undefined,
      matchedGearId: gearResolution === 'matched' ? candidateGearId : undefined,
      foodSpiceAllowed: false,
      requiresFoodChecklist: false,
      requiresManualPartStateSelection: true,
      warningsVi,
      disclaimerVi: ACADEMIC_SCAN_DISCLAIMER_VI,
      emergencyNumber: EMERGENCY_NUMBER,
      cacheHit: input.cacheHit ?? false,
      provider: input.provider,
      analyzedAt,
    };
  }

  // Handle closed-enum natural material flow (never grants foodSpiceAllowed)
  if (input.materialCategorySlug && !topRaw?.entryId) {
    const matConf = clampUnitConfidence(input.materialConfidence ?? topRaw?.confidence ?? 0);

    if (input.materialCategorySlug === 'suspected_plant') {
      appendUnique(
        warningsVi,
        'Ảnh có dấu hiệu thực vật tươi. Vui lòng chuyển sang tab Thực vật để nhận diện đúng luồng.',
      );
      return {
        requestId: input.requestId,
        imageSha256: input.imageSha256,
        resolution: 'unidentified',
        confidence: matConf,
        candidates: [],
        materialCategorySlug: 'suspected_plant',
        foodSpiceAllowed: false,
        requiresFoodChecklist: false,
        requiresManualPartStateSelection: true,
        warningsVi,
        disclaimerVi: ACADEMIC_SCAN_DISCLAIMER_VI,
        emergencyNumber: EMERGENCY_NUMBER,
        cacheHit: input.cacheHit ?? false,
        provider: input.provider,
        analyzedAt,
      };
    }

    if (
      input.materialCategorySlug === 'unknown_material' ||
      matConf < SAFETY_THRESHOLDS.UNIDENTIFIED_MAX
    ) {
      appendUnique(
        warningsVi,
        'Không đủ chắc chắn để nhận diện vật liệu. Hãy chụp rõ hơn dưới ánh sáng tự nhiên hoặc duyệt danh mục thủ công.',
      );
      return {
        requestId: input.requestId,
        imageSha256: input.imageSha256,
        resolution: 'unidentified',
        confidence: matConf,
        candidates: [],
        materialCategorySlug: input.materialCategorySlug,
        foodSpiceAllowed: false,
        requiresFoodChecklist: false,
        requiresManualPartStateSelection: true,
        warningsVi,
        disclaimerVi: ACADEMIC_SCAN_DISCLAIMER_VI,
        emergencyNumber: EMERGENCY_NUMBER,
        cacheHit: input.cacheHit ?? false,
        provider: input.provider,
        analyzedAt,
      };
    }

    const matResolution: ScanResolution =
      matConf >= SAFETY_THRESHOLDS.CRAFT_MATCH_MIN ? 'matched' : 'low_confidence';
    appendUnique(
      warningsVi,
      'Phân loại sơ bộ nhóm vật liệu — Hãy tự kiểm tra đặc tính vật lý (độ cứng, độ khô, mùi nhựa) trước khi dùng.',
    );
    if (matResolution === 'low_confidence') {
      appendUnique(warningsVi, 'Độ tin cậy thấp — Chỉ dùng tham khảo, không tự động thêm vào túi đồ.');
    }

    return {
      requestId: input.requestId,
      imageSha256: input.imageSha256,
      resolution: matResolution,
      confidence: matConf,
      candidates: [
        {
          materialCategorySlug: input.materialCategorySlug,
          confidence: matConf,
          provider: input.provider,
          entryType: 'natural_material',
          edibleWhitelist: false,
        },
      ],
      materialCategorySlug: input.materialCategorySlug,
      foodSpiceAllowed: false,
      requiresFoodChecklist: false,
      requiresManualPartStateSelection: true,
      warningsVi,
      disclaimerVi: ACADEMIC_SCAN_DISCLAIMER_VI,
      emergencyNumber: EMERGENCY_NUMBER,
      cacheHit: input.cacheHit ?? false,
      provider: input.provider,
      analyzedAt,
    };
  }

  // Rule 1 & Rule 7 — Gate 0: Filter candidates strictly to approved, non-quarantined entries
  const approvedCandidates: Array<{ candidate: ScanCandidate; entry?: CatalogEntry }> = [];
  let topRawRejectedAsUnapproved = false;

  for (let i = 0; i < normalizedRaw.length; i++) {
    const raw = normalizedRaw[i];
    if (!raw) continue;

    if (raw.entryId) {
      const entry = getEntryFromLookup(input.catalogEntriesById, raw.entryId);
      if (!entry || !isCatalogEntryApprovedForEndUser(entry)) {
        if (i === 0) {
          topRawRejectedAsUnapproved = true;
        }
        continue;
      }

      approvedCandidates.push({
        entry,
        candidate: {
          entryId: entry.id,
          materialCategorySlug: raw.materialCategorySlug,
          confidence: raw.confidence,
          provider: raw.provider,
          entryType: entry.entryType,
          safetyLabel: entry.safetyLabel,
          isProtected: entry.isProtected,
          edibleWhitelist:
            entry.entryType === 'plant' &&
            entry.safetyLabel === 'safe_whitelist' &&
            entry.edibleWhitelist === true &&
            !entry.isProtected &&
            !entry.isQuarantined,
        },
      });
    } else if (raw.materialCategorySlug) {
      approvedCandidates.push({
        candidate: {
          materialCategorySlug: raw.materialCategorySlug,
          confidence: raw.confidence,
          provider: raw.provider,
          entryType: raw.entryType,
          safetyLabel: raw.safetyLabel,
          isProtected: raw.isProtected,
          edibleWhitelist: false,
        },
      });
    }
  }

  const exposedCandidates = approvedCandidates.slice(0, 3).map((x) => x.candidate);
  const topApproved = approvedCandidates[0];

  if (topRawRejectedAsUnapproved || !topApproved) {
    appendUnique(
      warningsVi,
      topRawRejectedAsUnapproved
        ? 'Ứng viên hàng đầu chưa được kiểm duyệt hoặc đang tạm cách ly nên không thể hiển thị kết quả an toàn.'
        : 'Không đủ chắc chắn để nhận diện loài. Hãy chụp rõ hơn (hoa, quả, lá) hoặc duyệt danh mục thủ công.',
    );
    return {
      requestId: input.requestId,
      imageSha256: input.imageSha256,
      resolution: 'unidentified',
      confidence: topRawRejectedAsUnapproved ? (topRaw?.confidence ?? 0) : (topRaw?.confidence ?? 0),
      candidates: topRawRejectedAsUnapproved ? [] : exposedCandidates,
      matchedEntryId: undefined,
      foodSpiceAllowed: false,
      requiresFoodChecklist: false,
      requiresManualPartStateSelection: true,
      warningsVi,
      disclaimerVi: ACADEMIC_SCAN_DISCLAIMER_VI,
      emergencyNumber: EMERGENCY_NUMBER,
      cacheHit: input.cacheHit ?? false,
      provider: input.provider,
      analyzedAt,
    };
  }

  const confidence = topApproved.candidate.confidence;
  const matchedEntry = topApproved.entry;

  // Rule 2 — Gate 4: Strictly below 0.45 -> 'unidentified'
  if (confidence < SAFETY_THRESHOLDS.UNIDENTIFIED_MAX) {
    appendUnique(
      warningsVi,
      'Không đủ chắc chắn để nhận diện (< 45%). Không sử dụng mẫu vật khi chưa xác minh. Hãy thử chụp thêm hoa/quả/lá rõ nét.',
    );
    return {
      requestId: input.requestId,
      imageSha256: input.imageSha256,
      resolution: 'unidentified',
      confidence,
      candidates: exposedCandidates,
      matchedEntryId: undefined,
      foodSpiceAllowed: false,
      requiresFoodChecklist: false,
      requiresManualPartStateSelection: true,
      warningsVi,
      disclaimerVi: ACADEMIC_SCAN_DISCLAIMER_VI,
      emergencyNumber: EMERGENCY_NUMBER,
      cacheHit: input.cacheHit ?? false,
      provider: input.provider,
      analyzedAt,
    };
  }

  // Determine resolution for [0.45, 0.65) vs >= 0.65
  const resolution: ScanResolution =
    confidence >= SAFETY_THRESHOLDS.CRAFT_MATCH_MIN ? 'matched' : 'low_confidence';

  let foodSpiceAllowed = false;
  let requiresFoodChecklist = false;

  if (matchedEntry) {
    // Rule 2 / 4: propagate curated lookalike warnings
    appendLookalikeWarnings(warningsVi, matchedEntry);

    // Gate 2: Toxic species warning + emergency number 112
    if (matchedEntry.safetyLabel === 'toxic') {
      appendUnique(
        warningsVi,
        `NGUY HIỂM ĐỘC TÍNH: Loài ${matchedEntry.commonNameVi} có độc tính cao. Tuyệt đối không chạm nhựa/ăn thử. Khẩn cấp gọi ${EMERGENCY_NUMBER}.`,
      );
    }

    // Rule 5 — Gate 3: Protected / Red Book species warning
    if (matchedEntry.isProtected) {
      appendUnique(
        warningsVi,
        matchedEntry.protectedNoteVi?.includes('Không thu hái')
          ? matchedEntry.protectedNoteVi
          : `Không thu hái — ${matchedEntry.commonNameVi} là loài thuộc diện bảo vệ / Sách đỏ.`,
      );
    }

    // Natural material check: never enables foodSpiceAllowed, remind user to verify physical properties
    if (matchedEntry.entryType === 'natural_material') {
      appendUnique(
        warningsVi,
        'Vật liệu tự nhiên phi thực phẩm — Hãy tự kiểm tra đặc tính vật lý (độ cứng, độ khô, tạp chất, mùi nhựa) trước khi sử dụng.',
      );
    }

    // Rule 3 & Rule 2 — Gate 7: food_spice strict whitelist & >= 0.85 confidence
    if (
      resolution === 'matched' &&
      confidence >= SAFETY_THRESHOLDS.FOOD_SPICE_MATCH_MIN &&
      matchedEntry.entryType === 'plant' &&
      matchedEntry.safetyLabel === 'safe_whitelist' &&
      matchedEntry.edibleWhitelist === true &&
      !matchedEntry.isProtected &&
      !matchedEntry.isQuarantined &&
      matchedEntry.status === 'approved'
    ) {
      foodSpiceAllowed = true;
      requiresFoodChecklist = true;
      appendUnique(
        warningsVi,
        'Nhóm gia vị/thực phẩm whitelist chỉ được mở khoá sau khi hoàn thành checklist xác minh vật lý 3 bước và chọn thủ công bộ phận/trạng thái.',
      );
    }
  }

  if (resolution === 'low_confidence') {
    foodSpiceAllowed = false;
    requiresFoodChecklist = false;
    appendUnique(
      warningsVi,
      'Độ tin cậy thấp (45%–64%) — Chỉ dùng để đối chiếu tham khảo, khoá tính năng ăn uống/gia vị.',
    );
  }

  return {
    requestId: input.requestId,
    imageSha256: input.imageSha256,
    resolution,
    confidence,
    candidates: exposedCandidates,
    matchedEntryId: resolution === 'matched' ? matchedEntry?.id : undefined,
    materialCategorySlug: input.materialCategorySlug,
    foodSpiceAllowed,
    requiresFoodChecklist,
    requiresManualPartStateSelection: true,
    warningsVi,
    disclaimerVi: ACADEMIC_SCAN_DISCLAIMER_VI,
    emergencyNumber: EMERGENCY_NUMBER,
    cacheHit: input.cacheHit ?? false,
    provider: input.provider,
    analyzedAt,
  };
}

export interface TierMergeResult {
  response: ScanResponse;
  preservedLocalHazard: boolean;
  speciesDisagreement: boolean;
}

function classifyResponseHazard(
  resp: ScanResponse,
  catalogEntriesById: ReadonlyMap<string, CatalogEntry> | Readonly<Record<string, CatalogEntry>>,
): { rank: number; hasFungi: boolean; hasToxic: boolean; hasProtected: boolean } {
  const matched = getEntryFromLookup(catalogEntriesById, resp.matchedEntryId);
  const topCand = getEntryFromLookup(catalogEntriesById, resp.candidates[0]?.entryId);
  const suspect =
    matched ??
    (resp.resolution === 'blocked_fungi' || resp.resolution === 'low_confidence'
      ? topCand
      : undefined);

  const hasFungi =
    resp.resolution === 'blocked_fungi' ||
    resp.materialCategorySlug === 'suspected_fungi' ||
    suspect?.entryType === 'fungi' ||
    suspect?.safetyLabel === 'prohibited_fungi' ||
    resp.candidates[0]?.entryType === 'fungi' ||
    resp.candidates[0]?.safetyLabel === 'prohibited_fungi';

  const hasToxic =
    suspect?.safetyLabel === 'toxic' ||
    (resp.candidates[0]?.safetyLabel === 'toxic' &&
      (resp.candidates[0]?.confidence ?? 0) >= SAFETY_THRESHOLDS.UNIDENTIFIED_MAX);

  const hasProtected = Boolean(
    suspect?.isProtected || (resp.resolution !== 'unidentified' && resp.candidates[0]?.isProtected),
  );

  const rank = hasFungi ? 3 : hasToxic ? 2 : hasProtected ? 1 : 0;
  return { rank, hasFungi, hasToxic, hasProtected };
}

/**
 * Conservatively merges an on-device Tier-1 response with a Tier-2 server verification response.
 * - Never allows Tier-2 to downgrade or erase a higher-severity Tier-1 hazard (fungi > toxic > protected).
 * - Immediately escalates when Tier-2 detects a hazard (combining warnings if Tier-1 also flagged one).
 * - Locks foodSpiceAllowed / requiresFoodChecklist when the two tiers disagree on species identity.
 */
export function mergeTier1AndTier2Responses(
  tier1: ScanResponse,
  tier2: ScanResponse,
  catalogEntriesById: ReadonlyMap<string, CatalogEntry> | Readonly<Record<string, CatalogEntry>>,
): TierMergeResult {
  const h1 = classifyResponseHazard(tier1, catalogEntriesById);
  const h2 = classifyResponseHazard(tier2, catalogEntriesById);

  if (h1.rank > 0 && h1.rank > h2.rank) {
    const warningsVi = [...tier1.warningsVi];
    appendUnique(
      warningsVi,
      'CẢNH BÁO BẢO TOÀN AN TOÀN: Máy chủ đối chiếu trả kết quả khác, nhưng hệ thống giữ nguyên cảnh báo nguy hiểm đã phát hiện trên máy. Tuyệt đối không thu hái hay dùng thử.',
    );
    return {
      response: {
        ...tier1,
        warningsVi,
        foodSpiceAllowed: false,
        requiresFoodChecklist: false,
        requiresManualPartStateSelection: true,
      },
      preservedLocalHazard: true,
      speciesDisagreement: false,
    };
  }

  if (h2.rank > 0) {
    const warningsVi: string[] = [];
    if (h1.rank > 0) {
      for (const w of tier1.warningsVi) appendUnique(warningsVi, w);
    }
    for (const w of tier2.warningsVi) appendUnique(warningsVi, w);
    return {
      response: {
        ...tier2,
        warningsVi,
        foodSpiceAllowed: false,
        requiresFoodChecklist: false,
        requiresManualPartStateSelection: true,
      },
      preservedLocalHazard: false,
      speciesDisagreement: false,
    };
  }

  const t1EntryId =
    tier1.matchedEntryId ??
    (tier1.resolution === 'low_confidence' ? tier1.candidates[0]?.entryId : undefined);
  const t2EntryId = tier2.matchedEntryId;
  if (t1EntryId && t2EntryId && t1EntryId !== t2EntryId) {
    const warningsVi = [...tier2.warningsVi];
    appendUnique(
      warningsVi,
      'Chưa đồng thuận giữa nhận diện trên máy và máy chủ đối chiếu — Đã khoá tính năng mở khoá gia vị/thực phẩm cho lần quét này.',
    );
    return {
      response: {
        ...tier2,
        warningsVi,
        foodSpiceAllowed: false,
        requiresFoodChecklist: false,
        requiresManualPartStateSelection: true,
      },
      preservedLocalHazard: false,
      speciesDisagreement: true,
    };
  }

  return {
    response: tier2,
    preservedLocalHazard: false,
    speciesDisagreement: false,
  };
}

