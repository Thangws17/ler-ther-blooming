# Dùng chung web + admin, và luật viết code

<!-- Tách từ CLAUDE.md (11/10/2026). Ghi chú kỹ thuật cho người sửa code / Claude — người dùng thường
     xem huong-dan/00-bat-dau-tu-day.md. Mỗi mục: lỗi đã từng xảy ra + cách làm đúng. Thêm bẫy mới vào ĐÚNG file chủ đề. -->

`js/dungchung.js`, biểu tượng, font, chuyển động, mô tả mẫu hoa, người nhận/giờ giao, bộ gõ tiếng Việt, các bẫy khi viết code.

- **CSS xếp theo PHẦN GIAO DIỆN, không theo đợt sửa (07/11/2026)** — cả `admin/index.html` (20 phần + tiện ích) lẫn
  `css/style.css` (13 phần), mỗi file có MỤC LỤC CSS ở đầu, tìm bằng Ctrl+F `══ <số>`. Trước đó mỗi đợt sửa dán 1 khối mới
  xuống cuối để đè kiểu cũ → 1 kiểu khai rải 2–5 nơi (admin 73 luật trùng, web 50). Khi sắp lại đã đối chiếu kiểu hiển
  thị (getComputedStyle mọi thuộc tính, mọi phần tử) của 43 màn admin + trạng thái bấm mở × 5 khổ và 13 màn web × 5 khổ:
  0 chỗ khác. **Sửa kiểu nào thì sửa thẳng trong phần của nó** (kể cả bản điện thoại — `@media` đặt ngay trong phần).
  Bẫy thứ tự: phần đứng sau thắng phần đứng trước khi cùng độ ưu tiên — vì thế Lịch → Hộp thoại → Form (ô gợi ý / form
  `.fx` phải đè khung hộp thoại), Bộ sưu tập trước Sản phẩm (danh sách BST trong form Sản phẩm đè kiểu BST chung), phần
  "Áp cho NHIỀU phần" (Vườn kem, `.reveal`, chạm lún) ở cuối. Còn 28 luật admin / 21 luật web khai 2 nơi trong CÙNG
  phần vì có luật khác xen giữa phải đè đúng thứ tự — đừng gộp tay mà không kiểm.
- **Không viết `style="…"` tĩnh trong admin nữa (07/11/2026)** — 100 chỗ đã thành class (lớp tiện ích ở phần cuối CSS:
  `.chu-phu`, `.nhan-phu`, `.link-xanh`, `.gian-ra`, `.hang-ngang`…; còn lại theo đúng tab). Chỉ giữ `style="display:none"`
  (JS bật/tắt bằng `el.style.display` — đổi thành class là hỏng ẩn/hiện) và kích thước tính theo số liệu (`width:${…}%`).
