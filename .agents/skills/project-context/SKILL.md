---
name: project-context
description: Bối cảnh, quy tắc an toàn và quy ước dữ liệu của App-sinhton (app mobile nhận diện & chế tạo thực địa, offline-first). Dùng khi bắt đầu bất kỳ tác vụ nào trong repo, đặc biệt khi chọn công nghệ, thiết kế schema, thêm công thức/loài hoặc viết logic khớp/xếp hạng.
---
# App-sinhton — project context

1. Đọc `AGENTS.md`, `docs/CONTEXT.md`, `docs/REVIEW.md` (và `docs/TECH_EVALUATION.md` nếu liên quan công nghệ).
2. Quy tắc an toàn trong `AGENTS.md` là bất biến: LLM không tự sinh công thức/độc tính; chỉ dữ liệu `approved`.
3. Tag ID ASCII snake_case; ánh xạ theo (species, part, state).
4. Framework chưa chốt → không tự khởi tạo project.
5. Làm trên branch, mở PR; ghi quyết định vào nhật ký trong `docs/CONTEXT.md`.
