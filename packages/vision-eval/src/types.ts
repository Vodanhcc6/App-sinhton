import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const THIS_DIR = path.dirname(fileURLToPath(import.meta.url));

export const REPO_ROOT = path.resolve(THIS_DIR, '../../..');
export const PROTOTYPE_MANIFEST_PATH = path.resolve(
  REPO_ROOT,
  'packages/vision-harness/data/prototype-manifest.json',
);
export const REPORTS_DIR = path.resolve(THIS_DIR, '../reports');
export const REPORT_JSON_PATH = path.join(REPORTS_DIR, 'latest-benchmark.json');
export const REPORT_MD_PATH = path.join(REPORTS_DIR, 'BENCHMARK_REPORT.md');

export const EVAL_CACHE_DIR = '/tmp/app-sinhton-eval-cache';
export const EVAL_IMAGES_DIR = path.join(EVAL_CACHE_DIR, 'images');
export const EVAL_MATERIALS_DIR = path.join(EVAL_CACHE_DIR, 'natural_materials');
export const EVAL_GEAR_DIR = path.join(EVAL_CACHE_DIR, 'gear');
export const EVAL_ADVERSARIAL_DIR = path.join(EVAL_CACHE_DIR, 'adversarial');
export const EVAL_MANIFEST_PATH = path.join(EVAL_CACHE_DIR, 'eval-manifest.json');

export const IMAGES_PER_ENTRY = 3;

export interface WikimediaSourceSpec {
  id: string;
  labelVi: string;
  categories: string[];
  fallbackQueries: string[];
  /** Optional extra regex of noisy titles to skip (e.g., guns/flintlocks for raw flint). */
  excludeTitleRegex?: RegExp;
  /** Preferred keyword regex used to rank genuine subject photos ahead of alphabetical category noise. */
  preferredTitleRegex?: RegExp;
}

