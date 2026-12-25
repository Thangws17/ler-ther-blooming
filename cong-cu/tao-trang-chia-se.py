#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Tạo TRANG CHIA SẺ cho từng mẫu hoa + sơ đồ trang cho Google (24/12/2026).

Vì sao cần: gửi link 1 mẫu (chi-tiet?id=65) qua Zalo / Facebook thì khung xem trước chỉ hiện ảnh + chữ CHUNG của shop —
2 nơi đó không chạy JS, chỉ đọc vài thẻ cố định ở đầu trang, mà trang mẫu nào cũng mang cùng mấy thẻ đó. Công cụ này tạo
cho mỗi mẫu 1 trang nhỏ  mau/<id>.html  mang đúng tên, giá, ảnh của mẫu; người mở link được chuyển ngay sang trang mẫu thật.
Link gửi khách:  https://lertherblooming.vn/mau/<id>  (nút "Gửi cho bạn" ở trang mẫu + nút chép link trong admin).

Làm gì, theo thứ tự:
  1. Đọc danh sách mẫu từ Supabase bằng khoá CÔNG KHAI (chỉ đọc — y như web khách).
  2. Mỗi mẫu: ảnh xem trước JPEG 1200×630  mau/anh/<id>-<mã>.jpg  (Facebook chỉ chắc chắn đọc JPEG / PNG / GIF, Zalo không nói
     rõ — mà 49/55 ảnh mẫu của shop là WebP). Ảnh hoa nằm giữa, nền là chính ảnh đó làm mờ: khung ngang hay vuông cắt giữa
     vẫn thấy trọn bó hoa. <mã> = vân tay link ảnh gốc → ảnh đã có thì GIỮ (không tải lại), shop đổi ảnh thì ra tên mới
     (Zalo / Facebook không dùng nhầm ảnh cũ đã nhớ).
  3. Viết trang  mau/<id>.html  (chỉ ghi khi nội dung đổi).
  4. Xoá trang + ảnh của mẫu đã xoá (link cũ vẫn chạy: 404.html chuyển /mau/<id> sang trang mẫu → "Sản phẩm không tồn tại").
  5. Viết lại  sitemap.xml : 6 trang chính + trang của từng mẫu (chi-tiet?id=…) — trừ mẫu shop đang ẩn khỏi web (ids_so_do).

Chạy tay:  python cong-cu/tao-trang-chia-se.py        (cần Pillow:  pip install pillow)
GitHub tự chạy mỗi sáng 5 giờ + mỗi khi sửa file này: .github/workflows/trang-chia-se.yml (lưu thay đổi rồi nhờ GitHub dựng
lại web — commit của GitHub tự động KHÔNG tự làm web cập nhật).
An toàn: đọc lỗi mạng / danh sách rỗng → DỪNG, không xoá gì (thà để trang cũ còn hơn xoá sạch vì mạng chập chờn).

