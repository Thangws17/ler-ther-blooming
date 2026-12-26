# Kiểm thử (test) và xem thử bằng dữ liệu giả

<!-- Tách từ CLAUDE.md (11/10/2026). Ghi chú kỹ thuật cho người sửa code / Claude — người dùng thường
     xem huong-dan/00-bat-dau-tu-day.md. Mỗi mục: lỗi đã từng xảy ra + cách làm đúng. Thêm bẫy mới vào ĐÚNG file chủ đề. -->

## Chạy test

```bash
python serve.py                 # cửa sổ 1: chạy web ở máy
python test/chay-tat-ca.py      # cửa sổ 2: chạy CẢ 15 trang test, in bảng ✓/✕ (~4–6 phút)
python test/chay-tat-ca.py gia  # chỉ chạy trang có chữ "gia" trong tên
```

Hoặc mở <http://localhost:8765/test/> → nút **Chạy tất cả** (cho người không quen dòng lệnh).
`test/chay-tat-ca.py` đã làm sẵn mọi điều kiện ở dưới (thời gian thật, `--remote-allow-origins=*`,
`Emulation.setFocusEmulationEnabled`). Thêm trang test mới → thêm tên vào `TRANG` ở **cả** `test/chay-tat-ca.py`
và `test/index.html`.

## Các trang test (giữ nguyên từ CLAUDE.md)

Không có bước build, không `npm install`. Vẫn nên mở trình duyệt xem thật, nhưng đã có sẵn
mấy trang test chạy trong trình duyệt (vẫn server 8765 đó):

- `/test/test-do-tin-cay.html` — chạy hàm admin thật với dữ liệu giả: SĐT dùng chung, tra khách lỗi,
  sửa/xoá 0 dòng, không đổi bộ nhớ tài khoản hay mất dấu chưa lưu khi ghi thất bại. Kiểm mã nguồn SQL 15/35 khớp nhau
  (chỉ so chữ trong file, **không** chạy thật trên database).

- `/test/test-gia-san-pham.html` — ô giá sản phẩm: chèn dấu chấm, giữ con trỏ, dãy giá hay dùng
- `/test/test-khung-man-hinh.html` — khung màn hình admin trên iPhone + thanh tab dưới đáy (xem "Bẫy đã biết")
- `/test/test-form-chi-phi.html` — ô ngày + ô tiền + chip / mục gấp của form chi phí và form thêm đơn
- `/test/test-phan-trang-don.html` — phân trang đơn: kiểm đúng URL truy vấn gửi lên Supabase
- `/test/test-sao-luu.html` — bộ tạo Excel + nút sao lưu thật trong admin (xuất file mẫu base64 để mở lại bằng openpyxl)
- `/test/test-xac-thuc.html` — xác thực 2 lớp (23/12/2026): đăng nhập hỏi mã 6 số, mở lại trang, máy khác vừa bật, bật / tắt,
  đăng xuất mọi máy, nhập lại mật khẩu không làm rớt phiên, hàm `la_quan_tri` file 24 = file 40. Tài khoản GIẢ: thay
  `sb.auth.*` + `sb.auth.mfa.*` bằng bản giả (`gia-lap-sb.js` không giả phần đăng nhập)
- `/test/test-luu-san.html` — web lưu sẵn trong máy (`sw.js`) + admin cài như app (23/12/2026). Chạy mã người giữ nhà trong
  "trình duyệt giả" (máy chủ, mạng, bộ lưu, đồng hồ giả) → thử mở lần sau, mất mạng, đưa bản mới lên, 24 giờ sau, đồng hồ
  lùi, file mất, tắt khẩn cấp; đối chiếu `KHUNG` với CSS / JS / font của từng trang thật; manifest + biểu tượng admin; tự tải
  lại app sau 30 phút. **Mạng giả giữ đường truyền như Chrome** (3 đường; câu trả lời chưa đọc nội dung là giữ chỗ) → bắt
  được lỗi treo khi cài (23/12/2026). Mốc thời gian trong test là số CỐ ĐỊNH (24 giờ, 10 phút), không đọc từ sw.js — sửa
  số trong sw.js là test báo. Phần cuối **đăng ký người giữ nhà THẬT** rồi gỡ sạch → trang này phải chạy **CUỐI** bộ test
  (đã xếp cuối ở cả `chay-tat-ca.py` lẫn `test/index.html`)
