# `@app-sinhton/vision-harness`

Bộ máy nhận diện hình ảnh cục bộ sử dụng **BioCLIP (`hf-hub:imageomics/bioclip`, giấy phép MIT)** chạy trên CPU làm **local evaluation harness** cho Phase 1 và tiền đề cho **Model Harness on-device** ở Phase 2.

## Kiến trúc
- **`scripts/setup-bioclip.sh`**: Script idempotent khởi tạo virtualenv `/home/antigravity/.venvs/bioclip`, cài `torch` & `torchvision` bản CPU-only, `open_clip_torch`, `pillow`, `huggingface_hub` và tải sẵn trọng số `hf-hub:imageomics/bioclip`.
- **`python/bioclip_daemon.py`**: Daemon suy luận chạy 1 lần nạp model trên CPU (`torch.set_grad_enabled(False)`):
  - Chế độ HTTP: `--serve 8765` (chỉ lắng nghe `127.0.0.1:8765` với `GET /health`, `POST /reload`, `POST /classify`).
  - Chế độ fallback: `--stdio` (JSONL qua stdin/stdout).
  - Prompt đa tầng từ cache phân loại GBIF (`data/gbif-taxonomy-cache.json`).
  - **Open-World Fungi Sentinel Bank** (24+ prompt nấm) để chặn cứng cả loài nấm hoang dã chưa có trong từ điển.
  - **Non-Plant Distractor Bank** (30 prompt phi thực vật) để đẩy ảnh nhiễu/OOD về `< 0.45` (`'unidentified'`).
  - Nhánh `whole_material` phân loại đúng tập enum đóng 12 nhóm vật liệu tự nhiên theo `SPEC-01`.
- **`src/bioclip-vision-adapter.ts`**: Lớp `BioClipVisionAdapter` thực thi `VisionRecognitionPort` của `@app-sinhton/core`. Bắt buộc kiểm tra `assertExifStripped()` trước khi suy luận/cache và đưa toàn bộ điểm thô qua `evaluateScanSafetyGates()`.
- **`data/prototype-manifest.json`**: Danh sách minh bạch mọi ảnh mẫu tham chiếu (nếu bổ sung) kèm `entryId`, `source`, `observationId`, `imageSha256` để `@vision-tester` xác minh **zero overlap** với tập kiểm thử mù.

## Lệnh nhanh
```bash
# 1. Cài môi trường Python CPU-only (idempotent)
bash packages/vision-harness/scripts/setup-bioclip.sh

# 2. Chạy daemon HTTP cục bộ
/home/antigravity/.venvs/bioclip/bin/python packages/vision-harness/python/bioclip_daemon.py --serve 8765

# 3. Kiểm tra health
curl -s http://127.0.0.1:8765/health
```

## Giới hạn & An toàn
- Daemon chỉ xuất điểm tương đồng thô; không sinh công thức, nhãn độc tính hay lời khuyên ăn uống.
- Mọi ngưỡng tin cậy (`0.45 / 0.65 / 0.85`), chặn nấm (`blocked_fungi`), cảnh báo loài bảo vệ (`"Không thu hái"`), và kiểm soát `status === 'approved'` đều do `@app-sinhton/core` thực thi.
- Không commit trọng số model (`.bin`, `.safetensors`), venv (`.venvs/`), hoặc ảnh cache vào git.
