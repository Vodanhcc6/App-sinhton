# Đặc tả Chức năng 05: Từ điển Bách khoa Thực địa, Hồ sơ Loài/Vật liệu & Kiến thức Nền tảng

| Thuộc tính | Giá trị |
| :--- | :--- |
| **Mã tài liệu** | `SPEC-05` |
| **Phiên bản** | `1.0.0` (2026-12-19) |
| **Trạng thái** | Bản đặc tả chuẩn (Baseline cho Phase 1 & lộ trình Phase 2) |
| **Phân hệ chính** | `apps/mobile/` (`@app-sinhton/mobile`), `packages/core/` (`@app-sinhton/core`), `supabase/` |
| **Bảng DB liên quan** | `catalog_entries`, `entry_part_state_tags`, `material_tags`, `material_tag_i18n`, `entry_region_availability`, `recipes`, `recipe_required_tags`, `misidentification_reports` |
| **Port / Adapter** | `CatalogRepository` (đọc online qua Supabase ở Phase 1, đọc `.sqlite` gói vùng ở Phase 2) |
| **Tài liệu liên quan** | [00](00-monorepo-and-core-schema.md), [01](01-plant-and-material-identification.md), [02](02-flora-distribution-and-map.md), [03](03-gear-and-material-inventory.md), [04](04-crafting-and-recipe-engine.md), [06](06-safety-governance-and-curation.md), [07](07-offline-harness-ux-and-ci.md) |

---

## 1. Tổng quan, Mục tiêu & Phạm vi (Phase 1 → Phase 2)

### 1.1. Mục tiêu sản phẩm
Phân hệ **Từ điển Bách khoa Thực địa, Hồ sơ Loài/Vật liệu & Kiến thức Nền tảng** là trung tâm tri thức kiểm chứng của **App-sinhton**. Theo định hướng *Utility-first* (không gamification sưu tầm kiểu game bắt thú), phân hệ này phục vụ 4 nhu cầu cốt lõi ngoài thực địa:

1. **Xác minh sâu sau khi quét (`01`):** Cung cấp hồ sơ đầy đủ, thư viện ảnh đa bộ phận, bảng đặc điểm nhận dạng và **Thẻ So sánh Loài dễ nhầm** trước khi người dùng xác nhận thêm bất kỳ vật liệu nào vào túi đồ (`03`).
2. **Tra cứu không dùng camera:** Hỗ trợ **Tìm kiếm tiếng Việt không dấu/có dấu** (bao gồm bí danh vùng miền) và **Khóa nhận dạng hình thái (`Visual Key`)** kết hợp lọc theo `Material Tag` khi camera mờ, thiếu sáng, hết pin hoặc mất mạng.
3. **Minh bạch học thuật & pháp lý:** Hiển thị công khai `sources` (≥ 2 nguồn uy tín), mức độ kiểm duyệt (`review_level`), người duyệt, ngày duyệt, `license_tag`, cảnh báo loài bảo tồn (`is_protected`) và tuyên bố miễn trừ trách nhiệm.
4. **Cẩm nang an toàn nền tảng & Khẩn cấp:** Cung cấp nguyên tắc *Leave No Trace*, hướng dẫn an toàn cốt lõi và tổng đài cứu nạn **112** (luôn truy cập được ngay cả khi mất mạng ở cả Phase 1 và Phase 2).

### 1.2. Phạm vi theo lộ trình 2 giai đoạn

| Hạng mục | Phase 1 — Demo đồ án (Online-first scalable) | Phase 2 — Sau Demo (Offline Pack & Model Harness) |
| :--- | :--- | :--- |
| **Nguồn danh mục (`CatalogRepository`)** | Supabase Postgres (RLS ép `status = 'approved'`), không giới hạn cứng 50 loài; cache nhẹ cục bộ các hồ sơ đã xem gần đây (`AsyncStorage` / bộ nhớ đệm phiên). | Đọc trực tiếp từ gói vùng `.sqlite` cục bộ (`version` + `sha256_checksum`), đồng bộ delta khi có mạng. |
| **Thư viện ảnh đa bộ phận** | Tải ảnh qua HTTPS từ CDN/storage đã gắn attribution & `license_tag`; hiển thị placeholder mô tả nếu mất mạng. | Đóng gói thumbnail nén (WebP) trong gói vùng; ảnh độ phân giải cao tải theo yêu cầu khi online. |
| **Tìm kiếm tiếng Việt & Visual Key** | Truy vấn Postgres (`unaccent` + `pg_trgm` GIN index) qua `CatalogRepository.searchCatalog()`. | Truy vấn SQLite FTS5 (`unicode61 remove_diacritics 2`) + cột `search_tokens_ascii` trên cùng interface `CatalogRepository`. |
| **Kiến thức nền tảng & Hotline `112`** | **Nhúng tĩnh sẵn trong app bundle** (`license_tag = 'self-authored'`), hoạt động 100% offline ngay ở Phase 1. | Tiếp tục nhúng tĩnh, cập nhật phiên bản cùng OTA/gói nội dung có kiểm duyệt. |
| **Trình độ kiểm duyệt & giấy phép** | Hiển thị badge `"Đã đối chiếu nhóm"` (`peer_reviewed`) và disclaimer học thuật; giữ metadata `license_tag` sẵn sàng rà soát. | Bổ sung badge `"Chuyên gia xác minh"` (`expert_verified`) khi có cố vấn độc lập; kiểm toán/mua giấy phép thương mại qua `license_tag`. |

### 1.3. Vị trí điều hướng trong ứng dụng
- **Tab chính thứ 5 (Bottom Tab Bar — thiết kế tại `SPEC-07`):** **Từ điển & Cài đặt** (chứa 3 phân mục chuyển nhanh ở đầu màn hình: *Tra cứu*, *An toàn & LNT*, *Giới thiệu & Pháp lý*).
- **Điểm vào ngữ cảnh (Deep-links):**
  - Từ `SPEC-01` (Smart Scanner) → mở `CatalogEntryDetail` theo `entry_id` (truyền thêm `scanConfidence` để bật cảnh báo ngữ cảnh nếu từ kết quả quét).
  - Từ `SPEC-02` (Bản đồ) → mở `CatalogEntryDetail` theo `entry_id` hoặc mở bộ lọc theo `region_code` / `habitat_code`.
  - Từ `SPEC-03` (Túi đồ) → mở `CatalogEntryDetail` để xem lại đặc điểm nhận dạng hoặc chuyển `(part, state)`.
  - Từ `SPEC-04` (Công thức) → mở danh sách Từ điển đã lọc sẵn theo `material_tag_id` còn thiếu (ví dụ `xo_kho_de_chay`) để xem các loài/vật liệu thay thế phù hợp.

---

## 2. Cấu trúc Hồ sơ Loài / Vật liệu (`CatalogEntryDetail`)

Mọi dữ liệu hồ sơ đọc từ **11 bảng chuẩn** (`SPEC-00`). Các thuộc tính giàu cấu trúc như `aliases_vi`, `media`, `identification_traits`, `lookalike_warnings`, `region_codes` và `sources` được lưu dạng mảng/JSONB có kiểm tra schema ngay trên bảng `catalog_entries` (kèm cờ `is_quarantined` phục vụ tạm cách ly ở `SPEC-06`) để không phát sinh thêm bảng ngoài hợp đồng chuẩn trong Phase 1.

### 2.1. Đặc tả TypeScript (`@app-sinhton/core`)

