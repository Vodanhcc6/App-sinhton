#!/usr/bin/env python3
"""
Export precomputed L2-normalized BioCLIP 512-dim text embeddings for the
on-device Tier-1 real-time mobile scanner (`apps/mobile/src/assets/bioclip-text-embeddings.json`).

Reuses the exact prompt builders & calibration constants from `bioclip_daemon.py`
and verifies numerical parity between PyTorch `hf-hub:imageomics/bioclip` and
quantized ONNX `bioclip_vision_q8.onnx`.
"""

from __future__ import annotations

import json
import os
import subprocess
import sys
from pathlib import Path
from typing import Any

import numpy as np
import onnxruntime as ort
import open_clip
import torch
from PIL import Image, ImageOps

REPO_ROOT = Path(__file__).resolve().parents[3]
DAEMON_DIR = REPO_ROOT / "packages" / "vision-harness" / "python"
TAXONOMY_CACHE = REPO_ROOT / "packages" / "vision-harness" / "data" / "gbif-taxonomy-cache.json"
OUT_JSON = REPO_ROOT / "apps" / "mobile" / "src" / "assets" / "bioclip-text-embeddings.json"
ONNX_PATH = Path(
    os.environ.get(
        "BIOCLIP_ONNX_PATH",
        str(Path.home() / ".cache" / "app-sinhton-models" / "bioclip_vision_q8.onnx"),
    )
)
EVAL_MANIFEST = Path("/tmp/app-sinhton-eval-cache/eval-manifest.json")

sys.path.insert(0, str(DAEMON_DIR))
import bioclip_daemon as bd  # noqa: E402

CLIP_MEAN = [0.48145466, 0.4578275, 0.40821073]
CLIP_STD = [0.26862954, 0.26130258, 0.27577711]


def load_catalog_via_tsx() -> tuple[list[dict[str, Any]], list[dict[str, Any]]]:
    code = (
        "import { CURATED_CATALOG_ENTRIES, GEAR_ITEMS_SEED } from './packages/core/src/index'; "
        "const entries = CURATED_CATALOG_ENTRIES.filter(e => e.status === 'approved' && !e.isQuarantined); "
        "console.log(JSON.stringify({ entries, gear: GEAR_ITEMS_SEED }));"
    )
    proc = subprocess.run(
        ["npx", "tsx", "-e", code],
        cwd=str(REPO_ROOT),
        check=True,
        capture_output=True,
        text=True,
    )
    lines = [ln for ln in proc.stdout.splitlines() if ln.strip().startswith("{")]
    payload = json.loads(lines[-1])
    return payload["entries"], payload["gear"]


def round_vec(vec: torch.Tensor, digits: int = 5) -> list[float]:
    return [round(float(x), digits) for x in vec.detach().cpu().tolist()]


MOBILE_INDOOR_DESK_DISTRACTORS: list[str] = [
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
]


def encode_texts(model: Any, tokenizer: Any, texts: list[str]) -> torch.Tensor:
    with torch.no_grad():
        tokens = tokenizer(texts)
        feats = model.encode_text(tokens)
        feats = feats / feats.norm(dim=-1, keepdim=True).clamp_min(1e-8)
    return feats.detach().cpu()


def preprocess_image_numpy(img: Image.Image) -> np.ndarray:
    img = ImageOps.exif_transpose(img).convert("RGB")
    w, h = img.size
    if w < h:
        new_w = 224
        new_h = max(224, int(round(h * 224 / w)))
    else:
        new_h = 224
        new_w = max(224, int(round(w * 224 / h)))
    img = img.resize((new_w, new_h), Image.BICUBIC)
    left = (new_w - 224) // 2
    top = (new_h - 224) // 2
    img = img.crop((left, top, left + 224, top + 224))
    arr = np.asarray(img, dtype=np.float32) / 255.0
    mean = np.asarray(CLIP_MEAN, dtype=np.float32)[None, None, :]
    std = np.asarray(CLIP_STD, dtype=np.float32)[None, None, :]
    arr = (arr - mean) / std
    arr = np.transpose(arr, (2, 0, 1))[None, ...]
    return arr.astype(np.float32)


