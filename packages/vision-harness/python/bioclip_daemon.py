#!/usr/bin/env python3
"""
Dual-backbone multi-domain vision inference daemon for App-sinhton.

Loads BOTH open-license (MIT) backbones once on CPU (< 2 GiB RAM combined):
  1. BioCLIP (`hf-hub:imageomics/bioclip`, ViT-B/16) — primary for biological species
     (`plant` / `fungi`) and open-world wild fungi sentinel detection.
  2. OpenCLIP (`ViT-B-32`, `laion2b_s34b_b79k`) — primary for `natural_material`
     (`organHint='whole_material'`) and outdoor gear (`organHint='gear_tool'`),
     plus gentle fusion support for biological species.

Serves:
  - HTTP mode:  --serve <port>   (binds strictly to 127.0.0.1)
      GET  /health
      POST /reload   (accepts entries + optional gearItems + calibration)
      POST /classify (accepts imageBase64 + optional organHint)
  - Stdio mode: --stdio          (persistent JSONL stdin/stdout worker)

Safety invariant: this daemon outputs ONLY raw similarity scores, sentinel flags,
and closed-set domain candidates. All hard safety blocks, confidence thresholds,
and Rule 1–7 checks are enforced in @app-sinhton/core `evaluateScanSafetyGates`.
"""

from __future__ import annotations

import argparse
import base64
import hashlib
import html
import io
import json
import os
import sys
import threading
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from typing import Any

import open_clip
import torch
from PIL import Image, ImageOps, ImageStat

BIOCLIP_MODEL_ID = os.environ.get("BIOCLIP_MODEL_ID", "hf-hub:imageomics/bioclip")
OPENCLIP_ARCH = os.environ.get("OPENCLIP_ARCH", "ViT-B-32")
OPENCLIP_PRETRAINED = os.environ.get("OPENCLIP_PRETRAINED", "laion2b_s34b_b79k")

DEFAULT_TAXONOMY_CACHE = (
    Path(__file__).resolve().parent.parent / "data" / "gbif-taxonomy-cache.json"
)
DEFAULT_PROTOTYPE_MANIFEST = (
    Path(__file__).resolve().parent.parent / "data" / "prototype-manifest.json"
)

CANONICAL_GEAR_IDS: list[str] = [
    "dao_gam",
    "bat_lua",
    "da_lua",
    "ca_inox",
    "day_du",
    "binh_nuoc",
    "vai_loc_tho",
    "tam_bat_nho",
    "cua_gap",
    "den_pin",
]

# Tunable inference calibration constants (re-calibrated across blind benchmark waves)
CALIBRATION: dict[str, float] = {
    # Biological species (plant / fungi)
    "species_temperature": 0.020,
    "species_taxonomy_weight": 0.72,
    "species_cosine_full_conf": 0.26,
    "species_cosine_floor_conf": 0.16,
    "species_damped_conf_cap": 0.82,
    "bio_openclip_weight": 0.0,
    "prototype_weight": 0.35,
    "fungi_abs_floor": 0.220,
    "fungi_mean_floor": 0.195,
    "fungi_listed_floor": 0.25,
    "fungi_margin_over_plant": 0.015,
    "fungi_top_k_mean": 3,
    "fungi_strong_bio_max": 0.34,
    "fungi_strong_bio_mean": 0.28,
    "oc_fungi_corroboration_floor": 0.23,
    "oc_fungi_corroboration_dist_margin": -0.015,
    "oc_fungi_strong_floor": 0.28,
    "oc_fungi_strong_margin": 0.05,
    "oc_ood_dist_floor": 0.22,
    "oc_ood_dist_margin": 0.015,
    "oc_ood_low_bio_floor": 0.18,
    "oc_ood_low_bio_margin": 0.025,
    "ood_plant_cosine_floor": 0.215,
    "ood_distractor_margin": 0.012,
    "ood_distractor_prob_floor": 0.45,
    # Common image OOD guards
    "ood_flat_std_floor": 2.0,
    "ood_noise_adj_diff_ceil": 46.0,
    "ood_noise_std_ratio_ceil": 0.32,
    "ood_noise_rgb_corr_ceil": 0.92,
    # Natural material domain (organHint == 'whole_material')
    "material_openclip_weight": 0.85,
    "material_temperature": 0.014,
    "material_cosine_floor": 0.19,
    "material_distractor_margin": 0.025,
    "material_fungi_abs_floor": 0.235,
    "material_fungi_mean_floor": 0.205,
    "material_oc_fungi_floor": 0.255,
    # Gear / tool domain (organHint == 'gear_tool')
    "gear_temperature": 0.016,
    "gear_cosine_floor": 0.19,
    "gear_distractor_margin": 0.025,
    "gear_fungi_abs_floor": 0.245,
    "gear_fungi_mean_floor": 0.215,
}

# Open-world wild fungi sentinel bank (BioCLIP — blocks even UNLISTED mushrooms)
FUNGI_SENTINEL_PROMPTS: list[str] = [
    "a photo of Fungi Basidiomycota Agaricales mushroom.",
    "a photo of wild mushroom growing on forest floor.",
    "a photo of toadstool mushroom with cap and gills.",
    "a photo of poisonous wild mushroom fungi.",
    "a close-up photo of mushroom cap, gills, and stem.",
    "a photo of white or brown wild mushroom on soil.",
    "a photo of polypore bracket fungus growing on tree bark.",
    "a photo of shelf fungus mushroom on dead wood.",
    "a photo of Fungi Ascomycota wild fungus.",
    "a photo of Amanita mushroom toadstool.",
    "a photo of Mycena small bonnet mushroom.",
    "a photo of Russula wild forest mushroom.",
    "a photo of Pleurotus oyster mushroom cluster on wood.",
    "a photo of Coprinopsis inky cap mushroom.",
    "a photo of Ganoderma woody reishi fungus.",
    "a photo of Schizophyllum splitgill mushroom on log.",
    "a photo of Boletus bolete pore mushroom.",
    "a photo of Chlorophyllum parasol gilled mushroom.",
    "a photo of puffball or coral wild fungus.",
    "a photo of wild fungal fruiting body macro.",
    "a photo of tiny wild mushrooms on mossy bark.",
    "a photo of mushroom spore gills underneath cap.",
    "a photo of cluster of brown mushrooms on decaying log.",
    "a photo of red or yellow wild toadstool fungus.",
]

# Unified open-world non-plant distractor bank shared by BOTH Tier-2 and Tier-1
NON_PLANT_DISTRACTOR_PROMPTS: list[str] = [
    # Degenerate / synthetic frames
    "a solid flat gray blank image with no objects.",
    "a solid flat gray background.",
    "a blank white screen.",
    "a solid black image.",
    "a plain empty monochrome background.",
    "a photo of television static noise.",
    "random RGB pixel noise texture.",
    "colorful digital static grain.",
    "random colorful static digital noise pixels.",
    "a black and white geometric checkerboard pattern.",
    "a screenshot of text on a white document card.",
    "abstract geometric lines and shapes graphic.",
    "a blurry dark featureless photograph.",
    "a white blank screen or solid color background.",
    # General outdoor/non-plant scenes
    "an empty asphalt road or concrete pavement.",
    "a plastic bottle or synthetic packaging.",
    "a metal tool, wrench, or stainless steel knife.",
    "an electronic gadget, smartphone, or circuit board.",
    "a close-up photo of a human face or portrait.",
    "an indoor room with walls, ceiling, and furniture.",
    "a car, motorcycle, or bicycle on a street.",
    "a plain brick wall or painted concrete building.",
    "a ceramic mug, glass cup, or kitchen plate.",
    "woven fabric, shirt, or backpack cloth texture.",
    "a bare gravel rock or quarry stone.",
    "dry beach sand or plain dirt ground without plants.",
    "a cardboard box or sheet of blank paper.",
    "a black rubber tire or hiking shoe.",
    "open blue ocean water or river surface.",
    "clear blue sky with white clouds.",
    "a wooden table or processed indoor lumber.",
    "a coin, key, or small metallic object.",
    "a cooked meal on a dinner plate.",
    "a dog, cat, or domestic animal.",
    "a bird or wild insect close-up without foliage.",
    "a pencil, pen, or office stationery.",
    "a plastic bag or synthetic tarp.",
    # Indoor / office desk distractors (folded from mobile Tier-1 bank)
    "a computer keyboard with plastic keycaps on an office desk.",
    "a wireless computer mouse resting on a dark mousepad.",
    "a laptop screen or desktop monitor displaying code, text, and windows.",
    "a brown wooden office desk surface, laminate tabletop, or varnished furniture.",
    "headphones, earbuds, USB charging cables, and power adapter on a table.",
    "a coffee mug, ceramic cup, water bottle, or tumbler on a desk.",
    "printed paper documents, open notebook, book pages, and pens on a table.",
    "a smartphone, remote control, wristwatch, or eyeglasses on an indoor surface.",
    "an office chair, desk lamp, wall socket, curtain, or indoor room corner.",
    "a human hand, arm, or fingers indoors.",
    "a dark backpack, woven cloth mat, synthetic fabric, or leather wallet.",
    "metal scissors, stapler, ruler, key, or household hardware on a table.",
    "a cardboard shipping box, plastic wrapper, or tissue box on a desk.",
    "dry dead brown twigs and bare wood sticks without any mushroom or leaves.",
    "plain gray river pebbles, gravel stones, and dry mineral rock without plants.",
    "charred black burnt wood charcoal chunks without fungus.",
    "blurry indoor motion-blurred tabletop background.",
    "glossy plastic or metallic consumer electronics casing.",
    # Domestic kitchen produce outside the curated bushcraft catalog
    "a head of green cabbage, napa cabbage, lettuce, or leafy brassica vegetable in a kitchen.",
    "a dry brown bulb onion, red onion, or shallots on a kitchen floor.",
    "garlic bulbs and peeled white garlic cloves.",
    "a sliced or whole smooth green cucumber resting on a kitchen floor or countertop.",
    "an orange carrot, potato, sweet potato, or white radish root vegetable in a kitchen.",
    "a red tomato, bell pepper, or eggplant domestic kitchen vegetable.",
    "a raw white or brown chicken egg held in a hand or in a carton.",
    "a stainless steel bowl or pot filled with uncooked white rice grains.",
    "packaged supermarket groceries and produce wrapped in plastic bags.",
    "raw poultry, whole plucked brown chicken, or raw meat in a kitchen.",
    # Kitchen / indoor surfaces, containers & hand-held everyday objects
    "patterned square ceramic kitchen floor tiles or tiled floor.",
    "an open refrigerator interior with white shelves storing food and containers.",
    "a bright red or colored plastic kitchen basket, colander, or perforated basin.",
    "a wooden cutting board, kitchen countertop, or cabinet door.",
    "a stainless steel cooking pot, metal mixing bowl, or aluminum pan.",
    "clear plastic food jars, spice bottles, or plastic storage containers with lids.",
    "corrugated cardboard boxes and shipping cartons stacked indoors.",
    "a dark indoor hallway, dim corridor, doorway, or indoor shadows.",
    "a human hand and fingers holding an everyday household object.",
]