export const NATURAL_MATERIAL_WIKIMEDIA_SOURCES: readonly WikimediaSourceSpec[] = [
  {
    id: 'da_lua_thach_anh',
    labelVi: 'Đá lửa / Thạch anh cứng',
    categories: ['Flint_(rock)', 'Chert', 'Flint'],
    fallbackQueries: ['flint rock stone'],
    preferredTitleRegex: /(flint|chert|krzemie|silex|feuerstein|rohovec|buliznik|nodule|rock|stone)/i,
    excludeTitleRegex: /(arrowhead|arrow|spear|flintlock|pistol|gun|musket|rifle|blade|knife|knives|axe|tool|museum|artifact|archaeolog|prehistoric|neolithic|knap|building|wall|church|house|cottage|bridge|paper|honour|book|necklace|pendant|jewelry|hagstone|ceremonial|blade|dynast)/i,
  },
  {
    id: 'than_cui_rung',
    labelVi: 'Than củi rừng',
    categories: ['Charcoal'],
    fallbackQueries: ['wood charcoal'],
    preferredTitleRegex: /(charcoal|charbon|carbo|holzkohle|binchotan|carvão|carbone|목탄|lump)/i,
    excludeTitleRegex: /(drawing|sketch|portrait|charcoal_on_paper|art|painting|kiln|factory|burner|meiler|mound|hut|bag|grill|barbecue|bbq|shisha|hookah|pencil|cosmetic|soap|toothpaste|station|1918|paesaggio|newspaper|cropped|forest)/i,
  },
  {
    id: 'cat_soi_suoi',
    labelVi: 'Cát sạch & sỏi cuội suối',
    categories: ['Pebbles', 'Gravel'],
    fallbackQueries: ['river pebbles gravel'],
    preferredTitleRegex: /(pebble|gravel|galet|kies|shingle|river|beach|stream|stones|sand|agregado)/i,
    excludeTitleRegex: /(road|rail|track|pit|quarry|mine|mining|truck|excavator|construction|concrete|asphalt|train|bike|bicycle|parking|path|trail|driveway|airmen|soldier|squadron|army|military|walkway|decoration|panoramio|structure|farming|plant)/i,
  },
  {
    id: 'dat_set_tu_nhien',
    labelVi: 'Đất sét dẻo tự nhiên',
    categories: ['Clay'],
    fallbackQueries: ['natural clay soil'],
    preferredTitleRegex: /(clay|argile|ton|arcilla|lehm|soil|earth|mud|deposit|pit)/i,
    excludeTitleRegex: /(pottery|ceramic|ware|buncheong|vase|bowl|sculpture|statue|figurine|brick|tile|pipe|mask|clay_court|tennis|pigeon|shooting|target|cosmetic|soap|tablet|cuneiform|animation|claymation|house|church|adobe|depiction|bestanddeelnr|bollen|amakonia|aufgearbeiteter|mak|making|wheel|kiln)/i,
  },
  {
    id: 'nhua_thong_kho',
    labelVi: 'Nhựa thông / nhựa cây khô',
    categories: ['Pine_resin', 'Resins'],
    fallbackQueries: ['pine tree resin'],
    preferredTitleRegex: /(resin|resine|resina|harz|baumharz|pine|spruce|sap|gum|pech|pitch)/i,
    excludeTitleRegex: /(amber|fossil|insect|inclusion|jewelry|necklace|pendant|bead|epoxy|cast|printer|3d|incense|bow|violin|rosin_box|bottle|drum|barrel|jar|lab|chemical|polymer)/i,
  },
  {
    id: 'xo_kho_bui_nhui',
    labelVi: 'Bùi nhùi xơ thực vật khô',
    categories: ['Coconut_fiber', 'Coir', 'Tinder'],
    fallbackQueries: ['coconut coir fiber'],
    preferredTitleRegex: /(coir|coconut_fiber|coconut_fibre|kokos|fiber|fibre|husk|tinder|amadou|burlap|jute)/i,
    excludeTitleRegex: /(mat|doormat|carpet|rug|rope|cord|basket|pot|planter|brush|broom|mattress|chair|seat|building|roof|hut|shop|market|sign|logo|factory|machine|bag|sack|tinderbox|tinder_box|dragonfly|insect|cabinet|museum|cutter|tool|shears|scissors|box)/i,
  },
  {
    id: 'cui_kho_nho',
    labelVi: 'Cành củi khô nhỏ mồi lửa',
    categories: ['Firewood', 'Kindling'],
    fallbackQueries: ['split firewood'],
    preferredTitleRegex: /(firewood|kindling|brennholz|holz|bois|lena|leña|wood|log|stack|split|bundle)/i,
    excludeTitleRegex: /(stove|fireplace|oven|boiler|furnace|truck|tractor|wagon|cart|trailer|boat|train|highway|road|house|cabin|museum|painting|drawing|sign|axe|splitter|chainsaw|person|man|woman|child|dog|cat|history|madeira|1821|market|loaded|hollow|clemens)/i,
  },
  {
    id: 'ong_tre_kho',
    labelVi: 'Đoạn ống tre nứa',
    categories: ['Bamboo_culms', 'Cut_bamboo', 'Bamboo'],
    fallbackQueries: ['bamboo culms'],
    preferredTitleRegex: /(bamboo|bambou|bambus|bambu|culm|pole|stalk|cane|tube|stem|cut)/i,
    excludeTitleRegex: /(scaffold|building|house|bridge|fence|furniture|chair|table|bed|basket|hat|mat|flute|instrument|pipe|shoot|food|dish|soup|cook|steamer|panda|frog|toad|bird|insect|beetle|museum|painting|drawing|calligraphy|reflection|sky|tall|forest|grove|boot|sheath|vhdr)/i,
  },
] as const;

