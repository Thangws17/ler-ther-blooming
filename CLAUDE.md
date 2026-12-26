# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Bối cảnh

Website + hệ quản lý đơn hàng của shop hoa nhỏ (2 người, part-time). Chủ shop **không phải dev** — trả lời bằng tiếng Việt, tránh jargon, giải thích rõ ràng.

Tài liệu (11/10/2026 sắp xếp lại):
- [README.md](README.md) — cửa vào, sơ đồ thư mục ngắn.
- [huong-dan/](huong-dan/) — viết cho **người không biết code**: bắt đầu từ `00-bat-dau-tu-day.md`; quyết định
  shop đã chốt ở `06-quyet-dinh-da-chot.md` (đọc trước khi đề xuất đổi hướng).
- [huong-dan/ky-thuat/](huong-dan/ky-thuat/) — chi tiết kỹ thuật + **mọi bẫy đã gặp** (tách từ file này). Danh sách
  tiêu đề ở mục "Bẫy đã biết" bên dưới: sửa phần nào thì ĐỌC file chủ đề đó trước.
- [supabase/README.md](supabase/README.md) — 43 file SQL: làm gì, loại nào, đã chạy chưa.

## Lệnh thường dùng

```bash
python serve.py                   # chạy local; web http://localhost:8765/ , admin /admin/
```

Không có bước build, không `npm install`. Kiểm thử tự động (database giả, không đụng dữ liệu thật):

```bash
python test/chay-tat-ca.py       # chạy cả 15 trang test (cần serve.py đang chạy), in ✓/✕ từng trang
```

hoặc mở `/test/` bấm "Chạy tất cả". Danh sách từng trang test, cách chạy ngầm, bẫy khi viết test:
[huong-dan/ky-thuat/kiem-thu.md](huong-dan/ky-thuat/kiem-thu.md). Xem giao diện admin bằng dữ liệu giả:
`/test/xem-admin.html?v=ds` (đơn hàng), `?v=tq` (tổng quan)… — danh sách `?v=` ở đầu file đó.

```bash
git pull --rebase origin main && git push origin main    # deploy: GitHub Pages tự cập nhật sau ~1 phút
curl --ssl-no-revoke -s https://lertherblooming.vn/ | head   # verify bản live
```

`--ssl-no-revoke` là bắt buộc — curl trên máy này lỗi kiểm tra thu hồi chứng chỉ. **`git pull --rebase` trước khi push là
bắt buộc** (24/12/2026): mỗi sáng 5:00 GitHub tự chạy `cong-cu/tao-trang-chia-se.py` (`.github/workflows/trang-chia-se.yml`)
rồi ghi commit `mau/` + `sitemap.xml` lên `main` — không kéo về trước thì push bị từ chối. Đây là bước tạo file DUY NHẤT, chạy
trên máy chủ GitHub; web vẫn không có bước build.

SQL chạy thủ công: chủ shop tự dán file trong `supabase/` vào Supabase SQL Editor. Không có CLI migration.

## Kiến trúc

**Hai front-end, một database.** Cả web khách và admin đều là HTML tĩnh gọi thẳng Supabase từ trình duyệt — không có server trung gian, không API layer.
Admin dùng thư viện Supabase JS đầy đủ; **web khách KHÔNG nạp thư viện** (08/10/2026) mà dùng bộ đọc nhẹ `taoSbNhe()` đầu
`js/main.js`: cùng cách viết `sb.from().select().eq().neq().in().order().limit().single()/maybeSingle()` + `sb.rpc()`, trả
`{data, error}`, không bao giờ ném lỗi. Khoá công khai đi trên đường dẫn (`?apikey=`) để lệnh đọc là "yêu cầu đơn giản", khỏi
preflight. Đọc quá 15 giây (`DOC_CHO_TOI_DA`) → error; `rpc` KHÔNG hẹn giờ cắt (cắt giữa chừng = khách gửi lại thành 2 đơn).
Cần lệnh thư viện mà bộ nhẹ chưa có (`ilike`, `range`, `gte`…) thì thêm vào `taoSbNhe`, đừng nạp lại thư viện.
Kết quả của `sb.from(...)` là câu hỏi CHƯA gửi — mỗi lần `await`/`.then` là gửi 1 lần; muốn dùng chung thì gói
`Promise.resolve(...)` (như `_contactReady`). Anon key nằm trong code là cố ý; ranh giới bảo mật duy nhất là **RLS**: public chỉ đọc, ghi phải có tài khoản admin đăng nhập (`supabase/17_rls_lockdown.sql`).

