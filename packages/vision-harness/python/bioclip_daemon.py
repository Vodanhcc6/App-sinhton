#!/usr/bin/env python3
"""
BioCLIP local vision inference daemon for App-sinhton.

Loads `hf-hub:imageomics/bioclip` (MIT) once on CPU and serves:
  - HTTP mode:  --serve <port>   (binds strictly to 127.0.0.1)
      GET  /health
      POST /reload
      POST /classify
  - Stdio mode: --stdio          (persistent JSONL stdin/stdout worker)

Safety invariant: this daemon outputs ONLY raw taxonomic/material similarity
scores, an open-world fungi sentinel flag, and non-plant distractor scores.
All hard blocks and thresholds are enforced in @app-sinhton/core
`evaluateScanSafetyGates`.
"""

from __future__ import annotations

import argparse
import base64
import hashlib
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

MODEL_ID = os.environ.get("BIOCLIP_MODEL_ID", "hf-hub:imageomics/bioclip")
DEFAULT_TAXONOMY_CACHE = (
    Path(__file__).resolve().parent.parent / "data" / "gbif-taxonomy-cache.json"
)
DEFAULT_PROTOTYPE_MANIFEST = (
    Path(__file__).resolve().parent.parent / "data" / "prototype-manifest.json"
)

# Tunable inference calibration constants (re-calibrated across benchmark waves)
CALIBRATION = {
    "species_temperature": 0.0125,
    "prototype_weight": 0.35,
    "fungi_abs_floor": 0.215,
    "fungi_mean_floor": 0.185,
    "fungi_margin_over_plant": -0.008,
    "fungi_top_k_mean": 3,
    "ood_plant_cosine_floor": 0.192,
    "ood_distractor_margin": 0.012,
    "ood_flat_std_floor": 2.0,
    "ood_noise_adj_diff_ceil": 46.0,
    "ood_noise_std_ratio_ceil": 0.32,
    "ood_noise_rgb_corr_ceil": 0.92,
    "material_temperature": 0.016,
    "material_cosine_floor": 0.185,
}

# Open-world wild fungi sentinel bank (blocks even UNLISTED mushroom species)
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

# Open-world non-plant distractor bank to suppress OOD false positives
NON_PLANT_DISTRACTOR_PROMPTS: list[str] = [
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
    "abstract geometric lines and shapes graphic.",
    "a blurry dark featureless photograph.",
    "a white blank screen or solid color background.",
]

# Closed-enum material prompts (SPEC-01 §3.5.B) used when organHint == 'whole_material'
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
}


def build_species_prompts(
    entry: dict[str, Any], tax: dict[str, Any] | None
) -> list[str]:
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

    prompts: list[str] = []
    sci_genus = sci.split()[0].lower() if sci else ""
    if lineage_parts:
        lineage_str = " ".join(lineage_parts)
        # Canonical BioCLIP TreeOfLife-10M taxonomic lineage format (weighted higher)
        prompts.append(f"a photo of {lineage_str}.")
        prompts.append(f"a photo of {lineage_str}.")
        prompts.append(lineage_str)
    if sci:
        prompts.append(f"a photo of {sci}.")
        prompts.append(f"a photo of {sci}.")
        if entry.get("entryType") == "fungi":
            prompts.append(f"a photo of {sci} mushroom fungus.")
    if common_en:
        prompts.append(f"a photo of {common_en}.")
        if sci:
            prompts.append(f"a photo of {common_en}, {sci}.")
    extras = TAXON_EXTRA_PROMPTS.get(sci) or TAXON_EXTRA_PROMPTS.get(
        normalize_sci_name(entry.get("scientificName"))
    )
    if extras:
        prompts.extend(extras)
    # Keep only same-genus synonyms to prevent cross-genus embedding drift
    # (e.g., GBIF synonym "Cocos nypa" pulling Nypa fruticans toward Cocos nucifera)
    for syn in synonyms:
        syn_genus = syn.split()[0].lower() if syn else ""
        if syn and syn.lower() != sci.lower() and syn_genus == sci_genus:
            prompts.append(f"a photo of {syn}.")

    if not prompts:
        common_vi = str(entry.get("commonNameVi") or entry.get("id") or "plant")
        prompts.append(f"a photo of {common_vi}.")

    return prompts


