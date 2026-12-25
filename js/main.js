/* ─── Ler & Ther Blooming — main.js ─────────────────────── */

const SUPABASE_URL = 'https://oijcwborkebjpavzyisl.supabase.co'
const SUPABASE_KEY = 'sb_publishable_vDRAF-LBS3nOpw1GHBchvw_xYuMfdqP'

// ─── Bộ đọc database NHẸ (08/10/2026) — thay thư viện Supabase ở web khách ───
// Web khách chỉ ĐỌC vài bảng công khai + gọi 1 hàm (place_order). Trước đây nạp cả thư viện Supabase
// (~200KB từ jsDelivr) và PHẢI chờ nó tải xong mới bắt đầu hỏi dữ liệu → khách mở web lần đầu bằng 4G
// thấy khung chờ lâu. Bản này nói chuyện thẳng với REST của Supabase, viết y như thư viện:
//   sb.from('bảng').select('*').eq(…).neq(…).in(…).order(…).limit(…).single() / .maybeSingle() → { data, error }
//   sb.rpc('hàm', { … }) → { data, error }
// Không bao giờ ném lỗi (mất mạng → error), y như thư viện. Admin VẪN dùng thư viện đầy đủ (đăng nhập, tải ảnh…).
// Khoá công khai đi trên ĐƯỜNG DẪN (?apikey=) thay vì phần đầu yêu cầu → lệnh đọc là "yêu cầu đơn giản",
// trình duyệt khỏi phải hỏi đường (preflight) thêm 1 lượt trước mỗi truy vấn.
// Trang test thay sb.from / sb.rpc bằng database giả y như trước (test/gia-lap-sb.js).
const DOC_CHO_TOI_DA = 15000   // ms — mạng treo thì báo lỗi (hiện nút Thử lại), khung chờ không quay mãi
function taoSbNhe(goc, khoa, choDoc = DOC_CHO_TOI_DA) {
  async function goi(duong, tuyChon = {}, choToiDa = choDoc) {
    // <head> trang đã hỏi SẴN đúng câu này (window.__docSom, 24/12/2026) → dùng luôn câu trả lời đó, khỏi chờ main.js tải xong
    // mới hỏi. Khoá = đúng đường dẫn câu hỏi ("bảng?select=…&apikey=…"): main.js đổi câu hỏi mà <head> chưa đổi theo → khoá
    // lệch → tự hỏi lại như thường (chậm hơn chút, không bao giờ sai). Hỏi sớm lỗi / quá 15 giây → null → hỏi lại.
    const som = !tuyChon.method && window.__docSom && window.__docSom[duong]
    if (som) {
      delete window.__docSom[duong]
      const kq = await som.catch(() => null)
      if (kq) return kq
    }
    const ngat = choToiDa && window.AbortController ? new AbortController() : null
    const hen = ngat ? setTimeout(() => ngat.abort(), choToiDa) : 0
    try {
      const r = await fetch(goc + '/rest/v1/' + duong, { ...tuyChon, signal: ngat ? ngat.signal : undefined })
      const chu = await r.text()
      let data = null
      try { data = chu ? JSON.parse(chu) : null } catch (_) {}
      if (!r.ok) return { data: null, error: { message: (data && data.message) || ('Lỗi ' + r.status), code: data && data.code, status: r.status } }
      return { data, error: null }
    } catch (e) {
      return { data: null, error: { message: e && e.name === 'AbortError' ? 'Mạng chậm — hết thời gian chờ' : String((e && e.message) || e) } }
    } finally { clearTimeout(hen) }
  }
  // Giá trị trong in.(…) có dấu phẩy / ngoặc / nháy / khoảng trắng thì phải bọc nháy kép
  const giaTriIn = v => /[,()"\\\s]/.test(String(v)) ? '"' + String(v).replace(/["\\]/g, '\\$&') + '"' : String(v)
  return {
    from(bang) {
      let cot = '*', mot = ''
      const loc = [], xep = []
      const q = {
        select(c = '*') { cot = c; return q },
        eq(c, v) { loc.push(c + '=eq.' + encodeURIComponent(v)); return q },
        neq(c, v) { loc.push(c + '=neq.' + encodeURIComponent(v)); return q },
        in(c, ds) { loc.push(c + '=in.' + encodeURIComponent('(' + [...ds].map(giaTriIn).join(',') + ')')); return q },
        order(c, { ascending = true } = {}) { xep.push(c + (ascending ? '.asc' : '.desc')); return q },
        limit(n) { loc.push('limit=' + (parseInt(n, 10) || 0)); return q },
        single() { mot = 'single'; return q },
        maybeSingle() { mot = 'maybe'; return q },
        then(ok, loi) {
          const duong = bang + '?select=' + encodeURIComponent(cot) + (xep.length ? '&order=' + xep.join(',') : '') +
            (loc.length ? '&' + loc.join('&') : '') + '&apikey=' + encodeURIComponent(khoa)
          return goi(duong).then(kq => {
            if (kq.error || !mot) return kq
            const ds = Array.isArray(kq.data) ? kq.data : []
            // Giống thư viện: single() cần ĐÚNG 1 dòng; maybeSingle() cho phép 0 dòng (trả null)
            if (ds.length > 1 || (mot === 'single' && !ds.length))
              return { data: null, error: { message: ds.length ? 'Có nhiều hơn 1 dòng' : 'Không có dòng nào', code: 'PGRST116' } }
            return { data: ds[0] || null, error: null }
          }).then(ok, loi)
        },
      }
      return q
    },
    // Gọi hàm (đặt đơn): KHÔNG hẹn giờ cắt — cắt giữa chừng mà đơn đã tạo xong thì khách bấm gửi lại thành 2 đơn
    rpc(ham, thamSo) {
      return goi('rpc/' + ham, { method: 'POST', headers: { apikey: khoa, 'Content-Type': 'application/json' },
                                 body: JSON.stringify(thamSo || {}) }, 0)
    },
  }
}
const sb = taoSbNhe(SUPABASE_URL, SUPABASE_KEY)

// esc(), jsAttr() (chuỗi trong onclick="fn('…')"), linkAnToan(), normalizePhone(), isValidPhone()
// → js/dungchung.js (dùng chung với admin)

// Giá hiển thị đẹp: "550000" / "550,000 đ" → "550.000đ"; giá dạng chữ ("Liên hệ") giữ nguyên
// Giá lưu dạng chữ tự do → hiển thị: dùng chung hienGia() (js/dungchung.js) với admin
function fmtPrice(raw) { return hienGia(raw) }

// ─── Nav ─────────────────────────────────────────────────
function initNav() {
  const toggle = document.getElementById('menuToggle');
  const links  = document.getElementById('navLinks');
  if (!toggle || !links) return;
  // ☰ trên điện thoại chỉ còn mục KHÔNG có ở thanh tab dưới (07/11/2026) → thêm "Chính sách" (máy tính ẩn — menu trên đủ 5 mục)
  if (!links.querySelector('a[href="chinh-sach"]')) links.insertAdjacentHTML('beforeend', '<li class="chi-dt"><a href="chinh-sach">Chính sách</a></li>');

  // Đóng: thu lên + mờ đi 0,18 giây (class .dong) rồi mới ẩn. Bấm mở lại giữa chừng thì huỷ việc ẩn.
  let henDong = null;
  const moMenu = () => { clearTimeout(henDong); links.classList.remove('dong'); links.classList.add('open'); toggle.innerHTML = ic('x'); };
  const dongMenu = () => {
    if (!links.classList.contains('open') || links.classList.contains('dong')) return;
    toggle.innerHTML = ic('menu');
    if (giamChuyenDong()) { links.classList.remove('open'); return; }
    links.classList.add('dong');
    henDong = setTimeout(() => links.classList.remove('open', 'dong'), 180);
  };
  toggle.addEventListener('click', () => (links.classList.contains('open') && !links.classList.contains('dong') ? dongMenu() : moMenu()));
  links.querySelectorAll('a').forEach(a => a.addEventListener('click', dongMenu));

  // Tô sáng mục menu của trang đang xem. So theo TÊN TRANG đã bỏ đuôi .html,
  // để khớp cả link mới (/san-pham) lẫn link cũ ai đó còn lưu (/san-pham.html),
  // và trang chủ ("/", "./", "index.html") đều quy về 'index'.
  const tenTrang = p => (p || '').split(/[?#]/)[0].split('/').pop().replace(/\.html$/, '') || 'index';
  const page = tenTrang(location.pathname);
  links.querySelectorAll('a').forEach(a => {
    if (tenTrang(a.getAttribute('href')) === page) a.classList.add('active');
  });
}

// ─── Ảnh hiện dần khi tải xong (11/10/2026) ──────────────
// Ảnh thẻ mẫu hoa / bộ sưu tập / Khoảnh khắc mờ dần lên thay vì hiện từng khúc. CSS chỉ làm ảnh trong suốt khi <html>
// có class .anh-mo (do chính đoạn này đặt) → JS hỏng / không chạy thì ảnh vẫn hiện bình thường. Lỗi ảnh cũng coi như xong.
(function () {
  const xong = e => { if (e.target.tagName === 'IMG') e.target.classList.add('da-tai'); };
  document.addEventListener('load', xong, true);
  document.addEventListener('error', xong, true);
  document.documentElement.classList.add('anh-mo');
  // Ảnh đã có sẵn trong trang lúc chạy tới đây (tải xong trước khi kịp nghe) → đánh dấu luôn
  document.querySelectorAll('img').forEach(i => { if (i.complete) i.classList.add('da-tai'); });
})();
// iPhone (Safari) chỉ hiện kiểu "đang nhấn" (:active — nút lún 97%) khi trang CÓ nghe sự kiện chạm. Rỗng, không chặn cuộn.
document.addEventListener('touchstart', () => {}, { passive: true });

// ─── Scroll reveal ───────────────────────────────────────
let _revealObserver;
function initScrollReveal(root = document) {
  if (!_revealObserver) {
    // Độ trễ so le tính theo LƯỢT HIỆN (các thẻ cùng cuộn tới một lúc), tối đa 0,4 giây — KHÔNG theo vị trí trong cả lưới.
    // Trước 10/10/2026 thẻ thứ 40 trang Sản phẩm chờ 3,2 giây mới hiện; rê chuột qua thẻ lúc đó làm hiệu ứng chạy lại
    // cùng độ trễ → thẻ đã rõ nhưng kẹt lệch xuống 36px trong khi thẻ bên cạnh đã về chỗ (shop báo "xô lệch").
    // Hiện xong thì xoá độ trễ, để mọi thay đổi sau đó (rê chuột, chạm) không phải chờ.
    _revealObserver = new IntersectionObserver((entries) => {
      let k = 0;
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const el = entry.target, tre = Math.min(k++, 5) * 0.05;
        el.style.setProperty('--reveal-delay', tre + 's');
        el.classList.add('in-view');
        _revealObserver.unobserve(el);
        setTimeout(() => el.style.setProperty('--reveal-delay', '0s'), (tre + 0.6) * 1000);
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });
  }
  root.querySelectorAll('.reveal:not(.in-view)').forEach(el => _revealObserver.observe(el));
}

// ─── Category visual styles ───────────────────────────────
const CAT = {
  'Hoa bó'    : { bg:'linear-gradient(135deg,#FF8A80,#F06292)', emoji:'🌹' },
  'Giỏ hoa'   : { bg:'linear-gradient(135deg,#FFB74D,#FF7043)', emoji:'🌻' },
  'Hoa để bàn': { bg:'linear-gradient(135deg,#CE93D8,#AB47BC)', emoji:'💐' },
  'Hoa cưới'  : { bg:'linear-gradient(135deg,#FFF176,#FFD54F)', emoji:'👰' },
};
const CAT_DEFAULT = { bg:'linear-gradient(135deg,#A5D6A7,#4CAF50)', emoji:'🌸' };

function catStyle(cat) {
  const base = CAT[cat] || CAT_DEFAULT;
  // Emoji ưu tiên lấy từ danh mục chung trong DB (nếu đã tải) để khớp cấu hình admin
  const dbCat = Array.isArray(galleryCats) ? galleryCats.find(c => c.name === cat) : null;
  return dbCat?.emoji ? { bg: base.bg, emoji: dbCat.emoji } : base;
}

// ─── Build product card HTML ──────────────────────────────
// Thẻ tập trung vào sản phẩm: ảnh 4:5 chiếm phần lớn, chỉ còn tên + biệt danh (nếu caption có) + giá + nút Đặt ngay.
// Mô tả + danh mục vẫn xem đầy đủ ở trang chi tiết.
// uuTien = thẻ nằm ở màn đầu (4 thẻ đầu trang Sản phẩm): ảnh xin tải TRƯỚC các ảnh bên dưới (07/11/2026).
// Không có thì ~14 ảnh cùng giành mạng → 4G chậm, ảnh đầu tiên khách thấy mất ~6 giây mới hiện.
function productCardHTML(p, uuTien = false) {
  _prodCache[p.id] = { image: p.image, price: p.price };   // cho header form đặt hoa
  const s = catStyle(p.category);
  const img = p.image
    ? `<img ${srcNho(p.image, 600)} alt="${esc(p.name)}" ${uuTien === true ? 'fetchpriority="high"' : 'loading="lazy"'}>`
    : `<div class="product-img-ph" style="background:${s.bg}">${s.emoji}</div>`;
  const nameAttr = jsAttr(p.name);
  const cap = tachCaption(p.description);
  return `
<div class="product-card reveal" data-category="${esc(p.category)}">
  <a href="chi-tiet?id=${p.id}" class="product-img">${img}</a>
  <div class="product-info">
    <div class="product-name">
      <a href="chi-tiet?id=${p.id}" style="color:inherit">${esc(p.name)}</a>
    </div>
    ${cap ? `<div class="product-nick">“${esc(cap.bietDanh)}”</div>` : ''}
    <div class="product-footer">
      <span class="product-price">${esc(fmtPrice(p.price))}</span>
      <button type="button" class="product-btn" onclick="openOrderModal(${p.id}, '${nameAttr}')" aria-label="Đặt hoặc liên hệ về ${esc(p.name)}">${ic('plus', 'khi-ban')}${ic('chat', 'khi-tb')}<span class="khi-ban">Đặt ngay</span><span class="khi-tb">Liên hệ</span></button>
    </div>
  </div>
</div>`;
}

// ─── Skeleton loading (khung chờ mềm thay chữ "Đang tải…") ─
function skeletonCards(n = 6) {
  return Array(n).fill(`
<div class="sk-card">
  <div class="sk-box sk-img"></div>
  <div class="sk-box sk-line w60"></div>
  <div class="sk-box sk-line w35"></div>
</div>`).join('');
}
function skeletonTiles(n = 8) {
  const hs = [230, 170, 260, 200, 180, 250, 210, 190];
  return Array.from({ length: n }, (_, i) =>
    `<div class="sk-box sk-tile" style="height:${hs[i % hs.length]}px"></div>`).join('');
}

// ─── Bộ sưu tập (BST) ─────────────────────────────────────
// Thay danh mục cũ ở phía khách. Bảng collections + collection_products
// (supabase/21_collections.sql), cấu hình ở admin → tab 🌿 Bộ sưu tập.
// Chưa chạy SQL 21 thì 2 truy vấn dưới lỗi → web vẫn chạy, chỉ không có bộ lọc.
let bstAll = [];       // BST đang hiện (đã lọc bật/tắt + ngày hẹn)
let bstGanAll = [];    // [{collection_id, product_id}] của các BST đang hiện
let _bstReady = null;  // nhiều trang cùng cần → chỉ tải đúng 1 lần

// Luật hiện/ẩn: bstDangHien() ở js/dungchung.js — admin dùng CHUNG đúng hàm đó

function loadBst() {
  if (_bstReady) return _bstReady;
  _bstReady = (async () => {
    const [cs, gs] = await Promise.all([
      sb.from('collections').select('*').order('order_index'),
      sb.from('collection_products').select('collection_id,product_id'),
    ]);
    bstAll = (cs.data || []).filter(c => bstDangHien(c));
    const dangHien = new Set(bstAll.map(c => c.id));
    bstGanAll = (gs.data || []).filter(x => dangHien.has(x.collection_id));
  })();
  return _bstReady;
}

// Mẫu đang ẩn khỏi web (mauDangAn, js/dungchung.js) không tính vào bộ: số "n mẫu", nút lọc, ảnh bìa mượn. Trang nào đã tải danh sách
// mẫu (Sản phẩm, trang chủ) thì ghi id mẫu ẩn vào đây TRƯỚC khi vẽ bộ sưu tập (datMauAn).
let _mauAnIds = new Set();
function datMauAn(ds) { _mauAnIds = new Set((ds || []).filter(mauDangAn).map(p => p.id)); }
function bstMauIds(cid) {
  return bstGanAll.filter(x => x.collection_id === cid && !_mauAnIds.has(x.product_id)).map(x => x.product_id);
}

function bstCuaMau(pid) {
  return bstAll.filter(c => bstGanAll.some(x => x.collection_id === c.id && x.product_id === pid));
}

function bstTheoSlug(slug) {
  return bstAll.find(c => c.slug === slug) || null;
}

// Ảnh bìa: admin đặt tay thì dùng, chưa đặt thì mượn ảnh mẫu đầu tiên trong bộ
function bstAnhBia(c, anhTheoId) {
  if (c.cover_url) return c.cover_url;
  for (const pid of bstMauIds(c.id)) if (anhTheoId[pid]) return anhTheoId[pid];
  return '';
}

// ─── Khối Bộ sưu tập ở trang chủ ──────────────────────────
async function loadBoSuuTap() {
  const wrap = document.getElementById('bstGrid');
  if (!wrap) return;
  const sec = document.getElementById('bstSection');
  const an = () => { if (sec) sec.style.display = 'none'; };

  // Danh sách mẫu gọn (dùng chung với giá "chỉ từ…"): biết mẫu nào đang ẩn để không đếm + ảnh mẫu cho bộ chưa đặt ảnh bìa
  const [, { data: dsMau }] = await Promise.all([loadBst(), docMauNhe()]);
  datMauAn(dsMau);
  // BST rỗng thì bỏ qua — bấm vào chỉ ra trang trắng
  const ds = bstAll.filter(c => bstMauIds(c.id).length);
  if (!ds.length) { an(); return; }

  const anhTheoId = {};
  (dsMau || []).forEach(p => { if (p.image && !mauDangAn(p)) anhTheoId[p.id] = p.image; });

  wrap.innerHTML = ds.map(c => {
    const bia = bstAnhBia(c, anhTheoId);
    const em = esc(c.emoji || '🌸');
    const n = bstMauIds(c.id).length;
    return `
<a class="bst-card" href="san-pham?bst=${encodeURIComponent(c.slug || '')}">
  ${bia ? `<img ${srcNho(bia, 600)} alt="${esc(c.name)}" loading="lazy" fetchpriority="low">`
        : `<div class="bst-ph">${em}</div>`}
  <span class="bst-veil"></span>
  <span class="bst-txt">
    <span class="bst-em">${em}</span>
    <span class="bst-h">${esc(c.name)}</span>
    ${c.tagline ? `<span class="bst-tl">${esc(c.tagline)}</span>` : ''}
    <span class="bst-sl">${n} mẫu →</span>
  </span>
</a>`;
  }).join('');

  if (sec) sec.style.display = '';   // phải hiện TRƯỚC khi đo (đang ẩn thì mọi thẻ rộng 0)
  bstTuTruot(wrap);
}

// ─── Hàng Bộ sưu tập tự trôi nhẹ (05/10/2026) ────────────
// Nhiều bộ hơn bề ngang khung → cả hàng trôi chậm sang trái, chạy vòng liền: nối thêm 1 bản sao các
// thẻ ở đuôi (aria-hidden, không Tab tới), trôi hết 1 vòng thì về đầu — 2 chỗ trông y hệt nên mắt không
// thấy. Vừa khung (ít bộ) hoặc máy bật "giảm chuyển động" → đứng yên như hàng thường.
// MƯỢT: thẻ nằm trong 1 "băng chuyền" .bst-ray do card đồ hoạ đẩy (Web Animations, transform) — không
// cuộn bằng scrollLeft nữa: scrollLeft làm tròn theo điểm ảnh nên chậm thì nhích từng nấc, và chạy trên
// luồng chính nên trang bận tải ảnh là khựng. 2 chế độ:
//   'troi' = băng chuyền tự chạy, khung cuộn đứng ở 0
//   'tay'  = khách đang chạm / kéo / lăn chuột / Tab → bỏ hiệu ứng, chuyển sang cuộn thường ĐÚNG chỗ đang
//            thấy (không nhảy); buông tay một lúc thì tự trôi tiếp từ đó.
// Rê chuột vào chỉ CHẬM LẠI, không dừng (shop muốn hàng luôn tự trôi).
const BST_TRUOT_TOC_DO = 20;   // px mỗi giây — đủ chậm để đọc kịp chữ trên thẻ
function bstTuTruot(hang) {
  if (!hang || hang._tuTruot || !('IntersectionObserver' in window)) return;
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const that = [...hang.children];
  if (that.length < 2 || !that[0].animate) return;
  hang._tuTruot = true;
  const ray = document.createElement('div');
  ray.className = 'bst-ray';
  ray.append(...that);
  that.forEach(the => {
    const sao = the.cloneNode(true);
    sao.classList.add('bst-sao');
    sao.setAttribute('aria-hidden', 'true');
    sao.tabIndex = -1;
    ray.appendChild(sao);
  });
  hang.appendChild(ray);

  let chuKy = 0;   // dài 1 vòng (px) = từ thẻ đầu tới bản sao đầu; 0 = vừa khung → đứng yên
  function doKhung() {
    hang.classList.remove('tu-truot');   // đo lúc CHƯA hiện bản sao
    const cs = getComputedStyle(hang);
    const rong = hang.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    const dai = that[that.length - 1].getBoundingClientRect().right - that[0].getBoundingClientRect().left;
    chuKy = 0;
    if (dai <= rong + 1) return;
    hang.classList.add('tu-truot');
    chuKy = ray.children[that.length].getBoundingClientRect().left - that[0].getBoundingClientRect().left;
  }
  doKhung();

  let cheDo = 'tay', anim = null, toc = 0, rampRaf = 0, henTroi = 0;
  let thay = false, cham = false, bam = false, tieuDiem = false, reChuot = false;

  // Tự nhớ tốc độ: anim.playbackRate chưa đổi ngay sau updatePlaybackRate (đợi khung hình sau)
  function datToc(r) {
    toc = r;
    if (anim) anim.updatePlaybackRate ? anim.updatePlaybackRate(r) : (anim.playbackRate = r);
  }
  // Đổi tốc độ êm (đường cong mềm ở 2 đầu) — bắt đầu trôi / rê chuột vào / rời chuột
  function doiToc(muc, ms) {
    cancelAnimationFrame(rampRaf);
    if (!anim) return;
    const tu = toc, t0 = performance.now();
    const buoc = t => {
      const k = Math.min(1, (t - t0) / ms);
      datToc(tu + (muc - tu) * k * k * (3 - 2 * k));
      if (k < 1) rampRaf = requestAnimationFrame(buoc);
    };
    rampRaf = requestAnimationFrame(buoc);
  }
  const tocMuon = () => (reChuot ? 0.5 : 1);

  function veTroi() {
    if (cheDo === 'troi' || !chuKy || !thay || cham || bam || tieuDiem) return;
    const x = ((hang.scrollLeft % chuKy) + chuKy) % chuKy;   // trôi tiếp từ chỗ khách đang xem
    const dai = chuKy / BST_TRUOT_TOC_DO * 1000;
    cheDo = 'troi';
    hang.scrollLeft = 0;
    anim = ray.animate([{ transform: 'translateX(0)' }, { transform: `translateX(${-chuKy}px)` }],
                       { duration: dai, iterations: Infinity });
    anim.currentTime = x / chuKy * dai;
    anim.playbackRate = toc = 0;   // đứng yên rồi tăng tốc dần
    doiToc(tocMuon(), 1400);
  }
  function veTay() {
    clearTimeout(henTroi);
    if (cheDo !== 'troi') return;
    const m = new DOMMatrixReadOnly(getComputedStyle(ray).transform);   // chỗ băng chuyền đang tới
    cancelAnimationFrame(rampRaf);
    anim.cancel(); anim = null;
    cheDo = 'tay';
    hang.scrollLeft = -m.m41;   // cuộn thường tới ĐÚNG chỗ đó → mắt không thấy gì đổi
  }
  function henLai(ms) {
    clearTimeout(henTroi);
    henTroi = setTimeout(veTroi, ms);
  }

  // Khách tự cuộn: lúc lướt (cả đà trôi sau khi buông tay) thì cứ hoãn, đứng yên hẳn mới trôi tiếp
  hang.addEventListener('scroll', () => { if (cheDo === 'tay' && !cham && !bam) henLai(1500); }, { passive: true });
  hang.addEventListener('touchstart', () => { cham = true; veTay(); }, { passive: true });
  const buongTay = () => { cham = false; henLai(1500); };
  hang.addEventListener('touchend', buongTay, { passive: true });
  hang.addEventListener('touchcancel', buongTay, { passive: true });
  hang.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') { bam = true; veTay(); } });
  document.addEventListener('pointerup', () => { if (bam) { bam = false; henLai(1500); } });
  hang.addEventListener('wheel', () => { veTay(); henLai(1500); }, { passive: true });
  hang.addEventListener('pointerenter', e => {
    if (e.pointerType === 'mouse') { reChuot = true; if (cheDo === 'troi') doiToc(tocMuon(), 600); }
  });
  hang.addEventListener('pointerleave', e => {
    if (e.pointerType === 'mouse') { reChuot = false; if (cheDo === 'troi') doiToc(tocMuon(), 900); }
  });
  // Chỉ dừng khi Tab bằng bàn phím — bấm chuột cũng làm thẻ nhận focus nhưng chuột rời đi là xong
  hang.addEventListener('focusin', e => {
    try { tieuDiem = e.target.matches(':focus-visible'); } catch { tieuDiem = true; }
    if (tieuDiem) veTay();
  });
  hang.addEventListener('focusout', () => { if (tieuDiem) { tieuDiem = false; henLai(800); } });

  // Chỉ chạy khi hàng đang nằm trên màn hình — cuộn đi chỗ khác là nghỉ, đỡ tốn pin
  new IntersectionObserver(([e]) => {
    thay = e.isIntersecting;
    if (thay) henLai(300); else veTay();
  }, { threshold: 0.25 }).observe(hang);

  // CHỈ đo lại khi BỀ NGANG đổi (xoay máy, kéo cửa sổ). iPhone bắn 'resize' liên tục khi thanh địa chỉ
  // thu/hiện lúc cuộn trang và khi bàn phím bật lên — chỉ đổi chiều CAO. Trước 08/10 lần nào cũng dừng
  // băng chuyền + giấu/hiện bản sao để đo lại → hàng Bộ sưu tập nháy / khựng (shop báo trên iPhone).
  let henDo = 0, rongCu = innerWidth;
  addEventListener('resize', () => {
    if (innerWidth === rongCu) return;
    rongCu = innerWidth;
    clearTimeout(henDo);
    henDo = setTimeout(() => { veTay(); doKhung(); henLai(300); }, 150);
  });
}

// ─── Products page ────────────────────────────────────────
let allProducts = [];

async function loadProducts() {
  const grid = document.getElementById('productsGrid');
  if (!grid) return;

  grid.innerHTML = skeletonCards(6);
  _theSp = null;   // lưới vẽ lại từ đầu (bấm "Thử lại" sau khi mạng lỗi)

  // Bộ lọc dựng từ Bộ sưu tập đang hiện (bảng collections), không còn danh mục
  // Xếp như admin: thứ tự shop xếp, trùng số thì mẫu cũ (id nhỏ) trước — 25/12/2026, trước đó mẫu trùng số đổi chỗ tuỳ lúc.
  // <head> san-pham.html hỏi sớm ĐÚNG câu này (order=order_index.asc,id.asc) — đổi ở đây thì đổi cả ở đó.
  const [prodRes] = await Promise.all([
    sb.from('products').select('*').order('order_index').order('id'),
    loadBst(),
  ]);
  if (prodRes.error || !prodRes.data) {
    grid.innerHTML = `<div class="loading"><div class="l-icon">${ic('wifi')}</div><p>Không tải được mẫu hoa — mạng có thể đang chập chờn.</p>
      <button type="button" class="btn btn-outline" style="margin-top:14px" onclick="loadProducts()">Thử lại</button></div>`;
    return;
  }
  datMauAn(prodRes.data);
  allProducts = prodRes.data.filter(p => !mauDangAn(p));
  buildProductFilterTabs();
  // Link dạng /san-pham?bst=bst-trong-trang mở thẳng đúng bộ sưu tập; ?gia=400-500 (&sap=gia) mở đúng tầm giá
  const qs = new URLSearchParams(location.search);
  const slug = qs.get('bst');
  if (slug && bstTheoSlug(slug)) currentBst = slug;
  if (laTamGia(qs.get('gia'))) prodGia = qs.get('gia');
  if (qs.get('sap') === 'gia') prodSapGia = true;
  initFilters();
  applyProductFilters();
}

// Dựng nút lọc từ Bộ sưu tập đang hiện — chỉ hiện bộ có ít nhất 1 mẫu.
// Nút "Tất cả" LUÔN có: mẫu không thuộc bộ nào vẫn phải xem và mua được.
function buildProductFilterTabs() {
  const wrap = document.getElementById('productFilters');
  if (!wrap) return;
  const coMau = new Set(allProducts.map(p => p.id));
  const tabs = bstAll
    .filter(c => bstMauIds(c.id).some(id => coMau.has(id)))
    .map(c => `<button class="filter-tab" data-bst="${esc(c.slug || '')}">${esc(c.name)}</button>`)
    .join('');
  wrap.innerHTML = `<button class="filter-tab active" data-bst="all">Tất cả</button>${tabs}`;
}

// Dải giới thiệu bộ sưu tập đang xem (ảnh bìa + câu giới thiệu)
function veBstBanner(c) {
  const el = document.getElementById('bstBanner');
  if (!el) return;
  // Cùng bộ đang hiện (vd đang gõ tìm) → giữ nguyên, khỏi tạo lại ảnh bìa mỗi lần gõ 1 chữ
  const khoa = c ? String(c.id) : '';
  if (el.dataset.bst === khoa) return;
  el.dataset.bst = khoa;
  if (!c) { el.innerHTML = ''; return; }
  const n = bstMauIds(c.id).length;
  el.innerHTML = `
<div class="bst-banner">
  ${c.cover_url ? `<img ${srcNho(c.cover_url, 1000)} alt="" loading="lazy">` : ''}
  <div>
    <h2>${esc(c.emoji || '🌸')} ${esc(c.name)}</h2>
    <p>${c.tagline ? esc(c.tagline) + ' · ' : ''}${n} mẫu</p>
  </div>
</div>`;
}

// Lưới Sản phẩm vẽ thẻ MỘT lần; bấm chip bộ sưu tập / gõ tìm chỉ ẨN–HIỆN thẻ (24/12/2026). Trước đó mỗi lần bấm chip hay gõ
// 1 chữ là xoá đi vẽ lại cả ~65 thẻ — đo máy chậm (CPU chậm 4 lần) 0,15–0,35 giây mỗi lần, gõ tìm thấy rõ khựng.
// Thứ tự thẻ trong lưới = thứ tự allProducts → lọc xong vẫn đúng thứ tự shop xếp. Danh sách mẫu bị thay (tải lại) → tự vẽ lại.
let _theSp = null;   // Map id mẫu → thẻ đã vẽ (null = chưa vẽ); _theSp.nguon = mảng allProducts lúc vẽ
function renderProducts(list, grid, q = '') {
  if (!allProducts.length) {
    _theSp = null;
    grid.innerHTML = `<div class="loading"><div class="l-icon">${ic('flower')}</div><p>Chưa có sản phẩm trong mục này.</p></div>`;
    return;
  }
  const lanDau = !_theSp || _theSp.nguon !== allProducts;
  if (lanDau) {
    const uuTien = new Set(list.slice(0, 4).map(p => p.id));   // 4 thẻ đầu khách thấy: ảnh tải trước
    grid.innerHTML = allProducts.map(p => productCardHTML(p, uuTien.has(p.id))).join('');
    const the = grid.querySelectorAll(':scope > .product-card');
    _theSp = new Map(allProducts.map((p, i) => [p.id, the[i]]));
    _theSp.nguon = allProducts;
    _theSp.thuTu = 'goc';
    wireOrderButtons();
  }
  const hien = new Set(list.map(p => p.id));
  _theSp.forEach((el, id) => {
    const an = !hien.has(id);
    if (el.hidden !== an) el.hidden = an;
  });
  // "Giá thấp trước" bật / tắt → XẾP LẠI thẻ cũ (appendChild dời thẻ, không vẽ lại, ảnh khỏi tải lại); dòng báo .loading vẫn đầu lưới
  const thuTu = prodSapGia ? 'gia' : 'goc';
  if (_theSp.thuTu !== thuTu) {
    const lo = document.createDocumentFragment();
    (prodSapGia ? allProducts.slice().sort(soGiaTang) : allProducts).forEach(p => lo.appendChild(_theSp.get(p.id)));
    grid.appendChild(lo);
    _theSp.thuTu = thuTu;
  }
  // Không còn thẻ nào → báo rõ (tìm không ra / tầm giá chưa có mẫu thì kèm lối thoát), nằm ĐẦU lưới
  let tb = grid.querySelector(':scope > .loading');
  if (!list.length) {
    if (!tb) { tb = document.createElement('div'); tb.className = 'loading'; grid.prepend(tb); }
    const tam = prodGia ? TAM_GIA[prodGia].ten : '';
    const nutGia = tam ? `<button type="button" class="btn btn-outline" onclick="chonTamGia('')">Xem mọi tầm giá</button>` : '';
    tb.innerHTML = q
      ? `<div class="l-icon">${ic('search')}</div><p>Không tìm thấy hoa nào khớp "<strong>${esc(prodSearchTerm)}</strong>"${tam ? ` ở tầm giá ${tam}` : ''}.</p>
         <div class="l-nut"><button type="button" class="btn btn-outline" onclick="resetProductSearch()">Xoá tìm kiếm</button>${nutGia}</div>`
      : tam ? `<div class="l-icon">${ic('tag')}</div><p>Chưa có mẫu ${tam} trong mục này.</p><div class="l-nut">${nutGia}</div>`
      : `<div class="l-icon">${ic('flower')}</div><p>Chưa có sản phẩm trong mục này.</p>`;
  } else if (tb) tb.remove();
  if (lanDau) { initScrollReveal(grid); return; }
  // Đổi bộ lọc: vài thẻ đầu đang hiện trồi nhẹ lên như lúc mới vẽ (thẻ chưa từng hiện thì .reveal tự lo khi cuộn tới).
  // Chỉ đổi độ mờ + vị trí → máy làm trên card đồ hoạ, không bắt tính lại bố cục.
  if (giamChuyenDong() || !Element.prototype.animate) return;
  let k = 0;
  for (const el of _theSp.values()) {
    if (k >= 6) break;
    if (el.hidden || !el.classList.contains('in-view')) continue;
    el.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }],
      { duration: 380, delay: k++ * 40, easing: 'cubic-bezier(.23, 1, .32, 1)', fill: 'backwards' });
  }
}