```ts
import type {
  CurationStatus,
  EntryMediaItem,
  EntryType,
  LicenseTag,
  LookalikeWarning,
  MaterialState,
  PartType,
  RecipeCategory,
  ReviewLevel,
  RiskLevel,
  SafetyLabel,
  SeasonCode,
  SourceCitation,
} from '@app-sinhton/core';

export type LeafShapeFacet =
  | 'simple_entire'
  | 'simple_serrated'
  | 'compound'
  | 'needle_scale'
  | 'broad_sheath'
  | 'grass_blade'
  | 'lobed'
  | 'not_applicable';

export type BarkOrStemFacet =
  | 'papery_peeling'
  | 'fissured_rough'
  | 'smooth_green'
  | 'hollow_segmented'
  | 'climbing_vine'
  | 'fibrous_husk'
  | 'mineral_or_non_plant';

export type SapTypeFacet =
  | 'none_visible'
  | 'clear_sticky'
  | 'aromatic_resin'
  | 'milky_latex_caution'
  | 'dark_or_reddish';

export type ScentFacet =
  | 'lemongrass_citrus'
  | 'camphor_tea_tree_pine'
  | 'warm_spicy_ginger'
  | 'pungent_unpleasant'
  | 'odorless_or_mild';

export type HabitatCode =
  | 'rung_thu_sinh'
  | 'ven_suoi_am'
  | 'doi_co_tranh'
  | 'rung_tre_nua'
  | 'rung_thong_cao_nguyen'
  | 'rung_ngap_man'
  | 'rung_tram_ngap_nuoc'
  | 'rung_thuong_xanh_nui_da'
  | 'rung_kho_ban_rung_la'
  | 'ven_duong_bui_ram';

export type RegionCode =
  | 'tay_bac'
  | 'dong_bac'
  | 'bac_trung_bo_truong_son'
  | 'tay_nguyen'
  | 'dong_nam_bo'
  | 'ngap_man_tram_nam_bo';

export interface EncyclopediaMediaItem extends EntryMediaItem {
  // Kế thừa từ @app-sinhton/core (packages/core/src/index.ts:175-181):
  //   url: string; part: PartType; captionVi: string;
  //   attribution: string; licenseTag: LicenseTag;
  id?: string;                // ASCII snake_case, e.g. 'tram_gio_bark_dry_01'
  state?: MaterialState;      // Bộ lọc ảnh theo trạng thái bộ phận
  isPrimary?: boolean;
  sourceUrl?: string;         // URL trang gốc của ảnh để đối chiếu attribution
}

export interface MorphologicalTraits {
  leaf_vi: string | null;
  stem_or_bark_vi: string | null;
  resin_or_sap_vi: string | null;
  scent_vi: string | null;    // Luôn kèm lưu ý: không hít sâu, không nếm thử
  flower_or_fruit_vi: string | null;
  habitat_vi: string;
  seasonality_vi: string;
  // Giá trị chuẩn hoá phục vụ lọc Visual Key (không dấu, enum đóng)
  facets: {
    leaf_shape: LeafShapeFacet;
    bark_or_stem: BarkOrStemFacet;
    sap_type: SapTypeFacet;
    scent: ScentFacet;
    habitat_codes: HabitatCode[];
  };
}

export interface EncyclopediaLookalikeWarning extends LookalikeWarning {
  // Kế thừa từ @app-sinhton/core (packages/core/src/index.ts:166-173):
  //   nameVi: string; scientificName?: string; keyDifferencesVi: string;
  //   toxicitySummaryVi: string; referenceImageUrl?: string; relatedEntryId?: string;
  safetyLabel?: SafetyLabel;            // Thường là 'caution_lookalike' | 'toxic' | 'prohibited_fungi'
  sharedConfusionTraitsVi?: string[];   // Đặc điểm dễ khiến người mới nhầm
  fatalDistinguishingTraitsVi?: string[]; // Điểm phân biệt sống còn bắt buộc kiểm tra
  comparisonCriteria?: Array<{
    criterionVi: string;                // Ví dụ: "Mùi khi vò lá", "Mép lá", "Nhựa thân"
    targetValueVi: string;              // Đặc điểm của loài đang xem
    lookalikeValueVi: string;           // Đặc điểm của loài dễ nhầm
  }>;
  attribution?: string;
  licenseTag?: LicenseTag;
}

export interface EncyclopediaSourceCitation extends SourceCitation {
  // Kế thừa từ @app-sinhton/core (packages/core/src/index.ts:158-164):
  //   title: string; author?: string; url?: string;
  //   licenseTag: LicenseTag; accessedAt?: string;
  yearOrEdition?: string;
  noteVi?: string;                      // Ví dụ: "Tham khảo chéo, tự biên soạn không sao chép"
}

export interface PartStateTagMapping {
  part: PartType;
  state: MaterialState;
  tag_id: string;                       // Strict ASCII snake_case
  tag_label_vi: string;                 // Join từ material_tag_i18n
  is_edible_context: boolean;           // True chỉ cho tag ăn uống/gia vị
  blocked_by_safety_rule: boolean;      // True nếu entry bị khoá bởi fungi / toxic / is_protected
  usage_note_vi: string;                // Ghi chú ngắn về điều kiện thu hái/sơ chế hợp lệ
}

export interface RegionalAvailabilitySummary {
  region_code: RegionCode;              // Đồng bộ 6 vùng sinh thái SPEC-02
  region_name_vi: string;
  season: SeasonCode;                   // 'dry' | 'wet' | 'all' (@app-sinhton/core & SPEC-00)
  availability_score: number;           // 0.000..1.000
}

export interface RelatedRecipeSummary {
  recipe_id: string;                    // Strict ASCII snake_case
  title_vi: string;
  category: RecipeCategory;
  risk_level: RiskLevel;
  estimated_minutes: number;
  matched_tag_ids: string[];            // Tag của hồ sơ này đóng góp vào công thức
}

export interface CatalogEntryDetail {
  id: string;                           // Khớp catalog_entries.id (ASCII snake_case; alias hiển thị entry_id)
  entry_type: EntryType;
  common_name_vi: string;
  aliases_vi: string[];                 // Bí danh vùng miền (Bắc / Trung / Nam / địa phương)
  scientific_name: string | null;       // Null cho vật liệu tự nhiên vô cơ (VD: đá cứng)
  family_name: string | null;           // Họ thực vật/nấm (VD: 'Myrtaceae')
  safety_label: SafetyLabel;
  edible_whitelist: boolean;            // Quy tắc 3: bắt buộc false nếu entry_type === 'fungi'
  is_protected: boolean;                // Quy tắc 5: loài Sách Đỏ / cấm thu hái
  protected_note_vi: string | null;     // VD: "Nhóm IA — Nghị định 84/2021/NĐ-CP"
  description_vi: string;               // Mô tả ngắn gọn (catalog_entries.description_vi)
  region_codes: RegionCode[];           // Các vùng phân bố chính (catalog_entries.region_codes)
  media: EncyclopediaMediaItem[];       // Mở rộng từ EntryMediaItem (catalog_entries.media)
  identification_traits: MorphologicalTraits; // Mở rộng từ IdentificationTraits (catalog_entries.identification_traits)
  lookalike_warnings: EncyclopediaLookalikeWarning[]; // Mở rộng từ LookalikeWarning
  part_state_tags: PartStateTagMapping[];
  region_availability: RegionalAvailabilitySummary[];
  related_recipes: RelatedRecipeSummary[];
  // Metadata kiểm duyệt & bản quyền (Quy tắc 1 & 7)
  status: CurationStatus;               // UI chỉ nhận 'approved'
  is_quarantined: boolean;              // UI & RLS ẩn nếu true (SPEC-06)
  review_level: ReviewLevel;            // Chỉ 'peer_reviewed' | 'expert_verified' ở end-user UI
  reviewed_by: string;
  reviewed_at: string;                  // ISO-8601 date string
  sources: EncyclopediaSourceCitation[]; // Mở rộng từ SourceCitation, ràng buộc length >= 2
  license_tag: LicenseTag;
  updated_at: string;
}
```

**Ghi chú ánh xạ với `@app-sinhton/core` (`packages/core/src/index.ts:158-190`):** Các DTO mở rộng dùng trong màn hình Từ điển (`Encyclopedia*`) **kế thừa trực tiếp** tên trường camelCase của lõi để tránh lệch kiểu khi parse JSONB từ Supabase/SQLite:

| Core DTO (`packages/core/src/index.ts`) | Trường lõi bắt buộc/chuẩn | Trường mở rộng tuỳ chọn ở `SPEC-05` |
| :--- | :--- | :--- |
| `EntryMediaItem` | `url`, `part`, `captionVi`, `attribution`, `licenseTag` | `id?`, `state?`, `isPrimary?`, `sourceUrl?` |
| `LookalikeWarning` | `nameVi`, `scientificName?`, `keyDifferencesVi`, `toxicitySummaryVi`, `referenceImageUrl?`, `relatedEntryId?` | `safetyLabel?`, `sharedConfusionTraitsVi?`, `fatalDistinguishingTraitsVi?`, `comparisonCriteria?`, `attribution?`, `licenseTag?` |
| `SourceCitation` | `title`, `author?`, `url?`, `licenseTag`, `accessedAt?` | `yearOrEdition?`, `noteVi?` |
| `IdentificationTraits` | `leafShapeVi?`, `stemBarkVi?`, `sapResinVi?`, `odorVi?`, `habitatVi?`, `textureVi?` | `MorphologicalTraits` lưu thêm `flower_or_fruit_vi`, `seasonality_vi` và `facets` phục vụ lọc Visual Key (adapter map 1-1 từ JSONB `identification_traits`). |

### 2.2. Thứ tự bố cục màn hình Hồ sơ (Safety-first Hierarchy)
Để tránh người dùng đọc công dụng trước rồi bỏ qua cảnh báo độc tính, màn hình `CatalogEntryDetail` **bắt buộc** xếp theo thứ tự cố định từ trên xuống dưới (hỗ trợ cuộn một tay, vùng chạm ≥ `48×48dp`, tương phản ≥ `7:1`):

1. **Thanh cảnh báo ngữ cảnh trên cùng** (nếu mở từ Smart Scanner): hiển thị độ tin cậy và nhắc lại *"Không bao giờ kết luận an toàn chỉ từ 1 lần quét"*; nếu `entry_type === 'fungi'` hiển thị banner chặn nấm đỏ toàn chiều rộng; nếu `is_protected === true` hiển thị banner **"Không thu hái — Loài bảo tồn"**.
2. **Header định danh:** Tên phổ thông tiếng Việt (chữ lớn ≥ `24sp`), tên khoa học in nghiêng + họ thực vật, chip **bí danh vùng miền** (`aliases_vi`, ví dụ: *"Còn gọi: Tràm cừ, Khuynh diệp ta"*), badge `safety_label` ngữ nghĩa màu chuẩn (`SPEC-07`).
3. **Thư viện ảnh đa bộ phận (`media`):** Carousel vuốt ngang có bộ lọc chip theo `part_type` (`Lá`, `Thân/Vỏ`, `Nhựa`, `Hoa/Quả`, `Toàn bộ`). Mỗi ảnh gắn nhãn cố định góc dưới: `"Ảnh tham khảo DB"`, tác giả (`attribution`) và chip `licenseTag`. Bấm ảnh mở chế độ phóng to (pinch-to-zoom).
4. **Thẻ So sánh Loài dễ nhầm bắt buộc (`Lookalike Comparison Card`):** Xem chi tiết Mục 3.1. **Nằm phía trên** ma trận công dụng và danh sách công thức.
5. **Bảng Đặc điểm nhận dạng có cấu trúc (`identification_traits`):** Hiển thị dạng bảng 2 cột gọn, tương phản cao: *Lá*, *Thân/Vỏ*, *Nhựa/Mủ*, *Mùi* (luôn kèm icon cảnh báo *"Không nếm thử; không hít sâu nhựa lạ"*), *Hoa/Quả*, *Sinh cảnh*, *Mùa vụ*.
6. **Ma trận công dụng `(part, state) → Material Tags`:** Xem chi tiết Mục 2.3.
7. **Khu vực Phân bố & Mùa vụ (`entry_region_availability`):** Hiển thị tóm tắt độ phổ biến theo vùng đang chọn (liên kết `SPEC-02`), nút *"Xem trên Bản đồ phân bố"*.
8. **Danh sách Công thức liên quan:** Liệt kê các công thức `status = 'approved'` dùng ít nhất 1 `tag_id` hợp lệ từ hồ sơ này (ẩn hoàn toàn công thức `food_spice` nếu `edible_whitelist === false`, hoặc nếu `entry_type === 'fungi'`, hoặc nếu `is_protected === true` thì chỉ hiển thị nhãn giáo dục tham khảo không nút thực hiện thu hái).
9. **Khối Minh bạch Trích dẫn Học thuật & Giấy phép (`Provenance & Review Card`):** Xem chi tiết Mục 3.3.
10. **Thanh hành động dính đáy (Sticky Action Bar):**
    - Nếu `is_protected === false && safety_label !== 'toxic' && entry_type !== 'fungi'`: Nút chính **"Thêm vào túi đồ nguyên liệu"** (bắt buộc mở modal xác nhận đặc điểm + chọn `(part, state)`, **không** tự thêm — Quy tắc 4) + nút phụ **"Báo sai"**.
    - Nếu bị chặn (`is_protected === true`, `toxic`, hoặc `prohibited_fungi`): Vô hiệu hoá nút thêm nguyên liệu thu hái, thay bằng nút **"Lưu ghi chú quan sát"** (chỉ lưu cục bộ phục vụ học tập, không tạo `MaterialTag[]` hoạt động) + nút **"Báo sai"**.

