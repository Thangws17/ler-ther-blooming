# Database (Supabase) và file SQL

<!-- Tách từ CLAUDE.md (11/10/2026). Ghi chú kỹ thuật cho người sửa code / Claude — người dùng thường
     xem huong-dan/00-bat-dau-tu-day.md. Mỗi mục: lỗi đã từng xảy ra + cách làm đúng. Thêm bẫy mới vào ĐÚNG file chủ đề. -->

Bảng, hàm SQL, luật bảo mật, cách viết/chạy file SQL, sao lưu. Đọc trước khi sửa thứ gì trong `supabase/` hoặc chỗ ghi database.

- **`place_order` được định nghĩa ở 3 file SQL.** `01_orders_setup_full.sql` là bản gốc (chạy các file sau là bị thay).
  Bản hiện hành (11 tham số, có `p_email`) nằm ở CẢ `15_notifications_v2.sql` lẫn `35_gia_co_tao_don.sql` — file 35 chép
  NGUYÊN hàm của file 15 để chỉ cần dán 1 file ngắn; `test-do-tin-cay` kiểm 2 bản giống hệt nhau. **Sửa RPC thì sửa cả 15
  lẫn 35**, rồi đưa shop dán file 35. Ba bản cũ 10 tham số (thư mục `da-thay-the/`) đã xoá 16/11/2026, còn trong lịch sử git.
  Từ SQL 35 (shop chạy 16/11/2026): quyền miễn chống spam lấy từ `la_quan_tri()`, tài khoản đăng nhập ngoài danh sách quản trị
  bị từ chối (`KHONG_CO_QUYEN`). Khoá `pg_advisory_xact_lock(72638135)` dùng chung cho MỌI lượt tạo đơn, giữ tới khi xong —
  các lượt đặt cùng lúc xếp hàng nên đếm giới hạn không bị lọt. Đừng đổi sang khoá riêng từng SĐT (vẫn phải giữ giới hạn
  toàn web 20 đơn/10 phút). Khách mới thêm bằng `on conflict (phone)` nên 2 máy thêm cùng số một lúc không lỗi.
- **Supabase trả TỐI ĐA 1000 dòng mỗi lần hỏi — quá mốc là THIẾU mà không báo lỗi.** Chỗ nào đọc cả bảng (không lọc theo
  khoảng ngày / không phân trang) phải dùng `docHetTrang(() => sb.from(…)…order(…, 'id'))` trong admin (16/11/2026; Lịch giao,
  doanh thu Sổ chi phí, sổ Khách hàng). `taoQ` phải tạo câu hỏi MỚI mỗi lần và xếp có `id` cuối để trang không chồng/lọt.
  Báo cáo dùng `bcLayDon()`, sao lưu dùng `layHetBang()` — cùng cách.
- **Chỉ mục bảng đơn (SQL 36, 16/11/2026)**: `created_at`, `delivery_date`, `customer_id`, `lower(customer_email)` + `expenses.expense_date`.
  Thêm truy vấn lọc theo cột mới thường xuyên (cron, place_order) thì cân nhắc thêm chỉ mục ở file SQL mới.
- **Hàm nhắc lịch `send_delivery_reminders()` chỉ còn ở `15_notifications_v2.sql`** (Brevo). File 16 trước đây định nghĩa
  lại bản Telegram/Resend cũ → chạy lại 16 là đè mất bản mới, mất email nhắc 8:30. File 16 giờ chỉ tạo extension + bảng
  `app_settings`; file 15 cũng tự tạo nền đó nên không phụ thuộc thứ tự. Mọi chữ ghép vào HTML email phải qua `html_esc()`,
  và chuỗi `'…' || cột` phải `coalesce` từng cột (1 cột null = cả dòng biến mất khỏi `string_agg`).
- **Kho ảnh: người lạ từng LIỆT KÊ được mọi file** (kể cả `expenses/` hoá đơn) qua `/storage/v1/object/list/images`
  dù bảng đã khoá (kiểm 01/10/2026). `supabase/27_khoa_liet_ke_anh.sql` thêm luật RESTRICTIVE `chi quan tri select` trên
  `storage.objects`. Link ảnh công khai vẫn xem được bình thường (kho public không qua luật SELECT).
- **Admin kiểm quyền sau đăng nhập** (`kiemQuyenQuanTri()` → rpc `la_quan_tri`): tài khoản không có trong `quan_tri` thấy
  cảnh báo đỏ `#canhBaoQuyen` (ghi đúng email đó + chỉ file 41) thay vì danh sách trống không lời giải thích.