// noAccent() (bỏ dấu để tìm kiếm) nằm ở js/dungchung.js — dùng chung với admin

let currentBst = 'all';
let prodSearchTerm = '';

// ─── Tầm giá + "Giá thấp trước" (24/12/2026, soát web khách) ─────────────
// Khách hỏi "tầm 400k có mẫu nào?" → shop dán link san-pham?gia=400-500 (thêm &sap=gia = xếp giá thấp trước).
// TAM_GIA (các tầm), laTamGia(), giaMau() nằm ở js/dungchung.js — admin tab Sản phẩm lọc + chép link theo ĐÚNG các tầm này (25/12/2026).
let prodGia = '';        // khoá TAM_GIA đang chọn ('' = mọi giá)
let prodSapGia = false;  // xếp giá thấp trước
// Giá thấp trước; giá không đọc được xuống cuối; bằng giá thì giữ thứ tự shop xếp (sort của trình duyệt giữ nguyên thứ tự)
function soGiaTang(a, b) {
  const x = giaMau(a), y = giaMau(b);
  if (isNaN(x) || isNaN(y)) return isNaN(x) - isNaN(y);
  return x - y;
}
// Bộ sưu tập + tầm giá + cách xếp ghi lên địa chỉ → khách / shop chép link gửi đi vẫn mở đúng như đang xem
function ghiLocLenLink() {
  const u = new URL(location.href);
  if (currentBst && currentBst !== 'all') u.searchParams.set('bst', currentBst); else u.searchParams.delete('bst');
  if (prodGia) u.searchParams.set('gia', prodGia); else u.searchParams.delete('gia');
  if (prodSapGia) u.searchParams.set('sap', 'gia'); else u.searchParams.delete('sap');
  history.replaceState(null, '', u);
}
// Bấm lại tầm đang chọn = bỏ lọc giá; chonTamGia('') = xem mọi tầm giá
function chonTamGia(k) {
  prodGia = laTamGia(k) && prodGia !== k ? k : '';
  ghiLocLenLink();
  applyProductFilters();
  if (prodGia) doLuong('loc_tam_gia', { tam_gia: prodGia });
}
function doiSapGia() {
  prodSapGia = !prodSapGia;
  ghiLocLenLink();
  applyProductFilters();
}
// Số mẫu từng tầm (theo bộ sưu tập + chữ tìm đang chọn) + nút nào đang bật. Tầm 0 mẫu thì mờ, trừ khi đang chọn (để bỏ chọn được)
function capNhatTamGia(ds) {
  const wrap = document.getElementById('giaLoc');
  if (!wrap) return;
  const dem = {};
  for (const k in TAM_GIA) dem[k] = 0;
  for (const p of ds) { const n = giaMau(p); for (const k in TAM_GIA) if (TAM_GIA[k].co(n)) dem[k]++; }
  wrap.querySelectorAll('.gia-chip[data-gia]').forEach(b => {
    const k = b.dataset.gia, bat = k === prodGia;
    b.classList.toggle('active', bat);
    b.setAttribute('aria-pressed', bat ? 'true' : 'false');
    const so = b.querySelector('.gia-dem');
    if (so) so.textContent = dem[k] ?? '';
    b.disabled = !bat && !dem[k];
  });
  const sap = document.getElementById('giaSap');
  if (sap) { sap.classList.toggle('active', prodSapGia); sap.setAttribute('aria-pressed', prodSapGia ? 'true' : 'false'); }
}

// Bộ sưu tập và ô tìm cùng lọc trên MỘT danh sách — đổi cái nào cũng gọi lại đây
function applyProductFilters() {
  const grid = document.getElementById('productsGrid');
  if (!grid) return;
  const q = noAccent(prodSearchTerm);
  const bst = currentBst === 'all' ? null : bstTheoSlug(currentBst);
  veBstBanner(bst);
  const trongBo = bst ? new Set(bstMauIds(bst.id)) : null;
  const coBo = allProducts.filter(p =>
    (!trongBo || trongBo.has(p.id)) &&
    (!q || noAccent(p.name).includes(q) ||
           bstCuaMau(p.id).some(c => noAccent(c.name).includes(q)))
  );
  // Số trên nút tầm giá đếm theo bộ sưu tập + chữ tìm đang chọn → khớp đúng số mẫu khách thấy khi bấm
  capNhatTamGia(coBo);
  let list = prodGia ? coBo.filter(p => TAM_GIA[prodGia].co(giaMau(p))) : coBo;
  if (prodSapGia) list = list.slice().sort(soGiaTang);

  const clearBtn = document.getElementById('productSearchClear');
  if (clearBtn) clearBtn.style.display = prodSearchTerm ? 'flex' : 'none';

  // Tìm không ra thì renderProducts nói rõ đang tìm gì + lối thoát, đừng để khách bơ vơ
  renderProducts(list, grid, q);
}

function resetProductSearch() {
  prodSearchTerm = '';
  const input = document.getElementById('productSearch');
  if (input) input.value = '';
  applyProductFilters();
}