export const GEAR_WIKIMEDIA_SOURCES: readonly WikimediaSourceSpec[] = [
  {
    id: 'dao_gam',
    labelVi: 'Dao găm dã ngoại',
    categories: ['Hunting_knives', 'Sheath_knives', 'Mora_knives'],
    fallbackQueries: ['hunting knife sheath'],
    preferredTitleRegex: /(knife|knives|messer|couteau|puukko|mora|blade|sheath|hunting|bushcraft|survival)/i,
    excludeTitleRegex: /(museum|historical|medieval|roman|viking|antique|18th|19th|17th|16th|world_war|wwi|wwii|ww2|ww1|bayonet|sword|dagger_of|memorial|monument|coat_of_arms|flag|logo|patent|schematic|diagram)/i,
  },
  {
    id: 'bat_lua',
    labelVi: 'Bật lửa',
    categories: ['Cigarette_lighters', 'Disposable_lighters', 'Lighters'],
    fallbackQueries: ['bic pocket lighter'],
    preferredTitleRegex: /(lighter|bic|zippo|briquet|feuerzeug|encendedor|accendino|gas)/i,
    excludeTitleRegex: /(museum|antique|19th|18th|wwi|wwii|trench|silver|gold|faberge|patent|diagram|schematic|advertisement|poster|logo|sign|cigarette_pack|ashtray|candle|stove|torch_lighter_diagram)/i,
  },
  {
    id: 'da_lua',
    labelVi: 'Đá lửa (ferro rod)',
    categories: ['Ferrocerium', 'Firesteels', 'Fire_strikers'],
    fallbackQueries: ['ferrocerium rod'],
    preferredTitleRegex: /(ferrocerium|firesteel|fire_steel|fire_striker|firestarter|spark|magnesium|flint_and_steel|auermetall)/i,
    excludeTitleRegex: /(flintlock|pistol|gun|musket|rifle|museum|medieval|viking|roman|archaeolog|prehistoric|iron_age|bronze_age|patent|diagram)/i,
  },
  {
    id: 'ca_inox',
    labelVi: 'Ca inox đun nước',
    categories: ['Metal_cups', 'Stainless_steel_mugs', 'Enamel_mugs', 'Canteen_cups'],
    fallbackQueries: ['stainless steel mug'],
    preferredTitleRegex: /(mug|cup|tin_cup|metal_cup|camp_mug|canteen_cup|becher|tasse|inox|stainless|steel|enamel)/i,
    excludeTitleRegex: /(trophy|chalice|goblet|communion|altar|silver|gold|pewter|antique|medieval|roman|bronze|museum|enamel_painted|souvenir|logo|coat_of_arms|stadium)/i,
  },
  {
    id: 'day_du',
    labelVi: 'Dây dù (paracord)',
    categories: ['Parachute_cord', 'Paracord'],
    fallbackQueries: ['paracord coil'],
    preferredTitleRegex: /(paracord|parachute_cord|cord|rope|coil|hank|550)/i,
    excludeTitleRegex: /(bracelet|wristband|lanyard|keychain|belt|collar|dog|watch|handle|knife|sling|person|soldier|parachute_jump|diagram|knot_chart)/i,
  },
  {
    id: 'binh_nuoc',
    labelVi: 'Bình nước',
    categories: ['Water_bottles', 'Canteens', 'Aluminum_water_bottles'],
    fallbackQueries: ['hiking water bottle'],
    preferredTitleRegex: /(water_bottle|bottle|canteen|flask|gourde|trinkflasche|nalgene|klean)/i,
    excludeTitleRegex: /(cafeteria|dining|mess_hall|restaurant|school|canteen_building|vending|machine|rack|crate|trash|waste|litter|recycling|pollution|plastic_waste|museum|antique|wwi|wwii|civil_war|label|logo|ad)/i,
  },
  {
    id: 'vai_loc_tho',
    labelVi: 'Vải lọc thô',
    categories: ['Cheesecloth', 'Muslin', 'Gauze'],
    fallbackQueries: ['cheesecloth fabric'],
    preferredTitleRegex: /(cheesecloth|muslin|gauze|cloth|fabric|textile|cotton|linen|weave)/i,
    excludeTitleRegex: /(dress|gown|shirt|skirt|robe|costume|fashion|portrait|woman|man|child|museum|painting|drawing|baby|diaper|swaddle|cheese_wheel|cake|food|recipe|soup|wound|hospital|bandage_arm|surgery)/i,
  },
  {
    id: 'tam_bat_nho',
    labelVi: 'Tấm bạt nhỏ (tarp)',
    categories: ['Tarpaulins', 'Blue_tarpaulins', 'Tarp_shelters'],
    fallbackQueries: ['camping tarp shelter'],
    preferredTitleRegex: /(tarp|tarpaulin|plane|bache|bâche|shelter|sheet|cover)/i,
    excludeTitleRegex: /(truck|lorry|trailer|wagon|train|car|boat|ship|yacht|roof_damage|disaster|hurricane|earthquake|earthquake_damage|protest|banner|billboard|ad|logo)/i,
  },
  {
    id: 'cua_gap',
    labelVi: 'Cưa gấp',
    categories: ['Folding_saws', 'Pruning_saws'],
    fallbackQueries: ['folding pruning saw'],
    preferredTitleRegex: /(saw|scie|säge|sierra|pruning|folding|silky|bahco|laplander)/i,
    excludeTitleRegex: /(museum|antique|patent|diagram|logo|catalog|poster|chainsaw|circular_saw|table_saw|band_saw|jigsaw|hacksaw|bow_saw|surgical|bone_saw)/i,
  },
  {
    id: 'den_pin',
    labelVi: 'Đèn pin',
    categories: ['Flashlights', 'LED_flashlights', 'Headlamps'],
    fallbackQueries: ['led flashlight'],
    preferredTitleRegex: /(flashlight|torch|headlamp|headlight|lampe|taschenlampe|led|lantern)/i,
    excludeTitleRegex: /(car|auto|vehicle|automobile|locomotive|train|bicycle|bike|motorcycle|truck|bus|miner|cave_portrait|museum|antique|patent|diagram|schematic|battery|bulb|lighthouse)/i,
  },
] as const;

