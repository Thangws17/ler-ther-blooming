# Web khách (7 trang + js/main.js)

<!-- Tách từ CLAUDE.md (11/10/2026). Ghi chú kỹ thuật cho người sửa code / Claude — người dùng thường
     xem huong-dan/00-bat-dau-tu-day.md. Mỗi mục: lỗi đã từng xảy ra + cách làm đúng. Thêm bẫy mới vào ĐÚNG file chủ đề. -->

Trang khách xem: đọc dữ liệu, bảo mật CSP, đo lường, bộ sưu tập, iPhone, đường dẫn, tên miền.

- **Web khách cũng có CSP bằng `<meta>` (08/10/2026)** — 8 trang (7 trang + 404) dùng CÙNG MỘT chuỗi (test-bao-mat kiểm giống
  hệt nhau, không có `*` / `https:` trần). Cho phép: chính web, Supabase, Google Fonts, `img.vietqr.io`, bản đồ Google (khung),
  GA4 (`googletagmanager`, `*.google-analytics.com`, `*.analytics.google.com`, `*.g.doubleclick.net`, `*.google.com(.vn)`) và
  Clarity (`*.clarity.ms`, `c.bing.com`). Thêm dịch vụ ngoài cho web khách → sửa cả 8 trang; test-web-khach bắt
  `securitypolicyviolation` ở mọi trang. GA/Clarity không chạy ở localhost nên test KHÔNG kiểm được chúng — đổi CSP thì kiểm
  tay: gọi `initDoLuong(contactInfo, 'lertherblooming.vn')` trong trang và xem bảng điều khiển có lỗi CSP không.
- **Đọc `localStorage`/`sessionStorage` ở web khách phải bọc `try`** (`docNho()`): máy chặn cookie → đọc là NÉM LỖI. Trước
  08/10/2026 `primeHero()` lỗi ở đó làm trang chủ chỉ còn khung chờ xám. `DOMContentLoaded` giờ chạy từng phần qua
  `chayRieng()` (1 phần lỗi không kéo phần sau chết theo); test-web-khach mục 5 dựng trang chủ với bộ nhớ bị khoá.
- **Đo lường (GA4 + Clarity):** mã nhập ở admin Cài đặt web → Đo lường → cột `contact.ga4_id` / `contact.clarity_id`
  (SQL 20). Web khách chỉ nạp khi mã khớp `MA_GA4` / `MA_CLARITY` — 2 regex này nằm DUY NHẤT ở
  `js/dungchung.js` (từ 11/10/2026; test-do-luong báo đỏ nếu admin/main.js khai lại — trùng tên `const` là lỗi cả trang). Không đếm khi chạy ở localhost/IP, và máy đã đăng nhập admin
  (cờ `lt_mayCuaShop`, đặt trong `showApp()`). Ghi thao tác bằng `doLuong(ten, thamSo)` — gọi sớm cũng được,
  nó tự xếp hàng chờ tới khi biết có bật hay không. Lưu form Cài đặt web phải bỏ cột database chưa có
  (`_contactCot`), không thì chưa chạy SQL 20 là hỏng cả form.
  **Script GA4/Clarity nạp TRỄ (11/10/2026, lùi thêm 23/12/2026)**: `initDoLuong` dựng hàng chờ ngay nhưng script chỉ gắn vào
  trang **3 giây sau `load`** rồi chờ lúc rảnh (≤ 4 giây); khách chạm / gõ thì nạp ở lúc rảnh kế tiếp (≤ 1,5 giây), KHÔNG nạp giữa
  thao tác (`henNapDoLuong` / `napScriptDoLuong`). Đo điện thoại tầm trung: script Google chạy ~1,5 giây liền, nạp sớm là khựng
  đúng lúc khách đang lướt. Đổi lại: khách thoát trong vài giây đầu có thể không được đếm (shop đã biết).
- **Tắt một BST KHÔNG được làm mất mẫu hoa.** Nút "🌸 Tất cả" trên trang Sản phẩm luôn hiện
  **mọi** mẫu, kể cả mẫu không thuộc BST nào — đây là lá chắn duy nhất sau khi bỏ danh mục, đừng
  viết lại bộ lọc thành "phải thuộc một BST". Admin cũng cảnh báo mẫu chưa thuộc BST nào.
  "Sản phẩm liên quan" ở trang chi tiết lấy theo BST, không có thì lùi về mẫu mới nhất — không
  bao giờ để trống.
- **`bstDangHien()` giờ chỉ CÒN 1 BẢN ở `js/dungchung.js`** (11/10/2026 — trước đó viết 2 lần ở admin và main.js).
  Đừng viết lại bản riêng: lệch là admin báo một đằng web hiện một nẻo (test-bo-suu-tap báo đỏ nếu có bản riêng).
  Tương tự: `slugVi()` trong JS phải cho ra kết quả giống hàm `slug_vi()` trong SQL 21.
- **Hàng Bộ sưu tập trang chủ tự trôi (05/10/2026, `bstTuTruot()` main.js)**: 1 hàng ngang ở MỌI khổ (trước là lưới,
  bộ thứ 5 rớt xuống hàng 2). Không vừa khung thì JS bọc thẻ vào băng chuyền `.bst-ray`, nối đuôi 1 bản sao (`.bst-sao`,
  aria-hidden, tabindex −1) và trôi `BST_TRUOT_TOC_DO` (20px/giây) vòng liền; vừa khung thì đứng yên, bản sao ẩn.
  **Trôi bằng `ray.animate()` (transform, card đồ hoạ lo), KHÔNG bằng `scrollLeft`** — scrollLeft làm tròn điểm ảnh nên
  chậm thì nhích từng nấc + khựng khi trang bận (shop chê "chưa mượt" 05/10). Khách chạm / nhấn chuột / lăn / Tab → `veTay()`
  bỏ hiệu ứng, chuyển sang cuộn thường đúng chỗ đang thấy; buông 1,5 giây → `veTroi()`. Rê chuột chỉ chậm còn ½, KHÔNG dừng
  (shop muốn luôn tự trôi). Vị trí thật = `scrollLeft − m41 của transform .bst-ray`. Chỉ chạy khi hàng trên màn hình, tắt
  khi máy bật "giảm chuyển động". Đếm thẻ thật phải lọc `:not(.bst-sao)`.
  Hiệu ứng "hiện dần" đặt cho CẢ HÀNG (`#bstGrid.reveal`), đừng gắn lại cho từng thẻ (thẻ khuất bên phải sẽ trồi lên).