- `/test/test-do-luong.html` — Google Analytics + Clarity: khi nào đếm / không đếm, kiểm mã, hàng chờ thao tác
- `/test/test-bo-suu-tap.html` — bộ sưu tập: luật hiện/ẩn, đuôi link, tắt bộ không làm mất mẫu hoa
- `/test/test-nguoi-nhan.html` — người nhận + giờ giao: web ghép vào ghi chú đơn, admin tách ra (bấm thật, database giả)
- `/test/test-web-khach.html` — mọi trang web khách × 3 khổ (360/390/1280): tràn ngang, lỗi JS, nút có tên, emoji,
  thanh tab, nút nổi, lọc/tìm/xem ảnh/menu, form đặt hoa + các lỗi nhập (gửi đơn bằng database giả), trang chi tiết.
  Mục 7 (24/12/2026): lọc tầm giá + "Giá thấp trước" (số trên nút, link `?gia=`, xếp lại thẻ cũ), nút Zalo nổi ẩn ở màn đầu,
  hàng Khoảnh khắc trang chủ, trang mẫu (nút dưới giá, laptop 1366×657 thấy nút ở màn đầu, "Gửi cho bạn" ra link `/mau/<id>`,
  2 câu hỏi đáp giống hệt trang Chính sách, câu Phí giao = `contact.policy_delivery`, JSON-LD + canonical), hỏi sớm dữ liệu
  chỉ 1 lần / trang (đếm bằng `performance.getEntriesByType('resource')` — bài test tự hỏi database thì đếm TRƯỚC), link chia
  sẻ `mau/<id>.html` + `sitemap.xml` + `/mau/<id>` chưa có trang (404.html) vẫn về đúng mẫu.
  Mục 9 (25/12/2026, SQL 43, DATABASE GIẢ trên trang đã mở thật — thay `sb` rồi xoá bộ nhớ tạm `_bstReady`, `_mauNhe`,
  `_mauCuaAnh` của main.js rồi gọi lại loader): mẫu tạm ẩn biến khỏi trang Sản phẩm / trang chủ / "Mẫu tương tự" / số mẫu
  BST / giá "chỉ từ", trang mẫu ẩn còn mở được (dòng tạm ngừng + OutOfStock), ảnh Khoảnh khắc gắn mẫu → thẻ "Xem mẫu" (nằm
  trọn màn 390 + 1280, không đè nút đặt), ảnh gắn mẫu ẩn không có thẻ, "Đặt mẫu này" đặt đúng mẫu
- `/test/test-admin-giao-dien.html` — admin × 2 khổ (390/1280) với DATABASE GIẢ (`test/gia-lap-sb.js`): từng tab không
  lỗi / không tràn, số đỏ, nút ＋ nổi, dải nhắc đầu Đơn hàng, Lịch giao, chi phí, bộ sưu tập, album, nguyên liệu, cảnh báo nhập dở.
  25/12/2026: nhóm 9 + 9b (Khoảnh khắc: tải ảnh hỏi album, chế độ Chọn, xoá ảnh dùng chung file KHÔNG xoá file, chi tiết ảnh +
  gắn mẫu hoa), nhóm 10d (Sản phẩm: Bán chạy, Tầm giá + chép link nhóm, chạm để dời, kiểu giá, Hiện trên web, mẫu tương tự,
  tải ảnh). Database giả KHÔNG xoá dòng thật (delete chỉ ghi nhật ký) → nhánh "file không ai dùng" thử bằng cách thay
  `kkFileConDung`; database giả không có cột `an_khoi_web` / `product_id` = "chưa chạy SQL 43", thêm cột vào dòng giả rồi
  `loadProducts()` = "đã chạy"