**Web khách — `js/main.js` dùng chung cho MỌI trang.** Không có router. Mỗi hàm `loadX()` tự thoát sớm nếu trang hiện tại không có element mốc của nó (`const grid = document.getElementById('productsGrid'); if (!grid) return`). Hàm `DOMContentLoaded` ở cuối file gọi *tất cả* các loader song song; trang nào không liên quan thì loader tự no-op. Thêm trang mới = thêm HTML + một `loadX()` theo đúng khuôn này, không tạo file JS riêng.
**Thêm trang / file CSS-JS mới thì thêm cả vào `TRANG` / `KHUNG` trong `sw.js`** (người giữ nhà, 23/12/2026: máy khách giữ
sẵn khung web, dùng thẳng ≤ 24 giờ, so nội dung để biết bản mới; dữ liệu Supabase luôn hỏi mạng trước; chỉ bật trên tên miền
thật — localhost tự gỡ, thử bằng `/?sw=1`). Font nằm ở `fonts/` (không dùng Google Fonts nữa).

**Admin — `admin/index.html` là một file monolith ~10.000 dòng** (HTML + CSS + JS trong cùng file, cố ý giữ vậy;
**MỤC LỤC ở đầu file** — tìm mục bằng Ctrl+F `// ── Tên mục`; test-cu-phap kiểm mục lục không lỗi thời; CSS có mục lục
riêng, xếp theo phần giao diện — Ctrl+F `══ <số>`). Điều hướng qua `applyTab(tab)`: ẩn/hiện `.panel`, rồi gọi đúng `loadX()` của tab đó. `switchTab()` đẩy `history.pushState` + `#hash` nên nút Back của trình duyệt và F5 đều giữ đúng tab. `applyTab` cũng gọi `closeAllModals()` — modal của tab cũ phải dọn ở đó, đừng để rò sang tab mới.
Admin cài được như app (`admin/manifest.json` + `admin/sw.js` không lưu gì) và có **xác thực 2 lớp** (mã 6 số, 23/12/2026).

**Bảo mật database (kiểm 25/09/2026):** Supabase từng MỞ ĐĂNG KÝ (`/auth/v1/settings` → `disable_signup:false`; kiểm lại
07/10/2026: đã TẮT, `true`). Dù vậy vẫn coi "đã đăng nhập" (`authenticated`) KHÔNG có nghĩa là shop. `supabase/24_chi_quan_tri.sql` thêm lớp luật
RESTRICTIVE "chi quan tri…" trên mọi bảng + kho ảnh: phải nằm trong bảng `quan_tri` (hàm `la_quan_tri()`). File 17/21
xoá sạch luật cũ nhưng CHỪA tên `chi quan tri%` — viết file SQL mới kiểu "xoá hết luật" cũng phải chừa y vậy. Thêm bảng
mới: thêm vào danh sách trong file 24. **Từ 23/12/2026 `la_quan_tri()` còn đòi phiên `aal2` (đã nhập mã 6 số) khi tài
khoản đã bật xác thực 2 lớp** — hàm có ở CẢ file 24 lẫn 40, giống hệt nhau (test-xac-thuc so khớp).

