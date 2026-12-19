import { isCatalogEntryApprovedForEndUser } from '../safety/scan-safety-gates';
import {
  SAFETY_THRESHOLDS,
  type CatalogEntry,
  type CatalogEntryFilter,
  type CatalogRepository,
  type EntryPartStateTag,
  type EntryRegionAvailability,
  type GearItem,
  type LocalizedMaterialTag,
  type MaterialTag,
  type MaterialTagI18n,
  type Recipe,
  type RecipeFilter,
  type RegionAvailabilityQuery,
  type SurvivalKnowledgeGuide,
} from '../index';

export interface InMemoryCatalogData {
  catalogEntries: readonly CatalogEntry[];
  entryPartStateTags?: readonly EntryPartStateTag[];
  materialTags?: readonly MaterialTag[];
  materialTagsI18n?: readonly MaterialTagI18n[];
  gearItems?: readonly GearItem[];
  recipes?: readonly Recipe[];
  regionAvailability?: readonly EntryRegionAvailability[];
  survivalGuides?: readonly SurvivalKnowledgeGuide[];
  repositoryId?: string;
  mode?: 'online_supabase' | 'offline_sqlite_pack';
}

function isRecipeApprovedForEndUser(recipe: Recipe): boolean {
  return (
    recipe.status === 'approved' &&
    !recipe.isQuarantined &&
    (recipe.reviewLevel === 'peer_reviewed' || recipe.reviewLevel === 'expert_verified') &&
    Boolean(recipe.reviewedBy?.trim() && recipe.reviewedAt?.trim() && recipe.licenseTag) &&
    Array.isArray(recipe.sources) &&
    recipe.sources.length >= SAFETY_THRESHOLDS.DEMO_MIN_SOURCES &&
    Array.isArray(recipe.stepsVi) &&
    recipe.stepsVi.length >= 1
  );
}

/**
 * Pure TypeScript in-memory implementation of CatalogRepository.
 * Strictly filters end-user queries to `status === 'approved'` and `!isQuarantined`.
 */
export class InMemoryCatalogRepository implements CatalogRepository {
  readonly repositoryId: string;
  readonly mode: 'online_supabase' | 'offline_sqlite_pack';

  private readonly entriesById: Map<string, CatalogEntry>;
  private readonly tagsByEntryId: Map<string, EntryPartStateTag[]>;
  private readonly materialTags: readonly MaterialTag[];
  private readonly materialTagsI18n: readonly MaterialTagI18n[];
  private readonly gearItems: readonly GearItem[];
  private readonly recipesById: Map<string, Recipe>;
  private readonly regionAvailability: readonly EntryRegionAvailability[];
  private readonly survivalGuides: readonly SurvivalKnowledgeGuide[];

  constructor(data: InMemoryCatalogData) {
    this.repositoryId = data.repositoryId ?? 'in-memory-catalog';
    this.mode = data.mode ?? 'offline_sqlite_pack';

    this.entriesById = new Map();
    for (const entry of data.catalogEntries) {
      this.entriesById.set(entry.id, entry);
    }

    this.tagsByEntryId = new Map();
    for (const mapping of data.entryPartStateTags ?? []) {
      const existing = this.tagsByEntryId.get(mapping.entryId);
      if (existing) {
        existing.push(mapping);
      } else {
        this.tagsByEntryId.set(mapping.entryId, [mapping]);
      }
    }

    this.materialTags = [...(data.materialTags ?? [])];
    this.materialTagsI18n = [...(data.materialTagsI18n ?? [])];
    this.gearItems = [...(data.gearItems ?? [])];

    this.recipesById = new Map();
    for (const recipe of data.recipes ?? []) {
      this.recipesById.set(recipe.id, recipe);
    }

    this.regionAvailability = [...(data.regionAvailability ?? [])];
    this.survivalGuides = [...(data.survivalGuides ?? [])];
  }

