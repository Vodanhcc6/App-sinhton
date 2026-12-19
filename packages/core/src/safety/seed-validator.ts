import {
  ASCII_SNAKE_CASE_REGEX,
  CANONICAL_MATERIAL_TAGS,
  SAFETY_THRESHOLDS,
  type CatalogEntry,
  type EntryPartStateTag,
  type GearItem,
  type LicenseTag,
  type MaterialTag,
  type MaterialTagI18n,
} from '../index';

const VALID_LICENSE_TAGS = new Set<LicenseTag>([
  'self-authored',
  'CC0',
  'CC-BY',
  'CC-BY-SA',
  'CC-BY-NC',
  'academic-only',
]);

export interface SeedAuditInput {
  catalogEntries: readonly CatalogEntry[];
  entryPartStateTags: readonly EntryPartStateTag[];
  materialTags: readonly MaterialTag[];
  materialTagsI18n: readonly MaterialTagI18n[];
  gearItems: readonly GearItem[];
}

export interface SeedAuditViolation {
  code: string;
  target: string;
  message: string;
}

export interface SeedAuditResult {
  ok: boolean;
  summary: {
    totalEntries: number;
    approvedEntries: number;
    draftEntries: number;
    fungiEntries: number;
    protectedEntries: number;
    toxicEntries: number;
    safeWhitelistEntries: number;
    activePartStateTags: number;
    materialTags: number;
    gearItems: number;
  };
  violations: SeedAuditViolation[];
}

/**
 * Validates dictionary seed data against all schema, provenance, and safety invariants (Rules 1–7).
 */