- **iPhone bắn `resize` liên tục chỉ vì đổi CHIỀU CAO** (thanh địa chỉ thu/hiện khi cuộn, bàn phím bật). Trình nghe
  `resize` nào vẽ lại / đo lại thứ theo bề ngang thì phải bỏ qua khi `innerWidth` không đổi (BST tự trôi, lưới Khoảnh
  khắc) — trước 08/10 chúng chạy lại mỗi lần đó → shop báo web "nhấp nháy" khi xem BST / khi bàn phím hiện.
  `--vvh/--vvtop` của web khách ghi lên `.order-overlay` (gộp theo khung hình), KHÔNG ghi lên `:root`.
- **Trang ảnh tên là "Khoảnh khắc" (`khoanh-khac`), không còn chữ "Gallery" nào khách/admin thấy** (web thuần Việt,
  23/09/2026). Trong code và database vẫn tên `gallery` (bảng, hàm `loadGallery`, `data-tab="Gallery"`) — cố ý
  giữ, đừng đổi tên bảng. Chữ mới hiện ra thì viết "Khoảnh khắc" / "nhóm ảnh", đừng viết "Gallery" / "danh mục".
- **Không đặt được HTTP header trên GitHub Pages.** `_headers`/`netlify.toml` đã xoá vì GH Pages không đọc (đã kiểm: bản live không trả về `X-Frame-Options`). Đừng tạo lại — muốn có header bảo mật thật thì phải đổi hosting.
- **Chạy local bằng `python serve.py`, KHÔNG dùng `python -m http.server`.** Web bỏ đuôi `.html` trong
  link (`/san-pham`); GitHub Pages tự hiểu, còn server có sẵn của Python thì không → báo 404 khắp nơi dù
  web thật vẫn chạy. `serve.py` bắt chước đúng GitHub Pages (URL không đuôi + trả `404.html`).
- **Link nội bộ KHÔNG ghi đuôi `.html`.** Trang chủ là `./`, các trang khác `san-pham`, `chi-tiet?id=…`.
  Menu tô sáng mục đang xem bằng `tenTrang()` trong `js/main.js` (bỏ đuôi .html khi so) — đừng quay lại
  so nguyên tên file. Trang 404 dùng `data-to=""` cho trang chủ vì JS tự ghép tiền tố repo.
- **3 trang đã đổi tên:** `dang-sau-nhung-bo-hoa` → `cau-chuyen`, `san-pham-chi-tiet` →
  `chi-tiet` (16/09/2026), `gallery` → `khoanh-khac` (23/09/2026). File tên cũ giờ là **trang chuyển hướng — đừng xoá**, link cũ trên Facebook/Zalo/Google
  còn trỏ vào. Chúng chuyển bằng JS trước để giữ `?id=` sản phẩm (meta refresh làm rơi mất).
- **Tên miền riêng `lertherblooming.vn` (01/10/2026)**: file `CNAME` ở gốc repo do GitHub tạo — **đừng xoá**
  (xoá là mất tên miền). DNS ở PA Việt Nam: 4 bản ghi A `185.199.108–111.153` + `www` CNAME `thangws17.github.io`,
  không proxy. Link cũ `thangws17.github.io/ler-ther-blooming/…` được GitHub tự chuyển 301 sang tên miền.
  Địa chỉ tuyệt đối ghi cứng ở: thẻ `og:image` (7 trang), thẻ `canonical` (6 trang), `sitemap.xml`, `robots.txt`,
  3 trang chuyển hướng, nút "Mở Lịch giao" trong mail nhắc (`supabase/25_nhac_truoc_gio_giao.sql`). Đổi tên miền lần
  nữa: `grep -rn "lertherblooming.vn" --include=*.html --include=*.xml --include=*.txt --include=*.sql .`
  Trang `chi-tiet` cố ý **không** có canonical (canonical tĩnh sẽ gộp mọi sản phẩm thành một trang).
  `localStorage` theo từng tên miền → cờ `lt_mayCuaShop` / `lt_saoLuuCuoi` / phiên đăng nhập admin bên github.io
  không mang sang; mỗi máy của shop phải đăng nhập admin lại 1 lần trên tên miền mới.
- **Ô không hợp lệ nằm trong mục đang gấp** (vd email sai trong form đặt hoa) → trình duyệt chặn gửi nhưng không tới
  được ô ẩn → khách bấm Gửi không thấy gì. Có trình bắt sự kiện `invalid` tự mở mục đó — mục gấp mới phải dùng class
  `.omx-than` (web) để được hưởng.
