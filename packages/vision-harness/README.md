# `@app-sinhton/vision-harness`

Bộ máy nhận diện hình ảnh cục bộ **Dual-Backbone** giấy phép **MIT** chạy trên CPU làm **local evaluation harness** cho Phase 1 và tiền đề cho **Model Harness on-device** ở Phase 2:
1. **`hf-hub:imageomics/bioclip` (ViT-B/16, MIT)** — nhánh sinh học (`plant` / `fungi`) và Open-World Wild Fungi Sentinel.
2. **`ViT-B-32 / laion2b_s34b_b79k` (OpenCLIP, MIT)** — nhánh vật liệu tự nhiên (`organHint = 'whole_material'`) và đồ dùng trại (`organHint = 'gear_tool'`).

## Kiến trúc
- **`scripts/setup-bioclip.sh`**: Script idempotent khởi tạo virtualenv `/home/antigravity/.venvs/bioclip`, cài `torch` & `torchvision` bản CPU-only, `open_clip_torch`, `pillow`, `huggingface_hub`.
- **`python/bioclip_daemon.py`**: Daemon suy luận nạp 1 lần cả 2 backbone trên CPU (`torch.set_grad_enabled(False)`, `< 2 GiB` RAM):
  - Chế độ HTTP: `--serve 8765` (`127.0.0.1:8765` với `GET /health`, `POST /reload` nhận `entries` + `gearItems` + `calibration`, `POST /classify` nhận `imageBase64` + `organHint`).
  - Chế độ fallback: `--stdio` (JSONL qua stdin/stdout).
  - **Miền 1 — Sinh học (`organHint` trống hoặc cơ quan cây):** BioCLIP độc lập trên chỉ `plant` + `fungi` đã duyệt (tách biệt hoàn toàn khỏi `natural_material`), cache phân loại GBIF **70 loài** (`data/gbif-taxonomy-cache.json`), 24-prompt Open-World Fungi Sentinel, 37-prompt distractor & bộ lọc ảnh phẳng/nhiễu trắng đẳng hướng.
  - **Miền 2 — Vật liệu tự nhiên (`organHint = 'whole_material'`):** Ensemble OpenCLIP (`0.85`) + BioCLIP (`0.15`) cho 8 mục `natural_material` chuẩn + ánh xạ closed-enum `MaterialCategorySlug` + đồng thuận OpenCLIP/BioCLIP chặn nấm thật mà không chặn nhầm đá/sỏi/nhựa/củi.
  - **Miền 3 — Đồ dùng trại (`organHint = 'gear_tool'`):** OpenCLIP multi-prompt ensemble cho cả 10 `CANONICAL_GEAR_IDS` + OOD distractor gate + fungi safety check.
- **`src/bioclip-vision-adapter.ts`**: Lớp `BioClipVisionAdapter` thực thi `VisionRecognitionPort` của `@app-sinhton/core`, kiểm tra `assertExifStripped()` và chuyển toàn bộ điểm thô qua `evaluateScanSafetyGates()`.
- **`data/prototype-manifest.json`**: Danh sách minh bạch mọi ảnh mẫu tham chiếu (hiện `0` prototype — pure zero-shot, `0` data leakage).

## Lệnh nhanh
```bash
# 1. Cài môi trường Python CPU-only (idempotent)
bash packages/vision-harness/scripts/setup-bioclip.sh

# 2. Chạy daemon dual-backbone HTTP cục bộ
/home/antigravity/.venvs/bioclip/bin/python3 packages/vision-harness/python/bioclip_daemon.py --serve 8765

# 3. Kiểm tra health
curl -s http://127.0.0.1:8765/health
```

## Giới hạn & An toàn
- Daemon chỉ xuất điểm tương đồng thô; không sinh công thức, nhãn độc tính hay lời khuyên ăn uống.
- Mọi ngưỡng tin cậy (`0.45 / 0.65 / 0.85`), chặn nấm (`blocked_fungi`), cảnh báo loài bảo vệ (`"Không thu hái"`), và kiểm soát `status === 'approved'` đều do `@app-sinhton/core` thực thi.
- Không commit trọng số model (`.bin`, `.safetensors`), venv (`.venvs/`), hoặc ảnh cache vào git.