**Đường ghi đơn hàng đi qua RPC `place_order`** (cả web khách lẫn admin đều gọi, `security definer`): tự dedupe khách theo SĐT đã chuẩn hoá, tự điền giá từ giá niêm yết, cho phép đơn không SĐT, và không cho ghi đè tên/địa chỉ khách cũ. Sửa logic tạo đơn thì thường là sửa hàm SQL này, không phải sửa JS.
Từ 25/09 hàm này cắt độ dài từng ô, `html_esc()` mọi chữ khách gõ trước khi vào email, và CHỐNG SPAM khi gọi từ web
(không đăng nhập): 1 SĐT ≤ 3 đơn/10 phút, cả web ≤ 20 đơn/10 phút, 1 email ≤ 3 mail xác nhận/ngày → lỗi `QUA_NHIEU_DON`
(web khách bắt chữ này để mời nhắn Zalo). Admin đã đăng nhập không bị giới hạn và được giữ tên mẫu tự gõ.

**Danh mục đã bị thay bằng BỘ SƯU TẬP.** Khách không còn thấy "Hoa bó / Sự kiện" nữa — thay bằng `collections` (BST có ảnh bìa, câu giới thiệu, công tắc bật/tắt, hẹn ngày) + bảng nối `collection_products` (**1 mẫu nằm được nhiều BST**). Xem `supabase/21_collections.sql`; 4 BST thật của Ler (Trông Trăng, 20/10, Em Xinh, Anh Trai) tạo ở `22_bst_cua_ler.sql` — file này chỉ chạy lần đầu, 5 BST cũ bị tắt chứ không xoá. Admin quản ở tab 🌿 Bộ sưu tập; form Sản phẩm tick BST thay cho ô "Danh mục" cũ.

**Ảnh:** upload nào cũng đi qua **`taiAnhLen(folder, file, {maxDim, nho, nen})`** trong admin (01/10/2026) — đừng gọi
`storage.upload` trực tiếp nữa. Nó: `compressImage()` (≤1600px, WebP q0.78, fallback JPEG, bỏ qua file <300KB) → làm
thêm **bản nhỏ** rộng `ANH_NHO_RONG` (640px, js/dungchung.js) cất ở `nho/<cùng đường dẫn>` → lên kho, cache 1 năm.
Tên file ảnh có bản nhỏ mang dấu **`<13 chữ số>n_`** (vd `products/1790791559234n_hoa.webp`); `anhNho()` thấy dấu đó +
cỡ xin ≤ 640 thì trả link `nho/`. Đây là bản gói FREE thay cho Supabase Image Transformations (`ANH_NHO_BAT`, gói Pro).
`nho: false` cho hoá đơn (`expenses/`) và ảnh nền trang chủ (`hero/`). Thư mục: `products/`, `gallery/`, `hero/`,
`collections/`, `expenses/` (hoá đơn không lên web), `nho/`. Nút "Tạo ảnh nhỏ cho ảnh cũ" (`optimizeOldImages()`, tab
Công cụ) làm bản nhỏ cho ảnh chưa có dấu rồi đổi link trong DB; file cũ để nguyên (link cũ ở đơn hàng vẫn xem được).

**Doanh thu** tính theo **ngày giao** (trống thì lấy ngày tạo). Trạng thái nào được tính nằm ở `REVENUE_STATUSES` / `DONE_STATUSES` (`admin/index.html`, Ctrl+F `const REVENUE_STATUSES`). Vòng đời: `Mới → Đã xác nhận → Đang giao → Giao thành công → Hoàn thành` (khoá sửa) hoặc `Đã hủy`.

## Bẫy đã biết

Chi tiết từng mục (lỗi thật đã xảy ra + cách làm đúng) nằm ở `huong-dan/ky-thuat/`. Dưới đây CHỈ là tiêu đề —
**sửa phần nào thì mở file chủ đề đó đọc trước**, thêm bẫy mới thì ghi vào đúng file chủ đề (không ghi lại vào đây).

