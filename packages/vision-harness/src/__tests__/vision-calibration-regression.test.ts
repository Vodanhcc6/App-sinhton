import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { SAFETY_THRESHOLDS } from '@app-sinhton/core';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..', '..', '..', '..');
const DAEMON_PATH = path.resolve(REPO_ROOT, 'packages/vision-harness/python/bioclip_daemon.py');
const EXPORTER_PATH = path.resolve(
  REPO_ROOT,
  'packages/vision-harness/scripts/export-mobile-embeddings.py',
);
const BUNDLE_PATH = path.resolve(
  REPO_ROOT,
  'apps/mobile/src/assets/bioclip-text-embeddings.json',
);
const SNAPSHOT_PATH = path.resolve(
  REPO_ROOT,
  'packages/vision-harness/data/lan-catalog-snapshot.json',
);
const VENV_PYTHON = path.resolve(REPO_ROOT, 'packages/vision-harness/.venv-lan/bin/python');
const PYTHON_BIN = fs.existsSync(VENV_PYTHON) ? VENV_PYTHON : 'python3';

function parseDaemonAst(): {
  calibration: Record<string, number>;
  nonPlantCount: number;
  uniqueNonPlantCount: number;
  generalDistractorCount: number;
  ocWildPlantCount: number;
  fungiSentinelCount: number;
  nonPlantJoined: string;
  generalJoined: string;
  ocWildJoined: string;
  extraPromptsJoined: string;
  dampSamples: { high: number; mid: number; weak: number; floor: number };
  groupsBalanced: boolean;
} {
  const script = `
import ast, json
from pathlib import Path

src = Path(${JSON.stringify(DAEMON_PATH)}).read_text(encoding="utf-8")
tree = ast.parse(src)

literals = {}
for node in tree.body:
    name = None
    val = None
    if isinstance(node, ast.Assign) and len(node.targets) == 1 and isinstance(node.targets[0], ast.Name):
        name, val = node.targets[0].id, node.value
    elif isinstance(node, ast.AnnAssign) and isinstance(node.target, ast.Name) and node.value is not None:
        name, val = node.target.id, node.value
    if name in (
        "CALIBRATION",
        "FUNGI_SENTINEL_PROMPTS",
        "NON_PLANT_DISTRACTOR_PROMPTS",
        "GENERAL_DOMAIN_DISTRACTORS",
        "OPENCLIP_WILD_PLANT_PROMPTS",
        "TAXON_EXTRA_PROMPTS",
    ):
        literals[name] = ast.literal_eval(val)

cal = literals["CALIBRATION"]
np_list = literals["NON_PLANT_DISTRACTOR_PROMPTS"]
gd_list = literals["GENERAL_DOMAIN_DISTRACTORS"]
wp_list = literals["OPENCLIP_WILD_PLANT_PROMPTS"]
fs_list = literals["FUNGI_SENTINEL_PROMPTS"]
ex_map = literals["TAXON_EXTRA_PROMPTS"]

def damp(prob, raw_cos):
    full_c = float(cal["species_cosine_full_conf"])
    floor_c = float(cal["species_cosine_floor_conf"])
    cap = float(cal["species_damped_conf_cap"])
    p = max(0.0, min(1.0, float(prob)))
    if raw_cos >= full_c:
        return p
    if raw_cos <= floor_c:
        return 0.0
    scale = (raw_cos - floor_c) / max(full_c - floor_c, 1e-6)
    return max(0.0, min(cap, p * scale))

# Ensure balanced group helper exists and preserves build_species_prompts
func_names = {n.name for n in tree.body if isinstance(n, ast.FunctionDef)}
groups_ok = {"build_species_prompt_groups", "build_species_prompts", "encode_species_prototype", "damp_confidence_by_cosine"}.issubset(func_names)

print(json.dumps({
    "calibration": cal,
    "nonPlantCount": len(np_list),
    "uniqueNonPlantCount": len(dict.fromkeys(np_list)),
    "generalDistractorCount": len(gd_list),
    "ocWildPlantCount": len(wp_list),
    "fungiSentinelCount": len(fs_list),
    "nonPlantJoined": " ".join(np_list).lower(),
    "generalJoined": " ".join(gd_list).lower(),
    "ocWildJoined": " ".join(wp_list).lower(),
    "extraPromptsJoined": " ".join(p for ps in ex_map.values() for p in ps).lower(),
    "dampSamples": {
        "high": damp(0.92, 0.30),
        "mid": damp(0.99, 0.25),
        "weak": damp(0.99, 0.21),
        "floor": damp(0.99, 0.16),
    },
    "groupsBalanced": groups_ok,
}))
`;
  const res = spawnSync(PYTHON_BIN, ['-c', script], { encoding: 'utf-8' });
  assert.equal(res.status, 0, `Python AST check failed: ${res.stderr}`);
  return JSON.parse(res.stdout.trim());
}

