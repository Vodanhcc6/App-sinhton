# `supabase/` — Backend Phase 1 (Postgres 15 + RLS + Seed + Edge Functions)

Thư mục quản lý hạ tầng backend online-first cho **Phase 1 (Demo đồ án môn học)**.

## Cấu trúc thư mục
```text
supabase/
├── config.toml                                 # Cấu hình dự án cục bộ cho Supabase CLI
├── README.md                                   # Tài liệu này
├── migrations/
│   └── 0001_initial_schema_and_rls.sql         # DDL 9 ENUM + 11 bảng + CHECK an toàn + Index + RLS
├── scripts/
│   └── generate-sql-seeds.ts                   # Sinh seed SQL xác định từ @app-sinhton/core (`npm run seed:sql`)
├── seed/
│   ├── 0001_curated_dictionary.sql             # 16 tags, 16 i18n vi, 10 gear, 82 catalog_entries (79 approved / 3 draft), 124 part-state-tag
│   └── 0002_curated_recipes_and_availability.sql # 46 công thức (36 bushcraft / 10 culinary) + 464 dòng phân bố 6 vùng
└── functions/
    └── scan-identify/                          # Edge Function proxy: POST /functions/v1/scan-identify
```

## Khởi tạo schema & đồng bộ dữ liệu seed
1. **Sinh lại SQL seed sau khi sửa `packages/core/src/data/*.ts`:**
   ```bash
   npm run seed:audit   # Kiểm tra toàn bộ quy tắc an toàn 1–7 trước khi xuất
   npm run seed:sql     # Sinh lại 0001_curated_dictionary.sql & 0002_curated_recipes_and_availability.sql
   npm run lint         # Xác nhận RLS + parity ID giữa TypeScript và SQL seed
   ```
   Cả hai file SQL seed đều dùng `INSERT ... ON CONFLICT ... DO UPDATE` trong transaction (`BEGIN; ... COMMIT;`), an toàn khi chạy lại nhiều lần.

2. **Áp dụng lên Supabase cục bộ (Supabase CLI):**
   ```bash
   supabase start
   supabase db reset    # Tự chạy migrations/0001_initial_schema_and_rls.sql rồi nạp seed/*.sql
   ```
   Hoặc chạy tay trên Postgres 15+ bất kỳ theo đúng thứ tự:
   ```bash
   psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f supabase/migrations/0001_initial_schema_and_rls.sql
   psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f supabase/seed/0001_curated_dictionary.sql
   psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f supabase/seed/0002_curated_recipes_and_availability.sql
   ```

## Quy tắc an toàn & bảo mật bắt buộc
1. **RLS chỉ đọc dữ liệu đã duyệt (Rule 1):** Cả 11 bảng đều bật `ENABLE ROW LEVEL SECURITY`. Vai trò `anon` và `authenticated` chỉ được `SELECT` các bản ghi `catalog_entries` và `recipes` (cùng bảng nối của chúng) khi `status = 'approved' AND is_quarantined = false`.
2. **Bảo vệ `scan_cache` và `misidentification_reports`:** `scan_cache` cố ý không mở policy cho `anon`/`authenticated` (chỉ `service_role` từ Edge Function truy cập). `misidentification_reports` chỉ cho phép `INSERT` với `triage_status = 'open'`.
3. **Ẩn toàn bộ API key bên thứ ba:** Khóa `PLANTNET_API_KEY`, `PLANT_ID_API_KEY`, `GEMINI_API_KEY`, `HF_TOKEN`, `SUPABASE_SERVICE_ROLE_KEY` chỉ lưu ở server secrets (không dùng tiền tố `EXPO_PUBLIC_`):
   ```bash
   supabase secrets set PLANTNET_API_KEY=... PLANT_ID_API_KEY=... GEMINI_API_KEY=...
   ```
4. **Ràng buộc `CHECK` mức CSDL:** `chk_fungi_hard_block` chặn nấm hoang dã vào whitelist ăn uống; `chk_edible_whitelist_strict` chỉ cho phép `entry_type = 'plant' AND safety_label = 'safe_whitelist'`; `chk_protected_not_edible` và `chk_protected_note_required` bảo vệ loài Sách Đỏ; `chk_entry_approval_governance` và `chk_recipe_approval_governance` ép `>= 2` nguồn kiểm chứng cho bản ghi `approved`; `chk_food_spice_checklist_min` ép `>= 3` bước xác minh cho công thức `food_spice` và `high` risk.
5. **Tham chiếu kiến trúc:** Xem [`docs/specs/00-monorepo-and-core-schema.md`](../docs/specs/00-monorepo-and-core-schema.md).