- **Web khách trên điện thoại có thanh tab dưới đáy** (`veThanhTabKhach()` trong main.js chèn cho mọi trang, trừ trang
  chi tiết — đáy trang đó là thanh "Zalo + Đặt mẫu này"). Nút nổi (Zalo, lên đầu trang) phải đứng TRÊN thanh này.
  **Từ 07/11/2026 là viên bo tròn nổi giữa đáy, chỉ biểu tượng** (kiểu app Facebook, shop chọn): chữ trong `<span>` vẫn còn,
  chỉ ẩn bằng mắt (`clip-path: inset(50%)`) cho trình đọc màn hình + test "nút có tên" — đừng xoá `<span>`. Admin cùng kiểu.
  Nút ☰ điện thoại chỉ còn mục KHÔNG có ở thanh tab (Câu chuyện + "Chính sách" do `initNav()` chèn, class `.chi-dt`); trang
  chi tiết không có thanh tab (`body` không có `.co-w-tabs`) nên ☰ ở đó vẫn đủ mục.
  **Viên nền trượt** (07/11/2026 tối, shop xin): `.w-tabs-nen` đứng đầu thanh (nằm dưới các nút), vị trí = `--i` / số mục `--n`
  (style trên `<nav>`). Mỗi tab là 1 lần tải trang → bấm tab thì ghi `sessionStorage.lt_tab_tu`, trang mới vẽ viên ở chỗ cũ rồi
  `animate()` trượt sang (0,38 giây). Chuyển trang `@view-transition`: bản cũ của thanh tab (`thanh-tab`) ẨN, không mờ chéo —
  mờ chéo là thấy 2 viên cùng lúc. Bấm tab ghi `sessionStorage.lt_tab_chuyen = {tu, toi, den, t}`; đoạn `pagereveal` trong `<head>`
  MỖI trang (phải chạy trước khi trang vẽ — đừng dời vào main.js) gắn kiểu chuyển `sang-phai` / `sang-trai` → CSS phần 1
  `:active-view-transition-type()` cho nội dung trượt cùng hướng viên. Chỉ tin khi mới ghi (< 4 giây) + đúng trang đích.
  Bẫy khi thử ở máy: server trả trang KHÔNG kèm `charset` (serve.py bản cũ còn chạy từ trước) → Chrome báo "ViewTransition
  opt-in disabled", không chuyển cảnh; GitHub Pages và serve.py hiện tại đều có charset.
- **Form đặt hoa web khách không còn `<input type="date">`**: chip Ngày mai / Ngày kia + lịch tự vẽ (`veLichGiao`),
  giá trị vẫn ở `#orderDate` (hidden). Trang chủ chỉ còn 1 ảnh to (`#heroBg`); 2 ô ảnh phụ trong admin đã ẩn.
- **Chống xô lệch bố cục (CLS, đo 11/10/2026)**: khối ở màn đầu trang KHÔNG được ẩn sẵn (`display:none`) rồi JS mới bật — giữ chỗ
  trước: `#bstSection` hiện sẵn khung chờ `.sk-box` (không có bộ nào mới ẩn), `#heroPriceHint` có chữ mẫu + `visibility:hidden`,
  khung chờ trang chi tiết cao sẵn (`#detailContent > .loading`). Trước đó trang chủ xô 0,4, trang chi tiết 0,6 (chuẩn tốt < 0,1).
  Đo lại: CDP + PerformanceObserver `layout-shift` (giả lập điện thoại CPU ×4).
- **Mọi trang khách (trừ 404) hỏi contact SỚM ngay trong `<head>` (07/11/2026 tối)** — 6 trang còn lại có bản rút gọn của đoạn trang
  chủ (chỉ hỏi contact, không có ảnh nền): dải thông báo (khuyến mãi) có dữ liệu trước khi trang vẽ xong → hết đẩy trang
  xuống 73px khi khách vào LẦN ĐẦU (đo 4G chậm: Sản phẩm 0,11 → 0,03, Khoảnh khắc 0,23 → 0,02). **Khoá công khai giờ ở 10 chỗ**:
  `js/main.js`, `admin/index.html`, 7 trang khách, `cong-cu/tao-trang-chia-se.py` (24/12/2026) — đổi khoá thì
  `grep -rln sb_publishable_ .` sửa hết; test-web-khach mục 1 kiểm từng trang: đoạn hỏi sớm đứng trước file CSS + khoá trùng
  main.js (mục 7 kiểm file Python). Khoảnh khắc: `#galleryGrid:has(.sk-tile)` cao bằng
  màn hình lúc đang tải (khung chờ thấp hơn ảnh thật → đẩy dải kêu gọi). Ảnh bìa Bộ sưu tập trang chủ `fetchpriority="low"`
  (nhường ảnh nền). Ảnh mẫu hoa vẫn chậm chủ yếu vì bản nhỏ JPEG 120–255KB từ iPhone → admin bấm "Tạo ảnh nhỏ cho ảnh cũ"
  TRÊN MÁY TÍNH (Chrome xuất WebP).
- **Trang chủ hỏi contact SỚM ngay trong `<head>` (07/11/2026)** — đoạn `<script>` nhỏ trong `index.html`: lần 2 trở đi
  xin tải luôn ảnh nền đã nhớ (`heroImageUrl`), đồng thời hỏi bảng contact; biết link ảnh là thêm
  `<link rel="preload" as="image" fetchpriority="high">`. `loadContact()` (main.js) dùng lại kết quả qua
  `window.__contactSom` rồi đặt về null (không hỏi lần 2). Trước đó ảnh nền chỉ bắt đầu tải khi main.js tải + chạy xong
  rồi mới hỏi contact, lại giành mạng với ảnh mẫu hoa → 4G chậm ảnh hiện ở giây ~6,3; giờ ~2,5–3,8 giây.
  Bẫy: (1) đoạn này phải đứng TRƯỚC thẻ `<link rel="stylesheet">` — script nằm sau file CSS phải chờ CSS tải xong mới
  chạy (test-web-khach mục 6 kiểm thứ tự); (2) khoá công khai Supabase giờ ghi ở **3 chỗ**: `js/main.js`, `admin/index.html`
  và `index.html` — đổi khoá thì sửa cả 3; (3) hỏi sớm hỏng / quá 15 giây → trả null, main.js tự hỏi lại như cũ.
- **Ảnh ở màn đầu được ưu tiên (07/11/2026)**: 4 thẻ đầu trang Sản phẩm `fetchpriority="high"` (các thẻ sau `loading="lazy"`);
  Khoảnh khắc: ~2 hàng đầu xin tải trước (cả lúc đo tỉ lệ ảnh `getImageRatio(url, uuTien)` — bước đo dùng `new Image()`
  nên trước đây 12 ảnh cùng giành mạng, bỏ qua cả "tải khi cuộn tới"). Trang chủ: mẫu nổi bật KHÔNG được ưu tiên
  (nhường ảnh nền) — `productCardHTML(p, uuTien)` chỉ nhận `true` thật, `data.map(productCardHTML)` truyền số thứ tự
  vào tham số 2 nên phải so `=== true`.