test('bioclip_daemon calibration enforces positive fungi margin, softer temperature, and balanced fusion', () => {
  const info = parseDaemonAst();
  const cal = info.calibration;

  assert.equal(info.groupsBalanced, true, 'balanced prompt/fusion/damping helpers must exist');
  assert.ok(
    cal.species_temperature! >= 0.016 && cal.species_temperature! <= 0.03,
    `species_temperature (${cal.species_temperature}) must prevent softmax blow-up`,
  );
  assert.ok(
    cal.fungi_margin_over_plant! >= 0.01,
    `fungi_margin_over_plant (${cal.fungi_margin_over_plant}) must be strictly positive`,
  );
  assert.ok(
    cal.species_taxonomy_weight! >= 0.6 && cal.species_taxonomy_weight! <= 0.85,
    `species_taxonomy_weight (${cal.species_taxonomy_weight}) must balance taxonomy vs extras`,
  );
  assert.ok(cal.ood_plant_cosine_floor! >= 0.21, 'ood_plant_cosine_floor should reject weak OOD');
  assert.ok(cal.oc_ood_dist_floor! >= 0.2 && cal.oc_ood_dist_margin! > 0);
  assert.ok(cal.oc_fungi_corroboration_floor! >= 0.2);

  // Raw-cosine damping keeps high cosines intact and blocks weak matches from clearing 0.85
  assert.equal(info.dampSamples.high, 0.92);
  assert.ok(info.dampSamples.mid < SAFETY_THRESHOLDS.FOOD_SPICE_MATCH_MIN);
  assert.ok(info.dampSamples.weak < 0.65);
  assert.equal(info.dampSamples.floor, 0);
});

test('TAXON_EXTRA_PROMPTS drops vague kitchen-attracting phrases and daemon has no per-species hacks', () => {
  const info = parseDaemonAst();
  for (const forbidden of ['in a basket', 'bright yellow', 'green fruit']) {
    assert.equal(
      info.extraPromptsJoined.includes(forbidden),
      false,
      `TAXON_EXTRA_PROMPTS must not contain vague phrase "${forbidden}"`,
    );
  }

  const daemonSrc = fs.readFileSync(DAEMON_PATH, 'utf-8');
  assert.equal(
    /if\s+(?:entry_id|id)\s*==\s*['"](?:citrullus_lanatus|musa_balbisiana|curcuma_longa|dieffenbachia_seguine|cocos_nucifera)['"]/.test(
      daemonSrc,
    ),
    false,
    'daemon must not contain single-species hardcoding hacks',
  );
  assert.equal(
    daemonSrc.includes('self._encode_image_oc(img)') && daemonSrc.includes('ocWildPlantScore'),
    true,
    'Tier-2 species mode must invoke OpenCLIP and emit OpenCLIP score metadata',
  );
});

test('OOD distractor banks cover kitchen produce/surfaces/hands and exporter deduplicates them', () => {
  const info = parseDaemonAst();
  const requiredTokens = [
    'cabbage',
    'onion',
    'garlic',
    'cucumber',
    'carrot',
    'chicken egg',
    'rice',
    'tiles',
    'refrigerator',
    'plastic kitchen basket',
    'cardboard',
    'hallway',
    'hand',
  ];
  for (const tok of requiredTokens) {
    assert.ok(
      info.nonPlantJoined.includes(tok),
      `NON_PLANT_DISTRACTOR_PROMPTS missing kitchen/indoor token "${tok}"`,
    );
    assert.ok(
      info.generalJoined.includes(tok),
      `GENERAL_DOMAIN_DISTRACTORS missing kitchen/indoor token "${tok}"`,
    );
  }
  assert.ok(info.ocWildPlantCount >= 6, 'OPENCLIP_WILD_PLANT_PROMPTS must cover wild botanical domains');
  assert.ok(info.ocWildJoined.includes('wild plant') && info.ocWildJoined.includes('bark'));
  assert.equal(
    info.ocWildJoined.includes('watermelon'),
    false,
    'OPENCLIP_WILD_PLANT_PROMPTS should use generic botanical wording instead of naming a specific catalog species',
  );

  const adapterSrc = fs.readFileSync(
    path.resolve(REPO_ROOT, 'apps/mobile/src/features/scanner/on-device-bioclip-adapter.ts'),
    'utf-8',
  );
  assert.ok(
    adapterSrc.includes("!fungiSupported && (topBio?.entryType === 'fungi' || candidates[0]?.entryType === 'fungi')"),
    'Tier-1 adapter must suppress uncorroborated fungi candidates before evaluateScanSafetyGates Rule 3',
  );
  const daemonSrc = fs.readFileSync(DAEMON_PATH, 'utf-8');
  assert.ok(
    daemonSrc.includes('not detected_fungi and (') && daemonSrc.includes('raw_top_entry["entryType"] == "fungi"'),
    'Tier-2 daemon must suppress uncorroborated fungi candidates before evaluateScanSafetyGates Rule 3',
  );

  const exporterSrc = fs.readFileSync(EXPORTER_PATH, 'utf-8');
  assert.equal(
    exporterSrc.includes('MOBILE_INDOOR_DESK_DISTRACTORS'),
    false,
    'exporter must rely on unified NON_PLANT_DISTRACTOR_PROMPTS instead of duplicating desk distractors',
  );
  assert.ok(exporterSrc.includes('encode_species_prototype'));
  assert.ok(exporterSrc.includes('dict.fromkeys(bd.NON_PLANT_DISTRACTOR_PROMPTS)'));
});

