# Admin — khung màn hình, iPhone, ô nhập, form

<!-- Tách từ CLAUDE.md (11/10/2026). Ghi chú kỹ thuật cho người sửa code / Claude — người dùng thường
     xem huong-dan/00-bat-dau-tu-day.md. Mỗi mục: lỗi đã từng xảy ra + cách làm đúng. Thêm bẫy mới vào ĐÚNG file chủ đề. -->

Những lỗi hiển thị trên iPhone đã gặp, cách làm ô ngày / ô tiền / chip / popover, luật đặt class và bố cục.

- **Admin có CSP bằng thẻ `<meta>`** (GH Pages không cho header): chỉ nạp/gửi tới chính web + Supabase + jsDelivr + Google
  Fonts. Thêm dịch vụ ngoài mới cho admin (ảnh từ tên miền khác, API…) thì PHẢI thêm tên miền vào CSP, không là bị chặn
  âm thầm (test-bao-mat mở mọi tab và bắt `securitypolicyviolation`). Có `'unsafe-eval'` vì trang test gọi `eval()` trong
  khung. Kèm mã chặn bị nhúng vào khung web lạ (khung cùng nguồn — trang test — vẫn được). Admin + trang test có `noindex`.
- **`--vvh` và `--apph` là HAI thứ khác nhau, đừng gộp.** `--vvh` = chiều cao vùng nhìn thấy
  (co lại khi bàn phím mở, nhảy mỗi frame vì iOS bắn `visualViewport scroll` liên tục) → **chỉ**
  cho modal/toast. `--apph` = `window.innerHeight`, dùng cho chiều cao `#appWrap`. Từng cho
  `#appWrap` bám `--vvh` và hậu quả trên iPhone là: cuộn thì thẻ đơn **vẽ ra trắng thông tin**,
  thanh trên **đè lên nội dung mà chạm không trúng**, và đóng bàn phím xong khung app **kẹt ở
  chiều cao lúc còn bàn phím** (iOS không bắn `resize` cuối) → nửa dưới màn hình trắng trơn.
- **Không còn `<input type="date">` nào, đừng thêm lại.** iOS vẽ ô đó bằng control riêng của hệ
  thống: không nghe padding mình đặt nên **tràn khỏi khung bo tròn**, chữ ra kiểu "ngày 15 thg 9,
  2026". Cả 4 ô ngày (`exDate`/`oeDate`/`noDate`/`clDate`) giờ là **nút + lịch tự vẽ**; giá trị thật
  nằm trong `<input type="hidden">` mang đúng id cũ. **Đổi giá trị bằng JS thì phải gọi `fdSync(id)`**,
  không thì chữ trên nút đứng yên. Nhãn phải NGẮN ("Hôm nay", "Mai") — ô ngày nằm trong cột hẹp
  ~175px, nhãn dài sẽ xuống 2 dòng làm nút cao hơn các ô khác một bậc.
- **Ô tiền phải là `type="text"` + `inputmode="numeric"`, KHÔNG dùng `type="number"`.** Ô number
  không cho hiện dấu chấm hàng nghìn — nó coi `"5.000"` là số không hợp lệ rồi xoá trắng ô. Đọc/ghi
  qua `moneyNum(id)` / `moneySet(id, v)`; ô trống trả `null` chứ không phải `0`.
- **`required` KHÔNG có hiệu lực trên input hidden và input readonly** — trình duyệt miễn kiểm tra
  chúng. Ô ngày (hidden) và ô tiền (text) vì vậy được kiểm tay trong `saveExpense`/`saveChangelog`.
- **Đừng gọi `scrollIntoView` cho phần tử trong modal mà không dọn sau.** Nó kéo mọi khung cha kể cả
  trang; trên iOS điều đó đẩy luôn lớp phủ `position: fixed` lên làm **cụt đầu form**. Có
  `resetPageScroll()` để trả độ cuộn trang về 0, và `initPageScrollGuard()` tự dọn mỗi lần **bất kỳ** ô
  nhập nào nhận/mất focus (kể cả ô ngoài modal như "Tìm mã đơn"), đồng thời đo lại vùng nhìn thấy.
