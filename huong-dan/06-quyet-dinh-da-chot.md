# Những điều shop đã quyết

Mỗi dòng là một lựa chọn **shop đã cân nhắc và chốt**, kèm lý do. Đọc trước khi định đề xuất đổi hướng, để khỏi hỏi lại
điều đã trả lời. Muốn đổi thì cứ hỏi shop, nhưng nên biết vì sao lần trước họ chọn như vậy.

## Hạ tầng và chi phí

| Quyết định | Ngày | Lý do |
|---|---|---|
| Đặt web trên **GitHub Pages**, chỉ mua tên miền (`lertherblooming.vn`, PA Việt Nam), **không thuê hosting** | 29/09/2026 | Miễn phí, đủ dùng. Đã thử Netlify (hết hạn mức miễn phí) |
| **Không dùng Cloudflare** (Pages lẫn proxy "đám mây cam") | 29/09/2026 | Shop từng dùng: ở nhà mạng Việt Nam lúc vào được lúc không |
| Supabase **gói miễn phí** → ảnh nhỏ do admin tự làm khi đăng ảnh (không dùng tính năng thu nhỏ ảnh của gói Pro) | 25/09 + 01/10/2026 | Tiết kiệm. Nếu sau này cần chi tiền, ưu tiên nâng Supabase Pro trước |
| **Không thêm thư viện / framework / bước build**: HTML + CSS + JS thuần | từ đầu | Dễ bảo trì cho 2 người, không bị "thư viện hết hạn" |
| Email qua **Brevo**, bỏ Telegram / Resend | 25–26/09/2026 | Một kênh cho cả mail khách lẫn mail shop |
| Đợt bảo mật + tốc độ: làm **đợt 1, 2, 3, 5**; **không làm đợt 4** (tự gửi sao lưu qua email + nén ảnh). Shop tự bấm **Tải file sao lưu** mỗi tháng 1 lần | 23/12/2026 | "Dữ liệu đa số chưa quá quan trọng"; nút nhắc 30 ngày đã có sẵn |
| **Xác thực 2 lớp** bằng app lấy mã (Google / Microsoft Authenticator, app Mật khẩu iPhone…): chỉ hỏi mã khi đăng nhập ở **máy mới**; database cũng đòi mã (SQL 40) | 23/12/2026 | Lộ mật khẩu vẫn an toàn mà không phiền hằng ngày. Không dùng SMS (tốn tiền, dễ bị chiếm sim) |
| Nút **Đăng xuất** chỉ thoát máy đang dùng; thoát mọi máy là nút riêng trong mục Công cụ | 23/12/2026 | Trước đó bấm Đăng xuất là văng cả máy người kia |
| **Mỗi người 1 tài khoản quản trị** (thêm tài khoản cho Ler, file SQL 41), **quyền ngang nhau**, không chia vai trò. Đổi mật khẩu ngay trong admin (Công cụ → Bảo mật tài khoản) | 24/12/2026 | Trước đó 2 người dùng chung 1 tài khoản. Shop muốn "nhớ tài khoản nào thì vào tài khoản đó"; mã 2 lớp, đăng xuất mọi máy, lịch sử đổi tài khoản nhận tiền tách theo người |
| **Font tự lưu trên web** (thư mục `fonts/`), không tải từ Google nữa. **Giữ nguyên 3 font** đang dùng (Nunito, Be Vietnam Pro, Lora) | 23/12/2026 | Khách lần đầu mở web nhanh hơn, không phụ thuộc Google. Bỏ bớt font (Be Vietnam Pro) là đổi giao diện → chưa làm, muốn thì dựng bản so sánh trước |
| **Web lưu sẵn trong máy khách** (người giữ nhà `sw.js`): khung web dùng thẳng tối đa **24 giờ**, sau đó lấy mạng; dữ liệu (giá, mẫu, công tắc) **luôn hỏi mạng trước** | 23/12/2026 | Lần sau mở gần như ngay, mất mạng vẫn xem mẫu + nhắn Zalo. Đổi lại: sau khi đưa bản mới, khách thấy bản mới từ **lần mở kế tiếp** |
| Google Analytics / Clarity nạp **3 giây sau khi trang hiện xong** | 23/12/2026 | Bớt khựng máy khi khách vừa vào. Đổi lại: khách thoát trong vài giây đầu có thể không được đếm |
| **Chưa làm**: thông báo đẩy về điện thoại khi có đơn mới, admin tự cập nhật đơn tức thì giữa 2 máy | 23/12/2026 | Để sau đợt này; email báo đơn mới vẫn chạy |