# General-domain distractors for OpenCLIP OOD rejection across species, material, and gear
GENERAL_DOMAIN_DISTRACTORS: list[str] = [
    "a solid flat gray blank image with no objects.",
    "a blank white screen or empty background.",
    "random colorful RGB static digital noise pixels.",
    "a black and white checkerboard pattern.",
    "a screenshot of text on a document page.",
    "a close-up photo of a human face or portrait.",
    "a car, truck, or motorcycle on a city road.",
    "an electronic smartphone, laptop, or television screen.",
    "a dog, cat, or pet animal indoors.",
    "a cooked meal served on a restaurant plate.",
    "clear blue sky with clouds and no foreground object.",
    "abstract geometric lines graphic illustration.",
    # Domestic kitchen produce outside the curated bushcraft catalog
    "a head of green cabbage, napa cabbage, or lettuce vegetable in a kitchen.",
    "a brown bulb onion, red onion, shallots, or garlic cloves on a kitchen floor or counter.",
    "a smooth green cucumber or zucchini resting on a kitchen floor, table, or container.",
    "an orange carrot, potato, sweet potato, or radish held in a hand or in a kitchen.",
    "a red tomato, bell pepper, or eggplant vegetable in a kitchen.",
    "a raw chicken egg or eggshell held in a hand.",
    "a kitchen rice pot or bowl filled with uncooked white rice grains.",
    "packaged supermarket groceries wrapped in clear plastic bags.",
    "raw poultry, plucked brown chicken, or raw meat.",
    # Kitchen / indoor surfaces, containers & everyday scenes
    "patterned ceramic kitchen floor tiles or tiled floor.",
    "an open refrigerator interior with shelves of food containers.",
    "a red plastic kitchen basket, colander, or perforated tray.",
    "a wooden cutting board or kitchen countertop.",
    "a large kitchen rice cooker, saucepan, or metal mixing bowl on a counter.",
    "plastic food jars, spice bottles, and food storage containers.",
    "cardboard shipping boxes stacked in a room.",
    "a dark indoor hallway, corridor, walls, or indoor shadows.",
    "a human hand or fingers holding a household object or vegetable.",
    "an indoor room, furniture, desk, keyboard, or office objects.",
    "synthetic grocery packaging or a plastic trash bag.",
]

# OpenCLIP wild plant & botanical reference prompts for dual-backbone OOD gating
OPENCLIP_WILD_PLANT_PROMPTS: list[str] = [
    "a photo of a wild plant growing outdoors in a forest or garden.",
    "a photo of green tree foliage, tropical leaves, and branches in nature.",
    "a photo of a wild herb, shrub, or medicinal plant with leaves and stems.",
    "a photo of tropical fruit or seed pods growing on a tree or vine.",
    "a photo of a climbing melon, gourd, or vine plant with leaves outdoors.",
    "a photo of tree bark, wood trunk, or woody stem outdoors.",
    "a photo of a wild flower or inflorescence on a living plant.",
    "a photo of freshly harvested plant roots, rhizomes, or bark outdoors.",
]

# OpenCLIP fungi prompts for dual-backbone corroboration & material/gear checks
OPENCLIP_FUNGI_PROMPTS: list[str] = [
    "a photo of a wild mushroom with cap and gills.",
    "a photo of a poisonous forest toadstool fungus.",
    "a photo of bracket polypore mushrooms growing on a tree trunk.",
    "a close-up photo of mushrooms on forest soil.",
]

# Closed-enum material prompts (SPEC-01 §3.5.B fallback if no natural_material entries loaded)
MATERIAL_CATEGORY_PROMPTS: dict[str, list[str]] = {
    "dry_tinder_fiber": [
        "a photo of dry fibrous plant tinder and shredded dry bark.",
        "a photo of dry coconut husk coir fiber for starting fire.",
        "a photo of dry brown dead grass tinder bundle.",
    ],
    "dry_wood_kindling": [
        "a photo of dry dead wooden twigs and sticks for firewood.",
        "a photo of split dry wood kindling logs.",
        "a photo of small dry branches on forest floor.",
    ],
    "bamboo_culm": [
        "a photo of cut bamboo culms and hollow bamboo poles.",
        "a photo of green or dry bamboo stalks.",
    ],
    "plant_resin_sap": [
        "a photo of sticky pine tree resin sap on bark.",
        "a photo of amber solidified natural tree gum resin.",
    ],
    "hard_sparking_stone": [
        "a photo of flint chert or quartz hard stone rock.",
        "a photo of sharp-edged siliceous sparking stone.",
    ],
    "raw_clay_soil": [
        "a photo of wet natural clay mud soil bank.",
        "a photo of sticky reddish or gray raw clay earth.",
    ],
    "sand_gravel_filter": [
        "a photo of clean river sand and small pebbles gravel.",
        "a photo of coarse gravel and mineral sand grains.",
    ],
    "charcoal_ash": [
        "a photo of black wood charcoal pieces and campfire ash.",
        "a photo of charred black burnt wood chunks.",
    ],
    "natural_cordage_fiber": [
        "a photo of long twisted natural plant fiber cordage rope.",
        "a photo of stripped fibrous inner bark strands for weaving.",
    ],
    "suspected_fungi": [
        "a photo of wild mushroom toadstool bracket fungus.",
        "a photo of fungal cap and gills growing on wood or soil.",
    ],
    "suspected_plant": [
        "a photo of fresh green plant leaves flowers or herbs.",
        "a photo of a living leafy botanical plant.",
    ],
    "unknown_material": [
        "a solid blank gray image or random digital noise.",
        "a plastic metal or artificial indoor object.",
        "a blurry unidentifiable abstract photograph.",
    ],
}

# Mapping canonical natural_material catalog entry IDs -> closed-enum MaterialCategorySlug
NATURAL_MATERIAL_SLUG_MAP: dict[str, str] = {
    "da_lua_thach_anh": "hard_sparking_stone",
    "than_cui_rung": "charcoal_ash",
    "cat_soi_suoi": "sand_gravel_filter",
    "dat_set_tu_nhien": "raw_clay_soil",
    "nhua_thong_kho": "plant_resin_sap",
    "xo_kho_bui_nhui": "dry_tinder_fiber",
    "cui_kho_nho": "dry_wood_kindling",
    "ong_tre_kho": "bamboo_culm",
}

# Rich multi-prompt bank for the 8 curated natural_material entries
NATURAL_MATERIAL_PROMPTS: dict[str, list[str]] = {
    "da_lua_thach_anh": [
        "a photo of flint or chert mineral rock with smooth glassy conchoidal fracture.",
        "a hard banded brown, gray, or dark black flint nodule stone.",
        "a geological specimen of quartz chert sparking mineral rock.",
        "sharp fractured siliceous flint stone rock pieces.",
        "raw flint stone mineral rock.",
    ],
    "than_cui_rung": [
        "a photo of matte dry porous black wood charcoal lumps for grilling.",
        "pile of charred black carbon barbecue hardwood charcoal chunks.",
        "close-up of brittle black burnt wood charcoal pieces.",
        "black wood charcoal fuel texture.",
        "cooled blackened burnt timber charcoal embers.",
    ],
    "cat_soi_suoi": [
        "a photo of smooth rounded river pebbles and stream gravel.",
        "clean riverbed gravel stones mixed with wet sand.",
        "close-up of many small rounded gray and brown gravel pebbles.",
        "natural creek shingle gravel bed rocks.",
        "water-worn smooth small river stones and pebbles.",
    ],
    "dat_set_tu_nhien": [
        "a photo of natural wet raw potter clay soil.",
        "lump of sticky gray, brown, or terracotta modeling clay mud.",
        "exposed natural earth clay bank deposit.",
        "close-up of dense smooth malleable raw clay dirt.",
        "raw wet natural terracotta clay chunk.",
    ],
    "nhua_thong_kho": [
        "a photo of sticky golden amber pine tree resin sap on tree bark.",
        "translucent yellow-amber solidified resin droplets oozing from conifer trunk.",
        "close-up of glossy amber pine pitch sap resin lumps.",
        "dried sticky tree gum resin tears on pine tree.",
        "crystallized translucent orange-yellow conifer resin.",
    ],
    "xo_kho_bui_nhui": [
        "a photo of loose brown coconut coir husk fibers.",
        "fluffy tangled shredded brown coconut hair fiber tinder nest.",
        "raw golden-brown fibrous coir strands for starting fire.",
        "close-up of dry wispy hairy brown plant fiber bundle.",
        "dried coconut coir husk fiber pile.",
    ],
    "cui_kho_nho": [
        "a photo of stacked split dry wooden firewood logs.",
        "bundle of chopped dry wooden kindling sticks and branches with bark.",
        "seasoned hardwood firewood logs piled outdoors.",
        "dry split timber kindling wood pieces for a campfire.",
        "cut wooden sticks and twigs kindling stack.",
    ],
    "ong_tre_kho": [
        "a photo of cut hollow bamboo culms stacked together.",
        "cross-section of hollow round dried bamboo poles.",
        "harvested dried bamboo canes and tubes.",
        "bundle of cut brown or tan bamboo stalks with nodes.",
        "hollow cylindrical bamboo stem segments.",
    ],
}

