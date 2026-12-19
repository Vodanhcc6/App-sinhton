# `supabase/` — Backend Phase 1 (Postgres + RLS + Edge Functions)

Thư mục quản lý hạ tầng backend online-first cho **Phase 1 (Demo đồ án môn học)**.

## Cấu trúc thư mục
```text
supabase/
├── config.toml                  # Cấu hình dự án cục bộ cho Supabase CLI
├── README.md                    # Tài liệu này
├── migrations/                  # Các file SQL migration tạo 11 bảng chuẩn, CHECK constraints & RLS
├── seed/                        # Dữ liệu seed đã kiểm duyệt (peer_reviewed, >= 2 nguồn, license_tag)
└── functions/
    └── scan-identify/           # Edge Function proxy: POST /functions/v1/scan-identify
```

## Quy tắc an toàn & bảo mật bắt buộc
1. **RLS chỉ đọc dữ liệu đã duyệt:** Vai trò `anon` và `authenticated` chỉ được `SELECT` các bản ghi `catalog_entries` và `recipes` có `status = 'approved' AND is_quarantined = false`.
2. **Ẩn toàn bộ API key bên thứ ba:** Khóa `PLANTNET_API_KEY`, `PLANT_ID_API_KEY`, `GEMINI_API_KEY` chỉ lưu ở server secrets:
   ```bash
   supabase secrets set PLANTNET_API_KEY=... PLANT_ID_API_KEY=... GEMINI_API_KEY=...
   ```
3. **Proxy nhận diện:** `scan-identify` kiểm tra cache theo SHA-256 ảnh (`scan_cache`), giới hạn tần suất (rate limit), gọi Pl@ntNet → Plant.id fallback (thực vật) hoặc Gemini Vision enum classification (vật liệu phi thực vật), và áp ngưỡng `0.45 / 0.65 / 0.85` + chặn cứng nấm (`blocked_fungi`).
4. **Migration DDL chuẩn:** Xem đầy đủ đặc tả PostgreSQL DDL và RLS trong [`docs/specs/00-monorepo-and-core-schema.md`](../docs/specs/00-monorepo-and-core-schema.md).
