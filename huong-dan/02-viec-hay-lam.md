# Việc hay làm: hướng dẫn từng bước

Mọi lệnh dưới đây gõ trong **Terminal của VS Code** (menu *Terminal → New Terminal*), đứng ở thư mục dự án.
Không quen gõ lệnh? Cứ nói với Claude Code: *"chạy thử web cho mình"*, *"chạy kiểm tra"*… và Claude sẽ làm giúp.

---

## 1. Chạy thử web trên máy

```bash
python serve.py
```

Rồi mở <http://localhost:8765/> (web khách) hoặc <http://localhost:8765/admin/> (trang quản lý).

- Dùng `serve.py`, **đừng dùng** `python -m http.server`: web bỏ đuôi `.html` trong đường dẫn, server có sẵn của Python không hiểu kiểu đó nên báo lỗi 404 khắp nơi.
- Không mở file `.html` bằng cách nhấp đúp, vì sẽ lỗi.
- ⚠️ Bản chạy thử **dùng dữ liệu thật**. Bấm xoá trong admin ở máy cũng là xoá thật.

### Xem thử trên điện thoại

```powershell
.\serve.ps1        # chạy server + in ra đường link để mở trên điện thoại
```

Điện thoại phải dùng **cùng wifi** với máy tính. Đổi chỗ làm việc thì địa chỉ đổi theo, cứ chạy lại `serve.ps1` là có link mới.

Lần đầu cần mở cổng 8765 trên tường lửa Windows (chỉ làm **một lần**, mở PowerShell bằng quyền Admin):

```powershell
New-NetFirewallRule -DisplayName 'Ler Ther local dev 8765' -Direction Inbound -Action Allow `
  -Protocol TCP -LocalPort 8765 -Profile Any -RemoteAddress LocalSubnet
