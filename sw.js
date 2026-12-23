// ════════════════════════════════════════════════════════════════════════════════════════════════════════════
//  WEB KHÁCH LƯU SẴN TRONG MÁY — "người giữ nhà" (service worker) chạy ngầm trong trình duyệt của khách (23/12/2026)
//
//  • Khách mở web lần 2 trở đi: khung trang (7 trang, CSS, JS) lấy NGAY trong máy, không chờ mạng. Vài giây sau người giữ
//    nhà lặng lẽ hỏi máy chủ "có bản mới không" (tối đa 10 phút 1 lần). Có thì tải TRỌN BỘ mới rồi mới đổi → lượt mở kế
//    tiếp là bản mới, HTML / CSS / JS luôn cùng một bộ (không bao giờ HTML mới + JS cũ). Không cần đánh số phiên bản bằng
//    tay: so thẳng NỘI DUNG từng file (GitHub Pages đổi "dấu phiên bản" của MỌI file sau mỗi lần đưa lên, kể cả file không sửa).
//  • Bộ trong máy chỉ được dùng thẳng khi đã đối chiếu máy chủ trong 24 giờ qua. Khách lâu ngày quay lại → lấy từ mạng như
//    bình thường (không bao giờ thấy bản cũ cả tuần), rồi lưu lại bộ mới.
//  • Dữ liệu (mẫu hoa, bộ sưu tập, liên hệ… đọc từ Supabase): LUÔN hỏi mạng trước → giá, số tài khoản, công tắc trưng bày
//    không bao giờ cũ. Chỉ khi MẤT MẠNG mới dùng bản đọc gần nhất → khách vẫn xem được mẫu + có nút nhắn Zalo.
//  • Font: lưu mãi theo TÊN file. Đổi font thì đặt TÊN MỚI (vd nunito-latin-v2.woff2); lỡ ghi đè file cùng tên → tăng FONT_BAN.
//  • KHÔNG đụng: ảnh (kho ảnh Supabase đã cho trình duyệt giữ 1 năm), đơn đặt hoa (gửi đi), admin (có người giữ nhà
//    riêng admin/sw.js), mọi lệnh của thư viện Supabase (admin), trang test / demo.
//  • 1 file trong danh sách KHUNG không còn trên máy chủ (đổi tên / xoá mà quên sửa ở đây) → tự bỏ bộ lưu, web chạy thẳng
//    từ mạng như trước khi có người giữ nhà. test-luu-san kiểm danh sách khớp các trang.
//
//  TẮT KHẨN CẤP (web hiện sai mà không rõ vì sao): đổi TU_GO = true ở file này + SW_BAT = false ở js/main.js rồi đưa lên.
//  Lượt mở kế tiếp, máy khách tự gỡ người giữ nhà + xoá bộ lưu → web chạy y như trước 23/12/2026.
//  Thử ở máy: http://localhost:8765/?sw=1 (bật cho thẻ trình duyệt đó). Bẫy + cách thử: huong-dan/ky-thuat/web-khach.md.
//  Bài kiểm: test/test-luu-san.html.
// ════════════════════════════════════════════════════════════════════════════════════════════════════════════
const TU_GO = false
const FONT_BAN = 1
const SUPABASE = 'https://oijcwborkebjpavzyisl.supabase.co'
const TRANG = ['/', '/san-pham', '/khoanh-khac', '/cau-chuyen', '/lien-he', '/chinh-sach', '/chi-tiet']
const KHUNG = [...TRANG, '/css/style.css', '/js/dungchung.js', '/js/main.js', '/images/zalo.svg']
// Font mọi trang dùng (đúng 4 file trang nào cũng tải trước) — lưu ngay lúc cài; font khác dùng tới đâu lưu tới đó
const FONT_CHINH = ['/fonts/nunito-latin.woff2', '/fonts/nunito-vietnamese.woff2',
  '/fonts/be-vietnam-pro-400-latin.woff2', '/fonts/be-vietnam-pro-400-vietnamese.woff2']
const BO_QUA = ['/admin/', '/test/', '/demo/']
const TIEN_TO_KHUNG = 'lt-khung-'        // mỗi bộ khung 1 ngăn: lt-khung-<lúc tạo>-<mã>
const TEN_FONT = 'lt-font-' + FONT_BAN
const TEN_DU_LIEU = 'lt-du-lieu'
const DAU_XONG = '/__bo-khung-du__'       // mục này có trong ngăn = bộ đã tải ĐỦ; nội dung = lúc đối chiếu máy chủ gần nhất
const TUOI_TOI_DA = 24 * 3600 * 1000      // quá 24 giờ chưa đối chiếu → lấy từ mạng
const KIEM_CACH = 10 * 60 * 1000          // hỏi bản mới tối đa 10 phút 1 lần
const CHO_KIEM = 3000                     // hỏi sau 3 giây: nhường mạng cho trang đang mở
const DU_LIEU_TOI_DA = 40                 // giữ 40 lượt đọc dữ liệu gần nhất

