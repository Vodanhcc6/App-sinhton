# Design system App-sinhton

Tài liệu này mở rộng [SPEC-07 mục 3](specs/07-offline-harness-ux-and-ci.md), không thay thế. Khi hai bên khác nhau, SPEC-07 và [AGENTS.md](../AGENTS.md) đúng hơn. Giá trị thật nằm trong [`outdoor-theme.ts`](../apps/mobile/src/theme/outdoor-theme.ts).

## Quy tắc gốc

**Trên nền camera, màu chỉ dùng để nói về an toàn.** Nút bấm dùng đen và trắng. Nếu nút chụp, tab đang chọn và "cây đã nhận ra" cùng màu xanh lá thì người dùng dễ hiểu xanh là an toàn, trong khi app không bao giờ được kết luận như vậy từ một lần quét.

Mỗi trạng thái an toàn luôn có đủ ba dấu hiệu: màu, hình biểu tượng riêng và chữ. Che màu đi vẫn phải phân biệt được.

## Cảnh báo trên màn Quét

| Trạng thái | Nền / chữ | Tương phản | Biểu tượng | Tiêu đề | Dải sọc đen vàng |
|---|---|---|---|---|---|
| Có độc | `#991B1B` / trắng | 8,31:1 | Bát giác có dấu X | CÓ ĐỘC | Có |
| Nấm hoang dã | `#4C1D95` / trắng | 10,95:1 | Vòng tròn gạch chéo | CHẶN NẤM | Có |
| Loài bảo tồn | `#0F3D3E` / trắng | 11,95:1 | Lá cây | KHÔNG THU HÁI | Không |

- Dải sọc đen vàng (`#000000` / `#FACC15`, 13,71:1) chỉ dành cho nguy hiểm tới tính mạng. Sọc nhận ra được nhờ độ sáng tối nên không phụ thuộc vào việc phân biệt đỏ và xanh.
- Thẻ cảnh báo có nền đặc, viền trắng, tiêu đề 23sp đậm, nằm trên cụm nút chụp. Chữ cảnh báo không bị cắt dòng và không bị giới hạn phóng to.
- Có nhiều vật nguy hiểm thì mỗi vật một thẻ, đánh số `1/2`, `2/2`. Có độc và nấm đứng trước loài bảo tồn.
- Kết quả chưa chắc chắn ghi "Có thể là …, hãy coi như nguy hiểm".
- Khi có cảnh báo, các vật khác chỉ còn vòng tròn trên ảnh và một chip bên dưới, để cảnh báo không bị chìm.

## Màu

| Nhóm | Dùng cho | Giá trị |
|---|---|---|
| Điều khiển trên camera | Nút chụp, chế độ đang chọn, đèn đang bật | Trắng `#FFFFFF`, chữ đen `#000000` |
| Hành động chính ở các màn khác | Nút chính, tab đang mở | Sáng `#14532D` / trắng, tối `#86EFAC` / `#052E16` |
| Khẩn cấp 112 | Chỉ nút 112 | Sáng `#991B1B` / trắng, tối `#FCA5A5` / `#450A0A` |
| Sáu trạng thái an toàn | Huy hiệu, thẻ, vòng đánh dấu | Bảng SPEC-07 mục 3.2 |

Mọi cặp chữ và nền phải đạt ít nhất 7:1. Kiểm tra bằng `theme-contrast.test.ts`, thêm cùng đợt áp dụng cho tab Quét.

## Chữ, khoảng cách và vùng chạm

| Token | Cỡ / dòng | Dùng cho |
|---|---|---|
| `warning` | 23 / 29, đậm 800 | Tiêu đề cảnh báo |
| `screen` | 25 / 32 | Tên màn hình, tên loài |
| `section` | 19 / 26 | Tiêu đề nhóm |
| `field` | 18 / 27 | Bước làm, mục checklist |
| `body` | 16 / 24 | Nội dung |
| `caption` | 14 / 20 | Nguồn, phiên bản. Không dùng cho cảnh báo độc |

- Khoảng cách: 4, 8, 12, 16, 24. Bo góc: 10, 14 hoặc tròn hẳn.
- Vùng chạm từ 48dp. Nút chụp, nút 112, ô checklist và nút thêm vào túi từ 56dp. Hai vùng chạm cách nhau từ 8dp.
- Không dùng chuyển động để báo nguy hiểm. Hiệu ứng quét tắt khi máy bật giảm chuyển động.

## Lấy gì từ skill ui-ux-pro-max

