# Review ý tưởng & tài liệu (2026-12-19)

Nhận xét về [CONTEXT.md](CONTEXT.md) — điểm tốt, khoảng trống và đề xuất.

## ✅ Điểm mạnh
- **Định vị rõ:** công cụ thực địa (utility-first), không game hoá → khác biệt với app nhận diện cây thông thường.
- **Safety-by-design:** cấm LLM tự sinh công thức; chỉ dùng DB đã kiểm duyệt; whitelist gia vị, chặn nấm.
- **Tag-based matching** thay vì gắn cứng loài–công thức: linh hoạt, mở rộng tốt.
- **Phân tầng dữ liệu 3 lớp** rõ ràng; LLM chỉ hỗ trợ nháp, người duyệt 100%.
- Phạm vi MVP vừa phải (80/20 vật dụng/gia vị).

## ⚠️ Khoảng trống & rủi ro (theo mức độ ưu tiên)

| # | Vấn đề | Đề xuất |
|---|---|---|
| 1 | **Mâu thuẫn offline vs nhận diện online.** Quét bằng Pl@ntNet/Plant.id/Gemini cần mạng, nhưng mục tiêu là vùng mất sóng. | Định nghĩa rõ: offline = *tra cứu + công thức + kho đồ*; quét cần mạng. Thêm đường thay thế offline: duyệt danh mục theo đặc điểm (lá/hoa/quả) hoặc model on-device cho ~50 loài MVP; hàng đợi ảnh chờ nhận diện khi có sóng. **→ Đã chốt:** Phase 1 (Demo) tập trung scale online qua API proxy; Phase 2 (sau Demo) xây dựng các model harness chuyên dụng tích hợp để chạy offline. |
| 2 | **Độ chính xác nhận diện & loài độc tương đồng.** | Ngưỡng `confidence` tối thiểu; dưới ngưỡng → "không chắc chắn", không đưa gợi ý ăn; nhãn "Dễ nhầm với loài độc" bắt buộc hiển thị ảnh loài nhầm lẫn; không bao giờ kết luận "an toàn" chỉ từ 1 lần quét. |
| 3 | **Nhận diện vật liệu phi thực vật bằng Gemini** (đá, đất sét, nhựa) dễ sai. | Chỉ trả *nhóm* thô (category) và yêu cầu người dùng xác nhận; kết quả luôn là gợi ý, không tự thêm vào kho. |
| 4 | **API key nằm trong app = lộ.** "Thuần Serverless" vẫn cần lớp proxy. | Edge Function (Supabase) làm proxy + rate limit + cache kết quả theo hash ảnh. |
| 5 | **Chi phí/quota API** (Pl@ntNet free có giới hạn/ngày, Plant.id & Gemini tính phí). | Ước tính chi phí/lượt quét; giới hạn lượt/người/ngày; cache. |
| 6 | **Giấy phép dữ liệu & bản quyền.** PFAF, Useful Tropical Plants, GBIF, iNaturalist, sách *Cây cỏ VN*, *SAS Survival Handbook* có điều khoản riêng (một số cấm thương mại / cấm sao chép). | Kiểm tra giấy phép từng nguồn **trước khi nhập**; chỉ dùng sách làm tham khảo để tự biên soạn, không sao chép nguyên văn; ghi nguồn trong app. *(Cần xác minh pháp lý — tôi chưa kiểm tra điều khoản cụ thể.)* **→ Đã chốt:** Đồ án môn học (phi thương mại ở giai đoạn Demo) → ghi nguồn đầy đủ và gắn `license_tag` trên từng bản ghi để sẵn sàng lọc/bổ sung giấy phép khi nhận trợ cấp phát triển lên thương mại. |
| 7 | **`availability_score` từ GBIF/iNaturalist** thưa dữ liệu ở VN và không hoạt động offline. | Tính trước theo (vùng × sinh cảnh × mùa) rồi đóng vào gói vùng; GPS chỉ để chọn vùng. **→ Đã chốt:** Phase 1 truy vấn & cache `availability_score` online theo vùng/lưới toạ độ đã làm mờ; Phase 2 đóng gói offline theo vùng. |
| 8 | **Tag gắn theo loài là chưa đủ.** Vật liệu phụ thuộc *bộ phận* và *trạng thái* (vỏ khô vs tươi, mùa). | Mô hình `(species, part, state) → tags`. Ví dụ: vỏ tràm + khô → `xo_kho_de_chay`. |
| 9 | **Từ vựng tag chưa thống nhất** (`xơ_dai` có dấu vs `xo_kho_de_chay` không dấu). | Dùng ID ASCII snake_case ổn định + bảng nhãn hiển thị đa ngôn ngữ; chốt từ vựng kiểm soát (controlled vocabulary) sớm vì đây là tài sản cốt lõi. |
| 10 | **Số lượng nội dung không nhất quán:** mục 4 nói 80–150 công thức, mục 6 nói ~40 công thức/50 loài. | Chốt MVP = 50 loài/vật liệu + 40 công thức; 80–150 là mục tiêu sau MVP. **→ Đã chốt:** Bỏ giới hạn cứng 50 loài / 40 công thức; do Phase 1 chạy online nên mở rộng catalog liên tục theo tỷ trọng ~80/20 (vật dụng trại / gia vị whitelist). |
| 11 | **Ai là người kiểm duyệt?** "Con người duyệt 100%" nhưng chưa nêu chuyên môn. | Cần ít nhất 1 chuyên gia thực vật/hướng đạo sinh duyệt nhóm gia vị & độc tính; quy trình trạng thái bản nháp → đã duyệt, ghi người duyệt + ngày. **→ Đã chốt:** Nhóm chưa có chuyên gia độc lập → áp dụng quy trình duyệt nội bộ đối chiếu chéo **≥ 2 nguồn uy tín** (`review_level = peer_reviewed`, tách biệt với `expert_verified`), chỉ mở gia vị quen thuộc không dễ nhầm và luôn hiển thị disclaimer học thuật. |
| 12 | **Công thức xếp hạng chưa định nghĩa.** | Đề xuất: `score = readiness (đủ/tổng) × 0.6 + availability_của_phần_thiếu × 0.3 + độ_dễ × 0.1`; chỉ hiển thị khi thiếu ≤ 2 và phần thiếu có `availability` ≥ ngưỡng; công thức rủi ro cao không bao giờ vào nhóm near-match nếu thiếu tag an toàn. |
| 13 | **Pháp lý/đạo đức thu hái:** khu bảo tồn/vườn quốc gia cấm chặt/hái; loài quý hiếm (Sách đỏ); loài xâm hại. | Gắn cờ loài bảo tồn → cảnh báo "không thu hái"; mục nguyên tắc Leave No Trace; điều khoản & disclaimer rõ ràng. |
| 14 | **Quyền riêng tư:** ảnh + GPS. | Chỉ lấy GPS foreground khi cần; làm mờ toạ độ khi gửi (vùng/lưới); xin đồng ý rõ ràng. |
| 15 | **Tên app** "sinhton" (sinh tồn) lệch với định vị bushcraft/dã ngoại. | Cân nhắc đổi tên thương mại; tên repo có thể giữ. |