### 2.3. Quy tắc hiển thị Ma trận công dụng `(part, state) → Material Tags`
Theo quy ước dữ liệu cốt lõi (`REVIEW.md #8`), một loài có thể cho các vật liệu hoàn toàn khác nhau tuỳ theo **bộ phận** (`part_type`) và **trạng thái** (`material_state`). Giao diện hiển thị bảng/thẻ nhóm theo cặp `(part, state)`:

| Bộ phận (`part`) | Trạng thái (`state`) | Material Tag ID (ASCII `snake_case`) | Nhãn tiếng Việt | Ngữ cảnh an toàn |
| :--- | :--- | :--- | :--- | :--- |
| `bark` (Vỏ) | `dry` (Khô) | `xo_kho_de_chay` | Xơ khô dễ cháy | Chỉ chế tạo (`craft_only`), ưu tiên nhặt vỏ bong tự nhiên |
| `leaf` (Lá) | `fresh` (Tươi) | `tinh_dau_xua_con_trung` | Tinh dầu xua côn trùng | Hỗ trợ ngoài da/không gian thoáng, không uống |
| `leaf` (Lá) | `dry` (Khô) | `khoi_thao_moc_xua_muoi` | Khói thảo mộc xua muỗi | Chỉ đốt ngoài trời thoáng khí |
| `resin_sap` (Nhựa) | `raw` / `dry` | `nhua_bat_lua`, `nhua_chong_tham` | Nhựa bắt lửa / chống thấm | Cẩn trọng kích ứng da; giữ xa lửa quá lớn |

**Quy tắc an toàn trên ma trận:**
- Các hàng có `is_edible_context === true` (như `gia_vi_thom_an_toan`, `la_goi_nuong_an_toan`, `vi_chua_tu_nhien_an_toan`) **chỉ** được render là khả dụng khi `edible_whitelist === true` **và** `entry_type !== 'fungi'` **và** `is_protected === false`. Nếu vi phạm (dữ liệu lỗi lọt xuống), tầng `@app-sinhton/core` gắn `blocked_by_safety_rule = true` và ẩn khỏi lựa chọn.
- Khi `is_protected === true`, toàn bộ các chip tag chuyển sang trạng thái khoá xám kèm chú thích *"Bị khoá thu hái do loài bảo tồn"*.
- Nhấn vào bất kỳ chip `tag_id` nào sẽ mở danh sách công thức (`04`) hoặc các loài/vật liệu khác cũng cung cấp cùng `tag_id` đó.

### 2.4. Ví dụ JSON minh hoạ bản ghi `CatalogEntryDetail`
> **Lưu ý:** Dữ liệu dưới đây chỉ minh hoạ **cấu trúc kỹ thuật** của `CatalogEntryDetail` (`tram_gio`). Mọi bản ghi nhập vào `supabase/seed/` thực tế phải được đối chiếu chéo từ ≥ 2 nguồn uy tín, xác nhận URL ảnh & giấy phép thực tế, và trải qua `seed-audit` (`SPEC-06`, `SPEC-07`).

```json
{
  "id": "tram_gio",
  "entry_type": "plant",
  "common_name_vi": "Tràm gió",
  "aliases_vi": ["Tràm cừ", "Tràm nước (dễ nhầm tên địa phương)", "Chè đồng"],
  "scientific_name": "Melaleuca cajuputi",
  "family_name": "Myrtaceae",
  "safety_label": "craft_only",
  "edible_whitelist": false,
  "is_protected": false,
  "protected_note_vi": null,
  "description_vi": "Cây gỗ phổ biến ở vùng tràm, ven đầm lầy và đồi thấp. Lớp vỏ khô bong thành mảng mỏng dễ bén lửa; lá có mùi tinh dầu mạnh hỗ trợ xua muỗi.",
  "region_codes": ["ngap_man_tram_nam_bo", "dong_nam_bo"],
  "media": [
    {
      "id": "tram_gio_bark_dry_01",
      "url": "https://cdn.example.invalid/catalog/tram_gio/bark_dry.webp",
      "part": "bark",
      "state": "dry",
      "captionVi": "Vỏ tràm khô bong từng lớp mỏng dạng giấy.",
      "isPrimary": true,
      "attribution": "Tên tác giả ảnh (placeholder kiểm duyệt)",
      "sourceUrl": "https://www.inaturalist.org/",
      "licenseTag": "CC-BY"
    }
  ],
  "identification_traits": {
    "leaf_vi": "Lá đơn mọc so le, hình mũi mác hẹp, đầu nhọn, 5–7 gân dọc gần song song.",
    "stem_or_bark_vi": "Vỏ xốp màu trắng xám đến nâu nhạt, bong thành từng lớp giấy mỏng chồng lên nhau.",
    "resin_or_sap_vi": "Không tiết nhựa mủ trắng; cành lá chứa tinh dầu bay hơi.",
    "scent_vi": "Vò nhẹ lá có mùi tinh dầu cay thơm đặc trưng (không hít sâu, không nếm thử).",
    "flower_or_fruit_vi": "Cụm hoa dạng bông màu trắng kem ở đầu cành; quả nang nhỏ bám sát trục cành.",
    "habitat_vi": "Rừng tràm, vùng đất thấp ngập nước theo mùa, đồi cát ven biển và rừng thứ sinh.",
    "seasonality_vi": "Hiện diện quanh năm; vỏ khô dễ kiếm nhất vào mùa khô.",
    "facets": {
      "leaf_shape": "simple_entire",
      "bark_or_stem": "papery_peeling",
      "sap_type": "aromatic_resin",
      "scent": "camphor_tea_tree_pine",
      "habitat_codes": ["rung_tram_ngap_nuoc", "rung_thu_sinh"]
    }
  },
  "lookalike_warnings": [
    {
      "relatedEntryId": "bach_dan_trang",
      "nameVi": "Bạch đàn (một số loài)",
      "scientificName": "Eucalyptus spp.",
      "safetyLabel": "craft_only",
      "keyDifferencesVi": "Vỏ tràm xốp mềm nhiều lớp như giấy chồng nhau và có 5–7 gân lá chạy dọc song song; bạch đàn thường vỏ cứng/trơn và 1 gân chính rõ.",
      "toxicitySummaryVi": "Dễ nhầm mùi tinh dầu và dáng lá dài. Không dùng ăn uống trực tiếp; tinh dầu nồng độ cao có thể gây kích ứng.",
      "sharedConfusionTraitsVi": ["Lá hẹp dài có mùi tinh dầu mạnh", "Thân cây có thể bong vỏ mảng"],
      "fatalDistinguishingTraitsVi": [
        "Vỏ tràm xốp mềm nhiều lớp như giấy chồng nhau; vỏ bạch đàn thường cứng/trơn hoặc bong mảng dài bản rộng.",
        "Gân lá tràm chạy dọc song song (5–7 gân); bạch đàn thường có 1 gân chính rõ ở giữa."
      ],
      "comparisonCriteria": [
        {
          "criterionVi": "Cấu trúc vỏ thân",
          "targetValueVi": "Nhiều lớp giấy xốp mỏng, bóc dễ bằng tay",
          "lookalikeValueVi": "Mảng vỏ cứng hoặc thân trơn trắng xanh"
        },
        {
          "criterionVi": "Hệ gân lá",
          "targetValueVi": "5–7 gân dọc gần song song",
          "lookalikeValueVi": "1 gân giữa nổi rõ, gân phụ lông chim"
        }
      ],
      "licenseTag": "CC-BY"
    }
  ],
  "part_state_tags": [
    {
      "part": "bark",
      "state": "dry",
      "tag_id": "xo_kho_de_chay",
      "tag_label_vi": "Xơ khô dễ cháy",
      "is_edible_context": false,
      "blocked_by_safety_rule": false,
      "usage_note_vi": "Chỉ nhặt mảng vỏ bong rời khô ráo; không lột sâu vào lớp gỗ sống."
    },
    {
      "part": "leaf",
      "state": "fresh",
      "tag_id": "tinh_dau_xua_con_trung",
      "tag_label_vi": "Tinh dầu xua côn trùng",
      "is_edible_context": false,
      "blocked_by_safety_rule": false,
      "usage_note_vi": "Chỉ dùng xua côn trùng không gian ngoài trời; thử kích ứng da trước."
    }
  ],
  "region_availability": [
    {
      "region_code": "ngap_man_tram_nam_bo",
      "region_name_vi": "Rừng ngập mặn & Tràm Nam Bộ",
      "season": "dry",
      "availability_score": 0.900
    }
  ],
  "related_recipes": [
    {
      "recipe_id": "bui_nhui_chong_am",
      "title_vi": "Bùi nhùi nhóm lửa chống ẩm",
      "category": "bushcraft_utility",
      "risk_level": "medium",
      "estimated_minutes": 10,
      "matched_tag_ids": ["xo_kho_de_chay"]
    }
  ],
  "status": "approved",
  "is_quarantined": false,
  "review_level": "peer_reviewed",
  "reviewed_by": "nhom_sinhton_reviewer_a",
  "reviewed_at": "2026-12-19",
  "sources": [
    {
      "title": "Cây cỏ Việt Nam (Quyển II)",
      "author": "Phạm Hoàng Hộ",
      "yearOrEdition": "1999–2000",
      "licenseTag": "academic-only",
      "accessedAt": "2026-12-19",
      "noteVi": "Tham khảo đặc điểm hình thái và đối chiếu chéo; tự biên soạn không sao chép."
    },
    {
      "title": "Useful Tropical Plants — Melaleuca cajuputi",
      "author": "Tropical Plants Database",
      "url": "https://tropical.theferns.info/",
      "licenseTag": "CC-BY-NC",
      "accessedAt": "2026-12-19",
      "noteVi": "Đối chiếu công dụng vật liệu và cảnh báo an toàn."
    }
  ],
  "license_tag": "CC-BY-NC",
  "updated_at": "2026-12-19T00:00:00Z"
}
```