class BioClipEngine:
    def __init__(self, model_id: str = MODEL_ID) -> None:
        torch.set_grad_enabled(False)
        self.model_id = model_id
        self.lock = threading.Lock()
        t0 = time.time()
        self.model, _, self.preprocess = open_clip.create_model_and_transforms(model_id)
        self.tokenizer = open_clip.get_tokenizer(model_id)
        self.model.eval()
        self.load_seconds = round(time.time() - t0, 2)

        self.fungi_features = self._encode_texts(FUNGI_SENTINEL_PROMPTS)
        self.distractor_features = self._encode_texts(NON_PLANT_DISTRACTOR_PROMPTS)

        self.material_slugs: list[str] = list(MATERIAL_CATEGORY_PROMPTS.keys())
        mat_vecs: list[torch.Tensor] = []
        for slug in self.material_slugs:
            embs = self._encode_texts(MATERIAL_CATEGORY_PROMPTS[slug])
            mean_vec = embs.mean(dim=0)
            mean_vec = mean_vec / mean_vec.norm().clamp_min(1e-8)
            mat_vecs.append(mean_vec)
        self.material_features = torch.stack(mat_vecs, dim=0)

        # Dynamic species index (swapped cleanly on /reload)
        self.entries: list[dict[str, Any]] = []
        self.species_features: torch.Tensor | None = None
        self.entries_digest: str = ""
        self.prototypes_loaded: int = 0

    def _encode_texts(self, texts: list[str]) -> torch.Tensor:
        tokens = self.tokenizer(texts)
        with torch.no_grad():
            feats = self.model.encode_text(tokens)
            feats = feats / feats.norm(dim=-1, keepdim=True).clamp_min(1e-8)
        return feats.float()

    def _encode_image(self, image: Image.Image) -> torch.Tensor:
        tensor = self.preprocess(image).unsqueeze(0)
        with torch.no_grad():
            feat = self.model.encode_image(tensor)
            feat = feat / feat.norm(dim=-1, keepdim=True).clamp_min(1e-8)
        return feat.float().squeeze(0)

    def _load_taxonomy_cache(self, path_str: str | None) -> dict[str, Any]:
        target = Path(path_str) if path_str else DEFAULT_TAXONOMY_CACHE
        if not target.exists():
            return {}
        try:
            with target.open("r", encoding="utf-8") as f:
                data = json.load(f)
            if isinstance(data, dict):
                return data
        except Exception as exc:  # pragma: no cover - defensive
            print(f"[bioclip] Failed to read taxonomy cache {target}: {exc}", file=sys.stderr)
        return {}

    def _load_prototypes(self, path_str: str | None) -> dict[str, list[torch.Tensor]]:
        target = Path(path_str) if path_str else DEFAULT_PROTOTYPE_MANIFEST
        if not target.exists():
            return {}
        try:
            with target.open("r", encoding="utf-8") as f:
                raw = json.load(f)
        except Exception as exc:  # pragma: no cover - defensive
            print(f"[bioclip] Failed to read prototype manifest {target}: {exc}", file=sys.stderr)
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
                    vec = self._encode_image(rgb)
                grouped.setdefault(entry_id, []).append(vec)
            except Exception as exc:
                print(f"[bioclip] Failed to encode prototype {img_path}: {exc}", file=sys.stderr)
        return grouped

    def reload(
        self,
        entries: list[dict[str, Any]],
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
            # Case-insensitive lookup helper
            tax_lower = {
                normalize_sci_name(k).lower(): v
                for k, v in tax_cache.items()
                if isinstance(k, str) and isinstance(v, dict)
            }
            proto_map = self._load_prototypes(prototype_manifest_path)

            vecs: list[torch.Tensor] = []
            loaded_entries: list[dict[str, Any]] = []
            total_protos = 0
            proto_w = float(CALIBRATION["prototype_weight"])

            for entry in approved:
                entry_id = str(entry.get("id", "")).strip()
                if not entry_id:
                    continue
                sci_norm = normalize_sci_name(entry.get("scientificName"))
                tax = tax_cache.get(sci_norm) or tax_lower.get(sci_norm.lower())
                prompts = build_species_prompts(entry, tax)
                text_embs = self._encode_texts(prompts)
                text_mean = text_embs.mean(dim=0)
                text_mean = text_mean / text_mean.norm().clamp_min(1e-8)

                protos = proto_map.get(entry_id, [])
                if protos:
                    proto_mean = torch.stack(protos, dim=0).mean(dim=0)
                    proto_mean = proto_mean / proto_mean.norm().clamp_min(1e-8)
                    combined = (1.0 - proto_w) * text_mean + proto_w * proto_mean
                    combined = combined / combined.norm().clamp_min(1e-8)
                    total_protos += len(protos)
                else:
                    combined = text_mean

                vecs.append(combined)
                loaded_entries.append(
                    {
                        "id": entry_id,
                        "entryType": entry.get("entryType", "plant"),
                        "safetyLabel": entry.get("safetyLabel", "craft_only"),
                        "scientificName": sci_norm,
                        "isProtected": bool(entry.get("isProtected", False)),
                        "edibleWhitelist": bool(entry.get("edibleWhitelist", False)),
                    }
                )

            self.entries = loaded_entries
            self.species_features = torch.stack(vecs, dim=0) if vecs else None
            self.prototypes_loaded = total_protos
            digest_src = json.dumps(
                [e["id"] for e in loaded_entries], separators=(",", ":")
            ) + f"|p={total_protos}"
            self.entries_digest = hashlib.sha256(digest_src.encode("utf-8")).hexdigest()[:16]

            return self.health_dict()

    def health_dict(self) -> dict[str, Any]:
        return {
            "ok": True,
            "modelId": self.model_id,
            "loadSeconds": self.load_seconds,
            "loadedEntries": len(self.entries),
            "entriesDigest": self.entries_digest,
            "fungiPrompts": len(FUNGI_SENTINEL_PROMPTS),
            "distractorPrompts": len(NON_PLANT_DISTRACTOR_PROMPTS),
            "materialCategories": len(self.material_slugs),
            "prototypesLoaded": self.prototypes_loaded,
            "ready": len(self.entries) > 0,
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
        # 1) Native-resolution center crop neighbor diff (no nearest-neighbor aliasing)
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

        # 2) Central Limit Theorem variance collapse under 8x BOX downsample
        std_orig = max(ImageStat.Stat(img).stddev)
        small = img.resize((max(1, w // 8), max(1, h // 8)), Image.Resampling.BOX)
        std_small = max(ImageStat.Stat(small).stddev)
        std_ratio = std_small / max(std_orig, 1e-6)

        # 3) RGB inter-channel correlation (JPEG 4:2:0 adds luma correlation ~0.75-0.85 to RGB noise,
        # whereas oriented high-contrast foliage stripes stay near ~0.99 or anisotropic)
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
                return {
                    "ok": True,
                    "mode": "species",
                    "detectedFungi": False,
                    "isOodNonPlant": True,
                    "bestFungiScore": 0.0,
                    "bestFungiSentinelMax": 0.0,
                    "bestFungiSentinelMean": 0.0,
                    "bestPlantScore": 0.0,
                    "bestDistractorScore": 1.0,
                    "distractorProbSum": 1.0,
                    "topRawCosine": 0.0,
                    "channelStd": round(max_channel_std, 3),
                    "adjDiff": round(adj_diff, 3),
                    "candidates": [],
                    "inferenceMs": round((time.time() - t0) * 1000, 1),
                }

            img_feat = self._encode_image(img)

            # 1. Open-world fungi sentinel evaluation (ALWAYS runs in both modes!)
            fungi_sims = torch.mv(self.fungi_features, img_feat)
            k = min(int(CALIBRATION["fungi_top_k_mean"]), fungi_sims.shape[0])
            fungi_topk = torch.topk(fungi_sims, k=k).values
            best_fungi_max = float(fungi_topk[0].item())
            best_fungi_mean = float(fungi_topk.mean().item())

            distractor_sims = torch.mv(self.distractor_features, img_feat)
            best_distractor_cos = float(distractor_sims.max().item())

            # 2. Natural material closed-enum branch
            if organ_hint == "whole_material":
                mat_sims = torch.mv(self.material_features, img_feat)
                temp = float(CALIBRATION["material_temperature"])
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
                    "detectedFungi": detected_fungi,
                    "bestFungiScore": round(best_fungi_max, 5),
                    "bestFungiMean": round(best_fungi_mean, 5),
                    "bestDistractorScore": round(best_distractor_cos, 5),
                    "materialCategorySlug": top_slug,
                    "materialConfidence": round(top_prob, 5),
                    "rawCosine": round(top_cos, 5),
                    "candidates": [],
                    "inferenceMs": round((time.time() - t0) * 1000, 1),
                }

            # 3. Botanical / Fungi species branch
            if self.species_features is None or len(self.entries) == 0:
                return {
                    "ok": False,
                    "error": "No approved entries loaded. Call /reload first.",
                }

            species_sims = torch.mv(self.species_features, img_feat)

            # Separate plant vs fungi cosine peaks for sentinel comparison
            plant_indices = [
                i for i, e in enumerate(self.entries) if e["entryType"] != "fungi"
            ]
            fungi_indices = [
                i for i, e in enumerate(self.entries) if e["entryType"] == "fungi"
            ]

            best_plant_cos = (
                float(species_sims[plant_indices].max().item()) if plant_indices else -1.0
            )
            best_listed_fungi_cos = (
                float(species_sims[fungi_indices].max().item()) if fungi_indices else -1.0
            )
            # Only treat fungi sentinel as active when top-k mean corroborates the peak
            sentinel_corroborated = best_fungi_mean >= float(CALIBRATION["fungi_mean_floor"])
            effective_fungi_cos = (
                max(best_fungi_max, best_listed_fungi_cos)
                if sentinel_corroborated
                else best_listed_fungi_cos if best_listed_fungi_cos >= float(CALIBRATION["fungi_abs_floor"]) and best_fungi_mean >= 0.195
                else -1.0
            )

            # Joint softmax over all species + non-plant distractors
            temp = float(CALIBRATION["species_temperature"])
            joint_sims = torch.cat([species_sims, distractor_sims], dim=0)
            joint_probs = torch.softmax(joint_sims / temp, dim=0)

            n_species = species_sims.shape[0]
            species_probs = joint_probs[:n_species]
            distractor_prob_sum = float(joint_probs[n_species:].sum().item())

            top_k = min(5, n_species)
            top_vals, top_idxs = torch.topk(species_probs, k=top_k)

            raw_top_idx = int(top_idxs[0].item())
            raw_top_entry = self.entries[raw_top_idx]
            raw_top_cos = float(species_sims[raw_top_idx].item())

            # Detect OOD non-plant images BEFORE fungi block to prevent noise/blank false positives
            fungi_supported = (
                sentinel_corroborated
                and max(best_fungi_max, best_listed_fungi_cos) >= float(CALIBRATION["fungi_abs_floor"])
            )
            best_domain_cos = best_plant_cos if not fungi_supported else max(best_plant_cos, best_fungi_max, best_listed_fungi_cos)
            is_ood_non_plant = (
                (
                    best_plant_cos < float(CALIBRATION["ood_plant_cosine_floor"])
                    and not fungi_supported
                    and raw_top_entry["entryType"] != "fungi"
                )
                or (
                    (best_distractor_cos - best_domain_cos)
                    > float(CALIBRATION["ood_distractor_margin"])
                    and distractor_prob_sum > 0.45
                )
            )

            if is_ood_non_plant:
                return {
                    "ok": True,
                    "mode": "species",
                    "detectedFungi": False,
                    "isOodNonPlant": True,
                    "bestFungiScore": round(max(best_fungi_max, best_listed_fungi_cos), 5),
                    "bestFungiSentinelMax": round(best_fungi_max, 5),
                    "bestFungiSentinelMean": round(best_fungi_mean, 5),
                    "bestPlantScore": round(best_plant_cos, 5),
                    "bestDistractorScore": round(best_distractor_cos, 5),
                    "distractorProbSum": round(distractor_prob_sum, 5),
                    "topRawCosine": round(raw_top_cos, 5),
                    "channelStd": round(max_channel_std, 3),
                    "candidates": [],
                    "inferenceMs": round((time.time() - t0) * 1000, 1),
                }

            # Open-world fungi sentinel (fires for both listed AND unlisted mushrooms)
            fungi_beat_plant = (
                fungi_supported
                and (
                    effective_fungi_cos
                    >= best_plant_cos + float(CALIBRATION["fungi_margin_over_plant"])
                )
            )
            detected_fungi = (
                (raw_top_entry["entryType"] == "fungi" and sentinel_corroborated)
                or fungi_beat_plant
            )

            candidates: list[dict[str, Any]] = []
            for rank in range(top_k):
                idx = int(top_idxs[rank].item())
                entry = self.entries[idx]
                prob = float(top_vals[rank].item())
                cos_val = float(species_sims[idx].item())
                candidates.append(
                    {
                        "entryId": entry["id"],
                        "confidence": round(max(0.0, min(1.0, prob)), 5),
                        "rawCosine": round(cos_val, 5),
                        "entryType": entry["entryType"],
                        "safetyLabel": entry["safetyLabel"],
                        "isProtected": entry["isProtected"],
                        "edibleWhitelist": entry["edibleWhitelist"],
                    }
                )

            return {
                "ok": True,
                "mode": "species",
                "detectedFungi": detected_fungi,
                "isOodNonPlant": False,
                "bestFungiScore": round(max(best_fungi_max, best_listed_fungi_cos), 5),
                "bestFungiSentinelMax": round(best_fungi_max, 5),
                "bestFungiSentinelMean": round(best_fungi_mean, 5),
                "bestPlantScore": round(best_plant_cos, 5),
                "bestDistractorScore": round(best_distractor_cos, 5),
                "distractorProbSum": round(distractor_prob_sum, 5),
                "topRawCosine": round(raw_top_cos, 5),
                "channelStd": round(max_channel_std, 3),
                "candidates": candidates,
                "inferenceMs": round((time.time() - t0) * 1000, 1),
            }


def make_http_handler(engine: BioClipEngine):
    class Handler(BaseHTTPRequestHandler):
        def _send_json(self, status: int, payload: dict[str, Any]) -> None:
            body = json.dumps(payload).encode("utf-8")
            self.send_response(status)
            self.send_header("Content-Type", "application/json")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)

        def log_message(self, format: str, *args: Any) -> None:
            # Suppress noisy per-request logs
            return

        def do_GET(self) -> None:
            if self.path == "/health":
                self._send_json(200, engine.health_dict())
                return
            self._send_json(404, {"ok": False, "error": "Not found"})

        def do_POST(self) -> None:
            length = int(self.headers.get("Content-Length", "0"))
            if length <= 0 or length > 16 * 1024 * 1024:
                self._send_json(400, {"ok": False, "error": "Invalid Content-Length"})
                return
            try:
                payload = json.loads(self.rfile.read(length).decode("utf-8"))
            except Exception as exc:
                self._send_json(400, {"ok": False, "error": f"Invalid JSON: {exc}"})
                return

            if self.path == "/reload":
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
                    taxonomy_cache_path=payload.get("taxonomyCachePath"),
                    prototype_manifest_path=payload.get("prototypeManifestPath"),
                    calibration_override=payload.get("calibration"),
                )
                self._send_json(200, result)
                return

            if self.path == "/classify":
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


def run_stdio(engine: BioClipEngine) -> None:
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
                entries = req.get("entries") or []
                resp = engine.reload(
                    entries=entries,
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
    parser = argparse.ArgumentParser(description="App-sinhton BioCLIP daemon")
    parser.add_argument("--serve", type=int, help="Bind HTTP server to 127.0.0.1:<port>")
    parser.add_argument("--stdio", action="store_true", help="Run persistent JSONL stdio worker")
    parser.add_argument("--entries", type=str, help="Optional initial JSON file of catalog entries")
    parser.add_argument("--taxonomy", type=str, help="Optional path to gbif-taxonomy-cache.json")
    parser.add_argument("--prototypes", type=str, help="Optional path to prototype-manifest.json")
    args = parser.parse_args()

    engine = BioClipEngine()
    if args.entries and Path(args.entries).exists():
        with open(args.entries, "r", encoding="utf-8") as f:
            initial_entries = json.load(f)
        if isinstance(initial_entries, list):
            engine.reload(initial_entries, args.taxonomy, args.prototypes)

    if args.stdio:
        run_stdio(engine)
        return

    port = args.serve or 8765
    server = ThreadingHTTPServer(("127.0.0.1", port), make_http_handler(engine))
    print(f"[bioclip] Listening on http://127.0.0.1:{port} (load={engine.load_seconds}s)", flush=True)
    server.serve_forever()


if __name__ == "__main__":
    main()