function initFilters() {
  const tabs = document.querySelectorAll('.filter-tab');
  // Mở bằng link ?bst=… thì tô sáng đúng nút đó thay vì "Tất cả"
  tabs.forEach(t => t.classList.toggle('active', t.dataset.bst === currentBst));
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      currentBst = tab.dataset.bst;
      ghiLocLenLink();   // khách sao link gửi đi vẫn mở đúng bộ sưu tập
      applyProductFilters();
    });
  });
  // Nút tầm giá + "Giá thấp trước" nằm sẵn trong HTML → nối 1 lần (initFilters chạy lại khi bấm "Thử lại")
  const giaLoc = document.getElementById('giaLoc');
  if (giaLoc && !giaLoc.dataset.noi) {
    giaLoc.dataset.noi = '1';
    giaLoc.querySelectorAll('.gia-chip[data-gia]').forEach(b => b.addEventListener('click', () => chonTamGia(b.dataset.gia)));
    document.getElementById('giaSap')?.addEventListener('click', doiSapGia);
  }

  const input = document.getElementById('productSearch');
  if (input) {
    input.addEventListener('input', () => {
      prodSearchTerm = input.value.trim();
      applyProductFilters();
    });
    // Esc trong ô tìm = xoá nhanh, không đóng gì khác
    input.addEventListener('keydown', e => {
      if (e.key === 'Escape') { e.stopPropagation(); resetProductSearch(); }
    });
  }
  document.getElementById('productSearchClear')?.addEventListener('click', resetProductSearch);
}

// ─── Danh sách mẫu GỌN cho trang chủ (25/12/2026) ─────────
// Giá "chỉ từ…" + khối Bộ sưu tập (ảnh bìa mượn, đếm mẫu) cùng cần: 1 lần hỏi, 2 khối dùng chung. Hỏi kèm cột an_khoi_web
// (SQL 43) để bỏ mẫu đang ẩn; database chưa có cột (chưa chạy SQL 43) → hỏi lại không kèm (chỉ khi đó mới tốn thêm 1 lượt).
let _mauNhe = null;
function docMauNhe() {
  if (!_mauNhe) _mauNhe = (async () => {
    const kq = await sb.from('products').select('id,price,image,an_khoi_web');
    if (kq.error && /an_khoi_web/.test(kq.error.message || '')) return sb.from('products').select('id,price,image');
    return kq;
  })();
  return _mauNhe;
}

// ─── Hero price hint (home page) — tự tính giá thấp nhất ──
async function loadHeroPriceHint() {
  const el = document.getElementById('heroPriceHint');
  if (!el) return;
  const { data } = await docMauNhe();
  if (!data?.length) return;
  // Giá lưu dạng text ("600,000 đ") → tách số, bỏ giá trị bất thường
  // Lấy số ĐẦU TIÊN của mỗi giá ("Từ 300.000 - 500.000" → 300.000), không dồn mọi chữ số lại
  const nums = data.filter(p => !mauDangAn(p))
    .map(p => soGiaDau(p.price))
    .filter(n => n >= 1000);
  if (!nums.length) return;
  const min = Math.min(...nums);
  el.textContent = `Hoa tươi chỉ từ ${min.toLocaleString('vi-VN')}đ · Giao tận nơi nội thành`;
  // Chỗ đã giữ sẵn trong HTML (chữ mẫu ẩn) → chỉ hiện ra, không đẩy bố cục (11/10/2026)
  el.style.visibility = '';
  el.removeAttribute('aria-hidden');
}

// ─── Featured products (home page) ───────────────────────
async function loadFeatured() {
  const grid = document.getElementById('featuredGrid');
  if (!grid) return;

  grid.innerHTML = skeletonCards(4);
  // 4 mẫu gắn sao ĐẦU TIÊN theo thứ tự shop xếp (giống ô "Trang chủ" trong admin, spNoiBat), bỏ mẫu đang ẩn
  const { data: ds } = await sb.from('products').select('*').eq('featured', true).order('order_index').order('id');
  const data = (ds || []).filter(p => !mauDangAn(p)).slice(0, 4);
  if (!data.length) { grid.closest('section')?.remove(); return; }
  grid.innerHTML = data.map(productCardHTML).join('');
  wireOrderButtons();
  initScrollReveal(grid);
}

// ─── Trang chủ: 4 ảnh Khoảnh khắc (24/12/2026) ─────────────
// Hoa thật, khách thật — 4 ảnh ĐẦU của trang Khoảnh khắc (shop xếp ở admin → Khoảnh khắc). Ô chờ vuông giữ sẵn chỗ trong
// index.html (không xô trang); không có ảnh nào thì bỏ cả khối.
async function loadKhoanhKhacMoi() {
  const hang = document.getElementById('kkHang');
  if (!hang) return;
  const { data } = await sb.from('gallery').select('*').order('order_index').limit(4);
  if (!data?.length) { document.getElementById('kkSection')?.remove(); return; }
  hang.innerHTML = data.map((ph, i) => `<a class="kk-o" href="khoanh-khac">
    <img ${srcNho(ph.url, 600)} alt="${esc(ph.caption || 'Ảnh hoa thật của shop ' + (i + 1))}" loading="lazy"></a>`).join('');
}

// ─── Gallery ──────────────────────────────────────────────
// 12 ảnh/trang — chia đẹp cho 3 cột (máy tính) lẫn 2 cột (tablet), mỗi cột đầy đặn hơn
const GALLERY_PER_PAGE   = 12;
let galleryAll           = [];
let galleryCats          = [];
let galleryPage          = 0;
let galleryActiveCategory = 'all';

async function loadGallery() {
  const grid = document.getElementById('galleryGrid');
  if (!grid) return;

  grid.innerHTML = skeletonTiles(8);
  const [galRes, catRes] = await Promise.all([
    sb.from('gallery').select('*').order('order_index'),
    sb.from('gallery_categories').select('*').order('order_index'),
  ]);
  if (galRes.error) {
    grid.innerHTML = '<div class="gallery-empty"><div class="e-icon">' + ic('wifi') + '</div><p>Không tải được ảnh — mạng có thể đang chập chờn.<br><button class="page-btn" style="margin-top:14px;" onclick="loadGallery()">↻ Thử lại</button></p></div>';
    return;
  }
  galleryAll = galRes.data || [];
  galleryCats = catRes.data || [];
  galleryPage = 0;
  galleryActiveCategory = 'all';
  buildGalleryFilterTabs();
  initGalleryFilters();
  renderGalleryPage();
  taiMauCuaAnh();
}

// ─── Ảnh có gắn mẫu hoa (gallery.product_id, SQL 43 — 25/12/2026) ───────────
// Shop gắn mẫu cho ảnh ở admin → Khoảnh khắc → bấm ảnh → "Mẫu hoa trong ảnh". Khách phóng to ảnh thấy thẻ nhỏ: ảnh + tên + giá
// + "Xem mẫu" (sang trang mẫu), nút đặt dưới ảnh đặt ĐÚNG mẫu đó. Hỏi riêng các mẫu được gắn SAU khi lưới đã vẽ (không làm chậm
// lưới, khỏi đổi câu hỏi gallery mà <head> hỏi sớm). Mẫu đang ẩn khỏi web (mauDangAn) thì không hiện thẻ.
let _mauCuaAnh = {};   // id mẫu → dòng products
async function taiMauCuaAnh() {
  const ids = [...new Set(galleryAll.map(ph => ph.product_id).filter(Boolean))];
  if (!ids.length) return;
  const { data } = await sb.from('products').select('*').in('id', ids);
  (data || []).forEach(p => { if (!mauDangAn(p)) _mauCuaAnh[p.id] = p; });
}
function mauCuaAnh(ph) { return (ph && ph.product_id && _mauCuaAnh[ph.product_id]) || null; }

// Dựng tab lọc theo danh mục (chỉ hiện danh mục đang có ảnh)
function buildGalleryFilterTabs() {
  const wrap = document.getElementById('galleryFilters');
  if (!wrap) return;
  const tabs = galleryCats
    .filter(c => galleryAll.some(ph => ph.category === c.name))
    .map(c => `<button class="filter-tab gallery-filter-tab" data-category="${esc(c.name)}">${esc(c.name)}</button>`)
    .join('');
  wrap.innerHTML = `<button class="filter-tab gallery-filter-tab active" data-category="all">Tất cả</button>${tabs}`;
}

function getFilteredPhotos() {
  if (galleryActiveCategory === 'all') return galleryAll;
  return galleryAll.filter(ph => ph.category === galleryActiveCategory);
}

// Số cột theo bề rộng màn hình
function galleryColumnCount() {
  const w = window.innerWidth;
  return w <= 860 ? 2 : w <= 1180 ? 3 : 4;
}

// Tỷ lệ cao/rộng của ảnh — đo 1 lần rồi nhớ, phân trang qua lại là tức thì.
// Nhớ cả vào máy khách (localStorage 'kkTiLe') → lần sau vào trang, lưới hiện NGAY không phải đo lại.
const _imgRatioCache = new Map();
try { Object.entries(JSON.parse(localStorage.getItem('kkTiLe') || '{}')).forEach(([u, r]) => { if (r > 0) _imgRatioCache.set(u, r) }) } catch (_) {}
let _henLuuTiLe = 0;
function luuTiLe() {
  clearTimeout(_henLuuTiLe);
  _henLuuTiLe = setTimeout(() => {
    try {   // giữ tối đa 300 ảnh gần nhất cho khỏi phình
      const o = {}; [..._imgRatioCache].slice(-300).forEach(([u, r]) => { o[u] = +r.toFixed(4) });
      localStorage.setItem('kkTiLe', JSON.stringify(o));
    } catch (_) {}
  }, 500);
}
// uuTien: ảnh ở màn đầu xin tải trước; ảnh bên dưới xin sau (07/11/2026) — trước đó 12 ảnh cùng giành mạng
function getImageRatio(url, uuTien) {
  if (_imgRatioCache.has(url)) return Promise.resolve(_imgRatioCache.get(url));
  return new Promise(resolve => {
    const im = new Image();
    try { im.fetchPriority = uuTien ? 'high' : 'low'; } catch (_) {}
    let xong = false, hen = 0;
    const ra = r => { if (xong) return; xong = true; clearInterval(hen); resolve(r); };
    // Kích thước ảnh nằm ở vài KB ĐẦU file → trình duyệt biết rộng/cao từ rất sớm. Đọc ngay lúc đó thay vì chờ
    // tải HẾT ảnh (trước 08/10/2026 lưới chờ đủ 12 ảnh ~100KB/ảnh tải xong mới hiện — 4G chậm là khung chờ rất lâu).
    const doKichThuoc = () => {
      if (!im.naturalWidth) return;
      const r = (im.naturalHeight / im.naturalWidth) || 1.25;
      _imgRatioCache.set(url, r); luuTiLe(); ra(r);
    };
    im.onload = doKichThuoc;
    im.onerror = () => ra(1.25);   // không nhớ → lần sau thử lại
    im.src = anhNho(url, 600);   // CÙNG link ảnh nhỏ lưới hiển thị → tải 1 lần, đo xong dùng lại luôn
    hen = setInterval(doKichThuoc, 50);
  });
}

let _galRenderToken = 0;

async function renderGalleryPage() {
  const grid = document.getElementById('galleryGrid');
  if (!grid) return;

  const filtered = getFilteredPhotos();
  const start    = galleryPage * GALLERY_PER_PAGE;
  const page     = filtered.slice(start, start + GALLERY_PER_PAGE);

  if (!filtered.length) {
    grid.innerHTML = `
<div class="gallery-empty">
  <div class="e-icon">${ic('img')}</div>
  <p>Chưa có ảnh trong mục này.<br>Quay lại sớm nhé!</p>
</div>`;
    renderGalleryPagination(0);
    return;
  }

  const token = ++_galRenderToken;
  if (page.some(ph => !_imgRatioCache.has(ph.url))) {
    // khung chờ xếp theo cột cho khớp bố cục
    grid.innerHTML = Array.from({ length: galleryColumnCount() }, () =>
      `<div class="gallery-col">${skeletonTiles(2)}</div>`).join('');
  }
  const soDau = galleryColumnCount() * 2;   // ~2 hàng đầu = phần khách thấy ngay
  const ratios = await Promise.all(page.map((ph, i) => getImageRatio(ph.url, i < soDau)));
  if (token !== _galRenderToken) return;   // đã bấm sang trang khác trong lúc đo

  // Chia ảnh vào cột đang ngắn nhất (giữ thứ tự tương đối, các cột cân nhau)
  const cols = galleryColumnCount();
  const colH = Array(cols).fill(0);
  const colItems = Array.from({ length: cols }, () => []);
  page.forEach((ph, i) => {
    let k = 0;
    for (let j = 1; j < cols; j++) if (colH[j] < colH[k]) k = j;
    colItems[k].push({ ph, r: ratios[i], i });
    colH[k] += ratios[i];
  });

  // Trang ĐỦ ảnh → "fit": ảnh giữ tỷ lệ thật nhưng co giãn nhẹ để 3 cột cùng đáy.
  // Trang cuối thiếu ảnh → để tự nhiên (chấp nhận hụt).
  const fit = cols > 1 && page.length === GALLERY_PER_PAGE;
  grid.innerHTML = colItems.map(items => `
<div class="gallery-col ${fit ? 'fit' : ''}">
  ${items.map(({ ph, r, i }) => `
  <div class="gallery-item" style="--ar:1/${r.toFixed(4)};--g:${r.toFixed(4)};animation-delay:${(i * 0.04).toFixed(2)}s"
       data-url="${esc(ph.url)}" data-caption="${esc(ph.caption || '')}" onclick="openLightboxFromEl(this)">
    <img ${srcNho(ph.url, 600)} alt="${esc(ph.caption || 'Ảnh hoa ' + (start + i + 1))}" ${i < soDau ? 'fetchpriority="high"' : 'loading="lazy"'}>
  </div>`).join('')}
</div>`).join('');

  renderGalleryPagination(filtered.length);
}

// Đổi cỡ cửa sổ → tính lại số cột
let _galResizeT, _galRongCu = window.innerWidth;
window.addEventListener('resize', () => {
  if (!document.getElementById('galleryGrid')) return;
  // Chỉ khi bề NGANG đổi — iPhone bắn resize mỗi lần thanh địa chỉ thu/hiện hay bàn phím bật,
  // vẽ lại cả lưới ảnh lúc đó = màn hình nháy trắng
  if (window.innerWidth === _galRongCu) return;
  _galRongCu = window.innerWidth;
  clearTimeout(_galResizeT);
  _galResizeT = setTimeout(renderGalleryPage, 150);
});

function renderGalleryPagination(total) {
  const el = document.getElementById('galleryPagination');
  if (!el) return;
  const totalPages = Math.ceil(total / GALLERY_PER_PAGE);
  if (totalPages <= 1) { el.innerHTML = ''; return; }
  el.innerHTML = `
<div class="pagination">
  <button class="page-btn" onclick="setGalleryPage(${galleryPage - 1})" ${galleryPage === 0 ? 'disabled' : ''}>${ic('left')}Trước</button>
  <span class="page-info">${galleryPage + 1} / ${totalPages}</span>
  <button class="page-btn" onclick="setGalleryPage(${galleryPage + 1})" ${galleryPage >= totalPages - 1 ? 'disabled' : ''}>Tiếp${ic('right')}</button>
</div>`;
}

function setGalleryPage(page) {
  galleryPage = page;
  renderGalleryPage();
  document.getElementById('galleryGrid')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function initGalleryFilters() {
  const tabs = document.querySelectorAll('.gallery-filter-tab');
  if (!tabs.length) return;
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      galleryActiveCategory = tab.dataset.category;
      galleryPage = 0;
      renderGalleryPage();
    });
  });
}

function openLightboxFromEl(el) {
  // Trang Gallery: mở theo vị trí trong bộ lọc hiện tại để chuyển ảnh ← → được
  const list = getFilteredPhotos();
  const idx = list.findIndex(ph => ph.url === el.dataset.url);
  if (idx >= 0) { openGalleryLightbox(idx); return; }
  openLightbox(el.dataset.url, el.dataset.caption || '');
}

// Lightbox Gallery: chuyển ảnh bằng nút ‹ › / phím mũi tên / vuốt ngang, đếm ảnh, nút đặt mẫu.
// Dựng bằng DOM + textContent → an toàn với mọi ký tự trong chú thích/URL.
function openGalleryLightbox(startIdx) {
  const list = getFilteredPhotos();
  if (!list.length) return;
  let idx = startIdx;

  const el = document.createElement('div');
  el.className = 'lightbox lightbox-nav-mode';

  const img = document.createElement('img');
  const cap = document.createElement('p');
  cap.className = 'lightbox-caption';
  const counter = document.createElement('span');
  counter.className = 'lightbox-counter';

  const mkBtn = (cls, text, label) => {
    const b = document.createElement('button');
    b.className = cls; b.textContent = text;
    b.setAttribute('aria-label', label);
    return b;
  };
  const btnPrev  = mkBtn('lightbox-nav lightbox-prev', '', 'Ảnh trước');
  const btnNext  = mkBtn('lightbox-nav lightbox-next', '', 'Ảnh sau');
  btnPrev.innerHTML = ic('left'); btnNext.innerHTML = ic('right');   // bộ biểu tượng chung, không dùng ký tự ‹ › (08/11/2026)
  const btnClose = mkBtn('lightbox-close', '', 'Đóng');
  btnClose.innerHTML = ic('x');
  const btnOrder = mkBtn('btn btn-primary lightbox-order', '', 'Đặt hoa theo mẫu này');
  btnOrder.innerHTML = '<span class="khi-ban">Đặt mẫu này</span><span class="khi-tb">Hỏi mẫu này</span>';
  // Thẻ mẫu hoa trong ảnh (taiMauCuaAnh): ảnh nhỏ + tên + giá + "Xem mẫu" → trang mẫu. Ảnh chưa gắn mẫu thì ẩn
  const mauThe = document.createElement('a');
  mauThe.className = 'lightbox-mau';
  const mauAnh = document.createElement('img');
  mauAnh.alt = '';
  const mauChu = document.createElement('span');
  const mauTen = document.createElement('b');
  const mauGia = document.createElement('i');
  mauChu.append(mauTen, mauGia);
  const mauNut = document.createElement('em');
  mauNut.textContent = 'Xem mẫu';
  mauThe.append(mauAnh, mauChu, mauNut);
  mauThe.onclick = (e) => e.stopPropagation();   // bấm thẻ = sang trang mẫu, không phải "chạm nền để đóng"

  const show = (i) => {
    idx = (i + list.length) % list.length;   // xoay vòng đầu ↔ cuối
    const ph = list[idx];
    img.src = ph.url;
    img.alt = ph.caption || 'Ảnh hoa';
    cap.textContent = ph.caption || '';
    cap.style.display = ph.caption ? '' : 'none';
    counter.textContent = (idx + 1) + ' / ' + list.length;
    const mau = mauCuaAnh(ph);
    el.classList.toggle('co-mau', !!mau);
    mauThe.style.display = mau ? '' : 'none';
    if (mau) {
      mauThe.href = 'chi-tiet?id=' + encodeURIComponent(mau.id);
      mauThe.setAttribute('aria-label', 'Xem mẫu ' + mau.name);
      mauAnh.src = anhNho(mau.image || ph.url, 240);
      mauTen.textContent = mau.name;
      mauGia.textContent = fmtPrice(mau.price);
    }
  };
  const close = () => {
    el.classList.remove('show');
    document.removeEventListener('keydown', onKey);
    unlockBodyScroll();
    setTimeout(() => el.remove(), 260);
  };
  const onKey = (e) => {
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowLeft') show(idx - 1);
    if (e.key === 'ArrowRight') show(idx + 1);
  };

  btnPrev.onclick  = (e) => { e.stopPropagation(); show(idx - 1); };
  btnNext.onclick  = (e) => { e.stopPropagation(); show(idx + 1); };
  btnClose.onclick = (e) => { e.stopPropagation(); close(); };
  btnOrder.onclick = (e) => { e.stopPropagation(); const ph = list[idx]; close(); orderFromGalleryPhoto(ph); };
  img.onclick      = (e) => e.stopPropagation();   // chạm vào ảnh không đóng (để vuốt thoải mái)
  el.onclick = close;                              // chạm nền tối mới đóng

  // Vuốt ngang trên điện thoại để chuyển ảnh
  let touchX = null, touchY = null;
  el.addEventListener('touchstart', (e) => {
    touchX = e.touches[0].clientX; touchY = e.touches[0].clientY;
  }, { passive: true });
  el.addEventListener('touchend', (e) => {
    if (touchX == null) return;
    const dx = e.changedTouches[0].clientX - touchX;
    const dy = e.changedTouches[0].clientY - touchY;
    touchX = touchY = null;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) show(dx < 0 ? idx + 1 : idx - 1);
  }, { passive: true });

  const bar = document.createElement('div');
  bar.className = 'lightbox-bar';
  bar.onclick = (e) => e.stopPropagation();
  bar.appendChild(counter);
  bar.appendChild(btnOrder);

  el.appendChild(btnClose);
  el.appendChild(btnPrev);
  el.appendChild(img);
  el.appendChild(btnNext);
  el.appendChild(cap);
  el.appendChild(mauThe);
  el.appendChild(bar);
  document.addEventListener('keydown', onKey);
  document.body.appendChild(el);
  lockBodyScroll();
  show(idx);
  requestAnimationFrame(() => el.classList.add('show'));
}