- `/test/test-cu-phap.html` — biên dịch thử toàn bộ JS (web + admin) + kiểm MỤC LỤC đầu admin không lỗi thời. Chạy sau mọi lần sửa file lớn
- `/test/test-bao-mat.html` — nhồi MÃ ĐỘC vào mọi ô dữ liệu (database giả) rồi mở mọi tab/form admin + mọi trang web:
  không mã nào chạy, không thẻ lạ / link `javascript:` / onclick bị phá chuỗi; chữ siêu dài / ô trống không làm tràn;
  lưu thất bại phải báo thật (`ghiDb`); chống spam đơn; thư viện Supabase khoá phiên bản + integrity; `anhNho`

Chạy ngầm không cần mở tay: `chrome --headless=new --virtual-time-budget=90000 --dump-dom http://localhost:8765/test/<tên>.html`
rồi đọc `#tongket` / các `.ca.fail` (mỗi trang tự in dòng tổng kết). **Riêng `test-bao-mat` (phần E, ảnh tải lên) treo
với `--virtual-time-budget`** — `createImageBitmap`/`toBlob` không chạy trong thời gian ảo. Chạy trang đó bằng Chrome
`--remote-debugging-port` (thời gian thật, Python `websocket-client` có sẵn trên máy) rồi đọc `#tongket` qua `Runtime.evaluate`.
`test-web-khach` (~85 giây, đọc Supabase thật) cũng nên chạy kiểu thời gian thật. Chạy bằng cổng gỡ lỗi thì phải thêm
`--remote-allow-origins=*` và gọi `Emulation.setFocusEmulationEnabled` — thiếu nó `focus()` không bắn sự kiện (cửa sổ ngầm
không có tiêu điểm) → test admin "Bấm vào ô giá → hiện giá hay dùng" hỏng oan.
**Dữ liệu giả phải tính ngày theo HÔM NAY**, đừng ghi cứng ngày (01/10/2026 hai test tự hỏng: BST hẹn "2026-10-01", và
chi phí "1–3 ngày trước" rơi sang tháng trước trong khi tab Chi phí xem tháng này → dùng `ngayTrongThang()`).

Trang test **bốc hàm/DOM thật ra khỏi `admin/index.html`** chứ không copy code, nên sửa admin là test
biết ngay. Không nối Supabase để ghi, chạy bao nhiêu lần cũng không đụng dữ liệu thật.

Ngoài 15 trang test, `chay-tat-ca.py` còn kiểm **file `.md`** (xem bẫy Jekyll ở [dung-chung.md](dung-chung.md)) và
**công cụ trang chia sẻ** (`kiem_cong_cu_chia_se`, 24/12/2026): nạp `cong-cu/tao-trang-chia-se.py`, chạy `hien_gia()` trên
CÙNG bộ ca giá với test-web-khach (sửa 1 bộ ca thì sửa cả 2), có file workflow, `_config.yml` giấu `cong-cu`.

Công cụ xem thử (không phải test, không tự chấm điểm):
- `/test/xem-admin.html?v=…` — admin với dữ liệu giả (danh sách `?v=` ở đầu file). Mặc định = ĐÃ chạy SQL 43 (1 mẫu ẩn, 2 ảnh
  gắn mẫu); thêm `&c43=0` để xem lúc chưa chạy. Màn Sản phẩm / Khoảnh khắc làm gọn: `sploc`, `spban`, `sptc`, `spmenu`, `spdoi`,
  `spmm`, `span`, `kkct`, `kkgy`, `kkc`, `kkup`. Nguyên liệu dạng ô + gợi ý form chi phí (22 món, giá lên / xuống): `nl`, `nlc`, `chi`,
  `chig`, `chim`, `chic`.
