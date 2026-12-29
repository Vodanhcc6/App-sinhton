#!/usr/bin/env bash
set -euo pipefail

MODEL_DIR="${HOME}/.cache/app-sinhton-models"
MODEL_PATH="${MODEL_DIR}/bioclip_vision_q8.onnx"
MODEL_URL="https://huggingface.co/TomHarteveld/bioclip-vision-onnx/resolve/main/onnx/vision_model_quantized.onnx"
MIN_BYTES=80000000

mkdir -p "${MODEL_DIR}"

if [[ -f "${MODEL_PATH}" ]]; then
  ACTUAL_BYTES=$(wc -c < "${MODEL_PATH}")
  if (( ACTUAL_BYTES >= MIN_BYTES )); then
    echo "[download-bioclip-onnx] Cached model ready: ${MODEL_PATH} (${ACTUAL_BYTES} bytes)"
    exit 0
  fi
  echo "[download-bioclip-onnx] Partial file detected (${ACTUAL_BYTES} bytes), re-downloading..."
  rm -f "${MODEL_PATH}"
fi

echo "[download-bioclip-onnx] Downloading quantized BioCLIP vision encoder (MIT, ~89 MB)..."
curl -fL --retry 3 --retry-delay 2 -o "${MODEL_PATH}.tmp" "${MODEL_URL}"
ACTUAL_BYTES=$(wc -c < "${MODEL_PATH}.tmp")
if (( ACTUAL_BYTES < MIN_BYTES )); then
  echo "[download-bioclip-onnx] ERROR: downloaded file too small (${ACTUAL_BYTES} bytes)" >&2
  rm -f "${MODEL_PATH}.tmp"
  exit 1
fi
mv "${MODEL_PATH}.tmp" "${MODEL_PATH}"
echo "[download-bioclip-onnx] Done: ${MODEL_PATH} (${ACTUAL_BYTES} bytes)"