// Đặt hoa theo mẫu ảnh Gallery → mở form đặt hàng, ghi chú tự kèm link ảnh mẫu cho shop
function orderFromGalleryPhoto(ph) {
  if (!document.getElementById('orderModalBody')) return;
  // Ảnh có gắn mẫu hoa → đặt ĐÚNG mẫu đó (đơn mang mã mẫu, database tự điền giá niêm yết); ảnh đầu form = ảnh khách vừa xem
  const mau = mauCuaAnh(ph);
  if (mau) {
    _prodCache[mau.id] = { image: mau.image, price: mau.price };
    openOrderModal(mau.id, mau.name, ph.url);
    return;
  }
  // Ghi chú "Đặt theo mẫu ảnh: …" do openOrderModal tự điền (có ảnh, không có mã mẫu) — form có thể mở MUỘN (chờ contact)
  openOrderModal(null, ph.caption ? `Mẫu ảnh Khoảnh khắc: ${ph.caption}` : 'Mẫu trong trang Khoảnh khắc', ph.url);
}

function openLightbox(url, caption) {
  const el = document.createElement('div');
  el.className = 'lightbox';
  // Dựng bằng DOM + textContent → an toàn với mọi ký tự trong chú thích/URL
  const img = document.createElement('img');
  img.src = url; img.alt = caption;
  el.appendChild(img);
  if (caption) {
    const cap = document.createElement('p');
    cap.className = 'lightbox-caption';
    cap.textContent = caption;
    el.appendChild(cap);
  }
  const hint = document.createElement('p');
  hint.className = 'lightbox-hint';
  hint.textContent = 'Nhấn bất kỳ đâu hoặc phím Esc để đóng';
  el.appendChild(hint);
  const close = () => {
    el.classList.remove('show');
    document.removeEventListener('keydown', onKey);
    unlockBodyScroll();
    setTimeout(() => el.remove(), 260);
  };
  const onKey = (e) => { if (e.key === 'Escape') close(); };
  el.addEventListener('click', close);
  document.addEventListener('keydown', onKey);
  document.body.appendChild(el);
  lockBodyScroll();
  requestAnimationFrame(() => el.classList.add('show'));
}

// ─── Đo lường truy cập (Google Analytics 4 + Microsoft Clarity) ─────────
// Mã đo lường nhập trong admin (tab Liên hệ) → lưu ở bảng contact → web đọc về.
// Để trống = không nạp gì. KHÔNG đếm khi:
//   • chạy thử ở máy (localhost / địa chỉ IP)
//   • máy đã từng đăng nhập admin (cờ lt_mayCuaShop) — để số liệu không lẫn shop
// Điều kiện mã hợp lệ MA_GA4 / MA_CLARITY nằm ở js/dungchung.js (admin dùng chung).
let _doLuongBat = false;
// Thao tác xảy ra TRƯỚC khi biết có bật đo lường hay không (contact chưa tải xong —
// hay gặp trên 4G chậm) thì xếp hàng chờ, quyết xong mới gửi hoặc bỏ.
let _doLuongDaQuyet = false;
let _doLuongCho = [];

function nenDoLuong(tenMay = location.hostname) {
  if (!tenMay || tenMay === 'localhost' || /^[\d.]+$/.test(tenMay) || tenMay.startsWith('[')) return false;
  try { if (localStorage.getItem('lt_mayCuaShop') === '1') return false; } catch {}
  return true;
}

// Script GA4 / Clarity CHỜ NẠP (11/10/2026): hàng chờ sự kiện (dataLayer / clarity.q) dựng NGAY, còn tải script thì đợi
// trang hiện xong (lúc nào: xem henNapDoLuong bên dưới, lùi thêm 23/12/2026). Trước đó nạp
// lúc trang còn đang dựng: đo trên điện thoại chậm, 2 script chặn máy ~1 giây, chữ / ảnh chính hiện trễ (trang Sản phẩm 8,5 giây).
// Lượt xem vẫn đủ (lệnh config nằm sẵn trong dataLayer); chỉ khách thoát trong vài giây đầu là có thể không được đếm.
let _doLuongScript = [];
function napScriptDoLuong() {
  const ds = _doLuongScript; _doLuongScript = [];
  ds.forEach(sc => document.head.appendChild(sc));
}
// 23/12/2026: lùi thêm — đo trên điện thoại tầm trung, script Google chạy ~1,5 giây liền; trước nạp ngay lúc rảnh đầu tiên sau
// load (ảnh chính trang chủ còn đang hiện) hoặc NGAY khi khách chạm (chạm = bắt đầu cuộn → máy khựng đúng lúc khách đang lướt).
// Giờ: 3 giây sau load rồi chờ máy rảnh; khách chạm / gõ thì nạp ở lúc rảnh kế tiếp (chậm nhất 1,5 giây), không nạp giữa thao tác.
function henNapDoLuong() {
  const SU_KIEN = ['pointerdown', 'keydown'];
  let xong = false;
  const nap = () => {
    if (xong) return; xong = true;
    napScriptDoLuong();
  };
  const khiRanh = cho => (window.requestIdleCallback ? requestIdleCallback(nap, { timeout: cho }) : setTimeout(nap, Math.min(cho, 1500)));
  const khiCham = () => {
    SU_KIEN.forEach(e => removeEventListener(e, khiCham, true));
    khiRanh(1500);
  };
  SU_KIEN.forEach(e => addEventListener(e, khiCham, { capture: true, passive: true }));
  const sauLoad = () => setTimeout(() => khiRanh(4000), 3000);
  if (document.readyState === 'complete') sauLoad(); else addEventListener('load', sauLoad, { once: true });
}

function initDoLuong(cfg, tenMay = location.hostname) {
  if (_doLuongBat) return true;
  _doLuongDaQuyet = true;
  if (!cfg || !nenDoLuong(tenMay)) { _doLuongCho = []; return false; }
  const ga4 = String(cfg.ga4_id || '').trim();
  const clarity = String(cfg.clarity_id || '').trim();
  let coGi = false;
  if (MA_GA4.test(ga4)) {
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', ga4);   // GA4 tự ẩn địa chỉ IP, không cần tham số riêng
    const s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(ga4);
    s.dataset.doLuong = 'ga4';
    _doLuongScript.push(s);
    coGi = true;
  }
  // Chế độ trưng bày (SQL 38): tắt Clarity — chỉ còn đếm lượt xem ẩn danh
  if (MA_CLARITY.test(clarity) && cfg.dat_hang_web !== false) {
    window.clarity = window.clarity || function () { (window.clarity.q = window.clarity.q || []).push(arguments); };
    const s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.clarity.ms/tag/' + encodeURIComponent(clarity);
    s.dataset.doLuong = 'clarity';
    _doLuongScript.push(s);
    coGi = true;
  }
  _doLuongBat = coGi;
  if (coGi) {
    henNapDoLuong();
    ghiNhanBamLienHe();
    const cho = _doLuongCho; _doLuongCho = [];
    cho.forEach(([ten, thamSo]) => doLuong(ten, thamSo));
  } else {
    _doLuongCho = [];
  }
  return coGi;
}

// Ghi một hành động quan trọng của khách. Chưa bật đo lường thì không làm gì.
function doLuong(ten, thamSo = {}) {
  if (!_doLuongBat) {
    // Chưa quyết thì giữ lại (tối đa 20 cái cho khỏi phình), quyết là không bật thì bỏ
    if (!_doLuongDaQuyet && _doLuongCho.length < 20) _doLuongCho.push([ten, thamSo]);
    return;
  }
  try { if (window.gtag) window.gtag('event', ten, thamSo); } catch {}
  try { if (window.clarity) window.clarity('event', ten); } catch {}
}

// Bấm Zalo / gọi điện / Messenger / Facebook ở bất kỳ đâu trên trang
function ghiNhanBamLienHe() {
  document.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    const href = a.getAttribute('href') || '';
    const kenh = /zalo\.me/i.test(href) ? 'zalo'
      : /^tel:/i.test(href) ? 'dien_thoai'
      : /m\.me|messenger\.com/i.test(href) ? 'messenger'
      : /facebook\.com/i.test(href) ? 'facebook'
      : null;
    if (kenh) doLuong('lien_he', { kenh });
  }, true);
}

// ─── Contact ──────────────────────────────────────────────
let contactInfo = null;
// Lời hỏi bảng contact đang chạy — trang chi tiết cần "Thông tin chung" trong đó, dùng chung kết quả
// thay vì hỏi database lần thứ 2 (trước 08/10/2026 trang chi tiết hỏi contact 2 lần)
let _contactReady = null;

// ─── Chữ đầu trang chủ: dòng chữ trên ảnh lớn + 3 ô cam kết (24/12/2026, SQL 42) ─────
// Shop sửa ở admin → Cài đặt web → Ảnh & thông báo: contact.hero_mo_ta (1 đoạn) + contact.cam_ket (3 dòng = 3 ô, dòng trống =
// ô đó giữ chữ mặc định). Cột trống / chưa chạy SQL 42 → chữ mặc định viết sẵn trong index.html. Ô cam kết tự chia 2 dòng
// (chiaHaiDong — như chữ viết tay cũ "Giao tận nơi / tại Hà Nội") + biểu tượng theo chữ (bieuTuongTtc, cùng luật "Thông tin
// chung"). Độ dài cắt theo maxlength của admin (160 / 30). Kết quả nhớ vào máy (lt_chuTC) ở MỌI trang → đoạn script ngay dưới
// ảnh lớn trong index.html đặt chữ trước khi trang vẽ, cả khi khách vào trang khác trước rồi mới sang trang chủ.
function chiaHaiDong(t) {
  const tu = t.split(' ');
  if (tu.length < 2) return [t];
  let cat = 1, lech = Infinity;   // chỗ ngắt làm 2 dòng dài gần bằng nhau nhất (bằng nhau thì dòng trên ngắn hơn)
  for (let i = 1; i < tu.length; i++) {
    const l = Math.abs(tu.slice(0, i).join(' ').length - tu.slice(i).join(' ').length);
    if (l < lech) { lech = l; cat = i; }
  }
  return [tu.slice(0, cat).join(' '), tu.slice(cat).join(' ')];
}
function chuTrangChu(c) {
  const gon = (x, n) => String(x || '').replace(/\s+/g, ' ').trim().slice(0, n);
  const m = gon(c?.hero_mo_ta, 160);
  const k = String(c?.cam_ket || '').split('\n').slice(0, 3).map(x => gon(x, 30))
    .map(t => t ? { d: chiaHaiDong(t), i: bieuTuongTtc(t) } : null);
  return m || k.some(Boolean) ? { m, k } : null;
}
function datChuTrangChu(c) {
  const chu = chuTrangChu(c);
  if (window.apChuTrangChu) window.apChuTrangChu(chu || { m: '', k: [] });   // trang chủ; trống = về chữ mặc định
  try { if (chu) localStorage.setItem('lt_chuTC', JSON.stringify(chu)); else localStorage.removeItem('lt_chuTC'); } catch (_) {}
}

async function loadContact() {
  // Promise.resolve(): câu truy vấn chỉ CHẠY khi có người chờ nó — gói lại thành 1 lời hỏi duy nhất,
  // không thì mỗi chỗ await lại gửi 1 lần (y như thư viện Supabase)
  // Trang chủ đã hỏi SỚM trong <head> (index.html, để ảnh nền tải ngay) → dùng lại; hỏng thì hỏi như thường
  const som = window.__contactSom;
  window.__contactSom = null;   // chỉ dùng 1 lần — loadContact gọi lại (Thử lại) là hỏi mới
  const hoi = () => sb.from('contact').select('*').eq('id', 1).maybeSingle();
  _contactReady = som ? som.then(kq => kq ? { data: kq.c, error: null } : hoi()) : Promise.resolve(hoi());
  const { data } = await _contactReady;
  if (!data) return;
  contactInfo = data;
  apCheDoBan();
  datChuTrangChu(contactInfo);

  setText('cPhone',   contactInfo.phone   || '—');
  setText('cAddress', contactInfo.address || '—');
  setText('cHours',   contactInfo.hours   || '—');

  // Chân trang: điền địa chỉ + SĐT tiệm (tận dụng thông tin Liên hệ)
  const footAddr = document.getElementById('footAddress');
  if (footAddr && contactInfo.address) {
    footAddr.querySelector('span').textContent = contactInfo.address;
    footAddr.style.display = '';
  }
  const footPhone = document.getElementById('footPhone');
  if (footPhone && contactInfo.phone) {
    footPhone.querySelector('span').textContent = contactInfo.phone;
    footPhone.href = `tel:${clean(contactInfo.phone)}`;
    footPhone.style.display = '';
  }

  setHref('zaloBtn', zaloURL(contactInfo.zalo || contactInfo.phone));
  setHref('callBtn', `tel:${clean(contactInfo.phone)}`);

  setHref('zaloTextLink', zaloURL(contactInfo.zalo || contactInfo.phone));
  updateZaloFloat();

  // Policy page content
  setText('policyDelivery', contactInfo.policy_delivery || 'Liên hệ shop để biết thêm chi tiết.');
  setText('policyPayment',  contactInfo.policy_payment  || 'Liên hệ shop để biết thêm chi tiết.');
  veTkChinhThuc();
  setText('policyQuality',  contactInfo.policy_quality  || 'Liên hệ shop để biết thêm chi tiết.');
  // Mục "Bảo vệ dữ liệu cá nhân" (trang Chính sách): ai giữ dữ liệu + liên hệ ở đâu
  if (contactInfo.phone)   setText('dlSdt', contactInfo.phone);
  if (contactInfo.address) setText('dlDiaChi', contactInfo.address);

  // Ảnh chính cụm hero — nhớ URL vào máy để lần sau primeHero() hiện ngay không chờ query.
  // Shop chưa đặt ảnh nào thì mới dùng ảnh tĩnh trong repo.
  _setHeroImg('heroBg', contactInfo.hero_image || 'images/og-cover.jpg');
  if (contactInfo.hero_image) {
    try { localStorage.setItem('heroImageUrl', contactInfo.hero_image); } catch {}
  }

  // Google Maps embed
  const mapEl = document.getElementById('contactMap');
  if (mapEl && contactInfo.address) {
    mapEl.innerHTML = `<iframe src="https://maps.google.com/maps?q=${encodeURIComponent(contactInfo.address)}&output=embed&z=15" width="100%" height="340" style="border:0;border-radius:16px;display:block;" loading="lazy" allowfullscreen></iframe>`;
  }

  const SOCIALS = [
    { key:'facebook',  cItem:'cFbItem', cLink:'cFbLink', footer:'fbLink', cls:'btn-fb', label:'Facebook'  },
    { key:'instagram', cItem:'cIgItem', cLink:'cIgLink', footer:'igLink', cls:'btn-ig', label:'Instagram' },
    { key:'tiktok',    cItem:'cTtItem', cLink:'cTtLink', footer:'ttLink', cls:'btn-tt', label:'TikTok'    },
    { key:'threads',   cItem:'cThItem', cLink:'cThLink', footer:'thLink', cls:'btn-th', label:'Threads'   },
  ];
  const ctaRow     = document.getElementById('ctaSocialRow');
  const ctaSection = document.getElementById('ctaSocialSection');
  let hasSocial = false;

  SOCIALS.forEach(s => {
    const url = linkAnToan(contactInfo[s.key]);   // chặn link "javascript:…"
    if (!url) return;
    hasSocial = true;
    const icon = SOCIAL_ICONS[s.key] || '';
    const cItem = document.getElementById(s.cItem);
    const cLink = document.getElementById(s.cLink);
    if (cItem) {
      cItem.style.display = 'flex';
      const iconEl = cItem.querySelector('.c-icon');
      if (iconEl) iconEl.innerHTML = icon;
    }
    if (cLink) cLink.href = url;
    const footerEl = document.getElementById(s.footer);
    if (footerEl) { footerEl.href = url; footerEl.style.display = 'inline'; }
    if (ctaRow) {
      const btn = document.createElement('a');
      btn.href = url; btn.target = '_blank'; btn.rel = 'noopener';
      btn.className = `btn-social ${s.cls}`;
      btn.innerHTML = `${icon}<span>${s.label}</span>`;
      ctaRow.appendChild(btn);
    }
  });
  if (ctaSection && hasSocial) ctaSection.style.display = 'block';

  // Mục Điện thoại: bấm là gọi luôn (trước đây chỉ là chữ tĩnh)
  const phoneItem = document.getElementById('cPhone')?.closest('.c-item');
  if (phoneItem && contactInfo.phone) phoneItem.dataset.href = `tel:${clean(contactInfo.phone)}`;
  makeContactItemsClickable();
  datThongTinShop();   // thẻ thông tin tiệm hoa cho Google (trang chủ + Liên hệ)
}

// Bấm cả DÒNG (icon + nhãn + chữ) trong thẻ liên hệ đều mở liên kết —
// trước đây icon chỉ là trang trí, phải bấm đúng chữ mới ăn
function makeContactItemsClickable() {
  document.querySelectorAll('.contact-card .c-item').forEach(item => {
    const a = item.querySelector('a[href]');
    const aHref = a && a.getAttribute('href');
    const href = (aHref && aHref !== '#') ? aHref : item.dataset.href;
    if (!href || item.dataset.wired) return;
    item.dataset.wired = '1';
    item.classList.add('clickable');
    item.addEventListener('click', e => {
      if (e.target.closest('a')) return;               // bấm đúng link thì để mặc định
      // noopener: trang mở ra (Facebook, Zalo…) không với ngược lại được trang của shop (chống "tabnabbing")
      if (a && a.target === '_blank') window.open(href, '_blank', 'noopener');
      else window.location.href = href;
    });
  });
}

