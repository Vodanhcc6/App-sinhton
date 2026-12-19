# `@app-sinhton/core`

Gói lõi nghiệp vụ **TypeScript thuần** (không phụ thuộc React Native, Expo, Supabase SDK hay SQLite) dùng chung cho cả Phase 1 (online-first Demo) và Phase 2 (offline `.sqlite` + Model Harness chuyên dụng).

## Vai trò chính
- Định nghĩa các kiểu dữ liệu & enum chuẩn khớp 100% với schema PostgreSQL (`docs/specs/00-monorepo-and-core-schema.md`).
- Khai báo các **port interface** tách biệt hạ tầng:
  - `CatalogRepository`: Phase 1 dùng `SupabaseCatalogRepository` (+ cache cục bộ), Phase 2 cắm `SqliteRegionalPackRepository`.
  - `VisionRecognitionPort`: Phase 1 dùng `EdgeProxyVisionAdapter` (`POST /functions/v1/scan-identify`), Phase 2 cắm `ModelHarnessVisionAdapter` on-device.
- Hằng số an toàn, ngưỡng độ tin cậy (`0.45 / 0.65 / 0.85`), trọng số xếp hạng (`0.60 / 0.30 / 0.10`), ngưỡng sẵn có vùng (`0.40`), và bước lưới làm mờ GPS (`0.25°`).

## Cấu trúc mô-đun dự kiến
```text
packages/core/
├── package.json
├── tsconfig.json
├── README.md
└── src/
    ├── index.ts          # Barrel exports (types, enums, constants, ports)
    ├── safety.ts         # (Triển khai tiếp theo) 7 Safety Gates
    ├── matching.ts       # (Triển khai tiếp theo) Tag-based Matching & Readiness Ranking
    └── geo.ts            # (Triển khai tiếp theo) blurCoordinatesToGrid(lat, lon, 0.25)
```

## Tài liệu tham chiếu
- [Kiến trúc & Schema gốc](../../docs/specs/00-monorepo-and-core-schema.md)
- [Động cơ công thức](../../docs/specs/04-crafting-and-recipe-engine.md)
- [Quản trị an toàn & kiểm duyệt](../../docs/specs/06-safety-governance-and-curation.md)