## Cách quản lý

| Quyết định | Ngày | Lý do |
|---|---|---|
| **Admin là nơi lên đơn chính** (khách chốt qua Facebook/Zalo rồi shop nhập). Cải tiến nhập đơn làm ở admin trước | 30/08/2026 | Đơn web chỉ là nguồn nhỏ |
| **SĐT khách dùng chung từ sổ khách**: sửa số thì các đơn cũ hiện số mới. Chỉ giữ số dự phòng khi xoá khách khỏi sổ; không tách số riêng cho mỗi đơn | 13/11/2026 | Shop muốn sửa một lần, không phải sửa từng đơn |
| Sửa web khách thì **sửa admin cùng lúc** (và ngược lại) | 30/08/2026 | Đã 2 lần lệch nhau sinh lỗi |
| **Không quản lý tồn kho / giá vốn**, chỉ ghi Sổ chi phí theo dòng tiền | trước 09/2026 | Quá phức tạp cho 2 người bán thời gian |
| Doanh thu tính theo **ngày giao**, mốc ghi nhận là "Giao thành công" | trước 09/2026 | Khớp với lúc thật sự nhận tiền |
| **Cọc không bắt buộc, không có chip gợi ý 30% / 50%**, shop tự gõ số tiền. Không có nút "đã hoàn cọc" | 08/10/2026 | Mỗi đơn mỗi khác. Đơn huỷ thì trả tiền lại, đã không tính doanh thu |
| Trạng thái **thanh toán tách riêng** trạng thái đơn (Chưa / Đã cọc / Đã thanh toán), mã QR qua VietQR, shop tự bấm "Đã nhận tiền" | 08/10/2026 | Tự nhận biết tiền về (SePay/Casso) để sau, khi thật cần |
| Báo cáo là **tab riêng**, ít chữ, giải thích để sau nút (i) | 11/10/2026 | "Nhìn phát là rõ vấn đề" |
| **Bỏ tab Tổng quan**: admin mở vào Đơn hàng, việc gấp (trễ hẹn, đơn mới, chưa sao lưu) thành dải nhắc ở đầu Đơn hàng; Công cụ dời xuống cuối Báo cáo (24/12/2026 thành mục riêng, dòng dưới) | 06/11/2026 | Trang cũ chỉ chép lại Lịch giao + Báo cáo, "vào không biết để làm gì". Đã thử 3 hướng (Việc cần làm / Nhịp tuần / Bỏ), chọn Bỏ |
| **Công cụ là mục riêng** trong menu (cuối danh sách, biểu tượng cờ lê): sao lưu, bảo mật tài khoản, tạo ảnh nhỏ. Không nằm cuối Báo cáo nữa | 24/12/2026 | Shop thấy công cụ nên tách biệt khỏi số liệu báo cáo |
| **Menu admin chia 3 nhóm**: *Bán hàng* (Đơn hàng, Lịch giao, Khách hàng) · *Sổ sách* (Sổ chi phí, Báo cáo) · *Trang web* (Sản phẩm, Bộ sưu tập, Khoảnh khắc, Đánh giá, Cài đặt web), Công cụ tách riêng cuối menu. Tab Liên hệ đổi tên **Cài đặt web** và gom thêm nút **Xem website** (góc trên) + **Nhật ký cập nhật** (phần cuối); menu bỏ 2 mục này | 24/12/2026 | Shop thấy tính năng để lộn xộn. Xem web và nhật ký đều là việc của trang web nên nằm cùng chỗ cài đặt web (từng tính để ở Công cụ — đổi sang đó cũng dễ) |
| **Menu trên điện thoại: nền phía sau là kính mờ sáng màu kem** (không tối như trước), menu cùng màu kem với thanh trên → mở menu thì dải giờ / pin trên cùng của iPhone liền màu với menu, hết "mép". Các hộp khác vẫn nền tối | 24/12/2026 | iPhone không cho app web vẽ lên dải giờ / pin, tự tô dải bằng 1 màu. Shop chọn cách B (so với "menu mở dưới thanh tên shop"): "nhiều app đang dùng, trông liền mạch hơn" |
| **Chữ các mục menu đậm hơn** (xanh xám đậm), rõ hơn chữ tên nhóm Bán hàng / Sổ sách / Trang web; Đăng xuất vẫn nhạt | 24/12/2026 | Shop thấy "các mục chính hơi chìm" — chữ mục cũ còn nhạt hơn chữ tên nhóm |
| **Tên nhóm menu nằm trong khối nhạt chạy hết chiều ngang menu**, cỡ chữ giữ nguyên | 24/12/2026 | Shop: chữ nhỏ khó nhìn trên điện thoại nhưng không muốn tăng cỡ chữ. Đã xem 2 kiểu (viên ôm chữ / khối hết ngang), chọn khối hết ngang |
| Admin **"Nội dung nổi"**: menu bên trên nền kem đậm, phần làm việc là 1 tấm sáng bo góc | 06/11/2026 | Menu cùng màu nội dung thì không biết đâu là menu. Đã thử Menu trắng / xanh rêu / nội dung nổi |
| **Nguồn khách** chọn bằng chip (Facebook / Instagram / Zalo / Web / Giới thiệu / Khác) | 11/10/2026 | |
| **Chế độ trưng bày**: công tắc "Đặt hàng trên web" (admin → Cài đặt web → Đặt hàng & tiền). Tắt = web chỉ để xem mẫu, nút trên thẻ mẫu kiểu nút nhắn màu Zalo, bấm ra bảng Zalo / Messenger / Instagram / Threads / Gọi (khách đặt đa kênh); nút trên thẻ ghi "Liên hệ"; không ô nhập nào; database chặn đơn từ web; tắt Clarity. Giá vẫn hiện. Form đặt hoa giữ lại (có ô tick đồng ý điều khoản dữ liệu) cho lúc mở lại | 21/12/2026 | Tạm không làm thủ tục thông báo website bán hàng (Luật TMĐT 2025) + bớt thu dữ liệu khách (Luật Bảo vệ dữ liệu cá nhân 2025). Thử 3 kiểu, chọn dáng nút kiểu A + bảng kiểu B |
| Trang Chính sách có mục **Bảo vệ dữ liệu cá nhân**: KHÔNG nhắc tên công cụ / thương hiệu, KHÔNG ghi mốc lưu cố định (chỉ "trong thời gian cần, khách yêu cầu là xoá"). Chưa xoá email khách cũ | 21/12/2026 | Shop không muốn nêu tên công cụ; đã dừng thu dữ liệu nên chưa cần mốc lưu |
| Admin **cài được như app** (biểu tượng bông hoa nền xanh): app không lưu bản cũ, luôn lấy admin mới nhất; để chạy nền quá 30 phút thì tự tải lại khi mở (trừ lúc đang mở form) | 23/12/2026 | App không có nút tải lại như trình duyệt |
| Hoãn: nhập đơn bằng giọng nói | 28/06/2026 | Để sau. Nếu làm thì làm kiểu "mic cho từng ô", miễn phí |
| Hoãn: tối ưu cho >1.000 đơn ở Lịch giao | 07/10/2026 | Làm khi shop có khoảng 600 đơn (tab Báo cáo đã tự xử lý) |
| Không làm nút "AI tự viết mô tả mẫu" trong admin | 24/09/2026 | Cần khoá AI trả phí, mà khoá đặt trong trình duyệt là lộ. Nhờ Claude viết theo đợt |