// Logo SVG chính thức của các nền tảng (dùng để dẫn link) — fill trắng theo màu nền
const SOCIAL_ICONS = {
  facebook: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M24 12.07C24 5.41 18.63 0 12 0S0 5.41 0 12.07c0 6.02 4.39 11.01 10.13 11.93v-8.44H7.08v-3.49h3.05V9.41c0-3.02 1.79-4.69 4.53-4.69 1.31 0 2.68.24 2.68.24v2.97h-1.5c-1.49 0-1.96.93-1.96 1.87v2.25h3.33l-.53 3.49h-2.8V24C19.61 23.08 24 18.09 24 12.07z"/></svg>',
  instagram: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.16c3.2 0 3.58.01 4.85.07 1.17.05 1.8.25 2.23.41.56.22.96.48 1.38.9.42.42.68.82.9 1.38.16.43.36 1.06.41 2.23.06 1.27.07 1.65.07 4.85s-.01 3.58-.07 4.85c-.05 1.17-.25 1.8-.41 2.23-.22.56-.48.96-.9 1.38-.42.42-.82.68-1.38.9-.43.16-1.06.36-2.23.41-1.27.06-1.65.07-4.85.07s-3.58-.01-4.85-.07c-1.17-.05-1.8-.25-2.23-.41-.56-.22-.96-.48-1.38-.9-.42-.42-.68-.82-.9-1.38-.16-.43-.36-1.06-.41-2.23-.06-1.27-.07-1.65-.07-4.85s.01-3.58.07-4.85c.05-1.17.25-1.8.41-2.23.22-.56.48-.96.9-1.38.42-.42.82-.68 1.38-.9.43-.16 1.06-.36 2.23-.41C8.42 2.17 8.8 2.16 12 2.16M12 0C8.74 0 8.33.01 7.05.07c-1.28.06-2.15.26-2.91.56-.79.3-1.46.72-2.12 1.38C1.36 2.67.94 3.34.63 4.14c-.3.76-.5 1.63-.56 2.91C.01 8.33 0 8.74 0 12s.01 3.67.07 4.95c.06 1.28.26 2.15.56 2.91.3.79.72 1.46 1.38 2.12.66.66 1.33 1.08 2.12 1.38.76.3 1.63.5 2.91.56C8.33 23.99 8.74 24 12 24s3.67-.01 4.95-.07c1.28-.06 2.15-.26 2.91-.56.79-.3 1.46-.72 2.12-1.38.66-.66 1.08-1.33 1.38-2.12.3-.76.5-1.63.56-2.91.06-1.28.07-1.69.07-4.95s-.01-3.67-.07-4.95c-.06-1.28-.26-2.15-.56-2.91-.3-.79-.72-1.46-1.38-2.12-.66-.66-1.33-1.08-2.12-1.38-.76-.3-1.63-.5-2.91-.56C15.67.01 15.26 0 12 0zm0 5.84A6.16 6.16 0 1 0 18.16 12 6.16 6.16 0 0 0 12 5.84zM12 16a4 4 0 1 1 4-4 4 4 0 0 1-4 4zm6.41-10.85a1.44 1.44 0 1 0 1.44 1.44 1.44 1.44 0 0 0-1.44-1.44z"/></svg>',
  tiktok: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M16.6 5.82a4.28 4.28 0 0 1-1.06-2.82h-3.4v13.67a2.6 2.6 0 0 1-2.6 2.5 2.6 2.6 0 0 1-2.15-4.06 2.6 2.6 0 0 1 3-1.02V8.2a6 6 0 0 0-5.2 9.87A6 6 0 0 0 15.9 15.6V9.01a7.66 7.66 0 0 0 4.48 1.43V7.05a4.28 4.28 0 0 1-3.78-1.23z"/></svg>',
  threads: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M16.93 11.14c-.09-.04-.18-.08-.27-.12-.16-2.9-1.75-4.56-4.41-4.58h-.04c-1.6 0-2.92.68-3.74 1.91l1.47 1.01c.61-.92 1.57-1.12 2.27-1.12h.03c.87 0 1.53.26 1.96.75.31.36.52.86.63 1.49-.81-.14-1.68-.18-2.62-.12-2.64.15-4.34 1.69-4.22 3.83.06 1.08.6 2.02 1.52 2.62.78.52 1.78.77 2.83.72 1.38-.08 2.46-.6 3.22-1.56.57-.72.94-1.66 1.1-2.85.66.4 1.15.93 1.42 1.56.46 1.08.49 2.85-.96 4.29-1.27 1.27-2.79 1.81-5.09 1.83-2.55-.02-4.48-.84-5.73-2.43C5.13 16.18 4.5 14.05 4.48 12c.02-2.05.65-4.18 1.85-5.72 1.25-1.6 3.18-2.42 5.73-2.43 2.57.02 4.54.84 5.85 2.44.64.79 1.13 1.78 1.45 2.94l1.72-.46c-.39-1.42-1-2.65-1.84-3.68C17.55 3.06 15.09 2.02 11.87 2h-.01c-3.21.02-5.65 1.07-7.24 3.11C3.14 6.9 2.4 9.4 2.38 11.99v.02c.02 2.59.76 5.09 2.24 6.88 1.59 2.04 4.03 3.09 7.24 3.11h.01c2.85-.02 4.86-.77 6.51-2.42 2.16-2.16 2.1-4.86 1.39-6.52-.51-1.19-1.48-2.16-2.84-2.82zm-4.55 5.5c-1.16.07-2.37-.46-2.43-1.55-.04-.81.58-1.71 2.5-1.82.22-.01.43-.02.65-.02.7 0 1.35.07 1.94.2-.22 2.75-1.51 3.13-2.66 3.19z"/></svg>',
};

function setText(id, val) {
  const el = document.getElementById(id);
  if (el) el.textContent = val;
}
function setHref(id, url) {
  const el = document.getElementById(id);
  if (el && url) { el.href = url; }
}
function clean(s) { return (s || '').replace(/\s/g, ''); }
function zaloURL(num) { return num ? `https://zalo.me/${clean(num)}` : '#'; }

function updateZaloFloat() {
  const el = document.getElementById('zaloFloat');
  if (el && contactInfo) el.href = zaloURL(contactInfo.zalo || contactInfo.phone);
}

function wireOrderButtons() {
  const num = contactInfo?.zalo || contactInfo?.phone || '';
  document.querySelectorAll('.order-btn').forEach(btn => {
    const name = decodeURIComponent(btn.dataset.product || '');
    if (num) {
      btn.href   = zaloURL(num);
      btn.target = '_blank';
      btn.rel    = 'noopener';
      btn.onclick = () => {
        // Trình duyệt trong app Zalo/Facebook đời cũ không có navigator.clipboard → bỏ qua, đừng báo "đã copy" sai
        if (name && navigator.clipboard) {
          navigator.clipboard.writeText(`Tôi muốn đặt: ${name}`).catch(() => {});
          showMiniToast('Đã copy tên sản phẩm — paste vào Zalo để đặt!');
        }
      };
    } else {
      btn.href = '#';
    }
  });
}

function showMiniToast(msg) {
  let t = document.getElementById('miniToast');
  if (!t) {
    t = document.createElement('div');
    t.id = 'miniToast';
    t.style.cssText = [
      'position:fixed;bottom:90px;left:50%;transform:translateX(-50%)',
      'background:rgba(30,30,30,.92);color:#fff;padding:10px 22px',
      'border-radius:50px;font-size:.85rem;font-weight:600',
      // KHÔNG dùng nowrap: lời nhắn dài sẽ tràn khỏi màn hình điện thoại nhỏ. Bấm xuyên qua được — không chặn nút nằm dưới
      'z-index:9999;pointer-events:none;max-width:calc(100vw - 32px);text-align:center;line-height:1.5',
      'box-shadow:0 4px 16px rgba(0,0,0,.25)',
    ].join(';');
    document.body.appendChild(t);
  }
  t.textContent = msg;
  const formMo = document.getElementById('orderOverlay')?.classList.contains('open');
  t.style.top = formMo ? 'calc(14px + env(safe-area-inset-top, 0px))' : 'auto';
  t.style.bottom = formMo ? 'auto' : 'calc(90px + env(safe-area-inset-bottom, 0px))';
  t.style.display = 'block';
  clearTimeout(t._t);
  t._t = setTimeout(() => t.style.display = 'none', 3000);
}

// Đưa SĐT về MỘT dạng chuẩn (0…) trước khi lưu.
// Không có bước này thì cùng một người gõ "0912 345 678" lần này, "+84912345678"
// lần sau sẽ thành 2 khách khác nhau trong sổ — sổ khách loạn, khó tra lịch sử.


// SĐT Việt Nam luôn 10 số (di động) hoặc 10–11 số (máy bàn), đều bắt đầu bằng 0.
// Phải chặt tới mức này thì mới bắt được lỗi thiếu 1 số — thứ khiến shop gọi không ai nghe.


// Báo lỗi xong phải đưa khách TỚI ĐÚNG ô sai — form dài, bắt tự đi tìm là bỏ đơn
// Ô sai → báo NGAY TẠI Ô (viền đỏ, rung nhẹ, chữ đỏ dưới ô — baoLoiO ở js/dungchung.js, cùng kiểu admin). Trước 08/11/2026
// là thông báo nổi đè lên form trên điện thoại.
function focusOrderField(id, loi) {
  const el = document.getElementById(id);
  if (!el) return;
  // Ô nằm trong mục đang gấp (vd email) → mở mục ra trước, không thì focus vào ô ẩn chẳng thấy gì
  const than = el.closest('.omx-than');
  if (than && than.previousElementSibling) than.previousElementSibling.classList.add('open');
  baoLoiO(el, loi || 'Ô này cần điền');
}

// ─── Khoá cuộn nền khi mở lớp phủ ─────────────────────────
// iOS Safari PHỚT LỜ `overflow:hidden` trên body → nền vẫn cuộn sau lớp phủ.
// Cách duy nhất ăn trên iPhone: ghim body bằng position:fixed rồi trả lại vị trí cũ khi đóng.
// Gọi TRƯỚC khi dựng nội dung lớp phủ (24/12/2026): đọc window.scrollY lúc trang vừa bị đổi là bắt trình duyệt dựng lại bố cục
// cả trang ngay giữa lúc bấm — đo máy chậm: 0,15 giây chỉ để mở bảng Liên hệ.
let _scrollLockY = 0;
let _scrollLockCount = 0;   // đếm lớp phủ đang mở (lightbox mở trên form…)

function lockBodyScroll() {
  if (_scrollLockCount++ > 0) return;          // đã khoá rồi thì thôi
  _scrollLockY = window.scrollY || window.pageYOffset || 0;
  const b = document.body.style;
  b.position = 'fixed';
  b.top = `-${_scrollLockY}px`;
  b.left = '0';
  b.right = '0';
  b.width = '100%';
  b.overflow = 'hidden';
}

function unlockBodyScroll() {
  if (_scrollLockCount > 0) _scrollLockCount--;
  if (_scrollLockCount > 0) return;            // còn lớp phủ khác đang mở
  const b = document.body.style;
  b.position = ''; b.top = ''; b.left = ''; b.right = ''; b.width = ''; b.overflow = '';
  // Trả về đúng chỗ khách đang xem, NGAY LẬP TỨC. html có scroll-behavior:smooth (css/style.css) → không tắt tạm thì đóng bảng
  // xong trang nhảy lên đầu rồi trôi từ từ xuống lại chỗ cũ (lỗi thật, soi 24/12/2026)
  const h = document.documentElement.style;
  h.scrollBehavior = 'auto';
  window.scrollTo(0, _scrollLockY);
  h.scrollBehavior = '';
}

// ─── Chế độ trưng bày (21/12/2026, SQL 38) ───────────────
// Shop gạt công tắc "Đặt hàng trên web" trong admin (contact.dat_hang_web = false) → web chỉ để xem mẫu: không form, không ô
// nhập nào, nút "Đặt" mở bảng nhắn shop qua Zalo / Messenger / gọi điện (tự chép tên mẫu). Database cũng từ chối đơn từ web.
// Chữ / nút có 2 bộ mặt: class khi-ban (đang bán) / khi-tb (trưng bày), đổi bằng class "trung-bay" trên <html> → thẻ mẫu vẽ
// trước khi contact về cũng tự đổi. <head> mỗi trang đặt sẵn class theo lần xem trước (lt_tb) để khỏi nháy chữ.
function dangTrungBay() { return !!contactInfo && contactInfo.dat_hang_web === false; }
function apCheDoBan() {
  const tb = dangTrungBay();
  document.documentElement.classList.toggle('trung-bay', tb);
  try { localStorage.setItem('lt_tb', tb ? '1' : '0'); } catch {}
}
// Các kênh nhắn shop (khách shop đặt đa kênh): Zalo (nút chính) · Messenger · Instagram · Threads · Gọi — kênh nào shop chưa
// điền ở admin → Liên hệ thì không hiện. Messenger suy từ link trang Facebook (facebook.com/<tên trang>) → m.me/<tên>;
// Instagram suy instagram.com/<tên> → ig.me/m/<tên> (mở thẳng khung nhắn tin); link kiểu khác thì mở trang như thường.
// Threads chưa có link mở thẳng tin nhắn → mở trang Threads của shop.
function kenhNhanShop() {
  const c = contactInfo || {};
  const k = [];
  const zl = c.zalo || c.phone;
  if (zl) k.push({ ma: 'zalo', ten: 'Nhắn Zalo', href: zaloURL(zl), icon: '<img src="images/zalo.svg" alt="">' });
  const fb = linkAnToan(c.facebook);
  if (fb) {
    const m = fb.match(/facebook\.com\/([A-Za-z0-9.]+)\/?$/i);
    k.push(m && !/^(profile\.php|people|pages)$/i.test(m[1])
      ? { ma: 'fb', ten: 'Messenger', href: 'https://m.me/' + m[1], icon: SOCIAL_ICONS.facebook }
      : { ma: 'fb', ten: 'Facebook', href: fb, icon: SOCIAL_ICONS.facebook });
  }
  const ig = linkAnToan(c.instagram);
  if (ig) {
    const m = ig.match(/instagram\.com\/([A-Za-z0-9._]+)\/?$/i);
    k.push({ ma: 'ig', ten: 'Instagram', href: m && !/^(p|reel|explore|stories)$/i.test(m[1]) ? 'https://ig.me/m/' + m[1] : ig, icon: SOCIAL_ICONS.instagram });
  }
  const th = linkAnToan(c.threads);
  if (th) k.push({ ma: 'th', ten: 'Threads', href: th, icon: SOCIAL_ICONS.threads });
  // Hiện kèm số: trên máy tính bấm "Gọi" không gọi được — khách cần thấy số để bấm bằng điện thoại
  if (c.phone) k.push({ ma: 'goi', ten: `Gọi ${c.phone}`, href: `tel:${clean(c.phone)}`, icon: ic('phone') });
  return k;
}
// Chép tên mẫu (+ link ảnh nếu đặt theo ảnh Khoảnh khắc) để khách dán vào tin nhắn — shop khỏi hỏi "mẫu nào ạ"
function chepTenMau(ten, anh) {
  if (!ten || !navigator.clipboard) return;   // app Zalo/Facebook đời cũ không có clipboard → bỏ qua, đừng báo sai
  navigator.clipboard.writeText(`Tôi muốn đặt: ${ten}` + (anh ? `\n${anh}` : '')).catch(() => {});
  showMiniToast('Đã chép tên mẫu — dán vào tin nhắn gửi shop nhé');
}
// Các nút kênh (link thật): bảng nhắn shop + hàng kênh trang chi tiết (máy tính). Nhắn = chép tên mẫu trước khi mở app.
function nutKenhHTML(productName, anh) {
  const chep = `chepTenMau('${jsAttr(productName || '')}', '${jsAttr(anh || '')}')`;
  return kenhNhanShop().map(k => k.ma === 'goi'
    ? `<a class="kd-nut kd-${k.ma}" href="${esc(k.href)}"><span class="kd-ic">${k.icon}</span><span>${esc(k.ten)}</span></a>`
    : `<a class="kd-nut kd-${k.ma}" href="${esc(k.href)}" target="_blank" rel="noopener" onclick="${chep}"><span class="kd-ic">${k.icon}</span><span>${esc(k.ten)}</span></a>`).join('');
}
function moBangNhan(productId, productName, imgOverride) {
  const cached = (productId && _prodCache[productId]) || {};
  const img = imgOverride || cached.image || '';
  const price = cached.price ? fmtPrice(cached.price) : '';
  const nut = nutKenhHTML(productName, imgOverride);
  const ov = document.getElementById('orderOverlay');
  const daMo = ov.classList.contains('open');   // đang mở form (database vừa từ chối đơn) → đã khoá cuộn rồi, đừng khoá thêm
  if (!daMo) lockBodyScroll();   // TRƯỚC khi đổi trang — xem lockBodyScroll
  document.getElementById('orderModalBody').innerHTML = `
<div class="kd-sheet">
  <div class="omx-sp">
    ${img ? `<img ${srcNho(img, 240)} alt="${esc(productName)}">` : `<div class="om-ph">${ic('flower')}</div>`}
    <div class="omx-sp-t"><div class="om-name">${esc(productName)}</div>${price ? `<div class="om-price">${esc(price)}</div>` : ''}</div>
  </div>
  <h3>Đặt mẫu này qua tin nhắn</h3>
  <p>Shop nhận đặt hoa qua tin nhắn hoặc điện thoại để tư vấn kỹ từng bó. Tên mẫu sẽ được chép sẵn — bạn chỉ cần dán vào tin nhắn.</p>
  <div class="kd-list">${nut || '<p>Shop đang cập nhật thông tin liên hệ — bạn quay lại sau ít phút nhé.</p>'}</div>
  <div class="kd-note">Web không thu thập thông tin của bạn · <a href="chinh-sach#du-lieu">Chính sách</a></div>
</div>`;
  ov.classList.add('open');
}

// ─── Order Modal ──────────────────────────────────────────
let _orderProduct = { id: null, name: '' };
// Nhớ ảnh + giá sản phẩm đã render để hiện trong header form đặt (đủ ngữ cảnh)
const _prodCache = {};

