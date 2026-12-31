/* Menyiapkan foto struk sebelum dibaca: cari kertasnya, potong, luruskan, ratakan bayangan, lalu besarkan sampai hurufnya cukup besar.
   Semua dikerjakan di perangkat; foto tidak dikirim ke mana pun. */
(function () {
  'use strict';
  const kanvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
  const abu = c => { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, g = new Uint8Array(c.width * c.height); for (let i = 0, j = 0; j < g.length; i += 4, j++) g[j] = (d[i] * 77 + d[i + 1] * 151 + d[i + 2] * 28) >> 8; return g; };
  function kecil(sumber, sisi) { const k = Math.min(1, sisi / Math.max(sumber.width, sumber.height)), c = kanvas(sumber.width * k, sumber.height * k); c.getContext('2d').drawImage(sumber, 0, 0, c.width, c.height); return c; }

  // ambang Otsu: batas terang-gelap yang paling memisahkan dua kelompok
  function otsu(g) {
    const h = new Array(256).fill(0); g.forEach(v => { h[v]++; });
    let jum = 0, sb = 0, wb = 0, maks = -1, t = 127; for (let i = 0; i < 256; i++) jum += i * h[i];
    for (let i = 0; i < 256; i++) { wb += h[i]; if (!wb) continue; const wf = g.length - wb; if (!wf) break; sb += i * h[i]; const s = wb * wf * (sb / wb - (jum - sb) / wf) ** 2; if (s > maks) { maks = s; t = i; } }
    return t;
  }
  /** Kotak kertas: gumpalan terang terbesar. null bila kertas memenuhi foto atau tidak jelas. */
  function kertas(sumber) {
    const c = kecil(sumber, 320), w = c.width, h = c.height, g = abu(c), t = otsu(g), n = w * h, tanda = new Int32Array(n), antre = new Int32Array(n);
    // tutup lubang huruf: sel dianggap terang bila sebagian besar tetangganya terang
    const b = new Uint8Array(n); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let k = 0; for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) { const yy = y + j, xx = x + i; if (yy >= 0 && xx >= 0 && yy < h && xx < w && g[yy * w + xx] > t) k++; } b[y * w + x] = k >= 11 ? 1 : 0; }
    let id = 0, terbaik = null;
    for (let s = 0; s < n; s++) {
      if (!b[s] || tanda[s]) continue; id++; let a = 0, z = 0, x0 = w, x1 = 0, y0 = h, y1 = 0; antre[z++] = s; tanda[s] = id;
      while (a < z) { const p = antre[a++], x = p % w, y = (p / w) | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; if (x > 0 && b[p - 1] && !tanda[p - 1]) { tanda[p - 1] = id; antre[z++] = p - 1; } if (x < w - 1 && b[p + 1] && !tanda[p + 1]) { tanda[p + 1] = id; antre[z++] = p + 1; } if (y > 0 && b[p - w] && !tanda[p - w]) { tanda[p - w] = id; antre[z++] = p - w; } if (y < h - 1 && b[p + w] && !tanda[p + w]) { tanda[p + w] = id; antre[z++] = p + w; } }
      if (!terbaik || z > terbaik.luas) terbaik = { luas: z, x0, x1, y0, y1 };
    }
    if (!terbaik || terbaik.luas < n * .025) return null;
    const k = sumber.width / w, m = 4, x = Math.max(0, terbaik.x0 - m), y = Math.max(0, terbaik.y0 - m), kw = Math.min(w, terbaik.x1 + m) - x, kh = Math.min(h, terbaik.y1 + m) - y;
    if (kw * kh > n * .93 || kw < 20 || kh < 20) return null;
    return { x: x * k, y: y * k, w: kw * k, h: kh * k };
  }
  // tiap titik dibandingkan dengan terang di sekitarnya, jadi bayangan dan kertas kekuningan hilang; tinta pudar ditebalkan sesuai tinta tergelap di struk itu
  function ratakan(c, bersihTepi) {
    const w = c.width, h = c.height, n = w * h, g = abu(c), S = new Float64Array((w + 1) * (h + 1)), r = Math.max(12, Math.round(w / 40)), V = new Float32Array(n);
    for (let y = 0; y < h; y++) { let b = 0; for (let x = 0; x < w; x++) { b += g[y * w + x]; S[(y + 1) * (w + 1) + x + 1] = S[y * (w + 1) + x + 1] + b; } }
    for (let y = 0; y < h; y++) {
      const a = Math.max(0, y - r), b = Math.min(h, y + r + 1);
      for (let x = 0; x < w; x++) { const p = Math.max(0, x - r), q = Math.min(w, x + r + 1), rata = (S[b * (w + 1) + q] - S[a * (w + 1) + q] - S[b * (w + 1) + p] + S[a * (w + 1) + p]) / ((b - a) * (q - p)); V[y * w + x] = g[y * w + x] / (rata || 1); }
    }
    if (bersihTepi) { // meja di luar kertas: gumpalan gelap yang menyambung ke tepi gambar
      const T = Math.round(Math.min(w, h) * .012), antre = new Int32Array(n), sudah = new Uint8Array(n); let a = 0, z = 0; const masuk = p => { if (!sudah[p] && V[p] < .82) { sudah[p] = 1; antre[z++] = p; } };
      for (let x = 0; x < w; x++) { masuk(x); masuk((h - 1) * w + x); } for (let y = 0; y < h; y++) { masuk(y * w); masuk(y * w + w - 1); }
      while (a < z) { const p = antre[a++], x = p % w; if (x > 0) masuk(p - 1); if (x < w - 1) masuk(p + 1); if (p >= w) masuk(p - w); if (p < n - w) masuk(p + w); }
      // sisa meja di sekitar gumpalan itu ikut dibuang; huruf yang kebetulan menyentuh tepi terlalu tipis untuk ikut terhapus
      const I = new Int32Array((w + 1) * (h + 1)), R = Math.round(w / 30); for (let y = 0; y < h; y++) { let b = 0; for (let x = 0; x < w; x++) { b += sudah[y * w + x]; I[(y + 1) * (w + 1) + x + 1] = I[y * (w + 1) + x + 1] + b; } }
      if (z > n * .01) for (let y = 0; y < h; y++) { const p = Math.max(0, y - R), q = Math.min(h, y + R + 1); for (let x = 0; x < w; x++) { const l = Math.max(0, x - R), k = Math.min(w, x + R + 1); if (I[q * (w + 1) + k] - I[p * (w + 1) + k] - I[q * (w + 1) + l] + I[p * (w + 1) + l] > (q - p) * (k - l) * .16) V[y * w + x] = 1; } }
      for (let i = 0; i < z; i++) V[antre[i]] = 1;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (x < T || y < T || x >= w - T || y >= h - T) V[y * w + x] = 1;
    }
    const H = new Float64Array(101); let jum = 0; for (let i = 0; i < n; i++) if (V[i] < .9) { H[Math.max(0, Math.floor(V[i] * 100))]++; jum++; }
    let gelap = 0; for (let k = 0; gelap < 100 && k < jum * .25; gelap++) k += H[gelap]; gelap = Math.min(.8, Math.max(.4, gelap / 100));
    const atas = Math.min(.95, gelap + (1 - gelap) * .82), x2 = c.getContext('2d'), im = x2.createImageData(w, h), d = im.data;
    for (let i = 0; i < n; i++) { const v = V[i], u = v >= atas ? 255 : v <= gelap ? 0 : (v - gelap) / (atas - gelap) * 255, j = i * 4; d[j] = d[j + 1] = d[j + 2] = u; d[j + 3] = 255; }
    x2.putImageData(im, 0, 0); return c;
  }
  /** Kemiringan baris tulisan dalam derajat: sudut yang membuat jumlah tinta per baris paling tajam. */
  function miring(c) {
    const s = ratakan(kecil(c, 700), true), w = s.width, h = s.height, g = abu(s), tx = [], ty = [];
    for (let y = 0; y < h; y++) for (let x = Math.round(w * .06); x < w * .94; x++) if (g[y * w + x] < 110) { tx.push(x - w / 2); ty.push(y); }
    if (tx.length < 200) return 0;
    const nilai = a => { const t = Math.tan(a * Math.PI / 180), H = new Float64Array(h * 3); for (let i = 0; i < tx.length; i++) H[Math.round(ty[i] - tx[i] * t) + h]++; let v = 0; for (let i = 1; i < H.length; i++) v += (H[i] - H[i - 1]) ** 2; return v; };
    let sudut = 0, maks = nilai(0) * 1.02;
    for (let a = -15; a <= 15; a += 1) { const v = nilai(a); if (v > maks) { maks = v; sudut = a; } }
    for (let a = sudut - .75; a <= sudut + .75; a += .25) { const v = nilai(a); if (v > maks) { maks = v; sudut = a; } }
    return sudut;
  }
  /* Tulisan rebah: huruf dalam satu baris selalu lebih rapat daripada jarak antarbaris, jadi arah tetangga terdekat
     tiap huruf menunjukkan arah baris. Cara ini tahan terhadap foto miring dan huruf struk yang lebarnya seragam. */
  function rebah(c) {
    const s = ratakan(kecil(c, 900), true), w = s.width, h = s.height, g = abu(s), sudah = new Uint8Array(w * h), tumpuk = new Int32Array(w * h), H = [];
    for (let i = 0; i < w * h && H.length < 3000; i++) {
      if (sudah[i] || g[i] >= 120) continue; let n = 0, luas = 0, x0 = w, x1 = 0, y0 = h, y1 = 0; tumpuk[n++] = i; sudah[i] = 1;
      while (n) {
        const q = tumpuk[--n], x = q % w, y = (q - x) / w; luas++; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        for (let dy = -1; dy < 2; dy++) for (let dx = -1; dx < 2; dx++) { const X = x + dx, Y = y + dy, k = Y * w + X; if (X >= 0 && Y >= 0 && X < w && Y < h && !sudah[k] && g[k] < 120) { sudah[k] = 1; tumpuk[n++] = k; } }
      }
      const l = x1 - x0 + 1, t = y1 - y0 + 1; if (luas > 5 && Math.max(l, t) > 4) H.push({ x: (x0 + x1) / 2, y: (y0 + y1) / 2, l, t, p: Math.max(l, t) });
    }
    if (H.length < 20) return false; const ukur = H.map(k => k.p).sort((x, y) => x - y), m = ukur[ukur.length >> 1]; let datar = 0, tegak = 0;
    const huruf = H.filter(k => k.p > m * .55 && k.p < m * 2.2), panjang = H.filter(k => k.p >= m * 2.2 && k.p < Math.max(w, h) * .6 && Math.min(k.l, k.t) > m * .3);
    for (const k of panjang) { if (k.l > k.t * 2) datar += Math.min(8, k.l / m); else if (k.t > k.l * 2) tegak += Math.min(8, k.t / m); } // huruf yang menyatu jadi satu kata
    for (const k of huruf) { let d = m * 2.5, dx = 0, dy = 0; for (const o of huruf) { if (o === k) continue; const X = Math.abs(o.x - k.x), Y = Math.abs(o.y - k.y), r = Math.hypot(X, Y); if (r < d) { d = r; dx = X; dy = Y; } } if (dx > dy * 1.5) datar++; else if (dy > dx * 1.5) tegak++; }
    return tegak > datar * 1.2;
  }
  function putar(c, der) {
    if (!der) return c; const r = der * Math.PI / 180, s = Math.abs(Math.sin(r)), k = Math.abs(Math.cos(r)), o = kanvas(c.width * k + c.height * s, c.width * s + c.height * k), x = o.getContext('2d');
    x.fillStyle = '#fff'; x.fillRect(0, 0, o.width, o.height); x.translate(o.width / 2, o.height / 2); x.rotate(r); x.drawImage(c, -c.width / 2, -c.height / 2); return o;
  }
  /** Kertas yang melengkung: barisnya naik-turun di sepanjang lebar kertas. Gambar dibagi jadi lajur tegak; pergeseran antar lajur dicari dari pola barisnya, lalu dikembalikan. */
  function datarkan(c) {
    const s = kecil(c, Math.max(600, 600 * c.height / c.width)), w = s.width, h = s.height, g = abu(s), N = 20, l = w / N, M = 9, P = [], jendela = Math.round(w * .11), langkah = Math.round(w * .05), R = Math.ceil(h / langkah) + 1;
    for (let i = 0; i < N; i++) { const a = new Float32Array(h), b = new Float32Array(h); for (let y = 0; y < h; y++) for (let x = Math.floor(i * l); x < Math.floor((i + 1) * l); x++) a[y] += 255 - g[y * w + x] > 90 ? 1 : 0; for (let y = 1; y < h - 1; y++) b[y] = (a[y - 1] + 2 * a[y] + a[y + 1]) / 4; P.push(b); }
    // geser[i][r]: naik-turunnya lajur i+1 terhadap lajur i di sekitar tinggi r; bobotnya seberapa jelas pola itu
    const geser = [], bobot = [];
    for (let i = 0; i < N - 1; i++) {
      geser.push(new Float32Array(R)); bobot.push(new Float32Array(R));
      for (let r = 0; r < R; r++) {
        const y0 = Math.max(M, r * langkah - jendela), y1 = Math.min(h - M, r * langkah + jendela); if (y1 - y0 < jendela) continue; let maks = 0, d0 = 0; const nilai = [];
        for (let d = -M; d <= M; d++) { let ab = 0, aa = 0, bb = 0, ma = 0, mb = 0; for (let y = y0; y < y1; y++) { ma += P[i][y]; mb += P[i + 1][y + d]; } const n = y1 - y0; ma /= n; mb /= n; for (let y = y0; y < y1; y++) { const a = P[i][y] - ma, b = P[i + 1][y + d] - mb; ab += a * b; aa += a * a; bb += b * b; } const v = aa > n * .3 && bb > n * .3 ? ab / Math.sqrt(aa * bb) : 0; nilai.push(v); if (v > maks) { maks = v; d0 = d; } }
        if (maks > .45 && Math.abs(d0) < M) { const a = nilai[d0 + M - 1], b = nilai[d0 + M + 1], k = a - 2 * maks + b; geser[i][r] = d0 + (k ? (a - b) / (2 * k) : 0); bobot[i][r] = (maks - .4) ** 2; }
      }
    }
    // lajur kosong atau ragu mengikuti tetangganya; kemiringan kertas berubah perlahan
    const halus = geser.map((a, i) => a.map((_, r) => { let j = 0, b = .02; for (let p = Math.max(0, i - 3); p <= Math.min(N - 2, i + 3); p++) for (let q = Math.max(0, r - 4); q <= Math.min(R - 1, r + 4); q++) { const k = bobot[p][q] * Math.exp(-((p - i) ** 2) / 3 - ((q - r) ** 2) / 8); j += k * geser[p][q]; b += k; } return j / b; }));
    const D = [new Float32Array(R)]; for (let i = 1; i < N; i++) D.push(D[i - 1].map((v, r) => v + halus[i - 1][r]));
    let maks = 0; for (let r = 0; r < R; r++) { const t = D[N >> 1][r]; for (let i = 0; i < N; i++) { D[i][r] -= t; maks = Math.max(maks, Math.abs(D[i][r])); } } if (maks < 3) return c;
    const W = c.width, H = c.height, z = W / w, x2 = c.getContext('2d'), A = x2.getImageData(0, 0, W, H), B = x2.createImageData(W, H), a = new Uint32Array(A.data.buffer), b = new Uint32Array(B.data.buffer);
    for (let x = 0; x < W; x++) { const p = Math.min(N - 1.001, Math.max(0, x / z / l - .5)), i = p | 0, f = p - i; for (let y = 0; y < H; y++) { const q = y / z / langkah, r = q | 0, e = q - r, d = ((D[i][r] * (1 - f) + D[i + 1][r] * f) * (1 - e) + (D[i][r + 1] * (1 - f) + D[i + 1][r + 1] * f) * e) * z, t = Math.round(y + d); b[y * W + x] = t >= 0 && t < H ? a[t * W + x] : 0xffffffff; } }
    x2.putImageData(B, 0, 0); return c;
  }
  /** Foto menjadi gambar hitam-putih lembut yang siap dibaca. balik: putaran tambahan (90, 180, 270) untuk percobaan berikutnya. */
  function siapkan(sumber, balik, lengkung) {
    const asal = kecil(sumber, 4200), k = kertas(asal); let c = asal;
    if (k) { c = kanvas(k.w, k.h); c.getContext('2d').drawImage(asal, k.x, k.y, k.w, k.h, 0, 0, c.width, c.height); }
    const arah = (rebah(c) ? 270 : 0) + (balik || 0); if (arah % 360) c = putar(c, arah % 360);
    const m = miring(c); if (m) { c = putar(c, -m); }
    // lebar kertas dibuat sekitar 1200 piksel (kira-kira 25-30 piksel per huruf); luasnya dibatasi agar HP kecil tetap kuat
    let z = 1200 / c.width; z = Math.min(z, 3, Math.sqrt(5.5e6 / (c.width * c.height)));
    const o = kanvas(c.width * z, c.height * z), x = o.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, o.width, o.height);
    ratakan(o, true); if (!lengkung) return o;
    // percobaan untuk struk sulit: luruskan lengkungnya, lalu kaburkan tipis supaya cetakan titik-titik menyatu jadi huruf
    const d = datarkan(o), b = kanvas(d.width, d.height), y = b.getContext('2d'); y.filter = 'blur(1.6px)'; y.drawImage(d, 0, 0); return b;
  }
  /** Foto berwarna yang dipotong ke kertasnya dan ditegakkan, untuk pembaca bawaan aplikasi Android. */
  function foto(sumber, balik) {
    const asal = kecil(sumber, 4200), k = kertas(asal); let c = asal;
    if (k) { c = kanvas(k.w, k.h); c.getContext('2d').drawImage(asal, k.x, k.y, k.w, k.h, 0, 0, c.width, c.height); }
    const arah = ((rebah(c) ? 270 : 0) + (balik || 0)) % 360; if (arah) c = putar(c, arah); const m = miring(c); if (m) c = putar(c, -m); return kecil(c, 2400);
  }
  window.Struk = { siapkan, foto, kertas, miring, rebah };
})();