### 2.5. Kết nối với port `CatalogRepository` chuẩn (`SPEC-00`)
UI không gọi trực tiếp Supabase SDK hay SQLite. Mọi màn hình trong `SPEC-05` tiêu thụ **chính các method đã chốt** trên `CatalogRepository` (`packages/core/src/index.ts`, `SPEC-00`): `getApprovedEntries(filter?)`, `getEntryById(entryId)`, `getTagsForEntry(entryId)`, `getMaterialTags(locale?)`, `getApprovedRecipes(filter?)`, `getRegionAvailability(query)` và `submitMisidentificationReport?(report)`.

Tầng domain `@app-sinhton/core` cung cấp lớp điều phối thuần (`EncyclopediaService` / pure helper functions) ghép nối dữ liệu từ `CatalogRepository` để giữ nguyên giao diện port cốt lõi (không buộc Phase 1/Phase 2 phải thay đổi chữ ký port). Khi quy mô catalog online vượt ngưỡng tải danh sách gọn, adapter có thể thêm method tối ưu tuỳ chọn (`searchCatalogFast?`):

```ts
export interface EncyclopediaFacetFilters {
  entryTypes?: EntryType[];
  parts?: PartType[];
  leafShapes?: LeafShapeFacet[];
  barkOrStem?: BarkOrStemFacet[];
  sapTypes?: SapTypeFacet[];
  scents?: ScentFacet[];
  habitatCodes?: HabitatCode[];
  materialTagIds?: string[];            // Lọc theo 16 tag chuẩn ASCII snake_case
  safetyLabels?: SafetyLabel[];
  regionCode?: RegionCode;
  includeProtected?: boolean;           // Mặc định true để cảnh báo, gắn badge rõ
  onlyEdibleWhitelist?: boolean;        // Khi true: ép edible_whitelist = true & loại bỏ fungi
}

export interface EncyclopediaSearchQuery {
  rawText?: string;                     // Tiếng Việt có dấu/không dấu, bí danh, tên khoa học
  facets?: EncyclopediaFacetFilters;
  sortBy?: 'relevance' | 'availability' | 'name_vi' | 'safety_first';
  limit?: number;                       // Mặc định 20, tối đa 50
  offset?: number;
}

export interface EncyclopediaSearchResultItem {
  id: string;                           // catalog_entries.id (ASCII snake_case)
  entry_type: EntryType;
  common_name_vi: string;
  matched_alias_vi?: string;            // Hiển thị "Khớp bí danh: ..." nếu tìm trúng alias
  scientific_name: string | null;
  safety_label: SafetyLabel;
  is_protected: boolean;
  edible_whitelist: boolean;
  primary_thumbnail_url: string | null;
  tag_ids: string[];
  review_level: ReviewLevel;
  max_availability_score?: number;
}

export interface EncyclopediaSearchResult {
  items: EncyclopediaSearchResultItem[];
  totalCount: number;
  sourceMode: 'online_supabase' | 'offline_sqlite_pack';
  normalizedQuery: string;
}

// Hàm thuần ghép dữ liệu từ CatalogRepository (không đổi hợp đồng port SPEC-00)
export interface EncyclopediaService {
  // Ghép: getEntryById + getTagsForEntry + getMaterialTags + getApprovedRecipes + getRegionAvailability
  getEntryDetail(entryId: string, regionCode?: RegionCode): Promise<CatalogEntryDetail | null>;
  // Ghép: getApprovedEntries + filter/rank thuần trên normalizeVietnameseSearch (hoặc SQL/FTS5 fast-path)
  searchCatalog(query: EncyclopediaSearchQuery): Promise<EncyclopediaSearchResult>;
  // Tổng hợp từ getApprovedEntries theo 6 license_tag cho màn hình Giới thiệu & Kiểm toán
  getLicenseAttributionSummary(): Promise<Array<{
    license_tag: LicenseTag;
    entry_count: number;
    sample_sources: string[];
  }>>;
}
```

---

## 3. Thẻ So sánh Loài dễ nhầm, Bảo tồn & Minh bạch Học thuật

### 3.1. Thẻ So sánh Loài dễ nhầm bắt buộc (`Lookalike Comparison Card`)

**Điều kiện bắt buộc hiển thị** (không cho phép thu gọn ẩn ở trạng thái mặc định):
- `entry.safety_label` thuộc `['caution_lookalike', 'toxic', 'prohibited_fungi']`; **HOẶC**
- `entry.edible_whitelist === true` (mọi gia vị trong strict whitelist vẫn phải khẳng định loài dễ nhầm để tránh chủ quan — Quy tắc 3 & 4); **HOẶC**
- `entry.lookalike_warnings.length > 0`.

**Quy tắc thiết kế giao diện (Outdoor-safe Side-by-Side):**
- Màn hình chiều rộng `≥ 360dp`: hiển thị **2 cột đặt cạnh nhau** (*Loài đang xem* bên trái | *Loài dễ nhầm* bên phải), viền cam/đỏ tương phản ≥ `7:1`.
- Màn hình hẹp `< 360dp` (hoặc người dùng tăng cỡ chữ hệ thống lên ≥ `130%`): tự động chuyển sang chế độ **xếp chồng + thanh nút chuyển nhanh** (*"Xem đối chiếu"*), không cắt xén chữ tiếng Việt.
- Từng dòng `comparisonCriteria` phải căn cùng hàng ngang để mắt người ngoài thực địa liếc đối chiếu trong < 3 giây.
- Nếu có `relatedEntryId` hợp lệ, bấm nút **"Mở hồ sơ loài nguy hiểm này"** sẽ điều hướng trực tiếp sang hồ sơ đối chiếu.
- Nếu `lookalike_warnings` rỗng trên bản ghi `edible_whitelist === true` hoặc `caution_lookalike`, UI hiển thị khung cảnh báo dự phòng *"Chưa ghi nhận loài nhầm lẫn cụ thể trong bản ghi này — KHÔNG suy diễn an toàn. Không ăn nếu chưa chắc chắn 100%."* (và `seed-audit` ở `SPEC-06`/`SPEC-07` cảnh báo biên tập viên bổ sung).

**Bảng ví dụ minh hoạ đối chiếu an toàn:**

| Trường hợp | Loài mục tiêu | Loài dễ nhầm bắt buộc cảnh báo | Điểm phân biệt sống còn / Quy tắc |
| :--- | :--- | :--- | :--- |
| Gia vị whitelist (`food_spice`) | **Sả chanh** (*Cymbopogon citratus*, `safe_whitelist`) | **Cỏ tranh** (*Imperata cylindrica*, `craft_only`) | Cỏ tranh **không** có mùi sả chanh khi vò nhẹ, mép lá sắc bén dễ cứa tay, thân không tạo bẹ củ mập thơm; sả chanh chỉ dùng khi xác nhận đủ checklist 3 bước (`SPEC-04`). |
| Loài cực độc tham chiếu | **Rau rừng / dây leo lạ** (không thuộc whitelist) | **Lá ngón** (*Gelsemium elegans*, `toxic`) | Lá ngón là loài cực độc gây tử vong nhanh (chứa alkaloid *gelsemine*...). App **chặn tuyệt đối** mọi gợi ý ăn lá/dây leo ngoài whitelist; hiển thị thẻ cảnh báo đỏ đặc biệt. |
| Nấm hoang dã | Mọi bản ghi `entry_type = 'fungi'` | **Nhóm nấm tán trắng / nấm độc** (`prohibited_fungi`) | Hard-block toàn hệ thống (Quy tắc 3): **không phân biệt nấm lành hay nấm độc bằng ảnh**. Chỉ hiển thị hồ sơ cảnh báo để tránh xa, cấm thu hái ăn uống. |

### 3.2. Banner Sách Đỏ / Bảo tồn (`is_protected = true`)
Áp dụng cho mọi loài thuộc diện quý hiếm, đặc hữu hoặc được bảo vệ theo pháp luật Việt Nam và công ước quốc tế (tham chiếu **Sách Đỏ Việt Nam**, **Nghị định 06/2019/NĐ-CP** được sửa đổi bởi **Nghị định 84/2021/NĐ-CP**, Phụ lục CITES — *ví dụ minh hoạ cấu trúc: Sâm Ngọc Linh `Panax vietnamensis` hoặc lan rừng quý hiếm*).