function openOrderModal(productId, productName, imgOverride, _daCho) {
  // Khách bấm khi contact chưa về → chờ biết shop có đang nhận đơn không (contact lỗi hẳn thì mở form như cũ;
  // nếu shop đang trưng bày, database vẫn từ chối đơn → submitOrder chuyển sang bảng nhắn shop)
  if (!contactInfo && _contactReady && !_daCho) {
    _contactReady.then(() => openOrderModal(productId, productName, imgOverride, true), () => openOrderModal(productId, productName, imgOverride, true));
    return;
  }
  if (dangTrungBay()) return moBangNhan(productId, productName, imgOverride);
  doLuong('begin_checkout', { item_id: String(productId), item_name: productName || '' });
  _orderProduct = { id: productId, name: productName };
  const cached = (productId && _prodCache[productId]) || {};
  const img = imgOverride || cached.image || '';
  const price = cached.price ? fmtPrice(cached.price) : '';
  // Mặc định thân thiện: ngày giao = NGÀY MAI (đặt trước 1 ngày), không chọn được ngày quá khứ
  const _today = new Date().toLocaleDateString('sv-SE');
  const _tomorrow = new Date(Date.now() + 86400000).toLocaleDateString('sv-SE');
  // Khoá cuộn ĐẾM số lần (lockBodyScroll): lớp phủ đang mở sẵn (bấm 2 lần lúc contact chưa về) mà khoá thêm → đóng 1 lần
  // chỉ trả 1 → trang kẹt không cuộn được. Khoá TRƯỚC khi dựng form — xem lockBodyScroll
  const _daMo = document.getElementById('orderOverlay').classList.contains('open');
  if (!_daMo) lockBodyScroll();

  // Form kiểu mới (24/09/2026) — cùng kiểu form admin: Người đặt · Người nhận · Giao.
  // Người nhận + giờ giao ghép vào GHI CHÚ đơn (ghepGhiChuDon, js/dungchung.js) → không đổi database.
  // Ngày giao: chip + lịch tự vẽ (bỏ <input type="date"> — iOS vẽ lệch khung, hiện kiểu tháng/ngày).
  document.getElementById('orderModalBody').innerHTML = `
<form id="orderForm" class="omx" onsubmit="submitOrder(event)">
  <div class="omx-sp">
    ${img ? `<img ${srcNho(img, 240)} alt="${esc(productName)}">` : `<div class="om-ph">${ic('flower')}</div>`}
    <div class="omx-sp-t">
      <div class="om-name">${esc(productName)}</div>
      ${price ? `<div class="om-price">${esc(price)}</div>` : ''}
    </div>
    <div class="qty-step">
      <button type="button" onclick="stepQty(-1)" aria-label="Bớt 1">${ic('minus')}</button>
      <input type="number" id="orderQty" min="1" max="99" value="1" inputmode="numeric" aria-label="Số lượng">
      <button type="button" onclick="stepQty(1)" aria-label="Thêm 1">${ic('plus')}</button>
    </div>
  </div>

  <!-- maxlength khớp giới hạn của place_order (supabase/15): dài hơn thì database CẮT NGẦM, khách không biết.
       Ghi chú 800 vì database giữ 1000 ký tự cho cả "Người nhận: …" + "Giờ giao: …" + ghi chú. -->
  <div class="omx-grp">
    <div class="omx-gt">${ic('user')}Người đặt</div>
    <label class="omx-in">${ic('user')}<input type="text" id="orderName" required maxlength="100" placeholder="Tên của bạn" autocomplete="name"></label>
    <label class="omx-in">${ic('phone')}<input type="tel" id="orderPhone" required maxlength="20" placeholder="Số điện thoại" autocomplete="tel"></label>
  </div>

  <div class="omx-grp">
    <div class="omx-gt">${ic('heart')}Người nhận</div>
    <div class="omx-chips" id="omNhan">
      <button type="button" class="om-chip2 on" data-v="0" onclick="chonNguoiNhan(this)">Tôi nhận</button>
      <button type="button" class="om-chip2" data-v="1" onclick="chonNguoiNhan(this)">Tặng người khác</button>
    </div>
    <div id="omNhanKhac" style="display:none">
      <label class="omx-in">${ic('user')}<input type="text" id="orderRecvName" maxlength="60" placeholder="Tên người nhận"></label>
      <label class="omx-in">${ic('phone')}<input type="tel" id="orderRecvPhone" maxlength="20" placeholder="SĐT người nhận (để shop gọi khi giao)"></label>
    </div>
  </div>

  <div class="omx-grp">
    <div class="omx-gt">${ic('truck')}Giao</div>
    <label class="omx-in">${ic('pin')}<input type="text" id="orderAddress" required maxlength="300" placeholder="Địa chỉ giao: số nhà, ngõ, đường, phường…" autocomplete="street-address"></label>
    <div class="omx-lb">Ngày giao</div>
    <div class="omx-chips" id="omNgay">
      <button type="button" class="om-chip2" data-d="1" onclick="chonNgayGiao(this)">Ngày mai</button>
      <button type="button" class="om-chip2" data-d="2" onclick="chonNgayGiao(this)">Ngày kia</button>
      <span class="omx-lich-wrap">
        <button type="button" class="om-chip2" id="omNgayKhac" onclick="moLichGiao()">${ic('cal')}<span>Chọn ngày</span></button>
        <div class="omx-lich" id="omLich" style="display:none"></div>
      </span>
    </div>
    <input type="hidden" id="orderDate" value="${_tomorrow}">
    <div class="omx-lb">Giờ giao mong muốn <small>không bắt buộc</small></div>
    <div class="bxg" id="omGio"></div>
    <input type="hidden" id="orderTime">
  </div>

  <div class="omx-more">
    <button type="button" class="omx-mo" onclick="this.classList.toggle('open')">${ic('plus')}<span>Lời nhắn trên thiếp</span><small>tuỳ chọn</small></button>
    <div class="omx-than"><label class="omx-in"><textarea id="orderMessage" rows="2" maxlength="500" placeholder="VD: Chúc mừng sinh nhật…"></textarea></label></div>
    <button type="button" class="omx-mo" onclick="this.classList.toggle('open')">${ic('plus')}<span>Ghi chú / yêu cầu thêm</span><small>tuỳ chọn</small></button>
    <div class="omx-than"><label class="omx-in"><textarea id="orderNote" rows="2" maxlength="800" placeholder="VD: kèm thiệp, nơ, giỏ mây…"></textarea></label></div>
    <button type="button" class="omx-mo" onclick="this.classList.toggle('open')">${ic('plus')}<span>Nhận xác nhận qua email</span><small>tuỳ chọn</small></button>
    <div class="omx-than"><label class="omx-in">${ic('mail')}<input type="email" id="orderEmail" maxlength="200" placeholder="VD: minhanh@gmail.com" autocomplete="email"></label></div>
  </div>

  <!-- Bẫy bot: người thật không thấy ô này; bot tự điền là bị loại -->
  <div class="hp-field" aria-hidden="true">
    <label>Website</label>
    <input type="text" id="orderWebsite" tabindex="-1" autocomplete="off">
  </div>

  <!-- Đồng ý điều khoản dữ liệu (21/12/2026, Luật Bảo vệ dữ liệu cá nhân 2025): khách TỰ tick (không tick sẵn) mới gửi được.
       Tóm tắt mở ngay tại chỗ; bản đầy đủ ở chinh-sach#du-lieu. Sửa ý nào ở đây thì sửa cả mục đó trong chinh-sach.html. -->
  <div class="dy">
    <label class="dy-o"><input type="checkbox" id="orderDongY" onchange="if (this._loiO) xoaLoiO(this)"><span class="dy-hop">${ic('check')}</span>
      <span>Mình đồng ý để shop dùng thông tin trên để <b>làm và giao hoa</b> (gọi, nhắn về đơn; gửi email xác nhận nếu có điền), theo
      <button type="button" class="dy-link" onclick="event.preventDefault(); const t = document.getElementById('dyThan'); t.hidden = !t.hidden">Điều khoản dữ liệu</button>.</span></label>
    <div class="dy-than" id="dyThan" hidden>
      <ul>
        <li><b>Shop nhận:</b> tên, SĐT người đặt; tên, SĐT người nhận (nếu tặng); địa chỉ, ngày giờ giao; lời nhắn; email (nếu điền).</li>
        <li><b>Chỉ dùng để:</b> làm hoa, giao hoa, liên hệ về đơn này. Không quảng cáo, không bán hay chia sẻ cho bên khác.</li>
        <li><b>Ai xem được:</b> chỉ 2 người của shop, qua tài khoản quản trị có mật khẩu.</li>
        <li><b>Lưu bao lâu:</b> chỉ trong thời gian cần cho đơn hoa và sổ sách của tiệm.</li>
        <li><b>Quyền của bạn:</b> xem, sửa, xoá, rút lại đồng ý bất cứ lúc nào — chỉ cần nhắn shop.</li>
      </ul>
      <a href="chinh-sach#du-lieu" target="_blank" rel="noopener">Đọc đầy đủ ở trang Chính sách →</a>
    </div>
  </div>

  <div class="omx-ft">
    <div class="omx-ft-r">
      <div class="omx-tong"><small>Tạm tính</small><b>${price ? esc(price) : 'Shop báo giá'}</b></div>
      <button type="submit" class="btn btn-primary order-submit" id="orderSubmitBtn">Gửi đơn</button>
    </div>
    <p class="om-foot-note">Giao tận nơi · Duyệt ảnh trước khi giao · <a href="chinh-sach" target="_blank" rel="noopener">Chính sách</a></p>
  </div>
</form>`;
  // Đặt theo ảnh Khoảnh khắc (có ảnh, không có mã mẫu) → ghi chú kèm link ảnh cho shop biết khách chọn ảnh nào
  if (imgOverride && !productId) document.getElementById('orderNote').value = `Đặt theo mẫu ảnh: ${imgOverride}`;
  _lichThang = _tomorrow.slice(0, 7)
  dongBoNgayGiao();
  document.getElementById('orderOverlay').classList.add('open');
  // Giờ giao = bánh xe cuộn giờ | phút (banhXeGio, js/dungchung.js) — y hệt form admin (26/09/2026).
  // Dựng SAU khi form hiện: khung ẩn thì bánh xe không cuộn tới đúng chỗ được.
  const oTime = document.getElementById('orderTime');
  banhXeGio(document.getElementById('omGio'), { lay: () => oTime.value, dat: v => { oTime.value = v; }, gon: true });   // web: chỉ bánh xe, không chữ bên cạnh
}

// ── Chip trong form đặt hoa ──
function chonNguoiNhan(btn) {
  document.querySelectorAll('#omNhan .om-chip2').forEach(b => b.classList.toggle('on', b === btn));
  const khac = btn.dataset.v === '1';
  document.getElementById('omNhanKhac').style.display = khac ? '' : 'none';
  if (khac) document.getElementById('orderRecvName').focus();
}
function _ngayCach(n) { const d = new Date(); d.setDate(d.getDate() + n); return d.toLocaleDateString('sv-SE'); }
function chonNgayGiao(btn) {
  document.getElementById('orderDate').value = _ngayCach(Number(btn.dataset.d));
  document.getElementById('omLich').style.display = 'none';
  dongBoNgayGiao();
}
// Tô chip ngày đang chọn; ngày khác "mai/kia" thì chip lịch hiện ngày đó (dd/mm)
function dongBoNgayGiao() {
  const v = document.getElementById('orderDate')?.value || '';
  let trung = false;
  document.querySelectorAll('#omNgay .om-chip2[data-d]').forEach(b => {
    const on = v === _ngayCach(Number(b.dataset.d)); b.classList.toggle('on', on); if (on) trung = true;
  });
  const k = document.getElementById('omNgayKhac');
  if (!k) return;
  k.classList.toggle('on', !!v && !trung);
  k.querySelector('span').textContent = v && !trung ? v.slice(8, 10) + '/' + v.slice(5, 7) : 'Chọn ngày';
}

// Lịch tự vẽ (thay <input type="date">): không chọn được ngày đã qua
let _lichThang = null;
function moLichGiao() {
  const pop = document.getElementById('omLich');
  if (pop.style.display !== 'none') { pop.style.display = 'none'; return; }
  _lichThang = (document.getElementById('orderDate').value || _ngayCach(1)).slice(0, 7);
  veLichGiao(); pop.style.display = 'block';
}
function doiThangLich(n) {
  const [y, m] = _lichThang.split('-').map(Number);
  _lichThang = new Date(y, m - 1 + n, 1).toLocaleDateString('sv-SE').slice(0, 7);
  veLichGiao();
}
function veLichGiao() {
  const pop = document.getElementById('omLich');
  const [y, m] = _lichThang.split('-').map(Number);
  const homNay = _ngayCach(0), chon = document.getElementById('orderDate').value;
  const dau = (new Date(y, m - 1, 1).getDay() + 6) % 7, soNgay = new Date(y, m, 0).getDate();
  let o = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map(t => `<span class="ol-dow">${t}</span>`).join('');
  for (let i = 0; i < dau; i++) o += '<span></span>';
  for (let d = 1; d <= soNgay; d++) {
    const ds = `${_lichThang}-${String(d).padStart(2, '0')}`;
    const qua = ds < homNay;
    o += `<button type="button" class="ol-d${ds === chon ? ' on' : ''}${ds === homNay ? ' nay' : ''}" ${qua ? 'disabled' : `onclick="chonNgayLich('${ds}')"`}>${d}</button>`;
  }
  const lui = _lichThang <= homNay.slice(0, 7);
  pop.innerHTML = `
<div class="ol-h">
  <button type="button" onclick="doiThangLich(-1)" ${lui ? 'disabled' : ''} aria-label="Tháng trước">${ic('left')}</button>
  <b>Tháng ${m}/${y}</b>
  <button type="button" onclick="doiThangLich(1)" aria-label="Tháng sau">${ic('right')}</button>
</div>
<div class="ol-g">${o}</div>`;
}
function chonNgayLich(ds) {
  document.getElementById('orderDate').value = ds;
  document.getElementById('omLich').style.display = 'none';
  dongBoNgayGiao();
}
// Bấm ra ngoài lịch thì đóng. Chặn lỗi "tự đóng khi bấm ‹ ›": nút vừa bấm bị vẽ lại
// (gỡ khỏi trang) → closest() trả null → tưởng bấm ra ngoài. Xem CLAUDE.md (bẫy popover).
document.addEventListener('click', e => {
  const pop = document.getElementById('omLich');
  if (!pop || pop.style.display === 'none' || !e.target.isConnected) return;
  if (!e.target.closest('.omx-lich-wrap')) pop.style.display = 'none';
});

// Ô không hợp lệ (vd email sai) nằm trong mục đang GẤP → trình duyệt chặn gửi nhưng không đưa
// khách tới ô đó được (ô bị ẩn) → khách bấm "Gửi đơn" mà không thấy gì xảy ra. Mở mục ra trước.
document.addEventListener('invalid', e => {
  const than = e.target && e.target.closest && e.target.closest('.omx-than');
  if (than && than.previousElementSibling) than.previousElementSibling.classList.add('open');
}, true);

// Nút −/+ của ô Số lượng. Giữ trong 1–99 để không có đơn 0 bó hay gõ nhầm 1000.
function stepQty(delta) {
  const el = document.getElementById('orderQty');
  if (!el) return;
  el.value = Math.min(99, Math.max(1, (parseInt(el.value, 10) || 1) + delta));
}

function closeOrderModal() {
  // Đóng có hiệu ứng (form mờ đi + hạ xuống) — form thật đóng NGAY, bản sao diễn cảnh đóng (dongCoMa, js/dungchung.js)
  const ov = document.getElementById('orderOverlay');
  if (ov && ov.classList.contains('open')) dongCoMa(ov, () => ov.classList.remove('open'));
  unlockBodyScroll();
}

// Phím Esc: đóng nhanh form đặt hoa hoặc menu đang mở (lightbox tự xử lý Esc riêng)
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  const overlay = document.getElementById('orderOverlay');
  if (overlay && overlay.classList.contains('open')) { closeOrderModal(); return; }
  const links = document.getElementById('navLinks');
  if (links && links.classList.contains('open')) {
    links.classList.remove('open');
    const t = document.getElementById('menuToggle');
    if (t) t.innerHTML = ic('menu');
  }
});

async function submitOrder(event) {
  event.preventDefault();
  const btn = document.getElementById('orderSubmitBtn');
  btn.disabled = true;
  btn.textContent = 'Đang gửi…';

  // Bẫy bot: ô ẩn có giá trị nghĩa là bot điền → giả vờ thành công, không tạo đơn
  if (document.getElementById('orderWebsite')?.value) {
    document.getElementById('orderModalBody').innerHTML = `
<div class="order-success"><div class="o-icon">${ic('check')}</div><h3>Đã nhận đơn của bạn!</h3></div>`;
    return;
  }

  const phone = document.getElementById('orderPhone').value.trim();
  const email = (document.getElementById('orderEmail')?.value || '').trim();

  // SĐT là đường shop gọi lại xác nhận — gõ thiếu/thừa số là mất đơn mà không ai biết.
  // Kiểm nới tay: bỏ dấu cách/chấm/gạch/ngoặc rồi mới xét, chấp cả 0… lẫn +84…
  const phoneDigits = normalizePhone(phone);
  if (!isValidPhone(phone)) {
    btn.disabled = false;
    btn.textContent = 'Gửi đơn';
    focusOrderField('orderPhone', 'Số điện thoại chưa đúng — cần 10 số, bắt đầu bằng 0');
    return;
  }

  // Email không bắt buộc — nhưng đã điền thì phải đúng định dạng
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    btn.disabled = false;
    btn.textContent = 'Gửi đơn';
    focusOrderField('orderEmail', 'Email chưa đúng — VD: ten@gmail.com');
    return;
  }

  // Chưa tick đồng ý điều khoản dữ liệu → chưa được gửi (luật: khách phải tự đồng ý, không được ngầm định)
  if (!document.getElementById('orderDongY')?.checked) {
    btn.disabled = false;
    btn.textContent = 'Gửi đơn';
    focusOrderField('orderDongY', 'Bạn tick vào ô đồng ý để shop được dùng thông tin giao hoa nhé');
    return;
  }

  const tangKhac = document.querySelector('#omNhan .om-chip2.on')?.dataset.v === '1';
  const ghiChu = ghepGhiChuDon({
    nguoiNhan: tangKhac ? document.getElementById('orderRecvName').value : '',
    sdtNhan:   tangKhac ? document.getElementById('orderRecvPhone').value : '',
    gio:       document.getElementById('orderTime').value,
    ghiChu:    document.getElementById('orderNote').value,
  });

  const { data: maMoi, error } = await sb.rpc('place_order', {
    p_phone: phoneDigits,   // lưu dạng đã chuẩn hoá để sổ khách không bị trùng
    p_name: document.getElementById('orderName').value.trim(),
    p_address: document.getElementById('orderAddress').value.trim(),
    p_product_id: _orderProduct.id,
    p_product_name: _orderProduct.name,
    p_quantity: parseInt(document.getElementById('orderQty').value) || 1,
    p_delivery_date: document.getElementById('orderDate').value || null,
    p_message_card: document.getElementById('orderMessage').value.trim() || null,
    p_note: ghiChu || null,
    p_delivery_area: null,   // đã bỏ ô này ở cả web khách lẫn admin
    p_email: email || null,
  });

  // Shop vừa chuyển sang chế độ trưng bày trong lúc khách đang điền (database từ chối — SQL 38) → mời nhắn shop
  if (error && /TAM_NGUNG_DAT_HANG/.test(error.message || '')) {
    if (contactInfo) contactInfo.dat_hang_web = false;
    apCheDoBan();
    return moBangNhan(_orderProduct.id, _orderProduct.name);
  }
  if (error) {
    btn.disabled = false;
    btn.textContent = 'Gửi đơn';
    // QUA_NHIEU_DON = database chống spam (supabase/15: 1 SĐT tối đa 3 đơn / 10 phút)
    showMiniToast(/QUA_NHIEU_DON/.test(error.message || '')
      ? 'Shop đã nhận mấy đơn liền từ số này rồi — bạn nhắn Zalo để shop hỗ trợ nhanh nhé.'
      : 'Có lỗi xảy ra, vui lòng thử lại hoặc nhắn Zalo.');
    return;
  }

  doLuong('generate_lead', { item_id: String(_orderProduct.id), item_name: _orderProduct.name });
  veDatXong(maMoi, phone, email);
}

// Màn "Đã nhận đơn" (tách riêng 08/10/2026 để trang demo vẽ được mà không phải gửi đơn thật)
// Đặt xong (07/11/2026, shop chọn): cánh hồng / đào / trắng rơi nhẹ ~3 giây trên màn "Đã nhận đơn" — khoảnh khắc mỗi khách
// chỉ gặp 1 lần nên được "làm màu". Không chặn bấm (pointer-events: none), tự gỡ, tắt khi máy bật giảm chuyển động.
function canhHoaRoi() {
  if (giamChuyenDong() || !document.body.animate) return;
  const MAU = ['#F8BBD0', '#F48FB1', '#FFCDD2', '#FFE0B2', '#FFF3E0', '#C8E6C9', '#F3E5F5'];
  const lop = document.createElement('div');
  lop.className = 'canh-hoa-roi'; lop.setAttribute('aria-hidden', 'true');
  const W = innerWidth, H = innerHeight;
  for (let i = 0; i < 26; i++) {
    const c = document.createElement('i'), co = 9 + Math.random() * 9;
    c.style.cssText = `width:${co}px;height:${co * 1.25}px;left:${Math.random() * W}px;background:${MAU[i % MAU.length]}`;
    lop.appendChild(c);
    const lac = (Math.random() - .5) * 140, xoay = (Math.random() - .5) * 720;
    c.animate([
      { transform: 'translate(0,0) rotate(0deg)', opacity: 0 },
      { opacity: 1, offset: .08 },
      { transform: `translate(${lac * .6}px,${H * .45}px) rotate(${xoay * .5}deg)`, offset: .5 },
      { transform: `translate(${lac}px,${H + 40}px) rotate(${xoay}deg)`, opacity: .9 },
    ], { duration: 2200 + Math.random() * 1600, delay: Math.random() * 500, easing: 'cubic-bezier(.3,.1,.5,1)', fill: 'both' });
  }
  document.body.appendChild(lop);
  setTimeout(() => lop.remove(), 4600);
}

function veDatXong(maMoi, phone, email) {
  setTimeout(canhHoaRoi, 250);
  const zalo = zaloURL(contactInfo?.zalo || contactInfo?.phone);
  document.getElementById('orderModalBody').innerHTML = `
<div class="order-success">
  <div class="o-icon">${ic('check')}</div>
  <h3>Đã nhận đơn của bạn!</h3>
  <p class="os-txt">
    Shop sẽ gọi / nhắn Zalo số <strong>${esc(phone)}</strong> trong <strong>15–30 phút</strong> để xác nhận.
    Ảnh bó hoa sẽ gửi bạn duyệt trước khi giao.
    ${email ? `<br>Xác nhận đơn đã gửi tới <strong>${esc(email)}</strong>.` : ''}
  </p>
  ${maMoi ? `<div class="os-ma">Mã đơn: <b>${maDon(maMoi)}</b></div>` : ''}
  ${khoiChuyenKhoan(maMoi)}
  <div class="os-nut">
    <a href="${esc(zalo)}" target="_blank" rel="noopener" class="btn btn-primary">${ic('chat')}Nhắn Zalo cho shop</a>
    <a href="san-pham" class="btn btn-outline">Xem thêm mẫu hoa</a>
  </div>
</div>`;
}

// Chuyển khoản trước — KHÔNG bắt buộc, số tiền khách tự chọn (cọc 1 phần hay trả đủ đều được).
// Gấp sẵn cho màn cảm ơn gọn; shop chưa nhập tài khoản (admin → Liên hệ) thì không hiện gì.
// Mã QR không kèm số tiền: khách tự gõ; nội dung LT<mã đơn> để shop dò ra đúng đơn.
function khoiChuyenKhoan(maMoi) {
  const tk = taiKhoanCk(contactInfo);
  if (!tk || !maMoi) return '';
  const nd = noiDungCk(maMoi);
  return `
<details class="os-ck">
  <summary>${ic('card')}<span>Chuyển khoản trước <small>không bắt buộc</small></span>${ic('down')}</summary>
  <div class="os-ck-than">
    <p>Bạn có thể chuyển trước một phần (cọc) hoặc toàn bộ. Quét mã bằng app ngân hàng, gõ số tiền,
       <b>giữ nguyên nội dung ${nd}</b> để shop đối chiếu đúng đơn của bạn.</p>
    <img src="${esc(linkQrCk(tk, 0, nd))}" alt="Mã QR chuyển khoản cho đơn ${maDon(maMoi)}" class="os-ck-qr" onerror="this.remove()">
    <div class="os-ck-tt">
      <div><span>Ngân hàng</span><b>${esc(tk.ten)}</b></div>
      <div><span>Số tài khoản</span><b>${tk.stk}</b><button type="button" onclick="chepCk('${tk.stk}', 'số tài khoản')">Chép</button></div>
      ${tk.chu ? `<div><span>Chủ tài khoản</span><b>${esc(tk.chu)}</b></div>` : ''}
      <div><span>Nội dung</span><b>${nd}</b><button type="button" onclick="chepCk('${nd}', 'nội dung')">Chép</button></div>
    </div>
    <p class="os-ck-nho">Chuyển xong bạn nhắn Zalo cho shop 1 câu nhé — shop xác nhận lại ngay.</p>
    ${canhBaoLuaDao(tk)}
  </div>
</details>`;
}