export function validateCatalogDataset(input: SeedAuditInput): SeedAuditResult {
  const canonicalTagSet = new Set<string>(CANONICAL_MATERIAL_TAGS);
  const violations: SeedAuditViolation[] = [];
  const add = (code: string, target: string, message: string): void => {
    violations.push({ code, target, message });
  };

  // 1. Material tags & i18n
  const tagMap = new Map<string, MaterialTag>();
  for (const tag of input.materialTags) {
    if (!ASCII_SNAKE_CASE_REGEX.test(tag.id)) {
      add('TAG_ID_FORMAT', tag.id, `Material tag ID must be ASCII snake_case: ${tag.id}`);
    }
    if (tagMap.has(tag.id)) {
      add('TAG_ID_DUPLICATE', tag.id, `Duplicate material tag ID: ${tag.id}`);
    }
    tagMap.set(tag.id, tag);
  }

  const viLabels = new Set<string>();
  for (const i18n of input.materialTagsI18n) {
    if (!tagMap.has(i18n.tagId)) {
      add('TAG_I18N_ORPHAN', i18n.tagId, `i18n row references unknown tagId: ${i18n.tagId}`);
    }
    if (i18n.locale === 'vi' && i18n.label.trim().length > 0) {
      viLabels.add(i18n.tagId);
    }
  }
  for (const tag of input.materialTags) {
    if (!viLabels.has(tag.id)) {
      add('TAG_I18N_MISSING_VI', tag.id, `Material tag is missing non-empty Vietnamese label: ${tag.id}`);
    }
  }

  // 2. Gear items
  const gearIds = new Set<string>();
  for (const gear of input.gearItems) {
    if (!ASCII_SNAKE_CASE_REGEX.test(gear.id)) {
      add('GEAR_ID_FORMAT', gear.id, `Gear ID must be ASCII snake_case: ${gear.id}`);
    }
    if (gearIds.has(gear.id)) {
      add('GEAR_ID_DUPLICATE', gear.id, `Duplicate gear ID: ${gear.id}`);
    }
    if (!gear.nameVi || gear.nameVi.trim().length === 0) {
      add('GEAR_NAME_MISSING', gear.id, `Gear item missing Vietnamese name: ${gear.id}`);
    }
    gearIds.add(gear.id);
  }

  // 3. Catalog entries
  const entryMap = new Map<string, CatalogEntry>();
  let approvedEntries = 0;
  let draftEntries = 0;
  let fungiEntries = 0;
  let protectedEntries = 0;
  let toxicEntries = 0;
  let safeWhitelistEntries = 0;

  for (const entry of input.catalogEntries) {
    if (!ASCII_SNAKE_CASE_REGEX.test(entry.id)) {
      add('ENTRY_ID_FORMAT', entry.id, `Entry ID must be ASCII snake_case: ${entry.id}`);
    }
    if (entryMap.has(entry.id)) {
      add('ENTRY_ID_DUPLICATE', entry.id, `Duplicate entry ID: ${entry.id}`);
    }
    entryMap.set(entry.id, entry);

    if (!VALID_LICENSE_TAGS.has(entry.licenseTag)) {
      add('ENTRY_LICENSE_INVALID', entry.id, `Invalid licenseTag: ${String(entry.licenseTag)}`);
    }

    if (entry.status === 'approved') approvedEntries++;
    if (entry.status === 'draft') draftEntries++;
    if (entry.entryType === 'fungi' || entry.safetyLabel === 'prohibited_fungi') fungiEntries++;
    if (entry.isProtected) protectedEntries++;
    if (entry.safetyLabel === 'toxic') toxicEntries++;
    if (entry.safetyLabel === 'safe_whitelist') safeWhitelistEntries++;

    // Rule 3: strict edible whitelist & fungi prohibition
    if (
      (entry.entryType === 'fungi' || entry.safetyLabel === 'prohibited_fungi') &&
      entry.edibleWhitelist
    ) {
      add('FUNGI_WHITELIST_FORBIDDEN', entry.id, `Fungi entry must never have edibleWhitelist=true`);
    }
    if (
      entry.edibleWhitelist &&
      (entry.entryType !== 'plant' || entry.safetyLabel !== 'safe_whitelist')
    ) {
      add(
        'EDIBLE_WHITELIST_VIOLATION',
        entry.id,
        `edibleWhitelist=true is only allowed for entryType='plant' and safetyLabel='safe_whitelist'`,
      );
    }

    // Rule 5: protected entries must warn "Không thu hái"
    if (entry.isProtected) {
      if (!entry.protectedNoteVi || !entry.protectedNoteVi.includes('Không thu hái')) {
        add(
          'PROTECTED_NOTE_MISSING',
          entry.id,
          `Protected entry must contain 'Không thu hái' in protectedNoteVi`,
        );
      }
    }

    // Rule 7: approved entries require >= 2 sources and peer_reviewed/expert_verified metadata
    if (entry.status === 'approved') {
      if (entry.reviewLevel !== 'peer_reviewed' && entry.reviewLevel !== 'expert_verified') {
        add(
          'APPROVED_REVIEW_LEVEL',
          entry.id,
          `Approved entry must have reviewLevel peer_reviewed or expert_verified (got ${entry.reviewLevel})`,
        );
      }
      if (!entry.reviewedBy || entry.reviewedBy.trim().length === 0) {
        add('APPROVED_REVIEWER_MISSING', entry.id, `Approved entry missing reviewedBy`);
      }
      if (!entry.reviewedAt || entry.reviewedAt.trim().length === 0) {
        add('APPROVED_REVIEWED_AT_MISSING', entry.id, `Approved entry missing reviewedAt`);
      }
      if (!Array.isArray(entry.sources) || entry.sources.length < SAFETY_THRESHOLDS.DEMO_MIN_SOURCES) {
        add(
          'APPROVED_MIN_SOURCES',
          entry.id,
          `Approved entry must cite at least ${SAFETY_THRESHOLDS.DEMO_MIN_SOURCES} sources (got ${entry.sources?.length ?? 0})`,
        );
      } else {
        for (const src of entry.sources) {
          if (!src.title || src.title.trim().length === 0) {
            add('SOURCE_TITLE_MISSING', entry.id, `Source citation missing title`);
          }
          if (!VALID_LICENSE_TAGS.has(src.licenseTag)) {
            add('SOURCE_LICENSE_INVALID', entry.id, `Source citation has invalid licenseTag: ${String(src.licenseTag)}`);
          }
        }
      }

      const requiresLookalike =
        entry.safetyLabel === 'caution_lookalike' ||
        entry.safetyLabel === 'toxic' ||
        entry.safetyLabel === 'safe_whitelist' ||
        entry.safetyLabel === 'prohibited_fungi' ||
        entry.entryType === 'fungi';

      if (requiresLookalike && entry.lookalikeWarnings.length === 0) {
        add(
          'LOOKALIKE_WARNING_MISSING',
          entry.id,
          `Approved ${entry.safetyLabel} entry must include at least one lookalikeWarning`,
        );
      }
    }
  }

  // 4. EntryPartStateTags invariants
  for (const mapping of input.entryPartStateTags) {
    const entry = entryMap.get(mapping.entryId);
    if (!entry) {
      add(
        'PART_TAG_ORPHAN_ENTRY',
        `${mapping.entryId}:${mapping.tagId}`,
        `Part-state tag references unknown entryId: ${mapping.entryId}`,
      );
      continue;
    }

    if (!canonicalTagSet.has(mapping.tagId)) {
      add(
        'PART_TAG_NOT_CANONICAL',
        `${mapping.entryId}:${mapping.tagId}`,
        `tagId '${mapping.tagId}' is not in CANONICAL_MATERIAL_TAGS`,
      );
    }

    const tagDef = tagMap.get(mapping.tagId);
    if (!tagDef) {
      add(
        'PART_TAG_MISSING_SEED',
        `${mapping.entryId}:${mapping.tagId}`,
        `tagId '${mapping.tagId}' is missing from materialTags seed`,
      );
    }

    if (
      entry.entryType === 'fungi' ||
      entry.safetyLabel === 'prohibited_fungi' ||
      entry.safetyLabel === 'toxic' ||
      entry.isProtected
    ) {
      add(
        'FORBIDDEN_ACTIVE_TAG',
        `${mapping.entryId}:${mapping.tagId}`,
        `Toxic, fungi, or protected entry must not have active EntryPartStateTag mappings`,
      );
    }

    if (
      tagDef?.isEdibleTag &&
      (!entry.edibleWhitelist || entry.entryType !== 'plant' || entry.safetyLabel !== 'safe_whitelist')
    ) {
      add(
        'EDIBLE_TAG_ON_NON_WHITELIST',
        `${mapping.entryId}:${mapping.tagId}`,
        `Edible material tag '${mapping.tagId}' cannot be attached to non-whitelist entry '${entry.id}'`,
      );
    }
  }

  return {
    ok: violations.length === 0,
    summary: {
      totalEntries: input.catalogEntries.length,
      approvedEntries,
      draftEntries,
      fungiEntries,
      protectedEntries,
      toxicEntries,
      safeWhitelistEntries,
      activePartStateTags: input.entryPartStateTags.length,
      materialTags: input.materialTags.length,
      gearItems: input.gearItems.length,
    },
    violations,
  };
}