- `/test/xem-web.html?trang=…` — web khách mở sẵn form đặt hoa / màn "Đã nhận đơn" (không gửi đơn thật).

## Bẫy khi viết test

- **Xem admin với dữ liệu giả**: `/test/xem-admin.html?v=tq|ds|don|sua|ct|lg|ex|chi|nl|nls|bc|menu` (đưa vào git 11/10/2026;
  `/demo/xem-admin.html` cũ chỉ còn chuyển hướng sang). Thay `sb.from` / `sb.rpc` / `sb.storage` bằng bản giả, không đụng Supabase — dùng để chụp màn hình kiểm giao diện.
  Trình duyệt chạy ngầm không vẽ iframe, nên trang này nạp thẳng mã admin chứ không nhúng.
  Web khách tương tự: `/test/xem-web.html?trang=san-pham&dat=1` (mở sẵn form đặt hoa), `?xong=1` (màn "Đã nhận đơn",
  không gửi đơn thật). Tên / SĐT trong dữ liệu giả phải là tên BỊA — file nằm trong git = công khai trên web.
- **Dữ liệu XẤU NHẤT (16/11/2026, skill `break-ui`)**: thêm `&du=xau` (admin: `xem-admin.html?v=ds&du=xau`, web:
  `xem-web.html?trang=san-pham&du=xau`) → tên/địa chỉ/ghi chú dài đúng giới hạn `place_order` (100/300/1000 ký tự), link
  Facebook dán vào địa chỉ, ghi chú nhiều dòng, giá 9 chữ số, giá chữ dài, đơn trống tên, mẫu không ảnh, tên BST 3 dòng.
  `&du=trong` = mọi danh sách rỗng. Admin có công tắc 3 nút ở đáy màn hình (`&an=1` ẩn khi chụp). Web: dữ liệu vẫn đọc
  THẬT rồi `test/du-lieu-xau-web.js` làm xấu vài dòng đầu trên đường về (chỉ đọc). **Sửa giao diện danh sách / thẻ / chi tiết
  thì mở `&du=xau` xem lại** — lần đầu (16/11) bắt được: ghi chú nhiều dòng bị dồn 1 đoạn ở chi tiết đơn, chữ cái đại diện
  khách lấy nhầm chữ trong ngoặc, nhãn BST dài tràn thẻ Sản phẩm, tên mẫu dài kéo cao hàng bảng đơn, nút + web bị bóp khi giá dài.
  **Đọc tham số `?…` từ chuỗi `Q` chép lúc mở trang, ĐỪNG đọc `location.search` trong `giaLap()`** (lỗi thật 21/10/2026):
  máy đang đăng nhập admin thì admin tự `history.replaceState(…, '#Dashboard')`, mà trang có `<base href="/admin/">` nên đường
  dẫn thành `/admin/#Dashboard` → mất `?dx=…` → khung "Đề xuất" hiện y bản cũ. Máy kiểm ngầm không đăng nhập nên không thấy:
  kiểm demo cho shop phải giả cả phiên đăng nhập (đặt khoá `sb-…-auth-token` trong localStorage trước khi mở).
- **Trang test chạy trong khung ẩn NGOÀI màn hình → trình duyệt dừng hiệu ứng chuyển động giữa chừng** (đo vị trí sai).
  Trang test web khách tự tắt hiệu ứng trong khung. Và đừng để hiệu ứng `transition: all` trên phần tử nổi (nút Zalo):
  vị trí đổi lúc tải trang sẽ thành "trượt giật" — chỉ cho chuyển động transform / bóng.