function ngu(ms) { return new Promise(xong => setTimeout(xong, ms)) }
// "/index.html" → "/", "/san-pham.html" → "/san-pham" (chi-tiet?id=5 vẫn là trang /chi-tiet: phần ?… JS tự đọc)
function khoaTrang(duong) {
  const p = duong.replace(/\.html$/, '')
  return p === '/index' ? '/' : p
}
// Mỗi yêu cầu thuộc loại nào. null = không đụng, trình duyệt tự lo như chưa có người giữ nhà.
function phanLoai(url, req) {
  if (url.origin === self.location.origin) {
    if (BO_QUA.some(d => url.pathname.startsWith(d))) return null
    if (req.mode === 'navigate') return TRANG.includes(khoaTrang(url.pathname)) ? 'trang' : null
    if (KHUNG.includes(url.pathname)) return 'khung'
    if (url.pathname.startsWith('/fonts/') && url.pathname.endsWith('.woff2')) return 'font'
    return null
  }
  // Dữ liệu: chỉ lệnh ĐỌC của web khách (bộ đọc nhẹ taoSbNhe để khoá trên đường dẫn, không gửi header nào).
  // Thư viện Supabase (admin) luôn gửi header apikey + Authorization → không bao giờ bị lưu.
  if (url.origin === SUPABASE && url.pathname.startsWith('/rest/v1/') && !url.pathname.startsWith('/rest/v1/rpc/') &&
      !req.headers.has('authorization') && !req.headers.has('apikey')) return 'du-lieu'
  return null
}

// ── Bộ khung đang dùng ─────────────────────────────────────────────────────────────────────────────────────────
let _khung = null                         // { ten, luc } — nhớ tạm, mất khi trình duyệt cho người giữ nhà nghỉ
async function khungDangDung() {
  if (_khung) return _khung
  const ds = (await caches.keys()).filter(k => k.startsWith(TIEN_TO_KHUNG)).sort().reverse()
  for (const ten of ds) {
    const dau = await (await caches.open(ten)).match(DAU_XONG)
    if (dau) return (_khung = { ten, luc: Number(await dau.text()) || 0 })
  }
  return null
}
function conTuoi(k) {
  const t = Date.now() - k.luc
  return t >= 0 && t < TUOI_TOI_DA         // đồng hồ máy khách lùi (t < 0) → coi như cũ, lấy mạng cho chắc
}
// Tải 1 file khung và ĐỌC HẾT nội dung NGAY. Chrome giữ đường truyền tới khi nội dung được đọc: chờ đủ cả bộ câu trả lời
// rồi mới đọc là các lượt sau kẹt hàng mãi → người giữ nhà treo ở bước cài (lỗi thật 23/12/2026, chỉ lộ khi thử trên
// Chrome thật). Câu trả lời lỗi cũng phải huỷ phần nội dung cho nhả đường truyền.
async function taiFile(duong) {
  const r = await fetch(duong, { cache: 'no-cache' })
  if (r.status !== 200) {
    if (r.body) r.body.cancel().catch(() => {})
    const l = new Error(duong + ': ' + r.status)
    l.matFile = r.status === 404 || r.status === 410
    throw l
  }
  return { byte: await r.arrayBuffer(), loai: r.headers.get('Content-Type') || '' }
}
// Câu trả lời cất vào bộ khung: dựng mới từ nội dung đã đọc, chỉ giữ loại file (bỏ header nén / độ dài của máy chủ —
// nội dung đã giải nén rồi; dựng mới cũng không mang dấu "đã chuyển hướng" mà trình duyệt từ chối khi mở trang)
function dungLai(f) {
  return new Response(f.byte, { status: 200, headers: f.loai ? { 'Content-Type': f.loai } : {} })
}
function cungByte(a, b) {
  if (a.byteLength !== b.byteLength) return false
  const x = new Uint8Array(a), y = new Uint8Array(b)
  for (let i = 0; i < x.length; i++) if (x[i] !== y[i]) return false
  return true
}
async function giongBo(ten, moi) {
  const c = await caches.open(ten)
  for (let i = 0; i < KHUNG.length; i++) {
    const cu = await c.match(KHUNG[i])
    if (!cu || !cungByte(await cu.arrayBuffer(), moi[i].byte)) return false
  }
  return true
}
async function boHetKhung() {
  _khung = null
  for (const k of await caches.keys()) if (k.startsWith(TIEN_TO_KHUNG)) await caches.delete(k)
}
// Hỏi máy chủ cả bộ khung (file không đổi: máy chủ chỉ đáp "như cũ", gần như không tốn mạng).
// Giống hệt bộ đang có → chỉ ghi lại giờ đối chiếu. Khác → cất trọn bộ mới vào ngăn mới, rồi mới bỏ ngăn cũ.
async function capNhatKhung() {
  const cu = await khungDangDung()
  let moi
  try {
    moi = await Promise.all(KHUNG.map(taiFile))
  } catch (loi) {
    if (loi.matFile) await boHetKhung()
    throw loi
  }
  if (cu && await giongBo(cu.ten, moi)) {
    const luc = Date.now()
    await (await caches.open(cu.ten)).put(DAU_XONG, new Response(String(luc)))
    if (_khung && _khung.ten === cu.ten) _khung.luc = luc
    return cu.ten
  }
  const ten = TIEN_TO_KHUNG + String(Date.now()).padStart(15, '0') + '-' + Math.random().toString(36).slice(2, 7)
  const c = await caches.open(ten)
  await Promise.all(KHUNG.map((duong, i) => c.put(duong, dungLai(moi[i]))))
  const luc = Date.now()
  await c.put(DAU_XONG, new Response(String(luc)))
  _khung = { ten, luc }
  for (const k of await caches.keys()) if (k.startsWith(TIEN_TO_KHUNG) && k !== ten) await caches.delete(k)
  return ten
}
// Sau mỗi lượt mở trang: hỏi bản mới nếu đã quá 10 phút (đang dùng bộ trong máy thì chờ 3 giây cho trang tải xong trước)
let _lanThu = 0
function henKiem(e) {
  e.waitUntil((async () => {
    const k = await khungDangDung()
    const bay = Date.now()
    if (k && conTuoi(k) && bay - k.luc < KIEM_CACH) return
    if (bay >= _lanThu && bay - _lanThu < 60 * 1000) return   // vừa hỏi (đang hỏi / hỏng) chưa tới 1 phút
    _lanThu = bay
    if (k && conTuoi(k)) await ngu(CHO_KIEM)
    await capNhatKhung().catch(() => {})
  })())
}

