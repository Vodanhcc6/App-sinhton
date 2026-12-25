# Hướng dẫn bật máy chủ LAN Tier-2 trên Windows (không cần Node / npm / WSL / bash)

> Máy chủ này **không bắt buộc**. App trên điện thoại (Tier-1) vẫn quét real-time hoàn toàn offline.
> Bật máy chủ thì **trong lúc quét Live**, điện thoại gửi kèm khoảng 1 khung hình mỗi 1,5 giây (đã xoá EXIF/GPS) sang máy tính để nhận diện bằng **2 mô hình** (BioCLIP + OpenCLIP); khi bấm **"Khóa mẫu (Freeze)"** thì gửi thêm 1 ảnh nét để đối chiếu sâu. Nếu mất kết nối, app tự quay về chỉ dùng mô hình trên máy (Tier-1).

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
5. Khi cửa sổ hiện `✅ MÁY CHỦ TIER-2 ĐÃ SẴN SÀNG`, **bạn không cần tự tìm IP**. Script đã tự dò IP, tự thử lại từ chính máy tính, rồi in ra:
   - một dòng `👉 http://192.168.x.x:8765`, đây là địa chỉ cần dán vào app;
   - một **mã QR** ngay trong cửa sổ đen;
   - trình duyệt trên máy tính cũng tự mở trang `✅ Máy chủ đang chạy`.
6. **Kiểm tra từ điện thoại:** mở **Camera** điện thoại quét mã QR (hoặc gõ đúng địa chỉ trên vào Chrome, **phải có cả `http://` và `:8765`**). Thấy trang **"✅ Máy chủ đang chạy"** là điện thoại đã thông. Trang đó cũng in sẵn đúng địa chỉ cần dán.
7. Mở app (bản **v0.2.0** trở lên — hỗ trợ quét rộng đa vật thể gộp nhãn trùng, 79 mục từ điển `approved`, 46 công thức & kịch bản demo 5 tab), vào **Từ điển → Cài đặt → Hybrid Tier 2**, nhập IP (chỉ cần `192.168.x.x`, app tự thêm `http://` và `:8765`) rồi bấm **Lưu & kiểm tra kết nối**. Thấy dòng `✅ Đã kết nối` là xong. Sang tab **Quét Live**, ô dưới cùng hiện dòng **`🖥️ Máy chủ: …`** cập nhật khoảng 1,5 giây một lần, và góc trên hiện `Quét rộng + LAN`. Bấm **📸 Khóa toàn cảnh** (hoặc chạm vào vòng tròn vật thể) để xem ảnh chụp kèm ghim số & đối chiếu sâu Tier 2.
8. Muốn tắt máy chủ: nhấn **Ctrl + C** trong cửa sổ đen, hoặc đóng cửa sổ.

## Xử lý lỗi thường gặp

| Hiện tượng | Cách xử lý |
|---|---|
| Cửa sổ báo *"May nay chua cai Python"* | Cài Python 3.12 theo bước 1. Nếu đã cài mà vẫn báo, cài lại và nhớ tick *Add to PATH* |
| Gõ `python` thì Microsoft Store tự mở | Đó là lối tắt giả của Windows. Cài Python từ python.org, hoặc tắt nó ở *Settings → Apps → Advanced app settings → App execution aliases* |
| Lỗi khi `pip` cài torch | Kiểm tra mạng. Nếu đang dùng Python 3.13/3.14 mà vẫn lỗi, cài Python **3.12**, xoá thư mục `packages\vision-harness\.venv-lan` rồi chạy lại |
| *"Cổng 8765 đang bị chiếm"* | Máy chủ đang chạy ở cửa sổ khác. Đóng cửa sổ đó, hoặc chạy `start-lan-server.bat --port 8766` rồi nhập cổng 8766 trên điện thoại |
| **Máy tính mở được nhưng điện thoại không** | Thường do tường lửa Windows, nhất là khi lỡ bấm *Cancel* ở hộp thoại tường lửa (Windows sẽ tạo luật **chặn** python). Cách sửa: bấm đúp **`mo-tuong-lua.bat`**, chọn *Yes*. File này xoá luật chặn python và mở riêng cổng TCP 8765; muốn gỡ thì chạy `mo-tuong-lua.bat -Remove`. Sau đó kiểm tra lại điện thoại có đang chung Wi-Fi không (tắt 4G/VPN). Router bật *AP isolation* hoặc Wi-Fi khách thì bật Hotspot trên điện thoại, cho máy tính kết nối vào rồi chạy lại `.bat` để lấy IP mới |
| **Cả máy tính cũng không mở được** | (a) Cửa sổ đen phải **còn mở** và đã hiện `SẴN SÀNG`; nếu cửa sổ báo lỗi hoặc đã tắt thì máy chủ chưa chạy. (b) Gõ đủ `http://IP:8765`; thiếu `:8765` hay dùng `https://` đều không vào được. (c) Đừng dùng địa chỉ ví dụ `192.168.1.10` trong ô nhập của app; hãy dùng đúng IP mà cửa sổ đen in ra. (d) Tắt VPN trên máy tính |
| Có nhiều URL được in ra | Dùng dòng `👉` đầu tiên: script đã tự thử và chọn IP mở được. Các IP đánh dấu ✗ là card mạng ảo (VirtualBox/Hyper-V/VPN), bỏ qua |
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