- **Safari/iPhone KHÔNG xuất được WebP**: `canvas.toBlob(cb, 'image/webp')` không trả null mà lặng lẽ trả **PNG** →
  phải xét `blob.type` (`veVaXuatAnh()`). Trước 01/10 chỉ xét null nên ảnh đăng từ iPhone không được nén (có ảnh 900KB).
  **Safari còn hiểu "chất lượng JPEG 0.8" khác Chrome** (gần như không nén): bản nhỏ 640px ra 140–255KB, ảnh gốc
  1200px ~740KB (đo 07/11/2026, mẫu #45–#55). Từ 07/11 `veVaXuatAnh()` thấy JPEG nặng quá 0,3 byte/điểm ảnh thì xuất lại
  ở mức thấp hơn (−0,2 rồi −0,3), giữ bản nhẹ nhất. Ảnh cũ bị nặng: nút "Tạo ảnh nhỏ cho ảnh cũ" (tab Công cụ) làm
  lại cả ảnh có bản nhỏ JPEG > `ANH_NHO_NANG` (120KB) — nên bấm trên MÁY TÍNH (ra WebP). Chưa kiểm được trên iPhone thật:
  shop đăng thử 1 ảnh từ iPhone rồi xem cỡ file `nho/…` (mong ≤ ~140KB).
- **Bẫy khi ghi file: chuỗi `\u0000` có thể bị biến thành ký tự điều khiển THẬT.** Đã xảy ra với regex lọc
  ký tự cấm trong `xlsx.js` (trình duyệt đổi NUL thật thành ký tự lạ → bộ lọc hỏng mà không báo lỗi). Viết
  xong file có `\uXXXX` thì quét lại ký tự điều khiển ẩn trước khi commit.
- **Viết hàm tiện ích bằng `function`, đừng `const ten = () => …`.** `const`/`let` ở phạm vi gốc
  KHÔNG nằm trong `window`, nên trang test (chạy admin trong iframe) gọi không tới. Cần đặt
  giá trị cho biến `let` từ test thì phải dùng `khung.eval('ten = …')`, gán thẳng là vô tác dụng.
- **`data/*.json`, `admin/config.yml`, `images/uploads/`, `demo-*.html` đã bị xoá** (16/09/2026) — di sản Decap CMS và bản nháp, không còn trong repo. Đừng tạo lại.
- **`js/dungchung.js` giữ hàm dùng chung** (`esc`, `jsAttr`, `linkAnToan`, `noAccent`, `bstDangHien`, `MA_GA4`/`MA_CLARITY`, `anhNho`/`srcNho`, `normalizePhone`, `isValidPhone`, `PHONE_OK`…) cho CẢ
  web khách và admin. Sửa ở đây là cả 2 bên đổi theo — đừng viết lại bản riêng như trước. Nạp bằng thẻ
  `<script>` thường (không module), phải nạp TRƯỚC `js/main.js`.
- **Biểu tượng: MỘT bộ duy nhất trong `js/dungchung.js` (`BIEU_TUONG` + `ic('ten')`)**, dùng cho cả admin lẫn
  web khách; file đó tự chèn bộ `<symbol>` vào đầu `<body>`. HTML tĩnh viết `<svg class="ic"><use href="#i-ten"/></svg>`.
  **Từ 07/11/2026 là bộ HAI TÔNG** (Phosphor Icons "duotone", MIT — shop chọn sau khi so 4 kiểu): khung 256×256, vẽ bằng
  **mảng tô** (`<g fill="currentColor" stroke="none">`), lớp nền nhạt `opacity: var(--ic-nen, .2)`. Hệ quả: `.ic { fill / stroke /
  stroke-width }` KHÔNG còn tác dụng — đổi màu bằng `color`, tô kín lớp nền (vd ngôi sao "đang bật" ở tab Sản phẩm) bằng
  `--ic-nen: 1`; hiệu ứng "nét chạy" (stroke-dasharray) không dùng được, dùng `clip-path`. Dấu thao tác (plus minus x check
  menu dots grip up down left right out ext download upload refresh) dùng kiểu "regular" (không lớp nền) — lớp nền vuông của
  chúng trên nút xanh trông như ô lạ. `dash` giờ là ngôi nhà (Trang chủ). Cách thêm biểu tượng ghi ngay trên `BIEU_TUONG`.
  **Không thêm emoji vào nút/menu nữa** (23/09/2026 đã đổi hết sang biểu tượng nét mảnh). Emoji shop tự đặt cho
  Bộ sưu tập / nhóm ảnh là NỘI DUNG — giữ ở thẻ bìa, bỏ ở nút lọc. Logo 🌸 / favicon là thương hiệu — giữ.
  Chèn `${ic(...)}` thì chuỗi bao ngoài phải là template (dấu `), chuỗi nháy đơn sẽ lỗi cú pháp cả admin.
- **Người nhận + giờ giao nằm trong GHI CHÚ đơn, không có cột riêng.** Mẫu cố định (mỗi thứ 1 dòng đầu ghi chú):
  `Người nhận: Lan · 0912…` / `Giờ giao: 15h`. Ghép bằng `ghepGhiChuDon()`, tách bằng `tachGhiChuDon()` (js/dungchung.js)
  — web khách + form Thêm/Sửa đơn admin + chi tiết đơn + Lịch giao đều dùng 2 hàm này. **Đừng đổi chữ "Người nhận:" /
  "Giờ giao:"** — đơn cũ sẽ không tách được. Giờ chọn bằng **bánh xe cuộn** giờ | phút (`banhXeGio()` trong
  dungchung.js — chủ shop chọn "Kiểu A" 26/09, hiện 3 hàng cho gọn), dùng CHUNG admin + web khách (web gọi với `gon: true`: không viền, không chữ bên cạnh); kiểu CSS cũng nằm trong
  dungchung.js (`chenKieuBanhXe`). Giờ `GIO_GIAO` (0h–23h từ 11/11/2026; số thứ tự = số giờ), phút `PHUT_GIAO` (00 → 55, bước 5 phút), không dùng ô giờ của iOS. Giá trị
  `"15h30"`, phút 00 ghi gọn `"15h"` (`ghepGio`/`tachGio`/`soPhutGio`). Code tự đổi ô hidden giờ → gọi lại `veGioChips(id)`
  (admin) để bánh xe quay theo. Lăn chuột 1 nấc = 1 số (tự bắt `wheel`); chỉ tính là chọn khi có tay/chuột
  chạm cột trong 2 giây (`tayLuc`) — trình duyệt có lúc tự "hít" cột về số đầu khi form vừa hiện, từng đổi ngầm giờ đơn.
- **Font (24/09/2026, phương án B "dịu mắt")**: web = Nunito cho tiêu đề/nút (tối đa nét 700, không dùng 800/900 nữa)
  + **Be Vietnam Pro** cho nội dung (thay Open Sans); admin = Be Vietnam Pro toàn bộ (trước là font mặc định của máy),
  nét đậm nhất 700, `b/strong` 600. Biệt danh mẫu hoa vẫn Lora nghiêng. Be Vietnam Pro rộng hơn Segoe → bảng Đơn hàng
  đã thu gọn đệm/tiêu đề cột cho vừa khổ 1280 (test-admin-giao-dien kiểm "bảng đơn không rộng hơn khung").
  **Từ 23/12/2026 font nằm ngay trong web (`fonts/`), không tải từ Google** — thứ tự khai báo, preload, bản riêng của 404:
  xem web-khach.md mục "Font tự lưu". Admin giữ 1 bản `@font-face` GIỐNG HỆT `css/style.css` (test-cu-phap so khớp).
- **Mô tả mẫu hoa viết theo khuôn "tạp chí"** (SQL 23, 24/09/2026): dòng 1 `“Biệt danh”`, dòng có ` · ` = thành phần,
  dòng có ` — ` = chữ khoá, `Phù hợp tặng …`, còn lại (size, kích thước) là dòng phụ. `tachCaption()` (js/dungchung.js)
  tách ra: web hiện biệt danh dưới tên (cả thẻ lẫn trang chi tiết), "Phù hợp tặng" + dòng phụ vào khung `.detail-cam`;
  admin hiện biệt danh ở danh sách Sản phẩm (`spBietDanh`). Dòng đầu không phải “…” → hiện nguyên chữ (`white-space: pre-line`).
  **Form Sản phẩm admin = phương án C (02/10/2026, shop chọn)**: xếp Y NHƯ trang chi tiết web — ảnh to (`#spcAnhTo` = ảnh
  chính, bấm ảnh nhỏ = `spLamAnhChinh`), tên + **ngôi sao** `#fSao` (giá trị thật vẫn ô tick ẩn `fFeatured`), biệt danh `fNick`,
  giá (chip "giá hay dùng" chỉ hiện khi đang ở ô giá — `spGiaNhanh`), **viên thành phần** (giá trị thật = ô ẩn `fThanhPhan`
  "a, b, c"; `spTpVe/spTpThem`, Enter/dấu phẩy = thêm viên, chữ gõ dở vẫn được lưu), cảm giác `fChuKhoa`, dòng Bộ sưu tập mở
  bảng trượt `#fBstSheet` (vẫn là `#fBstChon` + `layProductBstChon`). Không còn ô `fDesc`: mở form `spMoTaDien()` → `tachCaption`,
  Lưu `spMoTaGhep()` → `ghepCaption()` (dungchung.js) — database vẫn 1 cột `description`. "Phù hợp tặng…" + dòng phụ RIÊNG
  từng mẫu (Kích thước, Tặng kèm của đèn Trung thu) **không có ô** (shop chốt cách "a"): cất trong `_spMoTaGiu`, ghép lại y nguyên.
  Thành phần chỉ 1 thứ được ghi `X ·` (thiếu dấu · thì tachCaption không nhận). Mô tả cũ không theo khuôn → dòng "Mô tả cũ: …";
  không điền ô nào thì lưu giữ nguyên chữ cũ. Trên điện thoại admin ép mọi ô 16px (chống iOS zoom) → tên/giá form C phải `!important`.
- **"Thông tin chung" cho mọi mẫu (SQL 28, 02/10/2026)**: các dòng dưới mọi mẫu ở trang chi tiết (giao miễn phí, ảnh duyệt, COD,
  đặt theo size, tặng kèm túi giấy + thiệp) — trước ghi cứng trong main.js, giờ ở cột `contact.thong_tin_chung` (mỗi dòng 1 ý),
  shop sửa ở tab Sản phẩm → nút "Thông tin chung" (`openTtcModal`/`luuTtc`). `dongThongTinChung(giaTri)` (dungchung.js): `null`
  = chưa chạy SQL 28 → bộ `THONG_TIN_CHUNG_MAC_DINH`; chuỗi rỗng = không hiện gì. Biểu tượng tự chọn theo chữ (`bieuTuongTtc`).
  Web bỏ dòng riêng của mẫu nếu trùng dòng chung (`cungDongTtc`); SQL 28 cũng xoá dòng "Hoa có đặt theo size" cuối mô tả
  từng mẫu. "Phù hợp tặng" trên web giờ biểu tượng trái tim (quà dành cho dòng tặng kèm).
- **Bộ gõ tiếng Việt (Unikey/EVKey) TỰ GỬI chuỗi phím giả để sửa dấu** (phím xoá, bản "sửa lỗi Chrome" còn kèm ký tự tạm).
  2 lỗi thật 03/10/2026 ở ô thành phần form Sản phẩm: (1) "Backspace ở ô trống = xoá viên cuối" → mất sạch các viên;
  (2) "gõ dấu phẩy / ô có dấu phẩy / rời ô = tự thành viên" → gõ "Thắng" ra 6 viên "Tha", "ăng", "ắng"… Luật: **trong lúc
  người dùng đang gõ, KHÔNG làm trống / ghi đè / tách ô đó, KHÔNG gắn hành động xoá vào phím xoá.** Chỉ hành động chủ ý
  (Enter không đang ghép chữ — `!e.isComposing`, hoặc bấm nút) mới được chốt. Test 10b giả lập đúng chuỗi phím bộ gõ.
- **Chuyển động (rà soát 11/10/2026)**: đóng hộp thoại admin dùng **`anModal(id)`** (không gán `style.display='none'` suông
  nữa), form đặt hoa web dùng `dongCoMa()` (js/dungchung.js): ô thật ẩn NGAY (code/test thấy đã đóng như cũ), 1 bản sao
  `.lop-ma` (không id/name, `inert`) diễn cảnh đóng ~0,3 giây rồi tự gỡ — chọn phần tử bằng id thì không vướng bản sao, đếm
  `.modal-overlay` thì phải `:not(.lop-ma)`. Hiệu ứng mới dùng thuộc tính **`scale` / `translate` riêng, KHÔNG `transform`**
  (đè transform là thẻ .reveal kẹt lệch, lịch nổi điện thoại lệch tâm). Đừng đặt `transition` lên thẻ sản phẩm/BST/ảnh (đè hiệu ứng
  hiện dần). Web khách chuyển trang bằng `@view-transition` (thanh trên + thanh tab giữ yên). Cả 2 bên có khối
  `prefers-reduced-motion` tắt mọi hiệu ứng ở CUỐI file CSS — hiệu ứng JS (`animate()`) thì tự kiểm `giamChuyenDong()`.
  Đổi kỳ ở Sổ chi phí / Báo cáo trượt theo hướng bằng `kyBam(k)` + `kyTruot(k, tu, [vùng])` (admin, 23/12/2026; 14px · 220ms,
  chỉ khi người dùng BẤM — tải lại ngầm thì đứng yên). Nơi mới có ‹ kỳ › thì khai thêm 1 khoá trong `_kyTruot`, đừng viết lại.
- **Web khách theo luật chuyển động của skill Emil (07/11/2026, xem mục admin ngay dưới)**: `--t` ghi rõ thuộc tính (không `all`), `--ease-out` / `--ease-tam` ở `:root`,
  hiện dần khi cuộn 0,5 giây / 14px (trước 0,7 / 36px), so le 0,05 giây/thẻ; form đặt hoa điện thoại trượt NGUYÊN TẤM từ đáy
  (`tamLen` / `tamXuong`, đặt SAU 2 luật mở / đóng chung để thắng); menu ☰ đóng kiểu "nhanh đầu"; ảnh thẻ hiện từ nhoè → nét
  (`filter` + `scale` riêng, ở `.anh-mo … img`). File CSS nạp sau mà đặt lại `transition` / `animation` thì phải nhắc lại luật
  giảm chuyển động (khối chung ở phần 1 chỉ rút thời gian về ~0, trạng thái đầu như nhoè / `clip-path` thì tắt riêng cuối phần 13).
- **Rà theo skill Emil Kowalski (06/11/2026, admin)**: (1) mọi quy tắc `:hover` trong `<style>` admin bọc
  `@media (hover: hover) and (pointer: fine) { … }` — iPhone chạm 1 cái là `:hover` DÍNH (nút xanh đậm mãi). Viết hover
  mới cũng phải bọc, test-cu-phap báo đỏ nếu quên. (2) Không dùng `transition: all` — ghi rõ thuộc tính. (3) Nhịp chung
  `--ease-out` / `--ease-drawer` ở `:root`; đóng hộp thoại nhanh hơn mở; đổi tab .18s (làm hàng chục lần/ngày → càng ngắn
  càng tốt). (4) Bấm nút là lún `scale: .97` cả trên chuột (điện thoại .95) — thêm loại nút mới thì thêm vào khối "Bấm là nút
  lún nhẹ". (5) `html` bỏ ô xám khi chạm; nút không bôi đen chữ khi giữ tay — CHỈ nút, chữ nội dung vẫn chép được.
- **Tự động, không cần sửa từng chỗ**: nút bị khoá có chữ "Đang …" tự hiện vòng xoay (`theoDoiNutCho`, dungchung.js — đặt chữ
  khác "Đang …" là không xoay). Lưu / đổi trạng thái đơn xong gọi `loeDon(id)` → hàng/thẻ đơn đó loé vàng. Ảnh thẻ mẫu hoa /
  BST / Khoảnh khắc web khách hiện dần nhờ class `.anh-mo` trên `<html>` + `.da-tai` (main.js) — thêm lưới ảnh mới thì thêm vào CSS đó.
- **File `.md` bị GitHub Pages (Jekyll) biến thành trang web công khai** (kiểm 11/10/2026: `/CLAUDE.html` mở được).
  Hệ quả: (1) gặp `{` `{` hoặc `{` `%` viết liền trong file `.md` là bộ dịch Liquid hiểu thành lệnh → **cả lần đưa lên mạng hỏng**,
  web đứng ở bản cũ (`test/chay-tat-ca.py` mục `kiem-file-md` tự quét); (2) đừng ghi mật khẩu / mã bí mật / dữ liệu khách thật vào
  file `.md` hay file test (`robots.txt` chặn Google vào `/huong-dan/` nhưng ai có link vẫn đọc được). Không thêm `.nojekyll`
  khi chưa kiểm kỹ: chưa chắc đường dẫn không đuôi `.html` còn chạy.
  **Từ 23/12/2026 `_config.yml` (thư mục gốc) loại hẳn khỏi tên miền**: `CLAUDE.md`, `README.md`, `huong-dan/`, `supabase/`,
  `test/`, `demo/`, `serve.py`, `serve.ps1` → mở các đường dẫn đó trên web thật là 404. Thêm thư mục / file nội bộ mới thì thêm
  vào danh sách `exclude` (file phải là YAML hợp lệ, sai cú pháp là cả lần đưa lên mạng hỏng). File `.md` mới nằm NGOÀI các
  thư mục đó vẫn bị biến thành trang web. Sau mỗi lần push có đụng file này: `curl` thử `/CLAUDE`, `/supabase/`, `/test/` phải 404.
- **Script Python in tiếng Việt ra cửa sổ lệnh Windows bị lỗi `UnicodeEncodeError`** (bảng mã cp1252) — lệnh ghi file
  phía trước đã chạy xong, lệnh sau thì không → file sửa dở. Đặt `PYTHONIOENCODING=utf-8` hoặc `sys.stdout.reconfigure(encoding='utf-8')`
  trước khi in (serve.py và test/chay-tat-ca.py đã làm sẵn). Sửa file có `\u0300…` bằng script: viết vào file `.py` riêng, đừng
  heredoc trong bash (lớp thoát ký tự chồng nhau, 11/10/2026 từng ghi nhầm ký tự thật).
- **Báo lỗi nhập liệu NGAY TẠI Ô, không dùng thông báo nổi (08/11/2026, shop xin)** — `baoLoiO(o, 'chữ báo', {focus, cuon})`
  ở `js/dungchung.js` (web + admin): viền đỏ, rung 1 nhịp, chữ đỏ dưới ô, chỉ cuộn khi ô đang khuất; ô ngày ẩn → báo ở nút
  `id + 'Btn'`. Gõ / chọn lại là tự hết (`fdSync` gỡ cho ô ngày). Ô `required` trống → sự kiện `invalid` tự báo kiểu này (chặn
  luôn bong bóng mặc định của trình duyệt), KHÔNG cần sửa từng form. `showToast` / `showMiniToast` chỉ còn cho KẾT QUẢ việc
  (đã lưu, lỗi mạng, chống spam) — thêm chỗ kiểm ô mới thì dùng `baoLoiO`, đừng `showToast(..., 'error')`. Thông báo nổi bấm
  xuyên được (`pointer-events: none`). Màn đăng nhập admin ẩn (`.cho-phien`) tới khi biết máy đã đăng nhập sẵn chưa — trước đó
  trình duyệt tự điền/tự bấm Đăng nhập lúc ô còn trống → báo lỗi đè lên màn quản trị.
- **Thanh tab dưới (web + admin) dùng `bamNhanh(khung, 'nút')` (08/11/2026)** — iPhone đang trôi theo đà vuốt thì cú chạm đầu
  chỉ để dừng trôi → phải bấm 2 lần. `bamNhanh` tự bấm lúc nhấc ngón (không trượt quá 12px), rồi nuốt click thật theo sau.
  Admin: người bấm tab → `applyTab(tab, { hoan: true })` đổi giao diện ngay, nạp + vẽ danh sách sau 1 khung hình; test gọi
  `applyTab(tab)` vẫn nạp ngay. ĐỪNG thêm lại `void panel.offsetWidth` (bắt tính lại bố cục cả trang lúc bấm, 0,1–0,4 giây trên
  điện thoại chậm). Web khách: viên chạy ngay trên trang cũ (`daTruot` trong `lt_tab_chuyen` → trang mới khỏi trượt lần 2) và
  tải sẵn 3 trang tab còn lại lúc rảnh.
  **"Click ma" trên Android (24/12/2026)**: Chrome tìm phần tử dưới ngón tay cho cú click thật SAU khi nút đã chạy → nút mở một
  lớp phủ ngay chỗ ngón (nút Menu admin mở `sidebarOverlay`) thì click thật rơi trúng lớp phủ = đóng luôn (menu mở rồi tắt
  ngay). iPhone gửi click về nút cũ nên không bị. `bamNhanh` giờ nuốt click thật đó ở `window` (pha bắt, ≤ 800 ms, lệch ≤ 24px
  so với chỗ nhấc ngón). Test bằng `dispatchEvent` KHÔNG tái hiện được (click giả không qua bước tìm phần tử) — phải chạm thật
  qua CDP `Input.dispatchTouchEvent` (máy chạy ngầm, giả điện thoại).
- **Không dùng ký tự làm biểu tượng (08/11/2026)** — ‹ › ← → ▲ ▼ ✓ ✕ trong nút / nhãn đã đổi hết sang `ic('left'|'right'|'up'|
  'down'|'check'|'x')`; tam giác mặc định của `<details>` và mũi tên mặc định của `<select>` (admin) cũng thay bằng mũi tên nét
  mảnh. Thêm nút mới thì dùng `ic()`, nhớ đặt cỡ `.ten-nut .ic { width; height }` (admin `.ic` mặc định 18px, web 1.1em).
  Chữ đọc (vd "Tháng 10 → 11" trong câu) thì giữ ký tự được.
- **Thanh cuộn: dùng kiểu CHUẨN `scrollbar-width: thin` + `scrollbar-color` (08/11/2026)** — kiểu tự vẽ `::-webkit-scrollbar`
  bắt Chrome máy tính VẼ LẠI mỗi khung hình khi lăn chuột (đo: 40 lần / 60 nấc lăn; kiểu chuẩn: 3) → shop thấy cuộn giật, chóng
  mặt. `::-webkit-scrollbar` chỉ còn cho Safari. Đừng thêm lại kiểu tự vẽ cho Chrome. Web khách: ảnh hiện dần KHÔNG dùng
  `filter: blur` nữa (nặng nhất khi cuộn qua nhiều ảnh) — chỉ mờ → rõ + thu nhẹ.
- **Thanh cuộn KHÔNG được chạm góc bo (12/11/2026)** — Chrome máy tính không cắt thanh cuộn (kể cả 2 mũi tên ▲▼ của kiểu chuẩn)
  theo `border-radius` của CHÍNH khung cuộn → lòi ra ngoài góc tròn (shop thấy ở khung nội dung chính admin, mọi tab). Cách sửa
  chung: `border: Npx solid transparent` cho khung cuộn (nền vẫn phủ dưới viền, đệm bớt đi N) để thanh cuộn lùi vào trong; viền
  thấy được thì chuyển sang `box-shadow: 0 0 0 1px màu`. Đã áp: `.content` (máy tính, 8px), `.modal-body:last-child` (hộp không
  có hàng nút đáy), `.suggest-pop`, `#gcPop`, `.bst-pick`, `.spc-sheet`, web khách `#orderModalBody` (16px trên/dưới — hàng
  "Gửi đơn" dính đáy nên bớt đệm dưới của nó; KHÔNG chừa bên phải vì hàng đó giãn `margin: 0 -24px`). Khung cuộn bo góc mới
  thì làm y vậy. Dò: `demo/do-thanh-cuon.html?rong=1100&cao=700&v=lien,chi,…` (nội bộ, liệt kê thanh cuộn lòi khỏi góc).
- **Ô chọn Loại (`.fx-cat`, form Chi phí + bảng sửa Nguyên liệu) có viên nền trượt (08/11/2026)** — khối `.fx-cat-nen` nằm dưới 4
  ô (ô nền trong suốt), `segSet(id, v, truot)` đặt `--i`. Mở form = đứng yên (`.dung`), bấm (`segChon`) mới trượt. Thêm ô Loại
  thứ 5 thì sửa công thức chiều rộng (đang chia 4) trong CSS. Bảng sửa nguyên liệu: lịch sử "Các lần nhập" kiểu dòng thời gian
  theo tháng, mũi tên so ĐƠN GIÁ với lần nhập cũ hơn gần nhất có đơn giá (không hiện %).