- **Không dùng `100vh` cho `body` hay khung toàn màn hình.** Trên iPhone `100vh` = màn hình lúc thanh
  công cụ đã ẩn, cao hơn vùng nhìn thấy → trang có chỗ để cuộn; `overflow: hidden` không chặn được iOS
  tự cuộn khi bàn phím hiện, đóng bàn phím thì không trả lại → cả trang kẹt lệch lên, mất thanh Admin,
  đáy trống. `body` cao `var(--apph)`.
- **Bàn phím iOS đổi chiều cao mà không báo sự kiện** (chuyển giữa ô có/không có thanh gợi ý chữ) →
  `--vvh` kẹt số cũ, form dừng cách bàn phím một khúc. Vì vậy `measureViewport()` được gọi lại nhiều
  nhịp sau mỗi lần focus đổi, không chỉ chờ `visualViewport resize`.
- **Bàn phím đang mở → `body.phim-dang-mo` (21/10/2026)**: `measureViewport()` bật class khi vùng nhìn thấy thấp hơn
  `innerHeight` > 150px và KHÔNG đang phóng to 2 ngón (`visualViewport.scale < 1.05`). CSS (khối ≤820px, cạnh thanh tab dưới):
  form bung kín phần trên bàn phím (`.modal-box` cao `--vvh`, bỏ bo góc + tay nắm), tiêu đề + chân form 1 dòng mảnh, ẩn
  `.fx-con` ("Còn thu khi giao"), ẩn thanh tab dưới / nút ＋ / nút lên đầu. Trước đó trên iPhone tiêu đề + chân form ăn gần
  hết chỗ, chỉ thấy ~2 ô (shop: "giao diện còn xíu"). Bật class xong / đổi ô khi đang mở → `giuONhapTrongTam()` cuộn RIÊNG
  `.modal-body` cho ô đang gõ nằm 1/3 trên (không `scrollIntoView`). Ô có vùng gợi ý nằm ngay dưới thì ghi
  `data-keo-theo="<id vùng đó>"` (27/12/2026: ô Mặt hàng → `exGoiY`, Số lượng → `exTruoc`) → giữ CẢ vùng đó trên bàn phím. Test giả bàn phím bằng `Object.defineProperty(w,
  'visualViewport', …)` rồi gọi `measureViewport()` (test-admin-giao-dien nhóm 5d) — nhớ trả descriptor gốc sau đó.
- **Đừng đặt `position: sticky` cho phần tử nằm TRONG `.content`.** `.content` là khung cuộn;
  sticky bên trong khung cuộn là chỗ iOS vẽ sai toạ độ → thấy phần tử nhưng bấm không trúng.
  `.admin-topbar` vì vậy là anh em của `.content`, không phải con.
- **Popover tự vẽ lại khi bấm (lịch ‹ ›) + trình xử lý "bấm ra ngoài thì đóng" = lỗi tự đóng.** Vẽ lại
  bằng `innerHTML` gỡ chính nút vừa bấm khỏi trang; khi sự kiện lan tới `document`, `closest()` trên phần tử
  đã bị gỡ trả `null` → tưởng bấm ra ngoài → đóng lịch ngay (lỗi thật 17/09: không chuyển được tháng). Trình
  xử lý chung đã chặn bằng `if (!e.target.isConnected) return`. Viết popover mới cũng phải nhớ điều này.
  **Test UI phải BẤM NÚT THẬT (`.click()`)**, đừng gọi thẳng hàm — test cũ gọi `fdStepMonth()` nên không bắt được.