- **Hiển thị bắt buộc (Quy tắc 5):** Banner nền đỏ sậm/cam cảnh báo đặt **ngay dưới thanh tiêu đề** (không thể đóng tắt):
  - Tiêu đề in đậm: **`"KHÔNG THU HÁI — LOÀI THUỘC DIỆN BẢO TỒN"`**.
  - Nội dung phụ: Hiển thị `protected_note_vi` (nếu có), dẫn chiếu ngắn gọn nguyên tắc *Leave No Trace* (#4 *Bỏ lại thứ bạn tìm thấy*) và cảnh báo khu bảo tồn / vườn quốc gia (`SPEC-02`).
- **Khoá chức năng kỹ thuật:**
  - Nút **"Thêm vào túi đồ nguyên liệu"** bị khoá hoàn toàn (`disabled` + giải thích lý do).
  - Các hàng `entry_part_state_tags` không được trả về `activeTags[]` cho động cơ công thức (`SPEC-03`, `SPEC-04`).
  - Không chia sẻ hay lưu toạ độ GPS chính xác của cá thể bảo tồn lên server/cache công khai (phòng ngừa nạn săn trộm thực vật — chỉ dùng lưới `0.25° × 0.25°` của `SPEC-02` nếu có dữ liệu vùng).
  - Cho phép người dùng bấm **"Lưu ghi chú quan sát"** (lưu cục bộ dạng bookmark học thuật, tách biệt tuyệt đối với túi đồ `FoundMaterialRecord`).

### 3.3. Khối Minh bạch Trích dẫn Học thuật (`Provenance & Review Card`)
Khối này bảo đảm tính minh bạch của Quy tắc 1 & Quy tắc 7 trên **mọi** hồ sơ `CatalogEntryDetail`:

| Giá trị `review_level` | Nhãn Badge UI tiếng Việt | Màu ngữ nghĩa | Giải thích hiển thị (Modal/Tooltip) | Trạng thái cho end-user |
| :--- | :--- | :--- | :--- | :--- |
| `'peer_reviewed'` | **`"Đã đối chiếu nhóm"`** *(kèm phụ đề `"≥ 2 nguồn uy tín"`)* | Xanh lam / Vàng hổ phách (tương phản ≥ `7:1`) | "Giai đoạn đồ án học thuật: nội dung được thành viên nhóm đối chiếu chéo từ ≥ 2 nguồn uy tín, **chưa có chuyên gia độc lập thẩm định**." | ✅ Cho phép ở Phase 1 Demo (kèm disclaimer học thuật) |
| `'expert_verified'` | **`"Chuyên gia xác minh"`** | Xanh lục đậm (dấu tích khiên) | "Đã được nhà thực vật học hoặc chuyên gia hướng đạo độc lập thẩm định nội dung, độc tính và cảnh báo loài dễ nhầm." | ✅ Cho phép ở Phase 1/2 |
| `'unreviewed'` | *(Không hiển thị)* | — | Bị chặn hoàn toàn bởi Postgres RLS (`status = 'approved'`) và constraint `CHECK` (`SPEC-00`, `SPEC-06`). | ❌ Cấm phục vụ end-user |

**Các trường thông tin bắt buộc trong khối:**
- **Người duyệt & Ngày duyệt:** `reviewed_by` (hiển thị định danh biên tập viên/nhóm duyệt) và `reviewed_at` định dạng `DD/MM/YYYY`.
- **Danh sách nguồn tham khảo (`sources` ≥ 2):** Hiển thị tối thiểu 2 thẻ nguồn (tên sách/CSDL, tác giả/tổ chức, năm xuất bản hoặc liên kết ngoài nếu mở khi có mạng, `license_tag` từng nguồn).
- **Nhãn giấy phép bản ghi (`license_tag`):** Hiển thị 1 trong 6 giá trị chuẩn (`self-authored`, `CC0`, `CC-BY`, `CC-BY-SA`, `CC-BY-NC`, `academic-only`). Nhấn vào chip mở modal giải thích quyền sử dụng ngắn gọn bằng tiếng Việt (ví dụ `CC-BY-NC`: chỉ dùng phi thương mại, cần ghi nguồn tác giả).
- **Hành động phản hồi an toàn:** Nút **"Báo sai / Báo thiếu loài dễ nhầm"** mở biểu mẫu liên kết `misidentification_reports` (`SPEC-06`), truyền sẵn `entry_id` và `report_source: 'encyclopedia_detail'`.

### 3.4. Khối Disclaimer Học thuật & Chặn kết luận `"an toàn"` (Quy tắc 4)
Dưới mọi hồ sơ và màn hình kết quả tra cứu luôn có footer nhỏ gọn, tương phản cao:
> *"Lưu ý học thuật: Nội dung chỉ phục vụ mục đích học tập (đồ án môn học), không thay thế chuyên gia thực vật hay y tế. Không bao giờ kết luận một loài là an toàn chỉ từ 1 lần quét hoặc tra cứu nhanh. Trong tình huống khẩn cấp hãy gọi **112**."*

---

## 4. Tra cứu Không dùng Camera (Visual Key & Multi-facet Search)

Tính năng này là **đường sống dự phòng (fallback)** khi camera mờ/ẩm sương, ánh sáng yếu dưới tán rừng, không chụp rõ hoa quả để API nhận diện hoạt động, hoặc người dùng không có mạng ở Phase 2.

### 4.1. Tìm kiếm tiếng Việt không dấu/có dấu, bí danh & tên khoa học
Người dùng thực địa thường gõ nhanh bằng một tay không bỏ dấu (ví dụ `"la lot"`, `"vo tram"`, `"sa chanh"`, `"co tranh"`, `"da lua"`). `@app-sinhton/core` cung cấp hàm chuẩn hoá thuần TypeScript để dùng chung trên cả UI lọc cục bộ, test suite và chuẩn bị chỉ mục SQLite:

```ts
/**
 * Chuẩn hoá chuỗi tiếng Việt về dạng chữ thường ASCII không dấu để tìm kiếm
 * chịu lỗi thiếu dấu thanh và không phân biệt đ/Đ.
 */
export function normalizeVietnameseSearch(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // Loại bỏ toàn bộ dấu thanh kết hợp
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}
```

**Thứ tự ưu tiên khớp (Ranking cho tìm kiếm từ điển):**
1. Khớp chính xác `common_name_vi` (sau chuẩn hoá) → ưu tiên cao nhất.
2. Khớp tiền tố (prefix) hoặc toàn bộ 1 phần tử trong `aliases_vi` (gắn nhãn `"Khớp bí danh: <alias>"` trên thẻ kết quả để người dùng hiểu tại sao hiện ra).
3. Khớp `scientific_name` (ví dụ gõ `"melaleuca"` hoặc `"cymbopogon"`).
4. Khớp tên/ID `material_tag` liên kết (ví dụ gõ `"nhom lua"`, `"xo kho"`, `"duoi muoi"`).
5. Khớp một phần (substring/trigram) trong `description_vi`.

**Triển khai truy vấn theo giai đoạn:**
- **Phase 1 (Supabase Postgres):** Kết hợp extension `unaccent` + `pg_trgm` với GIN index trên `lower(f_unaccent(common_name_vi))`, `aliases_vi` (chuỗi nối hoặc bảng chỉ mục biểu thức `immutable`), và `scientific_name`; **luôn kèm** `WHERE status = 'approved' AND is_quarantined = false` (bảo vệ kép cùng RLS).
- **Phase 2 (SQLite offline `.sqlite`):** Lưu sẵn cột sinh trước `search_tokens_ascii` (nối tên chuẩn hoá + bí danh chuẩn hoá + tên khoa học + tag labels) đánh chỉ mục ảo `FTS5` với `tokenize = 'unicode61 remove_diacritics 2'`.

### 4.2. Bộ lọc đa chiều theo đặc điểm hình thái (`Visual Identification Key`)
Giao diện bộ lọc mở dưới dạng Bottom Sheet một tay (các nút chip lớn ≥ `48dp` chiều cao, hiển thị số lượng kết quả ước tính ngay trên nút *"Áp dụng (N kết quả)"*):

| Chiều lọc (Facet) | Các lựa chọn chuẩn hiển thị cho người dùng | Ghi chú an toàn / UX |
| :--- | :--- | :--- |
| **Loại đối tượng** (`entry_type`) | Thực vật (`plant`) / Vật liệu tự nhiên (`natural_material`) / Nấm (`fungi`) | Tùy chọn *Nấm* luôn gắn nhãn đỏ **`(Cấm ăn)`**. |
| **Dạng lá** (`leaf_shape`) | Lá đơn mép nguyên / Lá đơn răng cưa / Lá kép / Lá kim-vảy / Bẹ rộng (chuối, dong) / Dạng cỏ-sả / Lá xẻ thuỳ / Không áp dụng | Kèm icon đường nét đơn sắc tương phản cao (không cần mạng vẫn hiển thị được). |
| **Thân / Vỏ** (`bark_or_stem`) | Vỏ bong giấy / Vỏ nứt xù xì / Thân xanh trơn / Thân rỗng có đốt (tre nứa) / Dây leo dẻo / Xơ vỏ khô / Khoáng chất & phi thực vật | Hỗ trợ nhanh cho nhóm bushcraft (nhóm lửa, buộc dây, dựng khung). |
| **Nhựa / Mủ** (`sap_type`) | Không thấy nhựa rõ / Nhựa trong dính / Nhựa thơm-tinh dầu / **Nhựa trắng đục (Cẩn trọng)** / Nhựa sẫm màu | Nhựa trắng đục hiện tooltip: *"Nhiều loài nhựa trắng gây kích ứng da hoặc độc — tránh chạm tay trần"*. |
| **Mùi khi vò nhẹ** (`scent`) | Thơm sả-chanh / Thơm tràm-thông-long não / Cay ấm gừng-tiêu / Hăng khó chịu / Không mùi rõ | Luôn hiển thị cảnh báo đầu nhóm: *"Chỉ vò nhẹ lượng nhỏ, không hít sâu, không nếm; rửa tay ngay nếu ngứa."* |
| **Sinh cảnh** (`habitat_codes`) | 10 sinh cảnh chuẩn từ `SPEC-02`: `rung_thu_sinh`, `ven_suoi_am`, `doi_co_tranh`, `rung_tre_nua`, `rung_thong_cao_nguyen`, `rung_ngap_man`, `rung_tram_ngap_nuoc`, `rung_thuong_xanh_nui_da`, `rung_kho_ban_rung_la`, `ven_duong_bui_ram` | Đồng bộ hoàn toàn với Bộ lọc Bản đồ (`SPEC-02`). |
| **Bộ phận quan sát** (`part_type`) | 10 giá trị chuẩn (`leaf`, `stem`, `bark`, `wood_culm`, `resin_sap`, `fiber_husk`, `rhizome_root`, `fruit_seed`, `flower`, `whole_material`) | Lọc dựa trên `entry_part_state_tags` và `media`. |
| **Mức độ an toàn** (`safety_label`) | An toàn whitelist / Chỉ chế tạo / Dễ nhầm độc / Có độc / Nấm cấm ăn | Hỗ trợ chế độ bật tắt **"Chỉ xem nguyên liệu gia vị whitelist"** (tự động khoá `fungi` và loài `is_protected`). |

### 4.3. Bộ lọc theo `Material Tag` (16 Tag chuẩn)
Từ điển cung cấp thanh cuộn ngang / lưới chọn **đúng 16 `material_tag` chuẩn** (hiển thị nhãn tiếng Việt qua `material_tag_i18n`):

- **Nhóm lửa & Đánh lửa:** `xo_kho_de_chay`, `nhua_bat_lua`, `go_kho_nhom_lua`, `da_cung_danh_lua`.
- **Chế tạo, Buộc & Che mưa:** `ong_tre_nua`, `xo_soi_ben_dai`, `day_leo_deo`, `nhua_chong_tham`, `la_ban_to_che_mua`.
- **Nước & Xua côn trùng:** `than_hoat_tinh_loc`, `cat_soi_loc_tho`, `tinh_dau_xua_con_trung`, `khoi_thao_moc_xua_muoi`.
- **Gia vị & Nấu nướng (Strict Whitelist):** `gia_vi_thom_an_toan`, `la_goi_nuong_an_toan`, `vi_chua_tu_nhien_an_toan`.

Khi người dùng bấm *"Tìm nguyên liệu thay thế"* từ công thức thiếu tag ở `SPEC-04`, ứng dụng điều hướng thẳng tới Tab Từ điển với:
- `facets.materialTagIds = [missingTagId]`,
- `facets.regionCode = activeRegionCode` (nếu có),
- `facets.onlyEdibleWhitelist = (recipe.category === 'food_spice')`,
- `sortBy = 'availability'` (ưu tiên loài dễ kiếm quanh vùng).

### 4.4. Quy tắc an toàn & Trạng thái rỗng (`Empty State`)
- Kết quả tìm kiếm / Visual Key **không bao giờ** thay thế xác minh vật lý và **không** được hiển thị nhãn `"An toàn để ăn"` ngay trên thẻ danh sách.
- Nút `"Thêm vào túi đồ"` không đặt trực tiếp trên thẻ kết quả tìm kiếm; người dùng bắt buộc mở vào `CatalogEntryDetail` (để xem `Lookalike Comparison Card` trước), sau đó mới xác nhận đặc điểm & chọn `(part, state)`.
- **Trạng thái rỗng (`0` kết quả):** Hiển thị hướng dẫn rõ từng bước:
  1. Gợi ý bỏ bớt 1–2 bộ lọc đang bật (ví dụ bỏ `scent` hoặc `habitat_codes`).
  2. Nhắc kiểm tra chính tả hoặc thử tên vùng miền khác.
  3. Nhấn mạnh: *"Không tìm thấy trong từ điển = **KHÔNG SỬ DỤNG** để ăn uống. Chỉ dùng các loài bạn nhận diện chắc chắn."*
  4. Nút phụ **"Quay lại quét camera"** (nếu đang có mạng ở Phase 1).

---

## 5. Trung tâm Kiến thức Nền tảng & Màn hình Giới thiệu / Pháp lý

Toàn bộ nội dung Mục 5 được đóng gói thành **tệp JSON/TypeScript tĩnh** (`packages/core/` hoặc `apps/mobile/src/data/knowledge-base/`), có trường `version`, `reviewed_by`, `reviewed_at`, `sources` (≥ 2) và `license_tag: 'self-authored'` để **đọc được 100% offline ngay ở Phase 1**.

### 5.1. Nguyên tắc *Leave No Trace* (7 Nguyên tắc Không để lại dấu vết)
Trình bày dạng 7 thẻ gấp gọn dễ đọc, gắn ngữ cảnh thực địa Việt Nam và liên kết chéo với tính năng của App-sinhton:

| # | Nguyên tắc | Hướng dẫn thực hành trọng tâm tại Việt Nam | Liên kết với tính năng App-sinhton |
| :-: | :--- | :--- | :--- |
| 1 | **Chuẩn bị và lên kế hoạch trước** | Xem dự báo thời tiết, quy định vườn quốc gia, kiểm tra túi đồ và tải dữ liệu cần thiết trước khi mất sóng. | Preset túi đồ (`03`), gói vùng offline Phase 2 (`07`). |
| 2 | **Di chuyển & cắm trại trên bề mặt vững chắc** | Đi theo đường mòn sẵn có; dựng trại cách suối/hồ tối thiểu ~60 m để tránh xói mòn và bảo vệ nguồn nước. | Lớp phủ bản đồ & khu bảo tồn (`02`). |
| 3 | **Xử lý rác thải đúng cách** | "Mang vào gì, mang ra thứ đó" (kể cả rác thực phẩm lâu phân huỷ, khăn giấy ướt, túi nilon). | Nhắc dọn trại sau khi hoàn thành công thức (`04`). |
| 4 | **Bỏ lại những gì bạn tìm thấy** | Không bẻ cành cây sống, không đào rễ/củ quý hiếm, tuyệt đối không thu hái loài Sách Đỏ hoặc di vật văn hoá. | Cờ `is_protected = true` + banner `"Không thu hái"`. |
| 5 | **Hạn chế tác động của lửa trại** | Ưu tiên bếp dã ngoại; nếu nhóm lửa phải chọn bãi trống, nhặt cành khô rụng nhỏ và dập nguội hoàn toàn. | Công thức nhóm lửa (`04`), hướng dẫn dập lửa an toàn (5.2). |
| 6 | **Tôn trọng động vật hoang dã** | Quan sát từ xa, không cho ăn, không phá tổ ong/nơi trú ẩn, cất kín thức ăn ban đêm. | Cảnh báo rắn/ong/côn trùng (5.2). |
| 7 | **Tôn trọng người đi dã ngoại khác** | Giữ yên tĩnh, nhường đường trên dốc hẹp, giữ gìn vệ sinh điểm hạ trại chung. | — |

### 5.2. Cẩm nang An toàn Thực địa Cốt lõi (4 Chuyên đề)
Luôn hiển thị nhãn đầu trang: *"Tài liệu giáo dục & tham khảo thực địa — không thay thế huấn luyện chuyên nghiệp hoặc chỉ dẫn y tế."*

1. **Nhóm lửa an toàn:**
   - Chọn vị trí: nền đất khoáng/đá/sỏi thoáng, tránh dưới tán lá khô thấp, tránh rễ cây mục ngầm, tuân thủ nghiêm **lệnh cấm lửa mùa khô / nội quy rừng đặc dụng**.
   - Thu gom nhiên liệu: chỉ lấy gỗ khô/vỏ bong tự nhiên; giữ sẵn nước/đất cát cạnh bếp.
   - Quy trình dập lửa 3 bước: *Tưới nước đều → Khuấy tơi lớp tro và than → Kiểm tra không còn hơi nóng bằng mu bàn tay cách bề mặt ~5 cm*. Lặp lại đến khi nguội hẳn.
2. **Lọc & Đun nước an toàn:**
   - **Cảnh báo lõi:** Lọc thô qua vải, cát, sỏi, than củi **KHÔNG** loại bỏ vi khuẩn, virus, ký sinh trùng hay thuốc bảo vệ thực vật/kim loại nặng.
   - Quy trình bắt buộc: lọc trong nước trước → **đun sôi mạnh tối thiểu 1 phút** (vùng cao > 2.000 m: **≥ 3 phút**), hoặc dùng thiết bị lọc/viên khử khuẩn đạt chuẩn theo hướng dẫn nhà sản xuất.
   - Tránh nguồn nước: nước tù đọng, bọt bất thường, mùi hoá chất, hạ nguồn khu chăn thả gia súc hoặc đất canh tác nông nghiệp.
3. **Phòng tránh côn trùng, vắt & rắn:**
   - Ưu tiên biện pháp cơ học: quần áo dài tay sáng màu, bít tất chống vắt, mắc màn/ngủ lều kín, kiểm tra giày/balô trước khi sử dụng.
   - Tinh dầu/khói thảo mộc (từ tag `tinh_dau_xua_con_trung`, `khoi_thao_moc_xua_muoi`): chỉ mang tính **hỗ trợ tạm thời**; kiểm tra dị ứng trên vùng da nhỏ; **tuyệt đối không đốt khói/lửa trong lều hoặc không gian kín** (nguy cơ ngộ độc khí CO).
   - Giữ khoảng cách với tổ ong, ổ mối, bụi rậm/khe đá tối nơi rắn có thể trú ẩn.
4. **Nhận biết nguy cơ sốc nhiệt, hạ thân nhiệt & ngộ độc:**

| Tình huống | Dấu hiệu cờ đỏ (Red Flags) | NÊN làm ngay | TUYỆT ĐỐI KHÔNG làm |
| :--- | :--- | :--- | :--- |
| **Sốc nhiệt / kiệt sức nhiệt** | Thân nhiệt tăng cao, chóng mặt, đau đầu, buồn nôn, lú lẫn, da nóng khô hoặc vã mồ hôi bất thường, ngất. | Đưa vào bóng râm, nới lỏng quần áo, làm mát tích cực (khăn ướt, quạt mát), cho uống từng ngụm nước mát nếu **tỉnh táo**, gọi **112 / 115**. | Không ép nạn nhân uống nước khi đang lơ mơ/nôn ói; không tiếp tục di chuyển gắng sức. |
| **Hạ thân nhiệt** | Run rẩy dữ dội (hoặc ngừng run khi nặng), nói lắp, buồn ngủ, mất phối hợp tay chân. | Di chuyển tránh gió/mưa, thay đồ ướt bằng đồ khô, ủ ấm vùng thân lõi (ngực/nách/cổ), gọi cứu nạn sớm. | Không chà xát mạnh tay chân lạnh cóng; không cho uống rượu bia. |
| **Nghi ngờ ngộ độc thực vật / nấm** | Đau bụng dữ dội, buồn nôn/nôn ói, tiêu chảy, tê môi/lưỡi, sưng họng, khó thở, chóng mặt, co giật, rối loạn nhịp tim. | **Ngừng ăn/tiếp xúc ngay**, giữ bình tĩnh, **giữ lại mẫu thực vật/nấm hoặc ảnh chụp** để bác sĩ xác định, liên hệ khẩn cấp **112 / 115** và đưa tới cơ sở y tế gần nhất. | **Không tự ý gây nôn** nếu nạn nhân lơ mơ/co giật; **không dùng mẹo dân gian** hay nước chanh/sữa tự giải độc; không chờ triệu chứng nặng mới gọi cấp cứu. |

### 5.3. Trung tâm Liên hệ Khẩn cấp Việt Nam (`112`)
Thiết kế dễ tìm từ 2 nơi: **Tab Từ điển & Cài đặt → Khẩn cấp**, và **nút biểu tượng điện thoại khẩn cấp `112`** gắn trên footer cảnh báo an toàn của ứng dụng.

| Số khẩn cấp | Đơn vị tiếp nhận & Phạm vi | Ghi chú thực địa |
| :-: | :--- | :--- |
| **`112`** | **Tổng đài Quốc gia tìm kiếm, cứu nạn & sự cố khẩn cấp** *(theo Quyết định 2023/QĐ-TTg ngày 15/09/2025; do Bộ Quốc phòng quản lý, liên thông 113/114/115)* | Miễn cước gọi/SMS; ưu tiên dùng khi lạc rừng, tai nạn, sạt lở, thiên tai, cần tìm kiếm cứu nạn. |
| **`115`** | Cấp cứu y tế | Tai nạn thương tích nặng, ngộ độc, sốc nhiệt/hạ thân nhiệt cấp tính. |
| **`114`** | Cảnh sát PCCC & Cứu nạn, cứu hộ | Cháy rừng, cháy trại, mắc kẹt. |
| **`113`** | Công an | Mối đe doạ an ninh hoặc sự cố nghiêm trọng cần hỗ trợ trật tự. |

**Quy tắc UX gọi khẩn cấp:**
- Nhấn số gọi mở dialog xác nhận (`"Gọi tổng đài khẩn cấp 112?"` — nút `Huỷ` / `Gọi ngay` kích hoạt `Linking.openURL('tel:112')`) để **tránh bấm nhầm một chạm** nhưng vẫn đủ nhanh khi hoảng loạn.
- Không có sóng di động vẫn hiển thị lưu ý: tìm vị trí cao thoáng hơn để thử gọi lại (cuộc gọi khẩn cấp có thể bắt sóng nhà mạng khác tuỳ khu vực).
- Tuỳ chọn cục bộ **"Hiện toạ độ GPS hiện tại để tôi tự đọc"**: xin quyền foreground 1 lần, hiển thị kinh/vĩ độ ngay trên màn hình người dùng — **tuyệt đối không tự động gửi toạ độ lên server** (`SPEC-02` privacy rule).

### 5.4. Màn hình Giới thiệu Đồ án Học thuật, Miễn trừ Trách nhiệm & Bản quyền Nguồn
Gồm 5 khối rõ ràng, minh bạch:

1. **Thông tin Đồ án & Lộ trình:**
   - Nêu rõ **App-sinhton** là **đồ án môn học phi thương mại** (Phase 1 Academic Demo, chưa có chuyên gia thực vật độc lập thẩm định).
   - Giới thiệu lộ trình Phase 2 (model harness on-device + gói vùng `.sqlite` offline + thẩm định chuyên gia + kiểm toán giấy phép thương mại).
2. **Tuyên bố Miễn trừ Trách nhiệm (Academic Disclaimer) toàn văn:**
   - Ứng dụng không thay thế chuyên gia thực vật học, bác sĩ y khoa, huấn luyện viên sinh tồn hoặc lực lượng cứu hộ.
   - Nhận diện hình ảnh qua API/AI luôn có sai số; người dùng **tuyệt đối không** dựa vào 1 lần quét hoặc chỉ dựa vào ứng dụng để quyết định ăn/uống thực vật hay nấm hoang dã.
   - Người dùng chịu hoàn toàn trách nhiệm về an toàn cá nhân và việc tuân thủ Luật Lâm nghiệp, quy định bảo vệ thực vật quý hiếm tại nơi tham quan.
3. **Tóm tắt Quyền riêng tư:**
   - Quyền camera chỉ xin khi mở Smart Scanner; ảnh gửi qua Edge Function proxy đã resize ≤ `1280px` và **xoá siêu dữ liệu EXIF GPS** (`SPEC-01`).
   - GPS chỉ xin foreground khi người dùng chủ động bật; toạ độ gửi lên server bị làm mờ theo lưới `0.25° × 0.25°` (`SPEC-02`).
   - Túi đồ và ghi chú cá nhân lưu cục bộ trên máy (`SPEC-03`).
4. **Danh mục Nguồn tham khảo & Kiểm toán Giấy phép (`license_tag`):**
   - Thống kê động từ `EncyclopediaService.getLicenseAttributionSummary()` (tổng hợp trên `CatalogRepository.getApprovedEntries()`) theo 6 giá trị `license_tag` chuẩn: `self-authored`, `CC0`, `CC-BY`, `CC-BY-SA`, `CC-BY-NC`, `academic-only` (kèm giải thích ngắn bằng tiếng Việt phục vụ minh bạch học thuật và kiểm toán khi thương mại hoá ở `SPEC-06`).
   - Liệt kê các nguồn sách/CSDL tham khảo chính (*Cây cỏ Việt Nam* — Phạm Hoàng Hộ; *Những cây thuốc và vị thuốc Việt Nam* — Đỗ Tất Lợi; *Plants For A Future (PFAF)*; *Useful Tropical Plants*; *GBIF*; *iNaturalist*; *Bushcraft 101*; *SAS Survival Handbook*; giáo trình Hướng đạo sinh). Ghi chú bắt buộc: *"Sách bản quyền chỉ dùng làm tài liệu tham khảo để đối chiếu chéo và tự biên soạn lại; không sao chép nguyên văn nội dung hay hình ảnh có bản quyền."*
5. **Thông tin Phiên bản & Phản hồi:**
   - Hiển thị `app_version`, `knowledge_base_version`, số lượng bản ghi `approved` đang sẵn sàng; ở Phase 2 hiển thị thêm `pack_id`, `version`, `sha256_checksum` (rút gọn 12 ký tự đầu) của gói vùng `.sqlite` (`SPEC-07`).
   - Nút **"Báo sai nội dung / Góp ý học thuật"** → mở biểu mẫu gửi `misidentification_reports` (`SPEC-06`).

---

## 6. Sơ đồ Luồng Tra cứu & Điều hướng Chéo

```mermaid
flowchart LR
    subgraph Entry["Điểm vào phân hệ Từ điển (SPEC-05)"]
        T5["Tab Từ điển & Cài đặt"]
        SC["Smart Scanner (SPEC-01)"]
        MP["Bản đồ phân bố (SPEC-02)"]
        IV["Túi đồ (SPEC-03)"]
        RC["Công thức thiếu tag (SPEC-04)"]
    end

    subgraph Core["Tra cứu & Tri thức nền tảng"]
        SR["Tìm kiếm không dấu & Visual Key"]
        KB["Kiến thức nền tảng offline (LNT & An toàn)"]
        AB["Giới thiệu, Disclaimer & Nguồn (license_tag)"]
        EM["Trung tâm khẩn cấp 112 / 115 / 114 / 113"]
    end

    subgraph Detail["Màn hình Hồ sơ (CatalogEntryDetail)"]
        PF["Hồ sơ loài (status = approved)"]
        LK["Thẻ So sánh Loài dễ nhầm bắt buộc"]
        PR["Banner Bảo tồn (is_protected = true)"]
        PV["Khối Nguồn (>= 2), review_level & license_tag"]
    end

    subgraph Actions["Điều hướng chéo & Chốt an toàn"]
        CF["Modal xác nhận đặc điểm & (part, state)"]
        BM["Lưu ghi chú quan sát cục bộ (không tạo tag)"]
        ADD["Thêm vào Túi đồ (SPEC-03)"]
        RL["Lọc Công thức liên quan (SPEC-04)"]
        RP["Báo sai / Báo thiếu cảnh báo (SPEC-06)"]
        CALL["Xác nhận gọi khẩn cấp tel:112"]
    end

    T5 --> SR
    T5 --> KB
    T5 --> AB
    T5 --> EM
    RC -->|"Lọc theo material_tag_id"| SR
    MP -->|"Xem theo region / entry_id"| PF
    SC -->|"Mở hồ sơ từ kết quả quét"| PF
    IV -->|"Xem lại đặc điểm & state"| PF

    SR -->|"Chọn mục (cả online & SQLite)"| PF
    PF --> LK
    PF --> PR
    PF --> PV

    PF -->|"Không bị chặn (không nấm/độc/bảo tồn)"| CF
    CF -->|"Người dùng xác nhận thủ công"| ADD
    PR -->|"Khoá thu hái"| BM
    PF -->|"Nhấn chip tag hoặc công thức"| RL
    PF -->|"Nút Xem trên bản đồ"| MP
    PV -->|"Nút Báo sai"| RP
    AB -->|"Góp ý học thuật"| RP
    EM --> CALL
```

---

## 7. Ma trận Tuân thủ 7 Quy tắc An toàn Bất biến

| Quy tắc | Cách `SPEC-05` thực thi và kiểm soát |
| :-: | :--- |
| **Rule 1** | Mọi truy vấn từ điển (`searchCatalog`, `getEntryDetail`, `related_recipes`) chỉ đọc `status = 'approved'` và `is_quarantined = false`; LLM **không** được dùng để sinh mô tả hồ sơ, công dụng hay cảnh báo độc tính động trên client. |
| **Rule 2** | Khi mở `CatalogEntryDetail` từ Smart Scanner (`01`), banner trên cùng phản ánh đúng tầng tin cậy (`< 0.45`, `0.45–0.65`, `≥ 0.65`, `≥ 0.85`); dưới `0.85` vô hiệu hoá lối tắt sang công thức `food_spice`. |
| **Rule 3** | Mọi bản ghi `entry_type === 'fungi'` hiển thị banner chặn nấm đỏ (`prohibited_fungi`), ẩn công thức ăn uống & khoá thêm làm nguyên liệu; bộ lọc *"Chỉ gia vị whitelist"* chỉ trả `edible_whitelist === true`. |
| **Rule 4** | Không bao giờ hiển thị nhãn `"An toàn tuyệt đối"` từ 1 lần quét hoặc tra cứu; **luôn** hiển thị `Lookalike Comparison Card` (khi kích hoạt), disclaimer học thuật, nút `112` và ép mở modal xác nhận `(part, state)` trước khi thêm vào `03`. |
| **Rule 5** | Bản ghi `is_protected === true` hiển thị banner nổi bật **`"Không thu hái"`**, vô hiệu hoá thêm vào túi đồ, không phân giải ra `activeTags[]`, không lộ toạ độ chính xác của cá thể bảo tồn. |
| **Rule 6** | Khi hiển thị trạng thái công thức liên quan trên hồ sơ, phân hệ `05` gọi lại engine thuần từ `04` (`@app-sinhton/core`) — không tự tính rút gọn bỏ qua chốt chặn `is_safety_critical`. |
| **Rule 7** | `Provenance & Review Card` chỉ hiển thị `review_level` là `'peer_reviewed'` (**"Đã đối chiếu nhóm"**) hoặc `'expert_verified'` (**"Chuyên gia xác minh"**), bắt buộc có `reviewed_by`, `reviewed_at`, `sources.length >= 2`, `license_tag`. |

---

## 8. Tiêu chí Nghiệm thu (Acceptance Criteria) & Kịch bản Kiểm thử

### 8.1. Tiêu chí nghiệm thu (AC)

| Mã | Tiêu chí | Cách kiểm chứng |
| :--- | :--- | :--- |
| **AC-01** | **Chỉ hiển thị bản ghi `approved` & chưa cách ly:** Hồ sơ `draft`/`archived`/`unreviewed` hoặc `is_quarantined = true` không xuất hiện qua tìm kiếm, Visual Key hay mở trực tiếp bằng deep-link `id`. | Integration test với Supabase RLS & unit test adapter. |
| **AC-02** | **Tìm kiếm tiếng Việt chịu lỗi không dấu:** Gõ `"la lot"`, `"LA LOT"`, `"vo tram"`, `"tram cu"` đều tìm ra đúng hồ sơ tương ứng (`Lá lốt`, `Tràm gió`) kể cả khi khớp qua `aliases_vi` hoặc `scientific_name`. | Unit test `normalizeVietnameseSearch` + test tìm kiếm online/SQLite. |
| **AC-03** | **Đầy đủ Visual Key & lọc Material Tag:** Lọc tổ hợp (`leaf_shape` + `scent` + `habitat_codes` + `material_tag_id`) hoạt động chính xác cho cả 16 tag chuẩn ASCII `snake_case`; deep-link từ `SPEC-04` truyền đúng bộ lọc tag còn thiếu. | Unit/integration test bộ lọc đa chiều. |
| **AC-04** | **Thẻ So sánh Loài dễ nhầm hiển thị đúng vị trí:** Với `safety_label ∈ {'caution_lookalike', 'toxic', 'prohibited_fungi'}`, `edible_whitelist === true`, hoặc `lookalike_warnings.length > 0`, `Lookalike Comparison Card` luôn xuất hiện **phía trên** ma trận công dụng & công thức và không bị thu gọn mặc định. | Component/UI safety test trên viewport `320dp` & `390dp`. |
| **AC-05** | **Khoá thu hái loài bảo tồn:** Khi `is_protected === true`, banner `"Không thu hái"` luôn hiển thị, nút thêm túi đồ bị vô hiệu hoá (`disabled`), chip tag không xuất hiện trong `activeTags[]` gửi sang `03`/`04`. | Unit test + UI snapshot test. |
| **AC-06** | **Hard-block nấm hoang dã:** Hồ sơ `entry_type === 'fungi'` không hiển thị công thức `food_spice`, không có nút thêm làm nguyên liệu ăn uống, luôn hiện banner cấm ăn màu đỏ. | Unit test + UI test. |
| **AC-07** | **Phân biệt rõ badge `review_level`:** UI hiển thị `"Đã đối chiếu nhóm"` cho `peer_reviewed` và `"Chuyên gia xác minh"` cho `expert_verified` — **không** gộp chung nhãn `"Đã xác minh"`; hiển thị đủ `sources` (≥ 2), `reviewed_by`, `reviewed_at`, `license_tag`. | Component test cho cả 2 giá trị `review_level`. |
| **AC-08** | **Xác nhận thủ công `(part, state)`:** Bấm `"Thêm vào túi đồ"` từ hồ sơ luôn mở modal xác nhận đặc điểm + chọn `(part, state)`, không tự thêm thẳng với 1 chạm. | Interaction test. |
| **AC-09** | **Ma trận ảnh có attribution & giấy phép:** Mọi ảnh trong `media` hiển thị rõ `part_type`/`material_state`, nhãn `"Ảnh tham khảo DB"`, tác giả và `license_tag`; khi ảnh lỗi/mất mạng hiển thị placeholder có mô tả không vỡ layout. | Component test giả lập lỗi tải ảnh. |
| **AC-10** | **Trung tâm Kiến thức & `112` hoạt động 100% offline ở Phase 1:** Ngắt kết nối mạng (Airplane mode), người dùng vẫn mở được *Leave No Trace*, 4 cẩm nang an toàn, disclaimer học thuật và nút gọi `112` (có dialog xác nhận). | Manual/E2E test chế độ máy bay. |
| **AC-11** | **Khả năng tiếp cận ngoài trời:** Đạt tương phản ≥ `7:1` ở cả High-Contrast Daylight và OLED Dark Mode; vùng chạm ≥ `48×48dp`; body text ≥ `16sp`; không cắt chữ tiếng Việt khi phóng font ≥ `130%`. | Accessibility audit (`SPEC-07`). |
| **AC-12** | **Chuyển đổi Phase 1 → Phase 2 không sửa UI:** Toàn bộ màn hình `05` chỉ gọi `EncyclopediaService` trên `CatalogRepository`; đổi provider sang mock `SqliteRegionalPackRepository` hoạt động giống hệt. | Integration test với dual-adapter mock. |

### 8.2. Danh sách Unit Test & Edge Cases bắt buộc

| Nhóm kiểm thử | Ca kiểm thử / Edge case | Kết quả mong đợi |
| :--- | :--- | :--- |
| `normalizeVietnameseSearch` | Chuỗi chứa `đ`/`Đ`, dấu tổ hợp NFD vs dựng sẵn NFC, nhiều khoảng trắng, ký tự đặc biệt (`Lá lốt (Miền Nam)!!`) | Trả về `"la lot mien nam"`, ổn định trên cả NFC và NFD. |
| `normalizeVietnameseSearch` | Chuỗi rỗng hoặc chỉ chứa dấu câu | Trả về `""` (không crash, trả danh sách mặc định theo sort). |
| Tìm kiếm `aliases_vi` | Tìm `"tram cu"` hoặc `"che dong"` | Trả `tram_gio` với `matched_alias_vi` chính xác để hiển thị gợi ý khớp. |
| Bộ lọc `Visual Key` | Bật `onlyEdibleWhitelist = true` kèm `entryTypes = ['fungi']` | Kết quả rỗng `[]` (chốt chặn mâu thuẫn ưu tiên Rule 3 — cấm nấm tuyệt đối). |
| `part_state_tags` | Loài có `is_protected = true` nhưng DB vẫn có dòng liên kết `entry_part_state_tags` | Adapter/domain logic đánh dấu `blocked_by_safety_rule = true`; UI khoá toàn bộ chip thu hái. |
| `part_state_tags` | Loài `craft_only` nhưng dữ liệu lỗi gắn nhầm tag `gia_vi_thom_an_toan` | Domain gate loại bỏ khỏi nhóm ăn uống khả dụng (`blocked_by_safety_rule = true`). |
| `Lookalike Comparison Card` | `edible_whitelist = true` nhưng `lookalike_warnings = []` | Vẫn hiện khung cảnh báo dự phòng (không ẩn card), cấm suy diễn an toàn. |
| `Lookalike Comparison Card` | Viewport hẹp `320dp` + chuỗi tiếng Việt dài | Chuyển bố cục stacked/tab, không tràn ngang (`overflow`), không cắt dấu thanh. |
| `Provenance Card` | `sources.length < 2` (dữ liệu bất thường từ mock) | Bị schema validator/runtime guard từ chối render như bản ghi `approved` hoàn chỉnh, ghi cảnh báo lỗi kiểm duyệt. |
| `Hotline 112` | Bấm nhanh nút `112` | Luôn qua dialog xác nhận trước khi gọi `Linking.openURL('tel:112')`; huỷ không thực hiện cuộc gọi. |
| `GPS` tại màn hình khẩn cấp | Người dùng từ chối quyền vị trí | Màn hình khẩn cấp vẫn hoạt động bình thường, hiển thị hướng dẫn mô tả mốc địa hình bằng lời thay thế. |
| `attribution` | Hồ sơ có ảnh `license_tag = 'CC-BY-NC'` | Hiển thị đúng tên tác giả & nhãn `CC-BY-NC` trên ảnh và gom đúng vào thống kê `getLicenseAttributionSummary()`. |

---

## 9. Tham chiếu chéo & Liên kết Tài liệu

- **Schema & 11 bảng chuẩn:** [00-monorepo-and-core-schema.md](00-monorepo-and-core-schema.md)
- **Nhận diện camera & mở hồ sơ từ kết quả quét:** [01-plant-and-material-identification.md](01-plant-and-material-identification.md)
- **Bản đồ phân bố, vùng/mùa & làm mờ GPS:** [02-flora-distribution-and-map.md](02-flora-distribution-and-map.md)
- **Túi đồ, xác nhận `(part, state)` & vòng đời nguyên liệu:** [03-gear-and-material-inventory.md](03-gear-and-material-inventory.md)
- **Động cơ gợi ý công thức & checklist 3 bước gia vị:** [04-crafting-and-recipe-engine.md](04-crafting-and-recipe-engine.md)
- **Kiểm duyệt, `license_tag` & `misidentification_reports`:** [06-safety-governance-and-curation.md](06-safety-governance-and-curation.md)
- **Gói offline `.sqlite`, hệ thống thiết kế ngoài trời & CI/QA:** [07-offline-harness-ux-and-ci.md](07-offline-harness-ux-and-ci.md)
- **Tài liệu gốc:** [AGENTS.md](../../AGENTS.md), [CONTEXT.md](../CONTEXT.md), [REVIEW.md](../REVIEW.md)
