# Hướng dẫn bật máy chủ LAN Tier-2 trên Windows (không cần Node / npm / WSL / bash)

> Máy chủ này **không bắt buộc**. App trên điện thoại (Tier-1) vẫn quét real-time hoàn toàn offline.
> Bật máy chủ thì mỗi lần bấm **"Khóa mẫu (Freeze)"**, điện thoại gửi 1 ảnh nét (đã xoá EXIF/GPS) sang máy tính để đối chiếu sâu bằng **2 mô hình** (BioCLIP + OpenCLIP), giúp nhận diện vật liệu và đồ dùng chính xác hơn. Nếu mất kết nối, app tự quay về kết quả Tier-1.

## Cần chuẩn bị

| Thứ cần có | Ghi chú |
|---|---|
| Máy tính Windows 10/11 64-bit, RAM trống ≥ 3 GB, ổ đĩa trống ≥ 4 GB | Không cần card đồ hoạ (chạy bằng CPU) |
| **Python 3.12 (64-bit)** | https://www.python.org/downloads/windows/ → "Windows installer (64-bit)". Khi cài **tick ô "Add python.exe to PATH"** |
| Điện thoại và máy tính **dùng chung một Wi-Fi** | Không được dùng 4G. Wi-Fi công cộng hay chặn, khi đó hãy bật hotspot điện thoại cho máy tính kết nối |
| File `app-sinhton-lan-server-windows.zip` | Tải từ Google Drive (hoặc tải ZIP của repo nhánh `feat/mobile-hybrid-realtime-apk`) |

## Các bước

1. **Cài Python 3.12.** Nhớ tick *Add python.exe to PATH*, sau đó bấm *Install Now*.
2. **Giải nén** file ZIP ra một thư mục, ví dụ `C:\app-sinhton-lan`. Đường dẫn không nên có dấu tiếng Việt hoặc ký tự lạ.
3. **Bấm đúp `start-lan-server.bat`.**
   - Lần đầu, script tự tạo môi trường ảo `.venv-lan` và cài PyTorch bản CPU cùng open_clip (khoảng 300–800 MB), sau đó tải 2 mô hình (khoảng 1,2 GB). Tổng cộng mất **5–20 phút** tuỳ tốc độ mạng.
   - Từ lần thứ hai trở đi chỉ mất **10–40 giây**.
4. Nếu Windows hiện cửa sổ **Windows Defender Firewall** hỏi về `python.exe`, chọn **Allow access** và tick **Private networks**.
5. Khi cửa sổ hiện dòng `✅ MÁY CHỦ TIER-2 ĐÃ SẴN SÀNG`, ghi lại URL dạng `http://192.168.x.x:8765`.
6. **Kiểm tra từ điện thoại:** mở Chrome trên điện thoại, vào `http://192.168.x.x:8765/health`. Thấy `"ok": true` là đã thông.
7. Mở app App-sinhton, vào **Từ điển → Cài đặt → Hybrid Tier 2**, dán URL ở bước 5 rồi lưu. Quay lại tab **Quét Live**, hướng camera vào vật cần quét rồi bấm **Khóa mẫu (Freeze)**: kết quả sẽ được đối chiếu thêm bằng máy chủ.
8. Muốn tắt máy chủ: nhấn **Ctrl + C** trong cửa sổ đen, hoặc đóng cửa sổ.

## Xử lý lỗi thường gặp

| Hiện tượng | Cách xử lý |
|---|---|
| Cửa sổ báo *"May nay chua cai Python"* | Cài Python 3.12 theo bước 1. Nếu đã cài mà vẫn báo, cài lại và nhớ tick *Add to PATH* |
| Gõ `python` thì Microsoft Store tự mở | Đó là lối tắt giả của Windows. Cài Python từ python.org, hoặc tắt nó ở *Settings → Apps → Advanced app settings → App execution aliases* |
| Lỗi khi `pip` cài torch | Kiểm tra mạng. Nếu đang dùng Python 3.13/3.14 mà vẫn lỗi, cài Python **3.12**, xoá thư mục `packages\vision-harness\.venv-lan` rồi chạy lại |
| *"Cổng 8765 đang bị chiếm"* | Máy chủ đang chạy ở cửa sổ khác. Đóng cửa sổ đó, hoặc chạy `start-lan-server.bat --port 8766` rồi nhập cổng 8766 trên điện thoại |
| Điện thoại mở `/health` không được | (a) Kiểm tra lại chung Wi-Fi. (b) Đặt mạng là **Private**: *Settings → Network & Internet → Wi-Fi → tên mạng → Private*. (c) Cho phép `python.exe` trong *Windows Security → Firewall → Allow an app*. (d) Router có bật *AP/Client isolation* thì dùng hotspot điện thoại |
| Có nhiều URL được in ra | Chọn URL cùng dải với IP Wi-Fi của điện thoại (thường là `192.168.x.x`). Các dải `192.168.56.x` / `172.x` thường là card ảo VirtualBox/Hyper-V |
| Máy chậm hoặc treo | Máy chủ cần khoảng 2 GB RAM. Hãy đóng bớt Chrome và game |

## Lệnh nâng cao (gõ trong cmd ở thư mục đã giải nén)

```bat
start-lan-server.bat --check        :: chỉ kiểm tra/cài môi trường rồi thoát
start-lan-server.bat --self-test    :: bật máy chủ, gửi 1 ảnh thử rồi tắt
start-lan-server.bat --reinstall    :: cài lại thư viện AI
start-lan-server.bat --port 8766    :: đổi cổng
```

## An toàn & quyền riêng tư

- Máy chủ chỉ nạp các bản ghi **`status = approved`** từ file `lan-catalog-snapshot.json` (sinh tự động bằng `npm run vision:lan-snapshot`, không sửa tay). Mô hình chỉ trả về `species_id`/nhóm vật liệu kèm độ tin cậy. Mọi cổng an toàn (chặn 100% nấm hoang dã, khoá loài độc/bảo tồn, checklist 3 bước cho nhóm ăn được) vẫn chạy trên điện thoại.
- Ảnh chỉ đi trong mạng Wi-Fi nội bộ từ điện thoại tới máy tính, không lên Internet và không lưu trên đĩa.
- Đây là sản phẩm đồ án học thuật. Không dùng kết quả nhận diện để quyết định ăn uống. Khi khẩn cấp, gọi **112**.