## Giao diện

| Quyết định | Ngày |
|---|---|
| Phong cách **tối giản**; biểu tượng nét mảnh, **không dùng emoji trong nút / menu** (emoji shop đặt cho BST/album là nội dung, vẫn giữ) | 23/09/2026 |
| Biểu tượng đổi sang **Hai tông** (Phosphor duotone) cho cả web lẫn admin; dấu thao tác (＋ − ✕ ✓, mũi tên, ☰) giữ nét trơn vì lớp nền vuông trên nút xanh "trông kì". Đã so: nét mảnh cũ / Tròn mềm / Đặc / Hai tông | 07/11/2026 |
| Web khách **màu "Vườn kem" như admin** (nền kem, thẻ trắng nổi, tiêu đề xanh rêu). Bố cục **phương án A "Làm gọn"**: giữ bố cục cũ, chỉ bỏ trùng; đã xem B "Mở là thấy hoa" (danh sách mẫu ngay trang chủ, lọc giá) nhưng chưa cần đổi | 07/11/2026 |
| Bỏ mục **"Tại sao chọn chúng tôi"** ở trang chủ (lặp 3 cam kết dưới ảnh đầu trang) | 07/11/2026 |
| **Logo chữ 2 tầng** như admin, bỏ bông hoa 🌸 ở thanh menu + chân trang (favicon vẫn hoa). Có logo thật thì tính tiếp | 07/11/2026 |
| **Thanh tab dưới kiểu app Facebook**: viên bo tròn nổi giữa đáy, chỉ biểu tượng, mục đang xem có nền nhạt — cả web khách lẫn admin. Admin 5 mục: Đơn hàng · Lịch giao · Sản phẩm · Chi phí · Menu. ☰ web điện thoại chỉ còn Câu chuyện + Chính sách. Có **viên nền trượt** sang mục mới khi chuyển (shop xin, tối 07/11) | 07/11/2026 |
| Chuyển động theo skill Emil: hiện dần nhanh + ngắn, nút lún 97% mọi máy, form đặt hoa điện thoại trượt cả tấm từ đáy. "Wao" lấy 3: ảnh hiện từ nhoè sang nét, trang chủ chào khách lần đầu, cánh hoa rơi khi đặt xong — **bỏ ảnh bay sang trang chi tiết** | 07/11/2026 |
| Admin Đơn hàng trên điện thoại: lọc trạng thái + thanh toán bằng **nút "Lọc" + bảng trượt** (phương án 3), nút và chip **co giãn lấp đầy hàng**. Đã so: 1 hàng vuốt / 2 hàng có nhãn / nút Lọc | 07/11/2026 |
| Chuyển mục ở thanh tab dưới: **nội dung trượt cùng hướng viên** (sang phải vào từ phải, sang trái vào từ trái) — web + admin; bấm Menu viên cũng chạy sang. Shop hỏi "có nhiều hiệu ứng quá không" → giữ đủ, chỉ rút ngắn thứ gặp liên tục: ảnh nhoè→nét (0,9→0,55 giây) và đổi tab admin (nội dung 0,2 giây / 24px, viên 0,28 giây) | 07/11/2026 |
| Form **Chi phí**: Số lượng × Đơn giá **hiện sẵn**, số lượng mặc định 1 với nút −/+ (bỏ mục gấp phải bấm mở) | 07/11/2026 |
| Ảnh trang chi tiết **vuốt tay được, không tự chuyển** (trước tự nhảy 5 giây). Shop bảo "sửa luôn" nhưng chưa chọn giữa "bỏ hẳn" và "dừng khi chạm" → tạm bỏ hẳn | 07/11/2026 |
| Không dùng ô chọn ngày/tháng mặc định của trình duyệt, không dùng hộp `alert` / `prompt`, mà dùng lịch tự vẽ, bảng trượt từ dưới lên | từ 09/2026 |
| Web **thuần Việt**: trang ảnh tên "Khoảnh khắc" (không "Gallery"), không viết "danh mục" | 23/09/2026 |
| Font phương án **B "dịu mắt"**: Nunito (tiêu đề) + Be Vietnam Pro (nội dung); admin dùng Be Vietnam Pro | 24/09/2026 |
| Trang chủ: **1 ảnh to** đầu trang; web khách có **thanh tab dưới đáy** trên điện thoại | 23/09/2026 |
| Bộ sưu tập trang chủ: **1 hàng ngang tự trôi chậm** (20px/giây), rê chuột chỉ chậm lại chứ **không dừng**; mép mờ 2 bên giữ 30px (đã thử 12px, shop bỏ) | 05–08/10/2026 |
| Giờ giao chọn bằng **bánh xe cuộn giờ \| phút** (kiểu A), đủ 24 giờ 0h–23h (11/11/2026, trước là 8h–21h), phút bước 5. Theo giờ, **không theo buổi** | 23–26/09/2026 |
| Khoảnh khắc trong admin theo **album** (phương án B) | 23/09/2026 |
| Tab Sản phẩm admin: **danh sách gọn** (phương án A). Form sửa mẫu **kiểu C** (xếp giống trang chi tiết web) | 24/09 + 02/10/2026 |
| Tab Khách hàng: **danh bạ gọn** (phương án A) | 24/09/2026 |
| Lọc ngày: bấm 1 ngày = xem ngày đó, bấm thêm ngày nữa = cả khoảng, **không** có nút chọn kiểu | 07/10/2026 |
| "Phù hợp tặng…" + dòng riêng từng mẫu: giữ trên web, chưa có ô sửa (cách "a") | 02/10/2026 |
| Sổ chi phí **kiểu B**: thanh kỳ giống Báo cáo (chip Tuần này · Tháng này · Tháng trước), danh sách **chia theo ngày** (đầu mỗi ngày ghi số khoản + tổng tiền), bấm 1 khoản = sửa, nút Xoá nằm trong form sửa. Đã so: Hiện tại / A (gọn, không chia ngày) / B | 22/12/2026 |
| **"Tuần" = thứ Hai → Chủ nhật** của tuần hiện tại (chip "Tuần này" ở Sổ chi phí + Báo cáo, thay "7 ngày" gần nhất) | 22/12/2026 |
| **Không có chip "Tất cả"** ở hàng chip lọc nào (Đơn hàng, Sổ chi phí, Nguyên liệu, Khách hàng, Sản phẩm): không chọn = tất cả, đang chọn thì có nút ✕ đầu hàng; tổng số ghi trong chữ mờ ô tìm | 21/10 + 22/12/2026 |
| Tên **nguyên liệu tự viết hoa chữ đầu** khi thêm mới ("cành thông" → "Cành thông") | 22/12/2026 |
| **"Hay mua"** trong form chi phí lấy theo **30 ngày gần nhất** (không theo kỳ đang xem) | 23/12/2026 |
| Bảng **Nguyên liệu dạng ô chia theo loại** (danh sách dọc "khó nhìn bao quát"); form chi phí **gợi ý 6 món ngay dưới ô Mặt hàng** theo loại đang chọn | 27/12/2026 |

