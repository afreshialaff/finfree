/* Maskot: foto kucing (kucing.webp) yang digerakkan per bagian supaya bernapas, berkedip, mengibas ekor, dan melirik jari.
   Pakai: <canvas class="cat" data-mood="senang|bangga|ngantuk|cemas">. Tanpa WebGL, jadi berjalan di semua HP. */
(function () {
  'use strict';
  const Z = .75, N = 640 * Z, foto = new Image(), diam = matchMedia('(prefers-reduced-motion: reduce)');
  // Semua titik ditulis dalam piksel foto 640 x 640. Foto dipecah sekali jadi lapisan bertepi halus yang saling menindih,
  // lalu tiap gambar cukup memutar dan menggeser lapisan itu. Hanya mata yang dihitung per piksel, dan hanya saat berubah.
  let L = null, siap = false, jari = [0, 0], lihat = [0, 0], jalan = 0;
  const halus = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  const kanvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  // gradasi dari utuh (titik 0) ke hilang (titik 1), dipakai untuk memudarkan tepi lapisan
  function pudar(g, [x0, y0, x1, y1]) { const w = g.createLinearGradient(x0, y0, x1, y1); w.addColorStop(0, '#000'); w.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = w; g.fillRect(0, 0, 640, 640); }
  const topeng = (...tepi) => { const c = kanvas(N, N), g = c.getContext('2d'); g.scale(Z, Z); tepi.forEach((t, i) => { g.globalCompositeOperation = i ? 'destination-in' : 'source-over'; pudar(g, t); }); return c; };
  function lapis(tampil, buang) {
    const c = kanvas(N, N), g = c.getContext('2d'); g.drawImage(foto, 0, 0, N, N);
    g.globalCompositeOperation = 'destination-in'; g.drawImage(topeng(...tampil), 0, 0); g.globalCompositeOperation = 'destination-out'; (buang || []).forEach(t => g.drawImage(topeng(...t), 0, 0)); return c;
  }
  const MATA = [[329, 175], [423, 178]], RX = 30, RY = 28; let F, FW, FH;
  function pasang() {
    const g = kanvas(200, 160).getContext('2d'); g.drawImage(foto, 280, 100, 200, 160, 0, 0, 200, 160); // sekitar mata, ukuran asli
    F = g.getImageData(0, 0, 200, 160).data; FW = 200; FH = 160;
    L = {
      ekor: lapis([[238, 0, 264, 0], [0, 455, 0, 420]], [[[222, 0, 198, 0], [0, 485, 0, 512]]]), badan: lapis([[0, 312, 0, 272]], [[[172, 0, 206, 0], [0, 455, 0, 435]]]),
      kepala: lapis([[0, 312, 0, 366]], [[[318, 0, 340, 0], [0, 84, 0, 112]], [[434, 0, 412, 0], [0, 84, 0, 112]]]),
      kiri: lapis([[0, 128, 0, 160], [340, 0, 366, 0]]), kanan: lapis([[0, 128, 0, 160], [412, 0, 386, 0]]),
      mata: MATA.map(() => { const c = kanvas(RX * 2, RY * 2), p = c.getContext('2d'); return { c, p, d: p.createImageData(RX * 2, RY * 2), k: '' }; }) };
  }
  const C = [0, 0, 0], E2 = [0, 0, 0];
  function ambil(x, y, c) { // foto di sekitar mata tidak tembus pandang, jadi alfa diabaikan
    x = Math.max(0, Math.min(FW - 1.01, x - 280.5)); y = Math.max(0, Math.min(FH - 1.01, y - 100.5)); const u = x | 0, v = y | 0, a = x - u, b = y - v, p = (v * FW + u) * 4, q = p + FW * 4;
    for (let k = 0; k < 3; k++) c[k] = (F[p + k] * (1 - a) + F[p + 4 + k] * a) * (1 - b) + (F[q + k] * (1 - a) + F[q + 4 + k] * a) * b;
  }
  function mata(n, T, lx, ly) {
    const m = L.mata[n], kunci = T.toFixed(2) + lx.toFixed(1) + ly.toFixed(1); if (m.k === kunci) return m.c; m.k = kunci;
    const [mx, my] = MATA[n], D = m.d.data;
    for (let v = 0, t = 0; v < RY * 2; v++) for (let u = 0; u < RX * 2; u++, t += 4) {
      const x = mx - RX + u + .5, y = my - RY + v + .5, ex = (x - mx) / 28, ey = (y - my) / 26, d = Math.sqrt(ex * ex + ey * ey); if (d > 1) { D[t + 3] = 0; continue; }
      const g = d < .74 ? 1 - d * d * 1.8 : 0; ambil(x - lx * g, y - ly * g, C);
      const garis = .08 + .36 * (1 - ex * ex), atas = -1.15 + (garis + 1.15) * T, bawah = 1.15 + (garis - 1.15) * T, l = Math.abs(ey - atas);
      if (ey < atas) ambil(x, my - 27 - (atas - ey) * 15, E2); else if (ey > bawah) ambil(x, my + 27 + (ey - bawah) * 13, E2); else { E2[0] = C[0]; E2[1] = C[1]; E2[2] = C[2]; }
      const bayang = ey <= atas ? 1 - halus(.34, 0, l) * .16 * halus(.02, .3, T) : 1, h = halus(.13, .03, l) * halus(.95, .7, Math.abs(ex)) * halus(.05, .5, T) * .85;
      for (let k = 0; k < 3; k++) { const w = E2[k] * bayang; D[t + k] = w + ((k ? 43 : 61) - w) * h; } D[t + 3] = 255 * halus(1, .86, d);
    }
    m.p.putImageData(m.d, 0, 0); return m.c;
  }
  function lukis(g, w, p) {
    const z = w / 640, tx = 1 + p.tekan * .7, ty = 1 - p.tekan;
    g.setTransform(tx * z, 0, 0, ty * z, 372 * (1 - tx) * z, (630 * (1 - ty) - p.hop) * z);
    const putar = (c, x, y, a, dx, dy, isi) => { g.save(); g.translate(x + dx, y + dy); g.rotate(a); g.translate(-x, -y); if (c) g.drawImage(c, 0, 0, 640, 640); if (isi) isi(); g.restore(); };
    const naik = -p.napas * 3.2;
    putar(L.ekor, 236, 580, p.ekor, 0, 0);
    g.save(); g.translate(372, 630); g.scale(1 + p.napas * .009, 1 + p.napas * .0096); g.translate(-372, -630); g.drawImage(L.badan, 0, 0, 640, 640); g.restore();
    putar(null, 375, 300, p.miring, p.geser[0], p.geser[1] + naik, () => {
      putar(L.kiri, 290, 128, p.kuping[0], 0, 0); putar(L.kanan, 478, 128, p.kuping[1], 0, 0); g.drawImage(L.kepala, 0, 0, 640, 640);
      MATA.forEach(([x, y], n) => g.drawImage(mata(n, p.tutup, p.lirik[0], p.lirik[1]), x - RX, y - RY));
    });
  }
  // denyut: 0 di luar, naik turun sekali selama "lama" detik, berulang tiap "tiap" detik
  const denyut = (t, tiap, lama, geser) => { const x = (t + geser) % tiap; return x < lama ? Math.sin(x / lama * Math.PI) : 0; };
  const S = Math.sin;
  function pose(mood, t, hop) {
    const ayun = S(t * .9) * .6 + S(t * .53 + 1) * .4, kedip = Math.min(1, 1.25 * Math.max(denyut(t, 4.3, .24, 0), denyut(t, 11, .22, 6.6)));
    const p = { napas: S(t * 2.1), tutup: kedip, ekor: S(t * 1.7) * .13 + S(t * .6) * .07, miring: ayun * .045, hop: 0, tekan: 0, geser: [ayun * 4, 0], kuping: [denyut(t, 6.1, .3, 2) * .2 * S(t * 40), denyut(t, 8.3, .34, 5) * -.2 * S(t * 38)], lirik: [lihat[0] * 5, lihat[1] * 3.5] };
    if (mood === 'bangga') { p.tutup = Math.min(1, Math.max(0, .5 + S(t * 1.5) * 1.6)); p.miring = S(t * 2.2) * .085; p.ekor = S(t * 4.2) * .2; p.geser = [S(t * 2.2) * 6, -2]; }
    if (mood === 'ngantuk') { const a = .5 + .5 * S(t * .55); p.napas = S(t * 1.2) * 1.3; p.tutup = Math.min(1, .93 + a * .1 - denyut(t, 9, 1.6, 4) * .6); p.miring = .05 + a * .05; p.geser = [3, 3 + a * 9]; p.ekor = S(t * .7) * .06; p.kuping = [-.05, .05]; }
    if (mood === 'cemas') { p.kuping = [-.36 + S(t * 3) * .03, .36 - S(t * 3.4) * .03]; p.miring = S(t * 1.3) * .03; p.geser = [S(t * 1.3) * 3, 5]; p.napas = S(t * 3.6); p.ekor = denyut(t, 2.4, .7, 0) * .22 * S(t * 11) - .05; p.lirik = [S(t * .8) * 6, 1]; }
    if (hop >= 0 && hop < 1) { const h = S(Math.min(1, hop * 1.35) * Math.PI); p.hop = Math.max(0, h) * 46; p.tekan = hop < .74 ? -Math.max(0, h) * .05 : S((hop - .74) / .26 * Math.PI) * .07; }
    return p;
  }
  let akhir = 0, jeda = 32, berat = 0;
  function putaran(ms) {
    jalan = 0; const semua = [...document.querySelectorAll('canvas.cat')]; if (!semua.length || document.hidden || !siap) return;
    if (!diam.matches) jalan = requestAnimationFrame(putaran);
    if (!diam.matches && ms - akhir < jeda && semua.every(c => c.isi)) return; akhir = ms; // sekitar 30 gambar per detik cukup dan hemat baterai
    lihat = lihat.map((x, i) => x + (jari[i] - x) * .14);
    for (const c of semua) {
      const r = c.getBoundingClientRect(); if (!r.width || r.bottom < 0 || r.top > innerHeight) continue;
      const w = Math.min(480, Math.round(r.width * Math.min(2, devicePixelRatio || 1))); if (c.width !== w) c.width = c.height = w;
      const g = c.getContext('2d'), hop = c.hop ? (ms - c.hop) / 650 : -1; if (hop > 1) c.hop = 0;
      const mulaiGambar = performance.now(); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, w); if (L) lukis(g, w, pose(c.dataset.mood, diam.matches ? 1 : ms / 1000, hop)); else g.drawImage(foto, 0, 0, w, w); c.isi = 1;
      berat = berat * .9 + (performance.now() - mulaiGambar) * .1; jeda = berat > 24 ? 110 : berat > 10 ? 62 : 32; // HP lambat: gerak lebih jarang supaya layar tetap ringan
    }
  }
  const mulai = () => { if (!jalan) jalan = requestAnimationFrame(putaran); };
  foto.onload = () => { try { pasang(); } catch (e) { L = null; } siap = true; mulai(); }; foto.src = 'kucing.webp';
  document.addEventListener('visibilitychange', mulai);
  document.addEventListener('pointermove', e => { jari = [e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1]; }, { passive: true });
  document.addEventListener('pointerdown', e => { jari = [e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1]; }, { passive: true });
  new MutationObserver(mulai).observe(document.documentElement, { childList: true, subtree: true });
  window.Kucing = { beban: () => berat, lompat(c) { c.hop = performance.now(); mulai(); }, pose };
})();
