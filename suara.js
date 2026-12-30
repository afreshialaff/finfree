/* Bunyi aplikasi. Suara kucing: rekaman asli berlisensi CC0 di folder suara/ (sumber di README). Bunyi transaksi disintesis, tanpa berkas. */
(function () {
  'use strict';
  const KUCING = { mungil: 'Anak kucing', lembut: 'Meong lembut', lapar: 'Minta makan', manja: 'Manja', singkat: 'Singkat', dengkur: 'Mendengkur' };
  const CATAT = { koin: 'Koin', lonceng: 'Lonceng', kasir: 'Mesin kasir', tetes: 'Tetes', meong: 'Meong' };
  const A = window.AudioContext || window.webkitAudioContext, simpan = {}; let c = null, putar = null;
  function siap() { if (!A) return null; if (!c) c = new A(); if (c.state === 'suspended') c.resume(); return c; }
  function nada(f, mulai, lama, keras, bentuk, ke) {
    const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + .02 + mulai; o.type = bentuk || 'sine'; o.frequency.setValueAtTime(f, t); if (ke) o.frequency.exponentialRampToValueAtTime(ke, t + lama);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(keras, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + lama); o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + lama + .03);
  }
  function desis(mulai, lama, keras) { const n = c.sampleRate * lama | 0, b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n); const s = c.createBufferSource(), g = c.createGain(), f = c.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 3200; g.gain.value = keras; s.buffer = b; s.connect(f); f.connect(g); g.connect(c.destination); s.start(c.currentTime + .02 + mulai); }
  const RAMU = {
    koin() { nada(988, 0, .1, .2, 'triangle'); nada(1319, .08, .5, .22, 'triangle'); nada(2637, .08, .3, .05); },
    lonceng() { [[1047, 0], [1319, .11], [1568, .22]].forEach(([f, t]) => { nada(f, t, .7, .15); nada(f * 2.76, t, .22, .03); }); },
    kasir() { desis(0, .06, .22); desis(.09, .05, .16); nada(2093, .15, .8, .15); nada(3136, .15, .55, .07); },
    tetes() { nada(520, 0, .13, .28, 'sine', 1250); nada(700, .13, .16, .2, 'sine', 1600); }
  };
  async function kucing(n) {
    if (!KUCING[n] || !siap()) return false;
    try {
      if (!simpan[n]) simpan[n] = fetch(`suara/${n}.mp3`).then(r => { if (!r.ok) throw Error('404'); return r.arrayBuffer(); }).then(b => new Promise((ok, no) => c.decodeAudioData(b, ok, no)));
      const b = await simpan[n]; if (putar) try { putar.stop(); } catch (e) { /* sudah selesai */ }
      const s = c.createBufferSource(), g = c.createGain(); g.gain.value = .8; s.buffer = b; s.connect(g); g.connect(c.destination); s.start(); putar = s; return true;
    } catch (e) { delete simpan[n]; return false; }
  }
  /** Bunyi saat transaksi tersimpan. "meong" memakai suara kucing yang dipilih. */
  function catat(n, meong) { if (n === 'meong') return kucing(meong); if (!RAMU[n] || !siap()) return false; RAMU[n](); return true; }
  window.Suara = { KUCING, CATAT, kucing, catat, status: () => c ? c.state : 'belum' };
})();
