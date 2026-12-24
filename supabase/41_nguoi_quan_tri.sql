-- 41 · Người quản trị: mỗi người 1 tài khoản riêng (vd thêm tài khoản cho Ler), xem danh sách, gỡ, quên mật khẩu — 24/12/2026
--
-- VÌ SAO: trước đây 2 người dùng CHUNG 1 tài khoản đăng nhập trang quản lý. Mỗi người 1 tài khoản thì:
--   • mã 6 số (xác thực 2 lớp) nằm trên điện thoại của chính mình, không phải mượn máy người kia;
--   • "Đăng xuất mọi máy", "Đổi mật khẩu" chỉ đụng tài khoản của mình;
--   • lịch sử đổi tài khoản nhận tiền (tab Liên hệ) + mail cảnh báo ghi rõ AI đổi.
-- Hai tài khoản quyền NGANG NHAU: xem / sửa được mọi thứ như nhau. Nhớ tài khoản nào thì vào bằng tài khoản đó.
--
-- LÀM THEO THỨ TỰ (khoảng 3 phút):
--   1. Supabase → Authentication → Users → nút "Add user" → "Create new user"
--      → Email: email của Ler · Password: 1 mật khẩu TẠM (ít nhất 8 ký tự) · để nguyên dấu tick "Auto Confirm User"
--      → bấm "Create user".
--   2. Ở phần ① bên dưới, thay  email_cua_ler@vi-du.com  bằng đúng email vừa tạo (giữ 2 dấu nháy đơn ' ').
--   3. SQL Editor → New query → dán CẢ file này → Run.
--      Bảng kết quả = danh sách người quản trị: phải thấy cả email của bạn lẫn email của Ler.
--   4. Ler mở trang quản lý, đăng nhập bằng email + mật khẩu tạm → mục Công cụ → thẻ Bảo mật tài khoản:
--      bấm "Đổi mật khẩu" (đặt mật khẩu riêng) → rồi "Bật 2 lớp" bằng điện thoại của Ler.
--
-- Run báo lỗi đỏ? Đọc dòng lỗi: file tự nói thiếu bước nào (chưa thay email / chưa tạo tài khoản ở bước 1).
-- AN TOÀN: chỉ thêm 1 dòng vào danh sách quản trị (bảng quan_tri) + đánh dấu email đã xác nhận (lỡ bỏ tick "Auto Confirm"
-- ở bước 1 thì tài khoản không đăng nhập được). Không đụng đơn, khách hay dữ liệu nào khác. Chạy lại nhiều lần không sao.
-- Cần file 24 đã chạy trước. Dựng database mới từ đầu thì KHÔNG cần file này (file 24 tự thêm mọi tài khoản đang có).
-- Repo này công khai: đừng lưu email thật vào file rồi đưa lên GitHub — chỉ sửa email ngay trong SQL Editor. Lỡ bấm lưu
-- thì không sao (file chỉ đổi trên máy): trả dòng email về chữ mẫu trước lần đưa lên tới — bài kiểm test-xac-thuc sẽ HỎNG
-- nếu file này còn email nào không phải @vi-du.com, nên không lọt lên được.

-- ① Thêm người quản trị
do $$
declare
  v_email text := lower(trim('email_cua_ler@vi-du.com'));   -- ← THAY EMAIL Ở ĐÂY
  v_id    uuid;
begin
  if to_regclass('public.quan_tri') is null then
    raise exception 'Chưa có danh sách quản trị (bảng quan_tri) — chạy file 24_chi_quan_tri.sql trước rồi Run lại file này';
  end if;
  if v_email like '%@vi-du.com' then
    raise exception 'Chưa thay email: sửa dòng có chữ "THAY EMAIL Ở ĐÂY" thành email tài khoản vừa tạo rồi Run lại';
  end if;
  if v_email !~ '^[^@[:space:]]+@[^@[:space:]]+[.][a-z]{2,}$' then   -- không dùng dấu \ cho khỏi lệ thuộc cài đặt chuỗi
    raise exception 'Email chưa đúng dạng (thiếu @, thiếu dấu chấm hoặc có dấu cách): sửa dòng có chữ "THAY EMAIL Ở ĐÂY" rồi Run lại';
  end if;
  select id into v_id from auth.users where lower(email) = v_email;
  if v_id is null then
    raise exception 'Chưa có tài khoản đăng nhập nào là %: làm bước 1 (Authentication → Users → Add user) trước rồi Run lại', v_email;
  end if;
  begin   -- lỡ bỏ tick "Auto Confirm" ở bước 1 → xác nhận giúp. Không sửa được bảng đăng nhập thì thôi, vẫn thêm quản trị
    update auth.users set email_confirmed_at = now() where id = v_id and email_confirmed_at is null;
  exception when insufficient_privilege then
    raise notice 'Chưa tự xác nhận được email: Authentication → Users → bấm vào email này → Confirm';
  end;
  insert into quan_tri (user_id, email) values (v_id, v_email)
  on conflict (user_id) do update set email = excluded.email;
end $$;

-- ② KẾT QUẢ: danh sách người quản trị — đăng nhập được chưa, lần đăng nhập gần nhất, đã bật xác thực 2 lớp chưa
select q.email,
       case when u.id is null then 'tài khoản đã bị xoá ở Authentication → Users'
            when u.email_confirmed_at is null then 'chưa xác nhận email — chưa đăng nhập được'
            else 'đăng nhập được' end as tai_khoan,
       coalesce(to_char(u.last_sign_in_at at time zone 'Asia/Ho_Chi_Minh', 'HH24:MI DD/MM/YYYY'),
                'chưa đăng nhập lần nào') as lan_dang_nhap_gan_nhat,
       case when exists (select 1 from auth.mfa_factors f where f.user_id = q.user_id and f.status = 'verified')
            then 'đã bật' else 'chưa bật' end as xac_thuc_2_lop
from quan_tri q
left join auth.users u on u.id = q.user_id
order by q.created_at;

-- ③ KHI CẦN — mỗi câu dưới đây chạy RIÊNG: chép câu đó sang 1 query mới, bỏ 2 dấu gạch "--" đầu dòng, thay email → Run.
--
-- GỠ 1 người khỏi danh sách quản trị (vd không còn làm cùng): mất quyền xem / sửa ngay, kể cả máy đang mở sẵn.
-- Tài khoản đăng nhập vẫn còn ở Authentication → Users — xoá ở đó nếu không dùng nữa.
--   delete from quan_tri where lower(email) = lower('email_can_go@vi-du.com');
--
-- QUÊN MẬT KHẨU (trang quản lý chưa có nút "Quên mật khẩu"): người còn nhớ mật khẩu vào Supabase đặt mật khẩu TẠM cho
-- người quên → người quên đăng nhập bằng mật khẩu tạm → Công cụ → "Đổi mật khẩu" sang mật khẩu riêng.
-- Mất cả điện thoại lấy mã 6 số thì xem thêm khung "MẤT ĐIỆN THOẠI" ở đầu file 40.
--   update auth.users set encrypted_password = extensions.crypt('mat_khau_tam_moi', extensions.gen_salt('bf', 10))
--   where lower(email) = lower('email_quen_mat_khau@vi-du.com');