```

Wifi chung (quán cà phê, toà nhà) hay chặn các máy nói chuyện với nhau. Khi đó bật **điểm phát wifi trên điện thoại**,
cho máy tính kết nối vào, rồi chạy lại `serve.ps1`.

---

## 2. Chạy kiểm tra tự động (bắt buộc trước khi đưa lên mạng)

Có 12 trang kiểm tra, tổng cộng khoảng **1.000 ca thử**: giá, form, lịch, bảo mật, giao diện điện thoại… Các trang này dùng **dữ liệu giả**,
chạy bao nhiêu lần cũng không đụng đơn thật.

**Cách 1, bấm nút:** đang chạy `serve.py` thì mở <http://localhost:8765/test/> → bấm **Chạy tất cả** → chờ 4–6 phút,
để nguyên tab đó trên màn hình. Xong sẽ hiện ✓ xanh hoặc ✕ đỏ cho từng trang.

**Cách 2, dòng lệnh** (mở thêm 1 cửa sổ Terminal, cửa sổ kia vẫn đang chạy `serve.py`):

```bash
python test/chay-tat-ca.py
```

Cuối cùng in ra `TỔNG KẾT: 13/13 mục đạt — tất cả đạt` (12 trang + 1 bước kiểm file tài liệu). Có dòng ✕ thì **đừng đưa lên mạng**: chép dòng đỏ đó gửi cho Claude để sửa.

---

## 3. Đưa bản mới lên mạng ("push", "uplive")

1. Chạy thử và tự xem lại trên máy (mục 1), chạy kiểm tra đạt hết (mục 2).
2. Lưu thay đổi và đẩy lên GitHub:
   ```bash
   git add -A
   git commit -m "Mô tả ngắn bản cập nhật"
   git pull --rebase origin main
   git push origin main
   ```
   Dòng `git pull --rebase` lấy về phần GitHub tự làm mỗi sáng (link gửi khách `mau/`, `sitemap.xml`); thiếu dòng này
   lệnh push có thể báo lỗi "rejected".
3. Đợi khoảng 1 phút, GitHub Pages tự cập nhật. Mở <https://lertherblooming.vn>, bấm **Ctrl+F5** để xem bản mới.
   Kiểm bằng lệnh (`--ssl-no-revoke` là bắt buộc trên máy này):
   ```bash
   curl --ssl-no-revoke -s https://lertherblooming.vn/ | head
   ```
4. **Ghi nhật ký:** admin → **Cài đặt web** → phần **Nhật ký** → thêm bản cập nhật mới (hoặc dán câu SQL `insert into changelog …` mà Claude soạn sẵn)
   để Ler cùng đọc và góp ý.

> Làm cùng Claude: Claude chỉ đẩy lên mạng **khi bạn nói rõ** ("push đi"). Quy trình quen thuộc là: Claude sửa → chạy
> kiểm tra → mở sẵn trình duyệt cho bạn xem → bạn duyệt → bạn bảo "push" → Claude đẩy lên, kiểm bản thật, soạn câu nhật ký.

---

## 4. Chạy một file SQL (cập nhật kho dữ liệu)

Khi Claude báo *"cần chạy file supabase/xx_….sql"*:

1. Vào <https://supabase.com> → đăng nhập → mở dự án của shop.
2. Menu bên trái: **SQL Editor** → **New query**.
3. Mở file `.sql` đó trong VS Code → chọn hết (Ctrl+A) → chép (Ctrl+C) → dán vào Supabase.
4. Bấm **Run**. Thấy "Success" là xong.

- Mọi file đều **chạy lại được nhiều lần** mà không hỏng gì. Không chắc đã chạy chưa thì cứ chạy lại.
- Admin tự kiểm database mỗi lần mở: thiếu file nào sẽ hiện **khung vàng** ở đầu tab Đơn hàng ghi đúng tên file cần chạy.
- Danh sách đầy đủ + file nào đã chạy: [supabase/README.md](../supabase/README.md).

---

## 5. Sao lưu dữ liệu (mỗi tháng 1 lần)

Admin → mục **Công cụ** (cuối menu; điện thoại: bấm nút Menu trước) → **Tải file sao lưu**. Bạn nhận về 1 file Excel gồm đơn hàng, khách, chi phí,
nguyên liệu, mẫu hoa, bộ sưu tập, ảnh, đánh giá, nhật ký, cài đặt liên hệ. Cất file lên Google Drive.

- File **không chứa ảnh** (chỉ chứa đường link tới ảnh) và **không chứa mật khẩu / mã bí mật** của email.
- Khung sao lưu chuyển màu cam khi máy đó đã hơn 30 ngày chưa sao lưu. Ngày sao lưu được nhớ riêng theo từng máy.
- Shop chọn **sao lưu bằng tay mỗi tháng** (23/12/2026), chưa làm tự gửi email sao lưu.

---

## 6. Công việc hằng ngày trong trang quản lý

| Việc | Ở đâu |
|---|---|
| Lên đơn mới (khách chốt qua Facebook/Zalo) | Tab **Đơn hàng** → nút ＋ |
| Xem hôm nay giao gì | Tab **Lịch giao** (hoặc Đơn hàng → chip *Giao hôm nay*) |
| Ghi nhận khách chuyển khoản, mở mã QR | Mở đơn → nút **Mã QR** → *Đã nhận tiền* |
| Ghi chi phí (mua hoa, giấy gói, ship…) | Tab **Sổ chi phí** → nút ＋ |
| Xem doanh thu, lãi, mẫu bán chạy, khách tới từ đâu | Tab **Báo cáo** |
| Đăng mẫu hoa mới, đổi giá, chọn mẫu lên trang chủ (ngôi sao) | Tab **Sản phẩm** |
| Mẫu mới gần giống mẫu cũ (chỉ khác ảnh, tên) | Mở mẫu cũ → **Tạo mẫu tương tự** (điện thoại: nút ⋯ cuối form) → thêm ảnh, sửa tên → **Lưu** |
| Tạm giấu 1 mẫu theo mùa (vd đèn Trung thu) mà không xoá | Mở mẫu → tắt **Hiện trên web** → **Lưu**. Bật lại là hiện như cũ (cần chạy file SQL 43 một lần) |
| Đổi thứ tự mẫu khách thấy | Tab **Sản phẩm** → **Sắp xếp** (điện thoại: nút ⋯) → bấm **Dời** ở mẫu cần dời → bấm **Đặt vào đây** ở chỗ mới |
| Gửi khách cả 1 nhóm mẫu (1 bộ sưu tập, 1 tầm giá) | Tab **Sản phẩm** → bấm chip bộ sưu tập và / hoặc tầm giá → **Chép link** trên thanh xanh |
| Mở / tắt / hẹn ngày cho bộ sưu tập | Tab **Bộ sưu tập** |
| Đăng ảnh hoa đã giao | Tab **Khoảnh khắc** → nút **Tải ảnh lên** (đang ở trong album thì ảnh vào thẳng album đó) |
| Cho khách bấm từ ảnh Khoảnh khắc sang đúng mẫu hoa | Khoảnh khắc → bấm ảnh → **Mẫu hoa trong ảnh** → chọn mẫu → **Lưu** (cần chạy file SQL 43 một lần) |
| Đưa nhiều ảnh lên đầu / chuyển album / xoá một lượt | Khoảnh khắc → mở album → nút **Chọn** → chạm các ảnh → thanh dưới đáy |
| Sửa số điện thoại, địa chỉ, ảnh trang chủ, thông báo đầu trang, chính sách, tài khoản nhận tiền, mã đo lường; bật / tắt đặt hàng trên web | Mục **Cài đặt web** (nhóm *Trang web* trên menu) |
| Sửa dòng chữ trên ảnh lớn trang chủ + 3 ô cam kết ngay dưới (Giao tận nơi…) | Cài đặt web → phần **Ảnh & thông báo** → khối **Chữ đầu trang chủ** → **Lưu** (cần chạy file SQL 42 một lần) |
| Mở xem web khách | Cài đặt web → nút **Xem website** (góc trên bên phải) |
| Gửi khách link 1 mẫu (Zalo / Facebook hiện ảnh + tên + giá) | Tab **Sản phẩm** → nút **Chép link** trên dòng mẫu (hoặc trong form sửa mẫu) → dán gửi khách |
| Gửi khách link "các mẫu tầm 400–500k" | `lertherblooming.vn/san-pham?gia=400-500` (các tầm khác: `duoi-300`, `300-400`, `tren-500`; thêm `&sap=gia` = giá thấp trước) |
| Đọc / ghi nhật ký cập nhật web, góp ý cho nhau | Cài đặt web → phần **Nhật ký** |
| Sao lưu dữ liệu, bật / tắt xác thực 2 lớp, đổi mật khẩu, đăng xuất mọi máy, làm nhẹ ảnh cũ | Mục **Công cụ** (cuối menu) |
| Thêm / gỡ người quản trị (vd tài khoản riêng cho Ler), quên mật khẩu | Supabase + file `supabase/41_nguoi_quan_tri.sql` — xem [07-bao-mat-tai-khoan.md](07-bao-mat-tai-khoan.md) mục 6 |

Email tự động (qua Brevo): **đơn mới từ web** → báo shop ngay; **8:30 sáng** → nhắc các đơn giao trong 2 ngày tới;
**trước giờ giao 2 tiếng** → nhắc đơn có hẹn giờ.

### Cài trang quản lý như app trên điện thoại (tuỳ chọn)

- **iPhone:** mở `lertherblooming.vn/admin/` bằng **Safari** → nút **Chia sẻ** → **Thêm vào MH chính**.
- **Android / máy tính:** mở admin bằng **Chrome** → menu ⋮ → **Cài đặt ứng dụng** (hoặc "Thêm vào màn hình chính").

App có biểu tượng bông hoa trên nền xanh, mở toàn màn hình không có thanh địa chỉ. Lần đầu mở app phải **đăng nhập lại**
(app tách riêng khỏi trình duyệt; đã bật 2 lớp thì nhập thêm mã 6 số). App không có nút tải lại: để app chạy nền **quá 30 phút**
rồi mở lại là tự tải đơn mới, trừ khi đang mở dở một form (không bao giờ mất chữ đang gõ). Mất mạng lúc mở app thì hiện
trang "Chưa có mạng", có mạng lại là tự vào.

---

### Link gửi khách `/mau/<số>` (khung xem trước có ảnh)

Gửi link `chi-tiet?id=…` lên Zalo / Facebook chỉ hiện ảnh chung của shop. Link **`lertherblooming.vn/mau/<số>`** (nút
**Chép link** ở tab Sản phẩm, hoặc khách bấm **Gửi cho bạn** trên trang mẫu) hiện đúng ảnh + tên + giá mẫu đó, bấm vào là
mở trang mẫu như thường.

- Mỗi sáng **5:00** GitHub tự làm lại link cho mọi mẫu (mẫu mới, đổi giá, đổi ảnh). Mẫu vừa đăng trong ngày: link vẫn mở
  đúng mẫu, chỉ khung xem trước là ảnh chung tới sáng hôm sau (nút Chép link sẽ báo).
- Cần ngay không chờ sáng: vào GitHub → repo → tab **Actions** → **Trang chia sẻ mẫu hoa** → **Run workflow**, đợi ~3 phút.
- Zalo / Facebook nhớ khung xem trước cũ của 1 link một thời gian: đổi ảnh xong mà Facebook vẫn hiện ảnh cũ thì dán link vào
  <https://developers.facebook.com/tools/debug/> → **Scrape Again**.

---

## 7. Đo lượt xem web (Google Analytics + Clarity)

Mã đã được dán sẵn ở admin → **Cài đặt web** → phần **Đo lường**. Muốn tắt đo lường thì xoá trống 2 ô đó. Web chỉ đếm lượt xem trên trang thật;
máy đã đăng nhập admin (máy của shop) sẽ không bị đếm để số liệu không lẫn lượt xem của chính shop.

- Google Analytics: <https://analytics.google.com> (lượt xem, khách tới từ đâu).
- Microsoft Clarity: <https://clarity.microsoft.com> (xem lại khách bấm, cuộn ở đâu trên web).
