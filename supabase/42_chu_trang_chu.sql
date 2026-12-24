-- ════════════════════════════════════════════════════════════════
--  42. Chữ đầu trang chủ do shop tự sửa (24/12/2026)
--  Chạy được nhiều lần, chạy lại không hỏng gì (idempotent).
-- ════════════════════════════════════════════════════════════════
--
--  Trước đây 2 thứ này ghi cứng trong code (index.html), muốn đổi chữ phải nhờ người sửa code:
--    · hero_mo_ta — dòng chữ nhỏ nằm trên ảnh lớn, ngay dưới câu "Gửi yêu thương qua từng bông hoa"
--    · cam_ket    — 3 ô cam kết ngay dưới ảnh lớn: 3 dòng = 3 ô (dòng 1 = ô trái…). Dòng trống = ô đó dùng chữ mặc định
--  Giờ shop sửa ở admin → Cài đặt web → Ảnh & thông báo → "Chữ đầu trang chủ". Lưu ở bảng cài đặt `contact`
--  (bảng này vốn cho khách đọc công khai — mấy dòng này đằng nào cũng hiện trên web; chỉ quản trị mới sửa được).
--
--  AN TOÀN: chỉ thêm 2 cột chữ + điền sẵn đúng chữ đang hiện trên web. Không đổi dữ liệu nào khác.

alter table contact add column if not exists hero_mo_ta text;
alter table contact add column if not exists cam_ket text;

-- Lần đầu: điền sẵn đúng chữ trang chủ đang hiện (GIỐNG chữ viết sẵn trong index.html — test-admin-giao-dien so khớp),
-- mở admin là thấy chữ hiện tại để sửa. Đã có chữ (kể cả shop cố ý xoá trống) thì để nguyên.
update contact
   set hero_mo_ta = 'Mỗi bó hoa được chọn và cắm thủ công trong ngày — giao tận nơi, gửi ảnh duyệt trước khi giao.'
 where id = 1 and hero_mo_ta is null;

update contact
   set cam_ket = E'Giao tận nơi tại Hà Nội\nDuyệt ảnh trước khi giao\nCOD hoặc chuyển khoản'
 where id = 1 and cam_ket is null;

-- Kiểm tra: phải ra 1 dòng — cột 1 là câu trên ảnh lớn, cột 2 là 3 dòng chữ của 3 ô cam kết
select hero_mo_ta, cam_ket from contact where id = 1;
