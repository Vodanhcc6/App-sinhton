# `@app-sinhton/mobile`

Ứng dụng di động **React Native (Expo) + TypeScript** của dự án App-sinhton.

> **Trạng thái hiện tại:** Đã tách workspace, metadata Expo tối thiểu (`app.json`) và liên kết kiểu dữ liệu từ `@app-sinhton/core`. Chưa cài runtime `expo`/`react-native` và chưa khởi tạo màn hình — sẽ thực hiện trong PR triển khai mã nguồn tiếp theo.

## Cấu trúc thư mục dự kiến
```text
apps/mobile/
├── app.json              # Metadata Expo tối thiểu
├── package.json          # Phụ thuộc @app-sinhton/core
├── tsconfig.json
├── app/                  # (Dự kiến) Expo Router: 5 tab chính (Quét / Gợi ý / Túi đồ / Bản đồ / Từ điển)
└── src/
    ├── index.ts          # Entry placeholder hiện tại
    ├── adapters/         # (Dự kiến) SupabaseCatalogRepository, EdgeProxyVisionAdapter; Phase 2: SQLite & Model Harness
    ├── components/       # (Dự kiến) Thẻ cảnh báo an toàn, Lookalike Card, Checklist 3 bước
    ├── store/            # (Dự kiến) Quản lý trạng thái Túi đồ, Phiên chuyến đi, Lịch sử quét
    └── theme/            # (Dự kiến) High-Contrast Daylight & OLED Dark (>= 7:1)
```

## Quy ước bảo mật
- Chỉ sử dụng biến môi trường bắt đầu bằng `EXPO_PUBLIC_` (`EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_ANON_KEY`).
- **Tuyệt đối không** nhúng `PLANTNET_API_KEY`, `PLANT_ID_API_KEY`, `GEMINI_API_KEY` hay `SUPABASE_SERVICE_ROLE_KEY` vào mã nguồn mobile.
- Luôn hiển thị cảnh báo loài dễ nhầm, disclaimer học thuật và số khẩn cấp `112`.