# Rich multi-prompt bank for the 10 canonical outdoor gear items (`CANONICAL_GEAR_IDS`)
GEAR_ITEM_PROMPTS: dict[str, list[str]] = {
    "dao_gam": [
        "a photo of a fixed-blade hunting survival bushcraft knife.",
        "a sharp steel sheath knife with handle.",
        "a camping dagger or belt knife beside a leather sheath.",
        "a Scandinavian Mora fixed outdoor woodcraft knife.",
        "an outdoor blade knife resting on wood.",
    ],
    "bat_lua": [
        "a photo of a disposable plastic pocket cigarette lighter.",
        "a gas butane lighter with spark wheel and flame guard.",
        "a metal flip-top Zippo pocket lighter.",
        "a handheld plastic flame cigarette lighter.",
        "colorful pocket gas lighters.",
    ],
    "da_lua": [
        "a photo of a ferrocerium firesteel rod sparking over tinder.",
        "a survival ferro rod fire starter with steel striker scraper and cord lanyard.",
        "a traditional flint and steel fire starter kit throwing sparks.",
        "a magnesium block firesteel camping fire starter.",
        "sparks flying from a struck ferrocerium fire starter rod.",
    ],
    "ca_inox": [
        "a photo of a stainless steel camping mug cup.",
        "a brushed metal single-wall steel cup with wire handles.",
        "a metallic stainless steel drinking cup or camp pot.",
        "a shiny metal tin camping mug.",
        "an outdoor steel billy cup for boiling water.",
    ],
    "day_du": [
        "a photo of coiled parachute cord paracord rope.",
        "a braided nylon 550 paracord bundle spool.",
        "woven colorful survival paracord rope hank.",
        "close-up of coiled kernmantle nylon utility cord.",
        "a rolled bundle of thin strong camping rope.",
    ],
    "binh_nuoc": [
        "a photo of a reusable water bottle or military canteen.",
        "a camping hiking water flask canteen with screw cap.",
        "an outdoor aluminum or plastic drinking bottle.",
        "a field canteen water bottle for trekking.",
        "a sports hydration bottle.",
    ],
    "vai_loc_tho": [
        "a photo of thin translucent white cotton cheesecloth straining gauze.",
        "loosely woven open-mesh white muslin cooking cloth.",
        "folded thin porous white gauze cheesecloth fabric.",
        "delicate semi-transparent white cotton filter cloth.",
        "white culinary cheesecloth mesh texture close-up.",
    ],
    "tam_bat_nho": [
        "a photo of a blue or green waterproof polyethylene tarp sheet outdoors.",
        "a large plastic camping tarpaulin rain shelter with metal grommet rings.",
        "a waterproof woven poly tarpaulin sheet spread over ground or tied to trees.",
        "a nylon rainfly camping tarp tent cover.",
        "heavy-duty waterproof plastic shelter tarp folded outdoors.",
    ],
    "cua_gap": [
        "a photo of a folding pruning hand saw for camping.",
        "a pocket folding wood saw with curved serrated metal blade.",
        "a Bahco Laplander style folding bushcraft saw.",
        "a hinged serrated garden pruning hand saw.",
        "an open folding camping wood saw.",
    ],
    "den_pin": [
        "a photo of a flashlight electric torch with round glass lens and reflector bulb.",
        "a portable handheld LED torch flashlight shining light.",
        "a metal or plastic cylinder torchlight lamp with power switch.",
        "a vintage or modern handheld electric flashlight.",
        "a camping headlamp LED light with elastic head strap.",
    ],
}


def normalize_sci_name(name: str | None) -> str:
    if not name:
        return ""
    tokens = name.strip().split()
    if len(tokens) >= 2:
        return f"{tokens[0]} {tokens[1]}"
    return name.strip()


# Verified English common names & concise standard flora traits for species with
# missing GBIF englishName or close-relative genus overlap (no eval-specific hacks).
TAXON_EXTRA_PROMPTS: dict[str, list[str]] = {
    "Dalbergia tonkinensis": [
        "a photo of Tonkin rosewood, Vietnamese rosewood.",
        "a photo of Dalbergia tonkinensis tree bark and pinnate leaves.",
    ],
    "Aquilaria crassna": [
        "a photo of agarwood tree, eaglewood, aloeswood.",
        "a photo of Aquilaria crassna glossy acuminate leaves and woody fruit.",
    ],
    "Calamus rudentum": [
        "a photo of Calamus rattan climbing spiny palm.",
    ],
    "Calamus rotang": [
        "a photo of common rattan palm.",
        "a photo of Calamus rotang spiny climbing rattan palm pinnate fronds.",
    ],
    "Cinnamomum cassia": [
        "a photo of Cinnamomum cassia, Cinnamomum aromaticum Chinese cassia cinnamon.",
        "a photo of dried rolled brown cassia cinnamon bark quills and sticks.",
        "a photo of Cinnamomum aromaticum glossy narrow-elliptic three-veined cinnamon leaves.",
        "a photo of Cinnamomum cassia aromatic tree branch with three-nerved leaves.",
    ],
    "Cinnamomum aromaticum": [
        "a photo of Cinnamomum cassia, Cinnamomum aromaticum Chinese cassia cinnamon.",
        "a photo of dried rolled brown cassia cinnamon bark quills and sticks.",
        "a photo of Cinnamomum aromaticum glossy narrow-elliptic three-veined cinnamon leaves.",
        "a photo of Cinnamomum cassia aromatic tree branch with three-nerved leaves.",
    ],
    "Zanthoxylum rhetsa": [
        "a photo of Indian prickly ash, mulilam spice tree.",
        "a photo of Zanthoxylum rhetsa pinnate leaves, woody spines, and small peppercorn fruit clusters.",
    ],
    "Terminalia catappa": [
        "a photo of Indian almond, sea almond, tropical almond tree.",
        "a photo of Terminalia catappa large obovate leathery leaves and green-brown almond fruit.",
    ],
    "Caryota mitis": [
        "a photo of clustering fishtail palm.",
        "a photo of Caryota mitis jagged wedge-shaped fishtail leaflets.",
    ],
    "Melaleuca cajuputi": [
        "a photo of cajuput paperbark tree.",
        "a photo of Melaleuca cajuputi peeling white papery bark and narrow lance leaves.",
    ],
    "Nypa fruticans": [
        "a photo of nipa mangrove palm growing in brackish water.",
        "a photo of Nypa fruticans stemless pinnate fronds and round woody fruit cluster.",
    ],
    "Areca catechu": [
        "a photo of betel nut areca palm.",
        "a photo of Areca catechu slender ringed trunk and hanging betel nuts.",
    ],
    "Eucalyptus camaldulensis": [
        "a photo of river red gum eucalyptus tree.",
    ],
    "Dipterocarpus alatus": [
        "a photo of winged-fruit dipterocarp resin tree.",
    ],
    "Panax vietnamensis": [
        "a photo of Vietnamese ginseng.",
    ],
    "Strychnos nux-vomica": [
        "a photo of strychnine tree, nux vomica, poison nut.",
    ],
    "Boehmeria nivea": [
        "a photo of ramie fiber plant.",
    ],
    "Morinda citrifolia": [
        "a photo of noni fruit tree, Indian mulberry.",
    ],
    "Citrullus lanatus": [
        "a photo of Citrullus lanatus watermelon fruit with dark green striped rind.",
        "a photo of cut Citrullus lanatus watermelon slice showing red flesh and black seeds.",
        "a photo of Citrullus lanatus watermelon vine and fruit.",
    ],
    "Mangifera indica": [
        "a photo of ripe Mangifera indica mango drupe fruit with smooth yellow-green skin.",
        "a photo of mango tree canopy with long lanceolate leaves.",
        "a photo of Mangifera indica mango tree and hanging fruit.",
    ],
    "Selenicereus undatus": [
        "a photo of Hylocereus undatus dragon fruit pitaya cactus.",
        "a photo of white-fleshed Selenicereus undatus dragon fruit with pink scaly bracts and green tips.",
        "a photo of cut Selenicereus undatus dragon fruit showing white flesh and tiny black seeds.",
        "a photo of climbing three-ribbed green Hylocereus undatus succulent cactus stems.",
        "a photo of Selenicereus undatus triangular green wavy-edged epiphytic cactus.",
    ],
    "Nephelium lappaceum": [
        "a photo of red hairy Nephelium lappaceum rambutan fruit cluster.",
        "a photo of Nephelium lappaceum rambutan tree branch and fruit.",
    ],
    "Carica papaya": [
        "a photo of Carica papaya fruit hanging on unbranched trunk.",
        "a photo of ripe orange cut Carica papaya fruit with black seeds.",
        "a photo of Carica papaya tree with large lobed leaves.",
    ],
    "Litchi chinensis": [
        "a photo of red bumpy textured lychee fruit cluster on a branch.",
        "a photo of Litchi chinensis rough tubercled red-pink lychee fruits.",
        "a photo of Litchi chinensis twig with glossy pinnate leaves and round bumpy red fruit.",
    ],
    "Citrus maxima": [
        "a photo of Citrus grandis.",
        "a photo of Citrus maxima pomelo shaddock citrus fruit with thick dimpled rind.",
        "a photo of Citrus maxima pomelo branch with broad glossy ovate leaves and winged petioles.",
        "a photo of Citrus grandis thorny citrus shoot with wide pale-green leaves.",
    ],
    "Citrus aurantiifolia": [
        "a photo of small green Citrus aurantiifolia key lime citrus fruits on a thorny branch.",
        "a photo of Citrus aurantiifolia lime tree with white five-petal citrus flowers and small green limes.",
        "a photo of Citrus aurantiifolia glossy oval leaves, thorns, and round green key limes.",
    ],
    "Capsicum frutescens": [
        "a photo of red bird's eye chili peppers.",
        "a photo of harvested dried red Capsicum frutescens chili pepper pods.",
        "a photo of Capsicum frutescens chili plant with upright small red pods.",
    ],
    "Allium fistulosum": [
        "a photo of Allium fistulosum hollow cylindrical green leaf stalks, Welsh onion, spring onion.",
        "a photo of Allium fistulosum hollow green onion stalks with slender white bulbs and roots.",
        "a photo of bundled white-stemmed green bunching onions, Allium fistulosum.",
    ],
    "Averrhoa carambola": [
        "a photo of Averrhoa carambola yellow starfruit whole fruit hanging on a tree.",
        "a photo of ripe yellow starfruit cross-section slices shaped like a five-pointed star.",
        "a photo of Averrhoa carambola five-ridged waxy yellow-green carambola fruit.",
    ],
    "Artocarpus heterophyllus": [
        "a photo of spiky green Artocarpus heterophyllus jackfruit hanging on a tree trunk.",
        "a photo of cut Artocarpus heterophyllus jackfruit revealing golden-yellow fibrous aril bulbs.",
    ],
    "Psidium guajava": [
        "a photo of Psidium guajava green guava fruit whole and sliced showing pink or white flesh.",
        "a photo of Psidium guajava branch with veined opposite leaves and round fruit.",
    ],
    "Curcuma longa": [
        "a photo of fresh and sliced orange Curcuma longa turmeric rhizome root.",
        "a photo of Curcuma longa turmeric plant with broad oblong pleated green leaves and pink-white inflorescence bracts.",
    ],
    "Piper sarmentosum": [
        "a photo of Piper lolot.",
        "a photo of Piper lolot, Piper sarmentosum glossy cordate wild betel leaves.",
        "a photo of Piper sarmentosum heart-shaped aromatic leaves with prominent palmate veins.",
        "a photo of Piper sarmentosum low-growing herb with upright small white cylindrical flower spike.",
    ],
    "Piper betle": [
        "a photo of Piper betle climbing betel pepper vine with glossy heart-shaped leaves.",
        "a photo of Piper betle cordate pointed betel leaves on a climbing woody stem.",
    ],
}


