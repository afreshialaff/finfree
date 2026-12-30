/* Maskot: foto kucing (kucing.webp) yang digerakkan per bagian supaya bernapas, berkedip, mengibas ekor, dan melirik jari.
   Pakai: <canvas class="cat" data-mood="senang|bangga|ngantuk|cemas|lambai|koin|kaget|joget|kacamata|intip">.
   data-ganti="1" membuatnya berganti pose sendiri. Semua pose berasal dari foto yang sama: kaki depan dan koin dipisah jadi lapisan sendiri. Tanpa WebGL, jadi berjalan di semua HP. */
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
  // topeng berbentuk bebas dengan tepi lembut (memakai bayangan, karena filter kanvas belum ada di semua peramban)
  function bentuk(titik, lembut) { const c = kanvas(N, N), g = c.getContext('2d'); g.scale(Z, Z); g.shadowColor = '#000'; g.shadowBlur = lembut * Z; g.shadowOffsetX = 2000 * Z; g.beginPath(); if (titik.length === 3 && !titik[0].length) g.arc(titik[0] - 2000, titik[1], titik[2], 0, 7); else titik.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x - 2000, y)); g.fill(); return c; }
  const salin = (c, m, cara) => { const o = kanvas(N, N), g = o.getContext('2d'); g.drawImage(c, 0, 0); g.globalCompositeOperation = cara; g.drawImage(m, 0, 0); return o; };
  // menambal lubang dari potongan foto lain: [topeng, geser x, geser y, skala x]
  function tambal(c, isi) { const g = c.getContext('2d'); g.globalCompositeOperation = 'destination-over'; isi.forEach(([m, x, y, k]) => { g.setTransform(k || 1, 0, 0, 1, x * Z, y * Z); g.drawImage(salin(utuh, m, 'destination-in'), 0, 0); }); return c; }
  let utuh;
  const LENGAN = [[238, 392], [292, 388], [322, 432], [350, 492], [360, 548], [351, 574], [348, 604], [357, 632], [270, 634], [270, 590], [262, 530], [246, 470]];
  const MATA = [[329, 175], [423, 178]], RX = 30, RY = 28; let F, FW, FH;
  function pasang() {
    const g = kanvas(200, 160).getContext('2d'); g.drawImage(foto, 280, 100, 200, 160, 0, 0, 200, 160); // sekitar mata, ukuran asli
    F = g.getImageData(0, 0, 200, 160).data; FW = 200; FH = 160;
    utuh = kanvas(N, N); utuh.getContext('2d').drawImage(foto, 0, 0, N, N);
    L = {
      ekor: lapis([[238, 0, 264, 0], [0, 455, 0, 420]], [[[222, 0, 198, 0], [0, 485, 0, 512]]]), badan: lapis([[0, 312, 0, 272]], [[[172, 0, 206, 0], [0, 455, 0, 435]]]),
      kepala: lapis([[0, 312, 0, 366]], [[[318, 0, 340, 0], [0, 84, 0, 112]], [[434, 0, 412, 0], [0, 84, 0, 112]]]),
      kiri: lapis([[0, 128, 0, 160], [340, 0, 366, 0]]), kanan: lapis([[0, 128, 0, 160], [412, 0, 386, 0]]),
      lengan: salin(utuh, bentuk(LENGAN, 12), 'destination-in'), koin: salin(utuh, bentuk([382, 592, 34], 2), 'destination-in'),
      mata: MATA.map(() => { const c = kanvas(RX * 2, RY * 2), p = c.getContext('2d'); return { c, p, d: p.createImageData(RX * 2, RY * 2), k: '' }; }) };
    const lubang = bentuk([382, 592, 37], 3), kaki = [[bentuk([[300, 548], [349, 540], [350, 632], [300, 634]], 6), 15, 0], [bentuk([[414, 540], [462, 548], [462, 634], [414, 632]], 6), -14, 0]];
    L.tanpaKoin = tambal(salin(L.badan, lubang, 'destination-out'), kaki);
    // saat melambai badan turun ke balik kartu, jadi cukup bahunya yang ditambal, dari sisi kanan yang dicerminkan
    L.tanpaLengan = tambal(salin(L.badan, bentuk(LENGAN, 9), 'destination-out'), [[bentuk([[404, 370], [500, 350], [506, 500], [424, 480]], 14), 744, 0, -1], [bentuk([[346, 400], [420, 400], [410, 560], [352, 560]], 8), -44, 0]]);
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
    g.setTransform(tx * z, 0, p.condong * z, ty * z, (372 * (1 - tx) - 630 * p.condong) * z, (630 * (1 - ty) - p.hop + p.turun) * z);
    const putar = (c, x, y, a, dx, dy, isi) => { g.save(); g.translate(x + dx, y + dy); g.rotate(a); g.translate(-x, -y); if (c) g.drawImage(c, 0, 0, 640, 640); if (isi) isi(); g.restore(); };
    const naik = -p.napas * 3.2;
    if (p.lengan < .5) putar(L.ekor, 236, 580, p.ekor, 0, 0);
    g.save(); g.translate(372, 630); g.scale(1 + p.napas * .009, 1 + p.napas * .0096); g.translate(-372, -630); g.drawImage(p.lengan > .001 ? L.tanpaLengan : p.koin[0] > .5 ? L.tanpaKoin : L.badan, 0, 0, 640, 640); g.restore();
    putar(null, 375, 300, p.miring, p.geser[0], p.geser[1] + naik, () => {
      putar(L.kiri, 290, 128, p.kuping[0], 0, 0); putar(L.kanan, 478, 128, p.kuping[1], 0, 0); g.drawImage(L.kepala, 0, 0, 640, 640);
      MATA.forEach(([x, y], n) => { const b = p.belalak; g.drawImage(mata(n, p.tutup, p.lirik[0], p.lirik[1]), x - RX * b, y - RY * b, RX * 2 * b, RY * 2 * b); });
      if (p.kaca > .01) kacamata(g, p.kaca);
    });
    if (p.lengan > .001) { const u = p.lengan, k = 1 - u * .16; g.save(); g.translate(276 - u * 14, 424 - u * 20); g.rotate(p.ayun); g.scale(k, k); g.translate(-276, -424); g.drawImage(L.lengan, 0, 0, 640, 640); g.restore(); }
    if (p.koin[0] > .5) { const c = Math.cos(p.koin[1]); g.save(); g.translate(382, 592 - p.koin[0]); g.scale(Math.sign(c || 1) * Math.max(.1, Math.abs(c)), 1); if (Math.abs(c) < .16) { g.fillStyle = '#A9781F'; g.beginPath(); g.arc(0, 0, 34, 0, 7); g.fill(); } else { g.translate(-382, -592); g.drawImage(L.koin, 0, 0, 640, 640); } g.restore(); }
    if (p.lelap > .01) { g.textAlign = 'center'; [0, 1, 2].forEach(i => { const f = (p.waktu * .28 + i / 3) % 1; g.globalAlpha = p.lelap * Math.sin(f * Math.PI) * .9; g.font = `800 ${26 + f * 34}px "Plus Jakarta Sans", sans-serif`; g.fillStyle = '#fff'; g.strokeStyle = 'rgba(40,46,24,.55)'; g.lineWidth = 5; g.lineJoin = 'round'; const x = 520 + f * 62 + S(f * 7 + i) * 8, y = 150 - f * 110; g.strokeText('z', x, y); g.fillText('z', x, y); }); g.globalAlpha = 1; }
  }
  function kacamata(g, a) { // bingkai logam tipis; ikut menoleh karena digambar di ruang kepala
    g.save(); g.globalAlpha = a; g.translate(0, (1 - a) * -26); g.lineCap = 'round';
    const garis = (lebar, warna) => { g.lineWidth = lebar; g.strokeStyle = warna; g.beginPath(); MATA.forEach(([x, y]) => { g.moveTo(x + 39, y + 2); g.arc(x, y + 2, 39, 0, 7); }); g.moveTo(367, 172); g.quadraticCurveTo(376, 160, 385, 174); g.moveTo(290, 170); g.quadraticCurveTo(276, 162, 268, 164); g.moveTo(462, 174); g.quadraticCurveTo(474, 167, 482, 170); g.stroke(); };
    MATA.forEach(([x, y]) => { const k = g.createLinearGradient(x - 30, y - 34, x + 24, y + 34); k.addColorStop(0, 'rgba(255,255,255,.34)'); k.addColorStop(.38, 'rgba(255,255,255,.05)'); k.addColorStop(1, 'rgba(190,220,255,.12)'); g.fillStyle = k; g.beginPath(); g.arc(x, y + 2, 38, 0, 7); g.fill(); });
    g.translate(0, 2); garis(6, 'rgba(60,40,10,.28)'); g.translate(0, -2); garis(5.5, '#8A6420'); garis(2.6, '#E9C772'); g.restore();
  }
  // denyut: 0 di luar, naik turun sekali selama "lama" detik, berulang tiap "tiap" detik
  const denyut = (t, tiap, lama, geser) => { const x = (t + geser) % tiap; return x < lama ? Math.sin(x / lama * Math.PI) : 0; };
  const S = Math.sin;
  function pose(mood, t, hop) {
    const ayun = S(t * .9) * .6 + S(t * .53 + 1) * .4, kedip = Math.min(1, 1.25 * Math.max(denyut(t, 4.3, .24, 0), denyut(t, 11, .22, 6.6)));
    const p = { napas: S(t * 2.1), tutup: kedip, ekor: S(t * 1.7) * .13 + S(t * .6) * .07, miring: ayun * .045, hop: 0, tekan: 0, geser: [ayun * 4, 0], kuping: [denyut(t, 6.1, .3, 2) * .2 * S(t * 40), denyut(t, 8.3, .34, 5) * -.2 * S(t * 38)], lirik: [lihat[0] * 5, lihat[1] * 3.5], condong: 0, turun: 0, lengan: 0, ayun: 0, koin: [0, 0], belalak: 1, kaca: 0, lelap: 0, waktu: t };
    if (mood === 'bangga') { p.tutup = Math.min(1, Math.max(0, .5 + S(t * 1.5) * 1.6)); p.miring = S(t * 2.2) * .085; p.ekor = S(t * 4.2) * .2; p.geser = [S(t * 2.2) * 6, -2]; }
    if (mood === 'ngantuk') { const a = .5 + .5 * S(t * .55); p.napas = S(t * 1.2) * 1.3; p.tutup = Math.min(1, .93 + a * .1 - denyut(t, 9, 1.6, 4) * .6); p.miring = .05 + a * .05; p.geser = [3, 3 + a * 9]; p.ekor = S(t * .7) * .06; p.kuping = [-.05, .05]; p.lelap = 1; }
    if (mood === 'cemas') { p.kuping = [-.36 + S(t * 3) * .03, .36 - S(t * 3.4) * .03]; p.miring = S(t * 1.3) * .03; p.geser = [S(t * 1.3) * 3, 5]; p.napas = S(t * 3.6); p.ekor = denyut(t, 2.4, .7, 0) * .22 * S(t * 11) - .05; p.lirik = [S(t * .8) * 6, 1]; }
    if (mood === 'lambai') { p.lengan = 1; p.turun = 168; p.ayun = 2.72 + S(t * 7) * .19; p.miring = -.06 + S(t * 3.5) * .03; p.ekor = S(t * 3) * .16; p.geser = [4, 0]; }
    if (mood === 'koin') { const f = (t % 1.9) / 1.9, h = f < .78 ? 4 * (f / .78) * (1 - f / .78) : 0; p.koin = [h * 330, f * 22 * (f < .78 ? 1 : 0)]; p.lirik = [1, 5 - h * 9]; p.geser = [0, 4 - h * 4]; p.miring = S(t * 1.6) * .03; p.tutup = 0; p.ekor = S(t * 5) * .15; p.tekan = f > .78 ? S((f - .78) / .22 * Math.PI) * .02 : 0; }
    if (mood === 'kaget') { const g = denyut(t, 2.6, .5, 0); p.belalak = 1.2; p.tutup = 0; p.kuping = [.1, -.1]; p.tekan = .035 - g * .03; p.hop = g * 6; p.geser = [S(t * 31) * 1.2, 0]; p.miring = 0; p.ekor = .26 + S(t * 9) * .05; p.lirik = [0, -1]; p.napas = S(t * 5); }
    if (mood === 'joget') { const a = S(t * 5.2); p.condong = a * .075; p.miring = -a * .12; p.geser = [-a * 6, Math.abs(a) * -5]; p.tekan = Math.abs(S(t * 5.2 + 1.57)) * .035; p.ekor = S(t * 5.2 + .6) * .3; p.tutup = S(t * 1.3) > .2 ? .95 : p.tutup; }
    if (mood === 'kacamata') { p.kaca = 1; p.miring = S(t * .8) * .05; p.lirik = [S(t * 1.1) * 7, 4]; p.geser = [S(t * .8) * 3, 2]; }
    if (mood === 'intip') { const f = (t % 6) / 6, n = halus(.04, .16, f) - halus(.86, .96, f); p.turun = 540 - n * 235; p.miring = S(t * 1.2) * .07; p.lirik = [S(t * 1.9) * 9, 1]; p.kuping = [denyut(t, 1.7, .3, 0) * .16 * S(t * 40), denyut(t, 2.3, .3, 1) * -.16 * S(t * 38)]; }
    if (hop >= 0 && hop < 1) { const h = S(Math.min(1, hop * 1.35) * Math.PI); p.hop = Math.max(0, h) * 46; p.tekan = hop < .74 ? -Math.max(0, h) * .05 : S((hop - .74) / .26 * Math.PI) * .07; }
    return p;
  }
  // pose lama melebur ke pose baru; bilangan dan pasangan bilangan dirata-rata menurut w
  const lebur = (a, b, w) => { const o = {}; Object.keys(b).forEach(k => { o[k] = Array.isArray(b[k]) ? b[k].map((x, i) => a[k][i] + (x - a[k][i]) * w) : a[k] + (b[k] - a[k]) * w; }); return o; };
  const GANTI = ['lambai', 'koin', 'joget', 'kacamata', 'kaget', 'intip'], LAMA = { intip: 5.7 };
  function sekarang(c, ms) { // pose yang dipakai saat ini, dengan giliran acak bila data-ganti
    let m = c.dataset.mood; if (c.dataset.ganti && !diam.matches) {
      if (!c.jadwal) c.jadwal = { m: '', sampai: ms + 3500 };
      if (ms > c.jadwal.sampai) { const j = c.jadwal, pilih = GANTI.filter(x => x !== j.dulu); if (j.m) c.jadwal = { m: '', dulu: j.m, sampai: ms + 6000 }; else { const b = pilih[Math.random() * pilih.length | 0]; c.jadwal = { m: b, dulu: b, sampai: ms + (LAMA[b] || 4.6) * 1000 }; } }
      if (c.jadwal.m) m = c.jadwal.m;
    }
    if (c.kini !== m) { c.dari = c.kini && !c.dari ? [c.kini, c.awal] : c.dari || null; c.kini = m; c.awal = ms; if (!c.dari) c.awal = ms; }
    return m;
  }
  function posisi(c, ms, hop) {
    if (diam.matches) return pose(c.dataset.mood === 'intip' ? 'senang' : c.dataset.mood, 1, -1);
    const m = sekarang(c, ms), w = halus(0, 420, ms - c.awal), detik = (q, a) => q === 'intip' || q === 'koin' || q === 'kaget' ? (ms - a) / 1000 : ms / 1000, p = pose(m, detik(m, c.awal), hop);
    if (!c.dari) return p; if (w >= 1) { c.dari = null; return p; } return lebur(pose(c.dari[0], detik(c.dari[0], c.dari[1]), hop), p, w);
  }
  let akhir = 0, jeda = 32, berat = 0;
  function putaran(ms) {
    jalan = 0; const semua = [...document.querySelectorAll('canvas.cat')]; if (!semua.length || document.hidden || !siap) return;
    if (!diam.matches) jalan = requestAnimationFrame(putaran);
    if (!diam.matches && ms - akhir < jeda && semua.every(c => c.isi)) return; akhir = ms; // sekitar 30 gambar per detik cukup dan hemat baterai
    lihat = lihat.map((x, i) => x + (jari[i] - x) * .14);
    for (const c of semua) {
      const r = c.getBoundingClientRect(); if (!r.width || r.bottom < 0 || r.top > innerHeight) continue;
      const w = Math.min(480, Math.round(r.width * Math.min(2, devicePixelRatio || 1))); if (c.width !== w || c.height !== w) c.width = c.height = w;
      const g = c.getContext('2d'), hop = c.hop ? (ms - c.hop) / 650 : -1; if (hop > 1) c.hop = 0;
      const mulaiGambar = performance.now(); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, w); if (L) lukis(g, w, posisi(c, ms, hop)); else g.drawImage(foto, 0, 0, w, w); c.isi = 1;
      berat = berat * .9 + (performance.now() - mulaiGambar) * .1; jeda = berat > 24 ? 110 : berat > 10 ? 62 : 32; // HP lambat: gerak lebih jarang supaya layar tetap ringan
    }
  }
  const mulai = () => { if (!jalan) jalan = requestAnimationFrame(putaran); };
  foto.onload = () => { try { pasang(); } catch (e) { L = null; } siap = true; mulai(); }; foto.src = 'kucing.webp';
  document.addEventListener('visibilitychange', mulai);
  document.addEventListener('pointermove', e => { jari = [e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1]; }, { passive: true });
  document.addEventListener('pointerdown', e => { jari = [e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1]; }, { passive: true });
  new MutationObserver(mulai).observe(document.documentElement, { childList: true, subtree: true });
  window.Kucing = { beban: () => berat, lompat(c) { c.hop = performance.now(); mulai(); }, pose, daftar: GANTI };
})();
