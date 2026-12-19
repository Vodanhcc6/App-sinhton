---
name: project-context
description: Bối cảnh, quy tắc an toàn và quy ước dữ liệu của App-sinhton (React Native / Expo, nhận diện & chế tạo thực địa; Phase 1 online scalable → Phase 2 offline model harness). Dùng khi bắt đầu bất kỳ tác vụ nào trong repo, đặc biệt khi thiết kế schema, thêm công thức/loài hoặc viết logic khớp/xếp hạng.
---
# App-sinhton — project context

1. Đọc `AGENTS.md`, `docs/CONTEXT.md`, `docs/REVIEW.md` (và `docs/TECH_EVALUATION.md` nếu liên quan kiến trúc/stack).
2. Stack đã chốt: **React Native (Expo)** (hệ sinh thái JS/TS). Chưa khởi tạo mã nguồn — cần xác nhận JS vs TS và bố cục thư mục trước khi scaffold.
3. Lộ trình 2 giai đoạn: **Phase 1 (Demo đồ án)** scale online không giới hạn cứng catalog → **Phase 2** tích hợp **model harness chuyên dụng** & gói dữ liệu vùng offline. Tách repository/vision adapter để tái sử dụng logic khớp tag.
4. Quy tắc an toàn bất biến: LLM không tự sinh công thức/độc tính; chỉ dữ liệu `approved`; chặn nấm hoang dã; cảnh báo loài dễ nhầm/bảo tồn. Khi chưa có chuyên gia, bản ghi Demo phải đối chiếu ≥ 2 nguồn (`review_level = peer_reviewed`) kèm disclaimer học thuật.
5. Tag ID ASCII `snake_case` ánh xạ theo `(species, part, state)`; gắn `license_tag` trên nguồn dữ liệu để sẵn sàng thương mại hoá khi có trợ cấp.
6. Làm trên branch, mở PR; ghi quyết định mới vào "Nhật ký quyết định" trong `docs/CONTEXT.md`.