## Nội dung

| Quyết định | Ngày |
|---|---|
| Mô tả mẫu hoa theo **khuôn "tạp chí"**: “Biệt danh” / thành phần cách bằng · / 3 chữ khoá — / "Phù hợp tặng …" | 24/09/2026 |
| Dùng **tên gọi hoa của shop**: cẩm chướng = **"phăng"** (phăng đơn / phăng chùm), cỏ lăn tăn / "tua tua" = **"cỏ suối"**, bông trắng nhuỵ vàng = **"hoa khô"** | 07–09/10/2026 |
| Trang **Câu chuyện** (cắm chéo gốc): **lời văn do shop tự viết**, giọng kể chuyện mềm ("hai đứa"). Chỉ được chỉnh bố cục, không sửa chữ | 07/10/2026 |
| "Thông tin chung" dưới mọi mẫu (COD, ảnh duyệt, theo size, tặng túi + thiệp) sửa ở admin, không ghi cứng | 02/10/2026 |
| Shop **KHÔNG còn giao miễn phí**: web không ghi "miễn phí" giao hàng ở đâu cả (trang chủ ghi "giao tận nơi"). Phí ngoại thành để "liên hệ báo phí", **không ghi số cụ thể** | 24/12/2026 |
| **Hoa cưới chỉ nhận người quen** → không quảng cáo hoa cưới (hay hoa để bàn) trên web | 24/12/2026 |
| Admin **Sản phẩm + Khoảnh khắc làm gọn** (giữ bố cục danh sách, shop duyệt bản so sánh, "làm luôn cả 2 đợt"): mẫu theo mùa **tắt "Hiện trên web"** thay vì xoá; ảnh Khoảnh khắc **gắn được mẫu hoa** (khách bấm "Xem mẫu"); xoá ảnh Khoảnh khắc **không xoá file** đang dùng ở mẫu hoa / bìa BST | 25/12/2026 |

## Cách làm việc với Claude

- Claude **chỉ đẩy lên mạng khi được bảo rõ** ("push đi"). Chọn phương án hay nói "làm đi" chưa phải lệnh push. *(24/09/2026)*
- Làm xong: chạy kiểm tra → **mở sẵn trình duyệt** đúng màn hình cho shop xem (không chỉ dán link) → chờ duyệt.
- Cần shop thử lại / mô tả lỗi → mở sẵn đúng màn đó **trước** rồi mới hỏi. *(09/10/2026)*
- **Chỉ sửa đúng phần được nhờ**; muốn đổi thêm chỗ khác thì hỏi trước. Bản xem thử dựng trên admin thật, phần khác giữ y nguyên. *(07/10/2026)*
- Shop gõ tiếng Việt bằng **Unikey/EVKey**: ô nhập nào tự xử lý phím phải thử với bộ gõ (đã từng mất dữ liệu vì phím xoá). *(03/10/2026)*
- Shop báo "đã chạy SQL" là tin luôn, không hỏi lại. Mỗi lần đưa lên mạng thì soạn sẵn câu nhật ký cập nhật cho shop dán.
