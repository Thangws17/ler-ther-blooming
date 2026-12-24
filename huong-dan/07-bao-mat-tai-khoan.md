# Bảo mật tài khoản: làm 1 lần, mỗi việc 2–5 phút

Web và trang quản lý đã được gia cố (23/12/2026). Chỗ dễ bị tấn công nhất còn lại là **tài khoản của shop**: ai lấy
được mật khẩu email, GitHub hay Supabase là lấy được cả shop: đơn hàng, sổ khách, cả trang web. Trang này liệt kê việc
cần làm, theo thứ tự quan trọng. Làm xong mục nào thì đánh dấu mục đó.

---

## 1. Bật xác thực 2 lớp cho admin (quan trọng nhất)

**Xác thực 2 lớp** = ngoài mật khẩu, lúc đăng nhập còn phải gõ **mã 6 số** hiện trên điện thoại của bạn (mã đổi mỗi
30 giây). Kẻ gian có lộ mật khẩu cũng không vào được, vì không cầm điện thoại của bạn.

**Cần trước:** 1 app tạo mã trên điện thoại, chọn 1 trong các app: *Google Authenticator*, *Microsoft Authenticator*,
hoặc app **Mật khẩu** có sẵn trên iPhone (mục "Mã xác minh"). App nào cũng được.

> Ler chưa có tài khoản riêng (còn đăng nhập bằng tài khoản của bạn)? Làm **mục 6** trước, rồi mỗi người bật 2 lớp
> cho tài khoản của mình.

**Cách bật** (mỗi người tự bật cho tài khoản của mình, trên điện thoại của mình):

1. Mở admin → mục **Công cụ** (cuối menu; điện thoại: bấm nút Menu trước) → thẻ **Bảo mật tài khoản** → bấm **Bật 2 lớp**.
   (Hoặc bấm dòng nhắc "Chưa bật xác thực 2 lớp" ở đầu tab Đơn hàng.)
2. Mở app tạo mã → thêm tài khoản → **quét mã QR** trên màn hình. Đang mở admin ngay trên điện thoại thì bấm dòng
   **"Bấm để thêm thẳng vào app lấy mã"**, hoặc bấm **Chép khoá** rồi dán vào app.
3. Gõ **6 số** app vừa hiện → **Xác nhận**. Xong: thẻ ghi "✓ Đã bật xác thực 2 lớp".

**Sau khi cả hai tài khoản đã bật:** dán file `supabase/40_xac_thuc_2_lop.sql` vào Supabase SQL Editor → **Run**
(cách chạy: [02-viec-hay-lam.md](02-viec-hay-lam.md) mục 4). File này bắt **kho dữ liệu** cũng đòi mã. Kẻ gian có
mật khẩu, kể cả khi gọi thẳng vào kho mà không qua trang admin, vẫn không đọc được đơn hay sổ khách. Chạy sớm cũng
không sao: tài khoản chưa bật 2 lớp vẫn vào như cũ.

**Dùng hằng ngày:**

- Máy đã đăng nhập rồi thì **không hỏi mã nữa**. Chỉ hỏi khi đăng nhập trên máy mới, trình duyệt mới, hoặc trong app
  admin mới cài trên màn hình chính.
- Muốn tắt: thẻ Bảo mật tài khoản → **Tắt 2 lớp** → nhập lại mật khẩu.

**Mất / đổi điện thoại** (không còn app tạo mã):

1. Đăng nhập <https://supabase.com> → dự án → **SQL Editor**.
2. Mở file `supabase/40_xac_thuc_2_lop.sql`, chép câu trong khung **"MẤT ĐIỆN THOẠI"** ở đầu file, thay email ví dụ
   bằng email đăng nhập admin của mình → **Run**.
3. Tài khoản trở về chỉ cần mật khẩu → đăng nhập → bật lại 2 lớp với điện thoại mới.

Trong lúc đó người kia vẫn vào trang quản lý bằng **tài khoản của họ** (mục 6), shop không bị đứng việc.

> Vì vậy **tài khoản Supabase phải giữ thật chắc** (mục 2 bên dưới). Đó là "chìa khoá dự phòng" của admin.