// Cảnh báo lừa đảo (08/10/2026): kẻ gian có thông tin đơn có thể gọi khách "báo chuyển khoản" vào tài khoản khác.
// Dặn khách: chỉ đúng 1 tài khoản, tên người nhận trong app ngân hàng phải khớp, shop không bao giờ gọi đòi chuyển gấp.
function canhBaoLuaDao(tk) {
  return `<div class="canh-bao-ld">${ic('shield')}<span><b>Cẩn thận lừa đảo:</b> shop chỉ nhận tiền vào đúng tài khoản này${tk?.chu
    ? ` — trước khi bấm chuyển, kiểm tra tên người nhận trong app ngân hàng phải là <b>${esc(tk.chu)}</b>` : ''}.
    Shop <b>không bao giờ</b> gọi điện / nhắn tin bảo bạn chuyển vào tài khoản khác, chuyển gấp hay chuyển thêm tiền.
    Gặp trường hợp đó, đừng chuyển — nhắn Zalo shop để kiểm tra.</span></div>`;
}

// Trang Chính sách (mục hỏi đáp lừa đảo): ghi rõ tài khoản chính thức duy nhất, lấy từ database
function veTkChinhThuc() {
  const tk = taiKhoanCk(contactInfo), el = document.getElementById('ckChinhThuc');
  if (!tk || !el) return;
  el.innerHTML = `Tài khoản chính thức duy nhất của shop: <strong>${esc(tk.ten)} · ${tk.stk}</strong>${tk.chu
    ? ` — tên người nhận <strong>${esc(tk.chu)}</strong>` : ''}. Trước khi chuyển, kiểm tra tên người nhận hiện trong app ngân hàng phải khớp.`;
}

async function chepCk(chu, ten) {
  try { await navigator.clipboard.writeText(chu); }
  catch (_) {
    const t = document.createElement('textarea'); t.value = chu; t.style.cssText = 'position:fixed;opacity:0';
    document.body.appendChild(t); t.select(); document.execCommand('copy'); t.remove();
  }
  showMiniToast('Đã chép ' + ten);
}

// ─── Banner ───────────────────────────────────────────────
// Dải thông báo đầu trang hiện NGAY từ trang thứ 2 trở đi (07/11/2026): trước đây dải chỉ hiện khi tải xong
// contact (~2,5 giây trên 4G chậm) → đẩy cả trang xuống 73px ngay lúc khách đang đọc (xô bố cục, đo được ở mọi
// trang khi shop bật thông báo). Giờ máy nhớ chữ thông báo lần trước (primeBanner lúc mở trang), contact tải về
// thì sửa lại cho đúng (đổi chữ / tắt). Lần đầu vào web vẫn phải chờ — riêng trang chủ đã hỏi contact sớm từ <head>.
const BANNER_NHO = 'lt_banner';
function veBanner(chu) {
  const el = document.getElementById('siteBanner');
  if (!el) return;
  try { if (sessionStorage.getItem('banner_dismissed')) chu = ''; } catch (_) {}   // máy chặn bộ nhớ → cứ hiện
  if (chu) document.getElementById('bannerText').textContent = chu;
  el.style.display = chu ? 'block' : 'none';
}
function primeBanner() { veBanner(docNho(BANNER_NHO)); }
function loadBanner() {
  if (!contactInfo) return;   // không tải được contact (mất mạng) → giữ nguyên như đang hiện
  const chu = contactInfo.banner_active && contactInfo.banner_text ? String(contactInfo.banner_text) : '';
  try { chu ? localStorage.setItem(BANNER_NHO, chu) : localStorage.removeItem(BANNER_NHO); } catch (_) {}
  veBanner(chu);
}

function closeBanner() {
  const el = document.getElementById('siteBanner');
  if (el) el.style.display = 'none';
  try { sessionStorage.setItem('banner_dismissed', '1'); } catch (_) {}
}

// ─── Testimonials ─────────────────────────────────────────
async function loadTestimonials() {
  const grid = document.getElementById('testimonialsGrid');
  if (!grid) return;
  const { data } = await sb.from('testimonials').select('*').eq('active', true).order('order_index');
  if (!data?.length) { grid.closest('section')?.remove(); return; }
  grid.innerHTML = data.map(t => `
<div class="testimonial-card reveal">
  <p class="testimonial-quote">${esc(t.content)}</p>
  <div class="testimonial-author">
    <span class="testimonial-name">${esc(t.name)}</span>
    ${t.context ? `<span class="testimonial-context">— ${esc(t.context)}</span>` : ''}
  </div>
</div>`).join('');
  initScrollReveal(grid);
}

// ─── Product Detail Carousel ─────────────────────────────
// 07/11/2026: khung ảnh là khung CUỘN NGANG bắt dính từng ảnh (CSS phần 8) → khách vuốt tay như album điện thoại. Mũi tên /
// ảnh nhỏ chỉ cuộn khung tới ảnh đó; ảnh nhỏ sáng theo vị trí cuộn. BỎ tự chuyển 5 giây (ảnh tự nhảy lúc khách đang ngắm).
// Trước đó: dịch bằng transform → không vuốt được, chỉ bấm 2 mũi tên nhỏ.
function _carIdx() {
  const track = document.getElementById('carouselTrack');
  return track && track.clientWidth ? Math.round(track.scrollLeft / track.clientWidth) : 0;
}
function _carGoTo(i) {
  const track = document.getElementById('carouselTrack');
  if (!track) return;
  const n = track.children.length;
  track.scrollTo({ left: ((i + n) % n) * track.clientWidth, behavior: giamChuyenDong() ? 'auto' : 'smooth' });
}
function _carMove(dir) { _carGoTo(_carIdx() + dir); }
function _carTheoDoi() {
  const track = document.getElementById('carouselTrack');
  if (!track) return;
  let hen = 0;
  track.addEventListener('scroll', () => {
    if (hen) return;
    hen = requestAnimationFrame(() => {
      hen = 0;
      const i = _carIdx();
      document.querySelectorAll('.carousel-thumb').forEach((t, idx) => t.classList.toggle('active', idx === i));
    });
  }, { passive: true });
}

function buildDetailImage(imgs, name, s) {
  if (!imgs.length) {
    return `<div class="detail-img"><div class="detail-img-ph" style="background:${s.bg}">${s.emoji}</div></div>`;
  }
  if (imgs.length === 1) {
    return `<div class="detail-img"><img ${srcNho(imgs[0], 1000)} alt="${esc(name)}"></div>`;
  }
  const slides = imgs.map(url => `<img ${srcNho(url, 1000)} alt="${esc(name)}">`).join('');
  const thumbs = imgs.map((url, i) =>
    `<img ${srcNho(url, 200)} class="carousel-thumb${i===0?' active':''}" onclick="_carGoTo(${i})" alt="${esc(name)} ${i+1}">`
  ).join('');
  return `
<div class="detail-carousel">
  <div class="carousel-main">
    <button type="button" class="carousel-arrow carousel-prev" onclick="_carMove(-1)" aria-label="Ảnh trước">${ic('left')}</button>
    <div class="carousel-track" id="carouselTrack">${slides}</div>
    <button type="button" class="carousel-arrow carousel-next" onclick="_carMove(1)" aria-label="Ảnh sau">${ic('right')}</button>
  </div>
  <div class="carousel-thumbs">${thumbs}</div>
</div>`;
}

// ─── Product Detail Page ──────────────────────────────────
async function loadProductDetail() {
  const content = document.getElementById('detailContent');
  if (!content) return;

  const id = new URLSearchParams(location.search).get('id');
  if (!id) { content.innerHTML = '<div class="loading"><p>Không tìm thấy sản phẩm.</p></div>'; return; }

  // contact: lấy "Thông tin chung" (contact.thong_tin_chung). select('*') để chưa chạy SQL 28 cũng không lỗi.
  // Dùng chung lời hỏi của loadContact() (đã chạy trước ở DOMContentLoaded) — không hỏi lần 2.
  const [{ data: p, error: loiSp }, , { data: lienHe }] = await Promise.all([
    sb.from('products').select('*').eq('id', id).maybeSingle(),
    loadBst(),
    (_contactReady || sb.from('contact').select('*').eq('id', 1).maybeSingle()).then(r => r, () => ({ data: null })),
  ]);
  // Mất mạng ≠ không có mẫu: trước đây mạng chập chờn cũng báo "Sản phẩm không tồn tại" → khách tưởng hết mẫu
  if (loiSp && loiSp.code !== '22P02') {   // 22P02 = id không phải số (link gõ sai) → coi như không có
    content.innerHTML = `<div class="loading"><div class="l-icon">${ic('wifi')}</div><p>Không tải được mẫu hoa — mạng có thể đang chập chờn.</p>
      <button type="button" class="btn btn-outline" style="margin-top:14px" onclick="loadProductDetail()">Thử lại</button></div>`;
    return;
  }
  if (!p) { content.innerHTML = '<div class="loading"><p>Sản phẩm không tồn tại.</p><a href="san-pham" class="btn btn-outline" style="margin-top:14px">Xem các mẫu hoa</a></div>'; return; }
  _prodCache[p.id] = { image: p.images?.[0] || p.image, price: p.price };   // cho header form đặt

  document.title = `${p.name} — Ler & Ther Blooming`;
  // Có thể chạy trước khi đo lường bật xong — doLuong tự xếp hàng chờ
  doLuong('view_item', {
    item_id: String(p.id), item_name: p.name,
    item_category: bstCuaMau(p.id).map(c => c.name).join(', '),
  });
  const _ogTitle = document.querySelector('meta[property="og:title"]');
  const _ogDesc  = document.querySelector('meta[property="og:description"]');
  const _ogImg   = document.querySelector('meta[property="og:image"]');
  if (_ogTitle) _ogTitle.content = `${p.name} — Ler & Ther Blooming`;
  if (_ogDesc)  _ogDesc.content  = (p.description || '').replace(/\s*\n\s*/g, ' · ');
  if (_ogImg && p.images?.length) _ogImg.content = p.images[0];
  else if (_ogImg && p.image)     _ogImg.content = p.image;

  const s = catStyle(p.category);
  const imgs = (p.images?.length ? p.images : null) || (p.image ? [p.image] : []);
  const imgSection = buildDetailImage(imgs, p.name, s);
  const cap = tachCaption(p.description);   // null = mô tả không theo khuôn → hiện chữ thường
  // Dòng chung cho mọi mẫu (shop sửa ở admin → Sản phẩm → "Thông tin chung"); dòng riêng của mẫu trùng thì bỏ bớt
  const chung = dongThongTinChung(lienHe?.thong_tin_chung);

  content.innerHTML = `
<div class="detail-wrap">
  ${imgSection}
  <div class="detail-info">
    <a href="san-pham" class="detail-back">${ic('left')}Quay lại sản phẩm</a>
    ${bstCuaMau(p.id).length
      ? `<div class="detail-bst">${bstCuaMau(p.id).map(c =>
          `<a href="san-pham?bst=${encodeURIComponent(c.slug || '')}">${esc(c.name)}</a>`).join('')}</div>`
      : ''}
    <h1 class="detail-name">${esc(p.name)}</h1>
    ${cap ? `<div class="detail-nick">“${esc(cap.bietDanh)}”</div>` : ''}
    <div class="detail-gia-hang">
      <div class="detail-price">${esc(fmtPrice(p.price))}</div>
      <button type="button" class="detail-chia-se" onclick="chiaSeMau(${p.id}, '${jsAttr(p.name)}')">${ic('send')}<span>Gửi cho bạn</span></button>
    </div>
    ${mauDangAn(p) ? `<div class="detail-tam-an">${ic('info')}<span>Mẫu này shop đang tạm ngừng — bạn vẫn nhắn shop hỏi được, hoặc xem <a href="san-pham">các mẫu đang có</a>.</span></div>` : ''}
    <!-- Nút đặt / nhắn shop NGAY DƯỚI GIÁ (24/12/2026): trước đây nằm sau thành phần + thông tin chung → laptop 1366×657 phải cuộn
         mới thấy. Điện thoại: CSS ghim khối này xuống đáy màn hình (vị trí trong trang không ảnh hưởng) -->
    <div class="detail-actions">
      <a href="#" class="btn btn-outline order-btn detail-zalo khi-ban" data-product="${encodeURIComponent(p.name)}" aria-label="Hỏi qua Zalo">
        ${ic('chat')}<span>Hỏi qua Zalo</span>
      </a>
      <button type="button" class="btn btn-primary" onclick="openOrderModal(${p.id}, '${jsAttr(p.name)}')">
        <span class="khi-ban">Đặt mẫu này</span><span class="khi-tb">${ic('chat')}Nhắn shop đặt mẫu này</span>
      </button>
    </div>
    <!-- Trưng bày + MÁY TÍNH: hiện luôn các kênh (khỏi bấm thêm 1 lần). Điện thoại ẩn hàng này, dùng nút ghim đáy ở trên -->
    <div class="detail-kenh khi-tb">
      <div class="detail-kenh-t">Đặt mẫu này qua tin nhắn — tên mẫu tự chép sẵn, bạn chỉ cần dán vào.</div>
      <div class="detail-kenh-hang">${nutKenhHTML(p.name)}</div>
    </div>
    ${cap ? `<div class="detail-cap">
      ${cap.thanhPhan.length ? `<div class="detail-tp">${cap.thanhPhan.map(t => `<span>${esc(t)}</span>`).join('')}</div>` : ''}
      ${cap.chuKhoa ? `<div class="detail-kw">${esc(cap.chuKhoa)}</div>` : ''}
    </div>` : `<p class="detail-desc">${esc(p.description)}</p>`}
    <div class="detail-cam">
      ${cap?.phuHop ? `<div>${ic('heart')}${esc(cap.phuHop)}</div>` : ''}
      ${(cap?.them || []).filter(d => !chung.some(c => cungDongTtc(c, d))).map(d => `<div>${ic('leaf')}${esc(d)}</div>`).join('')}
      ${chung.map(d => `<div>${ic(bieuTuongTtc(d))}${esc(d)}</div>`).join('')}
    </div>
  </div>
</div>
${khoiCachDat(lienHe)}`;

  // Google: mô tả + địa chỉ gốc của đúng mẫu này + thẻ thông tin sản phẩm (tên, ảnh, giá) — xem thongTinGoogleMau()
  const moTa = cap ? [`“${cap.bietDanh}”`, cap.thanhPhan.join(', '), cap.chuKhoa].filter(Boolean).join(' · ')
                   : String(p.description || '').replace(/\s*\n\s*/g, ' · ');
  // Mẫu chưa có mô tả (shop vừa đăng) vẫn có tên + giá; câu thay thế giống trang chia sẻ (cong-cu/tao-trang-chia-se.py, mo_ta)
  const _moTaMeta = document.querySelector('meta[name="description"]');
  if (_moTaMeta) _moTaMeta.content = `${p.name} — ${fmtPrice(p.price)}. ${moTa || 'Xem ảnh, giá và đặt mẫu hoa này tại Ler & Ther Blooming.'}`.slice(0, 300);
  datLinkGoc(`chi-tiet?id=${p.id}`);
  datThongTinGoogle(thongTinGoogleMau(p, imgs, moTa));

  wireOrderButtons();
  if (imgs.length > 1) _carTheoDoi();
  loadRelated(p.id);
}

// ─── Cách đặt hoa 3 bước + 3 câu hay hỏi, ngay dưới mẫu (24/12/2026) ─────
// Hỏi đáp đủ nằm tận cuối trang Chính sách nên ít khách thấy. 2 câu "giao trong ngày" + "thanh toán" GIỐNG HỆT Hỏi đáp ở
// chinh-sach.html (test-web-khach so khớp từng chữ) — sửa 1 bên thì sửa cả bên kia. Câu "phí giao" lấy đúng chữ shop viết ở
// admin → Cài đặt web (contact.policy_delivery); shop để trống thì không có câu này. Hai bộ chữ .khi-ban / .khi-tb: web đang
// nhận đặt hàng / đang trưng bày (CSS tự ẩn bộ không dùng).
function khoiCachDat(lienHe) {
  const phiGiao = String(lienHe?.policy_delivery || '').trim();
  return `
<div class="cach-dat">
  <div class="cach-dat-buoc">
    <h2>Cách đặt hoa</h2>
    <ol>
      <li><b>Chọn mẫu</b><span>Xem ảnh, giá và thành phần của mẫu.</span></li>
      <li><b class="khi-ban">Bấm "Đặt mẫu này"</b><b class="khi-tb">Nhắn shop</b><span class="khi-ban">Điền vài thông tin giao hoa — chưa tới 1 phút.</span><span class="khi-tb">Zalo, Messenger hoặc gọi — tên mẫu tự chép sẵn, bạn chỉ cần dán.</span></li>
      <li><b>Duyệt ảnh rồi mới giao</b><span>Shop chụp bó hoa thật gửi bạn xem trước khi giao.</span></li>
    </ol>
  </div>
  <div class="cach-dat-hoi">
    <h2>Câu hỏi thường gặp</h2>
    <details class="faq-item">
      <summary>Shop có giao hoa trong ngày không?</summary>
      <div class="faq-answer">
        Có. Shop ưu tiên giao trong ngày với các đơn nội thành Hà Nội đặt sớm.
        Bạn nhắn Zalo để shop xác nhận khung giờ giao phù hợp nhất.
      </div>
    </details>
    ${phiGiao ? `<details class="faq-item">
      <summary>Phí giao hoa thế nào?</summary>
      <div class="faq-answer">${esc(phiGiao).replace(/\n/g, '<br>')}</div>
    </details>` : ''}
    <details class="faq-item">
      <summary>Thanh toán như thế nào?</summary>
      <div class="faq-answer">
        Bạn có thể trả tiền mặt khi nhận hoa (COD) hoặc chuyển khoản ngân hàng — chuyển trước một phần (cọc)
        hay trả đủ đều được, không bắt buộc. <span class="khi-ban">Sau khi đặt hoa trên web, màn xác nhận có sẵn mã QR của shop.</span><span
        class="khi-tb">Shop gửi số tài khoản và mã QR cho bạn khi chốt đơn qua tin nhắn.</span>
      </div>
    </details>
    <a class="cach-dat-them" href="chinh-sach#hoi-dap">Xem thêm câu hỏi thường gặp${ic('right')}</a>
  </div>
</div>`;
}

// ─── Gửi mẫu cho bạn bè (24/12/2026) ─────────────────────
// Link /mau/<id> = trang chia sẻ có sẵn ảnh + tên + giá → Zalo / Facebook vẽ đúng khung xem trước (trang mẫu thật chỉ có thẻ
// chung vì 2 nơi đó không chạy JS). GitHub tạo các trang này mỗi sáng (cong-cu/tao-trang-chia-se.py); mẫu mới chưa có trang
// thì 404.html tự chuyển sang đúng mẫu. Điện thoại: mở bảng chia sẻ của máy (Zalo, Messenger…); không có thì chép link.
async function chiaSeMau(id, ten) {
  const url = new URL('mau/' + id, document.baseURI).href;
  doLuong('share', { method: navigator.share ? 'bang_chia_se' : 'chep_link', content_type: 'product', item_id: String(id) });
  if (navigator.share) {
    try { await navigator.share({ title: ten, text: ten + ' — Ler & Ther Blooming', url }); return; }
    catch (e) { if (e && e.name === 'AbortError') return; }   // khách tự đóng bảng chia sẻ
  }
  try { await navigator.clipboard.writeText(url); showMiniToast('Đã chép link mẫu — dán vào Zalo, Messenger để gửi nhé'); }
  catch (_) { showMiniToast(url); }   // trình duyệt chặn chép → hiện link để khách tự chép
}

