---
name: project-context
description: Bối cảnh, quy tắc an toàn và quy ước dữ liệu của App-sinhton (React Native / Expo + TypeScript monorepo, nhận diện & chế tạo thực địa; Phase 1 online scalable → Phase 2 offline model harness). Dùng khi bắt đầu bất kỳ tác vụ nào trong repo, đặc biệt khi thiết kế schema, thêm công thức/loài hoặc viết logic khớp/xếp hạng.
---
# App-sinhton — project context

1. Đọc `AGENTS.md`, `docs/CONTEXT.md`, `docs/specs/00-monorepo-and-core-schema.md` (và các spec liên quan `docs/specs/01`–`07`), `docs/REVIEW.md` (và `docs/TECH_EVALUATION.md` nếu liên quan kiến trúc/stack).
2. Stack & bố cục đã chốt: **React Native (Expo) + TypeScript (strict)** trong **npm workspaces monorepo**:
   - `apps/mobile/` (`@app-sinhton/mobile`)
   - `packages/core/` (`@app-sinhton/core` — pure TS types, ports, matching engine, 7 safety gates, `blurCoordinatesToGrid`)
   - `supabase/` (Postgres 15 + RLS, seed, Edge Functions `scan-identify`)
   - `docs/specs/` (đặc tả mô-đun `00`–`07`)
3. Lộ trình 2 giai đoạn: **Phase 1 (Demo đồ án)** scale online không giới hạn cứng catalog → **Phase 2** tích hợp **model harness chuyên dụng** (`VisionRecognitionPort`) & gói `.sqlite` vùng offline (`CatalogRepository`, `version` + `sha256_checksum`).
4. Quy tắc an toàn bất biến (7 rules): LLM không tự sinh công thức/độc tính; chỉ dữ liệu `approved` & không `quarantined`; ngưỡng vision `0.45 / 0.65 / 0.85`; chặn nấm hoang dã (`blocked_fungi`); loài bảo tồn `is_protected` cảnh báo "Không thu hái" & loại khỏi active tag; công thức `high`/food thiếu `is_safety_critical` không vào `NEAR_MATCH`; Demo `approved` đối chiếu ≥ 2 nguồn (`review_level = peer_reviewed`) kèm disclaimer học thuật & `112`.
5. Tag/Gear/Entity ID bắt buộc ASCII `snake_case` (`^[a-z0-9]+(_[a-z0-9]+)*$`) ánh xạ theo `(entry_id, part, state)`; gắn `license_tag` trên nguồn dữ liệu để sẵn sàng thương mại hoá khi có trợ cấp.
6. Làm trên branch, mở PR; chạy `npm run typecheck` (+ `lint`/`test` khi triển khai); ghi quyết định mới vào "Nhật ký quyết định" trong `docs/CONTEXT.md`.
