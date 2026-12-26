import React from 'react';
import { EMERGENCY_NUMBER, type Recipe } from '@app-sinhton/core';
import { Banner } from '../../components/ui';
import { ACADEMIC_DATA_DISCLAIMER_VI } from '../../safety/checklists';

export function RecipeWarnings({ recipe }: { recipe: Recipe }) {
  return (
    <>
      {recipe.category === 'food_spice' && (
        <Banner tone="caution" lines={[ACADEMIC_DATA_DISCLAIMER_VI]} />
      )}
      {recipe.safetyWarningsVi.length > 0 && (
        <Banner
          tone="danger"
          title={`▲ Cảnh báo an toàn (khẩn cấp: ${EMERGENCY_NUMBER})`}
          lines={recipe.safetyWarningsVi}
        />
      )}
    </>
  );
}