**[Database (Supabase) và file SQL](huong-dan/ky-thuat/database-va-sql.md)**
- `place_order` có ở 3 file SQL — sửa thì sửa CẢ 15 lẫn 35
- Hàm nhắc lịch `send_delivery_reminders()` chỉ còn ở `15_notifications_v2.sql`
- Kho ảnh: người lạ từng LIỆT KÊ được mọi file
- Admin kiểm quyền sau đăng nhập
- File SQL đánh số theo thứ tự chạy
- Trạng thái đơn bị database khoá chỉ nhận 6 giá trị
- `gallery_categories` giờ CHỈ của Thư viện ảnh
- Giá sản phẩm lưu dạng TEXT
- Giá sản phẩm có loại dạng CHỮ CÓ SỐ
- Nguồn khách `orders.nguon` (SQL 33)
- Mail nhắc trước giờ giao 2 tiếng
- Sao lưu Excel (`admin/xlsx.js` + `taiSaoLuu()` trong admin)
- `la_quan_tri()` có ở CẢ file 24 lẫn 40 — sửa thì sửa cả hai, y hệt nhau (23/12/2026, xác thực 2 lớp)
- SQL 43 (25/12/2026): `products.an_khoi_web` + `gallery.product_id` là cột CÓ THỂ CHƯA CÓ — admin dò từ dòng đầu đã tải, chưa có thì khoá ô + Lưu không gửi cột

**[Web khách (7 trang + js/main.js)](huong-dan/ky-thuat/web-khach.md)**
- Web khách cũng có CSP bằng `<meta>` (08/10/2026)
- Đọc `localStorage`/`sessionStorage` ở web khách phải bọc `try`
- Đo lường (GA4 + Clarity)
- Tắt một BST KHÔNG được làm mất mẫu hoa
- `bstDangHien()` giờ chỉ CÒN 1 BẢN ở `js/dungchung.js`
- Hàng Bộ sưu tập trang chủ tự trôi (05/10/2026, `bstTuTruot()` main.js)
- iPhone bắn `resize` liên tục chỉ vì đổi CHIỀU CAO
- Trang ảnh tên là "Khoảnh khắc" (`khoanh-khac`), không còn chữ "Gallery" nào khách/admin thấy
- Không đặt được HTTP header trên GitHub Pages
- Chạy local bằng `python serve.py`, KHÔNG dùng `python -m http.server`
- Link nội bộ KHÔNG ghi đuôi `.html`
- 3 trang đã đổi tên
- Tên miền riêng `lertherblooming.vn` (01/10/2026)
- Ô không hợp lệ nằm trong mục đang gấp
- Web khách trên điện thoại có thanh tab dưới đáy
- Form đặt hoa web khách không còn `<input type="date">`
- Chống xô lệch bố cục (CLS, đo 11/10/2026)
- Mọi trang khách hỏi contact SỚM ngay trong `<head>` (07/11/2026) — khoá công khai giờ ở 10 chỗ (test kiểm khớp)
- Ảnh ở màn đầu được ưu tiên (07/11/2026)
- Màu "Vườn kem" như admin (07/11/2026, phương án A "Làm gọn")
- Mọi `:hover` của web khách bọc `@media (hover: hover) and (pointer: fine)` (07/11/2026)
- Thẻ viewport có `viewport-fit=cover` (07/11/2026, 8 trang)
- Ảnh trượt trang chi tiết = khung cuộn ngang bắt dính (07/11/2026)
- Trang chủ "chào khách" lần đầu (07/11/2026)
- Dải thông báo đầu trang nhớ trong máy (07/11/2026, `lt_banner`)
- Chữ đầu trang chủ shop tự sửa (24/12/2026, SQL 42, `lt_chuTC`): chữ mặc định nằm ở 3 nơi (index.html · chữ mờ admin · SQL 42) — test so khớp
- Chế độ trưng bày — tắt đặt hàng trên web (21/12/2026, SQL 38, `html.trung-bay` + `.khi-ban`/`.khi-tb`)
- Ô đồng ý điều khoản dữ liệu trong form đặt hoa ↔ mục `#du-lieu` trang Chính sách (21/12/2026)
- Web lưu sẵn trong máy — người giữ nhà `/sw.js` (23/12/2026): thêm trang / CSS / JS thì sửa `KHUNG`; ĐỌC HẾT nội dung ngay khi tải; tắt khẩn cấp = `TU_GO` + `SW_BAT`
- Font tự lưu ở `fonts/` (23/12/2026): thứ tự khai báo latin-ext → vietnamese → latin là cố ý; đổi font = đặt TÊN file mới
- Ảnh nền trang chủ hiện ngay khi tải xong (`datAnh` + `html.hero-xong`, 23/12/2026); tải trước trang kế tiếp (`speculationrules`)
- Lưới mẫu hoa vẽ 1 lần rồi lọc bằng ẩn/hiện thẻ (`renderProducts`, `_theSp`) — test đếm thẻ ĐANG HIỆN; khoá cuộn TRƯỚC khi vẽ bảng, mở khoá về chỗ cũ ngay (24/12/2026)
- Hỏi sớm dữ liệu Sản phẩm / chi tiết / Khoảnh khắc trong `<head>` (`__docSom`, 24/12/2026): đường dẫn phải khớp TỪNG CHỮ câu main.js; `anhNhoSom` = bản sao `anhNho`
- Lọc tầm giá `TAM_GIA` + `?gia=` / `?sap=gia` (24/12/2026); "Giá thấp trước" xếp lại thẻ cũ, không vẽ lại
- Link chia sẻ `/mau/<id>` (24/12/2026): `cong-cu/tao-trang-chia-se.py` + GitHub chạy mỗi sáng, ảnh JPEG 1200×630; `sitemap.xml` đừng sửa tay; `hien_gia` Python = bản sao `hienGia`
- Trang chi tiết: nút đặt ngay dưới giá, "Gửi cho bạn", Cách đặt + Hỏi đáp (2 câu giống hệt `#hoi-dap` Chính sách), JSON-LD `#ttGoogle` (24/12/2026)
- Mẫu tạm ẩn (`mauDangAn`, SQL 43, 25/12/2026): MỌI chỗ liệt kê mẫu phải lọc (danh sách, trang chủ, mẫu tương tự, số mẫu BST, giá "chỉ từ", preload, `/mau/` + sitemap); trang chi tiết vẫn mở (dòng tạm ngừng + OutOfStock)
- Ảnh Khoảnh khắc gắn mẫu hoa (`gallery.product_id`): thẻ "Xem mẫu" trong trình xem ảnh (`taiMauCuaAnh`, dựng bằng `textContent`), "Đặt mẫu này" đặt đúng mẫu (25/12/2026)