- **Lưới mẫu hoa trang Sản phẩm vẽ 1 LẦN, lọc bằng ẩn/hiện thẻ (24/12/2026)**: `renderProducts(list, grid, q)` vẽ hết
  `allProducts` một lần (`_theSp` = bảng id → thẻ, nhớ luôn mảng nguồn), bấm chip BST / tầm giá / gõ tìm chỉ bật tắt `hidden`
  (thứ tự thẻ = thứ tự `allProducts`; nút "Giá thấp trước" XẾP LẠI chính các thẻ cũ bằng `appendChild`, `_theSp.thuTu` nhớ đang
  xếp kiểu nào — không vẽ lại, ảnh khỏi tải lại) — trước đó mỗi phím gõ vẽ lại cả lưới (gõ tìm chậm ~3 lần trên điện thoại chậm). Vẽ lại khi `allProducts` là mảng
  MỚI (`loadProducts` đặt `_theSp = null`; test gán mảng giả cũng tự vẽ lại). Dòng "Không tìm thấy…" là `.loading` chèn đầu
  lưới. Test đếm thẻ ĐANG HIỆN (`!x.hidden`), đừng đếm mọi `.product-card`. Ưu tiên ảnh (mục trên) tính theo 4 thẻ đầu của
  danh sách lúc vẽ. Đổi bộ lọc: tối đa 6 thẻ đang thấy hiện dần (WAAPI, bỏ khi máy bật giảm chuyển động).
  Đã thử `content-visibility` cho thẻ ngoài màn → BỎ (hàng trượt ngang có thể nháy trắng), đừng thêm lại.
- **Màu "Vườn kem" như admin (07/11/2026, phương án A "Làm gọn")**: token ở `:root` đầu `css/style.css` (`--bg` kem
  `#F8F5EE`, `--kem-dam`, `--heading` xanh rêu `#1f3a22`, `--text-mid` `#557355`, `--shadow` bóng nâu nhạt). Thẻ trắng nổi
  = nhóm "Thẻ nổi" ở phần 13. Tiêu đề xanh rêu chỉ đặt cho tiêu đề trên nền SÁNG (danh sách ở phần 1) — đặt chung `h1, h2`
  là chìm chữ trắng ở ảnh đầu trang + dải "Có dịp đặc biệt?". Không còn `style="background:#fff"` viết tay ở các `<section>`
  (cả trang một màu kem). Logo là chữ 2 tầng (`.logo > span` xếp dọc, `.logo-accent` = BLOOMING nhỏ), không còn bông hoa.
- **Mọi `:hover` của web khách bọc `@media (hover: hover) and (pointer: fine)` (07/11/2026)** — như admin. Chạm trên điện
  thoại là `:hover` DÍNH (nút ± số lượng xanh đặc mãi, mũi tên ảnh phóng to không về…). Viết hover mới cũng phải bọc. Bấm
  là nút lún `scale: .97` trên mọi máy (khối cuối phần 13); iPhone chỉ hiện `:active` khi trang có nghe `touchstart`
  (main.js có 1 trình nghe rỗng, passive — đừng xoá). `html` bỏ mảng xám lóe khi chạm (`-webkit-tap-highlight-color`).
- **Thẻ viewport có `viewport-fit=cover` (07/11/2026, 8 trang)** — thiếu nó thì mọi `env(safe-area-inset-*)` = 0, các chỗ
  "chừa vạch home iPhone" (thanh tab, nút "Đặt mẫu này", form) KHÔNG có tác dụng. Có nó thì trang vẽ tràn tai thỏ khi xoay
  ngang → `.container` lấy lề `max(20px, env(safe-area-inset-left/right))`. Ô nhập trên điện thoại phải ≥ 16px (ô tìm Sản
  phẩm từng 15,2px → iPhone tự phóng to cả trang).
  **`theme-color` `#F8F5EE` (24/12/2026, 8 trang, test kiểm)**: Android tô thanh địa chỉ Chrome cùng màu kem đầu trang; iOS 26
  Safari bỏ qua thẻ này, tự lấy màu nền `body` / thanh trên. Ảnh đầu trang chủ trên điện thoại: chữ phủ gần hết ảnh (từ ~20%
  chiều cao) nên lớp tối `.hero-card::after` bắt đầu từ đỉnh (0,16 → 0,5 ở 36% → 0,8) + bóng chữ nhẹ — ảnh shop đổi được, phải
  chắc tay cho cả ảnh sáng. Link chân trang trên máy cảm ứng: cả hàng bấm được (`pointer: coarse`, nhìn y cũ).
- **Ảnh trượt trang chi tiết = khung cuộn ngang bắt dính (07/11/2026)**: `#carouselTrack` `overflow-x: auto` +
  `scroll-snap-type: x mandatory` → khách vuốt tay; mũi tên / ảnh nhỏ gọi `_carGoTo(i)` = `scrollTo`, ảnh nhỏ sáng theo vị
  trí cuộn (`_carTheoDoi`), vị trí hiện tại = `_carIdx()` (hàm, không còn là biến). BỎ tự chuyển 5 giây. Đừng quay lại
  dịch bằng `transform` (không vuốt được — lỗi thật trước 07/11).
- **Trang chủ "chào khách" lần đầu (07/11/2026)**: đoạn script đầu `index.html` (đã có sẵn — hỏi contact sớm) đặt
  `html.chao` khi `sessionStorage.lt_chao` chưa có + máy không bật giảm chuyển động. CSS phần 5: chữ / nút / 3 cam kết hiện lần
  lượt; ảnh nền vẽ lại bằng `.hero-card::before` (`background: inherit` mượn ảnh của khung, khung tự `background-size: 0 0`)
  rồi hiện dần + thu 108% → 100% khi `_setHeroImg()` gắn `.da-tai` (ảnh tải xong). Ảnh nền VẪN ghi ở `#heroBg.style`
  (test + thẻ preload so khớp chỗ đó) — đừng dời sang phần tử khác. Đặt xong đơn: `veDatXong()` gọi `canhHoaRoi()` (26 cánh
  hoa `animate()`, tự gỡ sau ~4,6 giây); dấu tích hé dần bằng `clip-path` (biểu tượng vẽ bằng mảng tô, không chạy nét được).
