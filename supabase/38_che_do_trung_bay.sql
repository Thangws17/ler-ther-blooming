-- 38 · Chế độ trưng bày: tắt / bật đặt hàng trên web — 21/12/2026
--
-- VÌ SAO: shop muốn tạm dừng nhận đơn trên web (web chỉ để khách xem mẫu, không thu tên / SĐT / địa chỉ nữa) —
-- liên quan khai báo website thương mại điện tử (Luật TMĐT 2025) và Luật Bảo vệ dữ liệu cá nhân 2025.
-- Công tắc nằm ở admin → tab Liên hệ. Web khách đọc công tắc để thay form đặt hoa bằng bảng "nhắn shop".
--
-- Chỉ ẩn nút trên web thì CHƯA đủ: người rành kỹ thuật vẫn gửi thẳng đơn vào database (gọi hàm place_order).
-- Nên file này thêm 1 CHỐT ở database: khi công tắc đang TẮT, mọi đơn thêm vào mà người gửi KHÔNG phải tài khoản
-- quản trị → bị từ chối (lỗi TAM_NGUNG_DAT_HANG). Admin lên đơn vẫn bình thường.
-- Chốt đặt trên bảng orders (trigger) nên KHÔNG phải sửa hàm place_order ở file 15 / 35.
--
-- AN TOÀN: chỉ thêm 1 cột (mặc định = đang bán như cũ) + 1 chốt. Không đổi dữ liệu. Chạy lại nhiều lần không sao.
-- Cần file 24 (hàm la_quan_tri) đã chạy trước.

-- 1) Công tắc: true = web nhận đặt hàng (như cũ) · false = chế độ trưng bày
alter table contact add column if not exists dat_hang_web boolean not null default true;

-- 2) Chốt ở database
create or replace function chan_don_khi_trung_bay() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if not coalesce((select dat_hang_web from contact where id = 1), true) and not public.la_quan_tri() then
    raise exception 'TAM_NGUNG_DAT_HANG: web đang tạm ngừng nhận đặt hàng';
  end if;
  return new;
end;
$$;

drop trigger if exists chan_don_khi_trung_bay on orders;
create trigger chan_don_khi_trung_bay before insert on orders
  for each row execute function chan_don_khi_trung_bay();

-- Kiểm: phải thấy 1 dòng "dat_hang_web | true" (hoặc false nếu đã gạt tắt) và 1 dòng tên chốt
select 'dat_hang_web' as cot, dat_hang_web::text as gia_tri from contact where id = 1
union all
select 'chot', tgname::text from pg_trigger where tgname = 'chan_don_khi_trung_bay';