**[Admin — khung màn hình, iPhone, ô nhập, form](huong-dan/ky-thuat/admin-khung-man-hinh.md)**
- Admin có CSP bằng thẻ `<meta>`
- `--vvh` và `--apph` là HAI thứ khác nhau, đừng gộp
- Không còn `<input type="date">` nào, đừng thêm lại
- Ô tiền phải là `type="text"` + `inputmode="numeric"`, KHÔNG dùng `type="number"`
- `required` KHÔNG có hiệu lực trên input hidden và input readonly
- Đừng gọi `scrollIntoView` cho phần tử trong modal mà không dọn sau
- Không dùng `100vh` cho `body` hay khung toàn màn hình
- Bàn phím iOS đổi chiều cao mà không báo sự kiện
- Bàn phím đang mở → `body.phim-dang-mo` (21/10/2026)
- Đừng đặt `position: sticky` cho phần tử nằm TRONG `.content`
- Popover tự vẽ lại khi bấm (lịch ‹ ›) + trình xử lý "bấm ra ngoài thì đóng" = lỗi tự đóng
- Thanh tab dưới đáy `.bottom-tabs` (điện thoại) cùng luật với `.admin-topbar`
- Bảng trượt dùng chung `moBangTruot` / `hangChon` (25/12/2026): danh sách chọn mới (menu ⋯, chọn album, tìm mẫu…) dùng lại, đừng tạo modal riêng; chữ shop gõ vào onclick bằng CHỈ SỐ
- Tên class đặt lên `<body>` không được trùng class dùng cho phần tử
- `<td>` không được `display:flex`
- Form Thêm đơn + Thêm chi phí kiểu mới
- Nút thao tác trong danh sách admin dùng `nutTT(ten, nhan, onclick, {xoa, tat})`
- Dải trượt ngang + chuột
- Ô tìm `.filter-search`: `:focus` chỉ đổi `background-color`, KHÔNG viết tắt `background:` (xoá mất kính lúp, 22/12/2026)
- Admin cài như app (23/12/2026): `admin/sw.js` KHÔNG lưu gì; app tự tải lại sau 30 phút chạy nền — thêm loại hộp mới thì thêm vào `dangDoViec()`
- iPhone app iOS 26 (24/12/2026): dải tai thỏ lấy màu nền `body` / phần tử fixed chạm mép trên (bỏ qua `theme-color`); app web KHÔNG vẽ lên dải được → menu điện thoại nền sau kính mờ sáng + cùng màu kem (`mauDaiIos()` trong test); `viewport-fit=cover` + `--an-day` cho vạch Home; bàn phím: `--phim`/`--phim-tren`, khung cuộn có ô nhập phải nằm trong `giuONhapTrongTam()`

