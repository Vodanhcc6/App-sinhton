import { GEAR_ITEMS_SEED, type EvaluatedRecipe, type ExclusionReason } from '@app-sinhton/core';

export const GEAR_NAME_BY_ID = new Map(GEAR_ITEMS_SEED.map((g) => [g.id, g.nameVi]));

const EXCLUSION_REASON_VI: Record<ExclusionReason, string> = {
  MISSING_SAFETY_CRITICAL_GEAR: 'Thiếu dụng cụ an toàn thiết yếu',
  MISSING_SAFETY_CRITICAL_TAG: 'Thiếu nguyên liệu an toàn thiết yếu',
  MISSING_REQUIRED_GEAR: 'Thiếu dụng cụ',
  TOO_MANY_MISSING_TAGS: 'Thiếu hơn 2 nguyên liệu',
  LOW_REGIONAL_AVAILABILITY: 'Ít phổ biến tại vùng này',
  UNAPPROVED_RECIPE: 'Chưa duyệt',
  QUARANTINED_RECIPE: 'Đang tạm khoá',
  INVALID_REVIEW_METADATA: 'Thiếu nguồn kiểm duyệt',
};

type Missing = Pick<EvaluatedRecipe, 'recipe' | 'exclusionReasons' | 'missingGearIds' | 'missingTagIds'>;

export function recipeStatus(match: Missing, tags: ReadonlyMap<string, string>): string {
  const { recipe, exclusionReasons: reasons, missingGearIds, missingTagIds } = match;
  const criticalGear = reasons.includes('MISSING_SAFETY_CRITICAL_GEAR')
    ? missingGearIds.filter((id) => recipe.requiredGear.some((g) => g.gearId === id && g.isSafetyCritical))
    : [];
  const criticalTags = reasons.includes('MISSING_SAFETY_CRITICAL_TAG')
    ? missingTagIds.filter((id) => recipe.requiredTags.some((t) => t.tagId === id && t.isSafetyCritical))
    : [];

  const lines: string[] = [];
  const add = (label: string, ids: string[], names: ReadonlyMap<string, string>) => {
    if (ids.length) lines.push(`${label}: ${ids.map((id) => names.get(id) ?? id).join(', ')}`);
  };
  add(EXCLUSION_REASON_VI.MISSING_SAFETY_CRITICAL_GEAR, criticalGear, GEAR_NAME_BY_ID);
  add(EXCLUSION_REASON_VI.MISSING_SAFETY_CRITICAL_TAG, criticalTags, tags);
  add('Thiếu dụng cụ', missingGearIds.filter((id) => !criticalGear.includes(id)), GEAR_NAME_BY_ID);
  add('Thiếu nguyên liệu', missingTagIds.filter((id) => !criticalTags.includes(id)), tags);
  for (const reason of reasons) {
    if (reason === 'MISSING_REQUIRED_GEAR' && missingGearIds.length) continue;
    if (reason === 'MISSING_SAFETY_CRITICAL_GEAR' && criticalGear.length) continue;
    if (reason === 'MISSING_SAFETY_CRITICAL_TAG' && criticalTags.length) continue;
    lines.push(EXCLUSION_REASON_VI[reason]);
  }
  return lines.join(' · ') || 'Chưa đủ điều kiện';
}