**Đăng xuất mọi máy:** khi nghi bị lộ mật khẩu hoặc mất máy: thẻ Bảo mật tài khoản → **Đăng xuất mọi máy**. Mọi máy
đang đăng nhập **tài khoản này** (kể cả máy đang cầm) phải đăng nhập lại. Sau đó đổi mật khẩu: thẻ Bảo mật tài
khoản → **Đổi mật khẩu**.

> Nút **Đăng xuất** thường (góc trên) giờ chỉ thoát **máy đang dùng**. Trước 23/12/2026, lúc 2 người còn dùng chung 1
> tài khoản, bấm Đăng xuất trên laptop là điện thoại người kia cũng bị văng ra.

---

## 2. Bật 2 lớp cho các tài khoản "chìa khoá"

Mỗi tài khoản dưới đây mà lọt vào tay kẻ gian là mất một phần của shop. Tên menu có thể đổi theo thời gian: không thấy
thì vào phần cài đặt tài khoản, tìm chữ **"bảo mật"**, **"2 lớp"**, **"2 bước"** hoặc **"two-factor"**.

| Tài khoản | Lọt vào tay kẻ gian thì sao | Bật ở đâu (gợi ý) |
|---|---|---|
| **Email chính** (Gmail dùng đăng ký mọi thứ) | Đặt lại được mật khẩu của **mọi** tài khoản khác | <https://myaccount.google.com> → Bảo mật → Xác minh 2 bước |
| **GitHub** (`Thangws17`) | Sửa được web thành trang lừa đảo mang tên shop | <https://github.com> → Settings → Password and authentication |
| **Supabase** | Đọc / xoá được mọi đơn, sổ khách; gỡ được 2 lớp của admin | <https://supabase.com> → góc trên phải (tài khoản) → Account preferences / Security |
| **PA Việt Nam** (tên miền + hộp mail) | Chuyển tên miền đi chỗ khác = mất web | Trang quản lý tài khoản PA → mục bảo mật. Không có 2 lớp thì ít nhất đặt mật khẩu riêng, thật dài |
| **Brevo** (gửi mail) | Gửi mail lừa đảo mang tên shop tới khách | <https://app.brevo.com> → tài khoản → Security |
| **Facebook, Instagram** của shop | Mất kênh chốt đơn chính, kẻ gian nhắn khách đòi chuyển khoản | Trung tâm tài khoản → Mật khẩu và bảo mật → Xác thực 2 yếu tố |
| **Zalo** của shop | Như trên | Trong app Zalo → Cài đặt → Tài khoản và bảo mật |

---

## 3. Cất "mã dự phòng"

Nơi nào bật 2 lớp cũng đưa cho bạn một dãy **mã dự phòng** (recovery codes / backup codes), dùng khi mất điện thoại.

- **In ra hoặc chép tay vào sổ**, cất chỗ an toàn ở nhà. Đừng chụp màn hình để lẫn trong album ảnh.
- Tốt nhất mỗi người có **2 chỗ lấy được mã**: app trên điện thoại + app trên máy tính bảng, hoặc bật sao lưu trong app
  (Google Authenticator sao lưu vào tài khoản Google, Microsoft Authenticator sao lưu vào iCloud).

---

## 4. Mật khẩu và lừa đảo

- Mỗi nơi **một mật khẩu khác nhau**, dài từ 12 ký tự. Để điện thoại / Chrome tự tạo và tự nhớ.
- Không gửi mật khẩu hay mã 6 số qua Zalo / Messenger, **kể cả cho nhau**.
- Không ai từ Supabase, GitHub, ngân hàng hay "bộ phận hỗ trợ" lại **hỏi mã 6 số** của bạn. Ai hỏi là lừa đảo.

---

## 5. Sao lưu mỗi tháng (shop tự bấm)

Shop đã chọn **sao lưu bằng tay mỗi tháng 1 lần** (23/12/2026), chưa làm tự động gửi email.
Admin → mục **Công cụ** → **Tải file sao lưu** → gửi file vào email hoặc Google Drive.
Quá 30 ngày chưa tải thì đầu tab Đơn hàng có dòng nhắc.