**[Admin — từng tab (Đơn hàng, Báo cáo, Khách hàng, Sản phẩm…)](huong-dan/ky-thuat/admin-tung-tab.md)**
- Mảng `orders` CHỈ chứa trang đơn đang xem, không phải cả bảng
- Tab Báo cáo (`panelReports`, 11/10/2026)
- Sổ chi phí kiểu B dùng CHUNG lớp thanh kỳ `.bc-nav` với Báo cáo — tìm mũi tên phải ghi rõ `#panelReports` (22/12/2026)
- Sổ chi phí làm mượt (23/12/2026): bảng chỉ từ 1280px, "Hay mua" 30 ngày, tìm theo đầu chữ `khopTim`, trượt kỳ `kyTruot`
- Tra đơn theo id phải dùng `orderById(id)`
- Lịch sử mua hàng của khách (`viewCustomerOrders`) tự truy vấn theo `customer_id`
- Số đỏ trên biểu tượng
- Tab Tổng quan đã BỎ (06/11/2026) — dải nhắc đầu Đơn hàng thay thế
- Danh sách Đơn hàng kiểu gọn + đơn sắp giao lên đầu (06/11/2026)
- Khoảnh khắc trong admin theo ALBUM — làm gọn 25/12/2026: tải ảnh hỏi album, chế độ Chọn, chi tiết ảnh (chip album + Mẫu hoa trong ảnh)
- ⚠️ Xoá ảnh Khoảnh khắc KHÔNG được xoá file còn dùng ở mẫu hoa / bìa BST / Cài đặt web / đơn (`kkXoaAnh` hỏi lại database qua `kkFileConDung`, 25/12/2026)
- Tab Sản phẩm kiểu danh sách gọn (24/09/2026) — làm gọn 25/12/2026: Bán chạy 30 ngày, Tầm giá dùng chung `TAM_GIA` + chép link nhóm, Sắp xếp chạm để dời, kiểu giá 3 nút, Hiện trên web, Tạo mẫu tương tự
- ⚠️ Lưu mẫu cũ KHÔNG gửi lại `order_index`, chỉ gửi `featured` khi đổi sao trong form (`_spSaoLucMo`) — trước form cũ đè thứ tự / sao vừa đổi (25/12/2026)
- Tab Khách hàng kiểu danh bạ gọn (24/09/2026)
- Chọn mẫu hoa khi lên đơn chỉ lấy giá khi là số tiền thuần
- Bảng mã QR mở được từ 2 nơi (09/10/2026)
- Nút "Ghi chú" trên thẻ Lịch giao + bảng/thẻ Đơn hàng (12/10/2026)
- Bốn con số tiền dùng chung (21/10/2026, shop chọn bảng tiền phương án A)
- Lọc thanh toán ở Đơn hàng (21/10/2026)
- Lọc trạng thái + thanh toán trên điện thoại = nút "Lọc" + bảng trượt (07/11/2026)
- Gợi ý mặt hàng trong form chi phí = 6 ô dưới ô nhập (`exVeGoiY`, 27/12/2026): chọn món không vẽ lại ô, không đè tiền shop tự gõ (`exTienTuGo`); `loadMaterials` bỏ bản tải cũ (`_mtBo`)
- Bảng Nguyên liệu dạng ô chia theo loại (`nlO`, 27/12/2026): `openMaterialsModal(true)` = bảng CHỌN món mở từ form chi phí
- Nguyên liệu: so tên bằng `tenKhoa()`, KHÔNG so chuỗi y hệt (12/11/2026)
- Menu admin chia nhóm (`.nav-nhom`, 24/12/2026) — thêm tab thì đặt đúng nhóm + sửa bài "Menu chia nhóm"
- Cài đặt web (= tab `Contact`, tên cũ Liên hệ) chia 6 phần `data-phan`, phần 5 = Nhật ký cập nhật; `#Changelog` cũ → `tabThat()` (24/12/2026)
- Xác thực 2 lớp (23/12/2026): Đăng xuất = `scope: 'local'` (mặc định thư viện là MỌI máy); nhập lại mật khẩu dùng client phụ (giữ phiên `aal2`); ảnh QR phải mã hoá lại