- **Dải thông báo đầu trang nhớ trong máy (07/11/2026, `lt_banner`)**: dải `#siteBanner` hiện SAU khi tải contact (~2,5 giây)
  → đẩy cả trang xuống 73px (xô bố cục ở mọi trang khi shop bật thông báo). `primeBanner()` lúc mở trang hiện ngay chữ đã
  nhớ, `loadBanner()` tải xong thì sửa cho đúng (đổi chữ / shop tắt → ẩn + quên). Lần ĐẦU vào web vẫn xô ở các trang
  khác trang chủ (trang chủ đã có contact sớm). Khách bấm ✕ → `banner_dismissed` (sessionStorage) thắng mọi thứ.
- **Chữ đầu trang chủ shop tự sửa (24/12/2026, SQL 42, `contact.hero_mo_ta` + `contact.cam_ket`)**: dòng chữ trên ảnh lớn
  `#heroMoTa` + 3 ô cam kết `#camKet` (mỗi dòng của `cam_ket` = 1 ô, dòng trống = ô giữ chữ mặc định). Sửa ở admin → Cài đặt
  web → Ảnh & thông báo → "Chữ đầu trang chủ". `chuTrangChu()` (main.js) gộp khoảng trắng, cắt 160 / 30 chữ cái (khớp
  `maxlength` ở admin), chia ô thành 2 dòng dài gần bằng nhau (`chiaHaiDong`), biểu tượng theo chữ (`bieuTuongTtc`, giống
  "Thông tin chung"). Đặt chữ bằng `textContent` — chữ shop gõ KHÔNG bao giờ thành HTML. Đoạn script NGAY SAU `#camKet` trong
  index.html định nghĩa `window.apChuTrangChu` và đặt sẵn chữ máy đã nhớ (`lt_chuTC`) trước khi trang vẽ → khỏi nháy chữ cũ;
  main.js đọc contact xong thì đặt lại + nhớ / quên. Lần ĐẦU vào web (máy chưa nhớ) vẫn thấy chữ mặc định ~1 giây rồi mới đổi.
  **Chữ mặc định nằm ở 3 nơi phải giống nhau**: HTML index.html · chữ mờ (placeholder) 4 ô admin · chữ file 42 điền sẵn —
  đổi chữ mặc định thì sửa cả 3 (test-admin-giao-dien so khớp). Chưa chạy SQL 42: web giữ chữ mặc định, admin khoá 4 ô + nhắc
  tên file, Lưu không gửi 2 cột. Xoá trống ô → lưu chuỗi rỗng (không phải null) để chạy lại file 42 không điền lại chữ mẫu.