ĐỪNG sửa tay các file trong mau/ và sitemap.xml — lần chạy sau ghi đè.
"""

import hashlib
import html
import io
import json
import re
import sys
import urllib.request
from pathlib import Path

GOC = 'https://oijcwborkebjpavzyisl.supabase.co'
KHOA = 'sb_publishable_vDRAF-LBS3nOpw1GHBchvw_xYuMfdqP'   # khoá CÔNG KHAI, chỉ đọc — GIỐNG js/main.js (test-web-khach so khớp)
WEB = 'https://lertherblooming.vn/'
GOC_REPO = Path(__file__).resolve().parent.parent
MAU = GOC_REPO / 'mau'
ANH = MAU / 'anh'
ANH_CHUNG = GOC + '/storage/v1/object/public/images/site/anh-chia-se.jpg'   # ảnh chia sẻ chung (giỏ hoa hồng) — khi tạo ảnh lỗi
KHUNG = (1200, 630)   # khổ ảnh xem trước Facebook / Zalo khuyên dùng
TEN_MAY = 'ler-ther-blooming (tao-trang-chia-se)'
# (đường dẫn, độ ưu tiên, bao lâu đổi 1 lần) — 6 trang chính, giữ đúng như sitemap.xml cũ
TRANG_CHINH = [('', '1.0', 'weekly'), ('san-pham', '0.9', 'weekly'), ('khoanh-khac', '0.8', 'weekly'),
               ('cau-chuyen', '0.6', 'monthly'), ('lien-he', '0.7', 'monthly'), ('chinh-sach', '0.5', 'monthly')]


def tai(url, cho=30):
    req = urllib.request.Request(url, headers={'User-Agent': TEN_MAY})
    with urllib.request.urlopen(req, timeout=cho) as r:
        return r.read()


# ── Giá + mô tả: BẢN PYTHON của hienGia() / tachCaption() ở js/dungchung.js — sửa luật bên đó thì sửa cả ở đây ──
def _cham(n):
    return f'{n:,}'.replace(',', '.')


def hien_gia(raw):
    s = str(raw if raw is not None else '').strip()
    if re.fullmatch(r'[0-9.,\s]+(đ|d|vnđ|vnd)?', s, re.I):            # chỉ là MỘT số tiền
        so = re.sub(r'[^0-9]', '', s)
        n = int(so) if so else 0
        return _cham(n) + 'đ' if n >= 1000 else s
    # Có chữ: chấm hàng nghìn + "đ" cho số tiền (số trần ≥ 4 chữ số, hoặc đã chia nhóm 3 bằng . / ,), không bắt đầu bằng 0 (SĐT)
    return re.sub(r'(^|[^0-9.,])([1-9][0-9]{0,2}(?:[.,][0-9]{3})+|[1-9][0-9]{3,})(?![0-9.,a-zA-Z])(\s*(?:vnđ|đ))?',
                  lambda m: m.group(1) + _cham(int(re.sub(r'[.,]', '', m.group(2)))) + 'đ', s, flags=re.I)


def tach_caption(desc):
    dong = [x.strip() for x in str(desc or '').split('\n') if x.strip()]
    m = re.match(r'^[“"](.+)[”"]$', dong[0]) if dong else None
    if not m:
        return None
    kq = {'biet_danh': m.group(1).strip(), 'thanh_phan': [], 'chu_khoa': ''}
    da_co_khoa = False
    for d in dong[1:]:
        if not kq['thanh_phan'] and '·' in d:
            kq['thanh_phan'] = [x.strip() for x in d.split('·') if x.strip()]
        elif not da_co_khoa and '—' in d:
            kq['chu_khoa'], da_co_khoa = d, True
    return kq


def gon(chu, toi_da=180):
    """Zalo / Facebook chỉ hiện ~2 dòng mô tả → cắt ở khoảng trắng gần nhất, thêm dấu …"""
    if len(chu) <= toi_da:
        return chu
    cat = chu[:toi_da - 1]
    if ' ' in cat:
        cat = cat[:cat.rfind(' ')]
    return cat.rstrip(' ,·—') + '…'


def mo_ta(p):
    cap = tach_caption(p.get('description'))
    if cap:
        phan = [f'“{cap["biet_danh"]}”', ', '.join(cap['thanh_phan']), cap['chu_khoa']]
        return gon(' · '.join(x for x in phan if x))
    chu = re.sub(r'\s*\n\s*', ' · ', str(p.get('description') or '').strip())
    return gon(chu) or 'Xem ảnh, giá và đặt mẫu hoa này tại Ler & Ther Blooming.'


def anh_goc(p):
    ds = p.get('images') or []
    return (ds[0] if ds else '') or p.get('image') or ''


# ── Ảnh xem trước 1200×630 ──
def ten_anh(pid, url):
    return f'{pid}-{hashlib.sha1(url.encode("utf-8")).hexdigest()[:10]}.jpg'


def tao_anh(url, dich):
    from PIL import Image, ImageFilter, ImageOps
    W, H = KHUNG
    with Image.open(io.BytesIO(tai(url, 60))) as goc:
        im = ImageOps.exif_transpose(goc).convert('RGB')
    # Nền: ảnh phủ kín khung → thu nhỏ, làm mờ, phóng lại (mờ mạnh mà nhanh) → pha 35% màu kem của web cho ảnh chính nổi lên
    nen = ImageOps.fit(im, (W, H), Image.Resampling.LANCZOS)
    nen = nen.resize((W // 10, H // 10), Image.Resampling.BILINEAR).filter(ImageFilter.GaussianBlur(3))
    nen = nen.resize((W, H), Image.Resampling.BILINEAR)
    nen = Image.blend(nen, Image.new('RGB', (W, H), (248, 245, 238)), 0.35)
    # Ảnh chính: NGUYÊN ảnh (không cắt), cao vừa khung, đặt giữa
    chinh = ImageOps.contain(im, (W, H), Image.Resampling.LANCZOS)
    nen.paste(chinh, ((W - chinh.width) // 2, (H - chinh.height) // 2))
    tam = dich.with_suffix('.tam')
    nen.save(tam, 'JPEG', quality=84, optimize=True, progressive=True)
    tam.replace(dich)   # ghi xong mới đổi tên → lỡ dừng giữa chừng không để lại ảnh hỏng


# ── Trang chia sẻ ──
def trang_html(p, anh, rong_cao):
    pid = int(p['id'])
    ten = str(p.get('name') or '').strip() or 'Mẫu hoa'
    gia = hien_gia(p.get('price'))
    tieu_de = f'{ten} — {gia}' if gia else ten
    e = lambda x: html.escape(str(x), quote=True)
    khung = ''
    if rong_cao:
        khung = (f'\n<meta property="og:image:type" content="image/jpeg">'
                 f'\n<meta property="og:image:width" content="{rong_cao[0]}">'
                 f'\n<meta property="og:image:height" content="{rong_cao[1]}">')
    return f'''<!doctype html>
<html lang="vi">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<!-- Trang CHIA SẺ của 1 mẫu hoa — cong-cu/tao-trang-chia-se.py tự tạo (GitHub chạy mỗi sáng). ĐỪNG SỬA TAY.
     Zalo / Facebook không chạy JS, chỉ đọc các thẻ og: dưới đây → link gửi đi hiện đúng ảnh, tên, giá. Người mở link được
     chuyển ngay sang trang mẫu thật. Không cho Google đưa trang này lên kết quả tìm (Google tìm thấy trang mẫu thật). -->
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
<title>{e(tieu_de)} · Ler &amp; Ther Blooming</title>
<meta name="robots" content="noindex">
<meta name="description" content="{e(mo_ta(p))}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Ler &amp; Ther Blooming">
<meta property="og:locale" content="vi_VN">
<meta property="og:url" content="{WEB}mau/{pid}">
<meta property="og:title" content="{e(tieu_de)}">
<meta property="og:description" content="{e(mo_ta(p))}">
<meta property="og:image" content="{e(anh)}">{khung}
<meta property="og:image:alt" content="{e(ten)}">
<meta name="twitter:card" content="summary_large_image">
<script>location.replace('../chi-tiet?id={pid}' + (location.search ? '&' + location.search.slice(1) : '') + location.hash)</script>
</head>
<body style="font-family:sans-serif;text-align:center;padding:40px;color:#2E7D32">
<p><a href="../chi-tiet?id={pid}">Xem mẫu {e(ten)}</a></p>
</body>
</html>
'''


def so_do_trang(ids):
    dong = ['<?xml version="1.0" encoding="UTF-8"?>',
            '<!-- Tự tạo bởi cong-cu/tao-trang-chia-se.py (GitHub chạy mỗi sáng) — ĐỪNG SỬA TAY, lần chạy sau ghi đè.',
            '     6 trang chính + trang từng mẫu hoa (chi-tiet?id=…). -->',
            '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
    for duong, uu_tien, doi in TRANG_CHINH:
        dong.append(f'  <url><loc>{WEB}{duong}</loc><changefreq>{doi}</changefreq><priority>{uu_tien}</priority></url>')
    for pid in ids:
        dong.append(f'  <url><loc>{WEB}chi-tiet?id={pid}</loc><changefreq>monthly</changefreq><priority>0.7</priority></url>')
    dong.append('</urlset>')
    return '\n'.join(dong) + '\n'


def ids_so_do(sp):
    """Mẫu đưa vào sitemap.xml cho Google: bỏ mẫu shop tắt "Hiện trên web" (cột an_khoi_web, SQL 43 — 25/12/2026). Trang
    chia sẻ mau/<id> của mẫu ẩn VẪN tạo (link cũ đã gửi khách vẫn mở được), chỉ không mời Google ghé. Mới nhất trước."""
    return sorted({int(p['id']) for p in sp if p.get('an_khoi_web') is not True}, reverse=True)


def ghi_neu_khac(duong, chu):
    if duong.exists() and duong.read_text(encoding='utf-8') == chu:
        return False
    duong.write_text(chu, encoding='utf-8', newline='\n')
    return True


def chay():
    try:
        # select=* (không kê tên cột): cột mới (vd an_khoi_web của SQL 43) chưa có trên database cũng không làm hỏng lượt chạy
        sp = json.loads(tai(f'{GOC}/rest/v1/products?select=*&order=id.desc&apikey={KHOA}'))
    except Exception as loi:
        print(f'DỪNG: không đọc được danh sách mẫu ({loi}) — không đổi gì.')
        return 1
    sp = [p for p in sp if isinstance(p, dict) and str(p.get('id', '')).isdigit()]
    if not sp:
        print('DỪNG: danh sách mẫu trống — không xoá gì (lỡ mạng / database trục trặc).')
        return 1
    try:
        import PIL  # noqa: F401
        co_pil = True
    except ImportError:
        co_pil = False
        print('Chú ý: máy chưa có Pillow (pip install pillow) → mẫu chưa có ảnh JPEG sẽ dùng tạm ảnh gốc / ảnh chung.')

    MAU.mkdir(exist_ok=True)
    ANH.mkdir(exist_ok=True)
    giu_anh, moi_trang, moi_anh, loi_anh = set(), 0, 0, []
    for p in sp:
        pid, goc = int(p['id']), anh_goc(p)
        anh, khung = ANH_CHUNG, KHUNG   # ảnh chung cũng là 1200×630
        if goc.startswith(GOC + '/storage/'):
            ten = ten_anh(pid, goc)
            dich = ANH / ten
            if not dich.exists() and co_pil:
                try:
                    tao_anh(goc, dich)
                    moi_anh += 1
                except Exception as loi:
                    loi_anh.append(f'#{pid}: {loi}')
            if dich.exists():
                giu_anh.add(ten)
                anh = WEB + 'mau/anh/' + ten
            elif re.search(r'\.(jpe?g|png)$', goc.split('?')[0], re.I):
                anh, khung = goc, None   # chưa làm được JPEG → ảnh gốc (nếu là JPEG / PNG), không ghi khổ
        moi_trang += ghi_neu_khac(MAU / f'{pid}.html', trang_html(p, anh, khung))

    ids = {int(p['id']) for p in sp}
    xoa = [f for f in MAU.glob('*.html') if f.stem.isdigit() and int(f.stem) not in ids]
    xoa += [f for f in ANH.glob('*.jpg') if f.name not in giu_anh and co_pil]   # thiếu Pillow thì không dọn ảnh (không làm lại được)
    for f in xoa:
        f.unlink()
    so_do = ghi_neu_khac(GOC_REPO / 'sitemap.xml', so_do_trang(ids_so_do(sp)))

    print(f'{len(sp)} mẫu: {moi_trang} trang mới / đổi, {moi_anh} ảnh mới, xoá {len(xoa)} file cũ'
          f'{", sơ đồ trang đổi" if so_do else ""}.')
    for x in loi_anh:
        print('  Lỗi tạo ảnh (dùng tạm ảnh khác):', x)
    return 0


if __name__ == '__main__':
    try:
        sys.stdout.reconfigure(encoding='utf-8')   # cửa sổ lệnh Windows in được tiếng Việt
    except Exception:
        pass
    sys.exit(chay())
