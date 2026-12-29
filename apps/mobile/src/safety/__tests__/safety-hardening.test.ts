import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { CURATED_CATALOG_ENTRIES } from '@app-sinhton/core';
import { ICON_FALLBACK } from '../../components/ui/icon-fallback';
import { buildWhitelistChecklistVi } from '../checklists';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const MOBILE_SRC = path.resolve(__dirname, '..', '..');

function walkTsxFiles(dir: string): string[] {
  const results: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkTsxFiles(full));
    } else if (entry.name.endsWith('.tsx')) {
      results.push(full);
    }
  }
  return results;
}

test('every safe_whitelist entry generates a 3-step species-specific checklist', () => {
  const whitelist = CURATED_CATALOG_ENTRIES.filter((e) => e.safetyLabel === 'safe_whitelist');
  assert.ok(whitelist.length > 0);
  for (const entry of whitelist) {
    for (const mode of ['scan', 'manual'] as const) {
      const steps = buildWhitelistChecklistVi(entry, mode);
      assert.equal(steps.length, 3, `${entry.id} (${mode}) must have 3 steps`);
      for (const step of steps) {
        assert.ok(step.trim().length > 0, `${entry.id} (${mode}) has empty step`);
      }
      const hasTraits = [
        entry.identificationTraits.odorVi,
        entry.identificationTraits.leafShapeVi,
        entry.identificationTraits.stemBarkVi,
        entry.identificationTraits.sapResinVi,
        entry.identificationTraits.textureVi,
      ].some((v) => Boolean(v?.trim()));
      if (hasTraits || entry.lookalikeWarnings.length === 0) {
        assert.ok(
          steps.some((s) => s.includes(entry.commonNameVi)),
          `${entry.id} (${mode}) checklist should mention ${entry.commonNameVi}`,
        );
      }
      for (const lookalike of entry.lookalikeWarnings) {
        assert.ok(
          steps[1]!.includes(lookalike.nameVi),
          `${entry.id} (${mode}) step 2 must name lookalike ${lookalike.nameVi}`,
        );
      }
    }
  }
});

test('every static icon name used in apps/mobile/src has a non-empty fallback glyph', () => {
  const names = new Set<string>();
  const attrPatterns = [
    /\b(?:icon|titleIcon)="([a-z0-9-]+)"/g,
    /\bname="([a-z0-9-]+)"/g,
    /\b(?:icon|titleIcon|name)=\{[^{}]*\?\s*'([a-z0-9-]+)'\s*:\s*'([a-z0-9-]+)'\}/g,
  ];

  for (const filePath of walkTsxFiles(MOBILE_SRC)) {
    const src = fs.readFileSync(filePath, 'utf8');
    for (const re of attrPatterns) {
      re.lastIndex = 0;
      let match: RegExpExecArray | null;
      while ((match = re.exec(src)) !== null) {
        if (match[1]) names.add(match[1]);
        if (match[2]) names.add(match[2]);
      }
    }
  }

  // Extract SAFETY_ICON values from SafetyBadge.tsx
  const safetyBadgeSrc = fs.readFileSync(
    path.join(MOBILE_SRC, 'components', 'SafetyBadge.tsx'),
    'utf8',
  );
  const safetyBlock = safetyBadgeSrc.match(/export const SAFETY_ICON[\s\S]*?\};/);
  assert.ok(safetyBlock, 'Could not locate SAFETY_ICON in SafetyBadge.tsx');
  for (const m of safetyBlock[0].matchAll(/:\s*'([a-z0-9-]+)'/g)) {
    if (m[1]) names.add(m[1]);
  }

  // Extract TABS icons from App.tsx
  const appSrc = fs.readFileSync(path.join(MOBILE_SRC, 'App.tsx'), 'utf8');
  const tabsBlock = appSrc.match(/const TABS[\s\S]*?\];/);
  assert.ok(tabsBlock, 'Could not locate TABS in App.tsx');
  for (const m of tabsBlock[0].matchAll(/icon:\s*'([a-z0-9-]+)'/g)) {
    if (m[1]) names.add(m[1]);
  }

  assert.ok(names.size >= 25, `Expected at least 25 discovered icon names, got ${names.size}`);
  for (const name of names) {
    const glyph = ICON_FALLBACK[name];
    assert.ok(
      typeof glyph === 'string' && glyph.trim().length > 0,
      `Missing ICON_FALLBACK entry for icon "${name}"`,
    );
  }
});