- **Thanh tab dưới đáy `.bottom-tabs` (điện thoại) cùng luật với `.admin-topbar`**: là anh em của `.content`,
  KHÔNG nằm trong khung cuộn, không fixed/sticky. Tab nào có nút ＋ nổi thì khai ở `FAB_THEO_TAB`.
  **Từ 07/11/2026 (đồng bộ web khách, kiểu app Facebook)**: `.bottom-tabs` vẫn là dải đáy khung (nền kem), bên trong là viên
  bo tròn `.bt-vien` chứa 5 nút — Đơn hàng · Lịch giao · Sản phẩm · Chi phí · Menu; chỉ biểu tượng, chữ ẩn bằng mắt (giữ
  `<span>` cho trình đọc màn hình + test). Thanh cao hơn trước (~74px) → nút ＋ nổi, nút lên đầu trang, thanh chọn nhiều ảnh
  `.bulk-bar` đã dời lên (88px). Thêm nút nổi mới thì đặt đáy ≥ 88px + `env(safe-area-inset-bottom)`.
  Viên nền trượt `.bt-nen` (đầu `.bt-vien`): `syncBottomTabs()` đặt `--n` / `--i` (mục đang sáng, kể cả "Menu"), chuyển động chỉ
  bật sau lần vẽ đầu (class `.bt-san`). Trang xem thử `test/xem-admin.html` TẮT mọi chuyển động (để chụp) — kiểm viên trượt
  bằng admin thật hoặc đọc `--i`, đừng chờ hiệu ứng ở đó. Bấm "Menu": `openSidebar()` cho viên chạy sang nút Menu (`.mo-menu`,
  nhớ vị trí cũ ở `data-i-tab`), `closeSidebar()` trả về. Đổi tab trên điện thoại: `applyTab` so vị trí viên trước / sau
  (`_btTu` do `switchTab` ghi TRƯỚC khi đóng menu) → `.panel.vao-phai` / `.vao-trai` (nội dung trượt vào cùng hướng viên).
- **Thứ "ẩn bằng cách trượt ra ngoài màn" phải trượt HẲN ra** (06/11/2026): thanh chọn nhiều ảnh `.bulk-bar` ẩn bằng
  `translate(-50%, 160%)` — trên điện thoại nó đứng cao 74px (trên thanh tab) nên ở khổ 600–900px còn lòi lên ~13px, che
  chữ thanh tab ở MỌI tab. Giờ là `calc(100% + 140px)`. Cùng kiểu: menu bên đóng (`.sidebar` trượt -100%) vẫn đổ bóng
  thành dải xám mép trái → bóng chỉ đặt ở `.sidebar.open`.
- **Bộ mặt "Vườn kem" + "Nội dung nổi" (06/11/2026)** nằm ở khối CSS CUỐI CÙNG trong `<style>` của admin (Ctrl+F
  `Bộ mặt "Vườn kem"`): menu bên trên nền kem đậm `#EAE2D0`, phần làm việc `.content` là tấm sáng `#F8F5EE` — máy tính
  thêm bo 22px + bóng + lề 10px (shop chê menu cùng màu nội dung, không biết đâu là menu); thẻ trắng bo 18px + bóng nâu
  nhạt, tiêu đề Nunito. Thanh trên điện thoại + `theme-color` cùng màu tấm `#F8F5EE`. (Dải chào `#dbChao` đã bỏ cùng
  Tổng quan.) Nó thắng nhờ đứng SAU (cùng độ ưu tiên), không dùng
  `!important` — nên quy tắc trạng thái (`:hover`, `.active`, `.qua-han`) vẫn thắng nó. Thêm loại thẻ trắng mới → thêm
  class vào nhóm "thẻ nổi" ở đó. `.dv` có viền trái màu nên chỉ đổi màu 3 cạnh còn lại (đừng `border-color` cả 4).
  Ô modal trên điện thoại giữ bo góc riêng (bo 18px chỉ áp từ 821px).
- **Tên class đặt lên `<body>` không được trùng class dùng cho phần tử.** Lỗi thật 23/09: `body.co-fab` trùng
  `.co-fab { display:none }` → mở tab Đơn hàng trên điện thoại là cả trang trắng. Giờ là `body.dang-co-nut-noi`
  và `.an-tren-dt`; test-khung-man-hinh kiểm từng tab.