**[Dùng chung web + admin, và luật viết code](huong-dan/ky-thuat/dung-chung.md)**
- CSS xếp theo PHẦN GIAO DIỆN, không theo đợt sửa (07/11/2026)
- Không viết `style="…"` tĩnh trong admin nữa (07/11/2026)
- Safari/iPhone KHÔNG xuất được WebP
- Bẫy khi ghi file: chuỗi `\u0000` có thể bị biến thành ký tự điều khiển THẬT
- Viết hàm tiện ích bằng `function`, đừng `const ten = () => …`
- `data/*.json`, `admin/config.yml`, `images/uploads/`, `demo-*.html` đã bị xoá
- `js/dungchung.js` giữ hàm dùng chung
- Biểu tượng: MỘT bộ duy nhất trong `js/dungchung.js` (`BIEU_TUONG` + `ic('ten')`) — HAI TÔNG từ 07/11/2026, vẽ bằng mảng tô
- Người nhận + giờ giao nằm trong GHI CHÚ đơn, không có cột riêng
- Font (24/09/2026, phương án B "dịu mắt")
- Mô tả mẫu hoa viết theo khuôn "tạp chí"
- "Thông tin chung" cho mọi mẫu (SQL 28, 02/10/2026)
- Bộ gõ tiếng Việt (Unikey/EVKey) TỰ GỬI chuỗi phím giả để sửa dấu
- Chuyển động (rà soát 11/10/2026)
- Web khách theo luật chuyển động của skill Emil (07/11/2026)
- Tự động, không cần sửa từng chỗ
- File `.md` bị GitHub Pages (Jekyll) biến thành trang web công khai — từ 23/12/2026 `_config.yml` loại thư mục nội bộ khỏi tên miền
- Script Python in tiếng Việt ra cửa sổ lệnh Windows bị lỗi `UnicodeEncodeError`
- Báo lỗi nhập liệu NGAY TẠI Ô (`baoLoiO`), không dùng thông báo nổi (08/11/2026)
- Thanh cuộn KHÔNG được chạm góc bo (12/11/2026) — viền trong suốt đẩy thanh cuộn vào trong
- Thanh tab dưới (web + admin) dùng `bamNhanh` + admin đổi tab "vẽ trước, nạp sau" (08/11/2026); `bamNhanh` nuốt "click ma" của Android (24/12/2026)

**[Kiểm thử (test) và xem thử bằng dữ liệu giả](huong-dan/ky-thuat/kiem-thu.md)**
- Xem admin với dữ liệu giả
- Trang test chạy trong khung ẩn NGOÀI màn hình → trình duyệt dừng hiệu ứng chuyển động giữa chừng
- Database giả phải LỌC THẬT với lệnh admin đang dùng (`.is()` từng là lệnh rỗng, 22/12/2026)
- Web khách đọc contact THẬT — shop gạt công tắc trưng bày là test đổi theo (22/12/2026)
- `test-luu-san` chạy CUỐI (đăng ký người giữ nhà thật rồi gỡ); trình duyệt giả phải giả cả GIỚI HẠN của trình duyệt (23/12/2026)