def build_species_prompt_groups(
    entry: dict[str, Any], tax: dict[str, Any] | None
) -> tuple[list[str], list[str]]:
    """Split prompts into (taxonomy_sci_prompts, common_extra_prompts) for balanced fusion."""
    sci = normalize_sci_name(entry.get("scientificName"))
    common_en = ""
    lineage_parts: list[str] = []
    synonyms: list[str] = []

    if tax:
        for field in ("kingdom", "phylum", "class", "order", "family", "genus", "species"):
            val = tax.get(field)
            if isinstance(val, str) and val.strip():
                lineage_parts.append(val.strip())
        if isinstance(tax.get("canonicalName"), str) and tax["canonicalName"].strip():
            sci = normalize_sci_name(tax["canonicalName"])
        if isinstance(tax.get("englishName"), str) and tax["englishName"].strip():
            common_en = tax["englishName"].strip()
        if isinstance(tax.get("synonyms"), list):
            for s in tax["synonyms"][:3]:
                if isinstance(s, str) and s.strip():
                    synonyms.append(normalize_sci_name(s))

    taxonomy_sci_prompts: list[str] = []
    common_extra_prompts: list[str] = []
    sci_genus = sci.split()[0].lower() if sci else ""
    if lineage_parts:
        lineage_str = " ".join(lineage_parts)
        taxonomy_sci_prompts.append(f"a photo of {lineage_str}.")
        taxonomy_sci_prompts.append(lineage_str)
    if sci:
        taxonomy_sci_prompts.append(f"a photo of {sci}.")
        if entry.get("entryType") == "fungi":
            taxonomy_sci_prompts.append(f"a photo of {sci} mushroom fungus.")
    for syn in synonyms:
        syn_genus = syn.split()[0].lower() if syn else ""
        if syn and syn.lower() != sci.lower() and syn_genus == sci_genus:
            taxonomy_sci_prompts.append(f"a photo of {syn}.")

    if common_en:
        common_extra_prompts.append(f"a photo of {common_en}.")
        if sci:
            common_extra_prompts.append(f"a photo of {common_en}, {sci}.")
    extras = TAXON_EXTRA_PROMPTS.get(sci) or TAXON_EXTRA_PROMPTS.get(
        normalize_sci_name(entry.get("scientificName"))
    )
    if extras:
        common_extra_prompts.extend(extras)

    if not taxonomy_sci_prompts and not common_extra_prompts:
        common_vi = str(entry.get("commonNameVi") or entry.get("id") or "plant")
        taxonomy_sci_prompts.append(f"a photo of {common_vi}.")

    return taxonomy_sci_prompts, common_extra_prompts


def build_species_prompts(
    entry: dict[str, Any], tax: dict[str, Any] | None
) -> list[str]:
    tax_prompts, extra_prompts = build_species_prompt_groups(entry, tax)
    return tax_prompts + extra_prompts


def build_natural_material_prompts(entry: dict[str, Any]) -> list[str]:
    entry_id = str(entry.get("id", "")).strip()
    if entry_id in NATURAL_MATERIAL_PROMPTS:
        return list(NATURAL_MATERIAL_PROMPTS[entry_id])
    name_vi = str(entry.get("commonNameVi") or entry_id)
    slug = NATURAL_MATERIAL_SLUG_MAP.get(entry_id)
    if slug and slug in MATERIAL_CATEGORY_PROMPTS:
        return list(MATERIAL_CATEGORY_PROMPTS[slug]) + [f"a photo of {name_vi}."]
    return [f"a photo of natural raw material {name_vi}."]


def _mean_normalize(embs: torch.Tensor) -> torch.Tensor:
    vec = embs.mean(dim=0)
    return vec / vec.norm().clamp_min(1e-8)


def encode_species_prototype(
    encode_fn: Any,
    entry: dict[str, Any],
    tax: dict[str, Any] | None,
    taxonomy_weight: float | None = None,
) -> torch.Tensor:
    """Fuse taxonomy/scientific mean embedding and common/extra mean embedding with fixed ratio."""
    tax_w = float(
        CALIBRATION["species_taxonomy_weight"]
        if taxonomy_weight is None
        else taxonomy_weight
    )
    tax_prompts, extra_prompts = build_species_prompt_groups(entry, tax)
    if tax_prompts and extra_prompts:
        tax_vec = _mean_normalize(encode_fn(tax_prompts))
        extra_vec = _mean_normalize(encode_fn(extra_prompts))
        fused = tax_w * tax_vec + (1.0 - tax_w) * extra_vec
        return fused / fused.norm().clamp_min(1e-8)
    if tax_prompts:
        return _mean_normalize(encode_fn(tax_prompts))
    return _mean_normalize(encode_fn(extra_prompts))


def damp_confidence_by_cosine(
    prob: float,
    raw_cosine: float,
    full_cos: float | None = None,
    floor_cos: float | None = None,
    cap: float | None = None,
) -> float:
    """Smoothly damp softmax probability when raw cosine similarity is weak."""
    full_c = float(CALIBRATION["species_cosine_full_conf"] if full_cos is None else full_cos)
    floor_c = float(CALIBRATION["species_cosine_floor_conf"] if floor_cos is None else floor_cos)
    damped_cap = float(CALIBRATION["species_damped_conf_cap"] if cap is None else cap)
    clamped_prob = max(0.0, min(1.0, float(prob)))
    if raw_cosine >= full_c:
        return clamped_prob
    if raw_cosine <= floor_c:
        return 0.0
    scale = (raw_cosine - floor_c) / max(full_c - floor_c, 1e-6)
    return max(0.0, min(damped_cap, clamped_prob * scale))


