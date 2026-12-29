import assert from 'node:assert/strict';
import test from 'node:test';
import {
  DARK_PALETTE,
  DAYLIGHT_PALETTE,
  SAFETY_BADGE_VI,
  SAFETY_SHORT_VI,
  SCAN_OVERLAY,
} from '../../theme/outdoor-theme';

function luminance(hex: string): number {
  assert.match(hex, /^#[0-9a-f]{6}$/i, 'contrast requires an opaque RGB colour');
  const linear = (offset: number) => {
    const channel = Number.parseInt(hex.slice(offset, offset + 2), 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * linear(1) + 0.7152 * linear(3) + 0.0722 * linear(5);
}

function check(a: string, b: string) {
  const x = luminance(a);
  const y = luminance(b);
  const ratio = (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
  assert.ok(ratio >= 7, `${a} / ${b}: ${ratio}`);
}

for (const palette of [DAYLIGHT_PALETTE, DARK_PALETTE]) {
  test(`${palette.mode} safety badges, hazard icons and controls meet 7:1 contrast`, () => {
    for (const tone of ['safe', 'craft', 'caution', 'danger', 'fungi', 'protected'] as const) {
      check(palette[`${tone}Text`], palette[`${tone}Bg`]);
    }
    for (const bg of [palette.bg, palette.surface, palette.surfaceAlt]) {
      check(palette.text, bg);
      check(palette.textMuted, bg);
    }
    check(palette.cautionText, palette.bg);
    check(palette.accentText, palette.accent);
    check(palette.emergencyText, palette.emergencyBg);
  });
}

test('live warnings, markers, controls and hazard tape meet 7:1 contrast', () => {
  const { marker, hazardCard, control, onControl, tape, pressed } = SCAN_OVERLAY;
  for (const { text, bg } of [...Object.values(hazardCard), ...Object.values(marker)]) {
    check(text, bg);
  }
  check(control, onControl);
  check(control, pressed);
  check(tape.dark, tape.light);
});

test('compact safety labels cover every badge and keep the verification reminder', () => {
  assert.deepEqual(Object.keys(SAFETY_SHORT_VI).sort(), Object.keys(SAFETY_BADGE_VI).sort());
  assert.deepEqual(SAFETY_SHORT_VI, {
    safe_whitelist: 'CẦN XÁC MINH',
    craft_only: 'KHÔNG ĂN',
    caution_lookalike: 'DỄ NHẦM',
    toxic: 'CÓ ĐỘC',
    prohibited_fungi: 'CẤM NẤM',
    protected: 'CẤM HÁI',
  });
});