- **Thêm người quản trị = `supabase/41_nguoi_quan_tri.sql` (24/12/2026, mỗi người 1 tài khoản)**. Đăng ký đã TẮT nên tài
  khoản phải tạo ở Dashboard (Authentication → Users → Add user), rồi file 41 thêm vào `quan_tri`. **Đừng** tạo tài khoản bằng
  `insert into auth.users` (thiếu `auth.identities` / cột token NULL là hỏng đăng nhập); **đừng** tự thêm người vào
  `quan_tri` bằng trigger hay RPC gọi từ admin (lọt phiên admin là kẻ gian tự cấp quyền cho tài khoản khác). File 41 chỉ
  SỬA `auth.users.email_confirmed_at` (lỡ bỏ tick Auto Confirm) trong khối bắt lỗi quyền, và có câu đặt lại mật khẩu khi
  quên (`extensions.crypt(…, extensions.gen_salt('bf', 10))` — admin không có luồng "Quên mật khẩu": link khôi phục
  Supabase mở về địa chỉ "Site URL", admin chưa có màn đặt mật khẩu mới để nhận link đó). Repo công khai → file chỉ mang email mẫu `@vi-du.com`
  (test-xac-thuc kiểm).
- **File SQL đánh số theo thứ tự chạy** (`01_` → `42_`; mục lục + "đã chạy chưa" ở `supabase/README.md`); `17_rls_lockdown.sql` luôn chạy cuối cùng khi dựng lại DB. Đổi tên file SQL thì phải sửa cả 2 thông báo trong `admin/index.html` đang nhắc tên file (`14_changelog_setup`, `03_order_phone_snapshot`) **và** bảng `SQL_DAU_HIEU`.
  **File SQL mới có thêm bảng/cột → thêm 1 dòng vào `SQL_DAU_HIEU` (admin, mục "Kiểm file SQL đã chạy chưa")**:
  Admin (lúc mở, khung ở đầu Đơn hàng) tự đọc thử đúng cột đó, database báo "không có cột" là hiện khung vàng nhắc chạy file (11/10/2026).
  Đủ hết thì máy NHỚ 7 ngày (`lt_sqlDu`, 07/11/2026 — trước đó mỗi lần mở admin tốn ~9 lượt hỏi chỉ để biết "đủ"); khoá
  nhớ gồm danh sách file trong `SQL_DAU_HIEU` nên thêm dòng mới là máy tự kiểm lại ngay. Muốn kiểm lại tức thì: xoá
  `lt_sqlDu` trong bộ nhớ trình duyệt (hoặc đợi 7 ngày).
  Và thêm 1 dòng vào bảng trong `supabase/README.md`.
- **Trạng thái đơn bị database khoá chỉ nhận 6 giá trị** (`supabase/19_order_status_check.sql`), phải
  khớp y hệt `ORDER_STATUSES` trong admin. Thêm/đổi tên trạng thái: sửa SQL **trước**, rồi mới sửa JS —
  ngược lại thì lưu đơn bị từ chối. Mọi chỗ ghi status đều phải lấy từ `ORDER_STATUSES`, đừng gõ tay chuỗi.
- **`gallery_categories` giờ CHỈ của Thư viện ảnh.** Không còn dùng chung với sản phẩm nữa —
  đổi tên / xoá nhóm ảnh không đụng gì tới mẫu hoa. Cột `products.category` vẫn còn nhưng
  **chỉ là ghi chú** (tên BST đầu tiên, cho dễ đọc file sao lưu) — đừng lọc/hiển thị theo nó.
- **Giá sản phẩm lưu dạng TEXT** (`"600,000đ"`, `"Liên hệ"`, `"Từ 2xx (Theo size order)"`) — luôn qua `fmtPrice()` (web) /
  `fmtPriceText()` (admin), cả hai gọi **`hienGia()`** trong dungchung.js; đừng coi là số. Trước 03/10 hai hàm đó dồn MỌI chữ số
  lại: "Từ 50000" → "50.000đ" (mất "Từ"), "Từ 300.000 - 500.000" → "300.000.500.000đ". Giá thấp nhất trang chủ dùng `soGiaDau()`.
