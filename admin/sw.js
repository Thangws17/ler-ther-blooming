// Người giữ nhà của ADMIN (23/12/2026) — chỉ để admin cài được như app (Chrome đòi có) + có trang "Chưa có mạng" tử tế.
// KHÔNG lưu gì: admin luôn lấy bản MỚI NHẤT từ mạng như khi chưa có nó (không bao giờ chạy bản cũ). Mất mạng lúc mở app →
// trang nhỏ báo "Chưa có mạng", có mạng lại là tự mở admin. Đăng ký: mục "App trên màn hình chính" trong admin/index.html.
// Tắt khẩn cấp: thay cả file bằng 1 dòng  self.addEventListener('activate', () => self.registration.unregister())
const TRANG_MAT_MANG = `<!doctype html><html lang="vi"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="#F8F5EE">
<title>Chưa có mạng · Ler &amp; Ther</title>
<link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>🌸</text></svg>"><style>
body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#F8F5EE;color:#1f4d26;
font:16px/1.5 system-ui,-apple-system,"Segoe UI",sans-serif;text-align:center;padding:24px;box-sizing:border-box}
main{max-width:320px}.hoa{width:64px;height:64px;border-radius:16px;background:#2E7D32;display:inline-flex;align-items:center;
justify-content:center;font-size:34px;margin-bottom:14px}h1{font-size:1.25rem;margin:0 0 6px}p{margin:0 0 20px;color:#5b6b5d}
button{font:inherit;font-weight:600;border:0;border-radius:12px;padding:12px 26px;background:#2E7D32;color:#fff;cursor:pointer}
</style></head><body><main><div class="hoa" aria-hidden="true">🌸</div><h1>Chưa có mạng</h1>
<p>Admin cần mạng để tải đơn hàng. Bật wifi / 4G — có mạng lại là tự mở.</p>
<button type="button" onclick="location.reload()">Thử lại</button></main>
<script>addEventListener('online', function () { location.reload() })</script></body></html>`

self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()))
self.addEventListener('fetch', e => {
  if (e.request.mode !== 'navigate') return
  e.respondWith(fetch(e.request).catch(() => new Response(TRANG_MAT_MANG, {
    headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' },
  })))
})