---

## 6. Mỗi người một tài khoản (thêm tài khoản cho Ler, quên mật khẩu)

Từ 24/12/2026 mỗi người đăng nhập trang quản lý bằng **tài khoản riêng**, không dùng chung 1 tài khoản nữa. Hai tài
khoản **quyền ngang nhau**: xem, sửa được mọi thứ như nhau. Nhớ tài khoản nào thì vào bằng tài khoản đó.

Lợi: mã 6 số nằm trên điện thoại của chính mình; "Đăng xuất mọi máy", "Đổi mật khẩu" không làm phiền người kia;
lịch sử đổi tài khoản nhận tiền (Cài đặt web → Đặt hàng & tiền) và mail cảnh báo ghi rõ **ai** đổi.

**Thêm tài khoản** (làm 1 lần, khoảng 3 phút, người đang có tài khoản làm):

1. Đăng nhập <https://supabase.com> → dự án → **Authentication** → **Users** → nút **Add user** → **Create new user**.
   Điền email của Ler + 1 **mật khẩu tạm** (ít nhất 8 ký tự), để nguyên dấu tick **Auto Confirm User** → **Create user**.
2. Mở file `supabase/41_nguoi_quan_tri.sql`, chép **cả file** vào **SQL Editor**, thay `email_cua_ler@vi-du.com` bằng
   email vừa tạo → **Run**. Bảng kết quả phải có **2 email**. Chỉ sửa email trong SQL Editor, đừng lưu email thật vào
   file trong thư mục dự án (thư mục này công khai trên GitHub).
3. Ler mở trang quản lý (đang vào bằng tài khoản của bạn thì bấm **Đăng xuất** trước), đăng nhập bằng email + mật
   khẩu tạm → mục **Công cụ** → thẻ **Bảo mật tài khoản**:
   bấm **Đổi mật khẩu** (đặt mật khẩu riêng của Ler), rồi **Bật 2 lớp** bằng **điện thoại của Ler** (mục 1).
4. Máy dùng chung (laptop của shop): lần đầu mỗi người đăng nhập, trình duyệt hỏi "Lưu mật khẩu?" → **Lưu**. Lần sau
   bấm vào ô Email là chọn được tài khoản, mật khẩu tự điền.

Thẻ Bảo mật tài khoản ghi **"Đang đăng nhập: …"**: nhìn là biết máy đang ở tài khoản ai. Muốn sang tài khoản kia:
**Đăng xuất** → đăng nhập bằng tài khoản kia.

> Tài khoản đã bật 2 lớp thì đăng nhập ở máy mới cần mã trên **điện thoại của chủ tài khoản đó**. Vì vậy mỗi người dùng
> tài khoản của mình là gọn nhất. Muốn tách hẳn thì sau khi Ler có tài khoản riêng, bạn cũng **Đổi mật khẩu** tài
> khoản của mình (Ler từng biết mật khẩu cũ). Không bắt buộc.

**Đổi mật khẩu:** thẻ Bảo mật tài khoản → **Đổi mật khẩu** → gõ mật khẩu đang dùng + mật khẩu mới 2 lần. Đổi xong,
máy khác đang đăng nhập tài khoản đó phải đăng nhập lại; máy đang cầm giữ nguyên.

**Đăng nhập xong thấy khung đỏ "Tài khoản … chưa có trong danh sách quản trị":** email đó chưa được thêm (chưa làm
bước 2, hoặc gõ sai email lúc thay) → làm lại bước 2 với đúng email ghi trong khung đỏ.

**Quên mật khẩu:** trang quản lý chưa có nút "Quên mật khẩu". Người còn nhớ mật khẩu vào Supabase → **SQL Editor** →
chạy câu **QUÊN MẬT KHẨU** ở cuối file 41 (đặt 1 mật khẩu tạm mới cho người quên) → người quên đăng nhập bằng mật khẩu
tạm → **Đổi mật khẩu** ngay.

**Gỡ một người** (không còn làm cùng): câu **GỠ** ở cuối file 41 → mất quyền ngay, kể cả máy đang mở sẵn.