- **Giá sản phẩm có loại dạng CHỮ CÓ SỐ**: `"Từ 2xx (Theo size order)"`. Viết SQL kiểu "bỏ hết ký tự
  không phải số" sẽ biến nó thành giá **2 đồng**. Xem `supabase/18_price_normalize.sql` để biết cách lọc
  đúng (chỉ đổi chuỗi thuần số tiền). **`place_order` từng dính đúng lỗi này** (đơn web đặt sản phẩm
  "Từ 2xx" bị ghi đơn giá 2đ) — đã sửa trong `15_notifications_v2.sql` bằng cùng điều kiện lọc.
- **Nguồn khách `orders.nguon` (SQL 33)**: chip "Khách tới từ" trong form Thêm/Sửa đơn (`NGUON_KHACH`, `nguonVe(k, v, coCot)`),
  form Thêm đơn nhớ lần trước (`lt_nguonCuoi`). Database KHÔNG khoá giá trị (chỉ ≤ 30 ký tự) — thêm chip chỉ sửa mảng JS.
  Đơn web tự ghi `'Web'` bằng trigger (vai `anon`), không sửa `place_order`. Chưa chạy SQL 33 → chip ẩn, hiện nhắc chạy file.
- **Mail nhắc trước giờ giao 2 tiếng** (`supabase/25_nhac_truoc_gio_giao.sql`, cron 5 phút/lần): SQL đọc giờ từ ghi chú bằng
  `gio_giao_cua()` — regex của nó phải khớp `MAU_GIO` trong dungchung.js. Chỉ nhắc đơn "Mới"/"Đã xác nhận"; cột
  `orders.nhac_gio_da_gui` nhớ đã nhắc cho giờ nào (đổi giờ → nhắc lại). Đổi "2 tiếng": sửa `v_truoc` trong SQL **và**
  `NHAC_TRUOC_PHUT` trong admin (dòng "Mail nhắc lúc …" dưới ô giờ + nhãn cam "còn 1g20"/đỏ "tới giờ" của `gioBadge()`).
- **Sao lưu Excel (`admin/xlsx.js` + `taiSaoLuu()` trong admin)** tự viết file .xlsx, KHÔNG thêm thư viện.
  Thêm bảng mới vào database thì thêm vào `SAO_LUU_BANG`; cột lạ tự nối vào cuối nên không mất dữ liệu,
  nhưng khai báo thì có tên cột tiếng Việt. **Tuyệt đối không thêm `app_settings`** (chứa token). Ngày sao
  lưu gần nhất nhớ theo TỪNG MÁY (localStorage `lt_saoLuuCuoi`), không phải toàn shop.
- **`la_quan_tri()` có ở CẢ file 24 lẫn file 40 (23/12/2026) — sửa thì sửa cả hai, y hệt nhau** (test-xac-thuc so khớp từng
  chữ). Bản hiện tại: có trong `quan_tri` VÀ (phiên `aal2` HOẶC tài khoản chưa có mã nào `verified` trong `auth.mfa_factors`).
  Chạy lại file 24 bản cũ là MẤT lớp mã → vì vậy file 24 cũng mang bản mới. Mọi luật "chi quan tri", kho ảnh (27), tạo đơn
  (15/35), chốt trưng bày (38) đều hỏi hàm này → khoá theo hết. File 40 thêm `phien_2_lop()` (chỉ `authenticated` gọi được,
  chỉ trả tình trạng của chính người hỏi) để admin biết file đã chạy. **Mất điện thoại**: câu `delete from auth.mfa_factors …`
  trong khung đầu file 40 → ai vào được Supabase là gỡ được 2 lớp, nên tài khoản Supabase phải bật 2 lớp (huong-dan/07).
- **SQL 43 (25/12/2026): `products.an_khoi_web` + `gallery.product_id` — 2 cột "có thể chưa có".** Admin dò cột bằng dòng
  đầu tiên đã tải (`spCoCotAn = 'an_khoi_web' in products[0]`, `kkCoCotMau = 'product_id' in galleryItems[0]`): chưa có thì KHOÁ
  công tắc / ô kèm tên file và Lưu KHÔNG gửi cột đó (gửi cột chưa có = database báo lỗi, mất cả lần lưu). Web: chỗ nào hỏi
  `select` có tên cột này phải có đường lùi khi chưa chạy (`docMauNhe` hỏi lại không có `an_khoi_web`); chỗ khác dùng `select('*')`
  rồi `mauDangAn(p)` (`p.an_khoi_web === true` — không có cột = mẫu đang hiện). Xoá mẫu thì ảnh gắn mẫu tự bỏ gắn
  (`on delete set null`). Thêm chỗ lọc mẫu mới ở web → nhớ bỏ mẫu ẩn (xem web-khach.md "Mẫu tạm ẩn").