// ─── Thẻ thông tin cho Google (JSON-LD, 24/12/2026) ───────
// Vài dòng ẩn để Google hiểu trang: tiệm hoa ở đâu (trang chủ + Liên hệ), mẫu hoa tên gì, giá bao nhiêu (trang mẫu). Google
// chạy JS nên đọc được thẻ gắn sau khi tải dữ liệu. Chỉ 1 thẻ mỗi trang (gắn lại thì thay).
function datThongTinGoogle(obj) {
  let el = document.getElementById('ttGoogle');
  if (!el) { el = document.createElement('script'); el.type = 'application/ld+json'; el.id = 'ttGoogle'; document.head.appendChild(el); }
  el.textContent = JSON.stringify(obj);   // gán chữ (không qua HTML) → tên mẫu có "</script>" cũng không phá được trang
}
// Địa chỉ gốc của trang (link rel=canonical): khách mở bằng link có đuôi lạ (?fbclid=… của Facebook) Google vẫn gộp về 1 trang
function datLinkGoc(duong) {
  let el = document.querySelector('link[rel="canonical"]');
  if (!el) { el = document.createElement('link'); el.rel = 'canonical'; document.head.appendChild(el); }
  el.href = 'https://lertherblooming.vn/' + duong;
}
// Giá cho Google: "500000" → 1 giá; "Từ 350.000" / "Từ 300.000 - 500.000" → khoảng giá (thấp nhất…cao nhất). Không có số tiền → bỏ
function giaChoGoogle(raw, url) {
  const so = (String(raw ?? '').match(/(?:^|[^\d.,])([1-9]\d{0,2}(?:[.,]\d{3})+|[1-9]\d{3,})(?![\d.,])/g) || [])
    .map(x => parseInt(x.replace(/\D/g, ''), 10)).filter(n => n >= 1000);
  if (!so.length) return undefined;
  if (so.length === 1 && !/từ/i.test(String(raw)))
    return { '@type': 'Offer', price: so[0], priceCurrency: 'VND', availability: 'https://schema.org/InStock', url };
  const kq = { '@type': 'AggregateOffer', lowPrice: Math.min(...so), priceCurrency: 'VND' };
  if (so.length > 1) kq.highPrice = Math.max(...so);
  return kq;
}
function thongTinGoogleMau(p, imgs, moTa) {
  const url = `https://lertherblooming.vn/chi-tiet?id=${p.id}`;
  const tt = { '@context': 'https://schema.org', '@type': 'Product', name: p.name, url,
               brand: { '@type': 'Brand', name: 'Ler & Ther Blooming' } };
  if (imgs.length) tt.image = imgs.slice(0, 5);
  if (moTa) tt.description = moTa;
  const bo = bstCuaMau(p.id).map(c => c.name).join(', ');
  if (bo) tt.category = bo;
  const gia = giaChoGoogle(p.price, url);
  if (gia && mauDangAn(p)) gia.availability = 'https://schema.org/OutOfStock';   // shop tạm ẩn mẫu khỏi web
  if (gia) tt.offers = gia;
  return tt;
}
// Tiệm hoa (trang chủ + Liên hệ): lấy từ bảng contact — shop sửa ở admin là thẻ tự đúng theo
function datThongTinShop() {
  if (!contactInfo || !(document.getElementById('heroBg') || document.getElementById('contactMap'))) return;
  const c = contactInfo;
  const tt = { '@context': 'https://schema.org', '@type': 'Florist', name: 'Ler & Ther Blooming',
               url: 'https://lertherblooming.vn/', image: c.hero_image || 'https://lertherblooming.vn/images/og-cover.jpg' };
  if (c.phone) tt.telephone = c.phone;
  if (c.address) tt.address = { '@type': 'PostalAddress', streetAddress: c.address, addressCountry: 'VN' };
  const mxh = ['facebook', 'instagram', 'tiktok', 'threads'].map(k => linkAnToan(c[k])).filter(Boolean);
  if (mxh.length) tt.sameAs = mxh;
  datThongTinGoogle(tt);
}

// Gợi ý mẫu CÙNG bộ sưu tập. Mẫu chưa thuộc bộ nào (hoặc bộ chỉ có mình nó)
// thì lấy mẫu mới nhất — để mục này không bao giờ trống trơ.
async function loadRelated(excludeId) {
  const section = document.getElementById('relatedSection');
  const grid    = document.getElementById('relatedGrid');
  if (!section || !grid) return;

  await loadBst();
  const cung = [...new Set(bstCuaMau(excludeId).flatMap(c => bstMauIds(c.id)))]
    .filter(x => String(x) !== String(excludeId));

  // Hỏi dư rồi bỏ mẫu đang ẩn (mauDangAn) mới cắt 4 — mẫu ẩn chiếm chỗ thì mục này hụt thẻ
  const hien = r => (r.data || []).filter(p => !mauDangAn(p)).slice(0, 4);
  let data = [];
  if (cung.length) {
    data = hien(await sb.from('products').select('*').in('id', cung).limit(12));
  }
  const cungBo = data.length > 0;   // mẫu cùng bộ đều ẩn / không còn → lấy mẫu khác, tiêu đề đổi theo
  if (!data.length) {
    data = hien(await sb.from('products').select('*')
      .neq('id', excludeId).order('order_index').order('id').limit(12));
  }
  if (!data.length) return;

  grid.innerHTML = data.map(productCardHTML).join('');
  wireOrderButtons();
  initScrollReveal(grid);
  const h = section.querySelector('h2');
  if (h) h.textContent = cungBo ? 'Cùng bộ sưu tập' : 'Có thể bạn cũng thích';
  section.style.display = 'block';
}

// ─── Thanh tab dưới đáy cho khách (điện thoại) — cùng kiểu thanh tab của admin ──
// Trang chi tiết mẫu hoa KHÔNG có thanh này (đáy đã dành cho nút "Đặt mẫu này").
function veThanhTabKhach() {
  if (document.querySelector('.w-tabs') || document.getElementById('detailContent')) return;
  const ten = p => (p || '').split(/[?#]/)[0].split('/').pop().replace(/\.html$/, '') || 'index';
  const dang = ten(location.pathname);
  const muc = [['./', 'index', 'dash', 'Trang chủ'], ['san-pham', 'san-pham', 'bag', 'Sản phẩm'],
               ['khoanh-khac', 'khoanh-khac', 'img', 'Khoảnh khắc'], ['lien-he', 'lien-he', 'phone', 'Liên hệ']];
  // Viên nền trượt (07/11/2026, shop xin): 1 khối .w-tabs-nen nằm dưới các nút, đứng ở mục đang xem (--i). Mỗi trang là 1 lần
  // tải trang mới → bấm tab thì NHỚ vị trí cũ (sessionStorage lt_tab_tu), trang mới vẽ viên ở chỗ cũ rồi trượt sang chỗ mới.
  const idx = muc.findIndex(m => m[1] === dang);
  document.body.insertAdjacentHTML('beforeend', `<nav class="w-tabs" aria-label="Chuyển trang nhanh" style="--n:${muc.length};--i:${Math.max(idx, 0)}">${
    idx >= 0 ? '<span class="w-tabs-nen" aria-hidden="true"></span>' : ''}${
    muc.map(([href, key, i, nhan]) => `<a href="${href}" class="${key === dang ? 'on' : ''}">${ic(i)}<span>${nhan}</span></a>`).join('')}</nav>`);
  document.body.classList.add('co-w-tabs');
  const nav = document.querySelector('.w-tabs'), nen = nav.querySelector('.w-tabs-nen');
  // lt_tab_chuyen = { tu, toi, den, t }: ghi lúc bấm tab. Đọc ở 2 chỗ: đây (viên trượt) + đoạn "pagereveal" trong <head> mỗi trang
  // (nội dung trượt theo hướng). Chỉ tin khi mới ghi (< 4 giây) và đúng trang đích — bấm Back, mở link khác thì bỏ qua.
  let c = null;
  try { c = JSON.parse(sessionStorage.getItem('lt_tab_chuyen') || 'null'); } catch (_) {}
  // c.daTruot: trang CŨ đã cho viên chạy sang ngay lúc chạm (xem dưới) → trang mới đứng sẵn đúng chỗ, khỏi trượt lần 2
  if (nen && c && !c.daTruot && c.den === dang && Date.now() - c.t < 4000 && c.tu >= 0 && c.tu !== idx && !giamChuyenDong() && nen.animate) {
    nen.animate([{ translate: `calc(${c.tu} * (100% + 4px)) 0` }, { translate: `calc(${idx} * (100% + 4px)) 0` }],
      { duration: 380, easing: 'cubic-bezier(.23, 1, .32, 1)' });
  }
  // Chạm tab (08/11/2026): viên chạy sang + đổi màu NGAY trên trang hiện tại, không đợi trang mới tải xong — mạng chậm thì
  // trước đây màn hình đứng im tới lúc trang mới hiện, tưởng chưa bấm trúng nên bấm lại.
  const cacNut = [...nav.querySelectorAll('a')];
  function veVien(i, truot) {
    cacNut.forEach((x, j) => x.classList.toggle('on', j === i));
    if (!nen) return;
    const tu = getComputedStyle(nen).translate;
    nav.style.setProperty('--i', i);
    if (truot && nen.animate && !giamChuyenDong()) {
      nen.animate([{ translate: tu }, { translate: `calc(${i} * (100% + 4px)) 0` }], { duration: 300, easing: 'cubic-bezier(.23, 1, .32, 1)' });
    }
  }
  nav.addEventListener('click', e => {
    const a = e.target.closest('a'); if (!a || idx < 0) return;
    const toi = cacNut.indexOf(a);
    const daTruot = toi !== idx && !!nen;
    if (daTruot) veVien(toi, true);
    try { sessionStorage.setItem('lt_tab_chuyen', JSON.stringify({ tu: idx, toi, den: ten(a.getAttribute('href')), t: Date.now(), daTruot })); } catch (_) {}
  });
  bamNhanh(nav, 'a');   // 1 chạm là ăn, kể cả lúc trang còn đang trôi theo đà vuốt (js/dungchung.js)
  // Bấm Back quay lại trang này (trình duyệt giữ nguyên trang cũ trong bộ nhớ) → viên đang đứng ở tab vừa bấm, trả về đúng chỗ
  addEventListener('pageshow', e => { if (e.persisted && idx >= 0) veVien(idx, false); });
  // Lúc rảnh: tải sẵn 3 trang còn lại của thanh tab (mỗi trang ~12KB) → bấm tab là trang có sẵn trong máy, khỏi chờ mạng
  const taiSan = () => cacNut.forEach((x, j) => {
    if (j !== idx) fetch(x.href, { credentials: 'same-origin' }).catch(() => {});
  });
  setTimeout(() => (window.requestIdleCallback ? requestIdleCallback(taiSan, { timeout: 3000 }) : taiSan()), 2500);
  const laO = el => el && el.matches && el.matches('input:not([type="checkbox"]):not([type="radio"]):not([type="hidden"]), textarea, select');
  document.addEventListener('focusin', e => { if (laO(e.target)) document.body.classList.add('dang-go'); });
  document.addEventListener('focusout', () => setTimeout(() => {
    if (!laO(document.activeElement)) document.body.classList.remove('dang-go');
  }, 80));
}

// ─── Init ─────────────────────────────────────────────────
function injectZaloIcons() {
  // Logo Zalo chính thức (images/zalo.svg)
  const img = '<img src="images/zalo.svg" alt="Zalo">';
  const ci = document.getElementById('zaloIcon'); if (ci) ci.innerHTML = img;
  const bi = document.querySelector('#zaloBtn .zi'); if (bi) bi.innerHTML = img;
  document.querySelectorAll('.zalo-float').forEach(fl => {
    const o = fl.querySelector('span:not(.zalo-label)');
    if (o) o.innerHTML = img;
  });
}

// Hero hiện NGAY không chờ query: từ lần 2 dùng URL đã nhớ trong máy (localStorage) — dữ liệu
// thật tải về sẽ thay nếu đổi. Lần ĐẦU không đặt ảnh tạm nữa (01/10/2026): trước đây hiện
// og-cover.jpg (238KB) rồi đổi sang ảnh thật → khách mới (đa số, bấm link từ Facebook/Zalo)
// tải 2 ảnh nền và thấy ảnh nhảy. Giờ chờ ảnh thật trên nền xanh nhạt của .hero-card.
function _setHeroImg(id, url) {
  const el = document.getElementById(id);
  if (!el || !url) return;
  const safe = String(url).replace(/['"()]/g, '');
  el.style.backgroundImage = `url('${safe}')`;
  requestAnimationFrame(() => el.classList.add('loaded'));
  const thu = new Image();
  thu.onload = thu.onerror = () => requestAnimationFrame(() => el.classList.add('da-tai'));
  thu.src = safe;
}
// Máy chặn bộ nhớ trình duyệt (chặn cookie, vài trình duyệt trong app) → localStorage NÉM LỖI khi đọc.
// Trước 08/10/2026 lỗi đó ở đây làm cả trang không tải dữ liệu (các phần sau trong DOMContentLoaded không chạy).
function docNho(khoa) { try { return localStorage.getItem(khoa) } catch (_) { return null } }
function primeHero() {
  if (!document.getElementById('heroBg')) return;
  _setHeroImg('heroBg', docNho('heroImageUrl'));
}

// Tải trước trang kế tiếp (23/12/2026): khách đặt tay (điện thoại) / rê chuột (máy tính) lên link trong web → Chrome, Edge,
// Android tải sẵn trang đó (chỉ tải, KHÔNG chạy mã nên không tính lượt xem) → bấm là mở gần như ngay. Safari, Firefox chưa
// hỗ trợ: bỏ qua, không ảnh hưởng gì. Không tải trước admin. Mỗi trang chỉ là 1 file HTML nhỏ (dữ liệu vẫn hỏi sau khi mở).
function taiTruocTrangKe() {
  if (!window.HTMLScriptElement || !HTMLScriptElement.supports || !HTMLScriptElement.supports('speculationrules')) return;
  const s = document.createElement('script');
  s.type = 'speculationrules';
  s.textContent = JSON.stringify({ prefetch: [{
    where: { and: [{ href_matches: '/*' }, { not: { href_matches: '/admin/*' } }] },
    eagerness: 'moderate',
  }] });
  document.head.appendChild(s);
}

// Web lưu sẵn trong máy (23/12/2026): đăng ký "người giữ nhà" /sw.js — cách làm, cách tắt khẩn cấp: đầu file sw.js.
// CHỈ bật trên tên miền thật. Máy chạy thử (localhost) thì gỡ người giữ nhà cũ nếu có → luôn thấy đúng bản đang sửa;
// muốn thử nó ở máy: mở http://localhost:8765/?sw=1 (nhớ cho tới khi đóng thẻ trình duyệt đó).
// Đăng ký khi trang đã hiện xong + máy rảnh: lần đầu nó tải trước ~200 KB khung trang, không giành mạng với ảnh.
const SW_BAT = true;   // false = tắt khẩn cấp (đi kèm TU_GO = true trong sw.js)
function dangKyLuuSan() {
  if (!('serviceWorker' in navigator)) return;
  let thu = false;
  try {
    if (new URLSearchParams(location.search).get('sw') === '1') sessionStorage.setItem('lt_sw', '1');
    thu = sessionStorage.getItem('lt_sw') === '1';
  } catch {}
  const goc = location.origin + '/';
  if (!SW_BAT || !(location.hostname === 'lertherblooming.vn' || thu)) {
    navigator.serviceWorker.getRegistrations()
      .then(ds => ds.forEach(d => { if (d.scope === goc) d.unregister(); }))
      .catch(() => {});
    return;
  }
  const dangKy = () => navigator.serviceWorker.register('/sw.js').catch(() => {});
  const sauLoad = () => setTimeout(() => (window.requestIdleCallback ? requestIdleCallback(dangKy, { timeout: 5000 }) : dangKy()), 4000);
  if (document.readyState === 'complete') sauLoad(); else addEventListener('load', sauLoad, { once: true });
}

// Nút ↑ quay lại đầu trang — chỉ hiện khi đã cuộn xuống đủ xa
function initBackToTop() {
  const btn = document.createElement('button');
  btn.className = 'back-top';
  btn.setAttribute('aria-label', 'Lên đầu trang');
  // Mũi tên SVG nét dày (ký tự ↑ quá mảnh); trên điện thoại chỉ hiện mũi tên
  btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V6M5 12l7-7 7 7"/></svg><span>Trang đầu</span>';
  btn.onclick = () => window.scrollTo({ top: 0, behavior: 'smooth' });
  document.body.appendChild(btn);
  // body.da-cuon (24/12/2026): điện thoại chỉ hiện nút Zalo nổi khi khách đã cuộn — ở màn đầu nó đè lên chữ
  // ("COD hoặc chuyển khoản" ở trang chủ); màn đầu vẫn liên hệ được qua mục Liên hệ ở thanh tab dưới (CSS phần 2)
  const capNhat = () => {
    btn.classList.toggle('show', window.scrollY > 600);
    document.body.classList.toggle('da-cuon', window.scrollY > 80);
  };
  window.addEventListener('scroll', capNhat, { passive: true });
  capNhat();   // quay lại trang cũ (nút Back) → trình duyệt trả về đúng chỗ đang cuộn dở
}

// iOS: bàn phím mở làm vùng nhìn thấy co lại, nhưng lớp phủ position:fixed vẫn neo theo
// màn hình đầy đủ → nút gửi đơn nằm dưới bàn phím. Ghi vùng nhìn thấy THẬT vào biến CSS.
// --vvh/--vvtop CHỈ form đặt hoa đọc (xem css/style.css) → ghi THẲNG lên lớp phủ .order-overlay,
// KHÔNG ghi lên :root nữa (08/10/2026): iOS bắn sự kiện mỗi khung hình suốt lúc bàn phím trượt lên
// và lúc thanh địa chỉ thu/hiện; ghi lên :root là bắt cả trang tính lại kiểu chữ mỗi khung hình
// → nháy màn hình. Gộp mỗi khung hình 1 lần ghi (requestAnimationFrame), giá trị trùng thì bỏ qua.
function initViewportFix() {
  const vv = window.visualViewport;
  if (!vv) return;
  let cho = 0;
  const ghi = () => {
    cho = 0;
    const h = Math.round(vv.height) + 'px', top = Math.round(vv.offsetTop || 0) + 'px';
    document.querySelectorAll('.order-overlay').forEach(el => {
      if (el.style.getPropertyValue('--vvh') !== h) el.style.setProperty('--vvh', h);
      if (el.style.getPropertyValue('--vvtop') !== top) el.style.setProperty('--vvtop', top);
    });
  };
  const apply = () => { if (!cho) cho = requestAnimationFrame(ghi); };
  vv.addEventListener('resize', apply);
  vv.addEventListener('scroll', apply);
  ghi();
}

// Chạy 1 phần của trang. Phần đó lỗi thì báo lỗi (vẫn hiện trong console / trang test) NHƯNG các phần sau
// vẫn chạy tiếp — 1 chỗ hỏng không kéo cả trang trắng theo.
function chayRieng(fn) {
  try { return fn(); } catch (e) { setTimeout(() => { throw e; }); }
}

document.addEventListener('DOMContentLoaded', async () => {
  [initNav, injectZaloIcons, primeHero, primeBanner, initBackToTop, initViewportFix, taiTruocTrangKe, dangKyLuuSan].forEach(chayRieng);
  // Năm © tự cập nhật (khỏi lỗi thời)
  document.querySelectorAll('.footer-bottom').forEach(el => {
    el.textContent = el.textContent.replace(/©\s*\d{4}/, '© ' + new Date().getFullYear());
  });
  // Tải song song cho nhanh: contact chạy nền, nội dung chính không phải chờ
  // loadContact chạy TRƯỚC loadProductDetail
  // để trang chi tiết dùng chung lời hỏi contact (_contactReady).
  const contactReady = chayRieng(loadContact);
  [loadHeroPriceHint, loadBoSuuTap, loadFeatured, loadKhoanhKhacMoi, loadProducts, loadGallery, veThanhTabKhach,
   loadTestimonials, loadProductDetail, initScrollReveal].forEach(chayRieng);
  try { await contactReady; } catch (e) { setTimeout(() => { throw e; }); }
  chayRieng(() => initDoLuong(contactInfo));   // mã đo lường nằm trong contact
  chayRieng(loadBanner);         // cần dữ liệu contact
  chayRieng(wireOrderButtons);   // nối lại link Zalo sau khi contact sẵn sàng
});
