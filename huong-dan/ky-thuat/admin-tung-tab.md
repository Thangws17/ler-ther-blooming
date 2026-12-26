# Admin — từng tab (Đơn hàng, Báo cáo, Khách hàng, Sản phẩm…)

<!-- Tách từ CLAUDE.md (11/10/2026). Ghi chú kỹ thuật cho người sửa code / Claude — người dùng thường
     xem huong-dan/00-bat-dau-tu-day.md. Mỗi mục: lỗi đã từng xảy ra + cách làm đúng. Thêm bẫy mới vào ĐÚNG file chủ đề. -->

Cách từng tab tải và vẽ dữ liệu, các quy ước riêng của mỗi tab.

- **SĐT dùng chung là chủ ý của shop (13/11/2026)**: ưu tiên `customers.phone` khi hiển thị đơn, sửa sổ khách thì các đơn
  cũ hiện số mới. `customer_phone` chỉ là số dự phòng khi xoá khách. Không tự chuyển sang lưu liên hệ riêng mỗi đơn.
  Khi sửa đơn, `oeSyncCustomer()` vẫn cập nhật khách dùng chung nhưng phải báo lỗi nếu tra/sửa không được dòng nào.

- **Mảng `orders` CHỈ chứa trang đơn đang xem, không phải cả bảng.** Tab Đơn hàng tải theo trang
  (`ordersPage` × `coTrang`, `buildOrdersQuery()` lọc trên server, `count: 'exact'` để đếm). **Đừng bao giờ
  `orders.filter(...)` để lọc/tìm** — sẽ chỉ tìm trong mấy chục đơn đã tải rồi báo "không có đơn nào".
  Đổi bộ lọc thì gọi `applyOrderFilters()`, không gọi `renderOrders()` suông.
  **Phân trang kiểu số trang (21/10/2026)** thay nút "Xem thêm": `thanhTrangHTML()` vẽ "Từ 1 đến 20 trên tổng N · Hiển thị
  [20/30/50] · ‹ 1 2 3 … ›", cỡ trang `coTrang` nhớ theo máy (`lt_coTrang`), dùng chung mọi danh sách. Đơn hàng: `loadOrders()`
  tự về trang 1 khi bộ lọc khác lần trước (so `JSON.stringify` bộ lọc), gọi lại sau khi sửa thì GIỮ trang. Danh sách tải đủ về
  máy (Sản phẩm, Khách, Chi phí…) dùng `limitList(key, list)` + `thanhTrangList(key, renderFn, đơn vị)`.
  **Lọc ngày giao là 1 ngày HOẶC khoảng ngày (07/10/2026)**: `#orderDateFilter` = ngày (hoặc ngày đầu), `#orderDateTo` = ngày
  cuối (trống = đúng 1 ngày). Đặt cả hai bằng `ordSetRange(tu, den)`, đọc bằng `ordRange()`. Chip "Tháng này" + nút "Cả tháng"
  trong lịch = khoảng ngày 1 → cuối tháng (`thangDauCuoi`). Lịch KHÔNG có nút chọn kiểu (shop chê rườm rà): bấm 1 ngày =
  lọc luôn ngày đó, lịch vẫn mở (`_ln[k].tam`); bấm thêm ngày nữa = cả khoảng, dải nối liền loé sáng rồi đóng (`LN_TRE_DONG`).
  Dải nối cần `.ln-luoi` (column-gap 0 + ô cao cố định — `.cal-day` gốc có aspect-ratio + max-height làm ô hẹp, hở khe).
  Dải vẽ bằng `::before` PHÍA SAU ô (lưới là lớp riêng, ô KHÔNG đặt z-index) để ô giữ viền bo tròn — đừng đổi border-radius của ô.
  **Lịch lọc ngày là bộ DÙNG CHUNG `LOC_NGAY` + `lnMo/lnChon/lnVe(k)`** (`k` = `'don'` Đơn hàng, `'chi'` Sổ chi phí; trạng thái
  ở `_ln[k]`). Nơi mới cần lọc ngày thì khai thêm 1 mục trong `LOC_NGAY`, đừng chép lại lịch.
  **Sổ chi phí (22/12/2026, shop chọn kiểu B)**: thanh kỳ dùng CHUNG lớp với Báo cáo (`.bc-loc` / `.bc-nav` / `.bc-ky-chips` —
  bài kiểm tìm mũi tên Báo cáo phải ghi `#panelReports .bc-nav`, không thì bấm nhầm mũi tên Sổ chi phí): ‹ › `exBuoc` (đang xem
  trọn tháng → đi từng tháng, không thì lùi / tới đúng số ngày đang xem — tuần → tuần), chip `EX_KY` **Tuần này** (thứ Hai → Chủ
  nhật, `tuanCua`) · Tháng này · Tháng trước; bấm chính ô kỳ `#expenseMonthDisplay` mở lịch. KHÔNG còn nút "Xóa lọc", nút "Tháng
  này" riêng, chip "Tất cả" (chip loại kiểu Đơn hàng + nút ✕ `nutBoLoc`). Kỳ = cả tháng `expenseMonth` hoặc khoảng `exTu`/`exDen`
  (`exKy()`; trúng trọn 1 tháng thì `exSetRange` quy về xem tháng đó). Câu chữ theo kỳ dùng `tenKyChi(ky)` ("tháng này / tháng
  trước / tháng 10/2026 / tuần này / hôm qua…") — lỗi cũ: lùi sang tháng khác mà dòng lãi vẫn ghi cứng "tháng này".
  `loadExpenses` chỉ hỏi đơn TRONG KỲ (trước 22/12 tải hết đơn đã giao mỗi lần đổi kỳ): 2 câu song song — có ngày giao trong kỳ,
  và chưa hẹn ngày giao (`.is('delivery_date', null)`) theo ngày tạo nới ±1 ngày (giờ UTC) rồi lọc đúng bằng `statAttrDate`;
  `_exLuot` để bấm ‹ › liên tục chỉ vẽ kết quả lần bấm cuối. Danh sách chia theo ngày (`tr.ex-nhom` máy tính / `.ex-nhom-dt` điện
  thoại, tổng ngày tính trên danh sách ĐÃ lọc), cùng ngày thì khoản ghi sau nằm trên (xếp thêm `id` giảm dần). Bấm dòng = sửa
  (`exBamDong`, bỏ qua nút / ảnh); Xoá nằm trong form (`#exXoaNut` → `exXoaTuForm`, chỉ hiện khi sửa). Màu loại là class
  `cp-hoa / cp-pk / cp-vc / cp-khac` (`lopLoai(c)`, biến `--st / --nen / --dam`), không viết màu vào `style`. Lưu vào ngày ngoài kỳ
  đang xem → thông báo ghi rõ ngày ("Đã thêm vào ngày 18/12 — ngoài tuần đang xem", `loaiKyChi`). Chip loại + ô tìm chỉ lọc DANH
  SÁCH ở máy, không đổi số tổng hợp phía trên (lọc loại mà đổi tổng thì "Lãi gộp" sai).
  **Làm mượt 23/12/2026** (shop giao "tự thêm chuyển động / trải nghiệm"):
  - Đổi kỳ = nội dung trượt theo hướng (`kyBam(k)` lúc BẤM ‹ › / chip / lịch, rồi `kyTruot(k, tu, [vùng])` sau khi vẽ; dùng chung
    `'chi'` + `'bc'` Báo cáo). Chỉ trượt khi có bấm — tải lại vì lưu / xoá thì đứng yên. Mạng chậm > 150ms → 3 vùng số mờ đi
    (`.dang-doi-ky`, `exVungSo()`), không bấm được, tới nơi thì sáng lại.
  - Lưu xong: khoản vừa lưu loé xanh nhạt + cuộn tới nếu khuất (`_exVuaLuu` → `exToVuaLuu`, cần `data-id` trên cả hàng bảng lẫn
    hàng danh sách). Khoản mới bị chip loại / ô tìm đang bật che mất → tự bỏ lọc cho thấy (không bỏ khi lưu ra ngoài kỳ).
    `ghiDb` giờ trả về các dòng đã ghi (câu có `.select`) nên lấy được `id` khoản mới.
  - "Hay mua" trong form = mặt hàng mua nhiều nhất **30 ngày gần nhất** (`HAY_MUA_NGAY`) — trước lấy theo kỳ đang xem nên xem tuần
    mới thì gần như trống. Từ 27/12/2026 tính ở máy từ `nlDong` (`nlThongKe`), xem mục "Gợi ý mặt hàng" ngay dưới.
  - Ô tìm khớp **đầu chữ, bỏ dấu, không theo thứ tự** (`khopTim(go, chu)`: "hong da" ra "Hồng đỏ Đà Lạt"; "ong" KHÔNG ra
    "Hồng") — dùng cho Sổ chi phí + Nguyên liệu. Khách hàng KHÔNG dùng: tìm SĐT phải khớp giữa số.
  - **Bảng chỉ từ 1280px** (như Đơn hàng): bảng 8 cột cần ~1050px, màn 821–1279 (iPad ngang, laptop nhỏ) khuất cột Ghi chú + nút
    + tổng ngày → dưới 1280 dùng danh sách điện thoại. Thẻ tóm tắt chia 2 cột từ **1000px** (`minmax(0, 1fr)` — `1fr` để tên dài đẩy
    tràn 228px); 1000–1099 và điện thoại ≤ 360px ẩn thanh nhỏ ở "Mặt hàng tốn nhiều nhất" cho tên đủ chỗ. Bài kiểm 12b đổi khổ
    khung test 1024 / 860 để kiểm.
- **Ghi đơn xong phải gọi `reloadActiveOrderViews()`** (21/10/2026): nó tải lại đúng màn đang mở (Lịch giao /
  Báo cáo / Đơn hàng) VÀ sổ khách (số đơn, tổng đã mua; khách mới cho ô gợi ý). Trước đó ghi tiền ở Tổng quan, sửa đơn từ
  thẻ khách… xong phải F5 mới thấy số mới. Viết thêm chỗ ghi đơn mới thì gọi hàm này, đừng tự chọn tab để vẽ lại.
- **Tab Báo cáo (`panelReports`, 11/10/2026)**: `loadBaoCao()` tải HẾT đơn từng trang 1.000 (`bcLayDon`) + chi phí + BST, rồi
  `bcVe()` tính ở máy. Kỳ = ô ẩn `bcTu`/`bcDen` (trống = tháng này): chip `BC_KY` (chip sáng khi khoảng trùng; chip đầu **"Tuần
  này"** = thứ Hai → Chủ nhật từ 22/12/2026, trước là "7 ngày" gần nhất — cùng chip với Sổ chi phí; nhãn "Tuần 21/12 – 27/12" qua
  `laTuan` / `nhanTuan`), ‹ › `bcBuoc` (trọn tháng → lùi đúng số tháng, không thì đúng số ngày), lịch dùng chung `LOC_NGAY.bc`. So kỳ liền trước / cùng kỳ năm ngoái (`bcSoSanh`); kỳ chưa hết thì kỳ so
  chỉ lấy số ngày đã qua (`bcKhoang`). Lọc thêm nguồn / BST (`bcQuaLoc`) → không tính lãi (chi phí không chia nhóm được).
  Sắc thái: dải nhận xét `bcDanhGia` (tốt/ổn/cần chú ý/lỗ, luôn kèm chữ + biểu tượng; viên chỉ còn "Huỷ x%" — tiền đã có ở bảng tiền).
  Đầu trang là **bảng tiền** 3 thẻ `.bc-bang-tien` (xem mục "Bốn con số tiền" bên dưới). Máy tính lưới 3 cột; điện thoại dưới biểu
  đồ chỉ 1 khối (`.an-dt`, thanh tab `bcTabDt`). Bấm số/dòng/cột nào cũng mở danh sách đơn qua `bcMo(khoa)` → `moDanhSachDon`.
  ⚠️ Tên class khung bảng tiền là `.bc-bang-tien`, KHÔNG phải `.bc-tien` — `.bc-tien` là cột tiền trong dòng xếp hạng
  (`bcDong`). Lỗi thật 21/10/2026: đặt trùng → mọi cột tiền thành lưới 3 cột, số lệch khỏi hàng. Đặt class mới thì grep trước.
- **Tra đơn theo id phải dùng `orderById(id)`**, không dùng `orders.find`. Tab Lịch giao
  nạp đơn của chúng vào `_donCache` qua `cacheOrders()` và **không được gán vào `orders`** — gán là phá
  trang đang xem của tab Đơn hàng (đã từng như vậy).
- **Lịch sử mua hàng của khách (`viewCustomerOrders`) tự truy vấn theo `customer_id`**, không dùng mảng
  `orders`. Nhờ vậy phân trang không ảnh hưởng nó — giữ nguyên cách này.
- **Số đỏ trên biểu tượng** (menu bên + thanh dưới) đều do `refreshNewOrderBadge()` vẽ: Đơn hàng = đơn chưa giao ("Mới" + "Đã xác nhận", `BADGE_DON_STATUSES`);
  Lịch giao = đơn giao hôm nay + mai chưa xong. Thêm số đếm mới thì dùng `ganSoDem([...], n)`.
  2 lượt đếm chạy song song (07/11/2026). Mở admin vào Đơn hàng thì `showApp()` KHÔNG gọi hàm này — `loadOrders()` tự gọi
  sau khi tải (trước đó số đỏ + dải nhắc bị hỏi 2–3 lần lúc mở).
- **Danh sách Đơn hàng kiểu GỌN + đơn sắp giao lên đầu (06/11/2026)**: shop chê 3 hướng làm lại (Bảng việc / Việc tiếp
  theo / Bàn hoa) "quá khác bản cũ" → giữ bố cục, sắp lại. Bảng 11 cột → 7 (`.bang-don`): Giao (`khiGiaoHTML`: Hôm nay/Ngày
  mai/T7 08/11 + `gioBadge` + địa chỉ 1 dòng) → Khách (tên + ghi chú + SĐT · mã đơn) → Mẫu (×SL) → Tiền → Trạng thái
  (`nhanTrangThaiDon` = nhãn bấm mở `openQuickStatus`, không còn `<select>`). Thẻ (`.dh-the`): giờ + ngày lên dòng đầu.
  Chip Trạng thái + Thanh toán chung khối `.loc-chip`. **Thứ tự**: `loadOrders` đếm 2 nhóm (`buildOrdersQuery(f, 'lam'|'xong',
  true)`) rồi lấy đúng đoạn của trang — nhóm còn làm (`NHOM_LAM`) ngày giao gần → xa (trễ hẹn tự lên đầu, chưa hẹn ngày
  cuối), rồi nhóm đã xong/huỷ gần → cũ; trong trang `xepGioTrongNgay()` xếp theo giờ hẹn (database không biết giờ — giờ nằm
  trong ghi chú). `buildOrdersQuery(f)` không nhóm vẫn là kiểu cũ (mới tạo lên đầu). Database giả của `test/xem-admin.html`
  giờ xếp được nhiều cột như thật (trước chỉ cột cuối có tác dụng → xem thử sai thứ tự).
- **Bấm logo = về Đơn hàng (`veTrangChinh()`, 08/11/2026)** — như vừa mở admin: bỏ lọc, trang 1, cuộn lên đầu, lấy dữ liệu mới, KHÔNG
  tải lại cả trang. Logo có 2 nút: `.sidebar-brand` (máy tính + menu bên) và `.tb-brand` (thanh trên điện thoại).
- **Tab Tổng quan đã BỎ (06/11/2026)** — shop: "trang tồn tại mà không có nhiệm vụ rõ ràng". Soi ra mọi khối trên đó
  đều là bản sao tab khác (Giao hôm nay/Sắp giao = Lịch giao, Tiền tháng = Báo cáo, đơn mới = số đỏ; "2 đơn mới" lặp 3 lần).
  Shop chọn phương án "Bỏ Tổng quan" (giữa 3 bản thử: Việc cần làm / Nhịp tuần / Bỏ). Giờ: admin mở vào **Đơn hàng**
  (`TAB_DAU`; link cũ `#Dashboard` tự rơi về đó); việc gấp = **dải nhắc** `#donNhac` đầu Đơn hàng (`veNhacDon()`: trễ hẹn →
  Lịch giao, đơn mới → lọc "Mới", quá 30 ngày chưa sao lưu → `denCongCu()`), đếm bằng DATABASE vì `orders` chỉ là 1 trang,
  vẽ lại sau mỗi `refreshNewOrderBadge()`; khung "thiếu file SQL" `#sqlThieu` cũng ở đầu Đơn hàng (gọi 1 lần ở `showApp`);
  **Công cụ** (sao lưu + bảo mật tài khoản + ảnh nhỏ) giờ là **TAB RIÊNG** `Tools` (24/12/2026, shop muốn tách khỏi Báo cáo):
  mục cuối menu bên (biểu tượng `tool` cờ lê), `#panelTools > #congCu`, `napTab('Tools')` vẽ lại `veSaoLuuCuoi()` + `veBaoMat()`;
  `denCongCu()` = `moTab('Tools')` (sao lưu là thẻ đầu, khỏi cuộn). Trên điện thoại nằm trong nút Menu (thanh dưới giữ 4 tab
  shop chọn). Trước đó (06/11) ở CUỐI tab Báo cáo. Khung sao lưu vẫn giữ id
  `backupBox/backupLast/backupStatus/backupBtn` + chữ nút "Tải file sao lưu" (test-sao-luu kiểm). Thanh tab dưới đáy còn 4 nút.
  Đừng dựng lại một trang "tổng quan" chép số từ tab khác — muốn thêm gì gấp thì thêm 1 nút vào dải nhắc.
- **Bốn con số tiền dùng chung (21/10/2026, shop chọn bảng tiền phương án A)**: mỗi tab trả lời 1 câu — Đơn hàng "hôm nay
  làm gì", Báo cáo "tiền bạc ra sao", Sổ chi phí "đã chi gì". Báo cáo (và bảng đối soát) tính bằng `tienCuaKy(ds)` (mục "Trạng
  thái THANH TOÁN"), cùng tên: **Dự kiến** (đơn chưa huỷ) · **Đã giao** (`REVENUE_STATUSES` = doanh thu) · **Đã nhận tiền**
  (`daNhanTien`: "Đã thanh toán" đủ tổng, "Đã cọc" số cọc, đơn chưa định giá = 0) · **Còn phải thu** (`conPhaiThu` = tổng −
  đã nhận; tách `noDs` đã giao chưa trả / `choDs` thu khi giao). Luôn đúng: Đã nhận + Còn phải thu = Dự kiến. Đừng tính lại
  kiểu khác ở chỗ mới — gọi `tienCuaKy`. Danh sách đơn sau mỗi số: `moDanhSachDon(tiêu đề, giải thích, list, tien, chuTong)`,
  `tien(o)` = số ở cột phải (đã nhận / còn thu), bỏ trống = tổng đơn. Báo cáo: thẻ Bán được · Thu tiền · Lời (`.bc-tt`), viên
  ↑↓ so kỳ trước; "Chi phí ›" → Sổ chi phí đúng kỳ (`bcSangChiPhi`). Sổ chi phí: bỏ khối Doanh thu, còn 1 dòng lãi `.ex-lai`
  → `exSangBaoCao()` mở Báo cáo đúng kỳ đang xem. Mở tab bằng tên: `moTab('Reports')`.
- **Lọc trạng thái + thanh toán trên điện thoại = nút "Lọc" + bảng trượt (07/11/2026, shop chọn phương án 3)**: ≤ 820px khối
  `.loc-chip` ẩn; hàng nút lọc có nút `.loc-nut` (đếm số lọc đang bật `#locDem`) mở hộp `#locModal` (dùng khung modal chung →
  điện thoại là bảng trượt từ đáy, `closeAllModals` tự đóng). Chip trong bảng (`#locSheetSt` / `#locSheetTt`) là CÙNG chuỗi HTML với
  khối máy tính — `renderStatusFilterChips()` ghi vào cả 2 chỗ, rồi `veLocDang()` vẽ hàng chip đang bật `#locDang` (bấm = bỏ lọc đó).
  Thêm mức lọc mới thì chỉ sửa trong `renderStatusFilterChips` / `TT_LOC`. Nút + chip CO GIÃN lấp đầy hàng (`flex: 1 1 auto`, shop:
  "linh hoạt"). Lỗi cũ đã bỏ: 2 khối `.status-filter` tự cuộn chung 1 hàng → mỗi khối bị ép nửa màn, chip `.on` viền 2px cao hơn → lệch.
  Test: test-khung-man-hinh nhóm 2.
- **Lọc thanh toán ở Đơn hàng (21/10/2026)**: hàng `#ttLoc` dưới hàng trạng thái — 3 mức `thanh_toan` (chọn nhiều) +
  `'no'` = "Đã giao · chưa thu đủ" (`status in REVENUE_STATUSES` + `thanh_toan in (Chưa, Đã cọc)`; chọn nó thì bỏ 3 mức kia
  và ngược lại). Lọc ở SERVER (`buildOrdersQuery`, `f.tt`), như mọi bộ lọc đơn. Database chưa có cột (chưa chạy SQL 31) →
  `coCotTt() === false` → ẩn hàng. **Không còn chip "Tất cả"** ở hàng trạng thái lẫn thanh toán (shop góp ý): không chọn =
  tất cả; đang chọn thì đầu hàng có nút ✕ `nutBoLoc()` bỏ chọn cả hàng đó. "Xóa lọc" bỏ cả 2 hàng. Điện thoại: cả 2 hàng
  KHÔNG có chữ đầu hàng ("Trạng thái:" / "Thanh toán:" chỉ hiện trên máy tính — shop bỏ 21/10/2026).
- **Khoảnh khắc trong admin theo ALBUM** (mỗi nhóm ảnh = 1 album, `kkAlbum`/`kkMoAlbum`). Album chỉ là lớp vỏ trên
  `galleryFilterCat` cũ. **Làm gọn 25/12/2026** (mục JS "Ảnh đang dùng ở đâu" · "Chi tiết một ảnh" · "Mẫu hoa trong ảnh" ·
  "Chọn nhiều ảnh"; test-admin-giao-dien nhóm 9 + 9b):
  - Tải ảnh: đang trong album → vào thẳng album đó; ở danh sách album / "Tất cả ảnh" → bảng `kkHoiAlbum` hỏi album (nhớ
    album vừa dùng `lt_kkAlbumCuoi`, tạo album mới ngay trong bảng). Hết ô chọn `#galleryCategory`.
  - Lưới cuộn liền (hết chia trang — "Lên đầu" / kéo-thả không với tới trang 2), ảnh `loading=lazy`. Huy hiệu "Ảnh mẫu" /
    "Bìa BST" / "Ảnh web" = file này cũng đang dùng ở mẫu hoa / bìa bộ sưu tập / Cài đặt web (`kkDungCho(url)`, `kkTaiDung`).
  - Chế độ **Chọn** (`kkChon`, nút Chọn ↔ Xong): ô tick chỉ hiện khi đang chọn (trước luôn nằm trên ảnh, chạm lệch là chọn
    nhầm); thanh dưới đáy `#kkChonThanh`: Lên đầu · Đổi album (bảng chip) · Xoá. Đổi tab / đổi album / Xong = thoát.
  - ⚠️ **Xoá ảnh KHÔNG được xoá file còn dùng ở chỗ khác.** Lỗi soát 25/12/2026: 9 mẫu hoa + 1 bìa BST dùng CHUNG file với
    ảnh Khoảnh khắc ("Chọn từ Khoảnh khắc" trong form mẫu lấy luôn link) → xoá ảnh là mẫu mất ảnh trên web. `kkXoaAnh(ds)`:
    xoá DÒNG gallery trước (`ghiDb`), rồi `kkFileConDung(urls)` HỎI LẠI database (products image + images, contact, gallery,
    collections, orders) — chỉ xoá file không ai dùng; hỏi lỗi → giữ hết file (file thừa vô hại, mất ảnh mới hại). Hộp hỏi
    đổi thành "Gỡ khỏi Khoảnh khắc" khi ảnh đang dùng. Thêm chỗ mới lưu link ảnh → thêm vào `kkFileConDung` + `kkTaiDung`.
  - Chi tiết ảnh: album = chip (`giVeAlbum`, gom cả album "lạc"), dòng "Ảnh này cũng đang là…" (`#giDung`), **Mẫu hoa trong
    ảnh** (`gallery.product_id`, SQL 43; chưa chạy → khoá kèm tên file, `kkCoCotMau`): ảnh trùng file ảnh 1 mẫu → gợi ý gắn
    1 chạm, "Mẫu khác…" mở bảng tìm (`giTimMau`, `khopTim`). Lưu chỉ gửi cột đổi; ← → tự lưu trước, lưu lỗi thì đứng lại;
    nút Xoá đóng chi tiết SAU khi xoá xong (trước đóng rồi mới hỏi — bấm Huỷ là mất chú thích đang gõ).
- **Tab Sản phẩm kiểu danh sách gọn (24/09/2026; làm gọn 25/12/2026, test-admin-giao-dien nhóm 10a–10d)**: bấm cả hàng = mở
  form sửa, ngôi sao = `featured` (đổi tại chỗ), máy bay giấy = chép link gửi khách, thêm mẫu bằng nút ＋ nổi. Xoá nằm trong
  form (`fXoaMau`). Điện thoại: "Thông tin chung" + "Sắp xếp" gom vào nút ⋯ đầu tab (`spMenu`); chân form còn ⋯ · Hủy · Lưu
  (Xoá · Chép link · Tạo mẫu tương tự trong ⋯ `spMenuMau`). Trang chủ web lấy **4** mẫu gắn sao ĐẦU TIÊN theo thứ tự shop xếp,
  bỏ mẫu ẩn (`loadFeatured`) — `SP_TRANG_CHU` / `spNoiBat()` phải khớp; 4 ô trang chủ chỉ hiện khi bấm chip "Trang chủ"
  (kèm gợi ý mẫu bán chạy chưa gắn sao). Không còn chip "Tất cả" (22/12/2026): bấm lại chip đang chọn hoặc ✕ (`spBoLoc`).
  - Chip lọc: Trang chủ · **Bán chạy** (`spTaiBan`: đếm ĐƠN không huỷ có `product_id`, tạo trong 30 ngày; đọc SAU danh sách,
    lỗi thì thôi) · BST đang bật (KHÔNG emoji — test kiểm) · Cần bổ sung (`spThieu`: thiếu ảnh / mô tả / chưa vào BST; mẫu ẩn
    không bắt vào BST). Hàng **Tầm giá** dùng CHUNG `TAM_GIA` + `giaMau` với web (js/dungchung.js). Lọc theo BST đang hiện
    và / hoặc tầm giá → thanh "Chép link" (`spChepLinkNhom` → `san-pham?bst=…&gia=…`, số mẫu = số KHÁCH thấy). Ô tìm:
    `khopTim` trên tên + mô tả (biệt danh, thành phần hoa) + tên BST — gõ không dấu.
  - **Sắp xếp = chạm để dời** (thay ▲▼ từng bậc): "Dời" / chạm hàng (`spChonDoi`) → khe "Đặt vào đây" → `spDat(k)`; "Lên đầu"
    (`spLenDau`). `spLuuThuTu` đánh số lại 0,1,2… chỉ ghi mẫu đổi số, xếp hàng lần lượt. Danh sách xếp `order_index` rồi
    `id` — GIỐNG web (main.js, `<head>` san-pham.html, `cong-cu/tao-trang-chia-se.py`; trước 23 mẫu trùng số mỗi bên 1 kiểu).
  - Form: **kiểu giá 3 nút** `#fGiaLoai` (Giá cố định · Từ … trở lên · Liên hệ — `spGiaTach` / `spGiaGhep`, test-gia-san-pham
    nhóm 8 đi vòng 11 kiểu giá thật qua `hienGia`); ô giá luôn bàn phím số (bỏ nút "Gõ chữ"); "Liên hệ" ẩn ô + bỏ `required`.
    **Hiện trên web** (`fHienWeb` ↔ cột `an_khoi_web`, SQL 43; chưa chạy → khoá, `spCoCotAn`): tắt = tạm ẩn theo mùa, tự bỏ
    sao, không gắn sao được. **Tạo mẫu tương tự** (`spTaoTuongTu`): đổi NGAY form đang mở thành mẫu mới (giữ giá, mô tả, BST;
    bỏ ảnh + sao; lên đầu danh sách). Tải ảnh: khoá Lưu + đếm "Đang tải i/n ảnh…", báo ĐÚNG số ảnh tải được, mở mẫu khác giữa
    chừng thì ảnh không lọt sang (`_spPhienAnh`).
  - ⚠️ **Lưu mẫu cũ KHÔNG gửi lại `order_index`** (dời mẫu bằng Sắp xếp khi form đang mở / ở máy kia bị đè về chỗ cũ) và chỉ
    gửi `featured` khi đổi sao TRONG form (`_spSaoLucMo` — bấm sao ngoài danh sách không bị form cũ đè). Mẫu mới mới gửi cả hai.
- **Tab Khách hàng kiểu danh bạ gọn (24/09/2026)**: mỗi khách 1 hàng (chữ cái đầu tên · tên · SĐT · số đơn), bấm cả hàng =
  thẻ khách (`viewCustomerOrders`, dùng chung modal `customerOrdersModal` với chi tiết đơn): Gọi / Zalo / Sửa, các đơn đã mua
  (bấm = `viewOrderDetail`), Xoá ở cuối. Số đơn / đã mua / lần cuối đếm trong `khTinhSo()` (bỏ đơn "Đã hủy"); chip lọc
  Khách quen (`KH_QUEN` = từ 2 đơn) · Chưa có đơn — KHÔNG còn chip "Tất cả" (22/12/2026): bấm lại chip đang chọn hoặc nút ✕ đầu
  hàng (`khBoLoc`) = bỏ lọc, tổng số khách nằm trong chữ mờ ô tìm. Thêm khách bằng nút ＋ nổi (`FAB_THEO_TAB.Customers`).
- **Chọn mẫu hoa khi lên đơn chỉ lấy giá khi là số tiền thuần** (`!_priceIsText`). Giá "Từ 2xx" để trống — cùng
  bẫy "2 đồng" với `place_order`. Form Thêm đơn (`no`) và Sửa đơn (`oe`) dùng CHUNG bộ chọn
  `showProdSuggest(k)` / `pickProduct(id, k)` / `renderPickedProduct(p, k)` — thêm ô ở form này thì thêm cả form kia.
  **Chỉ MỘT ô tên hoa (09/10/2026)** `noProductName`/`oeProductName`: gõ = vừa tìm mẫu vừa là tên trên đơn; không chọn
  mẫu = món lẻ (dòng `.prod-le` cuối gợi ý). Không còn ô tìm `ProdSearch` riêng. Enter/Esc khi gợi ý mở chỉ đóng gợi ý (`prodPhim`).
- **Bảng mã QR mở được từ 2 nơi (09/10/2026)**: chi tiết đơn (`moQrCk(id)`) và form Sửa đơn (`#oeQrNut` → `moQrCk(id, true)`).
  Mở từ form Sửa đơn: số tiền tính theo form ĐANG sửa (`conThuForm`), "Đã nhận tiền" chỉ ĐIỀN vào form (`ghiNhanCkVaoForm`),
  không ghi database — ghi thẳng thì form giữ chip cũ, bấm Lưu đơn sẽ đè mất khoản tiền. Máy tính ≥760px bảng QR 2 cột
  (`.qr-luoi`, grid-area), điện thoại 1 cột. Bảng đơn máy tính: bấm cả hàng = chi tiết (`bamDongDon`, bỏ qua nút/select).
  Sửa đơn: chọn mẫu giá chữ thì GIỮ giá đã chốt; `oeProductPick` giữ `product_id` cũ kể cả khi danh sách mẫu chưa tải.
- **Nút "Chép ảnh QR" phải tải bản `.svg` rồi tự vẽ ra PNG (02/12/2026)**: VietQR đổi mọi link `.png` → chuyển hướng 301
  sang `.svg`; bước chuyển hướng KHÔNG có `Access-Control-Allow-Origin` → `fetch` bị chặn (lỗi CORS trong Console), nút báo
  "Không lấy được ảnh mã QR". Thẻ `<img>` vẫn hiện bình thường nên nhìn màn hình không thấy hỏng. `chepAnhQr()` dùng
  `linkQrTai()` (đổi `.png` → `.svg`) + `anhVePng()` (vẽ lên canvas ra PNG, vì bộ nhớ tạm/Zalo chỉ nhận PNG). Đừng `fetch` link
  `.png` của VietQR nữa. VietQR lỗi → tự lấy ảnh PNG từ `qr.sepay.vn` (`linkQrDuPhong()`, đã thêm vào CSP connect-src).
  Email xác nhận đơn (`place_order`, file 15 + 35) cũng chuyển sang `qr.sepay.vn` vì Gmail không hiện ảnh SVG. Kiểm nhanh: `curl -sD - "https://img.vietqr.io/image/970418-1234-compact2.png" | grep -i location`.
- **Nút "Ghi chú" trên thẻ Lịch giao + bảng/thẻ Đơn hàng (12/10/2026)**: `nutGhiChu(o, xemTruoc)` — chỉ hiện khi đơn có
  ghi chú TỰ DO (`tachGhiChuDon(o.note).ghiChu`; dòng "Người nhận:"/"Giờ giao:" không tính). Máy tính rê chuột = hiện ô nổi
  `#gcPop` (dùng chung, gắn vào `body`, `position: fixed` — nằm trong bảng thì bị khung cuộn ngang cắt), rời chuột = ẩn;
  bấm/chạm = ghim tới khi bấm ra ngoài / cuộn / Esc / `closeAllModals`. Nút là `<span role="button">` vì thẻ Lịch giao đã là
  `<button>`; `onclick` phải `stopPropagation` để không mở chi tiết đơn. Điện thoại cũng bắn `mouseenter` khi chạm →
  `reGhiChu` chỉ chạy khi `(hover: hover)`. Cột Ghi chú làm bảng thành 11 cột: ≤1400px đệm ô còn 7px, ≤1480px nút chỉ còn
  biểu tượng (test "bảng đơn không rộng hơn khung" ở 1280px); rộng hơn thì xem trước 2 dòng (`.gc-xem`), ô rộng tối thiểu
  104px và chỉ ngắt ở khoảng trắng (`overflow-wrap: break-word`). Đừng dùng `anywhere`: cột hẹp bẻ đôi giữa chữ "Khác / h dặ…"
  (06/11/2026). Đặt `min-width` thì phải trả về 0 ở khổ chỉ-biểu-tượng, không là bảng 1280 tràn 55px.
- **Bảng đơn chỉ hiện từ 1280px** (06/11/2026): ≤1279px tab Đơn hàng dùng THẺ như điện thoại (821–1279px xếp 2 cột) — bảng
  11 cột cần ~1500px, màn 900–1280 (iPad nằm ngang, laptop nhỏ) từng khuất cột Trạng thái + nút sửa / xoá. CSS thẻ đơn nằm
  ở khối `@media (max-width: 1279px)` riêng, KHÔNG còn trong khối 820px.
  Vị trí shop chốt: thẻ Lịch giao = GÓC PHẢI DƯỚI thẻ kể cả khi thẻ bị kéo cao theo thẻ bên cạnh (`.dv:has(.gc-nut)` giãn
  thân thẻ, `.dv-duoi > .gc-nut` bám đáy); thẻ Đơn hàng điện thoại = ngay TRÊN ngày giao (`.oc-meta` xếp dọc).
- **Gợi ý mặt hàng trong form chi phí (27/12/2026)** — thay danh sách bật ra (8 món A–Z, che nửa form) + hàng chip "Hay mua" bằng
  1 vùng 6 ô nằm THẲNG dưới ô Mặt hàng (`#exGoiY`, vẽ bằng `exVeGoiY`). Chưa gõ = món hay mua của LOẠI đang chọn (`nlXepHayMua`: số
  lần 30 ngày → mua gần đây hơn → A–Z); đang gõ = lọc mọi loại (`nlDiem`: đầu tên 3 · đầu chữ 2 · kèm tên loại 1, "hoa hong" ra
  "Hồng đỏ"). Món chưa có thì cứ ghi, Lưu là tự vào sổ (`nlSauKhiDoiChi`). Các bẫy đã tránh, đừng sửa ngược:
  - Chọn món KHÔNG vẽ lại vùng gợi ý (chỉ `exToO()` tô ô) — ô nhảy chỗ thì cú chạm kế trúng món khác.
  - `pickMaterial` KHÔNG đè tiền shop tự gõ: `exTienTuGo()` so số trong form với số gợi ý điền lần cuối (`_exTuDien`). Trước đây gõ
    tổng tiền rồi mới chọn món là tổng bị thay bằng 1 × đơn giá. Sửa khoản cũ: đổi món không đụng tiền.
  - Đang gõ thì không sửa chữ trong ô (bộ gõ tiếng Việt tự gửi phím xoá) và không tự điền tiền (gõ tên xong bấm Lưu vẫn phải bị nhắc).
  - Đang gõ thì `#exGyNd` giữ chiều cao (`minHeight`) cho các ô dưới khỏi nhảy; chọn xong / rời ô (`exRoiMatHang`) mới thả — đang bấm
    dở nút nào thì đợi nhả tay, không thì form co lại làm trượt cú bấm.
  - "Các lần trước" (`exVeLanTruoc`): 3 cặp số lượng × đơn giá khác nhau gần nhất, chạm = điền đủ. Món không ghi đơn giá (Grab) = số tiền.
  - `loadMaterials` có số lượt (`_mtLuot` / `_mtBo`): lưu khoản chi vừa thêm món mới / đổi giá trong máy, vừa tải lại danh sách — bản
    tải đọc TRƯỚC lúc ghi mà về SAU thì bỏ, không thì món mới biến mất / giá quay về giá cũ.
- **Bảng Nguyên liệu dạng ô (27/12/2026, shop: "hiển thị theo chiều dọc hơi khó nhìn bao quát")**: mỗi loại 1 khối, trong khối là lưới
  ô (`nlO`, dùng chung với gợi ý form), xếp A–Z, hiện hết 1 lần (bỏ chia trang). Ô ghi giá + ngày lần mua gần nhất, mũi tên đắt / rẻ hơn
  lần trước (`giaXu`, chỉ khi `last_price` đúng là giá lần gần nhất). Mở từ 2 nơi: `openMaterialsModal()` = quản lý (bấm ô = sửa),
  `openMaterialsModal(true)` = CHỌN món cho form (nằm trên form, class `mt-chon`). Máy tính giữ chiều cao lúc mở (`--mt-cao`).
- **Nguyên liệu: so tên bằng `tenKhoa()`, KHÔNG so chuỗi y hệt (12/11/2026)** — lỗi thật: "Thúy châu" nhập nhiều lần mà
  "Các lần nhập" chỉ ra 2. Lịch sử từng tra `.ilike('item', tên)` (khớp đúng từng chữ) nên sót: kiểu bỏ dấu cũ/mới
  ("Thuý" / "Thúy"), Unicode tách dấu (gõ trên iPhone), thừa dấu cách, gõ không dấu, và MỌI lần nhập trước khi đổi tên
  nguyên liệu (dòng chi phí cũ giữ tên cũ). Giờ: `taiDongChi()` tải mọi dòng chi phí có tên (theo lô 1000) rồi lọc ở máy
  bằng `tenKhoa()` (giữ dấu thanh: Hồng ≠ Hông); tên chỉ gần giống (`nlGanGiong`: bỏ dấu trùng, sai 1 chữ, ghi dài hơn)
  hiện hộp vàng + nút **Gộp** (đổi `item` các dòng đó, xoá nguyên liệu trùng). Ghi chi phí đi qua `nlTenChuan()` → lưu
  đúng tên nguyên liệu. Đổi tên nguyên liệu → đổi luôn `item` các dòng cũ. Giá gần nhất = lần nhập MỚI NHẤT THEO NGÀY
  (`nlTinhLai`, sau lưu / xoá chi phí + khi mở bảng sửa) — trước đây sửa 1 dòng cũ là giá gợi ý bị đè bằng giá cũ.
  So tên nguyên liệu ở chỗ mới thì dùng `nlKhop()` / `tenKhoa()`, đừng `toLowerCase() ===`.
  **Tên mới tự viết hoa chữ đầu (22/12/2026, `tenGon`)**: `nlTenChuan` = tên nguyên liệu có sẵn nếu khớp, không thì `tenGon(gõ)`.
  ⚠️ Sửa tên trong bảng sửa KHÔNG đi qua `nlTenChuan`: nó khớp đúng nguyên liệu đang sửa rồi trả lại TÊN CŨ → đổi "bóng mờ" →
  "Bóng mờ" bấm Lưu không ăn (lỗi thật tới 22/12). `saveMaterialEdit` dùng `nlKhop` + `khop.id !== id`. Tên cũ viết thường: mở ra
  bấm Lưu là tự viết hoa (dòng chi phí cũ đổi theo). Bảng Nguyên liệu: chip loại (`mtLoai`, đếm theo kết quả tìm), không
  còn thùng rác từng món — Xoá nằm trong bảng sửa.
- **Menu admin chia nhóm (24/12/2026)**: `.nav-nhom` (chữ nhóm: Bán hàng · Sổ sách · Trang web) đứng NGAY TRONG
  `<nav class="sidebar-nav">` giữa các nút, `.nav-chia` (vạch) trước Công cụ. Thêm tab mới: đặt nút vào đúng nhóm + sửa bài
  "Menu chia nhóm" trong test-admin-giao-dien (nó ghi cả thứ tự). Menu KHÔNG còn mục "Cập nhật" và link "Xem website".
  Chữ mục (`.nav-item`, #3f4d40) phải RÕ HƠN chữ nhóm nâu (#6b5d45): màu cũ #5d6a5c thua chữ nhóm → shop thấy "các mục chính
  hơi chìm" (24/12/2026). Tên nhóm nằm trong khối nền nhạt chạy hết ngang menu (shop chọn, cỡ chữ KHÔNG tăng). Đổi màu chữ /
  nền menu thì chạy test-admin-giao-dien nhóm 2b (đo tương phản, cỡ chữ, khối hết ngang — ở cả 2 khổ).
- **Cài đặt web = tab `Contact` cũ (tên trong code giữ nguyên `panelContact` / `loadContact`), chia 6 phần, mỗi lần hiện 1
  phần (12/11/2026 kiểu A; 24/12/2026 đổi tên + gom Nhật ký)** — thanh `#ctTabs`: 0 Thông tin shop · 1 Ảnh & thông báo
  (ảnh trang chủ + chữ đầu trang chủ — SQL 42 + thông báo đầu trang) · 2 Đặt hàng & tiền (công tắc đặt hàng `#ctBanO` + chuyển khoản) · 3 Chính sách ·
  4 Đo lường · 5 **Nhật ký** (bảng `changelog`; điện thoại xếp 3 × 2). Mỗi khối mang `data-phan="<số>"`; `ctChonPhan(i)` ẩn/hiện
  MỌI `#panelContact [data-phan]` bằng `hidden` (một phần có thể gồm nhiều khối, khối có thể nằm ngoài form như `#ctBanO`),
  phần 5 ẩn luôn cả `#contactForm` + nạp `loadChangelog()`. Nhớ phần đang mở ở `lt_ctPhan2` (số mới, khác `lt_ctPhan` cũ).
  Link cũ `#Changelog` vẫn mở được: `tabThat()` đổi sang `Contact` + đặt `_ctPhanCho = 5` (dùng ở `showApp` lẫn `applyTab`).
  Nút "Xem website" nằm ở thanh trên của Cài đặt web (`.ct-xem-web`). Vẫn MỘT form `#contactForm`: Lưu là lưu cả 5 phần cài
  đặt; sửa mà chưa lưu → chấm cam (`ctDanhDauDoi`, xoá ở `ctBoDanhDau` sau khi nạp / lưu). Báo lỗi ô thuộc phần đang ẩn thì gọi
  `ctMoPhanCua(id)` TRƯỚC `baoLoiO`. Chuyển thứ tự / thêm phần: sửa `data-phan` + `CT_PHAN_NHAT_KY` + nhóm 7b của
  test-admin-giao-dien. Mỗi ô có biểu tượng (`label.fx-in`); logo Facebook/Instagram/TikTok/Threads là SVG đặc
  `.ic-mxh` (class `.ic` đặt `fill:none` → logo đặc sẽ tàng hình). Lưới ô phải `minmax(0, 1fr)`: ô có biểu tượng giữ bề
  rộng tối thiểu → `1fr` thường làm trang tràn 172px ở 390px. Ô banner là textarea 3 dòng nhưng web hiện 1 dòng: Enter bị
  chặn, `saveContact` gộp xuống dòng thành dấu cách. Xem thử: `/test/xem-admin.html?v=lien&phan=0…5`.
- **Xác thực 2 lớp + bảo mật tài khoản (23/12/2026)** — mục JS "Xác thực 2 lớp", test-xac-thuc. Mã 6 số (TOTP) từ app trên
  điện thoại, qua `sb.auth.mfa`. Chỉ hỏi mã khi phiên còn `aal1` mà tài khoản đã có mã (`canMa()` đọc vé trong máy).
  - Đăng nhập: `handleLogin` → mật khẩu đúng → `canMa()` ? `hienBuocMa()` (form `#maForm`, đủ 6 số tự gửi, `kiemMa` phân biệt
    sai mã / mất mạng / quá nhiều lần) : `showApp()`. `init()` mở lại trang ở bước mã dở cũng hỏi tiếp. `kiemQuyenQuanTri()`
    nhận `false` mà `canMaTuoi()` (hỏi mạng) → bước mã thay cho khung đỏ "chưa có trong danh sách". `TOKEN_REFRESHED` mà
    còn `aal1` → bước mã; `SIGNED_OUT` (máy khác bấm "Đăng xuất mọi máy") → màn đăng nhập.
  - Thẻ **Bảo mật tài khoản** (tab Công cụ, `veBaoMat`): Bật / Tắt 2 lớp (`bam2Lop` → `mo2Lop` / `tat2Lop`) + Đăng xuất
    mọi máy (`dangXuatMoiMay`, `signOut({scope:'global'})`). Đầu Đơn hàng có dòng nhắc khi chưa bật (`veNhacDon`).
  - `mo2Lop`: dọn mã bật dở (unverified) trước khi xin mới, tên nhà phát hành `Ler & Ther Blooming`. **Ảnh QR thư viện trả về
    là `data:image/svg+xml;utf-8,<svg…>` CHƯA mã hoá** (có `#`) → phải `encodeURIComponent` lại, không thì ảnh vỡ. Đóng hộp
    giữa chừng (`dong2Lop`, cả `closeAllModals`) → gỡ mã đang bật dở.
  - **`handleLogout` = `signOut({ scope: 'local' })`**: mặc định của thư viện là thoát MỌI máy (lỗi thật trước 23/12, lúc 2
    người dùng chung 1 tài khoản: bấm Đăng xuất trên laptop là điện thoại người kia văng ra). Thoát mọi máy chỉ ở nút riêng.
  - **Nhập lại mật khẩu (`hoiMatKhau` → `dungMatKhau`) dùng client PHỤ** (`persistSession: false`, `storageKey 'lt-kiem-mat-khau'`,
    không tự làm mới vé): đăng nhập bằng client chính sẽ thay phiên `aal2` đang có bằng phiên `aal1` mới → bị hỏi mã lại.
    `kiemMatKhau` (24/12/2026) trả `true | false | 'mang' | 'nhieu'` — `'mang'` là chuỗi (truthy), chỗ chỉ cần đúng/sai
    phải qua `dungMatKhau` (`=== true`), đừng `if (await kiemMatKhau(…))`.
  - **Mỗi người 1 tài khoản (24/12/2026, SQL 41)**: thẻ Bảo mật ghi "Đang đăng nhập: <email>" (`emailDangDung()` đọc vé trong
    máy, `esc()`); hộp bật 2 lớp ghi mã của tài khoản nào (`#bmEmail`); khung đỏ `#canhBaoQuyen` ghi đúng email chưa có trong
    `quan_tri` (`#canhBaoEmail`) + chỉ file 41. Ô email đăng nhập `autocomplete="username"` → trình duyệt nhớ được 2 tài khoản.
    Trên điện thoại 3 nút Bảo mật xếp lưới: nút 2 lớp cả hàng, 2 nút còn lại chung 1 hàng (dưới 360px: mỗi nút 1 hàng).
  - **Đổi mật khẩu** (`moDoiMk` → `luuDoiMk`, hộp `#doiMkDialog`): kiểm mật khẩu đang dùng bằng `kiemMatKhau` (client phụ)
    → `sb.auth.updateUser({ password, current_password })` trên phiên đang dùng. Supabase: đã bật 2 lớp thì phiên phải `aal2`
    (`insufficient_aal`); bật "Secure password change" thì phiên quá 24 giờ bị `reauthentication_needed` (bảo đăng nhập lại);
    đổi xong Supabase tự thu hồi MỌI phiên khác của tài khoản, giữ phiên đang dùng. Lỗi máy chủ → `chuLoiDoiMk` → báo tại ô.
    Đóng hộp (`dongDoiMk`, cả `closeAllModals`) xoá trắng 3 ô — mật khẩu không nằm lại trong trang.
  - Database cũng đòi mã khi tài khoản đã bật: SQL 40 (xem database-va-sql.md). Admin dò file 40 bằng `rpc:phien_2_lop` trong
    `SQL_DAU_HIEU` (`kiemSqlDaChay` hiểu tiền tố `rpc:`; thiếu hàm = lỗi `PGRST202` / `42883`).
