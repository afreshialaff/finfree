/* Catatan bersama lewat Firebase Realtime Database.
   - Tiap dompet, transaksi, target, tagihan, kategori, anggaran, isi profil, dan setelan tampilan adalah satu butir dengan waktu ubah; yang terbaru menang.
   - Isi dan nama butir dikunci dengan AES-GCM dan HMAC dari rahasia di kode undangan. Server hanya melihat teks acak.
   - Alamat database ikut di kode undangan, jadi tidak pernah tertulis di kode aplikasi. */
(function (root) {
  'use strict';
  const ABJAD = 'ABCDEFGHJKMNPQRSTVWXYZ0123456789'; // tanpa I, L, O, U supaya tidak tertukar
  const te = new TextEncoder(), td = new TextDecoder();
  const hex = b => Array.from(new Uint8Array(b), x => x.toString(16).padStart(2, '0')).join('');
  const b64 = b => { let s = ''; const u = new Uint8Array(b); for (let i = 0; i < u.length; i++) s += String.fromCharCode(u[i]); return btoa(s); };
  const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));

  // teks JSON dengan urutan kunci tetap, supaya isi yang sama selalu bersidik sama
  function rapi(x) {
    if (Array.isArray(x)) return '[' + x.map(rapi).join(',') + ']';
    if (x && typeof x === 'object') return '{' + Object.keys(x).filter(k => x[k] !== undefined).sort().map(k => JSON.stringify(k) + ':' + rapi(x[k])).join(',') + '}';
    return JSON.stringify(x === undefined ? null : x);
  }
  function sidik(s) {
    let a = 0xdeadbeef, b = 0x41c6ce57;
    for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); }
    a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909); b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
    return (b >>> 0).toString(16).padStart(8, '0') + (a >>> 0).toString(16).padStart(8, '0');
  }

  const LARIK = { w: 'wallets', x: 'tx', g: 'goals', b: 'bills', k: 'kat', h: 'utang', r: 'rutin' };
  // setelan yang ikut sama di semua HP, dengan nilai bawaannya. Nilai bawaan tidak dikirim: butir yang hilang berarti kembali ke bawaan
  const AWAL = { name: '', theme: 'auto', dismiss: '', nuansa: 'lime', pose: '', kucing: 'putih', huruf: 'jakarta', bunyi: 'koin', meong: 'mungil' };
  const PETA = { u: 1, s: 1, p: 1 }, punya = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  function butir(S) {
    const o = {}, p = S.profil || {};
    Object.keys(AWAL).forEach(k => { if (S[k] !== undefined && S[k] !== AWAL[k]) o['s:' + k] = S[k]; });
    Object.keys(p).forEach(k => { if (p[k]) o['p:' + k] = p[k]; });
    Object.keys(LARIK).forEach(j => (S[LARIK[j]] || []).forEach(v => { o[j + ':' + v.id] = v; }));
    Object.keys(S.budgets).forEach(k => { o['u:' + k] = S.budgets[k]; });
    return o;
  }

  // Urutan yang sama di semua HP: menurut waktu dibuat (awal id), lalu jenis dompet, lalu id
  const JENIS = { bank: 1, ewallet: 2, cash: 3 }, lahir = x => String(x.id).replace(/^(in|out)-k?/, '').slice(0, 8);
  function urutkan(S) {
    const banding = (a, b) => { const x = lahir(a), y = lahir(b); return x < y ? -1 : x > y ? 1 : (JENIS[a.kind] || 0) - (JENIS[b.kind] || 0) || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0); };
    Object.keys(LARIK).forEach(j => { if (S[LARIK[j]]) S[LARIK[j]].sort(banding); });
    const u = S.budgets, k = Object.keys(u), r = k.slice().sort(); if (k.some((x, i) => x !== r[i])) r.forEach(x => { const v = u[x]; delete u[x]; u[x] = v; });
  }
  /** Tanda pendek dari seluruh isi: dua HP dengan tanda yang sama isinya sama persis. */
  const tanda = S => sidik(rapi(butir(S))).slice(0, 8).toUpperCase().replace(/^.{4}/, '$&-');

  /** Mencatat perubahan lokal sejak terakhir disimpan. Mengembalikan true kalau ada. */
  function tandai(S, now) {
    urutkan(S);
    const { base, kirim } = S.sync, kini = butir(S); let ada = false;
    // Pertama kali setelan ikut dibagi, tidak ada yang tahu kapan diubah: HP yang isinya paling lengkap menang, dan perubahan sesudahnya selalu lebih baru
    const setel = k => k[0] === 's' || k[0] === 'p', dulu = S.sync.setel ? 0 : 1 + Object.keys(kini).filter(setel).length;
    const ubah = (k, h) => { base[k] = [base[k] ? Math.max(now, base[k][0] + 1) : dulu && setel(k) ? dulu : now, h]; kirim[k] = 1; ada = true; };
    S.sync.setel = 1;
    Object.keys(kini).forEach(k => { const h = sidik(rapi(kini[k])), v = kini[k]; if (base[k] && base[k][1] === h) return;
      // transaksi rutin dibuat sendiri oleh tiap HP: waktunya tanggal jatuhnya, supaya tidak menimpa perubahan atau hapusan dari HP lain
      if (!base[k] && k[0] === 'x' && v.rutin) { base[k] = [Date.parse(v.date) || 0, h]; kirim[k] = 1; ada = true; } else ubah(k, h); });
    Object.keys(base).forEach(k => { if (base[k][1] && !(k in kini)) ubah(k, ''); });
    return ada;
  }

  /** Menggabungkan butir dari server: daftar [kunci, waktu, isi|null]. cek(jenis, isi) menolak isi yang tidak sah. */
  function gabung(S, daftar, now, cek) {
    const { base, kirim } = S.sync, terima = []; let ubah = false;
    daftar.forEach(([k, t, v]) => {
      const j = k[0], id = k.slice(2);
      if (k[1] !== ':' || !(punya(LARIK, j) || punya(PETA, j)) || (j === 's' && !punya(AWAL, id)) || !Number.isSafeInteger(t) || t < 0) return;
      if (v !== null && !(PETA[j] ? cek(j, [id, v]) : v && v.id === id && cek(j, v))) return;
      const h = v === null ? '' : sidik(rapi(v)), b = base[k];
      if (b && b[0] === t && b[1] === h) { delete kirim[k]; return; }
      if (b && (b[0] > t || (b[0] === t && b[1] > h))) { kirim[k] = 1; return; } // milik kita lebih baru: kirim ulang
      base[k] = [t, h]; delete kirim[k]; terima.push([k, j, id, v]);
    });
    const hapus = [];
    terima.forEach(([k, j, id, v]) => {
      ubah = true;
      if (j === 's') { S[id] = v === null ? AWAL[id] : v; return; }
      if (PETA[j]) { const o = j === 'u' ? S.budgets : S.profil || (S.profil = {}); if (v === null) delete o[id]; else o[id] = v; return; }
      const a = S[LARIK[j]] || (S[LARIK[j]] = []), i = a.findIndex(x => x.id === id);
      if (v === null) { if (j === 'w' || j === 'g' || j === 'h') hapus.push([k, j, id]); else if (i >= 0) a.splice(i, 1); return; }
      if (i < 0) a.push(v); else { Object.keys(a[i]).forEach(q => { if (!(q in v)) delete a[i][q]; }); Object.assign(a[i], v); } // objek yang sama, supaya dialog yang terbuka tetap merujuk data benar
    });
    // Dompet, target, atau hutang yang masih dipakai tidak boleh hilang, walau HP lain menghapusnya
    const pakai = { w: new Set(), g: new Set(), h: new Set() };
    S.tx.forEach(t => { pakai.w.add(t.wallet); if (t.type === 'move') pakai.w.add(t.to); if (t.type === 'save' || t.type === 'take') pakai.g.add(t.goal); if (t.utang) pakai.h.add(t.utang); });
    S.bills.forEach(b => pakai.w.add(b.wallet));
    (S.rutin || []).forEach(r => { pakai.w.add(r.wallet); if (r.type === 'save') pakai.g.add(r.goal); });
    const hidupkan = (k, v) => { base[k] = [Math.max(now, base[k] ? base[k][0] + 1 : 0), sidik(rapi(v))]; kirim[k] = 1; ubah = true; };
    hapus.forEach(([k, j, id]) => {
      const a = S[LARIK[j]], i = a.findIndex(x => x.id === id); if (i < 0) return;
      if (pakai[j].has(id) || (j === 'w' && a.length === 1)) hidupkan(k, a[i]); else a.splice(i, 1);
    });
    pakai.w.forEach(id => { if (!S.wallets.some(w => w.id === id)) { const v = { id, name: 'Dompet lama', kind: 'cash', init: 0 }; S.wallets.push(v); hidupkan('w:' + id, v); } });
    pakai.g.forEach(id => { if (!S.goals.some(g => g.id === id)) { const v = { id, name: 'Target lama', target: 0 }; S.goals.push(v); hidupkan('g:' + id, v); } });
    pakai.h.forEach(id => { if ((S.utang || (S.utang = [])).some(u => u.id === id)) return;
      const a = S.tx.filter(t => t.utang === id), p = a.find(t => t.pokok), t = p || a[0], v = { id, arah: (t.type === 'lepas') === !!p ? 'piutang' : 'hutang', name: 'Catatan lama', amt: p ? p.amt : Math.round(a.reduce((n, x) => n + x.amt, 0) * 100) / 100, date: a.map(x => x.date).sort()[0], tempo: '', note: '' }; S.utang.push(v); hidupkan('h:' + id, v); });
    urutkan(S); return ubah;
  }

  /* ---------- Kode undangan ---------- */
  function alamat(s) {
    const m = String(s).trim().toLowerCase().replace(/^https?:\/\//, '').replace(/\/.*$/, '');
    return /^[a-z0-9-]+(\.[a-z0-9-]+)?\.firebasedatabase\.app$/.test(m) || /^[a-z0-9-]+\.firebaseio\.com$/.test(m) || /^127\.0\.0\.1:\d+$/.test(m) ? m : null;
  }
  const buatRahasia = () => Array.from(crypto.getRandomValues(new Uint8Array(28)), x => ABJAD[x & 31]).join(''); // 140 bit
  const tulisKode = s => s.rahasia.match(/.{4}/g).join('-') + '@' + s.host;
  function bacaKode(s) {
    const m = String(s).replace(/\s/g, '').split('@'), r = (m[0] || '').toUpperCase().replace(/-/g, '').replace(/O/g, '0').replace(/[IL]/g, '1'), host = m.length === 2 && alamat(m[1]);
    return host && r.length === 28 && Array.from(r).every(c => ABJAD.includes(c)) ? { rahasia: r, host } : null;
  }

  async function kunciDari(rahasia) {
    const s = crypto.subtle, dasar = await s.importKey('raw', te.encode(rahasia), 'HKDF', false, ['deriveBits', 'deriveKey']);
    const p = info => ({ name: 'HKDF', hash: 'SHA-256', salt: te.encode('finfree-bersama-1'), info: te.encode(info) });
    const [ruang, isi, nama] = await Promise.all([
      s.deriveBits(p('ruang'), dasar, 256), s.deriveKey(p('isi'), dasar, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']),
      s.deriveBits(p('nama'), dasar, 256).then(b => s.importKey('raw', b, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']))]);
    return { ruang: hex(ruang), isi, nama };
  }
  const namaServer = async (K, k) => hex(await crypto.subtle.sign('HMAC', K.nama, te.encode(k))).slice(0, 40);
  async function tutup(K, k, t, v) {
    const n = await namaServer(K, k), iv = crypto.getRandomValues(new Uint8Array(12));
    return [n, b64(iv) + '.' + b64(await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: te.encode(n) }, K.isi, te.encode(JSON.stringify([k, t, v]))))];
  }
  async function buka(K, n, s) {
    try { const [iv, c] = s.split('.'), x = JSON.parse(td.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(iv), additionalData: te.encode(n) }, K.isi, unb64(c)))); return Array.isArray(x) && typeof x[0] === 'string' ? x : null; } catch (e) { return null; }
  }

  // Aturan Firebase membatasi 8000 huruf per butir. Isi yang lebih panjang (foto, struk panjang) dipecah, dan potongannya dikirim bersama kepalanya
  const BATAS = 7900, POTONG = 2800;
  async function bungkus(K, k, t, v) {
    const utuh = await tutup(K, k, t, v); if (utuh[1].length < BATAS) return [utuh];
    const s = JSON.stringify(v).replace(/[\u007f-\uffff]/g, c => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0')), p = []; for (let i = 0; i < s.length; i += POTONG) p.push(s.slice(i, i + POTONG));
    return Promise.all([tutup(K, k, t, { pecah: p.length })].concat(p.map((x, i) => tutup(K, k + '#' + i, t, x))));
  }
  /** Membuka semua butir dan menyatukan yang dipecah. Hasilnya bertanda .kurang kalau ada potongan yang belum sampai. */
  async function bukaSemua(K, o) {
    const d = (await Promise.all(Object.keys(o).map(n => typeof o[n] === 'string' ? buka(K, n, o[n]) : null))).filter(Boolean), potong = {}, hasil = [];
    d.forEach(x => { if (/#\d+$/.test(x[0])) potong[x[0]] = x; });
    d.forEach(x => {
      const [k, t, v] = x; if (potong[k] === x) return;
      if (!v || typeof v !== 'object' || !(v.pecah > 0) || v.id !== undefined) return hasil.push(x);
      let s = ''; for (let i = 0; i < v.pecah; i++) { const p = potong[k + '#' + i]; if (!p || p[1] !== t || typeof p[2] !== 'string') { hasil.kurang = true; return; } s += p[2]; }
      try { hasil.push([k, t, JSON.parse(s)]); } catch (e) { hasil.kurang = true; }
    });
    return hasil;
  }

  /* ---------- Sambungan ----------
     ambil(): data aplikasi S. simpan(): tulis S tanpa menandai ulang. berubah(): gambar ulang. status(): keadaan berubah. */
  function mesin({ ambil, simpan, cek, berubah, status }) {
    let K = null, kunciUntuk = '', es = null, giliran = 0, antre = Promise.resolve(), sibuk = false, jeda = 0, tunda = 0, st = 'mati', jaga = 0, istirahat = 0, ulang = 0;
    const url = (s, r) => `${/^127\./.test(s.host) ? 'http' : 'https'}://${s.host}/r/${r}.json`;
    const set = x => { if (x !== st) { st = x; status(x); } };
    async function siap(s) { if (kunciUntuk !== s.rahasia) { K = await kunciDari(s.rahasia); kunciUntuk = s.rahasia; } return K; }
    async function minta(u, opt) {
      const c = new AbortController(), w = setTimeout(() => c.abort(), 20000);
      try { const r = await fetch(u, { ...opt, cache: 'no-store', signal: c.signal }); if (!r.ok) { const e = new Error('tolak'); e.kode = r.status; throw e; } return r.status === 204 ? null : await r.json(); } finally { clearTimeout(w); }
    }

    const gulung = a => { const o = {}; a.forEach(b => b.forEach(([n, c]) => { o[n] = c; })); return o; };
    async function kirimkan() {
      const s = ambil().sync; if (!s || sibuk || st !== 'nyala') return; // tunggu isi server terbaca dulu, supaya tidak menimpa yang lebih baru
      const kunci = Object.keys(s.kirim); if (!kunci.length) return;
      sibuk = true; const g = giliran;
      try {
        const kk = await siap(s), S = ambil(); if (g !== giliran || S.sync !== s) return;
        const kini = butir(S), waktu = {};
        const isi = await Promise.all(kunci.slice(0, 2000).filter(k => s.base[k]).map(k => { waktu[k] = s.base[k][0]; return bungkus(kk, k, waktu[k], k in kini ? kini[k] : null); }));
        await minta(url(s, kk.ruang) + '?print=silent', { method: 'PATCH', body: JSON.stringify(gulung(isi)) });
        if (g !== giliran || ambil().sync !== s) return;
        Object.keys(waktu).forEach(k => { if (s.base[k][0] === waktu[k]) delete s.kirim[k]; });
        simpan(); jeda = 0; status(st);
      } catch (e) { if (g === giliran) gagal(e); return; } finally { sibuk = false; if (g !== giliran && st === 'nyala') setTimeout(kirimkan, 0); }
      if (Object.keys(s.kirim).length) kirimkan();
    }
    function gagal(e) {
      set(e && (e.kode === 401 || e.kode === 403) ? 'ditolak' : 'putus');
      jeda = Math.min(jeda ? jeda * 2 : 3000, 60000); clearTimeout(tunda); tunda = setTimeout(sambung, jeda);
    }
    async function terima(s, kk, g, path, data) {
      let o = data;
      if (path !== '/') o = { [path.slice(1)]: data };
      const penuh = path === '/' && data !== undefined, d = await bukaSemua(kk, o || {});
      if (g !== giliran || ambil().sync !== s) return;
      const S = ambil(), now = Date.now(); tandai(S, now);
      const ubah = gabung(S, d, now, cek);
      if (penuh) { const ada = new Set(d.map(x => x[0])); Object.keys(s.base).forEach(k => { if (!ada.has(k)) s.kirim[k] = 1; }); } // server kehilangan isi: lengkapi lagi
      if (d.kurang && !penuh && Date.now() - ulang > 30000) { ulang = Date.now(); setTimeout(sambung, 500); } // ada potongan yang tidak ikut terkirim: baca ulang semuanya
      simpan(); if (ubah) berubah(); set('nyala'); kirimkan();
    }
    // Firebase memberi kabar tiap 30 detik. Kalau lama sunyi, sambungannya sudah mati diam-diam (misalnya pindah dari Wi-Fi ke data seluler)
    const kabar = g => { clearTimeout(jaga); jaga = setTimeout(() => { if (g === giliran) sambung(); }, 80000); };
    async function sambung() {
      const s = ambil().sync; putus(); if (!s) return set('mati');
      const g = giliran; set('menyambung');
      try {
        const kk = await siap(s); if (g !== giliran) return;
        const e = es = new EventSource(url(s, kk.ruang)); let awal = true; kabar(g); e.addEventListener('keep-alive', () => { if (g === giliran) kabar(g); });
        const olah = patch => ev => {
          if (g !== giliran) return; kabar(g); let m; try { m = JSON.parse(ev.data); } catch (x) { return; }
          if (!m || typeof m.path !== 'string') return; jeda = 0; awal = false;
          antre = antre.then(async () => {
            if (patch && m.path === '/') { const d = await bukaSemua(kk, m.data || {}); if (g !== giliran || ambil().sync !== s) return; const S = ambil(); tandai(S, Date.now()); const u = gabung(S, d, Date.now(), cek); if (d.kurang && Date.now() - ulang > 30000) { ulang = Date.now(); setTimeout(sambung, 500); } simpan(); if (u) berubah(); kirimkan(); status(st); }
            else await terima(s, kk, g, m.path, m.data);
          }).catch(() => {});
        };
        e.addEventListener('put', olah(false)); e.addEventListener('patch', olah(true));
        e.addEventListener('cancel', () => { if (g === giliran) { e.close(); gagal({ kode: 401 }); } });
        e.onerror = async () => {
          if (g !== giliran) return; e.close();
          let sebab = null; if (awal) try { await minta(url(s, kk.ruang) + '?shallow=true'); } catch (x) { sebab = x; } // bedakan aturan yang menolak dari internet mati
          if (g === giliran) gagal(sebab);
        };
      } catch (x) { if (g === giliran) gagal(x); }
    }
    function putus() { giliran++; clearTimeout(tunda); clearTimeout(jaga); clearTimeout(istirahat); if (es) { es.close(); es = null; } }

    // Aplikasi ditutup: kirim dulu yang masih mengantre (paling lama 20 detik), baru putus
    function rehat(sisa) {
      const s = ambil().sync; clearTimeout(istirahat);
      if (!s || !Object.keys(s.kirim).length || !(sisa > 0) || !(st === 'nyala' || st === 'menyambung')) return putus();
      kirimkan(); istirahat = setTimeout(() => rehat(sisa - 500), 500);
    }

    async function buat(host) {
      const s = { rahasia: buatRahasia(), host, base: {}, kirim: {} }, kk = await siap(s), S = ambil(), isi = { ...S, sync: s };
      tandai(isi, Date.now());
      const kini = butir(isi), o = gulung(await Promise.all(Object.keys(s.base).map(k => bungkus(kk, k, s.base[k][0], kini[k]))));
      await minta(url(s, kk.ruang) + '?print=silent', { method: 'PATCH', body: JSON.stringify(o) });
      if (ambil() !== S) throw new Error('berubah');
      s.kirim = {}; S.sync = s; tandai(S, Date.now()); simpan(); sambung();
    }
    async function ikut(kode) {
      const s = { ...kode, base: {}, kirim: {} }, kk = await siap(s), o = await minta(url(s, kk.ruang)); if (!o) return false;
      const d = await bukaSemua(kk, o), baru = { wallets: [], tx: [], goals: [], bills: [], kat: [], utang: [], rutin: [], budgets: {}, profil: {}, ...AWAL, sync: s }, adaSetel = d.some(x => /^[sp]:/.test(x[0]));
      gabung(baru, d, Date.now(), cek); if (!baru.wallets.length) return false;
      if (adaSetel) s.setel = 1; else { delete baru.profil; Object.keys(AWAL).forEach(k => { delete baru[k]; }); } // HP pertama masih versi lama: pakai setelan sendiri
      Object.assign(ambil(), baru); simpan(); berubah(); sambung(); return true;
    }
    return { sambung, kirimkan, buat, ikut, putus() { putus(); set('mati'); }, jeda() { rehat(20000); }, get status() { return st; } };
  }

  const api = { AWAL, rapi, sidik, butir, tanda, tandai, gabung, bungkus, bukaSemua, alamat, buatRahasia, tulisKode, bacaKode, kunciDari, tutup, buka, mesin };
  if (typeof module === 'object') module.exports = api; else root.Sinkron = api;
})(typeof self === 'object' ? self : globalThis);