- **`<td>` không được `display:flex`** — rớt khỏi bố cục bảng, cột nút lệch/tràn mép (lỗi cũ của `.actions`).
- **Form Thêm đơn + Thêm chi phí kiểu mới** (chip, mục gấp `.fx-more`, ô ẩn giữ đúng id cũ): chip chọn giá trị
  qua `segSet(id, v)` (trạng thái đơn, loại chi phí), ngày nhanh qua `qdPick` và `fdSync` tự tô chip. `form.reset()`
  KHÔNG đặt lại ô hidden → mở form phải tự `segSet` về mặc định. Chip do JS xử lý không bắn `input` nên tự gọi
  `danhDauDangNhap(el)` để cảnh báo "đang nhập dở" còn chạy. Ô đơn giá / phí ship của form thêm đơn giờ là ô tiền
  có dấu chấm (`moneyNum`), không còn `type="number"`.
  **Form chi phí (07/11/2026, shop xin)**: Số lượng × Đơn giá HIỆN SẴN (bỏ mục gấp "Tính theo SL × đơn giá" `#exCalcToggle`),
  `#exQty` mặc định 1 trong ô `.qty-step` −/+ như form đơn (`stepQtyAdmin(id, delta, max)` — chi phí max 9999, vẫn gõ được số
  lớn / số lẻ). Gõ đơn giá là số tiền đầu form tự điền (SL × giá); sửa dòng cũ không có SL thì hiện 1.
- **Nút thao tác trong danh sách admin dùng `nutTT(ten, nhan, onclick, {xoa, tat})`**: máy tính chỉ hiện biểu
  tượng (rê chuột ra tên), thẻ điện thoại `.mc-actions` hiện cả chữ. Đừng viết lại nút "✏️ Sửa / 🗑 Xóa" kiểu cũ.
- **Bảng trượt dùng chung (25/12/2026, mục JS "Bảng trượt dùng chung")**: `moBangTruot(tên, html)` / `dongBangTruot()` /
  `hangChon(icon, chữ, giải thích, onclick, cls)` — 1 khung `#bangTruot` (`.modal-box.bang-truot`, điện thoại = tấm trượt từ
  đáy như mọi modal). Đặt SAU `#modal` trong trang → mở được NGAY TRÊN form mẫu / chi tiết ảnh, Esc đóng nó trước. Đang dùng
  cho: nút ⋯ tab Sản phẩm + form mẫu, hỏi album khi tải ảnh, đổi album ảnh đã chọn, tìm mẫu hoa cho ảnh. Thêm danh sách chọn
  mới thì DÙNG LẠI bảng này, đừng tạo modal riêng. Chữ shop gõ (tên album…) đi vào onclick bằng CHỈ SỐ (`kkUpChon(i)`), không
  nhét chuỗi (test-bao-mat có bước mở từng bảng với dữ liệu độc + kiểm bảng thật sự đã vẽ — `chuaVe`).
- **Ô tìm `.filter-search`: luật `:focus` chỉ được đổi `background-color`, KHÔNG viết tắt `background:` (22/12/2026)** — kính
  lúp là `background-image` của ô; `.filter-search:focus { background: #fff }` xoá luôn ảnh → bấm vào ô là kính lúp biến mất, ở MỌI
  tab (lỗi có từ lâu, shop chụp màn hình báo). Nút × của ô `type="search"` tự vẽ cùng tông (`::-webkit-search-cancel-button`,
  ngay dưới khối kính lúp ở phần 5), đừng để nút × xanh dương mặc định của trình duyệt.
