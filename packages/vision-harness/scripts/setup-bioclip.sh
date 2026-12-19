#!/usr/bin/env bash
set -euo pipefail

# Idempotent CPU-only BioCLIP environment bootstrap script for App-sinhton.
# Installs PyTorch CPU wheels, open_clip_torch, Pillow, and HuggingFace Hub into
# /home/antigravity/.venvs/bioclip and pre-caches hf-hub:imageomics/bioclip (MIT).

VENV_DIR="${BIOCLIP_VENV_DIR:-/home/antigravity/.venvs/bioclip}"
MODEL_ID="${BIOCLIP_MODEL_ID:-hf-hub:imageomics/bioclip}"

echo "[setup-bioclip] Using venv directory: ${VENV_DIR}"

if [[ ! -d "${VENV_DIR}" ]]; then
  echo "[setup-bioclip] Creating virtual environment..."
  python3 -m venv "${VENV_DIR}"
fi

PYTHON_BIN="${VENV_DIR}/bin/python"
PIP_BIN="${VENV_DIR}/bin/pip"

echo "[setup-bioclip] Ensuring pip is up to date..."
"${PYTHON_BIN}" -m pip install --quiet --upgrade pip

echo "[setup-bioclip] Installing CPU-only PyTorch and BioCLIP dependencies..."
if ! "${PYTHON_BIN}" -c "import torch, torchvision, open_clip, PIL, huggingface_hub" >/dev/null 2>&1; then
  "${PIP_BIN}" install --quiet --no-input \
    --index-url https://download.pytorch.org/whl/cpu \
    torch torchvision
  "${PIP_BIN}" install --quiet --no-input \
    open_clip_torch pillow huggingface_hub
else
  echo "[setup-bioclip] Python packages already installed."
fi

echo "[setup-bioclip] Verifying imports and pre-downloading ${MODEL_ID}..."
MODEL_ID="${MODEL_ID}" "${PYTHON_BIN}" - <<'PY'
import os
import torch
import open_clip

model_id = os.environ["MODEL_ID"]
print(f"[setup-bioclip] torch={torch.__version__}, cuda_available={torch.cuda.is_available()}")
torch.set_grad_enabled(False)
model, _, preprocess = open_clip.create_model_and_transforms(model_id)
tokenizer = open_clip.get_tokenizer(model_id)
model.eval()
tokens = tokenizer(["a photo of a plant"])
with torch.no_grad():
    feat = model.encode_text(tokens)
print(f"[setup-bioclip] Loaded {model_id} successfully; text feature shape={tuple(feat.shape)}")
PY

echo "[setup-bioclip] Ready."