- **Chế độ trưng bày (21/12/2026, SQL 38, `contact.dat_hang_web`)**: shop tắt đặt hàng trên web ở admin → Cài đặt web → Đặt hàng & tiền.
  `dangTrungBay()` / `apCheDoBan()` (main.js) gắn `html.trung-bay`; chữ / nút có HAI bộ mặt `.khi-ban` / `.khi-tb` (CSS phần 13
  ẩn bộ không dùng) → thẻ mẫu vẽ trước khi contact về vẫn tự đổi, KHÔNG phải vẽ lại. `<head>` 7 trang đọc `lt_tb` (localStorage)
  để khỏi nháy chữ lần xem sau. `openOrderModal()` là CỬA DUY NHẤT: trưng bày → `moBangNhan()` (bảng 5 kênh `kenhNhanShop()`: Zalo cả hàng +
  Messenger (m.me) / Instagram (ig.me/m) / Threads / Gọi kèm số, 2 cột; kênh shop chưa điền thì ẩn; chép tên mẫu) — mọi nơi gọi form (thẻ, chi tiết, ảnh Khoảnh khắc) tự theo, đừng chặn riêng từng nơi.
  Khách bấm lúc contact chưa về → `openOrderModal` CHỜ `_contactReady` rồi mới quyết. Database cũng chặn (trigger, lỗi
  `TAM_NGUNG_DAT_HANG` → `submitOrder` chuyển sang bảng nhắn). Trưng bày thì `initDoLuong` không nạp Clarity.
  `lockBodyScroll()` ĐẾM số lần khoá: mở bảng / form khi lớp phủ ĐANG mở (bấm 2 lần, database vừa từ chối) thì KHÔNG khoá thêm
  — không thì đóng 1 lần trang vẫn kẹt (lỗi bắt được 21/12, có bài test). Nút thẻ mẫu khi trưng bày ghi "Liên hệ".
  **Khoá cuộn TRƯỚC khi vẽ, mở khoá thì nhảy về chỗ cũ NGAY (24/12/2026)**: `moBangNhan` / `openOrderModal` gọi
  `lockBodyScroll()` trước khi gắn HTML vào trang (đọc `scrollY` sau khi vừa sửa trang = bắt trình duyệt tính lại bố cục cả
  trang, ~190 ms lần mở bảng đầu trên điện thoại chậm). `unlockBodyScroll` tắt tạm `scroll-behavior: smooth` của `html` khi
  trả trang về chỗ cũ — không thì trang TRÔI từ đầu xuống sau khi đóng bảng (test-web-khach "[sản phẩm] đóng bảng → trang về
  ĐÚNG chỗ cũ ngay lập tức").
  Test form đặt hoa phải gán `w.dangTrungBay = () => false` (web thật có thể đang trưng bày). Xem thử: `test/xem-web.html?…&tb=1`,
  `test/xem-admin.html?v=lien&phan=2&tb=1` (phần Đặt hàng & tiền).
- **Ô đồng ý điều khoản dữ liệu trong form đặt hoa (21/12/2026, Luật BVDLCN 2025)**: `#orderDongY` KHÔNG tick sẵn; chưa tick thì
  `submitOrder` báo tại ô (`khungCuaO` nhận `.dy-o`). Tóm tắt 5 ý trong form ↔ mục `#du-lieu` ở `chinh-sach.html` — sửa 1 bên thì
  sửa cả bên kia. Shop chốt: chính sách KHÔNG nêu tên công cụ (test-do-luong kiểm), không ghi mốc lưu cố định.
- **Web lưu sẵn trong máy — người giữ nhà `/sw.js` (service worker, 23/12/2026)**. Đọc khối chú thích đầu `sw.js` trước khi sửa.
  - **Khung** (`KHUNG` = 7 trang + `css/style.css` + `js/dungchung.js` + `js/main.js` + `images/zalo.svg`) lấy thẳng trong máy
    nếu đã đối chiếu máy chủ trong **24 giờ** (`TUOI_TOI_DA`); quá thì lấy mạng (mất mạng mới dùng bản cũ). Mỗi lượt mở trang:
    quá **10 phút** (`KIEM_CACH`) từ lần đối chiếu trước → 3 giây sau hỏi lại cả bộ (`cache: 'no-cache'`), **so nội dung từng byte**
    (GitHub Pages đổi ETag / Last-Modified của MỌI file sau mỗi lần push, kể cả file không sửa → không dùng được). Khác → cất
    trọn bộ vào ngăn MỚI `lt-khung-<lúc>-<mã>` có dấu `/__bo-khung-du__` rồi mới xoá ngăn cũ → HTML / CSS / JS luôn cùng 1 bộ.
    Sau mỗi lần push, khách mở lần đầu còn bản cũ, **lần mở kế tiếp** mới là bản mới (shop đã biết, có ghi ở 03-khi-co-su-co).
  - **Thêm trang mới / file CSS-JS mới / đổi tên file** → sửa `TRANG` / `KHUNG` trong `sw.js` (test-luu-san đối chiếu CSS/JS +
    font tải trước của từng trang). 1 file trong `KHUNG` trả 404 → người giữ nhà tự BỎ hết bộ khung, web chạy thẳng mạng
    (an toàn nhưng mất nhanh). Trang lạ (404, /admin/, /test/, /demo/) không bao giờ bị đụng.
  - **Font**: lưu mãi theo TÊN (`lt-font-<FONT_BAN>`). Đổi font = đặt **tên file mới**; lỡ ghi đè file cùng tên → tăng `FONT_BAN`.
  - **Dữ liệu Supabase**: LUÔN hỏi mạng trước (giá, số tài khoản, công tắc trưng bày không bao giờ cũ), mất mạng mới dùng bản
    đọc gần nhất (giữ 40 lượt, `lt-du-lieu`). Chỉ nhận lệnh ĐỌC **không có header** (= bộ đọc nhẹ `taoSbNhe`); thư viện Supabase
    của admin luôn gửi `apikey` + `Authorization` → không bao giờ bị lưu. Gửi đơn (POST), `rpc/`, ảnh kho: không đụng.
  - **BẪY ĐÃ GẶP (23/12/2026): phải ĐỌC HẾT nội dung ngay khi nhận** (`taiFile`). Bản đầu chờ đủ 11 câu trả lời rồi mới đọc →
    Chrome giữ đường truyền của câu trả lời chưa đọc → các lượt sau xếp hàng mãi → người giữ nhà **treo ở bước cài** (chỉ lộ trên
    Chrome thật; trình duyệt giả của test giờ giả lập 3 đường truyền nên bắt được). Câu trả lời lỗi thì `body.cancel()`.
    Bản cất được dựng lại chỉ giữ `Content-Type` (bỏ header nén / độ dài, không mang dấu "đã chuyển hướng").
  - **Đăng ký**: `dangKyLuuSan()` (main.js) 4 giây sau `load` + lúc rảnh, CHỈ trên `lertherblooming.vn`. Máy chạy thử (localhost)
    tự GỠ người giữ nhà cũ → luôn thấy đúng bản đang sửa; muốn thử nó ở máy: mở `http://localhost:8765/?sw=1` (nhớ trong
    `sessionStorage.lt_sw` tới khi đóng thẻ), DevTools → Application → Service workers → tick **Offline** để thử mất mạng.
  - **Tắt khẩn cấp**: `TU_GO = true` (sw.js: tự xoá bộ lưu + tự gỡ) **và** `SW_BAT = false` (main.js: thôi đăng ký) rồi push.
    test-luu-san báo đỏ nếu 2 công tắc lệch nhau.
- **Font tự lưu ở `fonts/` (23/12/2026)** — hết tải từ Google Fonts (khách lần đầu nhanh hơn, CSP chỉ còn `font-src 'self'`).
  18 file woff2 lấy NGUYÊN từ Google (giấy phép OFL để cạnh: `OFL-*.txt`), `@font-face` ở đầu `css/style.css`; admin chép
  y hệt khối đó (test-cu-phap so khớp 2 bản + kiểm file có thật + không trang nào còn gọi `fonts.googleapis/gstatic`); `404.html`
  có bộ nhỏ riêng (Nunito + Be Vietnam Pro 700) với đường dẫn `/fonts/…`. **Thứ tự khai báo là cố ý**: mỗi font khai
  latin-ext → vietnamese → latin — trình duyệt xét khai báo SAU trước, nên trang tiếng Việt chỉ tải 2 file latin + vietnamese
  (đổi thứ tự là tải thêm latin-ext ~35 KB). Nunito là font "biến thiên" → 1 file mỗi bảng chữ (`font-weight: 200 1000`).
  Mỗi trang `<link rel="preload">` 4 file: Nunito + Be Vietnam Pro 400, latin + vietnamese (khớp `FONT_CHINH` trong sw.js).
  Bỏ bớt font (vd Be Vietnam Pro) = đổi giao diện chữ toàn web → phải dựng bản so sánh cho shop chọn (font B đã chốt 24/09).
- **Ảnh nền trang chủ hiện ngay khi tải xong (23/12/2026)**: `<head>` của `index.html` có `datAnh(u)`: đặt biến CSS
  `--anh-hero` lên `<html>` (`.hero-card` dùng `background-image: var(--anh-hero)`), tải trước, `new Image()` xong là gắn
  `html.hero-xong` → hiệu ứng "chào khách" hiện ảnh luôn (`html.chao.hero-xong .hero-card::before`), không chờ main.js chạy.
  Gọi 2 lần: link nhớ trong máy (`localStorage`) rồi link mới từ contact; chỉ nhận ảnh trong kho Supabase của shop.
- **Tải trước trang kế tiếp (23/12/2026, `taiTruocTrangKe()`)**: thẻ `<script type="speculationrules">` — Chrome / Edge / Android
  tải sẵn trang khách đặt tay / rê chuột lên link (`eagerness: 'moderate'`), không tải admin. Chỉ tải, không chạy mã → không
  đếm lượt xem. Safari / Firefox bỏ qua.

### Đợt soát web khách 24/12/2026 (lọc tầm giá, link chia sẻ, trang mẫu, Google)

- **Hỏi SỚM dữ liệu ở trang Sản phẩm / chi tiết / Khoảnh khắc (`window.__docSom`, 24/12/2026)** — đoạn script đầu `<head>` (đã có
  sẵn phần hỏi contact) hỏi luôn đúng những câu main.js sẽ hỏi: Sản phẩm = `products` + `collections` + `collection_products`,
  chi tiết = mẫu đang xem + 2 bảng BST, Khoảnh khắc = `gallery` + `gallery_categories`. Cất vào `__docSom[đường dẫn sau /rest/v1/]`;
  `taoSbNhe` → `goi()` thấy đúng đường dẫn đó thì lấy kết quả (1 lần, rồi xoá), hỏng thì tự hỏi mạng như cũ. **Bẫy:** đường dẫn
  phải KHỚP TỪNG CHỮ với câu main.js dựng (`select=*`, `order=order_index.asc`, dấu phẩy viết `%2C`…) — sửa câu hỏi trong
  `loadProducts` / `loadProductDetail` / `loadGallery` mà quên sửa `<head>` thì KHÔNG lỗi gì, chỉ âm thầm hỏi 2 lần (test-web-khach
  mục 7 đếm đúng 1 lần). Cùng lúc xin tải trước ảnh (`<link rel=preload>`): 4 thẻ đầu Sản phẩm (chỉ khi link không có bộ lọc —
  có `?bst=` / `?gia=` / `?sap=` thì thứ tự khác), ảnh đầu trang chi tiết, ≤ 12 ảnh Khoảnh khắc. `anhNhoSom()` trong `<head>` là
  BẢN SAO của `anhNho(url, 600)` (dungchung.js): đổi luật ảnh nhỏ / `ANH_NHO_RONG` thì sửa cả 3 trang (test so link xin trước với
  `src` thẻ ảnh thật — lệch là tải 2 bản).
- **Lọc tầm giá + "Giá thấp trước" (trang Sản phẩm, 24/12/2026)** — `TAM_GIA` (main.js): dưới 300k · 300–400k · 400–500k ·
  trên 500k, xét SỐ ĐẦU của giá (`giaMau` → `soGiaDau`): "Từ 350.000" vào 300–400k. Giá không có số (Liên hệ, "2xx") không vào
  tầm nào, xếp CUỐI khi bật "Giá thấp trước". Số trên nút đếm trong BST / ô tìm đang chọn, tầm trống thì mờ (trừ tầm đang
  bật). Bấm lại nút đang sáng = bỏ lọc. Bộ lọc ghi lên địa chỉ (`ghiLocLenLink`: `?bst=` `?gia=` `?sap=gia`) → shop dán link
  `lertherblooming.vn/san-pham?gia=400-500` cho khách hỏi "tầm 400–500k có mẫu nào". `laTamGia()` dùng `hasOwnProperty`
  (link `?gia=__proto__` không làm hỏng trang). Đổi mốc giá = sửa `TAM_GIA` + 4 nút trong `san-pham.html`.
- **Trang chi tiết mẫu (24/12/2026)**: nút Đặt / Nhắn shop đứng NGAY SAU hàng giá (trước nằm dưới thành phần + thông tin chung →
  laptop 1366×657 phải cuộn mới thấy). Nút "Gửi cho bạn" (`chiaSeMau`) mở bảng chia sẻ của máy với link **`/mau/<id>`** (không
  có bảng chia sẻ thì chép link). Dưới mẫu: khối "Cách đặt hoa" 3 bước + 3 câu hỏi (`khoiCachDat()`): 2 câu "giao trong ngày" /
  "thanh toán" GIỐNG HỆT mục `#hoi-dap` trang Chính sách — test so từng chữ, sửa bên này phải sửa bên kia; câu "Phí giao" lấy
  nguyên chữ `contact.policy_delivery` (admin → Cài đặt web), để trống thì không có câu.
- **Thẻ thông tin cho Google (JSON-LD `#ttGoogle`, 24/12/2026)**: trang chi tiết = `Product` (`thongTinGoogleMau`: tên, ảnh,
  mô tả, tên BST, giá qua `giaChoGoogle` — 1 số = `Offer`, "Từ …" / khoảng = `AggregateOffer`, giá chữ = KHÔNG có `offers`, đừng
  bịa giá); trang chủ + Liên hệ = `Florist` (`datThongTinShop()` cuối `loadContact`: tên, SĐT, địa chỉ, ảnh nền, link mạng xã hội
  qua `linkAnToan`). Trang chi tiết còn đặt `<link rel=canonical>` (`datLinkGoc`) + mô tả trang theo mẫu. Google chạy JS nên đọc
  được; **Zalo / Facebook KHÔNG chạy JS** → xem mục dưới.
- **Link chia sẻ `/mau/<id>` = trang tĩnh cho Zalo / Facebook (24/12/2026)** — gửi `chi-tiet?id=…` lên Zalo / Facebook luôn ra
  khung xem trước CHUNG của web (2 nơi này không chạy JS, chỉ đọc thẻ `og:` có sẵn trong file). `cong-cu/tao-trang-chia-se.py`
  (Python + Pillow) đọc bảng products → viết `mau/<id>.html` (tiêu đề "Tên — giá", mô tả, ảnh, `noindex`, tự chuyển sang
  `chi-tiet?id=`) + ảnh `mau/anh/<id>-<10 ký tự>.jpg` 1200×630 (ảnh gốc WebP: tài liệu Facebook chỉ nhận JPEG/PNG/GIF cho
  `og:image`) + viết lại `sitemap.xml` (6 trang chính + từng mẫu — **đừng sửa tay**, sáng hôm sau bị ghi đè). Tên ảnh mang
  dấu link ảnh gốc → shop đổi ảnh = file mới = Zalo / Facebook lấy ảnh mới (Facebook / Zalo có thể nhớ khung cũ của chính
  link đó một thời gian; cần ngay thì dán link vào Facebook Sharing Debugger bấm "Scrape Again"). **GitHub tự chạy mỗi sáng 5:00** (giờ VN,
  `.github/workflows/trang-chia-se.yml`) + khi sửa file công cụ; có thể chạy tay: GitHub → Actions → "Trang chia sẻ mẫu hoa"
  → Run workflow. **Bẫy:** (1) máy chủ GitHub tự ghi commit lên `main` → trước khi push phải `git pull --rebase origin main`,
  không thì bị từ chối; (2) commit do GitHub Actions ghi KHÔNG tự làm GitHub Pages đưa lên → workflow gọi API
  `pages/builds` (quyền `pages: write`), bỏ bước đó là web đứng ở bản cũ; (3) mẫu mới thêm trong ngày chưa có trang →
  `/mau/<id>` rơi vào `404.html`, đoạn đầu file đó chuyển sang `chi-tiet?id=<id>` (vẫn xem được, chỉ khung xem trước là chung tới
  sáng hôm sau; nút "Chép link" trong admin tự báo); (4) `hien_gia()` trong file Python là BẢN SAO `hienGia()` (dungchung.js) —
  `chay-tat-ca.py` chạy CÙNG bộ ca với test-web-khach, sửa luật giá thì sửa cả 2 + cả 2 bộ ca; (5) `_config.yml` giấu `cong-cu`
  khỏi tên miền, KHÔNG giấu `mau/` (khách cần mở); `mau/` không nằm trong `KHUNG` của sw.js (luôn hỏi mạng).
- **`hienGia()` (24/12/2026)**: giá gõ sẵn dấu chấm ("Từ 350.000") giờ cũng có "đ" (trước chỉ số liền như "350000" mới thêm);
  khoảng giá có "đ" từng số ("Từ 300.000đ - 500.000đ"); số điện thoại ("0352.512.391"), "1.5 triệu", "2xx" để nguyên.
- **Nút Zalo nổi trên điện thoại ẩn ở màn đầu (`body.da-cuon`, 24/12/2026)** — nút nổi đè lên chữ ở màn đầu (vd "COD hoặc
  chuyển khoản" trang chủ); giờ chỉ hiện khi đã cuộn quá 80px (`initBackToTop` → `capNhat()` gắn `da-cuon`), vẫn ẩn khi đang gõ
  (`dang-go`). Chỉ khi có thanh tab dưới (`body.co-w-tabs`); máy tính giữ như cũ.
- **Hàng 4 ảnh Khoảnh khắc trên trang chủ (`loadKhoanhKhacMoi`, `#kkSection`, 24/12/2026)**: 4 ảnh đầu theo `order_index` (đúng thứ tự
  shop xếp ở admin → Khoảnh khắc), bấm mở trang Khoảnh khắc; chưa có ảnh thì gỡ cả mục. `.kk-o` KHÔNG được đặt `background`
  (đè mất hiệu ứng khung chờ `.sk-box`).
- **Mẫu tạm ẩn (`mauDangAn(p)` ở js/dungchung.js, cột `products.an_khoi_web` — SQL 43, 25/12/2026)**: shop tắt "Hiện trên
  web" trong form mẫu. MỌI chỗ liệt kê mẫu phải bỏ mẫu ẩn: trang Sản phẩm (`allProducts`), trang chủ nổi bật (`loadFeatured`
  lọc RỒI mới cắt 4), "Mẫu tương tự" (`loadRelated` hỏi dư 12 rồi lọc), số mẫu + ảnh bìa mượn của BST (`datMauAn` →
  `_mauAnIds` → `bstMauIds`; trang nào có danh sách mẫu phải gọi `datMauAn` TRƯỚC khi vẽ BST), giá "chỉ từ…" (`docMauNhe`),
  preload ảnh trong `<head>` san-pham.html, trang chia sẻ `/mau/` + `sitemap.xml` (`cong-cu/tao-trang-chia-se.py`, `ids_so_do`).
  Trang chi tiết mẫu ẩn VẪN MỞ được (link cũ khách còn giữ): dòng `.detail-tam-an` "shop đang tạm ngừng" + JSON-LD
  `OutOfStock`. Thêm chỗ mới liệt kê mẫu → nhớ lọc.
- **Ảnh Khoảnh khắc gắn mẫu hoa (`gallery.product_id`, SQL 43, 25/12/2026)**: `loadGallery` vẽ lưới xong mới `taiMauCuaAnh()`
  (hỏi riêng các mẫu được gắn — không đổi câu hỏi gallery mà `<head>` hỏi sớm). Phóng to ảnh có gắn mẫu (mẫu không ẩn) → thẻ
  `.lightbox-mau` (ảnh nhỏ + tên + giá + "Xem mẫu" → `chi-tiet?id=`), lớp `.co-mau` trên `.lightbox`; dựng bằng `textContent`
  như phần còn lại của trình xem ảnh. "Đặt mẫu này" (`orderFromGalleryPhoto`) đặt ĐÚNG mẫu đã gắn (đơn mang mã mẫu → database
  tự điền giá niêm yết); ảnh chưa gắn thì như cũ (ghi chú "Mẫu ảnh Khoảnh khắc: …").