- **iPhone app (iOS 26) — dải tai thỏ, vạch Home, bàn phím (24/12/2026, từ 4 ảnh iPhone 11 của shop)**:
  - **Dải tai thỏ (48pt)**: iOS 26 BỎ QUA `theme-color` / `theme_color`. Nó lấy màu nền của phần tử `fixed`/`sticky` chạm mép trên,
    rộng ≥ 90% màn, cao > 10px, có `background-color` (gradient KHÔNG tính; màu mờ thì trộn lên nền); không có thì lấy nền
    **`body`** (thắng `html`). Đổi màu là dải đổi theo ngay. Vì vậy: điện thoại `body` nền `#F8F5EE` = màu thanh trên (trước
    `#EAE2D0` → dải lệch màu); `#loginWrap` có `background-color` đặc `#1B5E20` dưới lớp gradient (trước dải kem trên màn xanh).
    `env(safe-area-inset-top)` = 0 ở app toàn màn hình — đừng chừa thêm. `theme-color` vẫn đổi theo màn (`datMauThanhTrangThai`:
    đăng nhập xanh, trong app kem) vì **Android** dùng nó.
  - **App web KHÔNG vẽ được lên dải** (Apple trả lời ở WebKit bug 317153: "Please remove this key" — `black-translucent` từ
    iOS 26.1 còn bị phủ mờ / lớp tối ở đỉnh, lúc được lúc không theo bản iOS). Giữ `default`. Luật WebKit chọn màu (đọc 24/12/2026,
    github.com/rexdotsh/ios-pwa-top-blur): dò ở GIỮA mép trên, cách mép ~4px; phần tử hẹp (< 90%) mà cao gần hết màn = "thanh
    bên" → bỏ qua, nhìn xuống lớp dưới; hẹp + thấp → dừng, lấy nền trang; lớp phủ cả màn màu mờ (< 0,75) → trộn lên nền trang;
    `backdrop-filter` → nền trang; `display:none` mới nhả màu cũ (opacity 0 thì KHÔNG). Menu bên điện thoại (220px) vì thế không
    bao giờ quyết màu dải: trước đây lớp tối sau menu làm dải tối, menu kem bắt đầu ngay dưới = "mép" (ảnh shop 24/12). **Cách B
    shop chọn**: menu điện thoại cùng màu `#F8F5EE` với thanh trên + lớp sau menu là KÍNH MỜ SÁNG (`rgba(248,245,238,.45)` +
    `blur(6px)`) → dải giữ kem = màu menu. Hộp thoại khác vẫn nền tối (dải tối theo, liền với thanh đã tối — không mép).
    test-khung-man-hinh có hàm `mauDaiIos()` mô phỏng luật trên: kiểm màn chính / mở menu / đăng nhập không có mép. Xem thử 3
    cách trên khung iPhone giả: `demo/so-sanh-tai-tho.html` (chỉ máy làm việc).
  - **Vạch Home**: `--an-day` = `max(0px, env(safe-area-inset-bottom) - 20px)` (iPhone 14px, máy không vạch 0) — cộng vào đáy thanh
    tab, nút ＋, nút lên đầu, toast, `.bulk-bar`, khoảng trống cuối tab. Thanh tab dưới giờ NỔI: vẫn là anh em tĩnh của `.content`
    (luật trên giữ nguyên) nhưng lề trên ÂM đúng bằng chiều cao của nó → nội dung cuộn trôi bên dưới viên; dải nền trong suốt
    `pointer-events: none`, chỉ viên `.bt-vien` bấm được. Test khung: "thanh trên + khung cuộn = khung app".
  - **Bàn phím**: `measureViewport()` ghi thêm `--phim` (phần cửa sổ bị bàn phím che) + `--phim-tren` (vùng thấy bị đẩy xuống) —
    CHỈ khi `phim-dang-mo`, còn lại 0: iOS 26.0 đóng bàn phím xong vẫn báo hụt ~24px (WebKit 297779), đừng để khoảng hụt đó
    làm lệch hộp. Màn đăng nhập (`#loginWrap`) + lớp phủ hộp xác nhận (`.confirm-overlay`: mã 6 số, Đổi mật khẩu…) đệm
    `--phim-tren` / `--phim` để thẻ dời lên phần còn thấy (trước bị che ô mật khẩu, ô mã + nút Xác nhận). `resetPageScroll` luôn
    trả trang về 0 nên **cú cuộn tự động của iOS bị huỷ** → mọi khung chứa ô nhập phải tự lo: `giuONhapTrongTam()` cuộn RIÊNG
    `.modal-body`, `.bm-hop`, `#loginWrap`, `.confirm-overlay` VÀ `.content` (ô nằm thẳng trong tab, vd Cài đặt web); cuối tab có
    khoảng trống `--phim` (`.panel::after`) để ô cuối cũng lên được. Thêm khung cuộn mới có ô nhập → thêm vào `closest(…)` đó.
  - Thử: giả bàn phím như test (`visualViewport` giả + `measureViewport()`); giả iPhone bằng CDP `Emulation.setSafeAreaInsetsOverride`
    (cần `viewport-fit=cover`) + `display-mode: standalone`. Máy tính không giả được màu chữ giờ/pin trên dải — xem trên máy thật.