// ── Trả lời từng loại ──────────────────────────────────────────────────────────────────────────────────────────
// Trang + CSS/JS: bộ trong máy còn tươi → lấy ngay. Không thì hỏi mạng; mất mạng → bản trong máy (cũ còn hơn trang trắng).
async function traKhung(req, duong) {
  const k = await khungDangDung()
  if (k && conTuoi(k)) {
    const r = await caches.match(duong, { cacheName: k.ten })
    if (r) return r
    _khung = null                         // ngăn bị trình duyệt dọn mất → lần sau tìm lại
  }
  try { return await fetch(req) } catch (loi) {
    const r = k && await caches.match(duong, { cacheName: k.ten })
    if (r) return r
    throw loi
  }
}
async function traFont(e) {
  const c = await caches.open(TEN_FONT)
  const daLuu = await c.match(e.request)
  if (daLuu) return daLuu
  const r = await fetch(e.request)
  if (r.status === 200) e.waitUntil(c.put(e.request, r.clone()).catch(() => {}))
  return r
}
async function traDuLieu(e) {
  try {
    const r = await fetch(e.request)
    if (r.status === 200) e.waitUntil(luuDuLieu(e.request, r.clone()).catch(() => {}))
    return r
  } catch (loi) {
    const daLuu = await caches.match(e.request, { cacheName: TEN_DU_LIEU, ignoreVary: true })
    if (daLuu) return daLuu
    throw loi
  }
}
async function luuDuLieu(req, r) {
  const c = await caches.open(TEN_DU_LIEU)
  await c.put(req, r)
  const ds = await c.keys()               // xếp theo lúc ghi → bỏ những lượt cũ nhất
  for (const k of ds.slice(0, Math.max(0, ds.length - DU_LIEU_TOI_DA))) await c.delete(k)
}

// ── Vòng đời ───────────────────────────────────────────────────────────────────────────────────────────────────
self.addEventListener('install', e => {
  if (TU_GO) { self.skipWaiting(); return }
  e.waitUntil((async () => {
    await capNhatKhung()                  // thiếu file / mất mạng → không cài, lần mở sau thử lại (bản cũ vẫn chạy)
    try {
      const c = await caches.open(TEN_FONT)
      await Promise.all(FONT_CHINH.map(async u => {
        if (await c.match(u)) return
        const r = await fetch(u)
        if (r.status === 200) await c.put(u, r)
        else if (r.body) r.body.cancel().catch(() => {})
      }))
    } catch (_) { /* font chỉ là phụ */ }
    await self.skipWaiting()
  })())
})
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const ds = await caches.keys()
    if (TU_GO) {
      await Promise.all(ds.filter(k => k.startsWith(TIEN_TO_KHUNG) || k.startsWith('lt-font-') || k === TEN_DU_LIEU)
        .map(k => caches.delete(k)))
      await self.registration.unregister()
      return
    }
    await Promise.all(ds.filter(k => k.startsWith('lt-font-') && k !== TEN_FONT).map(k => caches.delete(k)))
    await self.clients.claim()
  })())
})
self.addEventListener('fetch', e => {
  if (TU_GO) return
  const req = e.request
  if (req.method !== 'GET') return
  let url
  try { url = new URL(req.url) } catch (_) { return }
  const loai = phanLoai(url, req)
  if (loai === 'trang') { e.respondWith(traKhung(req, khoaTrang(url.pathname))); henKiem(e) }
  else if (loai === 'khung') e.respondWith(traKhung(req, url.pathname))
  else if (loai === 'font') e.respondWith(traFont(e))
  else if (loai === 'du-lieu') e.respondWith(traDuLieu(e))
})
