import React from 'react';
import { EMERGENCY_NUMBER, type CatalogEntry } from '@app-sinhton/core';
import type { HazardKind } from '../safety/ui-gates';
import { SAFETY_BADGE_VI } from '../theme/outdoor-theme';
import { SAFETY_ICON } from './SafetyBadge';
import { Banner, type BannerTone } from './ui';

const HAZARD: Record<HazardKind, { tone: BannerTone; badge: keyof typeof SAFETY_BADGE_VI }> = {
  fungi: { tone: 'fungi', badge: 'prohibited_fungi' },
  toxic: { tone: 'danger', badge: 'toxic' },
  protected: { tone: 'protected', badge: 'protected' },
};

function hazardLines(kind: HazardKind, entry?: CatalogEntry): string[] {
  switch (kind) {
    case 'fungi':
      return [
        'Không thu hái, không chạm và tuyệt đối không ăn nấm hoang dã dưới mọi hình thức.',
        `Nếu nghi ngờ ngộ độc, gọi ${EMERGENCY_NUMBER}.`,
      ];
    case 'toxic':
      return [
        'Loài có độc tính cao. Không chạm nhựa, không ăn thử, không cho vào túi đồ.',
        `Nếu nghi ngờ ngộ độc, gọi ${EMERGENCY_NUMBER}.`,
      ];
    case 'protected':
      return [entry?.protectedNoteVi ?? 'Loài bảo tồn — Không thu hái.'];
  }
}

/** Full-width hard-block warnings. Never collapse these or hide them behind a tap. */
export function HazardBanners({
  kinds,
  entry,
  uncertain = false,
}: {
  kinds: readonly HazardKind[];
  entry?: CatalogEntry;
  /** Low-confidence scan: name the suspected species without claiming a match. */
  uncertain?: boolean;
}) {
  return (
    <>
      {kinds.map((kind) => {
        const { badge, tone } = HAZARD[kind];
        const lines = hazardLines(kind, entry);
        return (
          <Banner
            key={kind}
            tone={tone}
            titleIcon={SAFETY_ICON[badge]}
            title={SAFETY_BADGE_VI[badge].label}
            lines={
              uncertain && entry
                ? [`Có thể là ${entry.commonNameVi} (chưa chắc chắn). Hãy coi như nguy hiểm.`, ...lines]
                : lines
            }
            prominent
            assertive
          />
        );
      })}
    </>
  );
}
