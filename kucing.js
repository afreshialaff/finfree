/* Maskot: video kucing berlatar tembus pandang (kucing/<jenis>-<klip>.webm), digambar ke kanvas supaya pergantian gerak melebur halus.
   Pakai: <canvas class="cat" data-mood="senang|bangga|ngantuk|cemas|koin|..." data-ganti="1">. data-ganti membuatnya berganti gerak sendiri.
   Tiap klip mulai dan berakhir di pose yang sama, jadi sambungannya tidak terlihat. Foto diam dipakai selama video dimuat,
   bila gerak dikurangi di setelan HP, atau (dengan gerak napas halus) bila peramban tidak mendukung video tembus pandang. */
(function () {
  'use strict';
  const JENIS = { putih: 'Putih', oranye: 'Oranye', abu: 'Abu-abu', belang: 'Belang tiga' };
  const KLIP = { menoleh: 'Menoleh', cuci: 'Cuci muka', menguap: 'Menguap', main: 'Main koin' };
  const MOOD = { ngantuk: 'menguap', bangga: 'cuci', koin: 'main', joget: 'main' }; // yang lain: menoleh
  const CAMPUR = ['menoleh', 'cuci', 'menoleh', 'main', 'menoleh', 'menguap'];
  const diam = matchMedia('(prefers-reduced-motion: reduce)'), foto = {}, video = {};
  let jenis = 'putih', jalan = 0, bisa = true, berat = 0;
  const potret = j => { if (!foto[j]) { const f = foto[j] = new Image(); f.onload = mulai; f.src = `kucing/${j}.webp`; } return foto[j]; };
  // diambil utuh dulu: video dari penyimpanan luring dan dari dalam APK tidak selalu bisa diputar mundur ke awal
  function ambil(k) {
    if (video[k]) return video[k]; const x = video[k] = { v: null, dipakai: 0 };
    fetch(`kucing/${k}.webm`).then(r => { if (!r.ok) throw new Error(r.status); return r.blob(); }).then(b => {
      const v = document.createElement('video'); v.muted = true; v.defaultMuted = true; v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.preload = 'auto'; v.onerror = () => { x.gagal = true; };
      v.src = URL.createObjectURL(new Blob([b], { type: 'video/webm' })); x.v = v; mulai();
    }).catch(() => { x.gagal = true; setTimeout(() => { delete video[k]; }, 20000); }); return x;
  }
  // sebagian peramban memutar videonya tetapi membuang bagian tembus pandangnya; sudut kiri atas harus kosong
  function periksa(v) { const c = document.createElement('canvas'); c.width = c.height = 16; const g = c.getContext('2d'); g.drawImage(v, 0, 0, 16, 16); try { if (g.getImageData(0, 0, 1, 1).data[3] > 40) bisa = false; } catch (e) { bisa = false; } }
  const berikut = c => { if (!c.dataset.ganti) return KLIP[c.dataset.mood] ? c.dataset.mood : MOOD[c.dataset.mood] || 'menoleh'; c.urut = ((c.urut === undefined ? -1 : c.urut) + 1) % CAMPUR.length; return CAMPUR[c.urut]; };
  function ganti(c, klip, dari) {
    const kunci = jenis + '-' + klip, x = ambil(kunci), lain = [...document.querySelectorAll('canvas.cat')].some(o => o !== c && o.kunci === kunci);
    if (c.isi && c.kunci && c.kunci !== kunci) { const s = c.lama || (c.lama = document.createElement('canvas')); s.width = c.width; s.height = c.height; s.getContext('2d').drawImage(c, 0, 0); c.lebur = 0; }
    c.kunci = kunci; c.asal = c.dataset.mood + (c.dataset.ganti || '') + jenis; if (!lain || dari) x.mulai = dari || 0;
  }
  function putaran(ms) {
    jalan = 0; const semua = [...document.querySelectorAll('canvas.cat')]; if (!semua.length || document.hidden) { Object.values(video).forEach(x => x.v && x.v.pause()); return; }
    const hidup = !diam.matches, gerak = bisa && hidup; if (hidup) jalan = requestAnimationFrame(putaran); const t0 = performance.now(); let lukis = 0;
    for (const c of semua) {
      const r = c.getBoundingClientRect(); if (!r.width || r.bottom < 0 || r.top > innerHeight) continue;
      const w = Math.min(480, Math.round(r.width * Math.min(2, devicePixelRatio || 1))); if (c.width !== w || c.height !== w) { c.width = c.height = w; c.isi = 0; }
      const g = c.getContext('2d'), f = potret(jenis);
      if (gerak && (!c.kunci || c.asal !== c.dataset.mood + (c.dataset.ganti || '') + jenis)) ganti(c, berikut(c), c.dataset.mood === 'koin' || c.dataset.mood === 'joget' ? .3 : 0);
      const x = gerak && video[c.kunci], v = x && x.v; if (x) x.dipakai = ms;
      if (v && v.readyState >= 2 && !v.seeking) {
        if (x.mulai !== undefined) { const m = x.mulai; x.mulai = undefined; if (Math.abs(v.currentTime - m) > .05) { v.currentTime = m; continue; } }
        if (!x.diperiksa) { x.diperiksa = 1; periksa(v); if (!bisa) { semua.forEach(o => { o.isi = 0; o.kunci = ''; }); return mulai(); } }
        if (v.ended) { x.usai = 1; continue; }
        if (v.paused) { const p = v.play(); if (p && p.catch) p.catch(() => {}); }
        const pudar = c.lebur !== undefined ? c.lebur = c.lebur || ms : 0, a = pudar ? Math.min(1, (ms - pudar) / 380) : 1, tanda = c.kunci + v.currentTime.toFixed(3);
        if (c.tanda === tanda && a >= 1 && c.isi && !pudar) continue; c.tanda = tanda;
        g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.clearRect(0, 0, w, w);
        if (a < 1) { g.globalAlpha = 1 - a; g.drawImage(c.lama, 0, 0, w, w); g.globalCompositeOperation = 'lighter'; g.globalAlpha = a; } else c.lebur = undefined;
        g.drawImage(v, 0, 0, w, w); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; c.isi = 2; lukis = 1;
      } else if (hidup && !bisa && f.complete && f.naturalWidth) {
        // mesin lama membuang bagian tembus pandang video: pakai foto yang bernapas pelan, bertumpu di lantai
        if (ms - (c.napas || 0) < 40 && c.isi === f.src) continue; c.napas = ms; const s = Math.sin(ms / 620), t = w * (.985 + .012 * s), l = w * (1 - .004 * s);
        g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, w, w); g.drawImage(f, (w - l) / 2, w - t, l, t); c.isi = f.src;
      } else if (c.isi !== 2 && f.complete && f.naturalWidth && c.isi !== f.src) { g.clearRect(0, 0, w, w); g.drawImage(f, 0, 0, w, w); c.isi = f.src; }
    }
    Object.keys(video).forEach(k => { const x = video[k]; if (x.usai) { x.usai = 0; semua.filter(c => c.kunci === k).forEach(c => { ganti(c, berikut(c)); if (c.kunci === k) x.mulai = 0; }); } if (x.v && !x.v.paused && ms - x.dipakai > 250) x.v.pause(); });
    if (lukis) berat = berat * .9 + (performance.now() - t0) * .1;
  }
  function mulai() { if (!jalan) jalan = requestAnimationFrame(putaran); }
  document.addEventListener('visibilitychange', mulai); window.addEventListener('scroll', mulai, { passive: true }); diam.addEventListener ? diam.addEventListener('change', mulai) : 0;
  new MutationObserver(mulai).observe(document.documentElement, { childList: true, subtree: true });
  window.Kucing = { JENIS, KLIP, beban: () => berat, keadaan: () => ({ bisa, diam: diam.matches, video: Object.keys(video).map(k => { const x = video[k], v = x.v; return [k, !!x.gagal, v && v.readyState, v && v.networkState, v && v.error && v.error.code + ' ' + v.error.message, v && v.currentTime, v && v.paused].join('|'); }) }), bergerak: () => bisa && !diam.matches,
    pakai(j) { if (!JENIS[j] || j === jenis) return; jenis = j; document.querySelectorAll('canvas.cat').forEach(c => { c.kunci = c.asal = ''; c.lebur = undefined; c.isi = c.isi === 2 ? 1 : 0; }); mulai(); },
    /** Diketuk: langsung main koin dan mengeong, lalu kembali ke gerak semula. */
    sapa(c) { if (bisa && !diam.matches && c.kunci) { ganti(c, 'main', .3); mulai(); } } };
})();