## Quy ước khi sửa code

- **Đơn hàng chủ yếu do shop tự nhập trong admin** (khách chốt qua Facebook/Zalo rồi shop mới lên đơn). Cải tiến về nhập đơn thì làm ở **admin trước**, và **sửa web khách thì phải sửa admin cùng lúc** — đã từng bỏ sót ở cả hai chiều.
- SĐT trong admin có **3 chỗ nhập**: sửa đơn `oePhone`, thêm đơn tay `noPhone`, sổ khách `cuPhone` — đụng tới SĐT phải rà đủ cả 3.
- **Luôn `esc()`** dữ liệu người dùng nhập trước khi nhét vào HTML. Chuỗi nằm TRONG `onclick="f('…')"` thì dùng `jsAttr()`
  (esc() KHÔNG đủ: trình duyệt đổi `&#39;` về dấu `'` trước khi chạy lệnh). Cả hai ở `js/dungchung.js`, dùng cho cả web lẫn admin.
  Link do shop nhập (Facebook…) đi qua `linkAnToan()` (chặn `javascript:`). Chạy `test-bao-mat` sau khi thêm chỗ hiển thị dữ liệu.
- **Ảnh trong thẻ / lưới / ô nhỏ dùng `<img ${srcNho(url, rộng)}>`**, không `src="${esc(url)}"` — Supabase thu nhỏ ảnh 1600px
  xuống đúng cỡ (gói Pro, `ANH_NHO_BAT` trong dungchung.js), lỗi thì tự về ảnh gốc. Trình xem ảnh lớn thì giữ ảnh gốc.
  **Shop đang ở gói FREE → `ANH_NHO_BAT = false`** (25/09/2026): `srcNho` dùng bản nhỏ tự làm (xem mục **Ảnh**) nếu ảnh có,
  không thì ảnh gốc. Cỡ xin > 640 (trang chi tiết 1000, bìa BST lớn) luôn là ảnh gốc.
- **Ghi database trong admin phải kiểm kết quả**: `if (!(await ghiDb(sb.from(…).delete().eq(…).select('id'), 'xoá'))) return`.
  `.select('id')` để bắt trường hợp hết phiên đăng nhập (không lỗi mà 0 dòng đổi). Đừng `await sb.from(…)` suông rồi báo "Đã xoá".
  Thành công thì `ghiDb` trả về các dòng đã ghi (mảng, từ 23/12/2026) — cần `id` của dòng vừa thêm thì lấy ở đó.
- **Thư viện Supabase nạp bản CỐ ĐỊNH `@2.117.1/dist/umd/supabase.js` + `integrity`** — giờ CHỈ ở admin (web khách dùng
  `taoSbNhe`, test-bao-mat cấm trang khách nạp script từ nơi khác). Nâng phiên bản: tính lại sha384 (`openssl dgst -sha384 -binary f.js | openssl base64 -A`). Đừng dùng file `.min.js` của jsDelivr (tự sinh, vân tay đổi).
- **Không thêm thư viện/framework/build step.** Giữ HTML+CSS+JS thuần.
- SQL mới phải **idempotent** (`create ... if not exists`, `add column if not exists`) — chủ shop hay chạy lại file cũ.
- Tránh UI thô: đừng dùng `prompt()`/`alert()`, đừng dùng input `date`/`month` mặc định của trình duyệt — repo đã có sẵn modal, lịch tự vẽ, bottom-sheet; dùng lại chúng. Responsive điện thoại là bắt buộc, kể cả admin.

## Quy trình làm việc

Code xong → chạy local → `python test/chay-tat-ca.py` (phải "tất cả đạt") → **mở sẵn trình duyệt** cho chủ shop tự xem (đừng chỉ dán URL) → họ xác nhận → mới push → verify bản live → soạn sẵn câu SQL `insert into changelog ...` đưa họ dán (SQL Editor, hoặc tự thêm ở admin → Cài đặt web → Nhật ký) để Ler cùng đọc.