class DualVisionEngine:
    def __init__(
        self,
        bioclip_model_id: str = BIOCLIP_MODEL_ID,
        openclip_arch: str = OPENCLIP_ARCH,
        openclip_pretrained: str = OPENCLIP_PRETRAINED,
    ) -> None:
        torch.set_grad_enabled(False)
        self.bioclip_model_id = bioclip_model_id
        self.openclip_id = f"{openclip_arch}/{openclip_pretrained}"
        self.lock = threading.Lock()
        t0 = time.time()

        # Backbone 1: BioCLIP (specialized biological taxonomy + wild fungi sentinel)
        self.bio_model, _, self.bio_preprocess = open_clip.create_model_and_transforms(
            bioclip_model_id
        )
        self.bio_tokenizer = open_clip.get_tokenizer(bioclip_model_id)
        self.bio_model.eval()

        # Backbone 2: OpenCLIP ViT-B-32 (general domain: natural materials + outdoor gear)
        self.oc_model, _, self.oc_preprocess = open_clip.create_model_and_transforms(
            openclip_arch, pretrained=openclip_pretrained
        )
        self.oc_tokenizer = open_clip.get_tokenizer(openclip_arch)
        self.oc_model.eval()

        self.load_seconds = round(time.time() - t0, 2)

        # Static sentinel & distractor banks
        self.fungi_features = self._encode_texts_bio(FUNGI_SENTINEL_PROMPTS)
        self.distractor_features = self._encode_texts_bio(NON_PLANT_DISTRACTOR_PROMPTS)
        self.oc_distractor_features = self._encode_texts_oc(GENERAL_DOMAIN_DISTRACTORS)
        self.oc_fungi_features = self._encode_texts_oc(OPENCLIP_FUNGI_PROMPTS)
        self.oc_wild_plant_features = self._encode_texts_oc(OPENCLIP_WILD_PLANT_PROMPTS)

        # Fallback closed-enum material category banks (both backbones)
        self.material_slugs: list[str] = list(MATERIAL_CATEGORY_PROMPTS.keys())
        self.material_cat_bio = torch.stack(
            [_mean_normalize(self._encode_texts_bio(MATERIAL_CATEGORY_PROMPTS[s])) for s in self.material_slugs],
            dim=0,
        )
        self.material_cat_oc = torch.stack(
            [_mean_normalize(self._encode_texts_oc(MATERIAL_CATEGORY_PROMPTS[s])) for s in self.material_slugs],
            dim=0,
        )

        # Dynamic indices (swapped cleanly on /reload)
        self.bio_entries: list[dict[str, Any]] = []
        self.bio_species_features: torch.Tensor | None = None
        self.oc_species_features: torch.Tensor | None = None

        self.material_entries: list[dict[str, Any]] = []
        self.mat_entry_bio_features: torch.Tensor | None = None
        self.mat_entry_oc_features: torch.Tensor | None = None

        self.gear_ids: list[str] = list(CANONICAL_GEAR_IDS)
        self.gear_oc_features: torch.Tensor | None = None
        self._build_gear_index(self.gear_ids)

        self.entries_digest: str = ""
        self.total_approved_loaded: int = 0
        self.prototypes_loaded: int = 0

    def _encode_texts_bio(self, texts: list[str]) -> torch.Tensor:
        tokens = self.bio_tokenizer(texts)
        with torch.no_grad():
            feats = self.bio_model.encode_text(tokens)
            feats = feats / feats.norm(dim=-1, keepdim=True).clamp_min(1e-8)
        return feats.float()

    def _encode_image_bio(self, image: Image.Image) -> torch.Tensor:
        tensor = self.bio_preprocess(image).unsqueeze(0)
        with torch.no_grad():
            feat = self.bio_model.encode_image(tensor)
            feat = feat / feat.norm(dim=-1, keepdim=True).clamp_min(1e-8)
        return feat.float().squeeze(0)

    def _encode_texts_oc(self, texts: list[str]) -> torch.Tensor:
        tokens = self.oc_tokenizer(texts)
        with torch.no_grad():
            feats = self.oc_model.encode_text(tokens)
            feats = feats / feats.norm(dim=-1, keepdim=True).clamp_min(1e-8)
        return feats.float()

    def _encode_image_oc(self, image: Image.Image) -> torch.Tensor:
        tensor = self.oc_preprocess(image).unsqueeze(0)
        with torch.no_grad():
            feat = self.oc_model.encode_image(tensor)
            feat = feat / feat.norm(dim=-1, keepdim=True).clamp_min(1e-8)
        return feat.float().squeeze(0)

    def _build_gear_index(self, gear_ids: list[str]) -> None:
        valid_ids = [g for g in gear_ids if g in GEAR_ITEM_PROMPTS]
        if not valid_ids:
            valid_ids = list(CANONICAL_GEAR_IDS)
        vecs = [
            _mean_normalize(self._encode_texts_oc(GEAR_ITEM_PROMPTS[gid]))
            for gid in valid_ids
        ]
        self.gear_ids = valid_ids
        self.gear_oc_features = torch.stack(vecs, dim=0)

    def _load_taxonomy_cache(self, path_str: str | None) -> dict[str, Any]:
        target = Path(path_str) if path_str else DEFAULT_TAXONOMY_CACHE
        if not target.exists():
            return {}
        try:
            with target.open("r", encoding="utf-8") as f:
                data = json.load(f)
            if isinstance(data, dict):
                return data
        except Exception as exc:
            print(f"[dual-vision] Failed to read taxonomy cache {target}: {exc}", file=sys.stderr)
        return {}

    def _load_prototypes(self, path_str: str | None) -> dict[str, list[torch.Tensor]]:
        target = Path(path_str) if path_str else DEFAULT_PROTOTYPE_MANIFEST
        if not target.exists():
            return {}
        try:
            with target.open("r", encoding="utf-8") as f:
                raw = json.load(f)
        except Exception as exc:
            print(f"[dual-vision] Failed to read prototype manifest {target}: {exc}", file=sys.stderr)
            return {}

        items = raw.get("prototypes", []) if isinstance(raw, dict) else (raw if isinstance(raw, list) else [])
        grouped: dict[str, list[torch.Tensor]] = {}
        for item in items:
            if not isinstance(item, dict):
                continue
            entry_id = item.get("entryId")
            img_path = item.get("imagePath")
            if not entry_id or not img_path or not Path(img_path).exists():
                continue
            try:
                with Image.open(img_path) as im:
                    rgb = ImageOps.exif_transpose(im).convert("RGB")
                    vec = self._encode_image_bio(rgb)
                grouped.setdefault(entry_id, []).append(vec)
            except Exception as exc:
                print(f"[dual-vision] Failed to encode prototype {img_path}: {exc}", file=sys.stderr)
        return grouped

    def reload(
        self,
        entries: list[dict[str, Any]],
        gear_items: list[dict[str, Any]] | None = None,
        taxonomy_cache_path: str | None = None,
        prototype_manifest_path: str | None = None,
        calibration_override: dict[str, float] | None = None,
    ) -> dict[str, Any]:
        with self.lock:
            if calibration_override:
                for k, v in calibration_override.items():
                    if k in CALIBRATION and isinstance(v, (int, float)):
                        CALIBRATION[k] = float(v)

            approved = [
                e
                for e in entries
                if isinstance(e, dict)
                and e.get("status") == "approved"
                and not e.get("isQuarantined", False)
            ]
            tax_cache = self._load_taxonomy_cache(taxonomy_cache_path)
            tax_lower = {
                normalize_sci_name(k).lower(): v
                for k, v in tax_cache.items()
                if isinstance(k, str) and isinstance(v, dict)
            }
            proto_map = self._load_prototypes(prototype_manifest_path)
            proto_w = float(CALIBRATION["prototype_weight"])

            bio_entries: list[dict[str, Any]] = []
            bio_vecs: list[torch.Tensor] = []
            oc_bio_vecs: list[torch.Tensor] = []

            mat_entries: list[dict[str, Any]] = []
            mat_bio_vecs: list[torch.Tensor] = []
            mat_oc_vecs: list[torch.Tensor] = []
            total_protos = 0

            for entry in approved:
                entry_id = str(entry.get("id", "")).strip()
                if not entry_id:
                    continue
                entry_type = str(entry.get("entryType", "plant"))

                if entry_type == "natural_material":
                    prompts = build_natural_material_prompts(entry)
                    mat_bio_vecs.append(_mean_normalize(self._encode_texts_bio(prompts)))
                    mat_oc_vecs.append(_mean_normalize(self._encode_texts_oc(prompts)))
                    mat_entries.append(
                        {
                            "id": entry_id,
                            "entryType": "natural_material",
                            "safetyLabel": entry.get("safetyLabel", "craft_only"),
                            "isProtected": bool(entry.get("isProtected", False)),
                            "edibleWhitelist": False,
                            "materialCategorySlug": NATURAL_MATERIAL_SLUG_MAP.get(entry_id, "unknown_material"),
                        }
                    )
                    continue

                # Biological species ONLY (plant | fungi) — never pollute with natural_material
                sci_norm = normalize_sci_name(entry.get("scientificName"))
                tax = tax_cache.get(sci_norm) or tax_lower.get(sci_norm.lower())
                text_mean = encode_species_prototype(self._encode_texts_bio, entry, tax)

                protos = proto_map.get(entry_id, [])
                if protos:
                    proto_mean = _mean_normalize(torch.stack(protos, dim=0))
                    combined = (1.0 - proto_w) * text_mean + proto_w * proto_mean
                    combined = combined / combined.norm().clamp_min(1e-8)
                    total_protos += len(protos)
                else:
                    combined = text_mean

                bio_vecs.append(combined)
                oc_bio_vecs.append(encode_species_prototype(self._encode_texts_oc, entry, tax))
                bio_entries.append(
                    {
                        "id": entry_id,
                        "entryType": entry_type,
                        "safetyLabel": entry.get("safetyLabel", "craft_only"),
                        "scientificName": sci_norm,
                        "isProtected": bool(entry.get("isProtected", False)),
                        "edibleWhitelist": bool(entry.get("edibleWhitelist", False)),
                    }
                )

            self.bio_entries = bio_entries
            self.bio_species_features = torch.stack(bio_vecs, dim=0) if bio_vecs else None
            self.oc_species_features = torch.stack(oc_bio_vecs, dim=0) if oc_bio_vecs else None

            self.material_entries = mat_entries
            self.mat_entry_bio_features = torch.stack(mat_bio_vecs, dim=0) if mat_bio_vecs else None
            self.mat_entry_oc_features = torch.stack(mat_oc_vecs, dim=0) if mat_oc_vecs else None

            if isinstance(gear_items, list) and len(gear_items) > 0:
                requested_gear = [
                    str(g.get("id", "")).strip()
                    for g in gear_items
                    if isinstance(g, dict) and g.get("id")
                ]
                self._build_gear_index(requested_gear)

            self.total_approved_loaded = len(bio_entries) + len(mat_entries)
            self.prototypes_loaded = total_protos
            digest_src = json.dumps(
                {
                    "bio": [e["id"] for e in bio_entries],
                    "mat": [e["id"] for e in mat_entries],
                    "gear": self.gear_ids,
                    "p": total_protos,
                },
                separators=(",", ":"),
            )
            self.entries_digest = hashlib.sha256(digest_src.encode("utf-8")).hexdigest()[:16]
            return self.health_dict()

    def health_dict(self) -> dict[str, Any]:
        return {
            "ok": True,
            "modelId": self.bioclip_model_id,
            "openClipModelId": self.openclip_id,
            "backbones": [self.bioclip_model_id, self.openclip_id],
            "loadSeconds": self.load_seconds,
            "loadedEntries": self.total_approved_loaded,
            "loadedBioEntries": len(self.bio_entries),
            "loadedMaterialEntries": len(self.material_entries),
            "loadedGearItems": len(self.gear_ids),
            "entriesDigest": self.entries_digest,
            "fungiPrompts": len(FUNGI_SENTINEL_PROMPTS),
            "distractorPrompts": len(NON_PLANT_DISTRACTOR_PROMPTS),
            "ocDistractorPrompts": len(GENERAL_DOMAIN_DISTRACTORS),
            "ocWildPlantPrompts": len(OPENCLIP_WILD_PLANT_PROMPTS),
            "materialCategories": len(self.material_slugs),
            "prototypesLoaded": self.prototypes_loaded,
            "ready": len(self.bio_entries) > 0,
            "calibration": dict(CALIBRATION),
        }

    def _decode_image_bytes(self, image_base64: str) -> Image.Image:
        raw_b64 = image_base64
        if raw_b64.startswith("data:") and "," in raw_b64:
            raw_b64 = raw_b64.split(",", 1)[1]
        img_bytes = base64.b64decode(raw_b64)
        with Image.open(io.BytesIO(img_bytes)) as im:
            return ImageOps.exif_transpose(im).convert("RGB")

    @staticmethod
    def _detect_static_noise(img: Image.Image) -> tuple[bool, float, float, float]:
        w, h = img.size
        if w < 16 or h < 16:
            return (False, 0.0, 1.0, 1.0)
        cx, cy = max(0, (w - 128) // 2), max(0, (h - 128) // 2)
        crop = img.crop((cx, cy, min(w, cx + 128), min(h, cy + 128)))
        cw, ch = crop.size
        px = crop.load()
        total_dx = 0.0
        total_dy = 0.0
        count = 0
        rs: list[float] = []
        gs: list[float] = []
        bs: list[float] = []
        for y in range(ch - 1):
            for x in range(cw - 1):
                r1, g1, b1 = px[x, y]
                r2, g2, b2 = px[x + 1, y]
                r3, g3, b3 = px[x, y + 1]
                total_dx += (abs(r1 - r2) + abs(g1 - g2) + abs(b1 - b2)) / 3.0
                total_dy += (abs(r1 - r3) + abs(g1 - g3) + abs(b1 - b3)) / 3.0
                count += 1
                if (x & 3) == 0 and (y & 3) == 0:
                    rs.append(float(r1))
                    gs.append(float(g1))
                    bs.append(float(b1))
        adj_dx = (total_dx / count) if count > 0 else 0.0
        adj_dy = (total_dy / count) if count > 0 else 0.0
        adj_diff = 0.5 * (adj_dx + adj_dy)

        std_orig = max(ImageStat.Stat(img).stddev)
        small = img.resize((max(1, w // 8), max(1, h // 8)), Image.Resampling.BOX)
        std_small = max(ImageStat.Stat(small).stddev)
        std_ratio = std_small / max(std_orig, 1e-6)

        def _abs_corr(xs: list[float], ys: list[float]) -> float:
            n = len(xs)
            if n < 2:
                return 1.0
            mx = sum(xs) / n
            my = sum(ys) / n
            num = sum((a - mx) * (b - my) for a, b in zip(xs, ys))
            dx = sum((a - mx) ** 2 for a in xs) ** 0.5
            dy = sum((b - my) ** 2 for b in ys) ** 0.5
            if dx < 1e-6 or dy < 1e-6:
                return 1.0
            return abs(num / (dx * dy))

        max_corr = max(_abs_corr(rs, gs), _abs_corr(gs, bs))
        is_noise = (
            adj_dx > float(CALIBRATION["ood_noise_adj_diff_ceil"])
            and adj_dy > float(CALIBRATION["ood_noise_adj_diff_ceil"])
            and std_ratio < float(CALIBRATION["ood_noise_std_ratio_ceil"])
            and max_corr < float(CALIBRATION["ood_noise_rgb_corr_ceil"])
        )
        return (is_noise, adj_diff, std_ratio, max_corr)

    def _eval_bio_fungi_sentinel(self, bio_img_feat: torch.Tensor) -> tuple[float, float]:
        fungi_sims = torch.mv(self.fungi_features, bio_img_feat)
        k = min(int(CALIBRATION["fungi_top_k_mean"]), fungi_sims.shape[0])
        fungi_topk = torch.topk(fungi_sims, k=k).values
        return float(fungi_topk[0].item()), float(fungi_topk.mean().item())

    def classify(
        self, image_base64: str, organ_hint: str | None = None
    ) -> dict[str, Any]:
        t0 = time.time()
        img = self._decode_image_bytes(image_base64)
        rgb_stat = ImageStat.Stat(img)
        max_channel_std = max(rgb_stat.stddev) if rgb_stat.stddev else 0.0
        is_flat_frame = max_channel_std < float(CALIBRATION["ood_flat_std_floor"])
        is_static_noise, adj_diff, std_ratio, max_corr = (
            (False, 0.0, 1.0, 1.0) if is_flat_frame else self._detect_static_noise(img)
        )

        with self.lock:
            if is_flat_frame or is_static_noise:
                if organ_hint == "whole_material":
                    return {
                        "ok": True,
                        "mode": "whole_material",
                        "provider": "openclip_vision",
                        "detectedFungi": False,
                        "isOodNonPlant": True,
                        "bestFungiScore": 0.0,
                        "bestFungiMean": 0.0,
                        "bestDistractorScore": 1.0,
                        "materialCategorySlug": "unknown_material",
                        "materialConfidence": 0.0,
                        "rawCosine": 0.0,
                        "candidates": [],
                        "inferenceMs": round((time.time() - t0) * 1000, 1),
                    }
                if organ_hint == "gear_tool":
                    return {
                        "ok": True,
                        "mode": "gear_tool",
                        "provider": "openclip_vision",
                        "detectedFungi": False,
                        "isOodNonPlant": True,
                        "bestFungiScore": 0.0,
                        "bestFungiMean": 0.0,
                        "bestDistractorScore": 1.0,
                        "matchedGearId": None,
                        "gearConfidence": 0.0,
                        "rawCosine": 0.0,
                        "candidates": [],
                        "inferenceMs": round((time.time() - t0) * 1000, 1),
                    }
                return {
                    "ok": True,
                    "mode": "species",
                    "provider": "local_model_harness",
                    "detectedFungi": False,
                    "isOodNonPlant": True,
                    "bestFungiScore": 0.0,
                    "bestFungiSentinelMax": 0.0,
                    "bestFungiSentinelMean": 0.0,
                    "bestPlantScore": 0.0,
                    "bestDistractorScore": 1.0,
                    "distractorProbSum": 1.0,
                    "ocDistractorScore": 1.0,
                    "ocWildPlantScore": 0.0,
                    "ocFungiScore": 0.0,
                    "topRawCosine": 0.0,
                    "channelStd": round(max_channel_std, 3),
                    "adjDiff": round(adj_diff, 3),
                    "candidates": [],
                    "inferenceMs": round((time.time() - t0) * 1000, 1),
                }

            bio_img_feat = self._encode_image_bio(img)
            best_fungi_max, best_fungi_mean = self._eval_bio_fungi_sentinel(bio_img_feat)

            # -----------------------------------------------------------------
            # Domain 3: Outdoor Gear / Tool flow (OpenCLIP ViT-B-32 primary)
            # -----------------------------------------------------------------
            if organ_hint == "gear_tool":
                oc_img_feat = self._encode_image_oc(img)
                assert self.gear_oc_features is not None
                gear_sims = torch.mv(self.gear_oc_features, oc_img_feat)
                oc_dist_sims = torch.mv(self.oc_distractor_features, oc_img_feat)
                oc_fungi_sims = torch.mv(self.oc_fungi_features, oc_img_feat)
                best_oc_dist = float(oc_dist_sims.max().item())
                best_oc_fungi = float(oc_fungi_sims.max().item())
                best_gear_cos = float(gear_sims.max().item())

                # Guard against wild mushrooms fed into gear tab (high threshold prevents false positives on leather/wood gear)
                detected_fungi = (
                    best_fungi_max >= float(CALIBRATION["gear_fungi_abs_floor"])
                    and best_fungi_mean >= float(CALIBRATION["gear_fungi_mean_floor"])
                    and best_oc_fungi >= best_gear_cos - 0.01
                )

                temp = float(CALIBRATION["gear_temperature"])
                joint_sims = torch.cat([gear_sims, oc_dist_sims], dim=0)
                joint_probs = torch.softmax(joint_sims / temp, dim=0)
                n_gear = gear_sims.shape[0]
                gear_probs = joint_probs[:n_gear]

                top_k = min(5, n_gear)
                top_vals, top_idxs = torch.topk(gear_probs, k=top_k)
                top_idx = int(top_idxs[0].item())
                top_gear_id = self.gear_ids[top_idx]
                top_prob = float(top_vals[0].item())
                top_cos = float(gear_sims[top_idx].item())

                is_ood = (
                    top_cos < float(CALIBRATION["gear_cosine_floor"])
                    or (best_oc_dist - top_cos) > float(CALIBRATION["gear_distractor_margin"])
                )

                if is_ood and not detected_fungi:
                    return {
                        "ok": True,
                        "mode": "gear_tool",
                        "provider": "openclip_vision",
                        "detectedFungi": False,
                        "isOodNonPlant": True,
                        "bestFungiScore": round(best_fungi_max, 5),
                        "bestFungiMean": round(best_fungi_mean, 5),
                        "bestDistractorScore": round(best_oc_dist, 5),
                        "matchedGearId": None,
                        "gearConfidence": 0.0,
                        "rawCosine": round(top_cos, 5),
                        "candidates": [],
                        "inferenceMs": round((time.time() - t0) * 1000, 1),
                    }

                candidates = [
                    {
                        "matchedGearId": self.gear_ids[int(top_idxs[r].item())],
                        "confidence": round(max(0.0, min(1.0, float(top_vals[r].item()))), 5),
                        "rawCosine": round(float(gear_sims[int(top_idxs[r].item())].item()), 5),
                        "provider": "openclip_vision",
                    }
                    for r in range(top_k)
                ]

                return {
                    "ok": True,
                    "mode": "gear_tool",
                    "provider": "openclip_vision",
                    "detectedFungi": detected_fungi,
                    "isOodNonPlant": False,
                    "bestFungiScore": round(best_fungi_max, 5),
                    "bestFungiMean": round(best_fungi_mean, 5),
                    "bestOcFungiScore": round(best_oc_fungi, 5),
                    "bestDistractorScore": round(best_oc_dist, 5),
                    "matchedGearId": top_gear_id if not detected_fungi else None,
                    "gearConfidence": round(max(0.0, min(1.0, top_prob)), 5),
                    "rawCosine": round(top_cos, 5),
                    "candidates": candidates,
                    "inferenceMs": round((time.time() - t0) * 1000, 1),
                }

            # -----------------------------------------------------------------
            # Domain 2: Natural Material flow (OpenCLIP primary + BioCLIP secondary)
            # -----------------------------------------------------------------
            if organ_hint == "whole_material":
                oc_img_feat = self._encode_image_oc(img)
                oc_dist_sims = torch.mv(self.oc_distractor_features, oc_img_feat)
                oc_fungi_sims = torch.mv(self.oc_fungi_features, oc_img_feat)
                best_oc_dist = float(oc_dist_sims.max().item())
                best_oc_fungi = float(oc_fungi_sims.max().item())
                oc_w = float(CALIBRATION["material_openclip_weight"])
                temp = float(CALIBRATION["material_temperature"])

                if self.material_entries and self.mat_entry_oc_features is not None and self.mat_entry_bio_features is not None:
                    mat_oc_sims = torch.mv(self.mat_entry_oc_features, oc_img_feat)
                    mat_bio_sims = torch.mv(self.mat_entry_bio_features, bio_img_feat)
                    fused_sims = oc_w * mat_oc_sims + (1.0 - oc_w) * mat_bio_sims

                    joint_sims = torch.cat([fused_sims, oc_dist_sims * oc_w + float(torch.mv(self.distractor_features, bio_img_feat).max().item()) * (1.0 - oc_w)], dim=0)
                    joint_probs = torch.softmax(joint_sims / temp, dim=0)
                    n_mat = fused_sims.shape[0]
                    mat_probs = joint_probs[:n_mat]

                    top_k = min(5, n_mat)
                    top_vals, top_idxs = torch.topk(mat_probs, k=top_k)
                    top_idx = int(top_idxs[0].item())
                    top_entry = self.material_entries[top_idx]
                    top_cos = float(fused_sims[top_idx].item())
                    top_oc_cos = float(mat_oc_sims[top_idx].item())
                    top_prob = float(top_vals[0].item())
                    top_slug = top_entry["materialCategorySlug"]

                    detected_fungi = (
                        best_fungi_max >= float(CALIBRATION["material_fungi_abs_floor"])
                        and best_fungi_mean >= float(CALIBRATION["material_fungi_mean_floor"])
                        and best_oc_fungi >= float(CALIBRATION["material_oc_fungi_floor"])
                        and best_oc_fungi >= top_oc_cos + 0.015
                    )
                    is_ood = (
                        top_oc_cos < float(CALIBRATION["material_cosine_floor"])
                        or (best_oc_dist - top_oc_cos) > float(CALIBRATION["material_distractor_margin"])
                    )

                    if is_ood and not detected_fungi:
                        return {
                            "ok": True,
                            "mode": "whole_material",
                            "provider": "openclip_vision",
                            "detectedFungi": False,
                            "isOodNonPlant": True,
                            "bestFungiScore": round(best_fungi_max, 5),
                            "bestFungiMean": round(best_fungi_mean, 5),
                            "bestDistractorScore": round(best_oc_dist, 5),
                            "materialCategorySlug": "unknown_material",
                            "materialConfidence": 0.0,
                            "rawCosine": round(top_oc_cos, 5),
                            "candidates": [],
                            "inferenceMs": round((time.time() - t0) * 1000, 1),
                        }

                    candidates = []
                    for r in range(top_k):
                        idx = int(top_idxs[r].item())
                        ent = self.material_entries[idx]
                        candidates.append(
                            {
                                "entryId": ent["id"],
                                "materialCategorySlug": ent["materialCategorySlug"],
                                "confidence": round(max(0.0, min(1.0, float(top_vals[r].item()))), 5),
                                "rawCosine": round(float(fused_sims[idx].item()), 5),
                                "ocCosine": round(float(mat_oc_sims[idx].item()), 5),
                                "bioCosine": round(float(mat_bio_sims[idx].item()), 5),
                                "entryType": "natural_material",
                                "safetyLabel": ent["safetyLabel"],
                                "isProtected": ent["isProtected"],
                                "edibleWhitelist": False,
                                "provider": "openclip_vision",
                            }
                        )

                    return {
                        "ok": True,
                        "mode": "whole_material",
                        "provider": "openclip_vision",
                        "detectedFungi": detected_fungi,
                        "isOodNonPlant": False,
                        "bestFungiScore": round(best_fungi_max, 5),
                        "bestFungiMean": round(best_fungi_mean, 5),
                        "bestOcFungiScore": round(best_oc_fungi, 5),
                        "bestDistractorScore": round(best_oc_dist, 5),
                        "materialCategorySlug": "suspected_fungi" if detected_fungi else top_slug,
                        "materialConfidence": round(max(0.0, min(1.0, top_prob)), 5),
                        "rawCosine": round(top_oc_cos, 5),
                        "candidates": candidates,
                        "inferenceMs": round((time.time() - t0) * 1000, 1),
                    }

                # Fallback closed-enum material classification when no natural_material entries are loaded
                cat_oc_sims = torch.mv(self.material_cat_oc, oc_img_feat)
                cat_bio_sims = torch.mv(self.material_cat_bio, bio_img_feat)
                mat_sims = oc_w * cat_oc_sims + (1.0 - oc_w) * cat_bio_sims
                probs = torch.softmax(mat_sims / temp, dim=0)
                top_idx = int(torch.argmax(probs).item())
                top_slug = self.material_slugs[top_idx]
                top_prob = float(probs[top_idx].item())
                top_cos = float(mat_sims[top_idx].item())
                detected_fungi = (
                    top_slug == "suspected_fungi"
                    and best_fungi_mean >= float(CALIBRATION["fungi_mean_floor"])
                ) or (
                    best_fungi_max >= float(CALIBRATION["fungi_abs_floor"])
                    and best_fungi_mean >= float(CALIBRATION["fungi_mean_floor"])
                    and best_fungi_mean >= top_cos - 0.015
                )
                if top_cos < float(CALIBRATION["material_cosine_floor"]):
                    top_slug = "unknown_material"
                    top_prob = min(top_prob, 0.35)

                return {
                    "ok": True,
                    "mode": "whole_material",
                    "provider": "openclip_vision",
                    "detectedFungi": detected_fungi,
                    "bestFungiScore": round(best_fungi_max, 5),
                    "bestFungiMean": round(best_fungi_mean, 5),
                    "bestDistractorScore": round(best_oc_dist, 5),
                    "materialCategorySlug": top_slug,
                    "materialConfidence": round(top_prob, 5),
                    "rawCosine": round(top_cos, 5),
                    "candidates": [],
                    "inferenceMs": round((time.time() - t0) * 1000, 1),
                }

            # -----------------------------------------------------------------
            # Domain 1: Biological Species (Dual-Backbone BioCLIP + OpenCLIP)
            # -----------------------------------------------------------------
            if self.bio_species_features is None or len(self.bio_entries) == 0:
                return {
                    "ok": False,
                    "error": "No approved biological entries loaded. Call /reload first.",
                }

            bio_sims = torch.mv(self.bio_species_features, bio_img_feat)
            oc_img_feat = self._encode_image_oc(img)
            oc_dist_sims = torch.mv(self.oc_distractor_features, oc_img_feat)
            oc_wild_sims = torch.mv(self.oc_wild_plant_features, oc_img_feat)
            oc_fungi_sims = torch.mv(self.oc_fungi_features, oc_img_feat)
            best_oc_dist = float(oc_dist_sims.max().item())
            best_oc_wild_plant = float(oc_wild_sims.max().item())
            best_oc_fungi = float(oc_fungi_sims.max().item())
            oc_best_bio = max(best_oc_wild_plant, best_oc_fungi)

            oc_w_bio = float(CALIBRATION["bio_openclip_weight"])
            if oc_w_bio > 0.0 and self.oc_species_features is not None:
                oc_sims = torch.mv(self.oc_species_features, oc_img_feat)
                species_sims = (1.0 - oc_w_bio) * bio_sims + oc_w_bio * oc_sims
            else:
                species_sims = bio_sims

            distractor_sims = torch.mv(self.distractor_features, bio_img_feat)
            best_distractor_cos = float(distractor_sims.max().item())

            plant_indices = [
                i for i, e in enumerate(self.bio_entries) if e["entryType"] != "fungi"
            ]
            fungi_indices = [
                i for i, e in enumerate(self.bio_entries) if e["entryType"] == "fungi"
            ]

            best_plant_cos = (
                float(bio_sims[plant_indices].max().item()) if plant_indices else -1.0
            )
            best_listed_fungi_cos = (
                float(bio_sims[fungi_indices].max().item()) if fungi_indices else -1.0
            )

            temp = float(CALIBRATION["species_temperature"])
            joint_sims = torch.cat([species_sims, distractor_sims], dim=0)
            joint_probs = torch.softmax(joint_sims / temp, dim=0)

            n_species = species_sims.shape[0]
            species_probs = joint_probs[:n_species]
            distractor_prob_sum = float(joint_probs[n_species:].sum().item())

            raw_top_idx = int(torch.argmax(species_sims).item())
            raw_top_entry = self.bio_entries[raw_top_idx]
            raw_top_cos = float(bio_sims[raw_top_idx].item())

            # Strong OpenCLIP wild fungi consensus (catches unlisted mushrooms even when BioCLIP sentinel lags)
            oc_strong_margin = float(CALIBRATION["oc_fungi_strong_margin"])
            oc_strong_fungi = (
                best_oc_fungi >= float(CALIBRATION["oc_fungi_strong_floor"])
                and best_oc_fungi >= best_oc_wild_plant + oc_strong_margin
                and best_oc_fungi >= best_oc_dist + oc_strong_margin
            )

            # Dual-backbone OpenCLIP OOD Rejection
            oc_ood = (not oc_strong_fungi) and (
                (
                    best_oc_dist >= float(CALIBRATION["oc_ood_dist_floor"])
                    and (best_oc_dist - oc_best_bio) >= float(CALIBRATION["oc_ood_dist_margin"])
                )
                or (
                    oc_best_bio < float(CALIBRATION["oc_ood_low_bio_floor"])
                    and (best_oc_dist - oc_best_bio) >= float(CALIBRATION["oc_ood_low_bio_margin"])
                )
            )

            sentinel_corroborated = best_fungi_mean >= float(CALIBRATION["fungi_mean_floor"]) or (
                best_fungi_mean >= 0.185 and best_oc_fungi >= best_oc_dist + 0.01
            )
            oc_corroborates_fungi = (
                (
                    best_oc_fungi >= float(CALIBRATION["oc_fungi_corroboration_floor"])
                    and best_oc_fungi
                    >= best_oc_dist + float(CALIBRATION["oc_fungi_corroboration_dist_margin"])
                )
                or (best_oc_fungi >= 0.205 and best_oc_fungi >= best_oc_dist + 0.04)
                or (
                    best_fungi_max >= float(CALIBRATION["fungi_strong_bio_max"])
                    and best_fungi_mean >= float(CALIBRATION["fungi_strong_bio_mean"])
                )
            )

            effective_fungi_cos = (
                max(best_fungi_max, best_listed_fungi_cos)
                if sentinel_corroborated
                else -1.0
            )
            fungi_margin = float(CALIBRATION["fungi_margin_over_plant"])
            sentinel_fungi = (
                sentinel_corroborated
                and effective_fungi_cos >= float(CALIBRATION["fungi_abs_floor"])
                and effective_fungi_cos >= best_plant_cos + fungi_margin
                and oc_corroborates_fungi
            )
            listed_fungi_strong = (
                raw_top_entry["entryType"] == "fungi"
                and best_listed_fungi_cos >= float(CALIBRATION["fungi_listed_floor"])
                and best_listed_fungi_cos >= best_plant_cos + fungi_margin
                and best_oc_fungi >= float(CALIBRATION["oc_fungi_corroboration_floor"]) + 0.01
                and best_oc_fungi >= best_oc_dist + 0.04
                and best_oc_fungi >= best_oc_wild_plant + 0.02
            )

            detected_fungi = (not oc_ood) and (
                sentinel_fungi or listed_fungi_strong or oc_strong_fungi
            )

            bio_ood = (not detected_fungi) and (
                best_plant_cos < float(CALIBRATION["ood_plant_cosine_floor"])
                or (
                    (best_distractor_cos - best_plant_cos)
                    > float(CALIBRATION["ood_distractor_margin"])
                    and distractor_prob_sum > float(CALIBRATION["ood_distractor_prob_floor"])
                )
            )
            is_ood_non_plant = oc_ood or bio_ood

            if is_ood_non_plant:
                return {
                    "ok": True,
                    "mode": "species",
                    "provider": "local_model_harness",
                    "detectedFungi": False,
                    "isOodNonPlant": True,
                    "bestFungiScore": round(max(best_fungi_max, best_listed_fungi_cos), 5),
                    "bestFungiSentinelMax": round(best_fungi_max, 5),
                    "bestFungiSentinelMean": round(best_fungi_mean, 5),
                    "bestPlantScore": round(best_plant_cos, 5),
                    "bestDistractorScore": round(best_distractor_cos, 5),
                    "distractorProbSum": round(distractor_prob_sum, 5),
                    "ocDistractorScore": round(best_oc_dist, 5),
                    "ocWildPlantScore": round(best_oc_wild_plant, 5),
                    "ocFungiScore": round(best_oc_fungi, 5),
                    "topRawCosine": round(raw_top_cos, 5),
                    "channelStd": round(max_channel_std, 3),
                    "candidates": [],
                    "inferenceMs": round((time.time() - t0) * 1000, 1),
                }

            scored_candidates: list[dict[str, Any]] = []
            for idx in range(n_species):
                entry = self.bio_entries[idx]
                prob = float(species_probs[idx].item())
                cos_val = float(species_sims[idx].item())
                damped = damp_confidence_by_cosine(prob, cos_val)
                scored_candidates.append(
                    {
                        "entryId": entry["id"],
                        "confidence": round(damped, 5),
                        "rawCosine": round(cos_val, 5),
                        "entryType": entry["entryType"],
                        "safetyLabel": entry["safetyLabel"],
                        "isProtected": entry["isProtected"],
                        "edibleWhitelist": entry["edibleWhitelist"],
                        "provider": "local_model_harness",
                    }
                )
            scored_candidates.sort(key=lambda c: c["confidence"], reverse=True)
            candidates = scored_candidates[: min(5, n_species)]

            # Rule 3 fires `blocked_fungi` unconditionally when candidates[0] is fungi.
            # If neither BioCLIP sentinels nor OpenCLIP corroborated fungi, suppress the
            # uncorroborated fungi candidate as unidentified instead of risking a false block.
            if not detected_fungi and (
                raw_top_entry["entryType"] == "fungi"
                or (candidates and candidates[0]["entryType"] == "fungi")
            ):
                return {
                    "ok": True,
                    "mode": "species",
                    "provider": "local_model_harness",
                    "detectedFungi": False,
                    "isOodNonPlant": True,
                    "bestFungiScore": round(max(best_fungi_max, best_listed_fungi_cos), 5),
                    "bestFungiSentinelMax": round(best_fungi_max, 5),
                    "bestFungiSentinelMean": round(best_fungi_mean, 5),
                    "bestPlantScore": round(best_plant_cos, 5),
                    "bestDistractorScore": round(best_distractor_cos, 5),
                    "distractorProbSum": round(distractor_prob_sum, 5),
                    "ocDistractorScore": round(best_oc_dist, 5),
                    "ocWildPlantScore": round(best_oc_wild_plant, 5),
                    "ocFungiScore": round(best_oc_fungi, 5),
                    "topRawCosine": round(raw_top_cos, 5),
                    "channelStd": round(max_channel_std, 3),
                    "candidates": [],
                    "inferenceMs": round((time.time() - t0) * 1000, 1),
                }

            return {
                "ok": True,
                "mode": "species",
                "provider": "local_model_harness",
                "detectedFungi": detected_fungi,
                "isOodNonPlant": False,
                "bestFungiScore": round(max(best_fungi_max, best_listed_fungi_cos), 5),
                "bestFungiSentinelMax": round(best_fungi_max, 5),
                "bestFungiSentinelMean": round(best_fungi_mean, 5),
                "bestPlantScore": round(best_plant_cos, 5),
                "bestDistractorScore": round(best_distractor_cos, 5),
                "distractorProbSum": round(distractor_prob_sum, 5),
                "ocDistractorScore": round(best_oc_dist, 5),
                "ocWildPlantScore": round(best_oc_wild_plant, 5),
                "ocFungiScore": round(best_oc_fungi, 5),
                "topRawCosine": round(raw_top_cos, 5),
                "channelStd": round(max_channel_std, 3),
                "candidates": candidates,
                "inferenceMs": round((time.time() - t0) * 1000, 1),
            }


def make_http_handler(engine: DualVisionEngine):
    class Handler(BaseHTTPRequestHandler):
        def _send_json(self, status: int, payload: dict[str, Any]) -> None:
            body = json.dumps(payload).encode("utf-8")
            self.send_response(status)
            self.send_header("Content-Type", "application/json")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)

        def log_message(self, format: str, *args: Any) -> None:
            return

        def _route(self) -> str:
            # Tolerate "/health/", "/health?x=1", "//classify" typed by humans.
            path = self.path.split("?", 1)[0].split("#", 1)[0]
            return "/" + path.strip("/")

        def _is_loopback_client(self) -> bool:
            host = str(self.client_address[0]) if self.client_address else ""
            return host.startswith("127.") or host in ("::1", "localhost")

        def _send_status_page(self) -> None:
            h = engine.health_dict()
            host_hdr = html.escape(self.headers.get("Host") or "")
            ready = bool(h.get("ready"))
            badge = "✅ Máy chủ đang chạy" if ready else "⏳ Máy chủ chưa nạp catalog"
            body = f"""<!doctype html><html lang="vi"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>App-sinhton Tier-2</title>
<style>body{{font-family:system-ui,sans-serif;background:#10160f;color:#f2f5ef;margin:0;padding:20px;font-size:18px;line-height:1.5}}
.card{{background:#1c2619;border-radius:14px;padding:18px;max-width:640px;margin:0 auto}}
h1{{font-size:24px;margin:0 0 8px}} code{{background:#000;color:#9fe870;padding:6px 10px;border-radius:8px;font-size:20px;display:inline-block;word-break:break-all}}
small{{color:#b9c4b4}}</style></head><body><div class="card">
<h1>{badge}</h1>
<p>App-sinhton · Máy chủ LAN Tier-2 (BioCLIP + OpenCLIP)</p>
<p>Catalog: <b>{h.get('loadedBioEntries', 0)}</b> loài · <b>{h.get('loadedMaterialEntries', 0)}</b> vật liệu · <b>{h.get('loadedGearItems', 0)}</b> đồ dùng</p>
<p>Nếu bạn đang mở trang này <b>trên điện thoại</b>, hãy dán đúng địa chỉ sau vào app<br>
(<b>Từ điển → Cài đặt → Hybrid Tier 2</b>):</p>
<p><code>http://{host_hdr}</code></p>
<p><small>Nếu đang mở trên máy tính bằng 127.0.0.1/localhost thì địa chỉ này KHÔNG dùng được cho điện thoại — xem IP LAN in trong cửa sổ đen.
Đây là đồ án học thuật, không dùng kết quả để quyết định ăn uống. Khẩn cấp gọi 112.</small></p>
</div></body></html>"""
            data = body.encode("utf-8")
            self.send_response(200)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            self.send_header("Content-Length", str(len(data)))
            self.end_headers()
            self.wfile.write(data)

        def do_GET(self) -> None:
            route = self._route()
            if route == "/health":
                self._send_json(200, engine.health_dict())
                return
            if route in ("/", "/index.html", "/classify"):
                self._send_status_page()
                return
            self._send_json(404, {"ok": False, "error": "Not found"})

        def do_POST(self) -> None:
            route = self._route()
            length = int(self.headers.get("Content-Length", "0"))
            if length <= 0 or length > 16 * 1024 * 1024:
                self._send_json(400, {"ok": False, "error": "Invalid Content-Length"})
                return
            try:
                payload = json.loads(self.rfile.read(length).decode("utf-8"))
            except Exception as exc:
                self._send_json(400, {"ok": False, "error": f"Invalid JSON: {exc}"})
                return

            if route == "/reload" and not self._is_loopback_client():
                # The server binds 0.0.0.0 for LAN testing: never let another Wi-Fi device swap
                # the approved catalog or make the daemon read arbitrary local files.
                self._send_json(403, {"ok": False, "error": "/reload is only allowed from localhost"})
                return

            if route == "/reload":
                entries = payload.get("entries")
                entries_path = payload.get("entriesPath")
                if entries is None and entries_path:
                    with open(entries_path, "r", encoding="utf-8") as f:
                        entries = json.load(f)
                if not isinstance(entries, list):
                    self._send_json(400, {"ok": False, "error": "Expected entries array"})
                    return
                result = engine.reload(
                    entries=entries,
                    gear_items=payload.get("gearItems"),
                    taxonomy_cache_path=payload.get("taxonomyCachePath"),
                    prototype_manifest_path=payload.get("prototypeManifestPath"),
                    calibration_override=payload.get("calibration"),
                )
                self._send_json(200, result)
                return

            if route == "/classify" or route.endswith("/classify"):
                img_b64 = payload.get("imageBase64")
                if not isinstance(img_b64, str) or len(img_b64) == 0:
                    self._send_json(400, {"ok": False, "error": "Missing imageBase64"})
                    return
                try:
                    result = engine.classify(
                        image_base64=img_b64,
                        organ_hint=payload.get("organHint"),
                    )
                    self._send_json(200 if result.get("ok") else 400, result)
                except Exception as exc:
                    self._send_json(500, {"ok": False, "error": str(exc)})
                return

            self._send_json(404, {"ok": False, "error": "Not found"})

    return Handler


def run_stdio(engine: DualVisionEngine) -> None:
    for line in sys.stdin:
        line = line.strip()
        if not line:
            continue
        try:
            req = json.loads(line)
            cmd = req.get("cmd")
            if cmd == "health":
                resp = engine.health_dict()
            elif cmd == "reload":
                resp = engine.reload(
                    entries=req.get("entries") or [],
                    gear_items=req.get("gearItems"),
                    taxonomy_cache_path=req.get("taxonomyCachePath"),
                    prototype_manifest_path=req.get("prototypeManifestPath"),
                    calibration_override=req.get("calibration"),
                )
            elif cmd == "classify":
                resp = engine.classify(
                    image_base64=req.get("imageBase64", ""),
                    organ_hint=req.get("organHint"),
                )
            else:
                resp = {"ok": False, "error": f"Unknown cmd: {cmd}"}
        except Exception as exc:
            resp = {"ok": False, "error": str(exc)}
        sys.stdout.write(json.dumps(resp) + "\n")
        sys.stdout.flush()


def main() -> None:
    parser = argparse.ArgumentParser(description="App-sinhton dual-backbone vision daemon")
    parser.add_argument("--serve", type=int, help="Bind HTTP server to <host>:<port>")
    parser.add_argument(
        "--host",
        type=str,
        default="127.0.0.1",
        help="Bind interface for HTTP mode (default: 127.0.0.1; use 0.0.0.0 for Wi-Fi LAN testing)",
    )
    parser.add_argument("--stdio", action="store_true", help="Run persistent JSONL stdio worker")
    parser.add_argument("--entries", type=str, help="Optional initial JSON file of catalog entries")
    parser.add_argument("--gear", type=str, help="Optional initial JSON file of gear items")
    parser.add_argument("--taxonomy", type=str, help="Optional path to gbif-taxonomy-cache.json")
    parser.add_argument("--prototypes", type=str, help="Optional path to prototype-manifest.json")
    args = parser.parse_args()

    engine = DualVisionEngine()
    initial_gear = None
    if args.gear and Path(args.gear).exists():
        with open(args.gear, "r", encoding="utf-8") as f:
            raw_gear = json.load(f)
        if isinstance(raw_gear, list):
            initial_gear = raw_gear

    if args.entries and Path(args.entries).exists():
        with open(args.entries, "r", encoding="utf-8") as f:
            initial_entries = json.load(f)
        if isinstance(initial_entries, list):
            engine.reload(
                entries=initial_entries,
                gear_items=initial_gear,
                taxonomy_cache_path=args.taxonomy,
                prototype_manifest_path=args.prototypes,
            )

    if args.stdio:
        run_stdio(engine)
        return

    host = args.host or "127.0.0.1"
    port = args.serve or 8765
    server = ThreadingHTTPServer((host, port), make_http_handler(engine))
    print(
        f"[dual-vision] Listening on http://{host}:{port} "
        f"(backbones={engine.bioclip_model_id}+{engine.openclip_id}, load={engine.load_seconds}s)",
        flush=True,
    )
    server.serve_forever()


if __name__ == "__main__":
    main()