## 🧩 Đề xuất bổ sung (không bắt buộc)
- Thêm trường **thời gian/mùa/thời tiết** vào gợi ý (nguyên liệu ẩm sau mưa làm bùi nhùi khác khô).
- Nút **"Báo sai"** trên mỗi kết quả nhận diện → thu thập dữ liệu cải thiện.
- Lưu **lịch sử quét + ghi chú** cá nhân trong chuyến đi.
- Gói vùng có **version + checksum** và cập nhật delta.

## ✅ Quyết định đã chốt từ nhóm (2026-12-19)
1. **Online vs Offline:** Giai đoạn Demo hướng **scale online**; sau khi Demo thành công sẽ xây dựng các **model harness chuyên dụng** tích hợp để chạy offline.
2. **Tech Stack Mobile:** Nhóm thạo **JS** → chốt **React Native (Expo)**.
3. **Mục tiêu & Giấy phép:** Là **đồ án môn học**; nếu thành công và nhận trợ cấp sẽ cân nhắc phát triển lên **sản phẩm thương mại** và bổ sung giấy phép dữ liệu/API phù hợp.
4. **Kiểm duyệt nội dung:** **Chưa có** chuyên gia độc lập → giữ nguyên tắc an toàn bất biến (LLM chỉ tạo `draft`), đối chiếu chéo ≥ 2 nguồn uy tín (`review_level = peer_reviewed`) và hiển thị disclaimer học thuật rõ ràng.
5. **Phạm vi dữ liệu:** Không áp giới hạn cứng 50 loài / 40 công thức — mở rộng catalog online liên tục (giữ nguyên chặn nấm hoang dã và strict whitelist gia vị).

## 🔜 Bước chuẩn bị tiếp theo trước khi code
1. [x] Xác nhận ngôn ngữ khởi tạo: **TypeScript (strict)**.
2. [x] Xác nhận cấu trúc thư mục repo: **npm workspaces monorepo** (`apps/mobile/`, `packages/core/`, `supabase/`, `docs/specs/`).
3. [x] Thiết kế schema DB (Supabase Postgres, 11 bảng chuẩn + `CHECK` + RLS) và đặc tả khớp tag/an toàn tại [docs/specs/00-monorepo-and-core-schema.md](specs/00-monorepo-and-core-schema.md) cùng `01`–`07`.
4. [ ] Triển khai migration SQL, runtime Expo, gói `@app-sinhton/core` + unit test, `seed-audit` và Edge Function `scan-identify`.