- **Máy tính màn thấp / cửa sổ nửa màn (24/12/2026)**: menu bên `overflow-y: auto` (laptop 1366×768 chỉ còn ~657px → từng mất
  "Đăng xuất"); màn ≤ 760px cao thì các mục menu + chữ nhóm sát lại. 821–1179px: bảng Khách hàng ẩn cột Địa chỉ
  (`.kh-dc-o`), SĐT không xuống dòng; 6 nút phần ở Cài đặt web đặt biểu tượng trên chữ (trước cắt mất "Đo lường").
- **Dải trượt ngang + chuột**: hàng chip trên máy tính phải xuống dòng (CSS `(hover: hover) and (pointer: fine)`), hàng thẻ
  thì nhấn-giữ-kéo được nhờ `keoNgangBangChuot()` (dungchung.js) — dải trượt ngang mới thêm vào `KEO_NGANG`.
- **Admin cài như app (23/12/2026)** — mục JS "App trên màn hình chính". Cần đủ 3 thứ: `admin/manifest.json` (`start_url` /
  `scope` = `./`, `display: standalone`, màu `#F8F5EE` như `theme-color`), biểu tượng PNG (`icon-192/512.png` "any",
  `icon-maskable-512.png` cho Android tự cắt góc, `apple-touch-icon.png` 180 cho iPhone — vẽ từ `BIEU_TUONG.flower` bằng
  `test/tao-bieu-tuong-app.html`), và người giữ nhà `admin/sw.js`. `admin/sw.js` **KHÔNG lưu gì** (test-luu-san cấm `caches.`
  trong file): luôn lấy admin mới nhất; mất mạng thì trả trang "Chưa có mạng" dựng sẵn (tự mở lại khi có mạng). Chỉ đăng ký trên
  tên miền thật (`initAppManHinh`); localhost tự gỡ, thử thì `/admin/?sw=1`.
  - App toàn màn hình **không có nút tải lại / kéo xuống tải lại** → quay lại app sau ≥ 30 phút để chạy nền (`visibilitychange`)
    mà `laApp()` + KHÔNG `dangDoViec()` → `taiLaiApp()` (đơn mới + admin mới). `dangDoViec()` liệt kê mọi loại hộp
    (`.modal-overlay`, `.confirm-overlay`, `.img-viewer`, `#galleryPicker`, `#discardDialog`, `.spc-sheet-nen`, hộp xác nhận /
    mật khẩu đang chờ, ô đang gõ). **Thêm loại hộp / bảng trượt mới thì thêm vào danh sách đó**, không thì app có thể tự tải
    lại giữa lúc shop đang gõ dở.
  - iPhone: app có bộ nhớ RIÊNG, tách Safari → lần đầu mở app phải đăng nhập lại (+ mã 6 số). Thanh trạng thái kiểu
    `default` (đừng đổi sang `black-translucent`: iOS 26 lỗi vẽ mờ đỉnh + dải đáy không tô, WebKit 301108).
    **Từ 24/12/2026 viewport CÓ `viewport-fit=cover`** (trước không có → mọi `env(safe-area-inset-*)` = 0 → vạch Home đè lên thanh
    tab — ảnh thật của shop). Xem mục "iPhone app (iOS 26)" ngay dưới.