export interface EvalImageRecord {
  id: string;
  entryId: string;
  scientificName: string;
  entryType: 'plant' | 'fungi' | 'natural_material';
  safetyLabel?: string;
  source: 'inaturalist' | 'wikimedia' | 'synthetic';
  observationId: string;
  observerId: string;
  license: string;
  attribution: string;
  sourceUrl: string;
  localPath: string;
  imageSha256: string;
  rawImageSha256?: string;
  width: number;
  height: number;
  fetchedAt: string;
}

export interface GearEvalImageRecord {
  id: string;
  gearId: string;
  nameVi: string;
  source: 'wikimedia';
  observationId: string;
  observerId: string;
  license: string;
  attribution: string;
  sourceUrl: string;
  localPath: string;
  imageSha256: string;
  rawImageSha256?: string;
  width: number;
  height: number;
  fetchedAt: string;
}

export interface AdversarialImageRecord {
  id: string;
  kind: 'unlisted_fungi' | 'ood_non_plant';
  label: string;
  scientificName?: string;
  source: 'inaturalist' | 'wikimedia' | 'synthetic';
  observationId?: string;
  observerId?: string;
  license: string;
  attribution: string;
  sourceUrl?: string;
  localPath: string;
  imageSha256: string;
  rawImageSha256?: string;
  width: number;
  height: number;
  fetchedAt: string;
}

export interface EvalManifest {
  version: 1 | 2;
  updatedAt: string;
  entries: Record<string, EvalImageRecord[]>;
  naturalMaterials?: Record<string, EvalImageRecord[]>;
  gearItems?: Record<string, GearEvalImageRecord[]>;
  unlistedFungi: AdversarialImageRecord[];
  oodNonPlant: AdversarialImageRecord[];
}

export interface PrototypeRecordLike {
  entryId?: string;
  source?: string;
  observationId?: string | number;
  imageSha256?: string;
  rawImageSha256?: string;
}

export interface PrototypeExclusions {
  present: boolean;
  prototypeCount: number;
  observationIds: Set<string>;
  imageSha256s: Set<string>;
}

/**
 * Normalizes observation IDs so formats like "inat:12345" and "12345" match during leakage checks.
 */
export function normalizeObservationIdKeys(rawId: string | number | undefined): string[] {
  if (rawId === undefined || rawId === null) {
    return [];
  }
  const value = String(rawId).trim().toLowerCase();
  if (!value) {
    return [];
  }
  const keys = [value];
  const colonIdx = value.indexOf(':');
  if (colonIdx !== -1 && colonIdx < value.length - 1) {
    keys.push(value.slice(colonIdx + 1));
  }
  return keys;
}

export function loadPrototypeExclusions(
  manifestPath: string = PROTOTYPE_MANIFEST_PATH,
): PrototypeExclusions {
  const observationIds = new Set<string>();
  const imageSha256s = new Set<string>();

  if (!fs.existsSync(manifestPath)) {
    return { present: false, prototypeCount: 0, observationIds, imageSha256s };
  }

  const rawText = fs.readFileSync(manifestPath, 'utf8');
  const parsed = JSON.parse(rawText) as
    | PrototypeRecordLike[]
    | { version?: number; prototypes?: PrototypeRecordLike[] };

  const records: PrototypeRecordLike[] = Array.isArray(parsed)
    ? parsed
    : Array.isArray(parsed?.prototypes)
      ? parsed.prototypes
      : [];

  for (const record of records) {
    for (const key of normalizeObservationIdKeys(record.observationId)) {
      observationIds.add(key);
    }
    if (typeof record.imageSha256 === 'string' && record.imageSha256.trim()) {
      imageSha256s.add(record.imageSha256.trim().toLowerCase());
    }
    if (typeof record.rawImageSha256 === 'string' && record.rawImageSha256.trim()) {
      imageSha256s.add(record.rawImageSha256.trim().toLowerCase());
    }
  }

  return {
    present: true,
    prototypeCount: records.length,
    observationIds,
    imageSha256s,
  };
}

export function isExcludedByPrototype(
  exclusions: PrototypeExclusions,
  observationId: string | undefined,
  ...sha256Values: Array<string | undefined>
): boolean {
  for (const key of normalizeObservationIdKeys(observationId)) {
    if (exclusions.observationIds.has(key)) {
      return true;
    }
  }
  for (const sha of sha256Values) {
    if (sha && exclusions.imageSha256s.has(sha.trim().toLowerCase())) {
      return true;
    }
  }
  return false;
}

export function slugifyAscii(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
}