def main() -> None:
    if not ONNX_PATH.is_file():
        raise FileNotFoundError(f"ONNX model missing: {ONNX_PATH}")

    print(f"[export] Inspecting ONNX model: {ONNX_PATH}")
    ort_sess = ort.InferenceSession(str(ONNX_PATH), providers=["CPUExecutionProvider"])
    input_name = ort_sess.get_inputs()[0].name
    output_name = ort_sess.get_outputs()[0].name
    embed_dim = int(ort_sess.get_outputs()[0].shape[-1])
    print(f"[export] ONNX input={input_name} output={output_name} dim={embed_dim}")

    entries, gear_items = load_catalog_via_tsx()
    taxonomy_cache = json.loads(TAXONOMY_CACHE.read_text(encoding="utf-8"))
    bio_entries = [e for e in entries if e.get("entryType") in ("plant", "fungi")]
    mat_entries = [e for e in entries if e.get("entryType") == "natural_material"]
    print(f"[export] Loaded {len(bio_entries)} bio, {len(mat_entries)} material, {len(gear_items)} gear")

    torch.set_grad_enabled(False)
    model, _, preprocess = open_clip.create_model_and_transforms(bd.BIOCLIP_MODEL_ID)
    model.eval()
    tokenizer = open_clip.get_tokenizer(bd.BIOCLIP_MODEL_ID)

    # 1. Biological entries (mean-normalized multi-prompt embeddings matching DualVisionEngine)
    tax_lower = {
        bd.normalize_sci_name(k).lower(): v
        for k, v in taxonomy_cache.items()
        if isinstance(k, str) and isinstance(v, dict)
    }
    bio_records: list[dict[str, Any]] = []
    for entry in bio_entries:
        sci_norm = bd.normalize_sci_name(entry.get("scientificName"))
        tax = taxonomy_cache.get(sci_norm) or tax_lower.get(sci_norm.lower())
        prompts = bd.build_species_prompts(entry, tax)
        embs = encode_texts(model, tokenizer, prompts)
        vec = bd._mean_normalize(embs)
        bio_records.append(
            {
                "id": entry["id"],
                "entryType": entry["entryType"],
                "safetyLabel": entry["safetyLabel"],
                "isProtected": bool(entry.get("isProtected", False)),
                "edibleWhitelist": bool(entry.get("edibleWhitelist", False)),
                "vec": round_vec(vec),
            }
        )

    # 2. Natural materials
    material_records: list[dict[str, Any]] = []
    for entry in mat_entries:
        prompts = bd.build_natural_material_prompts(entry)
        embs = encode_texts(model, tokenizer, prompts)
        vec = bd._mean_normalize(embs)
        material_records.append(
            {
                "id": entry["id"],
                "materialCategorySlug": bd.NATURAL_MATERIAL_SLUG_MAP.get(entry["id"], "unknown_material"),
                "vec": round_vec(vec),
            }
        )

    # 3. Outdoor gear / tools (all 10 canonical gear IDs)
    gear_records: list[dict[str, Any]] = []
    for gear in gear_items:
        gid = str(gear["id"])
        prompts = list(bd.GEAR_ITEM_PROMPTS.get(gid, [f"a photo of camping gear {gear['nameVi']}."]))
        embs = encode_texts(model, tokenizer, prompts)
        vec = bd._mean_normalize(embs)
        gear_records.append(
            {
                "id": gid,
                "vec": round_vec(vec),
            }
        )

    # 4. Open-world fungi sentinel bank & expanded non-plant / office-desk OOD distractor bank
    all_ood_prompts = list(bd.NON_PLANT_DISTRACTOR_PROMPTS) + MOBILE_INDOOR_DESK_DISTRACTORS
    fungi_embs = encode_texts(model, tokenizer, bd.FUNGI_SENTINEL_PROMPTS)
    ood_embs = encode_texts(model, tokenizer, all_ood_prompts)
    print(f"[export] Encoded {fungi_embs.shape[0]} fungi sentinels and {ood_embs.shape[0]} OOD distractors")

    bundle: dict[str, Any] = {
        "schemaVersion": 2,
        "modelId": bd.BIOCLIP_MODEL_ID,
        "onnxFile": "bioclip_vision_q8.onnx",
        "licenseTag": "MIT",
        "inputName": input_name,
        "outputName": output_name,
        "imageSize": 224,
        "embedDim": embed_dim,
        "mean": CLIP_MEAN,
        "std": CLIP_STD,
        "calibration": {
            "speciesTemperature": bd.CALIBRATION["species_temperature"],
            "fungiAbsFloor": 0.245,
            "fungiListedFloor": 0.305,
            "fungiMeanFloor": 0.200,
            "fungiMarginOverPlant": 0.025,
            "fungiMarginOverOod": 0.015,
            "fungiTopKMean": int(bd.CALIBRATION["fungi_top_k_mean"]),
            "oodPlantCosineFloor": 0.205,
            "oodDistractorMargin": 0.004,
            "oodDistractorProbFloor": 0.42,
            "oodDistractorProbHard": 0.62,
            "oodFlatStdFloor": bd.CALIBRATION["ood_flat_std_floor"],
            "oodNoiseAdjDiffCeil": bd.CALIBRATION["ood_noise_adj_diff_ceil"],
            "oodNoiseStdRatioCeil": bd.CALIBRATION["ood_noise_std_ratio_ceil"],
            "oodNoiseRgbCorrCeil": bd.CALIBRATION["ood_noise_rgb_corr_ceil"],
            "materialTemperature": 0.015,
            "materialCosineFloor": 0.190,
            "materialDistractorMargin": 0.008,
            "materialFungiAbsFloor": 0.255,
            "materialFungiMeanFloor": 0.220,
            "gearTemperature": 0.016,
            "gearCosineFloor": 0.185,
            "gearDistractorMargin": 0.010,
            "gearFungiAbsFloor": 0.260,
            "gearFungiMeanFloor": 0.225,
        },
        "entries": bio_records,
        "materials": material_records,
        "gear": gear_records,
        "fungiSentinels": [round_vec(fungi_embs[i]) for i in range(fungi_embs.shape[0])],
        "oodDistractors": [round_vec(ood_embs[i]) for i in range(ood_embs.shape[0])],
    }

    OUT_JSON.parent.mkdir(parents=True, exist_ok=True)
    OUT_JSON.write_text(json.dumps(bundle, separators=(",", ":")), encoding="utf-8")
    size_kb = OUT_JSON.stat().st_size / 1024
    print(f"[export] Wrote {OUT_JSON} ({size_kb:.1f} KiB)")

    # 5. Parity verification: PyTorch BioCLIP vs quantized ONNX int8
    test_images: list[tuple[str, str, Image.Image]] = []
    if EVAL_MANIFEST.is_file():
        manifest = json.loads(EVAL_MANIFEST.read_text(encoding="utf-8"))
        # Support both list-based and dict-based (`entries: { id: [...] }`) manifest shapes
        bio_list: list[dict[str, Any]] = manifest.get("images") or manifest.get("biologicalImages") or []
        if not bio_list and isinstance(manifest.get("entries"), dict):
            for recs in manifest["entries"].values():
                if isinstance(recs, list) and recs:
                    bio_list.append(recs[0])
        seen_ids: set[str] = set()
        for item in bio_list:
            eid = item.get("entryId", "")
            path = item.get("localPath") or item.get("imagePath") or ""
            if eid and path and Path(path).is_file() and eid not in seen_ids:
                seen_ids.add(eid)
                test_images.append((eid, "bio", Image.open(path)))
            if len(test_images) >= 12:
                break

    if not test_images:
        arr = np.zeros((224, 224, 3), dtype=np.uint8)
        arr[:, :, 1] = 160
        test_images.append(("synthetic_green", "synthetic", Image.fromarray(arr)))

    bio_mat = np.asarray([r["vec"] for r in bio_records], dtype=np.float32)
    fungi_mat = np.asarray(bundle["fungiSentinels"], dtype=np.float32)
    cos_sims: list[float] = []
    fungi_checked = 0
    fungi_blocked = 0
    plant_top1_match = 0

    for label, kind, pil_img in test_images:
        pt_in = preprocess(ImageOps.exif_transpose(pil_img).convert("RGB")).unsqueeze(0)
        with torch.no_grad():
            pt_emb = model.encode_image(pt_in)
            pt_emb = (pt_emb / pt_emb.norm(dim=-1, keepdim=True)).cpu().numpy()[0]

        onnx_in = preprocess_image_numpy(pil_img)
        onnx_out = ort_sess.run([output_name], {input_name: onnx_in})[0][0]
        onnx_norm = np.linalg.norm(onnx_out) + 1e-8
        onnx_emb = onnx_out / onnx_norm

        parity = float(np.dot(pt_emb, onnx_emb))
        cos_sims.append(parity)

        sims = bio_mat @ onnx_emb
        top_idx = int(np.argmax(sims))
        top_id = bio_records[top_idx]["id"]
        top_type = bio_records[top_idx]["entryType"]
        f_sims = np.sort(fungi_mat @ onnx_emb)[::-1]
        is_fungi = (
            float(f_sims[0]) >= bundle["calibration"]["fungiAbsFloor"]
            and float(np.mean(f_sims[:3])) >= bundle["calibration"]["fungiMeanFloor"]
            and float(f_sims[0]) >= float(np.max(sims)) + bundle["calibration"]["fungiMarginOverPlant"]
        )
        if kind == "bio":
            if top_id == label or (is_fungi and top_type == "fungi"):
                plant_top1_match += 1
            if "amanita" in label or "chlorophyllum" in label or "ganoderma" in label or "schizophyllum" in label:
                fungi_checked += 1
                if is_fungi:
                    fungi_blocked += 1
        print(f"[parity] {label:28s} | pt-vs-onnx cos={parity:.4f} | onnx_top1={top_id} ({sims[top_idx]:.3f}) | fungi={is_fungi}")

    avg_parity = float(np.mean(cos_sims))
    print(f"[parity] MEAN PyTorch-vs-ONNX cosine similarity: {avg_parity:.4f} across {len(cos_sims)} images (top1={plant_top1_match}/{len(test_images)}, fungi={fungi_blocked}/{fungi_checked})")
    if avg_parity < 0.90:
        print("[parity] WARNING: unexpectedly low PyTorch-vs-ONNX similarity!", file=sys.stderr)
        sys.exit(1)


if __name__ == "__main__":
    main()