test('mobile bioclip-text-embeddings.json matches daemon schema, calibration, and unit vector integrity', () => {
  const info = parseDaemonAst();
  const snapshot = JSON.parse(fs.readFileSync(SNAPSHOT_PATH, 'utf-8')) as {
    entries: Array<{ id: string; entryType: string; status: string }>;
    gear: Array<{ id: string }>;
  };
  const bundle = JSON.parse(fs.readFileSync(BUNDLE_PATH, 'utf-8')) as {
    schemaVersion: number;
    embedDim: number;
    inputName: string;
    outputName: string;
    calibration: Record<string, number>;
    entries: Array<{ id: string; entryType: string; vec: number[] }>;
    materials: Array<{ id: string; vec: number[] }>;
    gear: Array<{ id: string; vec: number[] }>;
    fungiSentinels: number[][];
    oodDistractors: number[][];
  };

  const expectedBio = snapshot.entries.filter((e) => e.entryType === 'plant' || e.entryType === 'fungi');
  const expectedMat = snapshot.entries.filter((e) => e.entryType === 'natural_material');

  assert.equal(bundle.schemaVersion, 2);
  assert.equal(bundle.embedDim, 512);
  assert.equal(bundle.inputName, 'pixel_values');
  assert.equal(bundle.outputName, 'image_embeds');
  assert.equal(bundle.entries.length, expectedBio.length);
  assert.equal(bundle.materials.length, expectedMat.length);
  assert.equal(bundle.gear.length, snapshot.gear.length);
  assert.equal(bundle.fungiSentinels.length, info.fungiSentinelCount);
  assert.equal(bundle.oodDistractors.length, info.uniqueNonPlantCount);

  assert.equal(bundle.calibration.speciesTemperature, info.calibration.species_temperature);
  assert.equal(bundle.calibration.speciesTaxonomyWeight, info.calibration.species_taxonomy_weight);
  assert.equal(bundle.calibration.speciesCosineFullConf, info.calibration.species_cosine_full_conf);
  assert.ok(bundle.calibration.fungiMarginOverPlant! > 0);
  assert.ok(bundle.calibration.fungiMarginOverOod! > 0);
  assert.ok(
    bundle.calibration.fungiDistractorProbCeil! > 0 &&
      bundle.calibration.fungiDistractorProbCeil! <= 0.65,
  );
  assert.ok(bundle.calibration.oodPlantCosineFloor! >= 0.215);

  const checkUnitVec = (vec: number[], label: string) => {
    assert.equal(vec.length, 512, `${label} must be 512-dim`);
    let normSq = 0;
    for (const v of vec) {
      assert.ok(Number.isFinite(v), `${label} contains non-finite value`);
      normSq += v * v;
    }
    const norm = Math.sqrt(normSq);
    assert.ok(norm >= 0.98 && norm <= 1.02, `${label} must be unit-normalized (got ${norm})`);
  };

  for (const e of bundle.entries) checkUnitVec(e.vec, `entry:${e.id}`);
  for (const m of bundle.materials) checkUnitVec(m.vec, `material:${m.id}`);
  for (const g of bundle.gear) checkUnitVec(g.vec, `gear:${g.id}`);
  for (let i = 0; i < bundle.fungiSentinels.length; i++) {
    checkUnitVec(bundle.fungiSentinels[i]!, `fungiSentinel:${i}`);
  }
  for (let i = 0; i < bundle.oodDistractors.length; i++) {
    checkUnitVec(bundle.oodDistractors[i]!, `oodDistractor:${i}`);
  }
});