| Gợi ý của skill | Quyết định | Lý do |
|---|---|---|
| Phong cách Inclusive Design: tương phản 7:1, dấu hiệu bằng hình, chữ từ 16 | Dùng | Khớp với SPEC-07 |
| Không báo trạng thái chỉ bằng màu | Dùng | Khớp với quy tắc ba dấu hiệu |
| Bảng "xanh thiên nhiên và vàng nắng" (`#15803D`, `#D97706`) | Không dùng | Chữ trắng trên `#15803D` chỉ đạt 5,02:1, và vàng đã có nghĩa là "dễ nhầm loài độc" |
| Bảng "đỏ báo động" làm màu chính (`#DC2626`) | Không dùng | Đỏ dùng khắp nơi thì cảnh báo độc hết nổi bật, và chỉ đạt 4,83:1 |
| Phông Be Vietnam Pro | Để sau | SPEC-07 cũng ưu tiên, nhưng cần đóng gói thêm phông. Hiện dùng phông hệ thống |
| Bố cục trang giới thiệu, hiệu ứng hover | Không dùng | Dành cho web |

## Gọn trước, chi tiết khi cần

Áp dụng cho mọi màn hình.

1. **Mỗi màn một việc chính.** Phần nhìn thấy đầu tiên chỉ có tiêu đề, tối đa một hàng điều khiển và nội dung chính.
2. **Dòng danh sách tối đa hai tầng:** tên, rồi một dòng gồm nhãn an toàn ngắn và một thông tin quan trọng nhất.
3. **Bộ lọc nằm sau nút Lọc.** Khi đang lọc, nút đổi trạng thái và có dòng ghi rõ đang lọc gì.
4. **Thông tin phụ nằm trong mục đóng mở (`Disclosure`), mặc định đóng.** Tiêu đề mục cho biết bên trong có gì, ví dụ "Nguồn (3)".
5. **Khoảng trống:** lề màn 16, giữa các khối 16, giữa các nhóm 24. Không lồng khung trong khung. Tách bằng khoảng trống trước, đường kẻ sau.
6. **Người dùng tự bật tắt** ở Cài đặt, Tuỳ chọn hiển thị. Lựa chọn được lưu trên máy.

| Tuỳ chọn | Mặc định | Tác dụng |
|---|---|---|
| Tên trên vật thể khi quét | Tắt | Hiện thẻ tên cạnh vòng đánh dấu |
| Thông tin kỹ thuật khi quét | Tắt | Hiện độ trễ và trạng thái máy chủ |
| Chi tiết trong danh sách | Tắt | Hiện tên khoa học, sinh cảnh, công dụng |
| Mở sẵn phần chi tiết | Tắt | Các mục đóng mở được mở sẵn |
| Số đếm trên thanh tab | Bật | Hiện số công thức và nguyên liệu |

### Những thứ không được thu gọn hoặc tắt

Quy tắc 4 trong AGENTS.md và AC-04 của SPEC-05 bắt buộc các phần sau luôn hiện đủ:

- Cảnh báo độc, nấm, bảo tồn và danh sách loài dễ nhầm.
- Cảnh báo an toàn của công thức, ghi chú an toàn của từng bước, cảnh báo của dụng cụ.
- Checklist bắt buộc, lời nhắc học thuật và nút 112 ở các màn đang có.
- Thành phần thiết yếu an toàn còn thiếu trong công thức.

Các phần này được làm gọn bằng cách trình bày: bỏ khung lồng nhau, tên loài đậm, mỗi loài một khối. Không cắt nội dung.

## Từng màn

| Màn | Luôn thấy | Bấm mới thấy hoặc tự bật |
|---|---|---|
| Quét | Camera, 112, nút chụp, thư viện, đèn, tên vật đã nhận, cảnh báo | Chế độ quét, thu phóng, tạm dừng (nút Tuỳ chọn) |
| Kết quả quét | Ảnh, tên, nhãn, cảnh báo, nút thêm | Độ tin cậy và nguồn nhận diện, đối chiếu máy chủ |
| Gợi ý | Ba nhóm sẵn sàng, tên, thời gian, rủi ro cao, phần còn thiếu | Tìm, lọc loại, gợi ý thay thế |
| Công thức | Cảnh báo, tóm tắt, phần còn thiếu | Phần đã có, nguồn |
| Túi đồ | Tên, nhãn ngắn, bộ phận | Chọn theo chuyến đi, xoá hết |
| Bản đồ | Vùng, mùa, danh sách, nhắc không thu hái | Lọc công dụng, sinh cảnh |
| Từ điển | Ô tìm, danh sách | Lọc nhóm, tên khoa học |
| Hồ sơ loài | Cảnh báo, loài dễ nhầm, mô tả | Đặc điểm, vị và sơ chế, nguồn |
| Cẩm nang | Cảnh báo, nguyên tắc | Công thức liên quan, nguồn |
| Cài đặt | Tên mục và trạng thái | Hướng dẫn máy chủ |