- **Trang test cắt code admin theo DÒNG MỐC** (`test-gia-san-pham`: `// ── Ô giá sản phẩm` → `function openModal(`;
  `test-form-chi-phi`: `// ── Ô tiền trong form…` → `// ── Lịch lọc ngày…`) và lấy chỗ xuất hiện ĐẦU TIÊN. 11/10/2026 mục lục
  đầu admin chép nguyên dòng mốc → test cắt nhầm vào mục lục, báo "Không nạp được code". Mục lục giờ chỉ ghi TÊN mục;
  test-cu-phap báo đỏ nếu mục lục chứa `// ──`. Đổi chữ ở dòng mốc thì sửa luôn hằng `MOC_` trong 2 trang test đó.
- **Đừng chạy 2 lượt `chay-tat-ca.py` cùng lúc** trên cùng máy với bản cũ (cổng cố định 9333): lượt sau giành trình
  duyệt của lượt trước → đọc nhầm kết quả. Bản hiện tại tự xin cổng trống, nhưng 2 lượt song song vẫn tranh CPU làm
  test đo thời gian chậm sai — chạy lần lượt.
- **Test chạy trên trình duyệt THẬT của shop khác chạy ngầm** (lỗi thật 11/10/2026, shop bấm "Chạy tất cả" ra 7 ca đỏ oan):
  (1) trang test cùng nguồn localhost với admin → `localStorage` có sẵn cờ của máy shop (`lt_mayCuaShop`…). Test đụng cờ nào
  thì ghi nhớ lúc đầu, gỡ ra, xong TRẢ LẠI y nguyên (test-do-luong, test-bao-mat đã làm). (2) Khung test phải nằm TRONG vùng
  nhìn thấy: hàng BST chỉ tự trôi khi đang hiện trên màn hình → `test/index.html` cho khung chạy phủ kín màn hình.
  Kiểm lại kiểu này: chạy `test/index.html` qua CDP, bấm `#nutChay` thật, có đặt sẵn cờ shop trong `localStorage`.
- **Database giả phải LỌC THẬT với lệnh admin đang dùng** (22/12/2026): `.is(cột, null)` trong `test/gia-lap-sb.js` và
  `test/xem-admin.html` từng là lệnh rỗng (trả hết) → Sổ chi phí hỏi "đơn chưa hẹn ngày giao" nhận về MỌI đơn, doanh thu đếm 2
  lần mà test vẫn xanh. Admin dùng thêm lệnh lọc mới thì thêm lệnh đó vào CẢ 2 bộ giả (có lọc thật), đừng để `return q` suông.
  Còn rỗng: `ilike`, `or`, `not` — test nào cần chúng lọc đúng thì viết thêm.
- **Web khách đọc contact THẬT** (đoạn hỏi sớm trong `<head>` đi thẳng Supabase): shop gạt công tắc ở admin là test đổi theo.
  Lỗi thật 22/12/2026: shop bật chế độ trưng bày → bài "tắt chế độ → nút trở lại dấu +" trả về contact thật (vẫn trưng bày) và
  hỏng oan. Test đổi chế độ phải tự đặt `dat_hang_web` bằng contact giả, xong trả lại contact thật.
- **Trình duyệt giả không bắt được lỗi riêng của trình duyệt thật (23/12/2026)**: test-luu-san bản đầu đạt 68/68 mà người giữ
  nhà thật vẫn treo ở bước cài trên Chrome (chờ đủ câu trả lời rồi mới đọc → hết đường truyền). Với code chạy NGẦM trong trình
  duyệt (service worker, worker…): luôn thử thêm 1 lần trên Chrome thật (`/?sw=1`, DevTools → Application), và khi làm giả
  thì làm giả cả GIỚI HẠN của trình duyệt (số đường truyền, nội dung chỉ chảy khi có người đọc: `ReadableStream` với
  `highWaterMark: 0`). Thử "làm hỏng cố ý" vài chỗ trong code xem test có báo đỏ không — lần này lộ ra 2 chỗ test tự giãn
  theo số trong code (mốc 24 giờ) và 1 chỗ không kiểm tên ngăn.
