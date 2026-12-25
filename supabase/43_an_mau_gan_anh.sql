-- ════════════════════════════════════════════════════════════════
--  43. Ẩn mẫu khỏi web + gắn mẫu hoa cho ảnh Khoảnh khắc (25/12/2026)
--  Chạy được nhiều lần, chạy lại không hỏng gì (idempotent).
-- ════════════════════════════════════════════════════════════════
--
--  Thêm 2 cột mới, không đổi dữ liệu nào đang có:
--
--    · products.an_khoi_web — công tắc "Hiện trên web" trong form Sản phẩm (admin). Tắt = mẫu tạm ẩn khỏi web khách
--      (danh sách, trang chủ, mẫu liên quan, số mẫu của bộ sưu tập) mà vẫn giữ nguyên ảnh, giá, mô tả cho lần sau —
--      khỏi phải xoá mẫu theo mùa. Mặc định false = mẫu nào cũng đang hiện như trước.
--
--    · gallery.product_id — "Mẫu hoa trong ảnh" (admin → Khoảnh khắc → bấm 1 ảnh). Khách phóng to ảnh trên web thấy tên,
--      giá mẫu + nút "Xem mẫu". Xoá mẫu hoa thì ảnh tự bỏ gắn (on delete set null), ảnh vẫn còn.
--
--  Chưa chạy file này: admin khoá 2 ô đó kèm lời nhắc tên file, web khách chạy y như cũ.
--  AN TOÀN: chỉ thêm cột. Luật bảo mật của 2 bảng (file 17 / 21 / 24) tự áp cho cột mới — khách chỉ đọc, quản trị mới sửa.

alter table products add column if not exists an_khoi_web boolean not null default false;

alter table gallery add column if not exists product_id bigint references products(id) on delete set null;
create index if not exists gallery_product_id_idx on gallery (product_id);

-- Kiểm tra: phải ra 2 dòng — an_khoi_web (boolean) và product_id (bigint)
select table_name, column_name, data_type
  from information_schema.columns
 where table_schema = 'public'
   and ((table_name = 'products' and column_name = 'an_khoi_web') or (table_name = 'gallery' and column_name = 'product_id'));