  async getApprovedEntries(filter?: CatalogEntryFilter): Promise<CatalogEntry[]> {
    const query = filter?.searchQuery?.trim().toLowerCase();

    const results: CatalogEntry[] = [];
    for (const entry of this.entriesById.values()) {
      if (!isCatalogEntryApprovedForEndUser(entry)) {
        continue;
      }
      if (filter?.entryType && entry.entryType !== filter.entryType) {
        continue;
      }
      if (filter?.safetyLabel && entry.safetyLabel !== filter.safetyLabel) {
        continue;
      }
      if (filter?.regionCode && !entry.regionCodes.includes(filter.regionCode)) {
        continue;
      }
      if (filter?.tagId) {
        if (entry.isProtected || entry.safetyLabel === 'toxic' || entry.entryType === 'fungi') {
          continue;
        }
        const entryTags = this.tagsByEntryId.get(entry.id) ?? [];
        if (!entryTags.some((t) => t.tagId === filter.tagId)) {
          continue;
        }
      }
      if (query) {
        const haystack = [
          entry.id,
          entry.commonNameVi,
          entry.scientificName ?? '',
          ...entry.aliasesVi,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(query)) {
          continue;
        }
      }
      results.push(entry);
    }

    return results;
  }

  async getEntryById(entryId: string): Promise<CatalogEntry | null> {
    const entry = this.entriesById.get(entryId);
    if (!entry || !isCatalogEntryApprovedForEndUser(entry)) {
      return null;
    }
    return entry;
  }

  async getTagsForEntry(entryId: string): Promise<EntryPartStateTag[]> {
    const entry = this.entriesById.get(entryId);
    if (!entry || !isCatalogEntryApprovedForEndUser(entry)) {
      return [];
    }
    // Rules 3 & 5: protected, toxic, and fungi entries never expose active harvest tags.
    if (
      entry.isProtected ||
      entry.entryType === 'fungi' ||
      entry.safetyLabel === 'prohibited_fungi' ||
      entry.safetyLabel === 'toxic'
    ) {
      return [];
    }
    return [...(this.tagsByEntryId.get(entryId) ?? [])];
  }

  async getMaterialTags(locale: string = 'vi'): Promise<LocalizedMaterialTag[]> {
    const i18nByTag = new Map<string, MaterialTagI18n>();
    for (const row of this.materialTagsI18n) {
      if (row.locale === locale) {
        i18nByTag.set(row.tagId, row);
      }
    }

    return this.materialTags.map((tag) => {
      const i18n = i18nByTag.get(tag.id);
      return {
        ...tag,
        label: i18n?.label ?? tag.id,
        description: i18n?.description,
      };
    });
  }

  async getGearCatalog(): Promise<GearItem[]> {
    return [...this.gearItems];
  }

  async getApprovedRecipes(filter?: RecipeFilter): Promise<Recipe[]> {
    const results: Recipe[] = [];
    for (const recipe of this.recipesById.values()) {
      if (!isRecipeApprovedForEndUser(recipe)) {
        continue;
      }
      if (filter?.category && recipe.category !== filter.category) {
        continue;
      }
      if (filter?.riskLevel && recipe.riskLevel !== filter.riskLevel) {
        continue;
      }
      results.push(recipe);
    }
    return results;
  }

  async getRecipeById(recipeId: string): Promise<Recipe | null> {
    const recipe = this.recipesById.get(recipeId);
    if (!recipe || !isRecipeApprovedForEndUser(recipe)) {
      return null;
    }
    return recipe;
  }

  async getRegionAvailability(query: RegionAvailabilityQuery): Promise<EntryRegionAvailability[]> {
    return this.regionAvailability.filter((row) => {
      const entry = this.entriesById.get(row.entryId);
      if (!entry || !isCatalogEntryApprovedForEndUser(entry)) {
        return false;
      }
      // Rule 3: never expose wild fungi or toxic species in availability guidance
      if (
        entry.entryType === 'fungi' ||
        entry.safetyLabel === 'prohibited_fungi' ||
        entry.safetyLabel === 'toxic'
      ) {
        return false;
      }
      // Rule 5: never expose fine-grained grid cells for protected species
      if (entry.isProtected && row.gridCellId.startsWith('grid_')) {
        return false;
      }
      if (query.gridCellId && row.gridCellId !== query.gridCellId) {
        return false;
      }
      if (query.regionCode && row.regionCode !== query.regionCode) {
        return false;
      }
      if (query.season && row.season !== query.season && row.season !== 'all') {
        return false;
      }
      return true;
    });
  }

  async getSurvivalGuides(): Promise<SurvivalKnowledgeGuide[]> {
    return [...this.survivalGuides];
  }
}
