-- 40 · Xác thực 2 lớp: database cũng đòi mã 6 số — 23/12/2026
--
-- VÌ SAO: admin giờ hỏi thêm mã 6 số (lấy từ app trên điện thoại) sau mật khẩu — bật ở admin → Báo cáo → cuối trang
-- "Bảo mật tài khoản" → Bật 2 lớp. Nhưng nếu chỉ màn hình admin hỏi mã thì kẻ có được mật khẩu vẫn gọi thẳng
-- database (bỏ qua màn hỏi mã) để xem đơn, đổi số tài khoản nhận tiền.
-- File này sửa hàm la_quan_tri() (file 24): tài khoản ĐÃ BẬT 2 lớp thì phiên đăng nhập phải QUA BƯỚC MÃ mới được
-- xem / sửa dữ liệu shop. Tài khoản CHƯA bật → y như cũ (chỉ cần mật khẩu).
-- Mọi luật "chi quan tri" (file 24), kho ảnh (27), hàm tạo đơn (15/35), chốt trưng bày (38)… đều hỏi hàm này
-- → tất cả khoá theo, không phải sửa từng chỗ.
--
-- AN TOÀN: chỉ thay 1 hàm + thêm 1 hàm nhỏ để admin biết file này đã chạy. Không đổi dữ liệu. Chạy lại nhiều lần không sao.
-- Cần file 24 đã chạy trước.
--
-- ┌─ MẤT ĐIỆN THOẠI / XOÁ MẤT APP LẤY MÃ (không còn máy nào ra mã) ─────────────────────────────────────────────┐
-- │ Chạy câu dưới trong SQL Editor (thay đúng email đăng nhập admin) → đăng nhập lại bằng mật khẩu như cũ          │
-- │ → vào Báo cáo → Bảo mật tài khoản → bật 2 lớp lại với điện thoại mới.                                          │
-- │   delete from auth.mfa_factors                                                                                │
-- │   where user_id = (select id from auth.users where email = 'email_dang_nhap_admin@vi-du.com');                │
-- │ Ai vào được Supabase là gỡ được 2 lớp → tài khoản Supabase cũng phải bật 2 lớp (huong-dan/07-bao-mat-tai-khoan). │
-- └───────────────────────────────────────────────────────────────────────────────────────────────────────────────┘

-- 1) la_quan_tri(): có trong danh sách quản trị VÀ (đã qua bước mã HOẶC tài khoản chưa bật 2 lớp)
--    aal2 = phiên đã nhập đúng mã 6 số; aal1 = mới qua mật khẩu. Supabase ghi mức này trong "vé" đăng nhập (JWT).
create or replace function la_quan_tri() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from quan_tri where user_id = auth.uid())
     and (
       coalesce(auth.jwt() ->> 'aal', 'aal1') = 'aal2'
       or not exists (select 1 from auth.mfa_factors f
                      where f.user_id = auth.uid() and f.status = 'verified')
     )
$$;
grant execute on function la_quan_tri() to anon, authenticated;

-- 2) phien_2_lop(): admin hỏi khi mở — biết file này đã chạy chưa (chưa có hàm = chưa chạy → khung vàng đầu
--    Đơn hàng nhắc) + tình trạng của CHÍNH người đang đăng nhập. Không trả gì về người khác.
create or replace function phien_2_lop() returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'aal',      coalesce(auth.jwt() ->> 'aal', 'aal1'),
    'da_bat',   exists (select 1 from auth.mfa_factors f where f.user_id = auth.uid() and f.status = 'verified'),
    'quan_tri', la_quan_tri())
$$;
revoke all on function phien_2_lop() from public, anon;
grant execute on function phien_2_lop() to authenticated;

-- 3) KẾT QUẢ: mỗi tài khoản quản trị đã bật 2 lớp chưa (so_app_lay_ma = số lần quét mã QR đã xác nhận).
--    Chạy được câu này = database đọc được danh sách 2 lớp → hàm ở bước 1 chạy đúng.
select q.email,
       count(f.id) filter (where f.status = 'verified') as so_app_lay_ma,
       case when count(f.id) filter (where f.status = 'verified') > 0
            then 'đã bật — đăng nhập máy mới phải nhập mã'
            else 'chưa bật — chỉ cần mật khẩu' end as tinh_trang
from quan_tri q
left join auth.mfa_factors f on f.user_id = q.user_id
group by q.email
order by q.email;
