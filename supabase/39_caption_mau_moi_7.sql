-- 39_caption_mau_moi_7.sql — Caption cho 5 mẫu mới #61–#65, viết 21/12/2026 (xem ảnh từng mẫu).
-- Cùng khuôn "tạp chí" với file 23/26/30/32/34/37: “Biệt danh” / thành phần cách bằng · / 3 chữ khoá — / Phù hợp tặng …
-- Dòng "Hoa có đặt theo size" không cần: đã là THÔNG TIN CHUNG (SQL 28).
-- Chạy lại bao nhiêu lần cũng được: chỉ ghi khi mô tả còn TRỐNG — shop tự viết rồi thì giữ nguyên.

-- #61 Bó hoa tri ân (hồng trắng, phăng xanh cốm, cẩm chướng lông xanh, đồng tiền trắng, sao xanh, hoa khô, lá măng, giấy trắng)
update products set description = E'“Lời cảm ơn trong trẻo”\nHồng trắng · phăng xanh cốm · cẩm chướng lông xanh · đồng tiền trắng · sao xanh · hoa khô · lá măng · giấy trắng · nơ trắng\nThanh khiết — tươi mát — trân trọng.\nPhù hợp tặng thầy cô, cấp trên, đối tác, lễ tri ân, tốt nghiệp, chia tay đồng nghiệp.'
  where id = 61 and coalesce(description, '') = '';

-- #62 Ly kép mix hồng kem dâu (ly kép hồng, hồng kem, hồng dâu, đồng tiền hồng, phi yến hồng, sao xanh, giấy đen, nơ hồng)
update products set description = E'“Dâu tây phủ kem”\nLy kép hồng · hồng kem · hồng dâu · đồng tiền hồng · phi yến hồng · sao xanh · hoa trắng điểm xuyết · giấy đen · nơ hồng\nNgọt ngào — sang trọng — nổi bật.\nPhù hợp tặng người yêu, vợ, sinh nhật, kỷ niệm, 8/3, 20/10.'
  where id = 62 and coalesce(description, '') = '';

-- #63 Phăng chùm trắng mix sao xanh (phăng chùm trắng, sao xanh, cỏ suối, giấy nhăn trắng, ruy băng xanh)
update products set description = E'“Mây trắng trời xanh”\nPhăng chùm trắng · sao xanh · cỏ suối · giấy nhăn trắng · ruy băng xanh\nTrong trẻo — nhẹ nhàng — thanh lịch.\nPhù hợp tặng bạn bè, người thương, tốt nghiệp, chúc mừng, thăm hỏi, lời xin lỗi.'
  where id = 63 and coalesce(description, '') = '';

-- #64 Mix tone pastel hồng trắng (hồng chùm hồng, phăng chùm hồng, phăng trắng, hoa khô, giấy ren trắng, ruy băng hồng)
update products set description = E'“Váy ren công chúa”\nHồng chùm hồng · phăng chùm hồng · phăng trắng · hoa khô · giấy ren trắng · ruy băng hồng\nBồng bềnh — nữ tính — ngọt ngào.\nPhù hợp tặng bạn gái, em gái, sinh nhật, kỷ niệm, 8/3, 20/10.'
  where id = 64 and coalesce(description, '') = '';

-- #65 Mẫu hoa đại dương (hồng xanh, phăng xanh, cúc tua vàng, hồng trắng, phăng đơn hồng, phi yến xanh, lan vũ nữ, giấy xanh navy, thiệp cài)
update products set description = E'“Sóng biển và nắng”\nHồng xanh · phăng xanh · cúc tua vàng · hồng trắng · phăng đơn hồng · phi yến xanh · lan vũ nữ · giấy xanh navy · thiệp cài\nCá tính — rực rỡ — tươi mới.\nPhù hợp tặng concert, thần tượng, tốt nghiệp, sinh nhật bạn bè, chúc mừng.'
  where id = 65 and coalesce(description, '') = '';

-- Kiểm tra: 5 dòng dưới đây phải có đủ 4 dòng mô tả (so_dong = 4)
select id, name, array_length(string_to_array(description, E'\n'), 1) as so_dong, left(description, 50) as mo_ta
from products where id between 61 and 65 order by id;
