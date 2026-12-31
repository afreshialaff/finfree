// Ambil versi terbaru dulu; pakai salinan tersimpan saat offline.
const C = 'finfree-21';
const FILES = ['./', 'index.html', 'style.css', 'parser.js', 'struk.js', 'sinkron.js', 'merek.js', 'kucing.js', 'ikon.js', 'suara.js', 'laporan.js', 'bantu.js', 'suara/mungil.mp3', 'suara/lembut.mp3', 'suara/lapar.mp3', 'suara/manja.mp3', 'suara/singkat.mp3', 'suara/dengkur.mp3', 'app.js', 'icon-192.png', 'icon-512.png', 'icon-maskable.png', 'ikon-samudra.webp', 'ikon-senja.webp', 'ikon-kopi.webp', 'ikon-hutan.webp', 'ikon-bara.webp', 'ikon-persik.webp', 'kucing/putih.webp', 'kucing/oranye.webp', 'kucing/abu.webp', 'kucing/belang.webp', 'kucing/putih-menoleh.webm', 'manifest.webmanifest'];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith('http') || new URL(e.request.url).pathname.startsWith('/r/')) return; // /r/ = Catatan bersama, jangan disimpan
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok || r.type === 'opaque') { const copy = r.clone(); caches.open(C).then(c => c.put(e.request, copy)); }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || Response.error())));
});
