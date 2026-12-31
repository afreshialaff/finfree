(function () {
  'use strict';
  const { parseText, parseReceipt, parseNotif, susunBaris, tegakkan, FINANCE, guessCat, iso } = window.Parser;
  const BR = window.FinFreeAndroid || null; // jembatan, hanya ada di aplikasi Android
  const NOTIF = !!BR && BR.readsNotif(); // hanya varian finfree-notifikasi.apk
  const Bantu = window.Bantu;
  const { M: MEREK, cari: merek, ada: adaMerek, dariCatatan } = window.Merek;
  const $ = s => document.querySelector(s);
  const KEY = 'finfree.v1';

  /* ---------- Ikon (digambar sendiri) ---------- */
  const P = {
    telp: 'M6 4h3l1.500 4-2 1.500a11 11 0 0 0 6 6l1.500-2 4 1.500v3a2 2 0 0 1-2 2A15 15 0 0 1 4 6a2 2 0 0 1 2-2', chat: 'M4 6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-6l-5 4v-4H6a2 2 0 0 1-2-2zM8 9h8M8 12h5', ulang: 'M5 11V9a3 3 0 0 1 3-3h11l-3-3M19 13v2a3 3 0 0 1-3 3H5l3 3', bagi: 'M12 20v-7L5 6M12 13l7-7M5 10.500V6h4.500M14.500 6H19v4.500', ubah: 'M5 19l1-4L16 5l3 3L9 18zM14 7l3 3',
    home: 'M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z', plan: 'M12 3a9 9 0 1 0 9 9h-9zM16 3.9A9 9 0 0 1 20.1 8H16z',
    plus: 'M12 5v14M5 12h14', wallet: 'M4 7a2 2 0 0 1 2-2h11v3M4 7v10a2 2 0 0 0 2 2h14V8H6a2 2 0 0 1-2-1M16 13.5h.01', chart: 'M5 20v-7M12 20V5M19 20v-10',
    mic: 'M12 4a2.5 2.5 0 0 0-2.5 2.5v5a2.5 2.5 0 0 0 5 0v-5A2.5 2.5 0 0 0 12 4M6 11a6 6 0 0 0 12 0M12 17v3', stop: 'M8 8h8v8H8z',
    scan: 'M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3M8 9h8M8 12h8M8 15h5',
    back: 'M14 6l-6 6 6 6', next: 'M10 6l6 6-6 6', eye: 'M3 12s3-6 9-6 9 6 9 6-3 6-9 6-9-6-9-6M12 9.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5', eyeoff: 'M4 4l16 16M9.5 6.4A9 9 0 0 1 12 6c6 0 9 6 9 6a15 15 0 0 1-2.6 3.3M6.3 7.8A14 14 0 0 0 3 12s3 6 9 6a9 9 0 0 0 4-1',
    bell: 'M6 16V11a6 6 0 0 1 12 0v5l1.500 2h-15zM10 20.500h4',
    paw: 'M5.500 11.500h.01M9.500 7h.01M14.500 7h.01M18.500 11.500h.01M12 13c-2.500 0-4.500 3-3.500 4.300s6 1.300 7 0S14.500 13 12 13z',
    check: 'M5 12.5l4.5 4.5L19 7.500', move: 'M4 9h15l-4-4M20 15H5l4 4', target: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6', trash: 'M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13',
    makan: 'M5 11h14a7 7 0 0 1-5 6.700V19h-4v-1.300A7 7 0 0 1 5 11M12 8l5-5M9 8l3-4', harian: 'M5 9h14l-1.500 10h-11zM9 9l2-5M15 9l-2-5M10 13v3M14 13v3', transport: 'M6 16V8a3 3 0 0 1 3-3h6a3 3 0 0 1 3 3v8zM6 11h12M8 16v3M16 16v3M9 13.500h.01M15 13.500h.01',
    tagihan: 'M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6', gaya: 'M8 4l-5 4 2.500 3L7 10v10h10V10l1.500 1L21 8l-5-4a4 4 0 0 1-8 0', hiburan: 'M4 7h16v3a2 2 0 0 0 0 4v3H4v-3a2 2 0 0 0 0-4zM10 10v4', kesehatan: 'M9 4h6v5h5v6h-5v5H9v-5H4V9h5z',
    pendidikan: 'M12 6c-2-1.500-5-2-8-1.500V18c3-.5 6 0 8 1.500 2-1.500 5-2 8-1.500V4.500C17 4 14 4.500 12 6m0 0v13', sosial: 'M12 20S4 15 4 9.500A4.200 4.200 0 0 1 12 7a4.200 4.200 0 0 1 8 2.500C20 15 12 20 12 20', lain: 'M6 12h.01M12 12h.01M18 12h.01',
    gaji: 'M4 8h16v11H4zM9 8V5h6v3M4 13h16', bonus: 'M4 10h16v10H4zM12 10v10M12 10S7 10 7 7s4-3 5 3c1-6 5-6 5-3s-5 3-5 3', usaha: 'M5 10v10h14V10M3 10l2-6h14l2 6zM10 20v-5h4v5',
    bank: 'M4 9l8-5 8 5zM6 9v8M10 9v8M14 9v8M18 9v8M4 20h16', ewallet: 'M8 3h8a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1M11 18h2', cash: 'M3 7h18v10H3zM12 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4M6 12h.01M18 12h.01',
    atur: 'M4 8h9M17 8h3M4 16h3M11 16h9M15 5.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5M9 13.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5', daftar: 'M4 8l8-4 8 4-8 4zM4 12l8 4 8-4M4 16l8 4 8-4', kalender: 'M5 6h14v14H5zM5 10h14M9 3.500v4M15 3.500v4', kunci: 'M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 0 1 7 0v3M12 15v2', masuk: 'M17 7L7 17M7 9v8h8', salin: 'M9 9h11v11H9zM15 9V4H4v11h5', suara: 'M5 10v4h3l4 4V6l-4 4zM15.500 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11', kamera: 'M4 8h4l1.500-2.500h5L16 8h4v11H4zM12 10.500a3 3 0 1 0 0 6 3 3 0 0 0 0-6', laporan: 'M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6', buku: 'M5 4h12a2 2 0 0 1 2 2v14H7a2 2 0 0 1-2-2zM5 18a2 2 0 0 1 2-2h12M9 8h6', orang: 'M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8M4.500 20a7.500 7.500 0 0 1 15 0', dua: 'M9 5a3.500 3.500 0 1 0 0 7 3.500 3.500 0 0 0 0-7M2.500 19a6.500 6.500 0 0 1 13 0M16 5.500a3.500 3.500 0 0 1 0 6.500M18 14a6 6 0 0 1 3.500 5', petak: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z', nirsentuh: 'M7 9.500a5 5 0 0 1 0 5M11 7a9.500 9.500 0 0 1 0 10M15 4.500a14 14 0 0 1 0 15'
  };
  const ic = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[n]}"/></svg>`;

  // lembar 6 x 4 per nuansa dari studio/ikon.html, urutannya harus sama
  const IKON = 'makan harian transport tagihan gaya hiburan kesehatan pendidikan sosial lain gaji bonus usaha bank ewallet cash scan mic move target bell kunci nuansa kalender'.split(' ');
  const i3 = n => { const i = IKON.indexOf(n); return i < 0 ? ic(P[n] ? n : 'lain') : `<span class="i3" style="background-position:${i % 6 * 20}% ${(i / 6 | 0) * 100 / 3}%"></span>`; };

  /* Maskot: digambar dan digerakkan oleh kucing.js */
  const cat = (mood, ganti) => `<canvas class="cat" data-mood="${mood}"${ganti ? ' data-ganti="1"' : ''} width="320" height="320" aria-hidden="true"></canvas>`;

  /* ---------- Data ---------- */
  const K0 = { out: { makan: 'Makan & minum', harian: 'Belanja harian', transport: 'Transportasi', tagihan: 'Tagihan', gaya: 'Belanja & gaya', hiburan: 'Hiburan', kesehatan: 'Kesehatan', pendidikan: 'Pendidikan', sosial: 'Sosial & hadiah', lain: 'Lainnya' }, in: { gaji: 'Gaji', bonus: 'Bonus & refund', usaha: 'Usaha', lain: 'Lainnya' } };
  // kategori bawaan ditimpa oleh S.kat: { id: 'out-makan', t: 'out'|'in', n: nama, i: ikon, c: warna, h: 1 bila disembunyikan }
  const OUT = Object.create(null), IN = Object.create(null), rinci = { out: Object.create(null), in: Object.create(null) }, daftarKat = t => t === 'in' ? IN : OUT;
  const KINDS = { bank: 'Rekening bank', ewallet: 'E-wallet', cash: 'Uang tunai' };
  const TYPES = { out: 'Pengeluaran', in: 'Pemasukan', move: 'Pindah saldo' };
  const NUANSA = { lime: 'Lime', samudra: 'Samudra', senja: 'Senja', kopi: 'Kopi', hutan: 'Hutan', bara: 'Bara', persik: 'Persik' };
  // semua cukup gelap untuk teks putih (kontras 4,5 ke atas)
  const WARNA = { laut: ['Laut', '#052659'], langit: ['Langit', '#3A6494'], malam: ['Malam', '#0E1B48'], kabut: ['Kabut', '#27425D'], mawar: ['Mawar', '#82507A'], marun: ['Marun', '#6D2932'], bara: ['Bara', '#A42527'], hutan: ['Hutan', '#375534'], zaitun: ['Zaitun', '#4C6E52'], bata: ['Bata', '#96513F'], kopi: ['Kopi', '#6B543F'], arang: ['Arang', '#241820'],
    emas: ['Emas', '#7D5E17'], perak: ['Perak', '#5A616B'], mawaremas: ['Emas mawar', '#94525B'], titanium: ['Titanium', '#3A3C41'], zamrud: ['Zamrud', '#0B5D4A'], toska: ['Toska', '#0B6470'], nila: ['Nila', '#3B2F8F'], ungu: ['Ungu', '#6A2C91'], jingga: ['Jingga', '#A5450A'], merahmuda: ['Merah muda', '#A8326B'] };
  const CORAK = { polos: 'Polos', lengkung: 'Lengkung', ombak: 'Ombak', garis: 'Garis', sorot: 'Sorot', kisi: 'Kisi', batik: 'Batik', lapis: 'Lapis', titik: 'Titik', berlian: 'Berlian', sinar: 'Sinar', kontur: 'Kontur', logam: 'Logam', sisik: 'Sisik', kota: 'Kota' };
  const TEBAK = [[/bca|bri\b|brimo|blu/i, 'laut'], [/mandiri|livin/i, 'kopi'], [/gopay|bsi|bibit|grab|spotify/i, 'hutan'], [/dana|bni|wondr|listrik|pln/i, 'langit'], [/ovo|allo|figma/i, 'mawar'], [/shopee|jago|seabank|jenius/i, 'bata'], [/netflix|youtube|telkom|link ?aja/i, 'bara'], [/tunai|cash/i, 'zaitun']];
  const JARINGAN = { gpn: 'GPN', visa: 'Visa', mastercard: 'Mastercard' };
  const KAT = { makan: 'bata', harian: 'zaitun', transport: 'langit', tagihan: 'kabut', gaya: 'mawar', hiburan: 'marun', kesehatan: 'hutan', pendidikan: 'malam', sosial: 'kopi', lain: 'arang' };
  const warna = x => x.color || (TEBAK.find(([re]) => re.test(x.name)) || [])[1] || (x.kind ? { bank: 'laut', ewallet: 'langit', cash: 'zaitun' }[x.kind] : warnaKat('out', x.cat));
  const POLA_IKON = /^[3gm]:[a-z0-9-]{1,30}$/, POLA_KAT = /^[a-z][a-z0-9]{0,30}$/;
  const okKat = x => !!x && typeof x === 'object' && (x.t === 'in' || x.t === 'out') && typeof x.id === 'string' && x.id.startsWith(x.t + '-') && POLA_KAT.test(x.id.slice(x.t.length + 1)) && typeof x.n === 'string' && !!x.n.trim() && x.n.length <= 24 && !/[<>"'`]/.test(x.n) && (x.i === undefined || POLA_IKON.test(x.i)) && (x.c === undefined || !!WARNA[x.c]) && (x.h === undefined || x.h === 1);
  function pasangKat(kat) {
    ['out', 'in'].forEach(t => { const o = daftarKat(t); Object.keys(o).forEach(k => { delete o[k]; }); Object.assign(o, K0[t]); rinci[t] = Object.create(null); });
    (kat || []).forEach(x => { if (!okKat(x)) return; const k = x.id.slice(x.t.length + 1); daftarKat(x.t)[k] = x.n; rinci[x.t][k] = x; });
  }
  const namaKat = (t, k) => daftarKat(t)[k] || 'Lainnya', warnaKat = (t, k) => (rinci[t][k] || {}).c || KAT[k] || 'arang', ikonKat = (t, k) => (rinci[t][k] || {}).i || '3:' + (IKON.includes(k) ? k : 'lain');
  // yang bisa dipilih: tanpa yang disembunyikan, "Lainnya" selalu terakhir
  const pilihKat = (t, pakai) => Object.keys(daftarKat(t)).filter(k => k === pakai || !(rinci[t][k] || {}).h).sort((a, b) => (a === 'lain') - (b === 'lain'));
  const punya = (o, k) => Object.prototype.hasOwnProperty.call(o, k), GARIS = window.IkonGaris;
  /* Petak ikon. v: '3:' ikon 3D, 'g:' ikon garis, 'm:' logo merek */
  function petak(v, w, el = 'span', kelas = 'tile') {
    const n = v.slice(2), buka = x => `<${el} class="${(kelas + ' ' + x).trim()}"`;
    if (v[0] === 'm' && adaMerek(n)) return `${buka('logo')}><img src="logo/${n}.svg" alt="" loading="lazy"></${el}>`;
    if (v[0] === 'g' && punya(GARIS.isi, n)) return `${buka('garis')} style="--c:${WARNA[w || 'arang'][1]}"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${GARIS.isi[n]}</svg></${el}>`;
    return `${buka('')}>${i3(IKON.includes(n) ? n : 'lain')}</${el}>`;
  }
  const petakKat = (t, k, el, kelas) => petak(ikonKat(t, k), warnaKat(t, k), el, kelas);
  /** Ikon satu transaksi: pilihan pengguna, logo merek di catatannya, lalu ikon kategorinya. */
  function petakTx(t) {
    if (t.type === 'lepas' || t.type === 'terima') return `<span class="tile garis" style="--c:${WARNA[t.type === 'lepas' ? 'bata' : 'hutan'][1]}">${ic('dua')}</span>`;
    if (t.type !== 'in' && t.type !== 'out') return `<span class="tile">${i3(t.type === 'move' ? 'move' : 'target')}</span>`;
    const m = !t.ikon && dariCatatan(t.note); return t.ikon ? petak(t.ikon, warnaKat(t.type, t.cat)) : m ? petak('m:' + m) : petakKat(t.type, daftarKat(t.type)[t.cat] ? t.cat : 'lain');
  }
  /* Rupa kartu: warna pilihan pengguna, lalu warna merek, lalu warna bawaan jenisnya */
  const gelapkan = (h, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(h.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
  function rupa(x) {
    const k = merek(x, !!x.kind), m = k && MEREK[k];
    if (!x.color && m) return { k, m, a: m.c[0], b: m.c[1], p: x.corak || m.p || 'polos', g: !!m.g };
    if (!x.color && x.kind === 'cash') return { k, m, a: '#C9B68F', b: '#AD976B', p: x.corak || 'garis', g: true };
    const c = WARNA[warna(x)][1]; return { k, m, a: c, b: gelapkan(c, .62), p: x.corak || (m ? m.p || 'polos' : 'lengkung'), g: false };
  }
  // logo di kartu: satu warna bila bisa, selain itu ikon asli dan namanya
  const logoKartu = (x, r) => !r.m ? `<span class="lk teks">${ic(x.kind)}<b>${esc(x.name)}</b></span>` : r.m.l === 'p' ? `<span class="lk alas"><img src="logo/${r.k}.svg" alt="${esc(r.m.n)}"></span>` : r.m.l === 'i' || (r.m.l === 'a' && !r.g) || (r.m.g && !r.g) ? `<span class="lk teks"><i><img src="logo/${r.k}.svg" alt=""></i><b>${esc(r.m.n)}</b></span>` : `<span class="lk"><img src="logo/${r.k}${r.m.l === 'k' ? '-k' : ''}.svg" alt="${esc(r.m.n)}"></span>`;
  const ubin = (k, c) => k ? `<span class="ltile"><img src="logo/${k}.svg" alt=""></span>` : petakKat('out', c, 'span', 'ltile');
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const fresh = () => ({ v: 1, ...Sinkron.AWAL, hide: false, wallets: [], tx: [], budgets: {}, goals: [], utang: [], rutin: [], ingat: null, inbox: [], apps: {}, bills: [], gaya: 2, pin: null, sync: null, kat: [], profil: {} });
  const POSE = Kucing.KLIP;
  const HURUF = { jakarta: ['Jakarta Sans', 'Plus Jakarta Sans', 'rapi, bawaan'], nunito: ['Nunito', 'Nunito', 'bulat dan ramah'], outfit: ['Outfit', 'Outfit', 'tegas modern'], fredoka: ['Fredoka', 'Fredoka', 'gemuk dan lucu'], lexend: ['Lexend', 'Lexend', 'lapang, mudah dibaca'], lora: ['Lora', 'Lora', 'klasik berkait'], sistem: ['Bawaan HP', '', 'ikut huruf perangkat'] };
  const ISI_PROFIL = { lengkap: 60, email: 80, hp: 20, lahir: 10, kerja: 60, kota: 60 };
  function rapiProfil(p) {
    const o = {}; if (!p || typeof p !== 'object') return o;
    Object.keys(ISI_PROFIL).forEach(k => { if (typeof p[k] === 'string' && p[k]) o[k] = p[k].slice(0, ISI_PROFIL[k]); }); if (o.lahir && !/^\d{4}-\d\d-\d\d$/.test(o.lahir)) delete o.lahir;
    if (typeof p.foto === 'string' && p.foto.length < 300000 && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(p.foto)) o.foto = p.foto; return o;
  }
  let S = load();
  function load() {
    try { const d = JSON.parse((BR && BR.loadState()) || localStorage.getItem(KEY)); if (valid(d)) return tidy({ ...fresh(), gaya: 0, ...d }); } catch (e) { /* data rusak atau penyimpanan diblokir: mulai kosong */ }
    return fresh();
  }
  // barang di struk: n nama, q jumlah, t harga sebelum diskon, d diskon barang itu
  function rapiIsi(a) {
    const bil = (x, b) => typeof x === 'number' && isFinite(x) && x >= b && x < 1e12;
    if (!Array.isArray(a)) return undefined; a = a.filter(x => x && typeof x.n === 'string' && bil(x.t, 0)).slice(0, 150).map(x => ({ n: x.n.slice(0, 60), q: bil(x.q, 1) ? Math.round(x.q) : 1, t: Math.round(x.t * 100) / 100, d: bil(x.d, 0) && x.d <= x.t ? Math.round(x.d * 100) / 100 : 0 })); return a.length ? a : undefined;
  }
  // biaya di luar harga barang: v positif menambah (PPN, ongkir, layanan), negatif mengurangi (diskon, voucher)
  function rapiLain(a) {
    if (!Array.isArray(a)) return undefined; a = a.filter(x => x && typeof x.n === 'string' && typeof x.v === 'number' && isFinite(x.v) && Math.abs(x.v) >= .01 && Math.abs(x.v) < 1e12).slice(0, 40).map(x => ({ n: x.n.slice(0, 60), v: Math.round(x.v * 100) / 100 })); return a.length ? a : undefined;
  }
  function tidy(d) {
    const ok = x => x && typeof x.id === 'string' && typeof x.raw === 'string' && typeof x.note === 'string' && ['in', 'out', 'move'].includes(x.type) && x.amt > 0 && /^\d{4}-\d\d-\d\d$/.test(x.date);
    d.inbox = Array.isArray(d.inbox) ? d.inbox.filter(ok) : [];
    const id = x => typeof x === 'string' && /^[\w-]+$/.test(x), ym = x => x === '' || /^\d{4}-\d\d$/.test(x);
    d.bills = Array.isArray(d.bills) ? d.bills.filter(b => b && id(b.id) && typeof b.name === 'string' && b.amt > 0 && POLA_KAT.test(b.cat) && b.day >= 1 && b.day <= 31 && ym(b.from) && b.from && ym(b.paid) && d.wallets.some(w => w.id === b.wallet)) : [];
    d.wallets.concat(d.bills).forEach(x => { if (x.color && !WARNA[x.color]) delete x.color; if (x.corak && !CORAK[x.corak]) delete x.corak; });
    d.tx.forEach(t => { if (t.isi !== undefined) { t.isi = rapiIsi(t.isi); if (!t.isi) delete t.isi; } if (t.lain !== undefined) { t.lain = rapiLain(t.lain); if (!t.lain) delete t.lain; } if (t.ikon !== undefined && !POLA_IKON.test(t.ikon)) delete t.ikon; });
    d.utang = Array.isArray(d.utang) ? d.utang : [];
    d.rutin = Array.isArray(d.rutin) ? d.rutin.filter(r => okRutin(r) && d.wallets.some(w => w.id === r.wallet) && (r.type !== 'save' || d.goals.some(g => g.id === r.goal))) : [];
    d.goals.forEach(g => { if (g.tempo !== undefined && !/^\d{4}-\d\d-\d\d$/.test(g.tempo)) delete g.tempo; });
    d.ingat = d.ingat && d.ingat.jam >= 0 && d.ingat.jam <= 23 ? { jam: Math.floor(d.ingat.jam) } : null;
    d.kat = Array.isArray(d.kat) ? d.kat.filter(okKat) : [];
    d.profil = rapiProfil(d.profil);
    if (d.pose !== '' && !POSE[d.pose]) d.pose = ''; if (!Kucing.JENIS[d.kucing]) d.kucing = 'putih'; if (!HURUF[d.huruf]) d.huruf = 'jakarta'; if (d.bunyi !== '' && !Suara.CATAT[d.bunyi]) d.bunyi = 'koin'; if (d.meong !== '' && !Suara.KUCING[d.meong]) d.meong = 'mungil';
    if (!NUANSA[d.nuansa]) d.nuansa = 'lime';
    if (d.gaya !== 2) { d.gaya = 2; if (d.nuansa === 'samudra') d.nuansa = 'lime'; } // tampilan baru: yang masih memakai nuansa bawaan lama ikut pindah
    d.wallets.concat(d.bills).forEach(x => { if (x.brand && x.brand !== '-' && !adaMerek(x.brand)) delete x.brand; if (x.net && !JARINGAN[x.net]) delete x.net; if (x.last4 && !/^\d{4}$/.test(x.last4)) delete x.last4; });
    if (!d.pin || !/^[0-9a-f]{64}$/.test(d.pin.hash) || !/^[0-9a-f]+$/.test(d.pin.salt)) d.pin = null;
    const y = d.sync; // sambungan yang rusak lebih baik diputus daripada dipakai
    if (!y || !Sinkron.bacaKode(`${y.rahasia}@${y.host}`) || !y.base || typeof y.base !== 'object' || !y.kirim || typeof y.kirim !== 'object') d.sync = null;
    if (!d.apps || typeof d.apps !== 'object' || Array.isArray(d.apps)) d.apps = {};
    return d;
  }
  function valid(d) {
    const day = /^\d{4}-\d\d-\d\d$/, num = n => typeof n === 'number' && isFinite(n), str = s => typeof s === 'string', safe = s => str(s) && /^[\w-]+$/.test(s);
    return !!d && d.v === 1 && Array.isArray(d.wallets) && Array.isArray(d.tx) && Array.isArray(d.goals) && !!d.budgets && typeof d.budgets === 'object'
      && d.wallets.every(w => safe(w.id) && str(w.name) && KINDS[w.kind] && num(w.init))
      && d.goals.every(g => safe(g.id) && str(g.name) && num(g.target))
      && Object.entries(d.budgets).every(([k, v]) => POLA_KAT.test(k) && num(v))
      && (d.utang === undefined || Array.isArray(d.utang) && d.utang.every(okUtang))
      && d.tx.every(t => safe(t.id) && ['out', 'in', 'move', 'save', 'take', 'lepas', 'terima'].includes(t.type) && (!['lepas', 'terima'].includes(t.type) || (d.utang || []).some(u => u.id === t.utang)) && num(t.amt) && day.test(t.date) && day.test(t.at) && str(t.note) && d.wallets.some(w => w.id === t.wallet)
        && (t.type !== 'move' || d.wallets.some(w => w.id === t.to)) && (!['save', 'take'].includes(t.type) || d.goals.some(g => g.id === t.goal)));
  }
  function save() {
    if (S.sync) Sinkron.tandai(S, Date.now());
    const ok = tulis(); if (S.sync) setTimeout(bersama.kirimkan, 0); return ok;
  }
  let tundaIngat = 0, ingatLama = '';
  function tulis() {
    try {
      const text = JSON.stringify(S);
      if (BR && !BR.saveState(text)) throw new Error('disk'); // WebView menunda tulis ke disk, jadi Android menulisnya langsung
      localStorage.setItem(KEY, text); clearTimeout(tundaIngat); tundaIngat = setTimeout(kirimIngat, 400); return true;
    } catch (e) { toast('Gagal menyimpan: penyimpanan browser penuh atau diblokir. Unduh cadangan di Setelan.'); return false; }
  }

  // minta browser tidak membuang catatan saat memori HP penuh
  const keep = () => { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); };

  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const nf = new Intl.NumberFormat('id-ID'), nf2 = new Intl.NumberFormat('id-ID', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const sen = n => Math.round(n * 100) / 100 || 0; // semua nominal dibulatkan ke dua angka di belakang koma, supaya jumlahnya tidak meleset
  const rp = n => { n = sen(n); return (n < 0 ? '-' : '') + 'Rp\u00a0' + nf2.format(Math.abs(n)); };
  const short = n => n >= 1e6 ? nf.format(Math.round(n / 1e5) / 10) + 'jt' : n >= 1e3 ? nf.format(Math.round(n / 1e3)) + 'rb' : String(Math.round(n));
  const secret = n => S.hide ? 'Rp ••••••' : rp(n);
  const besar = n => S.hide ? secret(n) : rp(n).replace(/,\d\d$/, '<span class="sen">$&</span>'); // angka besar: sennya dibuat kecil
  // isian uang memakai titik ribuan dan koma desimal: "15.000,50"
  const digits = s => { const [a, b = ''] = String(s).split(','); return Math.min(+(a.replace(/\D/g, '') || 0) + +(b.replace(/\D/g, '') + '00').slice(0, 2) / 100, 1e12); };
  const group = n => n ? nf2.format(n) : '', bulatkan = n => n ? nf.format(Math.round(n)) : '';
  const tempelUang = s => { const m = /^(.*\d)[.,](\d{1,2})\D*$/.exec(s); return m ? m[1].replace(/\D/g, '') + ',' + m[2] : s.replace(/\D/g, ''); }; // "Rp 1,500.25" atau "1.500,25"
  function rapikanUang(el, jenis, ketik) {
    let v = el.value, p = el.selectionStart; const utuh = el.dataset.money === 'bulat';
    if (jenis === 'insertFromPaste' || jenis === 'insertFromDrop') { v = tempelUang(v); p = v.length; }
    else if (!/^delete/.test(jenis || '') && (ketik === '.' || p === v.length && ketik !== undefined) && v[p - 1] === '.' && !v.includes(',')) v = v.slice(0, p - 1) + ',' + v.slice(p); // papan angka sebagian HP hanya punya titik
    if (utuh) v = v.split(',')[0]; const ekor = v.slice(p).replace(/[^\d,]/g, '').length, k = v.indexOf(',');
    const a = (k < 0 ? v : v.slice(0, k)).replace(/\D/g, '').slice(0, 12), n = a ? nf.format(+a) : k < 0 ? '' : '0';
    el.value = n + (k < 0 ? '' : ',' + v.slice(k).replace(/\D/g, '').slice(0, 2));
    let q = el.value.length, m = ekor; while (q > 0 && m > 0) if (/[\d,]/.test(el.value[--q])) m--; el.setSelectionRange(q, q);
  }
  const D = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const today = () => iso(new Date());
  const addDays = (s, n) => { const d = D(s); d.setDate(d.getDate() + n); return iso(d); };
  const monday = s => addDays(s, -((D(s).getDay() + 6) % 7));
  const daysIn = ym => { const [y, m] = ym.split('-').map(Number); return new Date(y, m, 0).getDate(); };
  const monthName = ym => D(ym + '-01').toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
  const shiftMonth = (ym, n) => { const d = D(ym + '-01'); d.setMonth(d.getMonth() + n); return iso(d).slice(0, 7); };
  const dayName = s => s === today() ? 'Hari ini' : s === addDays(today(), -1) ? 'Kemarin' : D(s).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', ...(s.slice(0, 4) === today().slice(0, 4) ? {} : { year: 'numeric' }) });
  const sum = (a, f) => sen(a.reduce((x, y) => x + f(y), 0));
  const wal = id => S.wallets.find(w => w.id === id);
  const goal = id => S.goals.find(g => g.id === id);

  const flow = id => sum(S.tx, t => (t.wallet === id ? (['in', 'take', 'terima'].includes(t.type) ? t.amt : -t.amt) : 0) + (t.type === 'move' && t.to === id ? t.amt : 0));
  const bal = w => sen(w.init + flow(w.id));
  const saved = id => sum(S.tx.filter(t => t.goal === id), t => t.type === 'save' ? t.amt : -t.amt);
  const ofMonth = (ym, type) => S.tx.filter(t => t.date.startsWith(ym) && (!type || t.type === type));
  const sorted = a => a.slice().sort((x, y) => (y.date + y.time + y.id).localeCompare(x.date + x.time + x.id));

  function streak() {
    const set = new Set(S.tx.filter(t => !t.rutin).map(t => t.at)), t = today();
    let n = 0, d = set.has(t) ? t : addDays(t, -1);
    while (set.has(d)) { n++; d = addDays(d, -1); }
    let best = 0, run = 0, prev = null;
    [...set].sort().forEach(x => { run = prev && addDays(prev, 1) === x ? run + 1 : 1; best = Math.max(best, run); prev = x; });
    return { n, best, total: set.size, now: set.has(t), set };
  }
  function budgetState() {
    const ym = today().slice(0, 7), outs = ofMonth(ym, 'out'), cats = Object.keys(S.budgets);
    const rows = cats.map(c => ({ c, max: S.budgets[c], used: sum(outs.filter(t => t.cat === c), t => t.amt) }));
    const spentToday = sum(outs.filter(t => t.date === today() && S.budgets[t.cat]), t => t.amt);
    const left = sum(rows, r => r.max - r.used), days = daysIn(ym) - D(today()).getDate() + 1;
    // jatah dihitung dari sisa di awal hari, lalu dikurangi belanja hari ini
    return { rows, left, days, safe: Math.floor((left + spentToday) / days) - spentToday };
  }
  function checkin() {
    const t = today(), wk = monday(t);
    if (S.dismiss === wk) return null;
    const dim = daysIn(t.slice(0, 7)), day = (D(t).getDay() + 6) % 7 + 1;
    return Object.keys(S.budgets).map(c => {
      const used = sum(S.tx.filter(x => x.type === 'out' && x.cat === c && x.date >= wk && x.date <= t), x => x.amt);
      return { c, over: Math.round(used - S.budgets[c] / dim * 7), used, day };
    }).filter(x => x.over > 0).sort((a, b) => b.over - a.over)[0] || null;
  }

  /* ---------- Potongan tampilan ---------- */
  const top = (title, back, more = '') => `<div class="band"><header class="top">${back ? `<a class="icbtn" href="${back}" aria-label="Kembali">${ic('back')}</a>` : ''}<h1 tabindex="-1">${title}</h1></header>${more}</div>`;
  const meta = t => t.type === 'move' ? { name: t.note || 'Pindah saldo', sub: `${wal(t.wallet).name} ke ${wal(t.to).name}`, sign: '' }
    : t.type === 'save' ? { name: 'Nabung: ' + goal(t.goal).name, sub: wal(t.wallet).name, sign: '' }
    : t.type === 'take' ? { name: 'Ambil: ' + goal(t.goal).name, sub: wal(t.wallet).name, sign: '' }
    : t.type === 'lepas' || t.type === 'terima' ? utang(t.utang).reim ? { name: t.pokok ? `Dibayar dulu: ${utang(t.utang).note || utang(t.utang).name}` : 'Diganti ' + utang(t.utang).name, sub: wal(t.wallet).name, sign: '' } : { name: (t.pokok ? (t.type === 'lepas' ? 'Meminjamkan ke ' : 'Meminjam dari ') : t.type === 'lepas' ? 'Bayar hutang ke ' : 'Bayaran dari ') + utang(t.utang).name, sub: wal(t.wallet).name, sign: '' }
    : { name: t.note || namaKat(t.type, t.cat), sub: wal(t.wallet).name, sign: t.type === 'in' ? '+' : '-' };
  function txRow(t, withDate) {
    const m = meta(t);
    return `<li><a class="tx" href="#/ubah/${t.id}">${petakTx(t)}<span><b>${esc(m.name)}</b><small>${esc(m.sub)}, ${withDate ? dayName(t.date) : t.time}</small></span>
      <span class="r"><span class="num ${t.type === 'in' ? 'good' : ''}">${m.sign}${S.hide ? '••••' : rp(t.amt)}</span>${t.disc ? `<small class="good">hemat ${short(t.disc)}</small>` : ''}</span></a></li>`;
  }
  const empty = (mood, text, cta) => `<div class="empty">${cat(mood)}<p class="muted">${text}</p>${cta || ''}</div>`;
  const pct = (a, b) => b ? Math.min(100, Math.max(0, a / b * 100)) : 0;

  /* ---------- Halaman ---------- */
  const opsiMerek = j => Object.keys(MEREK).filter(k => MEREK[k].j === j).sort((a, b) => MEREK[a].n.localeCompare(MEREK[b].n)).map(k => `<option value="${k}">${esc(MEREK[k].n)}</option>`).join('');
  function welcome() {
    return `<main class="welcome"><div class="band">${cat('lambai')}<h1 tabindex="-1">Uangnya habis ke mana? Biar si meong yang ingat.</h1></div>
      <p class="muted">Tulis, ucapkan, atau foto struknya. Catatan tersimpan di perangkat ini, tanpa akun.</p>
      <form id="start" class="stack" novalidate><div class="field"><label for="w-name">Nama panggilan</label><input id="w-name" autocomplete="given-name" maxlength="30" placeholder="Nama Anda"></div>
      <div class="row"><div class="field" style="flex:1 1 130px"><label for="w-merek">Bank Anda</label><select id="w-merek"><option value="">Lainnya</option>${opsiMerek('bank')}</select></div><div class="field" style="flex:1 1 130px"><label for="w-dompet">E-wallet Anda</label><select id="w-dompet"><option value="">Lainnya</option>${opsiMerek('ewallet')}</select></div></div>
      <div class="field"><label for="w-bank">Saldo rekening sekarang (Rp)</label><input id="w-bank" data-money inputmode="decimal" placeholder="0,00"></div>
      <div class="field"><label for="w-cash">Uang tunai di dompet (Rp)</label><input id="w-cash" data-money inputmode="decimal" placeholder="0,00"></div>
      <button class="btn primary wide">Buka catatan saya</button><button type="button" class="btn wide" data-act="demo">Lihat dengan data contoh</button><a class="btn wide" href="#/bersama">Gabung catatan bersama</a></form></main>`;
  }

  function home() {
    const ym = today().slice(0, 7), outs = ofMonth(ym, 'out'), b = budgetState(), st = streak(), ck = checkin(), t = today();
    const total = sum(S.wallets, bal), wk = monday(t), names = ['Sn', 'Sl', 'Rb', 'Km', 'Jm', 'Sb', 'Mg'];
    const cemas = b.rows.length && b.safe < 0, mood = S.pose || (cemas ? 'cemas' : 'senang');
    const safe = !b.rows.length ? 'Buat anggaran harian'
      : b.safe >= 0 ? `Jatah aman hari ini <b>${secret(b.safe)}</b>` : `Lewat jatah hari ini <b>${secret(-b.safe)}</b>`;
    const kartu = S.wallets.slice().sort((x, y) => bal(y) - bal(x)).slice(0, 3).reverse(), tag = urut(), belum = sum(tag.filter(x => x.d.date.slice(0, 7) <= ym), x => x.b.amt), dekat = tag[0], jam = new Date().getHours();
    return `<main class="home"><section class="hero" aria-label="Saldo"><header class="top"><a class="icbtn avatar" href="#/profil" aria-label="Profil">${avatar()}</a><h1 tabindex="-1"><span class="sapa">${jam < 11 ? 'Selamat pagi' : jam < 15 ? 'Selamat siang' : jam < 19 ? 'Selamat sore' : 'Selamat malam'}${S.name ? ', ' + esc(S.name) : ''}</span><small>${D(t).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</small></h1><a class="icbtn" href="#/setelan" aria-label="Setelan">${ic('atur')}</a></header>
      <div class="lbl">Total saldo</div><button class="num big" data-act="hide" aria-label="${S.hide ? 'Saldo disembunyikan. Ketuk untuk melihat' : `Total saldo ${rp(total)}. Ketuk untuk menyembunyikan`}">${besar(total)}</button>
      <button class="mata" data-act="hide">${ic(S.hide ? 'eye' : 'eyeoff')}${S.hide ? 'Lihat saldo' : 'Sembunyikan saldo'}</button>
      ${belum ? `<a class="kapsul" href="#/tagihan">Setelah tagihan bulan ini <b>${secret(total - belum)}</b>${ic('next')}</a>` : `<a class="kapsul" href="#/rencana">${safe}${ic('next')}</a>`}
      <button class="pet" data-act="pet" aria-label="Elus si meong">${cat(mood, !S.pose && !cemas)}</button>
      <a class="kipas" href="#/dompet" aria-label="Buka semua kartu">${kartu.map((w, i) => { const r = rupa(w); return `<span class="kb ${r.g ? 'gelap' : ''}" data-pola="${r.p}" style="--a:${r.a};--b:${r.b};--n:${kartu.length - 1 - i}"><span class="kbatas">${logoKartu(w, r)}<span class="saldo num">${secret(bal(w))}</span></span>${i === kartu.length - 1 ? `<span class="kbawah"><span class="chipset"></span><small>${KINDS[w.kind]}</small></span>` : ''}</span>`; }).join('')}</a></section>
    <div class="col"><div class="quick"><button data-act="scan" class="satu"><i>${ic('scan')}</i>Scan struk</button><button data-act="talk"><i>${ic('mic')}</i>Bicara</button><a href="#/catat/move"><i>${ic('move')}</i>Pindah</a><button data-act="nabung"><i>${ic('target')}</i>Nabung</button></div>
    ${inboxCard()}${dekat ? `<section class="tempo"><div class="head"><h2>Jatuh tempo</h2><a class="link" href="#/tagihan">Semua</a></div><div class="hari">${tag.slice(0, 6).map(({ b, d }, i) => `<button data-act="kebill" data-id="${b.id}" class="${i ? '' : 'kini'}" aria-label="${esc(b.name)}, ${sisaHari(d.n)}"><small>${D(d.date).toLocaleDateString('id-ID', { weekday: 'short' })}</small><b class="num">${D(d.date).getDate()}</b><small>${D(d.date).toLocaleDateString('id-ID', { month: 'short' })}</small></button>`).join('')}</div>
      <button class="card tx" data-act="kebill" data-id="${dekat.b.id}">${(k => k ? petak('m:' + k) : petakKat('out', dekat.b.cat))(merek(dekat.b))}<span><b>${esc(dekat.b.name)}</b><small class="${dekat.d.n < 0 ? 'warn' : ''}">${sisaHari(dekat.d.n)}, dari ${esc(wal(dekat.b.wallet).name)}</small></span><span class="r num">${secret(dekat.b.amt)}</span></button></section>` : ''}
    ${kartuBerandaReim()}${kartuBerandaUtang()}
    <a class="card sum" href="#/insight"><span class="between" style="align-items:center"><span><span class="muted small">Pengeluaran ${monthName(ym)}</span><br><span class="num" style="font-size:1.5rem">${secret(sum(outs, x => x.amt))}</span></span>${ic('next')}</span>${weekBars()}</a>
    <a class="streak" href="#/streak"><span class="num">${st.n ? st.n + ' hari beruntun' : 'Mulai streak'}</span><p>${st.now ? 'Catatan hari ini masuk. Si meong senang!' : st.n ? 'Si meong menunggu catatan hari ini.' : 'Catat satu transaksi hari ini.'}</p>
      <span class="days">${names.map((n, i) => { const d = addDays(wk, i), on = st.set.has(d); return `<span><span>${n}</span><i class="${on ? 'on' : ''}">${on ? ic('paw') : ''}</i></span>`; }).join('')}</span>${cat(st.now ? 'bangga' : 'ngantuk')}</a></div>
    <div class="col">${ck ? `<section class="card stack" style="gap:12px"><div><h2>${namaKat('out', ck.c)} minggu ini lebih ${rp(ck.over)}</h2><p class="muted small" style="margin-top:6px">Terpakai ${rp(ck.used)}, sedangkan anggarannya sekitar ${rp(ck.used - ck.over)} per minggu. Kejadian sekali saja, atau anggarannya yang perlu dinaikkan?</p></div>
      <div class="row"><button class="btn" data-act="once">Sekali saja</button><button class="btn primary" data-act="raise" data-cat="${ck.c}" data-over="${ck.over}">Ubah jadi ${rp(raised(ck.c, ck.over))}</button></div></section>` : ''}
    <section class="card"><div class="head"><h2>Transaksi terakhir</h2>${S.tx.length ? '<a class="link" href="#/riwayat">Lihat semua</a>' : ''}</div>
      ${S.tx.length ? `<ul>${sorted(S.tx).slice(0, 6).map(x => txRow(x, true)).join('')}</ul>` : empty('ngantuk', 'Si meong masih tidur, belum ada transaksi. Coba tulis "kopi susu 18 ribu tunai".', '<a class="btn primary" href="#/catat">Catat yang pertama</a>')}</section></div></main>`;
  }
  function weekBars() {
    const days = Array.from({ length: 7 }, (_, i) => addDays(today(), i - 6)), v = days.map(d => sum(S.tx.filter(t => t.type === 'out' && t.date === d), t => t.amt)), max = Math.max(...v);
    if (!max || S.hide) return '';
    return `<span class="week" role="img" aria-label="Pengeluaran 7 hari terakhir, hari ini ${rp(v[6])}">${days.map((d, i) => `<span class="${i === 6 ? 'now' : ''}"><i style="height:${Math.max(4, v[i] / max * 56)}px"></i>${i === 6 ? 'Kini' : ['Mg', 'Sn', 'Sl', 'Rb', 'Km', 'Jm', 'Sb'][D(d).getDay()]}</span>`).join('')}</span>`;
  }
  const raised = (c, over) => Math.ceil((S.budgets[c] + over) / 10000) * 10000;

  /* Notifikasi (hanya aplikasi Android) */
  const inboxCard = () => S.inbox.length ? `<a class="card between alert" href="#/cek"><span class="tile">${i3('bell')}</span><span style="flex:1"><b>${S.inbox.length} transaksi perlu dicek</b><br><span class="small muted">Terbaca dari notifikasi</span></span>${ic('next')}</a>`
    : NOTIF && !Object.keys(S.apps).length ? `<a class="card between alert" href="#/notif"><span class="tile">${i3('bell')}</span><span style="flex:1"><b>Catat otomatis dari notifikasi</b><br><span class="small muted">Pilih bank dan e-wallet Anda</span></span>${ic('next')}</a>` : '';
  const fixed = x => { const d = { ...x, wallet: wal(x.wallet) ? x.wallet : S.wallets[0].id }; if (d.type === 'move' && (!wal(d.to) || d.to === d.wallet)) d.to = (S.wallets.find(w => w.id !== d.wallet) || {}).id; return d; };
  const twin = x => S.inbox.find(y => y.id !== x.id && y.amt === x.amt && Math.abs(y.at - x.at) < 6e5) || S.tx.find(t => t.amt === x.amt && t.date === x.date && Math.abs(mins(t.time) - mins(x.hm)) <= 10);
  const mins = t => { const [h, m] = String(t).split(':').map(Number); return h * 60 + m; };
  function pull() {
    if (!BR) return false;
    let q; try { q = JSON.parse(BR.pending()); } catch (e) { return false; }
    if (!q.length || !S.wallets.length) return false;
    const before = S.inbox.length;
    q.forEach(n => {
      if (S.inbox.some(x => x.id === n.id)) return;
      const r = parseNotif(n, S.wallets); if (!r) return;
      const set = S.apps[n.pkg];
      if (set && wal(set.wallet)) { if (r.type === 'move' && r.to !== set.wallet && wal(set.wallet).kind === 'ewallet') r.to = set.wallet; else if (r.type !== 'move') r.wallet = set.wallet; }
      r.cat = memoryCat(r.note, r.type) || r.cat;
      S.inbox.push({ ...r, id: n.id, at: n.time, app: String(n.app), raw: [n.title, n.text].filter(Boolean).join('. ').slice(0, 400) });
    });
    // antrean di Android baru dikosongkan setelah tersimpan di sini
    if (save()) BR.ack(JSON.stringify(q.map(n => n.id)));
    return S.inbox.length !== before;
  }
  const syncApps = () => { if (BR) BR.setApps(JSON.stringify(Object.keys(S.apps))); };
  function inboxPage() {
    const list = S.inbox.slice().sort((a, b) => b.at - a.at).map(fixed), easy = list.filter(x => x.sure && !twin(x));
    return `<main>${top('Perlu dicek', '#/')}${!list.length ? `<section class="card">${empty('bangga', 'Semua notifikasi sudah dicek.', '<a class="btn primary" href="#/">Ke beranda</a>')}</section>` : `
      ${easy.length > 1 ? `<button class="btn primary wide" data-act="takeall">Simpan ${easy.length} yang sudah jelas</button>` : ''}
      ${list.map(x => { const m = meta(x), t = twin(x); return `<section class="card stack" style="gap:12px"><div class="between" style="flex-wrap:nowrap;align-items:center">${petakTx(x)}<span style="flex:1;min-width:0"><b>${esc(m.name)}</b><br><span class="small muted">${TYPES[x.type]}, ${esc(m.sub)}</span></span><span class="num ${x.type === 'in' ? 'good' : ''}">${m.sign}${rp(x.amt)}</span></div>
        <p class="note small"><b>${esc(x.app)}</b>, ${dayName(x.date)} ${esc(x.hm)}<br>${esc(x.raw)}</p>
        ${t ? '<p class="small warn"><b>Mungkin dobel:</b> ada transaksi lain dengan nominal sama di waktu berdekatan.</p>' : ''}${x.sure ? '' : '<p class="small warn"><b>Belum pasti:</b> cek apakah ini uang masuk atau keluar.</p>'}
        <div class="row three"><button class="btn primary" data-act="take" data-id="${esc(x.id)}">Simpan</button><a class="btn" href="#/cek/${esc(x.id)}">Ubah</a><button class="btn" data-act="skip" data-id="${esc(x.id)}">Abaikan</button></div></section>`; }).join('')}`}
      ${NOTIF ? '<a class="btn wide" href="#/notif">Atur notifikasi</a>' : ''}</main>`;
  }
  /* finfree.apk dan versi web tidak bisa membaca notifikasi: jelaskan sebabnya, cara memasangnya, dan jalan lain yang bisa dipakai sekarang */
  function notifRingan() {
    return `<main>${top('Catat dari notifikasi', '#/setelan')}
      <section class="card stack"><div><h2>Tempel teks notifikasi</h2><p class="muted small" style="margin-top:6px">Salin pesan dari bank atau e-wallet, tempel di sini. Nominal, jenis, dan dompetnya diisi otomatis, lalu Anda cek sebelum disimpan.</p></div>
      <form id="ftempel" class="stack" novalidate><div class="field"><label for="tempel">Teks notifikasi</label><textarea id="tempel" class="kode" rows="3" placeholder="Transfer masuk Rp 250.000 dari Budi ke rekening BCA"></textarea></div><p class="err" role="alert"></p><button class="btn primary">Baca teks ini</button></form>
      ${BR ? '<p class="small muted">Lebih cepat lagi: di aplikasi bank, chat, atau galeri, ketuk <b>Bagikan</b> lalu pilih <b>FinFree</b>. Teks dan gambar bukti transfer sama-sama bisa.</p>' : ''}</section>
      <section class="card stack"><div><h2>Izin baca notifikasi otomatis</h2><p class="muted small" style="margin-top:6px">${BR ? 'Belum tersedia di versi ini. Google Play Protect memblokir aplikasi unduhan yang meminta izin tersebut, jadi izinnya dipisah ke <b>finfree-notifikasi.apk</b> yang dipasang lewat kabel.' : 'Hanya ada di aplikasi Android, versi <b>finfree-notifikasi.apk</b> yang dipasang lewat kabel.'} Catatan Anda tetap ada setelah pindah versi.</p></div>
      <ol class="urutan"><li>Di HP, buka Setelan, Tentang ponsel, lalu ketuk Nomor build tujuh kali. Setelah itu nyalakan <b>USB debugging</b> di Opsi pengembang.</li><li>Di laptop, unduh <b>finfree-notifikasi.apk</b> dari halaman rilis FinFree dan pasang <b>Android platform-tools</b> dari Google.</li><li>Sambungkan HP dengan kabel, izinkan komputernya, lalu jalankan <b>adb install -r finfree-notifikasi.apk</b> di folder unduhan.</li><li>Buka FinFree, masuk lagi ke halaman ini, dan nyalakan izinnya. Pilih bank yang boleh dibaca.</li><li>Matikan lagi USB debugging.</li></ol>
      ${BR ? '<button class="btn" data-act="update">Buka halaman rilis</button>' : '<a class="btn" href="https://github.com/afreshialaff/finfree/releases/latest" target="_blank" rel="noopener">Buka halaman rilis</a>'}</section></main>`;
  }
  /** Teks dari kolom tempel atau tombol Bagikan. Mengembalikan false kalau tidak ada nominalnya. */
  function bacaTeks(teks) {
    const s = String(teks || '').trim().slice(0, 2000); if (!s) return false;
    const n = parseNotif({ app: '', title: '', text: s, time: Date.now() }, S.wallets), p = n || parseText(s.replace(/\s+/g, ' '), S.wallets).find(x => x.amt > 0); if (!p) return false;
    F = { text: '', items: [complete({ ...p, note: String(p.note || '').slice(0, 60) })], i: 0, keep: true }; if (location.hash.startsWith('#/catat')) render(true); else location.hash = '#/catat';
    if (n && !n.sure) toast('Cek dulu: uang masuk atau keluar?'); return true;
  }
  function terimaBagikan() { // dari menu Bagikan Android
    if (!BR || !BR.shared || !S.wallets.length) return; let d; try { d = JSON.parse(BR.shared() || 'null'); } catch (e) { return; } if (!d) return;
    if (d.img) { scan(new Blob([Uint8Array.from(atob(d.img), c => c.charCodeAt(0))], { type: 'image/jpeg' })); return; }
    if (d.err) { toast('Gambar yang dibagikan tidak bisa dibuka.'); return; }
    if (!bacaTeks(d.text)) toast('Tidak ada nominal di teks yang dibagikan.');
  }
  let allApps = false;
  function notifPage() {
    if (!NOTIF) return notifRingan();
    const on = BR.allowed(); let apps = []; try { apps = JSON.parse(BR.apps()); } catch (e) { /* daftar kosong ditangani di bawah */ }
    const shown = apps.filter(a => allApps || S.apps[a.pkg] || FINANCE.test(a.label)).sort((a, b) => a.label.localeCompare(b.label));
    return `<main>${top('Catat dari notifikasi', '#/setelan')}
      <section class="card stack" style="gap:12px"><h2>${on ? 'Izin sudah aktif' : '1. Beri izin membaca notifikasi'}</h2>${on ? '<p class="muted small">FinFree hanya membaca aplikasi yang Anda pilih di bawah.</p><button class="btn" data-act="access">Buka pengaturan izin</button>'
        : '<p class="muted small">Cari FinFree di daftar yang terbuka, lalu aktifkan.</p><button class="btn primary" data-act="access">Buka pengaturan izin</button><p class="muted small"><b>Tombolnya abu-abu?</b> Buka info aplikasi, ketuk menu titik tiga, pilih "Izinkan setelan terbatas", lalu coba lagi.</p><button class="btn" data-act="appinfo">Buka info aplikasi</button>'}</section>
      <section class="card"><h2>${on ? '' : '2. '}Pilih bank dan e-wallet</h2><p class="muted small" style="margin:6px 0 8px">Notifikasi dari aplikasi yang tidak dipilih langsung dilewati.</p>
        ${shown.length ? `<ul>${shown.map(a => { const c = S.apps[a.pkg]; return `<li style="padding:6px 0"><label class="pick"><input type="checkbox" data-app="${esc(a.pkg)}" data-label="${esc(a.label)}" ${c ? 'checked' : ''}><span>${esc(a.label)}</span></label>${c ? `<div class="field" style="padding:0 0 8px 36px"><label for="aw-${esc(a.pkg)}">Catat ke dompet</label><select id="aw-${esc(a.pkg)}" data-appwallet="${esc(a.pkg)}">${S.wallets.map(w => `<option value="${w.id}" ${w.id === c.wallet ? 'selected' : ''}>${esc(w.name)}</option>`).join('')}</select></div>` : ''}</li>`; }).join('')}</ul>` : '<p>Tidak ada aplikasi bank atau e-wallet yang dikenali di HP ini.</p>'}
        <button class="btn wide" style="margin-top:8px" data-act="allapps">${allApps ? 'Tampilkan bank dan e-wallet saja' : 'Tampilkan semua aplikasi'}</button></section>
      <section class="card"><h2>Yang terjadi pada notifikasi Anda</h2><p class="muted small" style="margin-top:6px">Teksnya dibaca di HP ini. Kalau Catatan bersama aktif, transaksi yang Anda simpan ikut dikirim dalam keadaan terkunci, tapi teks notifikasinya tidak. Pesan OTP dan kode verifikasi dilewati. Saldo baru berubah setelah Anda menekan Simpan.</p></section></main>`;
  }
  const toTx = x => { const d = fixed(x); return { ...stamp(), time: d.hm, type: d.type, amt: d.amt, disc: 0, cat: d.type === 'move' ? null : (d.type === 'in' ? IN : OUT)[d.cat] ? d.cat : 'lain', wallet: d.wallet, to: d.type === 'move' ? d.to : null, note: d.note, date: d.date }; };
  function takeInbox(list) {
    list = list.filter(x => fixed(x).type !== 'move' || fixed(x).to);
    if (!list.length) return toast('Pindah saldo butuh dua dompet. Tambah dulu di halaman Dompet.');
    const tx = list.map(toTx); S.tx.push(...tx); S.inbox = S.inbox.filter(x => !list.includes(x)); commit(); bunyikan();
    toast(tx.length > 1 ? tx.length + ' transaksi tersimpan' : 'Tersimpan', () => { S.tx = S.tx.filter(t => !tx.includes(t)); S.inbox.push(...list); save(); render(); });
  }

  /* Catat & ubah */
  let F = null; // { text, items, i, editId, scan, err }
  const blank = type => ({ type: type || 'out', amt: 0, alts: [], disc: 0, cat: 'lain', wallet: (S.wallets[0] || {}).id, to: (S.wallets[1] || {}).id, note: '', date: today(), touched: {} });
  function memoryCat(note, type) {
    if (!note) return null;
    const hit = sorted(S.tx).find(t => t.type === type && t.note.toLowerCase() === note.toLowerCase());
    return hit && hit.cat;
  }
  // catatan yang sama memakai ikon yang terakhir dipilih
  const ingatIkon = (note, type) => { const n = String(note || '').trim().toLowerCase(), hit = n && sorted(S.tx).find(t => t.type === type && t.note.toLowerCase() === n); return hit ? hit.ikon : undefined; };
  function complete(p, old) {
    const d = { ...blank(p.type), ...p, touched: old ? old.touched : {} };
    d.wallet = p.wallet || (S.wallets[0] || {}).id;
    d.to = p.to || (S.wallets.find(w => w.id !== d.wallet) || {}).id;
    d.cat = memoryCat(p.note, p.type) || p.cat || 'lain'; d.ikon = ingatIkon(p.note, p.type);
    if (old) Object.keys(old.touched).forEach(k => { d[k] = old[k]; });
    if (!(d.type === 'in' ? IN : OUT)[d.cat]) d.cat = 'lain';
    return d;
  }
  function interpret(text) {
    const r = parseText(text, S.wallets);
    F.text = text; F.err = '';
    F.items = r.length ? r.map((p, i) => complete(p, F.items[i])) : [blank()];
    F.i = Math.min(F.i, F.items.length - 1);
  }
  function formView() {
    const d = F.items[F.i], cats = d.type === 'in' ? IN : OUT, edit = F.editId;
    const press = (k, v) => `data-set="${k}" data-val="${v}" aria-pressed="${d[k] === v}"`;
    const wallets = (k, label) => `<div><p class="flabel" style="margin-bottom:6px">${label}</p><div class="chips" role="group" aria-label="${label}">${S.wallets.map(w => `<button type="button" class="chip" ${press(k, w.id)}>${(m => m ? `<span class="clogo"><img src="logo/${m}.svg" alt=""></span>` : i3(w.kind))(merek(w, true))}<span>${esc(w.name)}<small>${secret(bal(w))}</small></span></button>`).join('')}</div></div>`;
    const ready = F.items.every(x => x.amt > 0);
    return `${F.items.length > 1 ? `<div class="chips wrap" role="group" aria-label="Transaksi yang terbaca">${F.items.map((x, i) => `<button type="button" class="chip" data-act="pick" data-i="${i}" aria-pressed="${i === F.i}"><span>${esc(x.note || 'Transaksi ' + (i + 1))}<small>${rp(x.amt)}</small></span></button>`).join('')}</div>${F.asal ? '<button type="button" class="btn" data-act="gabung">Gabung jadi satu catatan</button>' : F.items.every(x => x.type === 'out') ? '<button type="button" class="btn" data-act="satukan">Gabung jadi satu catatan</button>' : ''}` : ''}
    <div class="card stack"><div class="seg" role="group" aria-label="Jenis transaksi">${Object.keys(TYPES).map(k => `<button type="button" ${press('type', k)}>${TYPES[k]}</button>`).join('')}</div>
      <div><label class="flabel" for="f-amt">${d.type === 'in' ? 'Nominal yang diterima' : d.type === 'move' ? 'Nominal yang dipindah' : 'Nominal yang dibayar'}</label><div class="amount"><span>Rp</span><input id="f-amt" data-f="amt" data-money inputmode="decimal" autocomplete="off" placeholder="0,00" value="${group(d.amt)}"></div></div>
      ${d.alts && d.alts.length ? `<div><p class="small muted" style="margin-bottom:6px">Bukan ini nominalnya? Pilih:</p><div class="chips wrap">${d.alts.map(a => `<button type="button" class="chip num" data-act="alt" data-v="${a}">${rp(a)}</button>`).join('')}</div></div>` : ''}
      ${d.type === 'out' ? (adaRinci(d) ? kartuIsi(d) : `<button type="button" class="btn" data-act="rinci">${ic('daftar')}Tambah rincian barang dan biaya</button>`) : ''}
      <div class="field"><label for="f-note">Catatan</label><div class="catatan">${d.type === 'move' ? '' : tombolIkon(d)}<input id="f-note" data-f="note" maxlength="60" autocomplete="off" placeholder="Untuk apa?" value="${esc(d.note)}"></div></div>
      ${d.type === 'move' ? (S.wallets.length < 2 ? '<p class="note">Pindah saldo butuh dua dompet. Tambah dulu di halaman Dompet.</p>' : wallets('wallet', 'Dari') + wallets('to', 'Ke'))
        : wallets('wallet', d.type === 'in' ? 'Masuk ke' : 'Bayar dari') + `<div><p class="flabel" style="margin-bottom:6px">Kategori</p><div class="cats" role="group" aria-label="Kategori">${pilihKat(d.type, d.cat).map(c => `<button type="button" ${press('cat', c)}>${petakKat(d.type, c, 'i', '')}${cats[c]}</button>`).join('')}<button type="button" class="tambah" data-act="katbaru"><i>${ic('plus')}</i>Buat baru</button></div></div>`}
      <div class="row"><div class="field" style="flex:1 1 150px"><label for="f-date">Tanggal</label><input type="date" id="f-date" data-f="date" max="${today()}" value="${d.date}"></div>
      ${d.type === 'out' && !((d.isi || []).length || (d.lain || []).length) ? `<div class="field" style="flex:1 1 150px"><label for="f-disc">Hemat voucher (opsional)</label><input id="f-disc" data-f="disc" data-money inputmode="decimal" autocomplete="off" placeholder="0,00" value="${group(d.disc)}"></div>` : ''}</div>
      ${d.type === 'out' && !d.patungan && !d.reim ? kartuGanti(d) : ''}${d.reim > 0 ? `<p class="note small">Ini beban Anda sendiri dari belanja ${rp(d.reim)}. Sisanya ada di <a href="#/reimburse">Reimburse</a>.</p>` : ''}
      ${edit && d.type === 'out' && !d.patungan && !d.reim && !d.gantiOn ? `<button type="button" class="btn" data-act="patungan" data-id="${edit}">${ic('bagi')}Bagi patungan dengan teman</button>` : ''}${edit && d.patungan > 0 ? `<p class="note small">Bagian Anda dari patungan ${rp(d.patungan)}. Bagian teman ada di Hutang.</p>` : ''}${edit && d.rutin ? '<p class="note small">Tercatat otomatis dari transaksi rutin.</p>' : ''}
      ${edit ? `<button type="button" class="btn danger" data-act="del" data-id="${edit}">${ic('trash')}Hapus transaksi</button>` : ''}</div>
    <div class="savebar"><p class="err" role="alert">${F.err || ''}</p><div><button type="button" class="btn" data-act="batal">Batal</button><button class="btn primary" id="savebtn" ${ready ? '' : 'disabled'}>${saveLabel()}</button></div></div>`;
  }
  /* Rincian: barang dan biaya. Setiap angka bisa diperbaiki langsung; ketuk namanya untuk jumlah, diskon, atau hapus. */
  const jumlahIsi = d => Bantu.hitungRinci(d.isi, d.lain), adaRinci = d => !!(d.rinci || (d.isi && d.isi.length) || (d.lain && d.lain.length) || (d.isi && F.scan));
  // catatan lama hanya menyimpan satu angka "biaya" dan diskon gabungan
  function rinciLama(t) {
    if (!t.isi && !t.biaya && !t.lain) return t;
    const x = { ...t, isi: (t.isi || []).map(y => ({ ...y })), lain: (t.lain || []).map(y => ({ ...y })) }; if (x.biaya) x.lain.push({ n: x.biaya < 0 ? 'Pembulatan' : 'Pajak dan layanan', v: x.biaya }); delete x.biaya;
    if (!t.lain && !t.patungan) { const sisaDisc = sen((t.disc || 0) - sum(x.isi, y => y.d || 0)); if (sisaDisc > 0) x.lain.push({ n: 'Diskon', v: -sisaDisc }); } return x;
  }
  // nominal ikut berubah selama sebelumnya memang sama dengan jumlah rinciannya
  function ubahRinci(d, f) {
    d.isi = d.isi || []; d.lain = d.lain || []; const dulu = jumlahIsi(d).bersih, ikut = !d.patungan && !d.reim && (d.ikut || !d.amt || (d.isi.length > 0 && Math.abs(d.amt - dulu) < .005)); f(); d.touched.isi = d.touched.lain = 1;
    if (d.isi.length && ikut) { d.amt = Math.max(0, jumlahIsi(d).bersih); d.ikut = true; d.touched.amt = 1; }
  }
  function hitunganIsi(d) {
    const j = jumlahIsi(d), beda = sen(d.amt - j.bersih), baris = (n, v, k = '') => `<div class="${k}"><dt>${n}</dt><dd class="num">${v}</dd></div>`; if (!d.isi.length) return '';
    return `<dl>${baris('Harga barang', rp(j.kotor))}${j.potong ? baris('Diskon barang', '-' + rp(j.potong), 'good') : ''}${j.tambah ? baris('Biaya tambahan', rp(j.tambah)) : ''}${j.kurang ? baris('Potongan', '-' + rp(j.kurang), 'good') : ''}${baris('Jumlah', (j.bersih < 0 ? '-' : '') + rp(Math.abs(j.bersih)), 'tot')}</dl>
      ${beda && !d.patungan && !d.reim ? `<p class="note small">Nominal di atas ${beda > 0 ? 'lebih besar' : 'lebih kecil'} ${rp(Math.abs(beda))} dari jumlah rincian. Perbaiki angka yang keliru${j.bersih > 0 ? `, atau <button type="button" class="link" data-act="pakaijumlah">pakai ${rp(j.bersih)}</button>` : '.'}</p>` : ''}`;
  }
  const ketBarang = x => `${x.q} x ${rp(x.t / x.q)}${x.d ? ` <em>diskon ${rp(x.d)}</em>` : ''}`;
  function kartuIsi(d) {
    d.isi = d.isi || []; d.lain = d.lain || [];
    const baris = (jenis, act, i, n, ket, v, min) => `<li><button type="button" data-act="${act}" data-i="${i}" aria-label="Ubah ${esc(n)}"><b>${esc(n)}</b><small>${ket}</small></button><span class="rnilai ${min ? 'good' : ''}">${min ? '<i>-</i>' : ''}<input data-r="${jenis}" data-i="${i}" data-money inputmode="decimal" autocomplete="off" aria-label="${jenis === 'isi' ? 'Harga' : 'Nilai'} ${esc(n)}" placeholder="0,00" value="${group(Math.abs(v))}"></span></li>`;
    return `<section class="isi" aria-label="Rincian"><div class="head"><h3>${d.isi.length ? d.isi.length + ' barang' : 'Barang'}</h3><button type="button" class="link" data-act="barang" data-i="-1">Tambah barang</button></div>
      ${d.isi.length ? `<ul>${d.isi.map((x, i) => baris('isi', 'barang', i, x.n, ketBarang(x), x.t)).join('')}</ul>` : `<p class="small muted">${F.scan ? 'Barangnya tidak terbaca. Tambah sendiri bila perlu, atau simpan totalnya saja.' : 'Belum ada barang.'}</p>`}
      <div class="head"><h3>Biaya dan diskon</h3><button type="button" class="link" data-act="biaya" data-i="-1">Tambah biaya</button></div>
      ${d.lain.length ? `<ul>${d.lain.map((x, i) => baris('lain', 'biaya', i, x.n, x.v < 0 ? 'Mengurangi' : 'Menambah', x.v, x.v < 0)).join('')}</ul>` : '<p class="small muted">PPN, PB1, ongkir, layanan, atau voucher.</p>'}
      ${(d.luar || []).map((x, i) => `<p class="note small">${esc(x.n)} ${rp(x.v)} dibayar di luar total struk. <button type="button" class="link" data-act="pakaitip" data-i="${i}">Tambahkan ke catatan</button></p>`).join('')}
      <div id="rhitung">${hitunganIsi(d)}</div><p class="small muted">Ada angka yang salah? Ketuk angkanya. Ketuk namanya untuk jumlah, diskon, atau hapus.</p>
      ${d.isi.length > 1 && !F.editId && !d.gantiOn ? '<button type="button" class="btn" data-act="pisah">Catat per barang</button>' : ''}</section>`;
  }
  function ubahBarang(i) {
    const d = F.items[F.i], x = d.isi[i];
    ask({ title: x ? 'Ubah barang' : 'Tambah barang', ok: 'Simpan barang', fields: [{ k: 'n', label: 'Nama barang', val: x && x.n, panjang: 60 }, { k: 'q', label: 'Jumlah', type: 'bulat', val: x ? x.q : 1 }, { k: 't', label: 'Harga total sebelum diskon (Rp)', type: 'money', val: x ? x.t : 0 }, { k: 'd', label: 'Diskon barang ini (Rp)', type: 'money', val: x ? x.d : 0 }],
      onOk(v) {
        if (!v.n) return 'Nama barang belum diisi.'; if (!v.t) return 'Harga belum diisi.'; if (v.d > v.t) return 'Diskon tidak boleh lebih besar dari harganya.';
        const y = { n: v.n.slice(0, 60), q: Math.min(9999, v.q || 1), t: v.t, d: v.d }; ubahRinci(d, () => { if (x) d.isi[i] = y; else d.isi.push(y); }); paintForm();
      },
      extra: x ? { label: 'Hapus barang', run() { ubahRinci(d, () => d.isi.splice(i, 1)); paintForm(); } } : null });
  }
  const BIAYA = ['PPN', 'Pajak PB1', 'Biaya layanan', 'Biaya penanganan', 'Ongkir', 'Biaya admin', 'Tip', 'Parkir', 'Diskon', 'Voucher', 'Diskon ongkir', 'Pembulatan'], POTONG = /^(diskon|voucher|potongan|pembulatan)/i;
  function ubahBiaya(i) {
    const d = F.items[F.i], x = d.lain[i], sama = x && BIAYA.find(n => n.toLowerCase() === x.n.toLowerCase());
    ask({ title: x ? 'Ubah biaya' : 'Tambah biaya atau diskon', ok: 'Simpan', fields: [{ k: 'j', label: 'Jenis', type: 'select', val: x ? sama || '' : 'PPN', opts: [...BIAYA.map(n => [n, n]), ['', 'Lainnya, tulis sendiri']] }, { k: 'n', label: 'Nama di catatan', val: x ? x.n : 'PPN', panjang: 60 }, { k: 'v', label: 'Nilainya (Rp)', type: 'money', val: x ? Math.abs(x.v) : 0 }, { k: 'a', label: 'Pengaruhnya', type: 'select', val: x && x.v < 0 ? '-' : '+', opts: [['+', 'Menambah total'], ['-', 'Mengurangi total']] }],
      siap() { const j = $('#d-j'), n = $('#d-n'), a = $('#d-a'); j.addEventListener('change', () => { n.value = j.value; if (j.value) a.value = POTONG.test(j.value) ? '-' : '+'; else n.focus(); }); },
      onOk(v) { if (!v.n) return 'Namanya belum diisi.'; if (!v.v) return 'Nilainya belum diisi.'; const y = { n: v.n.slice(0, 60), v: v.a === '-' ? -v.v : v.v }; ubahRinci(d, () => { if (x) d.lain[i] = y; else d.lain.push(y); }); paintForm(); },
      extra: x ? { label: 'Hapus biaya ini', run() { ubahRinci(d, () => d.lain.splice(i, 1)); paintForm(); } } : null });
  }
  // beberapa catatan hasil bicara atau tulisan dijadikan satu belanja dengan rincian
  function satukan() {
    const a = F.items, isi = [], lain = []; a.forEach(x => { if (x.isi && x.isi.length) { isi.push(...x.isi); lain.push(...(x.lain || [])); } else isi.push({ n: (x.note || namaKat('out', x.cat).replace(/&amp;/g, '&')).slice(0, 60), q: 1, t: sen(x.amt + (x.disc || 0)), d: x.disc || 0 }); });
    const d = { ...a[0], isi, lain, note: a.map(x => x.note).filter(Boolean).join(', ').slice(0, 60), alts: [], touched: { isi: 1, lain: 1, note: 1, amt: 1 } }; d.amt = jumlahIsi(d).bersih; d.ikut = true; F.items = [d]; F.i = 0; paintForm();
  }
  function batal() {
    const f = F, isi = f.items.some(d => d.amt || d.note || (d.isi || []).length), h = location.hash, ke = f.editId ? (f.items[0].klaim ? '#/reimburse' : '#/riwayat') : f.inbox ? '#/cek' : '#/'; stopMic(); F = null; go(ke);
    if (!f.editId && !f.inbox && isi) toast('Tidak jadi dicatat', () => { F = { ...f, keep: true }; go(h); });
  }
  // satu struk jadi beberapa catatan. Selisih (diskon bersama, pajak) dibebankan ke barang termahal supaya totalnya tetap sama dengan struk
  function pisahkan() {
    const d = F.items[F.i], bagi = d.isi.filter(x => x.t - x.d > 0).map(x => complete({ type: 'out', amt: sen(x.t - x.d), disc: x.d || 0, cat: guessCat(x.n.toLowerCase(), 'out') || d.cat, wallet: d.wallet, note: x.n, date: d.date }));
    if (bagi.length < 2) return toast('Barangnya kurang dari dua.');
    const besar = bagi.reduce((a, b) => b.amt > a.amt ? b : a), sisa = sen(d.amt - sum(bagi, x => x.amt)); if (besar.amt + sisa <= 0) return toast('Harga barangnya belum cocok dengan total. Perbaiki dulu.');
    besar.amt = sen(besar.amt + sisa); besar.disc = sen(besar.disc + Math.max(0, jumlahIsi(d).disc - sum(d.isi, x => x.d || 0))); F.asal = F.items; F.items = bagi; F.i = 0; paintForm(); $('#form').scrollIntoView({ block: 'start' });
  }
  // cara bayar di struk dicocokkan dengan nama dompet
  function dompetStruk(b) {
    if (!b) return null; if (/\b(tunai|cash)\b/.test(b) && !/non ?-?(tunai|cash)/.test(b)) { const c = S.wallets.find(w => w.kind === 'cash'); return c && c.id; }
    const w = S.wallets.find(w => w.kind !== 'cash' && (k => new RegExp(`(^| )(${escRe(w.name.toLowerCase())}${k ? '|' + MEREK[k].r : ''})( |$)`).test(b))(merek(w, true))); return w ? w.id : null;
  }
  const escRe = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const tombolIkon = d => `<button type="button" id="f-ikon" data-act="ikontx" aria-label="Ganti ikon transaksi">${petakTx(d)}<u>${ic('atur')}</u></button>`;
  function saveLabel() {
    if (!F.items.every(x => x.amt > 0)) return 'Isi nominal dulu';
    if (F.editId) return 'Simpan perubahan';
    return F.items.length > 1 ? `Simpan ${F.items.length} transaksi` : `Simpan ${rp(F.items[0].amt)}`;
  }
  const SAMPLES = ['Kopi susu 18 ribu pakai e-wallet', 'Di Indomaret roti 15 ribu, susu 20 ribu, diskon 3 ribu', 'Kemarin makan siang 35 ribu tunai', 'Bensin 50 ribu terus parkir 2 ribu', 'Gaji 5 juta masuk rekening'];
  function record() {
    return `<main>${top('Catat transaksi', '#/', `<div class="say"><textarea id="say" rows="1" autocomplete="off" enterkeyhint="done" aria-label="Tulis transaksi dengan kalimat biasa" placeholder="kopi susu 18 ribu tunai">${esc(F.text)}</textarea><button type="button" data-act="scan" aria-label="Scan struk">${ic('scan')}</button><button type="button" class="mic" id="mic" data-act="mic" aria-label="Bicara">${ic('mic')}</button></div>
      <div id="hint">${hint()}</div>`)}
      <form id="form" class="stack" novalidate>${formView()}</form></main>`;
  }
  function hint() {
    if (dengar) return '<div class="card stack dengar" style="gap:12px"><p role="status"><b>Mendengarkan.</b> Sebut barang dan harganya satu per satu, lalu ongkir, pajak, atau diskon. Boleh berhenti sebentar.</p><button type="button" class="btn primary" data-act="mic">Selesai bicara</button></div>';
    if (F.scan) return `<div class="card stack" style="gap:12px">${F.scan.url ? `<img class="preview" src="${F.scan.url}" alt="Foto struk yang dipindai">` : ''}${F.scan.nama ? `<div class="ptoko">${F.scan.toko ? petak('m:' + F.scan.toko) : ''}<span><small>Belanja di</small><b>${esc(F.scan.nama)}</b></span></div>` : ''}<p role="status" id="scanmsg">${esc(F.scan.msg)}</p>${F.scan.busy ? `<div class="busy"><i id="scanbar" style="width:4%"></i></div>` : `<button type="button" class="btn" data-act="scan">Pilih foto lain</button>${F.scan.teks ? `<details><summary>Lihat teks yang terbaca</summary><pre>${esc(F.scan.teks)}</pre></details>` : ''}`}</div>`;
    if (F.text) return '';
    return `<p class="small" style="margin-bottom:6px">Contoh, ketuk untuk mencoba:</p><div class="chips">${SAMPLES.map(s => `<button type="button" class="chip" data-act="sample">${s}</button>`).join('')}</div>`;
  }
  const paintForm = () => { $('#form').innerHTML = formView(); tinggiSay(); };
  const tinggiSay = () => { const s = $('#say'); if (s) { s.style.height = 'auto'; s.style.height = Math.min(168, Math.max(48, s.scrollHeight)) + 'px'; } };

  /* Rencana */
  function plan() {
    const b = budgetState(), day = pct(D(today()).getDate(), daysIn(today().slice(0, 7)));
    return `<main>${top('Rencana', '', b.rows.length ? `<div><p class="small">${b.safe >= 0 ? 'Jatah aman hari ini' : 'Lewat jatah hari ini'}</p><p class="num lead">${besar(Math.abs(b.safe))}</p><p class="small">${b.left < 0 ? 'Anggaran lewat ' + rp(-b.left) : 'Sisa anggaran ' + rp(b.left) + ' untuk ' + b.days + ' hari'}</p></div>${cat(b.safe < 0 ? 'cemas' : 'senang')}` : '')}
    <section class="card"><div class="head"><h2>Anggaran ${monthName(today().slice(0, 7))}</h2>${b.rows.length ? '<button class="link" data-act="budget">Tambah</button>' : ''}</div>
      ${b.rows.length ? `<p class="small muted">Garis tegak menandai hari ini.</p><ul>${b.rows.map(r => `<li><button class="meter" data-act="budget" data-cat="${r.c}">${petakKat('out', r.c)}<span><span class="between"><b>${namaKat('out', r.c)}</b><span class="num">${rp(r.used)}</span></span><span class="bar ${r.used > r.max ? 'over' : ''}" style="display:block"><i style="width:${pct(r.used, r.max)}%"></i><u style="left:${day}%"></u></span><small class="${r.used > r.max ? 'warn' : 'muted'}">${r.used > r.max ? 'Lewat ' + rp(r.used - r.max) : 'Sisa ' + rp(r.max - r.used)} dari ${rp(r.max)}</small></span></button></li>`).join('')}</ul>`
      : empty('senang', 'Belum ada anggaran. Batasi satu kategori dulu, dan FinFree menghitung jatah aman per hari.', '<button class="btn primary" data-act="budget">Buat anggaran</button>')}</section>
    <section class="card"><div class="head"><h2>Target tabungan</h2>${S.goals.length ? '<button class="link" data-act="goal">Tambah</button>' : ''}</div>
      ${S.goals.length ? `<ul class="stack">${S.goals.map(g => { const s = saved(g.id); return `<li><div class="between"><b>${esc(g.name)}</b><span class="num">${rp(s)}</span></div><div class="bar"><i style="width:${pct(s, g.target)}%"></i></div><p class="small muted">${s >= g.target ? 'Target tercapai' : 'Kurang ' + rp(g.target - s)} dari ${rp(g.target)}</p>${g.tempo && s < g.target ? `<p class="small ${g.tempo < today() ? 'warn' : ''}">${g.tempo < today() ? 'Tenggatnya sudah lewat, ' + tglPanjang(g.tempo) : `Nabung ${rp(Bantu.perBulan(g.target - s, today(), g.tempo))} per bulan supaya tercapai ${tglPanjang(g.tempo)}`}</p>` : ''}<div class="row" style="margin-top:10px"><button class="btn primary" data-act="nabung" data-id="${g.id}">Nabung</button>${s > 0 ? `<button class="btn" data-act="ambil" data-id="${g.id}">Ambil</button>` : ''}<button class="btn" data-act="goal" data-id="${g.id}">Ubah</button></div></li>`; }).join('')}</ul>`
      : empty('bangga', 'Belum ada target. Uang yang ditabung dipisahkan dari total saldo.', '<button class="btn primary" data-act="goal">Buat target</button>')}</section>${kartuRutin()}</main>`;
  }
  let buka = { kartu: null, tagihan: null, utang: null }, lihat = 'daftar';
  const dompetAtas = (on, label, isi, tombol) => `<header class="datas"><h1 tabindex="-1" class="sr">Dompet</h1><nav class="seg pil" aria-label="Dompet"><a href="#/dompet" ${on === 0 ? 'aria-current="page"' : ''}>${ic('wallet')}Kartu <small>${S.wallets.length}</small></a><a href="#/tagihan" ${on === 1 ? 'aria-current="page"' : ''}>${ic('tagihan')}Tagihan <small>${S.bills.length}</small></a><a href="#/hutang" ${on === 2 ? 'aria-current="page"' : ''}>${ic('dua')}Hutang <small>${S.utang.filter(u => sisa(u) > 0).length}</small></a></nav>
    <div class="dtotal"><div>${label ? `<p class="small muted">${label}</p>` : ''}${isi}</div><div class="dtombol">${tombol}</div></div></header>`;
  const bulat = (act, ikon, label, lain = '') => `<button class="icbtn" data-act="${act}" aria-label="${label}" ${lain}>${ic(ikon)}</button>`;
  const isiKartu = (w, r) => `<span class="kbtengah">${w.kind === 'cash' ? '' : `<span class="chipset"></span>${ic('nirsentuh')}`}</span><span class="kbawah"><span><small>${esc(r.m && w.name.toLowerCase() !== r.m.n.toLowerCase() ? w.name : S.name || w.name)}</small>${w.last4 ? `<b class="num">•••• ${esc(w.last4)}</b>` : `<b>${KINDS[w.kind]}</b>`}</span>${w.net ? `<img class="net" src="logo/${w.net}${w.net === 'mastercard' ? '' : '-k'}.svg" alt="${JARINGAN[w.net]}">` : ''}</span>`;
  function walletsPage() {
    const open = wal(buka.kartu) ? buka.kartu : S.wallets[S.wallets.length - 1].id;
    return `<main class="dompet">${dompetAtas(0, 'Total saldo kartu', `<p class="num lead">${besar(sum(S.wallets, bal))}</p>`, bulat('sembunyi', S.hide ? 'eyeoff' : 'eye', 'Sembunyikan saldo', `aria-pressed="${S.hide}"`) + `<a class="icbtn" href="#/catat/move" aria-label="Pindah saldo">${ic('move')}</a>` + bulat('wallet', 'plus', 'Tambah kartu'))}
    <ul class="tumpuk">${S.wallets.map(w => { const r = rupa(w), o = w.id === open; return `<li class="lembar ${o ? 'open' : ''}"><button class="kb ${r.g ? 'gelap' : ''}" data-pola="${r.p}" style="--a:${r.a};--b:${r.b}" data-act="buka" data-jenis="kartu" data-id="${w.id}" aria-expanded="${o}" aria-label="${esc(w.name)}, ${secret(bal(w))}">
      <span class="kbatas">${logoKartu(w, r)}<span class="saldo num">${secret(bal(w))}</span></span>${o ? isiKartu(w, r) : ''}</button>
      ${o ? `<div class="lact"><button data-act="wallet" data-id="${w.id}">Ubah kartu</button><button data-act="mutasi" data-id="${w.id}">Lihat transaksi</button></div>` : ''}</li>`; }).join('')}</ul></main>`;
  }

  /* Tagihan bulanan */
  const bill = id => S.bills.find(b => b.id === id);
  const jatuh = (b, ym) => `${ym}-${String(Math.min(b.day, daysIn(ym))).padStart(2, '0')}`;
  const berikut = b => { const ym = b.paid ? shiftMonth(b.paid, 1) : b.from, date = jatuh(b, ym); return { ym, date, n: Math.round((D(date) - D(today())) / 864e5) }; };
  const sisaHari = n => n < 0 ? `Telat ${-n} hari` : n === 0 ? 'Hari ini' : n === 1 ? 'Besok' : `${n} hari lagi`;
  const urut = () => S.bills.map(b => ({ b, d: berikut(b) })).sort((x, y) => x.d.date.localeCompare(y.d.date));
  function billsPage() {
    const list = urut(), open = bill(buka.tagihan) ? buka.tagihan : list.length ? list[list.length - 1].b.id : null, ym = today().slice(0, 7);
    const belum = sum(list.filter(x => x.d.date.slice(0, 7) <= ym), x => x.b.amt);
    return `<main class="dompet">${dompetAtas(1, 'Tagihan bulanan', `<p class="num lead">${besar(sum(S.bills, b => b.amt))}<small>/bln</small></p>${list.length ? `<p class="small muted">${belum ? 'Belum dibayar ' + secret(belum) : 'Bulan ini sudah beres'}</p>` : ''}`, (list.length ? `<div class="seg ikon" role="group" aria-label="Cara lihat">${[['daftar', 'Daftar'], ['kalender', 'Kalender']].map(([k, n]) => `<button data-act="lihat" data-v="${k}" aria-pressed="${lihat === k}" aria-label="${n}">${ic(k)}</button>`).join('')}</div>` : '') + bulat('bill', 'plus', 'Tambah tagihan'))}
    ${!list.length ? `<section class="card">${empty('senang', 'Belum ada tagihan. Catat listrik, internet, atau langganan supaya si meong mengingatkan sebelum jatuh tempo.', '<button class="btn primary" data-act="bill">Tambah tagihan</button>')}</section>` : `
    ${lihat === 'kalender' ? kalender(ym) : ''}
    <ul class="tumpuk">${list.map(({ b, d }) => { const r = rupa(b), o = b.id === open; return `<li class="lembar tag ${o ? 'open' : ''}"><div class="kb" data-pola="${b.corak || 'polos'}" style="--a:${r.a};--b:${r.b}"><button class="lhead" data-act="buka" data-jenis="tagihan" data-id="${b.id}" aria-expanded="${o}">${ubin(r.k, b.cat)}<span class="lname"><b>${esc(b.name)}</b><small>${namaKat('out', b.cat)}</small></span><span class="lright"><span class="num">${secret(b.amt)}</span><small class="pill ${d.n <= 1 ? 'dekat' : ''}">${sisaHari(d.n)}</small></span></button>
      ${o ? `<div class="lbody"><p>Jatuh tempo ${D(d.date).toLocaleDateString('id-ID', { day: 'numeric', month: 'long' })}, dari ${esc(wal(b.wallet).name)}</p><div class="lact"><button class="utama" data-act="bayar" data-id="${b.id}">Tandai dibayar</button><button data-act="bill" data-id="${b.id}">Ubah</button></div></div>` : ''}</div></li>`; }).join('')}</ul>`}</main>`;
  }
  /* Hutang piutang. piutang: orang berhutang ke saya; hutang: saya berhutang ke orang.
     Uangnya bergerak lewat transaksi 'lepas' (keluar dompet) dan 'terima' (masuk dompet); keduanya bukan pengeluaran atau pemasukan. */
  const utang = id => S.utang.find(u => u.id === id);
  function okUtang(v) { return !!v && typeof v === 'object' && /^[\w-]+$/.test(v.id) && ['piutang', 'hutang'].includes(v.arah) && typeof v.name === 'string' && !!v.name && v.name.length <= 40 && typeof v.amt === 'number' && v.amt > 0 && v.amt <= 1e12 && /^\d{4}-\d\d-\d\d$/.test(v.date) && (v.tempo === '' || /^\d{4}-\d\d-\d\d$/.test(v.tempo)) && typeof v.note === 'string' && v.note.length <= 60 && (v.hp === undefined || (typeof v.hp === 'string' && /^\+?\d{8,15}$/.test(v.hp))) && (v.kali === undefined || (Number.isInteger(v.kali) && v.kali > 1 && v.kali <= 120)) && (v.ikhlas === undefined || v.ikhlas === 1) && (v.reim === undefined || v.reim === 1) && (v.total === undefined || (typeof v.total === 'number' && v.total > 0 && v.total <= 1e12)); }
  function okRutin(r) { const id = x => typeof x === 'string' && /^[\w-]+$/.test(x), ym = x => typeof x === 'string' && /^\d{4}-\d\d$/.test(x); return !!r && typeof r === 'object' && id(r.id) && typeof r.name === 'string' && r.name.length <= 60 && ['in', 'out', 'save'].includes(r.type) && typeof r.amt === 'number' && r.amt > 0 && r.amt <= 1e12 && id(r.wallet) && Number.isInteger(r.day) && r.day >= 1 && r.day <= 31 && ym(r.from) && (r.type === 'save' ? id(r.goal) : typeof r.cat === 'string' && POLA_KAT.test(r.cat)) && (r.lewati === undefined || (Array.isArray(r.lewati) && r.lewati.every(ym))); }
  const pokok = u => S.tx.find(t => t.utang === u.id && t.pokok), cicilan = u => S.tx.filter(t => t.utang === u.id && !t.pokok), terbayar = u => sum(cicilan(u), t => t.amt), sisa = u => u.ikhlas ? 0 : Math.max(0, sen(u.amt - terbayar(u)));
  const cicil1 = u => Bantu.cicilan(u, terbayar(u)), tempoKini = u => (cicil1(u) || u).tempo;
  const jenisUang = (arah, awal) => (arah === 'piutang') === !!awal ? 'lepas' : 'terima';
  const tempoUtang = u => u.tempo ? Math.round((D(tempoKini(u)) - D(today())) / 864e5) : null;
  const urutUtang = a => a.slice().sort((x, y) => (tempoKini(x) || '9').localeCompare(tempoKini(y) || '9') || x.date.localeCompare(y.date));
  const totalUtang = arah => sum(S.utang.filter(u => u.arah === arah && !u.reim), sisa), totalReim = () => sum(S.utang.filter(u => u.reim), sisa), tglPanjang = s => D(s).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
  function kartuUtang(u) {
    if (u.reim) return kartuKlaim(u);
    const s = sisa(u), n = tempoUtang(u), o = buka.utang === u.id, byr = terbayar(u), p = pokok(u), pi = u.arah === 'piutang', c = s ? cicil1(u) : null, kawan = S.utang.filter(x => x !== u && !x.reim && sisa(x) > 0 && samaOrang(x, u)), aksi = (act, i, n) => `<button data-act="${act}" data-id="${u.id}">${ic(i)}${n}</button>`;
    return `<li class="card orang ${o ? 'open' : ''}"><button class="okepala" data-act="buka" data-jenis="utang" data-id="${u.id}" aria-expanded="${o}"><span class="tile garis inisial" style="--c:${WARNA[pi ? 'hutan' : 'bata'][1]}">${esc(Array.from(u.name)[0].toUpperCase())}</span><span class="onama"><b>${esc(u.name)}</b><small class="${s && n !== null && n < 0 ? 'warn' : 'muted'}">${!s ? (u.ikhlas ? 'Diikhlaskan ' + secret(sen(u.amt - byr)) : 'Lunas') : n === null ? 'Tanpa jatuh tempo' : (c ? `Cicilan ${c.ke}/${u.kali}, ` : '') + (n < 0 ? sisaHari(n) : 'jatuh tempo ' + sisaHari(n)).toLowerCase()}</small></span><span class="r"><b class="num">${secret(s || u.amt)}</b>${s && byr ? `<small class="muted">dari ${secret(u.amt)}</small>` : ''}</span></button>
      ${byr ? `<div class="bar" role="img" aria-label="Terbayar ${Math.round(pct(byr, u.amt))} persen"><i style="width:${pct(byr, u.amt)}%"></i></div>` : ''}
      ${o ? `<div class="orinci"><p class="small muted">${pi ? 'Dipinjamkan' : 'Dipinjam'} ${tglPanjang(u.date)}${p ? (pi ? ' dari ' : ' ke ') + esc(wal(p.wallet).name) : ', tidak lewat dompet'}${u.tempo ? (u.kali ? `. Dicicil ${u.kali} kali mulai ` : '. Jatuh tempo ') + tglPanjang(u.tempo) : ''}.${u.note ? '<br>' + esc(u.note) : ''}</p>${c ? `<p class="note small">Cicilan ke-${c.ke} dari ${u.kali}: <b class="num">${secret(c.tagih)}</b>, jatuh tempo ${tglPanjang(c.tempo)}.</p>` : ''}${kawan.length && s ? `<p class="small muted">Semua catatan dengan ${esc(u.name)}: ${['piutang', 'hutang'].map(a => [a, sum(kawan.concat(u).filter(x => x.arah === a), sisa)]).filter(x => x[1]).map(([a, x]) => `${a} ${secret(x)}`).join(', ')}.</p>` : ''}${u.hp ? `<p class="small ohp">${ic('telp')}<span class="num">${esc(u.hp)}</span></p>` : s ? `<button class="btn tkontak" data-act="kontak" data-id="${u.id}">${ic('orang')}Tambah nomor kontak</button>` : ''}${byr ? `<h3>Pembayaran</h3><ul>${sorted(cicilan(u)).map(t => txRow(t, true)).join('')}</ul>` : ''}
        <div class="row">${s ? `<button class="btn primary" data-act="cicil" data-id="${u.id}">${pi ? 'Terima bayaran' : 'Bayar'}</button><button class="btn" data-act="ingatkan" data-id="${u.id}">${ic('chat')}${pi ? 'Ingatkan' : 'Kabari'}</button>` : u.ikhlas ? `<button class="btn" data-act="tagihlagi" data-id="${u.id}">Batalkan ikhlas</button>` : ''}</div>
        <div class="oaksi">${u.hp ? aksi('telepon', 'telp', 'Telepon') : ''}${s ? aksi('ikhlas', 'check', 'Ikhlaskan') : ''}${aksi('utanglagi', 'plus', 'Catat lagi')}${aksi('utang', 'ubah', 'Ubah')}</div></div>` : ''}</li>`;
  }
  function utangPage() {
    const semua = S.utang.filter(u => !u.reim), aktif = semua.filter(u => sisa(u) > 0), lunas = semua.filter(u => !sisa(u)), bagian = (arah, judul) => { const a = urutUtang(aktif.filter(u => u.arah === arah)); return a.length ? `<section class="outang"><h2>${judul}</h2><ul>${a.map(kartuUtang).join('')}</ul></section>` : ''; };
    return `<main class="dompet">${dompetAtas(2, '', `<h2>Hutang piutang</h2>`, bulat('patungan', 'bagi', 'Bagi patungan') + bulat('utang', 'plus', 'Tambah hutang atau piutang'))}
    ${segUtang(0)}${!semua.length ? `<section class="card">${empty('senang', 'Belum ada hutang piutang. Catat siapa meminjam uang Anda, atau Anda meminjam ke siapa, supaya tidak ada yang lupa.', '<button class="btn primary" data-act="utang">Catat yang pertama</button><button class="btn" data-act="patungan" style="margin-top:10px">Bagi patungan</button>')}</section>` : `
    <div class="kpis"><div>Piutang, uang saya di orang<span class="num good">${secret(totalUtang('piutang'))}</span></div><div>Hutang, harus saya bayar<span class="num ${totalUtang('hutang') ? 'warn' : ''}">${secret(totalUtang('hutang'))}</span></div></div>
    ${bagian('piutang', 'Berhutang ke saya')}${bagian('hutang', 'Hutang saya')}${!aktif.length ? '<p class="note">Semua sudah lunas.</p>' : ''}
    ${lunas.length ? `<details class="outang" ${lunas.some(u => u.id === buka.utang) ? 'open' : ''}><summary>Sudah lunas (${lunas.length})</summary><ul>${lunas.slice().reverse().map(kartuUtang).join('')}</ul></details>` : ''}`}</main>`;
  }
  function kartuBerandaUtang() {
    const a = urutUtang(S.utang.filter(u => !u.reim && sisa(u) > 0)); if (!a.length) return ''; const u = a[0], n = tempoUtang(u), pi = totalUtang('piutang'), hu = totalUtang('hutang');
    return `<a class="card butang" href="#/hutang"><span class="between"><h2>Hutang piutang</h2>${ic('next')}</span><span class="bdua">${pi ? `<span><small class="muted">Piutang</small><b class="num good">${secret(pi)}</b></span>` : ''}${hu ? `<span><small class="muted">Hutang</small><b class="num warn">${secret(hu)}</b></span>` : ''}</span>${n === null ? '' : `<small class="${n < 0 ? 'warn' : 'muted'}">${esc(u.name)}: ${n < 0 ? sisaHari(n).toLowerCase() : 'jatuh tempo ' + sisaHari(n).toLowerCase()}</small>`}</a>`;
  }
  function editUtang(id, awal) {
    const u = utang(id), a = u || awal || {}, p = u && pokok(u), byr = u ? terbayar(u) : 0;
    ask({ title: u ? 'Ubah catatan' : 'Catat hutang piutang', ok: 'Simpan', fields: [...(byr ? [] : [{ k: 'arah', label: 'Siapa yang berhutang?', type: 'select', val: a.arah || 'piutang', opts: [['piutang', 'Orang lain berhutang ke saya'], ['hutang', 'Saya berhutang ke orang lain']] }]), { k: 'name', label: 'Nama orangnya', val: a.name, saran: orangUtang().map(x => x.name), tombol: bisaKontak && ['kontakhp', 'orang', 'Ambil dari kontak'] }, { k: 'hp', label: 'Nomor WhatsApp (opsional)', type: 'telp', val: a.hp, info: `Isi supaya Anda bisa mengirim pengingat atau menelepon langsung dari catatan ini.${bisaKontak ? ' FinFree hanya menerima kontak yang Anda pilih.' : ''}` }, { k: 'amt', label: 'Jumlah (Rp)', type: 'money', val: u ? u.amt : 0 },
      { k: 'wallet', label: 'Uangnya lewat dompet', type: 'select', val: u ? (p ? p.wallet : '') : S.wallets[0].id, opts: [...S.wallets.map(w => [w.id, `${w.name} (${secret(bal(w))})`]), ['', 'Tidak lewat dompet, saldo tetap']] }, { k: 'date', label: 'Tanggal meminjam', type: 'date', val: u ? u.date : today(), max: today() }, { k: 'tempo', label: 'Jatuh tempo atau cicilan pertama (opsional)', type: 'date', val: u ? u.tempo : '' }, { k: 'kali', label: 'Cara bayar', type: 'select', val: String((u && u.kali) || ''), opts: [['', 'Sekali bayar, atau bebas'], ...[...new Set([2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 18, 24, 36, 48, 60, ...(u && u.kali ? [u.kali] : [])])].sort((x, y) => x - y).map(n => [String(n), `Dicicil ${n} kali, tiap bulan`])] }, { k: 'note', label: 'Catatan (opsional)', val: u && u.note }],
      siap: () => { const n = $('#d-name'), h = $('#d-hp'); n.addEventListener('change', () => { const o = !h.value && orangUtang().find(x => x.hp && x.name.toLowerCase() === n.value.trim().toLowerCase()); if (o) h.value = o.hp; }); if (awal && awal.keHp) { h.focus(); h.scrollIntoView({ block: 'center' }); } },
      onOk: v => {
        const arah = v.arah || u.arah, hp = Bantu.rapiHp(v.hp);
        if (v.hp && !hp) return 'Nomornya belum lengkap. Isi 8 sampai 15 angka, contohnya 081234567890.'; if (v.kali && !v.tempo) return 'Isi tanggal cicilan pertama dulu.';
        if (!v.name) return 'Nama orangnya belum diisi.'; if (!v.amt) return 'Isi jumlahnya.'; if (v.amt < byr) return `Sudah dibayar ${rp(byr)}, jadi jumlahnya tidak bisa lebih kecil dari itu.`;
        if (!v.date) return 'Pilih tanggal meminjam.'; if (v.date > today()) return 'Tanggal meminjam tidak boleh di masa depan.'; if (v.tempo && v.tempo < v.date) return 'Jatuh tempo tidak boleh sebelum tanggal meminjam.';
        const isi = { arah, name: v.name, amt: v.amt, date: v.date, tempo: v.tempo, note: v.note }, x = u || { id: uid() }; Object.assign(x, isi); if (hp) x.hp = hp; else delete x.hp; if (v.kali) x.kali = +v.kali; else delete x.kali; if (!u) S.utang.push(x);
        if (!v.wallet) S.tx = S.tx.filter(t => t !== p);
        else { const g = { type: jenisUang(arah, true), amt: v.amt, wallet: v.wallet, date: v.date }; if (p) Object.assign(p, g); else S.tx.push({ ...stamp(), ...g, disc: 0, cat: null, note: '', utang: x.id, pokok: true }); }
        buka.utang = x.id; if (!u) bunyikan(); commit(u ? 'Perubahan disimpan' : arah === 'piutang' ? 'Piutang dicatat' : 'Hutang dicatat');
      },
      extra: u ? { label: 'Hapus catatan', run: () => { const ikut = S.tx.filter(t => t.utang === u.id); S.utang = S.utang.filter(x => x !== u); S.tx = S.tx.filter(t => t.utang !== u.id); commit(); toast(ikut.length ? 'Dihapus, saldo dompet dikembalikan' : 'Catatan dihapus', () => { S.utang.push(u); S.tx.push(...ikut); save(); render(); }); } } : null });
  }
  /* Kontak: hanya nama dan nomor yang dipilih pengguna, tanpa izin membaca seluruh kontak */
  const bisaKontak = !!(BR ? BR.pickContact : navigator.contacts && navigator.contacts.select);
  const orangUtang = () => S.utang.filter(u => !u.reim).reverse().filter((x, i, a) => a.findIndex(y => y.name.toLowerCase() === x.name.toLowerCase() && (y.hp || !x.hp)) === i);
  const samaOrang = (x, y) => x.name.toLowerCase() === y.name.toLowerCase() || (!!x.hp && !!y.hp && Bantu.nomorWa(x.hp) === Bantu.nomorWa(y.hp));
  const isiKontak = (nama, nomor) => { const n = $('#d-name'), h = $('#d-hp'); if (!$('#dlg').open || !n || !h) return; if (nama) n.value = Array.from(String(nama).trim()).slice(0, 40).join(''); h.value = Bantu.rapiHp(nomor); if (!h.value) toast('Kontak ini tidak punya nomor yang bisa dipakai.'); };
  window.onFinFreeContact = isiKontak;
  async function pilihKontak() {
    if (BR) return BR.pickContact();
    try { const [k] = await navigator.contacts.select(['name', 'tel']); if (k) isiKontak((k.name || [])[0], (k.tel || [])[0]); } catch (e) { toast('Kontak tidak bisa dibuka. Ketik nomornya saja.'); }
  }
  function pesanUtang(u) {
    const s = sisa(u), c = cicil1(u), byr = terbayar(u), t = tempoKini(u), lewat = t && t < today(), sen0 = n => rp(n).replace(/\u00a0/g, ' ').replace(/,00$/, ''), hal = u.note ? ` (${u.note})` : '';
    const inti = c ? `cicilan ke-${c.ke} dari ${u.kali} sebesar ${sen0(c.tagih)}` : `${byr ? 'sisa ' : ''}${sen0(s)}${byr ? ` dari ${sen0(u.amt)}` : ''}`, kapan = t ? `, jatuh tempo ${tglPanjang(t)}` : '';
    if (u.reim) return `Halo, mau menanyakan reimburse ${tglPanjang(u.date)}${hal}: ${inti}. Kalau sudah ditransfer, kabari saya ya. Terima kasih.`;
    return u.arah === 'piutang' ? `Halo ${u.name}, mau mengingatkan soal pinjaman tanggal ${tglPanjang(u.date)}${hal}: ${inti}${kapan}${lewat ? ' (sudah lewat)' : ''}.${c && s !== c.tagih ? ` Sisa seluruhnya ${sen0(s)}.` : ''} Kalau sudah dibayar, kabari saya ya. Terima kasih.`
      : `Halo ${u.name}, saya masih ingat pinjaman tanggal ${tglPanjang(u.date)}${hal}: ${inti}${kapan}. Nanti saya kabari begitu saya transfer. Terima kasih.`;
  }
  function bagikanTeks(t) { if (BR && BR.share) BR.share(t); else if (navigator.share) navigator.share({ text: t }).catch(() => {}); else if (navigator.clipboard) navigator.clipboard.writeText(t).then(() => toast('Pesan disalin'), () => toast('Pesan tidak bisa disalin di browser ini.')); else toast('Browser ini tidak bisa membagikan pesan.'); }
  function ingatkan(id) {
    const u = utang(id), wa = Bantu.nomorWa(u.hp), bagikan = bagikanTeks;
    const teks = () => $('#d-pesan').value.trim();
    ask({ title: u.arah === 'piutang' ? `Ingatkan ${u.name}` : `Kabari ${u.name}`, text: wa ? 'Pesan dibuka di WhatsApp. Baru terkirim setelah Anda menekan kirim di sana.' : u.reim ? 'Pesan dibagikan lewat aplikasi yang Anda pilih.' : 'Belum ada nomornya, jadi pesan dibagikan lewat aplikasi lain. Tambahkan nomor lewat Ubah supaya bisa langsung ke WhatsApp.', ok: wa ? 'Buka WhatsApp' : 'Bagikan pesan', fields: [{ k: 'pesan', label: 'Isi pesan', type: 'teks', val: pesanUtang(u) }],
      onOk: v => { if (!v.pesan) return 'Pesannya masih kosong.'; if (!wa) bagikan(v.pesan); else if (BR && BR.chat) BR.chat(wa, v.pesan); else window.open(`https://wa.me/${wa}?text=${encodeURIComponent(v.pesan)}`, '_blank', 'noopener'); },
      extra: wa ? { label: 'Bagikan lewat aplikasi lain', biasa: true, sebelum: teks, run: t => bagikan(t) } : null });
  }
  function ikhlaskan(id) {
    const u = utang(id), s = sisa(u), pi = u.arah === 'piutang';
    ask({ title: pi ? `Ikhlaskan sisa ${u.name}?` : `${u.name} mengikhlaskan sisanya?`, text: `${rp(s)} dianggap selesai dan tidak ditagih lagi. Saldo dompet tidak berubah, dan bisa dibatalkan kapan saja.`, ok: 'Anggap selesai', onOk() { u.ikhlas = 1; buka.utang = null; commit(); toast('Sisanya diikhlaskan', () => { delete u.ikhlas; save(); render(); }); } });
  }
  /* Patungan: bagian saya jadi pengeluaran, bagian teman jadi piutang. t = transaksi yang dibagi, kosong untuk catatan baru */
  function patungan(t) {
    const hitung = v => { const n = Bantu.daftarNama(v.nama), ikut = v.ikut === 'ya', b = n.length && v.amt ? Bantu.bagiRata(v.amt, n.length + ikut) : null; return { n, ikut, b, saya: b && ikut ? b[0] : 0, teman: b ? (ikut ? b.slice(1) : b) : [] }; };
    ask({ title: 'Bagi patungan', text: 'Anda yang membayar dulu. Bagian teman dicatat sebagai piutang, jadi tidak dihitung sebagai pengeluaran Anda.', ok: 'Bagi dan catat', fields: [...(t ? [] : [{ k: 'amt', label: 'Total yang dibayar (Rp)', type: 'money' }, { k: 'note', label: 'Untuk apa?', val: '', contoh: 'Makan bareng' }]), { k: 'nama', label: 'Nama teman, pisahkan dengan koma', panjang: 400, contoh: 'Andi, Budi, Sari' }, { k: 'ikut', label: 'Dibagi ke siapa?', type: 'select', val: 'ya', opts: [['ya', 'Rata, termasuk saya'], ['tidak', 'Teman saja, saya hanya menalangi']] },
      ...(t ? [] : [{ k: 'wallet', label: 'Dibayar dari', type: 'select', val: S.wallets[0].id, opts: S.wallets.map(w => [w.id, `${w.name} (${secret(bal(w))})`]) }, { k: 'cat', label: 'Kategori bagian saya', type: 'select', val: 'makan', opts: pilihKat('out').map(k => [k, namaKat('out', k)]) }, { k: 'date', label: 'Tanggal', type: 'date', val: today(), max: today() }]), { k: 'tempo', label: 'Minta dibayar sebelum (opsional)', type: 'date', val: '' }],
      lihat: v => { const h = hitung(t ? { ...v, amt: t.amt } : v); return `<p class="note small">${h.b ? `${h.ikut ? `Saya <b class="num">${rp(h.saya)}</b>, ` : ''}${h.n.length} teman masing-masing <b class="num">${rp(h.teman[h.teman.length - 1])}</b>` : 'Isi total dan nama teman untuk melihat pembagiannya.'}</p>`; },
      onOk: v => {
        const d = t || v, h = hitung({ ...v, amt: d.amt }), date = d.date; if (!d.amt) return 'Isi totalnya.'; if (!h.n.length) return 'Tulis minimal satu nama teman.'; if (h.n.length > 30) return 'Paling banyak 30 teman sekali bagi.'; if (!date || date > today()) return 'Pilih tanggal sampai hari ini.'; if (v.tempo && v.tempo < date) return 'Tanggal bayar tidak boleh sebelum tanggal patungan.'; if (h.b.some(x => x <= 0)) return 'Totalnya terlalu kecil untuk dibagi.';
        const note = (d.note || '').slice(0, 60), lama = t && { ...t }, tx = [], ut = [];
        h.n.forEach((name, i) => { const o = orangUtang().find(x => x.hp && x.name.toLowerCase() === name.toLowerCase()), x = { id: uid(), arah: 'piutang', name, amt: h.teman[i], date, tempo: v.tempo, note, ...(o ? { hp: o.hp } : {}) }; ut.push(x); tx.push({ ...stamp(), type: 'lepas', amt: x.amt, disc: 0, cat: null, wallet: d.wallet, note: '', date, utang: x.id, pokok: true }); });
        if (t) { if (!h.saya) lewatiRutin(t); if (h.saya) { t.patungan = t.amt; if (t.disc) t.disc = sen(t.disc * h.saya / t.amt); t.amt = h.saya; } else S.tx = S.tx.filter(x => x !== t); }
        else if (h.saya) tx.push({ ...stamp(), type: 'out', amt: h.saya, disc: 0, cat: v.cat, wallet: v.wallet, to: null, note: note || 'Patungan', date, patungan: v.amt });
        S.utang.push(...ut); S.tx.push(...tx); const ok = save(); F = null; buka.utang = null; go('#/hutang'); if (!ok) return; bunyikan();
        toast(`Patungan dibagi ke ${h.n.length} teman`, () => { S.utang = S.utang.filter(x => !ut.includes(x)); S.tx = S.tx.filter(x => !tx.includes(x)); if (t) { if (!S.tx.includes(t)) S.tx.push(t); delete t.patungan; Object.assign(t, lama); } save(); render(); });
      } });
  }

  /* Reimburse: uang yang dibayar dulu lalu diganti kantor. Bagian yang diganti dicatat sebagai piutang bertanda reim, jadi bukan pengeluaran saat dibayar dan bukan pemasukan saat kembali. */
  const gantiKini = d => d.touched.ganti ? d.ganti || 0 : d.amt, klaimSaya = u => S.tx.find(t => t.klaim === u.id), penggantiLama = () => [...new Set(['Kantor', ...S.utang.filter(u => u.reim).map(u => u.name).reverse()])];
  const potret = () => { const a = JSON.stringify([S.tx, S.utang, S.rutin]); return () => { [S.tx, S.utang, S.rutin] = JSON.parse(a); save(); render(); }; };
  const lewatiRutin = t => { const r = t.rutin && rutin(t.rutin); if (r) r.lewati = (r.lewati || []).concat(t.id.slice(-6, -2) + '-' + t.id.slice(-2)).slice(-24); };
  const isiGanti = d => { const g = Math.min(gantiKini(d), d.amt), s = sen(d.amt - g); return !d.amt ? 'Isi nominalnya dulu.' : `Diganti <b class="num">${rp(g)}</b>, beban saya <b class="num">${rp(s)}</b>.${s ? '' : ' Tidak dihitung sebagai pengeluaran.'}`; };
  function kartuGanti(d) {
    return `<section class="ganti"><button type="button" class="saklar" role="switch" aria-checked="${!!d.gantiOn}" data-act="ganti">${i3('bonus')}<span><b>Diganti kantor (reimburse)</b><small>Anda bayar dulu, nanti uangnya kembali</small></span><i></i></button>
      ${d.gantiOn ? `<div class="row"><div class="field" style="flex:1 1 130px"><label for="f-ganti">Yang diganti (Rp)</label><input id="f-ganti" data-f="ganti" data-money inputmode="decimal" autocomplete="off" placeholder="0,00" value="${group(gantiKini(d))}"></div><div class="field" style="flex:1 1 130px"><label for="f-pengganti">Siapa yang mengganti</label><input id="f-pengganti" data-f="pengganti" maxlength="40" autocomplete="off" list="s-pengganti" placeholder="Kantor" value="${esc(d.pengganti === undefined ? penggantiLama().slice(-1)[0] : d.pengganti)}"><datalist id="s-pengganti">${penggantiLama().map(n => `<option value="${esc(n)}"></option>`).join('')}</datalist></div></div>
      <p class="note small" id="rganti">${isiGanti(d)}</p>` : ''}</section>`;
  }
  /** Satu belanja t dipecah: bagian saya tetap pengeluaran, bagian yang diganti jadi klaim. */
  function pecahKlaim(d, t) {
    if (!d.gantiOn || t.type !== 'out') return { tx: [t], ut: [] };
    const g = Math.min(gantiKini(d), t.amt), saya = sen(t.amt - g), u = { id: uid(), arah: 'piutang', name: String(d.pengganti === undefined ? penggantiLama().slice(-1)[0] : d.pengganti).trim() || 'Kantor', amt: g, date: t.date, tempo: '', note: (t.note || namaKat('out', t.cat).replace(/&amp;/g, '&')).slice(0, 60), reim: 1, total: t.amt };
    const p = { ...stamp(), time: t.time, type: 'lepas', amt: g, disc: 0, cat: null, kat: t.cat, wallet: t.wallet, note: '', date: t.date, utang: u.id, pokok: true }; if (!saya) { if (t.isi) p.isi = t.isi; if (t.lain) p.lain = t.lain; }
    if (saya) { t.disc = sen((t.disc || 0) * saya / t.amt); t.reim = t.amt; t.klaim = u.id; t.amt = saya; }
    return { tx: saya ? [t, p] : [p], ut: [u] };
  }
  /** Mengubah jumlah yang diganti; selisihnya pindah ke atau dari pengeluaran saya, saldo dompet tetap. */
  function aturKlaim(u, amt) {
    const p = pokok(u), total = Math.max(u.total || u.amt, amt), saya = sen(total - amt), o = klaimSaya(u);
    if (o) { if (saya) { o.amt = saya; o.reim = total; } else { if (p) ['isi', 'lain'].forEach(k => { if (o[k]) p[k] = o[k]; }); lewatiRutin(o); S.tx = S.tx.filter(t => t !== o); } }
    else if (saya && p) { S.tx.push({ ...stamp(), type: 'out', amt: saya, disc: 0, cat: OUT[p.kat] ? p.kat : 'lain', wallet: p.wallet, to: null, note: u.note, date: u.date, reim: total, klaim: u.id, ...(p.isi ? { isi: p.isi } : {}), ...(p.lain ? { lain: p.lain } : {}) }); delete p.isi; delete p.lain; }
    if (amt) { u.amt = amt; u.total = total; if (p) p.amt = amt; return; }
    S.utang = S.utang.filter(x => x !== u); S.tx = S.tx.filter(t => t !== p); const s = klaimSaya(u); if (s) { delete s.klaim; delete s.reim; }
  }
  const segUtang = on => { const n = [S.utang.filter(u => !u.reim && sisa(u) > 0).length, S.utang.filter(u => u.reim && sisa(u) > 0).length]; return `<nav class="seg" aria-label="Hutang dan reimburse"><a href="#/hutang" ${on ? '' : 'aria-current="page"'}>Hutang piutang <small>${n[0]}</small></a><a href="#/reimburse" ${on ? 'aria-current="page"' : ''}>Reimburse <small>${n[1]}</small></a></nav>`; };
  function kartuKlaim(u) {
    const s = sisa(u), byr = terbayar(u), o = buka.utang === u.id, p = pokok(u), saya = klaimSaya(u), r = [saya, p].find(t => t && (t.isi || t.lain)), aksi = (act, i, n) => `<button data-act="${act}" data-id="${u.id}">${ic(i)}${n}</button>`, beban = sen((u.total || u.amt) - u.amt);
    return `<li class="card orang ${o ? 'open' : ''}"><button class="okepala" data-act="buka" data-jenis="utang" data-id="${u.id}" aria-expanded="${o}">${petakKat('out', p && OUT[p.kat] ? p.kat : 'lain')}<span class="onama"><b>${esc(u.note || u.name)}</b><small class="muted">${s ? 'Dibayar ' + dayName(u.date).replace(/^(Hari ini|Kemarin)/, x => x.toLowerCase()) : 'Sudah diganti'}</small></span><span class="r"><b class="num">${secret(s || u.amt)}</b>${s && byr ? `<small class="muted">dari ${secret(u.amt)}</small>` : ''}</span></button>
      ${o ? `<div class="orinci"><p class="small muted">Dibayar ${tglPanjang(u.date)}${p ? ' dari ' + esc(wal(p.wallet).name) : ''}, akan diganti ${esc(u.name)}.${beban ? ` Total belanja ${secret(u.total)}, beban saya ${secret(beban)}.` : ''}</p>
        ${r ? `<dl class="klaimisi">${(r.isi || []).map(x => `<div><dt>${esc(x.n)}${x.q > 1 ? ' x' + x.q : ''}</dt><dd class="num">${secret(sen(x.t - x.d))}</dd></div>`).join('')}${(r.lain || []).map(x => `<div><dt>${esc(x.n)}</dt><dd class="num">${x.v < 0 ? '-' : ''}${secret(Math.abs(x.v))}</dd></div>`).join('')}</dl>` : ''}
        ${byr ? `<h3>Uang yang sudah kembali</h3><ul>${sorted(cicilan(u)).map(t => txRow(t, true)).join('')}</ul>` : ''}
        ${s ? `<div class="row"><button class="btn primary" data-act="cicil" data-id="${u.id}">Sudah diganti</button><button class="btn" data-act="tolakklaim" data-id="${u.id}">Tidak diganti</button></div>` : ''}
        <div class="oaksi">${s ? aksi('ingatkan', 'chat', 'Ingatkan') : ''}${aksi('ubahklaim', 'ubah', 'Ubah')}</div></div>` : ''}</li>`;
  }
  function reimPage() {
    const semua = S.utang.filter(u => u.reim), tunggu = semua.filter(u => sisa(u) > 0).sort((a, b) => b.date.localeCompare(a.date)), beres = semua.filter(u => !sisa(u)), orang = [...new Set(tunggu.map(u => u.name))];
    return `<main class="dompet">${dompetAtas(2, '', '<h2>Reimburse</h2>', bulat('reimbaru', 'plus', 'Catat belanja yang akan diganti'))}${segUtang(1)}
    ${!semua.length ? `<section class="card">${empty('senang', 'Belum ada yang menunggu diganti. Saat mencatat belanja, nyalakan "Diganti kantor". Bisa seluruhnya, bisa sebagian.', '<button class="btn primary" data-act="reimbaru">Catat belanja kantor</button>')}</section>` : `
    <div class="kpis"><div>Menunggu diganti<span class="num warn">${secret(totalReim())}</span></div><div>Sudah kembali<span class="num good">${secret(sum(semua, terbayar))}</span></div></div>
    ${orang.map(n => { const a = tunggu.filter(u => u.name === n); return `<section class="outang"><div class="between"><h2>${esc(n)}</h2><b class="num">${secret(sum(a, sisa))}</b></div><ul>${a.map(kartuKlaim).join('')}</ul><div class="row">${a.length > 1 ? `<button class="btn primary" data-act="terimasemua" data-n="${esc(n)}">Semua sudah diganti</button>` : ''}<button class="btn" data-act="daftarklaim" data-n="${esc(n)}">${ic('chat')}Kirim daftarnya</button></div></section>`; }).join('') || '<p class="note">Semua sudah diganti.</p>'}
    ${beres.length ? `<details class="outang" ${beres.some(u => u.id === buka.utang) ? 'open' : ''}><summary>Sudah diganti (${beres.length})</summary><ul>${beres.slice().reverse().map(kartuKlaim).join('')}</ul></details>` : ''}`}</main>`;
  }
  function kartuBerandaReim() { const a = S.utang.filter(u => u.reim && sisa(u) > 0); return a.length ? `<a class="card butang" href="#/reimburse"><span class="between"><h2>Menunggu diganti</h2>${ic('next')}</span><span class="bdua"><span><small class="muted">${a.length} belanja, ${esc([...new Set(a.map(u => u.name))].join(', '))}</small><b class="num">${secret(totalReim())}</b></span></span></a>` : ''; }
  function ubahKlaim(id) {
    const u = utang(id), byr = terbayar(u);
    ask({ title: 'Ubah reimburse', text: `Total belanjanya ${rp(u.total || u.amt)}. Yang tidak diganti jadi pengeluaran Anda.`, ok: 'Simpan', fields: [{ k: 'amt', label: 'Yang diganti (Rp)', type: 'money', val: u.amt }, { k: 'name', label: 'Siapa yang mengganti', val: u.name, saran: penggantiLama() }, { k: 'note', label: 'Untuk apa', val: u.note, panjang: 60 }],
      onOk: v => { if (!v.amt) return 'Isi jumlahnya, atau pilih "Tidak diganti" di catatannya.'; if (v.amt < byr) return `Yang sudah kembali ${rp(byr)}, jadi tidak bisa lebih kecil dari itu.`; if (v.amt > (u.total || u.amt)) return `Tidak bisa lebih besar dari belanjanya, ${rp(u.total || u.amt)}.`; if (!v.name) return 'Isi siapa yang mengganti.'; u.name = v.name; u.note = v.note; if (v.amt !== u.amt) aturKlaim(u, v.amt); commit('Perubahan disimpan'); },
      extra: { label: 'Hapus dari reimburse', run() { const balik = potret(), o = klaimSaya(u); if (o) { delete o.klaim; delete o.reim; } S.utang = S.utang.filter(x => x !== u); S.tx = S.tx.filter(t => t.utang !== u.id); commit(); toast('Dihapus, saldo dompet dikembalikan', balik); } } });
  }
  function tolakKlaim(id) {
    const u = utang(id), s = sisa(u), byr = terbayar(u);
    ask({ title: 'Tidak jadi diganti?', text: `${rp(s)} untuk ${u.note || u.name} dicatat sebagai pengeluaran Anda sendiri. Saldo dompet tidak berubah.`, ok: 'Jadikan pengeluaran', onOk() { const balik = potret(); aturKlaim(u, byr); buka.utang = null; commit(); toast('Jadi pengeluaran Anda', balik); } });
  }
  function terimaSemua(nama) {
    const a = S.utang.filter(u => u.reim && u.name === nama && sisa(u) > 0), total = sum(a, sisa);
    ask({ title: `Uang dari ${nama} sudah masuk`, text: `${a.length} belanja, seluruhnya ${rp(total)}. Tidak dihitung sebagai pemasukan.`, ok: 'Catat sudah diganti', fields: [{ k: 'wallet', label: 'Masuk ke dompet', type: 'select', val: S.wallets[0].id, opts: S.wallets.map(w => [w.id, `${w.name} (${secret(bal(w))})`]) }, { k: 'date', label: 'Tanggal masuk', type: 'date', val: today(), max: today() }],
      onOk: v => { if (!v.date || v.date > today()) return 'Pilih tanggal sampai hari ini.'; if (a.some(u => v.date < u.date)) return 'Ada belanja yang lebih baru dari tanggal itu.'; const balik = potret(); a.forEach(u => S.tx.push({ ...stamp(), type: 'terima', amt: sisa(u), disc: 0, cat: null, wallet: v.wallet, note: '', date: v.date, utang: u.id })); if (!save()) return; render(); party(rp(total), `${nama} sudah mengganti semuanya`, 'bangga'); toast('Sudah diganti', balik); } });
  }
  function daftarKlaim(nama) {
    const a = S.utang.filter(u => u.reim && u.name === nama && sisa(u) > 0).sort((x, y) => x.date.localeCompare(y.date)), n0 = n => rp(n).replace(/\u00a0/g, ' ').replace(/,00$/, '');
    ask({ title: 'Kirim daftar reimburse', ok: 'Bagikan pesan', fields: [{ k: 'pesan', label: 'Isi pesan', type: 'teks', val: `Daftar reimburse${S.name ? ' ' + S.name : ''}:\n${a.map((u, i) => `${i + 1}. ${tglPanjang(u.date)}, ${u.note || 'belanja'}: ${n0(sisa(u))}`).join('\n')}\nTotal: ${n0(sum(a, sisa))}` }], onOk: v => { if (!v.pesan) return 'Pesannya masih kosong.'; bagikanTeks(v.pesan); } });
  }

  /* Transaksi rutin: tercatat sendiri tiap bulan */
  const rutin = id => S.rutin.find(r => r.id === id);
  function jalankanRutin() {
    if (!S.wallets.length || !S.rutin.length) return 0;
    const a = Bantu.rutinBaru(S.rutin.filter(r => wal(r.wallet) && (r.type !== 'save' || goal(r.goal))), today(), id => S.tx.some(t => t.id === id) || !!(S.sync && S.sync.base['x:' + id])); S.tx.push(...a); return a.length;
  }
  const rutinSekarang = () => { const n = jalankanRutin(); if (!n) return false; save(); toast(n > 1 ? n + ' transaksi rutin tercatat' : 'Transaksi rutin tercatat'); return true; };
  const kartuRutin = () => `<section class="card"><div class="head"><h2>Transaksi rutin</h2>${S.rutin.length ? '<button class="link" data-act="rutin">Tambah</button>' : ''}</div>${S.rutin.length ? `<p class="small muted">Tercatat sendiri tiap bulan. Untuk yang perlu dibayar manual, pakai Tagihan.</p><ul>${S.rutin.slice().sort((a, b) => Bantu.rutinBerikut(a, today()).localeCompare(Bantu.rutinBerikut(b, today()))).map(r => `<li><button class="tx krutin" data-act="rutin" data-id="${r.id}">${r.type === 'save' ? petakTx({ type: 'save', note: '' }) : petakKat(r.type, r.cat)}<span><b>${esc(r.type === 'save' ? 'Nabung: ' + (goal(r.goal) || {}).name : r.name)}</b><small class="num ${r.type === 'in' ? 'good' : ''}">${r.type === 'in' ? '+' : r.type === 'out' ? '-' : ''}${secret(r.amt)}</small><small>Tiap tanggal ${r.day}, berikutnya ${dayName(Bantu.rutinBerikut(r, today()))}</small></span>${ic('next')}</button></li>`).join('')}</ul>` : empty('joget', 'Gaji, uang kos, atau nabung bulanan bisa tercatat sendiri di tanggal yang sama.', '<button class="btn primary" data-act="rutin">Buat transaksi rutin</button>')}</section>`;
  function editRutin(id) {
    const r = rutin(id), kini = r ? (r.type === 'save' ? 'save:' + r.goal : r.type + ':' + r.cat) : 'in:gaji', K = (t, n) => pilihKat(t, r && r.cat).map(k => [t + ':' + k, `${n}: ${namaKat(t, k)}`]);
    ask({ title: r ? 'Ubah transaksi rutin' : 'Transaksi rutin baru', ok: 'Simpan', fields: [{ k: 'jenis', label: 'Jenis', type: 'select', val: kini, opts: [...K('in', 'Pemasukan'), ...K('out', 'Pengeluaran'), ...S.goals.map(g => ['save:' + g.id, `Nabung: ${g.name}`])] }, { k: 'name', label: 'Nama', val: r && r.name, contoh: 'Gaji' }, { k: 'amt', label: 'Jumlah (Rp)', type: 'money', val: r ? r.amt : 0 }, { k: 'wallet', label: 'Dompet', type: 'select', val: r ? r.wallet : S.wallets[0].id, opts: S.wallets.map(w => [w.id, w.name]) }, { k: 'day', label: 'Tiap tanggal', type: 'select', val: String(r ? r.day : D(today()).getDate()), opts: Array.from({ length: 31 }, (_, i) => [String(i + 1), String(i + 1)]) }],
      onOk: v => {
        const [type, isi] = v.jenis.split(':'), hari = +v.day, ym = today().slice(0, 7); if (!v.amt) return 'Isi jumlahnya.';
        const x = r || { id: uid() }, gantiHari = !r || r.day !== hari; Object.assign(x, { name: v.name || (type === 'save' ? 'Nabung' : namaKat(type, isi).replace(/&amp;/g, '&')), type, amt: v.amt, wallet: v.wallet, day: hari }); delete x.cat; delete x.goal; x[type === 'save' ? 'goal' : 'cat'] = isi;
        // tanggal yang sudah lewat bulan ini tidak dicatat mundur
        if (gantiHari) x.from = Math.min(hari, daysIn(ym)) >= D(today()).getDate() && !S.tx.some(t => t.id === `r${x.id}-${ym.replace('-', '')}`) ? ym : shiftMonth(ym, 1);
        if (!r) S.rutin.push(x); const n = jalankanRutin(); commit(n ? 'Disimpan, dan yang hari ini sudah dicatat' : 'Transaksi rutin disimpan');
      },
      extra: r ? { label: 'Hentikan', run() { S.rutin = S.rutin.filter(x => x !== r); commit(); toast('Dihentikan. Catatan yang sudah ada tetap tersimpan.', () => { S.rutin.push(r); save(); render(); }); } } : null });
  }

  /* Pengingat jatuh tempo: notifikasi HP, dijadwalkan ulang tiap catatan berubah */
  const bisaIngat = !!(BR && BR.setReminders);
  function kirimIngat() {
    if (!bisaIngat) return;
    const daftar = !S.ingat ? [] : [...S.bills.map(b => ({ hal: 'tagihan', nama: b.name, isi: `Tagihan ${rp(b.amt)}`, date: berikut(b).date })), ...S.utang.filter(u => u.tempo && sisa(u) > 0).map(u => ({ hal: 'hutang', nama: u.name, isi: (u.reim ? 'Reimburse ' : u.arah === 'piutang' ? 'Piutang ' : 'Hutang ') + rp((cicil1(u) || { tagih: sisa(u) }).tagih), date: tempoKini(u) }))];
    const teks = JSON.stringify(S.ingat ? Bantu.jadwalIngat(daftar, S.ingat.jam, Date.now(), S.hide || !!S.pin) : []); if (teks === ingatLama) return; ingatLama = teks; BR.setReminders(teks);
  }
  const kartuIngat = () => !bisaIngat ? '' : `<section class="card"><button class="saklar" role="switch" aria-checked="${!!S.ingat}" data-act="ingat">${i3('bell')}<span><b>Pengingat jatuh tempo</b><small>Notifikasi untuk tagihan dan hutang piutang</small></span><i></i></button>${S.ingat ? `<div class="stack" style="padding:10px 0 6px">${BR.remindersAllowed() ? '' : '<p class="note small"><b>Notifikasi FinFree masih mati di HP ini.</b> Nyalakan supaya pengingatnya muncul. <button class="link" data-act="iziningat">Buka pengaturan</button></p>'}<div class="field"><label for="jam-ingat">Diingatkan jam</label><select id="jam-ingat" data-jam>${Array.from({ length: 24 }, (_, h) => `<option value="${h}" ${h === S.ingat.jam ? 'selected' : ''}>${String(h).padStart(2, '0')}.00</option>`).join('')}</select></div><p class="small muted">Muncul sehari sebelumnya, di harinya, dan tiga hari setelah lewat. Bisa meleset beberapa menit karena penghemat baterai.${S.pin || S.hide ? ' Nama dan nominal tidak ditampilkan karena PIN atau sembunyikan saldo aktif.' : ''}</p><button class="btn" data-act="cobaingat">Coba kirim notifikasi</button></div>` : ''}</section>`;

  function cicil(id) {
    const u = utang(id), s = sisa(u), pi = u.arah === 'piutang', c = cicil1(u);
    ask({ title: u.reim ? `Uang dari ${u.name} sudah masuk` : pi ? `Terima bayaran dari ${u.name}` : `Bayar hutang ke ${u.name}`, text: `${c ? `Cicilan ke-${c.ke} dari ${u.kali}. Sisa seluruhnya ${rp(s)}.` : `Sisanya ${rp(s)}. Ubah jumlahnya kalau dicicil.`}${pi ? '' : ' Ini hanya mencatat, uangnya tetap Anda kirim sendiri.'}`, ok: 'Catat pembayaran', fields: [{ k: 'amt', label: 'Jumlah dibayar (Rp)', type: 'money', val: c ? c.tagih : s }, { k: 'wallet', label: pi ? 'Masuk ke dompet' : 'Dari dompet', type: 'select', val: (pokok(u) || S.wallets[0]).wallet || S.wallets[0].id, opts: S.wallets.map(w => [w.id, `${w.name} (${secret(bal(w))})`]) }, { k: 'date', label: 'Tanggal bayar', type: 'date', val: today(), max: today() }],
      onOk: v => {
        if (!v.amt) return 'Isi jumlahnya.'; if (v.amt > sisa(u)) return `Sisanya hanya ${rp(sisa(u))}.`; if (!v.date) return 'Pilih tanggal bayar.'; if (v.date > today()) return 'Tanggal bayar tidak boleh di masa depan.'; if (v.date < u.date) return 'Tanggal bayar tidak boleh sebelum tanggal meminjam.';
        const t = { ...stamp(), type: jenisUang(u.arah), amt: v.amt, disc: 0, cat: null, wallet: v.wallet, note: '', date: v.date, utang: u.id }; S.tx.push(t); buka.utang = u.id; if (!save()) return; render();
        if (!sisa(u)) party(rp(v.amt), u.reim ? `${u.note || u.name} sudah diganti` : pi ? `${u.name} sudah lunas` : `Hutang ke ${u.name} lunas`, 'bangga'); else bunyikan();
        toast('Pembayaran dicatat', () => { S.tx = S.tx.filter(x => x !== t); save(); render(); });
      } });
  }
  function kalender(ym) {
    const lead = (D(ym + '-01').getDay() + 6) % 7;
    return `<section class="card"><h2 style="margin-bottom:10px">${monthName(ym)}</h2><div class="kal">${['Sn', 'Sl', 'Rb', 'Km', 'Jm', 'Sb', 'Mg'].map(n => `<small>${n}</small>`).join('')}${'<span></span>'.repeat(lead)}${Array.from({ length: daysIn(ym) }, (_, i) => {
      const d = `${ym}-${String(i + 1).padStart(2, '0')}`, a = S.bills.filter(b => b.from <= ym && jatuh(b, ym) === d);
      return `<span class="${d === today() ? 'kini' : ''}" ${a.length ? `aria-label="${i + 1}: ${esc(a.map(b => b.name + (b.paid >= ym ? ' (dibayar)' : '')).join(', '))}"` : ''}>${i + 1}<u>${a.slice(0, 3).map(b => `<i style="background:${rupa(b).a}" class="${b.paid >= ym ? 'lunas' : ''}"></i>`).join('')}</u></span>`; }).join('')}</div><p class="small muted" style="margin-top:10px">Titik penuh belum dibayar, titik pudar sudah dibayar.</p></section>`;
  }
  function editBill(id) {
    const b = bill(id);
    ask({ title: b ? 'Ubah tagihan' : 'Tambah tagihan', ok: 'Simpan tagihan', fields: [{ k: 'name', label: 'Nama tagihan', val: b && b.name }, { k: 'amt', label: 'Jumlah per bulan (Rp)', type: 'money', val: b ? b.amt : 0 }, { k: 'day', label: 'Jatuh tempo tiap tanggal', type: 'select', val: String(b ? b.day : D(today()).getDate()), opts: Array.from({ length: 31 }, (_, i) => [String(i + 1), String(i + 1)]) }, { k: 'cat', label: 'Kategori', type: 'select', val: b ? b.cat : 'tagihan', opts: pilihKat('out', b && b.cat).map(k => [k, namaKat('out', k)]) }, { k: 'wallet', label: 'Dibayar dari', type: 'select', val: b ? b.wallet : S.wallets[0].id, opts: S.wallets.map(w => [w.id, w.name]) }, { k: 'color', label: 'Warna kartu', type: 'color', val: b && b.color }, { k: 'corak', label: 'Corak kartu', type: 'corak', val: b && b.corak }].reduce((a, f) => a.concat(f), [{ k: 'brand', label: 'Layanan', type: 'logo', val: b && b.brand, opts: Object.keys(MEREK).filter(k => !MEREK[k].j) }]),
      onOk: v => {
        if (!v.name) return 'Nama tagihan belum diisi.'; if (!v.amt) return 'Isi jumlah per bulan.';
        v.day = +v.day; const ym = today().slice(0, 7);
        if (b) { Object.assign(b, v); ['color', 'brand', 'corak'].forEach(k => { if (!v[k]) delete b[k]; }); }
        else { const n = { id: uid(), ...v, from: ym, paid: '' }; ['color', 'brand', 'corak'].forEach(k => { if (!v[k]) delete n[k]; }); if (jatuh(n, ym) < today()) n.from = shiftMonth(ym, 1); S.bills.push(n); buka.tagihan = n.id; }
        commit('Tagihan disimpan');
      },
      extra: b ? { label: 'Hapus tagihan', run: () => { S.bills = S.bills.filter(x => x !== b); commit(); toast('Tagihan dihapus', () => { S.bills.push(b); save(); render(); }); } } : null });
  }
  function payBill(id) {
    const b = bill(id), d = berikut(b);
    ask({ title: `Bayar ${b.name}?`, text: 'Ini hanya mencatat pembayaran di FinFree. Bayar tagihannya tetap lewat aplikasi bank Anda.', ok: 'Catat pembayaran', fields: [{ k: 'amt', label: 'Jumlah dibayar (Rp)', type: 'money', val: b.amt }, { k: 'wallet', label: 'Dari kartu', type: 'select', val: b.wallet, opts: S.wallets.map(w => [w.id, `${w.name} (${secret(bal(w))})`]) }],
      onOk: v => {
        if (!v.amt) return 'Isi jumlahnya.';
        const was = b.paid, t = { ...stamp(), type: 'out', amt: v.amt, disc: 0, cat: b.cat, wallet: v.wallet, to: null, note: b.name, date: today(), bill: b.id, billYm: d.ym };
        S.tx.push(t); b.paid = d.ym; if (!save()) return; render(); party(rp(v.amt), b.name + ' dibayar', 'bangga');
        toast('Pembayaran dicatat', () => { S.tx = S.tx.filter(x => x !== t); b.paid = was; save(); render(); });
      } });
  }

  /* Insight */
  let M = today().slice(0, 7), filter = { type: '', q: '' };
  const monthNav = () => `<div class="between" style="align-items:center;flex-wrap:nowrap"><button class="icbtn" data-act="month" data-n="-1" aria-label="Bulan sebelumnya">${ic('back')}</button><h2 aria-live="polite">${monthName(M)}</h2><button class="icbtn" data-act="month" data-n="1" aria-label="Bulan berikutnya" ${M >= today().slice(0, 7) ? 'disabled style="opacity:.4"' : ''}>${ic('next')}</button></div>`;
  const segNav = on => `<nav class="seg" aria-label="Insight"><a href="#/insight" ${on ? '' : 'aria-current="page"'}>Statistik</a><a href="#/riwayat" ${on ? 'aria-current="page"' : ''}>Riwayat</a></nav>`;
  function series() {
    const n = daysIn(M), now = M === today().slice(0, 7) ? D(today()).getDate() : n, a = Array(n).fill(0);
    ofMonth(M, 'out').forEach(t => { const i = D(t.date).getDate() - 1; a[i] = sen(a[i] + t.amt); });
    let c = 0; return { n, now, daily: a, cum: a.map(v => (c = sen(c + v))).slice(0, now) };
  }
  function chart() {
    const s = series(), W = 520, H = 220, L = 46, R = 12, T = 12, B = 26, peak = s.cum[s.cum.length - 1];
    const mag = Math.pow(10, Math.floor(Math.log10(peak || 1))), step = [.25, .5, 1, 2.5].map(k => k * mag).find(k => peak / k <= 4) || mag * 5, max = Math.ceil(peak / step) * step || 1;
    const x = d => L + (d - 1) / (s.n - 1) * (W - L - R), y = v => T + (1 - v / max) * (H - T - B);
    const pts = s.cum.map((v, i) => `${x(i + 1).toFixed(1)},${y(v).toFixed(1)}`);
    let grid = ''; for (let v = 0; v <= max + 1; v += step) grid += `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" stroke="var(--line)"/><text x="${L - 8}" y="${y(v) + 4}" text-anchor="end">${short(v)}</text>`;
    return `<p id="chartread" class="small muted" aria-live="polite">Sampai tanggal ${s.now}: ${rp(peak)}. Geser di grafik untuk melihat per hari.</p>
    <svg class="chart" id="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Pengeluaran kumulatif ${monthName(M)}, total ${rp(peak)}">${grid}${[1, 8, 15, 22, s.n].map(d => `<text x="${x(d)}" y="${H - 6}" text-anchor="middle">${d}</text>`).join('')}
      <polygon points="${x(1)},${y(0)} ${pts.join(' ')} ${x(s.now)},${y(0)}" fill="var(--bar)" opacity=".14"/><polyline points="${pts.join(' ')}" fill="none" stroke="var(--bar)" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/><line id="cross" y1="${T}" y2="${H - B}" stroke="var(--ink)" stroke-dasharray="3 3" visibility="hidden"/><circle id="dot" cx="${x(s.now)}" cy="${y(peak)}" r="5" fill="var(--ink)"/></svg>`;
  }
  /* Empat kategori terbesar sebagai cincin, dimulai dari jam 12 */
  const CINCIN = ['#5FDCF5', '#7C9BFF', '#FF7BA8', '#FFB868'];
  function cincin(by, out) {
    const a = by.slice(0, 4), K = r => 2 * Math.PI * r;
    return `<svg viewBox="0 0 260 260" role="img" aria-label="${a.map(([c, v]) => `${OUT[c]} ${Math.round(v / out * 100)}%`).join(', ')}">${a.map(([, v], i) => { const r = 118 - i * 24, p = v / out, x = 130 + r * Math.sin(-p * 2 * Math.PI), y = 130 - r * Math.cos(p * 2 * Math.PI); return `<circle cx="130" cy="130" r="${r}" class="alur"/><circle cx="130" cy="130" r="${r}" stroke="${CINCIN[i]}" stroke-dasharray="${K(r) * p} ${K(r)}" transform="translate(260 0) scale(-1 1) rotate(-90 130 130)"/><circle cx="${x}" cy="${y}" r="6" class="ujung"/>`; }).join('')}<text x="130" y="127" text-anchor="middle">bagian dari</text><text x="130" y="143" text-anchor="middle">pengeluaran</text></svg>
      <ul>${a.map(([c, v], i) => `<li><i style="background:${CINCIN[i]}"></i><b class="num">${Math.round(v / out * 100)}%</b> ${OUT[c]}</li>`).join('')}</ul>`;
  }
  function insight() {
    const outs = ofMonth(M, 'out'), out = sum(outs, t => t.amt), inn = sum(ofMonth(M, 'in'), t => t.amt), prevM = shiftMonth(M, -1), prevAll = ofMonth(prevM, 'out');
    const cur = M === today().slice(0, 7), day = cur ? D(today()).getDate() : daysIn(M);
    const prev = sum(prevAll.filter(t => D(t.date).getDate() <= day), t => t.amt), disc = outs.filter(t => t.disc);
    const by = Object.keys(OUT).map(c => [c, sum(outs.filter(t => (OUT[t.cat] ? t.cat : 'lain') === c), t => t.amt)]).filter(x => x[1]).sort((a, b) => b[1] - a[1]);
    const s = series(), worst = s.daily.indexOf(Math.max(...s.daily));
    const cmp = !prevAll.length ? `Belum ada catatan ${monthName(prevM)} untuk dibandingkan` : out === prev ? 'Sama dengan bulan lalu di tanggal yang sama' : `${rp(Math.abs(out - prev))} lebih ${out > prev ? 'banyak' : 'sedikit'} dari bulan lalu di tanggal yang sama`;
    return `<main>${top('Insight', '', segNav(0) + monthNav())}
      <div class="kpis"><div>Keluar<span class="num">${secret(out)}</span></div><div>Masuk<span class="num good">${secret(inn)}</span></div><div class="key">Selisih<span class="num ${inn < out ? 'warn' : ''}">${secret(inn - out)}</span></div></div>
      ${!outs.length ? `<section class="card">${empty('ngantuk', `Tidak ada pengeluaran tercatat di ${monthName(M)}.`, cur ? '<a class="btn primary" href="#/catat">Catat transaksi</a>' : '')}</section>` : `
      <section class="cincin"><div><p class="small">Total keluar ${monthName(M)}</p><p class="num lead">${besar(out)}</p></div>${cincin(by, out)}</section>
      <section class="card"><h2>${cmp}</h2>${chart()}</section>
      <section class="card"><h2 style="margin-bottom:6px">Ke mana uangnya pergi?</h2><ul>${by.map(([c, v]) => `<li class="meter">${petakKat('out', c)}<span><span class="between"><b>${OUT[c]}</b><span class="num">${secret(v)}</span></span><span class="bar" style="display:block"><i style="width:${pct(v, by[0][1])}%"></i></span><small class="muted">${Math.round(v / out * 100)}% dari pengeluaran</small></span></li>`).join('')}</ul></section>
      <div class="kpis" style="grid-template-columns:1fr 1fr"><div>Rata-rata per hari<span class="num">${secret(out / day)}</span><span class="muted">selama ${day} hari</span></div><div>Hari terboros<span class="num">${secret(s.daily[worst])}</span><span class="muted">tanggal ${worst + 1}</span></div></div>
      ${inn ? `<section class="card"><h2>${Math.round(out / inn * 100)}% uang masuk sudah terpakai</h2><div class="bar ${out > inn ? 'over' : ''}"><i style="width:${pct(out, inn)}%"></i><u style="left:calc(${pct(day, daysIn(M))}% - 2px)"></u></div><p class="small muted">${secret(out)} dari ${secret(inn)}. ${cur ? 'Garis tegak menandai hari ini.' : ''}</p></section>` : ''}`}
      ${kekayaan()}${enamBulan()}
      ${disc.length ? `<a class="voucher" href="#/voucher"><p>Hemat dari ${disc.length} voucher</p><span class="num">${secret(sum(disc, t => t.disc))}</span><p class="small">Beneran hemat atau malah tambah belanja?</p>${cat('bangga')}</a>` : ''}
      <a class="card between menu1" href="#/laporan"><span class="tile garis" style="--c:#4C6E52">${ic('laporan')}</span><span><b>Buat laporan</b><br><span class="small muted">PDF, Excel, atau CSV</span></span>${ic('next')}</a></main>`;
  }
  function kekayaan() {
    const a = [['Saldo semua dompet', sum(S.wallets, bal)], ['Tabungan', sum(S.goals, g => saved(g.id))], ['Piutang', totalUtang('piutang')], ['Reimburse', totalReim()], ['Hutang', -totalUtang('hutang')]].filter((x, i) => !i || x[1]);
    return `<section class="card"><h2>Kekayaan bersih saat ini</h2><p class="num lead" style="margin:4px 0">${besar(sum(a, x => x[1]))}</p>${a.length > 1 ? `<dl class="ringkas">${a.map(([n, v]) => `<div><dt>${n}</dt><dd class="num">${secret(v)}</dd></div>`).join('')}</dl>` : '<p class="small muted">Tabungan, piutang, dan hutang ikut dihitung kalau sudah dicatat.</p>'}</section>`;
  }
  function enamBulan() {
    const a = Array.from({ length: 6 }, (_, i) => shiftMonth(M, -i)).map(ym => ({ ym, k: sum(ofMonth(ym, 'out'), t => t.amt), m: sum(ofMonth(ym, 'in'), t => t.amt) })).filter(x => x.k || x.m), max = Math.max(...a.map(x => Math.max(x.k, x.m))); if (a.length < 2) return '';
    return `<section class="card"><h2>Enam bulan terakhir</h2><ul class="bulanan">${a.map(x => `<li><div class="between"><b>${monthName(x.ym)}</b><span class="num small ${x.m < x.k ? 'warn' : 'good'}">${x.m < x.k ? 'Tekor ' : 'Sisa '}${secret(Math.abs(sen(x.m - x.k)))}</span></div>${[['Masuk', x.m, 'masuk'], ['Keluar', x.k, '']].map(([n, v, c]) => `<div class="bb"><small>${n}</small><span class="bar ${c}">${v && !S.hide ? `<i style="width:${pct(v, max)}%"></i>` : ''}</span><small class="num">${S.hide ? '••••' : short(v)}</small></div>`).join('')}</li>`).join('')}</ul></section>`;
  }
  function historyList() {
    const q = filter.q.toLowerCase(), semua = !!q, list = sorted(semua ? S.tx : ofMonth(M)).filter(t => (!filter.type || t.type === filter.type || (filter.type === 'move' && ['save', 'take'].includes(t.type)) || (filter.type === 'utang' && t.utang)) && (!q || (meta(t).name + ' ' + meta(t).sub + ' ' + ((t.type === 'in' ? IN : OUT)[t.cat] || '')).toLowerCase().includes(q)));
    if (!list.length) return empty('ngantuk', semua || ofMonth(M).length ? 'Tidak ada transaksi yang cocok dengan pencarian ini.' : `Belum ada transaksi di ${monthName(M)}.`, semua || ofMonth(M).length ? '<button class="btn" data-act="clearq">Hapus filter</button>' : '<a class="btn primary" href="#/catat">Catat transaksi</a>');
    const ringkas = semua ? `<p class="small muted" style="margin-top:12px" role="status">${list.length} hasil di semua bulan${S.hide ? '' : [['Keluar', 'out'], ['Masuk', 'in']].map(([n, k]) => [n, sum(list.filter(t => t.type === k), t => t.amt)]).filter(x => x[1]).map(([n, x]) => `. ${n} ${rp(x)}`).join('')}${list.length > 200 ? '. Ditampilkan 200 terbaru' : ''}.</p>` : ''; if (list.length > 200) list.length = 200;
    return ringkas + [...new Set(list.map(t => t.date))].map(d => { const a = list.filter(t => t.date === d), i = sum(a.filter(t => t.type === 'in'), t => t.amt), o = sum(a.filter(t => t.type === 'out'), t => t.amt);
      return `<div class="dayhead"><h3 style="font:600 .875rem var(--body)">${dayName(d)}</h3><span>${S.hide ? '' : [i && '+' + rp(i), o && '-' + rp(o)].filter(Boolean).join('  ')}</span></div><ul>${a.map(t => txRow(t)).join('')}</ul>`; }).join('');
  }
  function history_() {
    return `<main>${top('Insight', '', segNav(1) + monthNav())}<section class="card"><input class="search" id="q" type="search" aria-label="Cari transaksi" placeholder="Cari di semua bulan" value="${esc(filter.q)}">
      <div class="chips" style="margin-top:10px" role="group" aria-label="Jenis">${[['', 'Semua'], ['out', 'Pengeluaran'], ['in', 'Pemasukan'], ['move', 'Pindah & nabung'], ['utang', 'Hutang piutang']].map(([k, n]) => `<button class="chip" data-act="ftype" data-v="${k}" aria-pressed="${filter.type === k}">${n}</button>`).join('')}</div><div id="hist">${historyList()}</div></section></main>`;
  }
  function voucher() {
    const all = S.tx.filter(t => t.type === 'out'), v = sorted(all.filter(t => t.disc)), paid = sum(v, t => t.amt), cut = sum(v, t => t.disc);
    if (!v.length) return `<main>${top('Hemat voucher', '#/insight')}<section class="card">${empty('ngantuk', 'Belum ada belanja dengan voucher. Isi kolom "Hemat voucher" saat mencatat.', '<a class="btn primary" href="#/catat">Catat belanja</a>')}</section></main>`;
    // bandingkan dalam kategori yang sama saja
    const cats = [...new Set(v.map(t => t.cat))], plain = all.filter(t => !t.disc && cats.includes(t.cat)), enough = v.length >= 3 && plain.length >= 3;
    const a = paid / v.length, b = plain.length ? sum(plain, t => t.amt) / plain.length : 0, ok = a <= b;
    const head = !enough ? 'Belum cukup data untuk menilai' : ok ? 'Beneran hemat' : 'Potongannya ada, tapi belanjanya membesar';
    return `<main>${top('Hemat voucher', '#/insight')}<section class="voucher"><p>Total potongan dari ${v.length} voucher</p><span class="num">${secret(cut)}</span><p class="small">${secret(paid + cut)} jadi ${secret(paid)}</p>${cat(enough && !ok ? 'cemas' : 'bangga')}</section>
      <section class="card"><h2>${head}</h2>${enough ? `<p class="small muted" style="margin:6px 0 12px">Rata-rata sekali belanja di kategori yang sama:</p>${[['Pakai voucher', a], ['Tanpa voucher', b]].map(([n, x]) => `<div class="between"><span>${n}</span><span class="num">${secret(x)}</span></div><div class="bar"><i style="width:${pct(x, Math.max(a, b))}%"></i></div>`).join('')}` : '<p class="muted small" style="margin-top:6px">FinFree membandingkan setelah ada minimal 3 belanja dengan voucher dan 3 tanpa voucher di kategori yang sama.</p>'}</section>
      <section class="card"><h2>Belanja pakai voucher</h2><ul>${v.map(t => txRow(t, true)).join('')}</ul></section></main>`;
  }
  function streakPage() {
    const s = streak(), ym = today().slice(0, 7), lead = (D(ym + '-01').getDay() + 6) % 7;
    return `<main>${top('Streak mencatat', '#/')}<div class="streak"><span class="num">${s.n} hari beruntun</span><p>${s.now ? 'Catatan hari ini masuk. Si meong senang!' : 'Hari ini belum ada catatan.'}</p>${cat(s.now ? 'bangga' : 'ngantuk')}</div>
      <div class="kpis"><div>Rekor<span class="num">${s.best} hari</span></div><div>Total aktif<span class="num">${s.total} hari</span></div></div>
      <section class="card"><h2 style="margin-bottom:12px">${monthName(ym)}</h2><div style="display:grid;grid-template-columns:repeat(7,1fr);gap:6px;text-align:center">${'<span></span>'.repeat(lead)}${Array.from({ length: daysIn(ym) }, (_, i) => { const d = `${ym}-${String(i + 1).padStart(2, '0')}`, on = s.set.has(d); return `<span style="border-radius:12px;padding:8px 0;${on ? 'background:var(--utama);color:var(--on-utama);font-weight:700' : ''}" ${on ? `aria-label="${i + 1}, tercatat"` : ''}>${i + 1}</span>`; }).join('')}</div><p class="small muted" style="margin-top:12px">Dihitung dari hari Anda mencatat, bukan tanggal transaksinya.</p></section></main>`;
  }
  const baris = (h, i, n, k) => `<a href="${h}"><span class="tile">${ic(i)}</span><span><b>${n}</b><small>${k}</small></span>${ic('next')}</a>`;
  const avatar = () => S.profil.foto ? `<img src="${S.profil.foto}" alt="">` : esc((S.name || 'F')[0].toUpperCase());
  /* Si meong: pose dan suara */
  const pilihan = (act, isi, pakai, nama) => `<div class="chips wrap" role="group" aria-label="${nama}">${isi.map(([k, n]) => `<button class="chip" data-act="${act}" data-v="${k}" aria-pressed="${pakai === k}">${n}</button>`).join('')}</div>`;
  const pilihHuruf = () => { Object.keys(HURUF).forEach(muatHuruf); return `<section class="card stack"><h2>Huruf</h2><div class="phuruf" role="group" aria-label="Pilih huruf">${Object.entries(HURUF).map(([k, [n, f, ket]]) => `<button type="button" data-act="huruf" data-v="${k}" aria-pressed="${S.huruf === k}" style="font-family:${f ? `'${f}',` : ''}system-ui,sans-serif"><b>${n}</b><span class="contoh">Rp 1.250.000</span><small>${ket}</small></button>`).join('')}</div></section>`; };
  const siMeong = () => `<section class="card stack"><h2>Si meong dan suara</h2><div class="panggung">${cat(S.pose || 'senang', !S.pose)}</div>
      <div><p class="flabel" style="margin-bottom:8px">Pilih si meong</p><div class="pkucing" role="group" aria-label="Pilih kucing">${Object.entries(Kucing.JENIS).map(([k, n]) => `<button type="button" data-act="kucing" data-v="${k}" aria-pressed="${S.kucing === k}"><img src="kucing/${k}.webp" alt="" loading="lazy">${n}</button>`).join('')}</div></div>
      <div><p class="flabel" style="margin-bottom:8px">Gerakan di beranda</p>${pilihan('pose', [['', 'Berganti sendiri'], ...Object.entries(POSE)], S.pose, 'Gerakan di beranda')}</div>
      <div><p class="flabel" style="margin-bottom:8px">Suara saat si meong diketuk</p>${pilihan('meong', [...Object.entries(Suara.KUCING), ['', 'Tanpa suara']], S.meong, 'Suara kucing')}</div>
      <div><p class="flabel" style="margin-bottom:8px">Bunyi saat transaksi tersimpan</p>${pilihan('bunyi', [...Object.entries(Suara.CATAT), ['', 'Tanpa bunyi']], S.bunyi, 'Bunyi transaksi')}</div><p class="small muted">Ketuk pilihannya untuk mendengar. Kerasnya mengikuti volume media HP.</p></section>`;
  /* Profil: di perangkat ini, dan di HP lain kalau Catatan bersama aktif */
  function profilPage() {
    const p = S.profil, awal = S.tx.map(t => t.at).sort()[0], isi = (k, label, lain) => `<div class="field"><label for="p-${k}">${label}</label><input id="p-${k}" maxlength="${ISI_PROFIL[k]}" value="${esc(p[k] || '')}" ${lain}></div>`;
    return `<main>${top('Profil', '#/')}<section class="card fprofil"><button class="foto" data-act="foto" aria-label="${p.foto ? 'Ganti foto profil' : 'Pilih foto profil'}">${avatar()}<u>${ic('kamera')}</u></button><div><b>${esc(p.lengkap || S.name || 'Belum ada nama')}</b><p class="small muted">${awal ? `Mencatat sejak ${D(awal).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}, ${S.tx.length} transaksi` : 'Belum ada transaksi'}</p></div>
      <div class="row"><button class="btn" data-act="foto">${p.foto ? 'Ganti foto' : 'Pilih foto'}</button>${p.foto ? '<button class="btn" data-act="hapusfoto">Hapus foto</button>' : ''}</div></section>
      <form id="fprofil" class="card stack" novalidate><h2>Data diri</h2><div class="field"><label for="p-name">Nama panggilan</label><input id="p-name" maxlength="30" autocomplete="given-name" placeholder="Nama Anda" value="${esc(S.name)}"></div>
      ${isi('lengkap', 'Nama lengkap (opsional)', 'autocomplete="name"')}${isi('email', 'Email (opsional)', 'type="email" inputmode="email" autocomplete="email" placeholder="email@contoh.com"')}${isi('hp', 'Nomor HP (opsional)', 'type="tel" inputmode="tel" autocomplete="tel"')}${isi('lahir', 'Tanggal lahir (opsional)', `type="date" max="${today()}"`)}${isi('kerja', 'Pekerjaan (opsional)', 'autocomplete="organization-title"')}${isi('kota', 'Kota (opsional)', 'autocomplete="address-level2"')}
      <p class="err" role="alert"></p><button class="btn primary wide">Simpan profil</button><p class="small muted">${S.sync ? 'Data ini ikut Catatan bersama, jadi sama di semua HP yang tersambung. Isinya dikunci sebelum dikirim.' : `Data ini hanya disimpan di ${BR ? 'HP' : 'browser'} ini dan di berkas cadangan Anda.`} Nama lengkap dipakai di laporan.</p></form></main>`;
  }
  function simpanProfil(f) {
    const v = {}; Object.keys(ISI_PROFIL).forEach(k => { v[k] = $('#p-' + k).value.trim(); }); const salah = (k, m) => { f.querySelector('.err').textContent = m; $('#p-' + k).focus(); };
    if (v.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email)) return salah('email', 'Email belum lengkap. Contohnya email@contoh.com.');
    if (v.hp && !/^\+?[\d\s-]{8,20}$/.test(v.hp)) return salah('hp', 'Nomor HP hanya berisi angka, minimal 8 digit.');
    if (v.lahir && v.lahir > today()) return salah('lahir', 'Tanggal lahir tidak boleh di masa depan.');
    S.name = $('#p-name').value.trim(); S.profil = rapiProfil({ ...v, foto: S.profil.foto }); commit('Profil disimpan');
  }
  async function pakaiFoto(file) {
    try {
      const url = URL.createObjectURL(file), img = new Image(); await new Promise((ok, no) => { img.onload = ok; img.onerror = no; img.src = url; });
      const c = document.createElement('canvas'), n = Math.min(img.naturalWidth, img.naturalHeight); c.width = c.height = 320; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 320, 320); g.imageSmoothingQuality = 'high';
      g.drawImage(img, (img.naturalWidth - n) / 2, (img.naturalHeight - n) / 2, n, n, 0, 0, 320, 320); URL.revokeObjectURL(url); S.profil = rapiProfil({ ...S.profil, foto: c.toDataURL('image/jpeg', .86) }); commit('Foto profil diganti');
    } catch (e) { toast('File ini tidak bisa dibuka sebagai gambar. Pakai foto JPG atau PNG.'); }
  }
  function setelan() {
    return `<main>${top('Setelan', '#/')}
      <nav class="card menu" aria-label="Menu setelan">${baris('#/kategori', 'petak', 'Kategori dan ikon', 'Ganti nama, ikon, warna, atau buat baru')}${baris('#/laporan', 'laporan', 'Laporan', 'Simpan sebagai PDF, Excel, atau CSV')}${baris('#/notif', 'bell', 'Catat dari notifikasi', NOTIF ? 'Izin dan pilihan aplikasi' : 'Izin, cara memasang, dan tempel teks')}${baris('#/bersama', 'dua', 'Catatan bersama', S.sync ? 'Aktif di HP ini' : 'Satu catatan untuk dua HP')}${baris('#/panduan', 'buku', 'Panduan dua HP', 'Cara membuat database, langkah demi langkah')}</nav>
      ${pilihHuruf()}<section class="card stack"><h2 class="hi">${i3('nuansa')}Nuansa</h2><div class="nuansa" role="group" aria-label="Nuansa warna">${Object.entries(NUANSA).map(([k, n]) => `<button data-act="nuansa" data-v="${k}" aria-pressed="${S.nuansa === k}"><i data-nuansa="${k}"></i>${n}</button>`).join('')}</div>
      <div><p class="flabel" style="margin-bottom:6px">Tampilan</p><div class="seg" role="group" aria-label="Tampilan">${[['auto', 'Ikut perangkat'], ['light', 'Terang'], ['dark', 'Gelap']].map(([k, n]) => `<button data-act="theme" data-v="${k}" aria-pressed="${S.theme === k}">${n}</button>`).join('')}</div></div></section>
      <section class="card"><button class="saklar" role="switch" aria-checked="${!!S.pin}" data-act="pin">${i3('kunci')}<span><b>Kunci PIN</b><small>Diminta saat FinFree dibuka</small></span><i></i></button>
      <button class="saklar" role="switch" aria-checked="${S.hide}" data-act="sembunyi">${i3('cash')}<span><b>Sembunyikan saldo</b><small>Nominal diganti titik di layar utama</small></span><i></i></button></section>
      ${kartuIngat()}${siMeong()}
      <section class="card stack"><div><h2>Cadangan data</h2><p class="small muted" style="margin-top:6px">${BR ? 'Catatan hanya ada di HP ini. Menghapus aplikasi ikut menghapusnya' : 'Catatan hanya ada di browser ini. Menghapus data browser ikut menghapusnya'}, jadi unduh cadangan secara berkala.</p></div><div class="row"><button class="btn primary" data-act="backup">Unduh cadangan</button><button class="btn" data-act="restore">Pulihkan</button></div></section>
      ${BR && BR.version ? `<section class="card stack" style="gap:12px"><div><h2>Pembaruan</h2><p class="small muted" style="margin-top:6px">Versi terpasang: <b>${esc(BR.version())}</b>. Tombol ini membuka halaman unduhan di browser. Kalau nomor di sana lebih baru, unduh ${NOTIF ? 'finfree-notifikasi.apk' : 'finfree.apk'} lalu ketuk Perbarui. Jangan hapus aplikasi ini, supaya catatan tetap ada.</p></div><button class="btn primary" data-act="update">Cek pembaruan</button></section>` : ''}
      <section class="card stack"><h2>Privasi</h2><p class="small muted">${BR ? 'Internet hanya dipakai untuk Catatan bersama, dan hanya ke Firebase. Isinya dikunci di HP ini sebelum dikirim. Tanpa Catatan bersama, tidak ada data yang keluar. ' + (NOTIF ? 'Struk dan notifikasi' : 'Struk') + ' dibaca di HP ini, dan foto struk tidak disimpan. FinFree tidak bisa membaca daftar kontak; hanya kontak yang Anda pilih yang masuk ke catatan. Mikrofon hanya menyala selama Anda menekan Bicara, dan suaranya diolah pengenal suara bawaan HP yang bisa memakai internet sendiri.' : 'Struk dibaca di perangkat ini dan fotonya tidak disimpan. Mesin pembacanya diunduh dari internet saat pertama dipakai. Fitur bicara memakai layanan pengenal suara bawaan browser, yang bisa mengirim rekaman ke server pembuat browser.'}</p><button class="btn danger" data-act="wipe">Hapus semua data</button></section>
      <p class="small muted">Logo adalah milik pemegang mereknya dan hanya dipakai untuk menandai kartu dan tagihan Anda. FinFree tidak terafiliasi dengan bank atau layanan mana pun. Berkas logo: idn-finlogos (CC BY-NC 4.0) dan Simple Icons (CC0). Ikon garis: Lucide (ISC). Suara kucing: AntumDeluge, Kerzoven, dan IgnasD di OpenGameArt (CC0).</p></main>`;
  }

  /* ---------- Laporan ---------- */
  let L = { p: 'ini', w: '', dari: '', sampai: '' }, membuat = false;
  function rentang() {
    const t = today(), ym = t.slice(0, 7), lalu = shiftMonth(ym, -1), awal = S.tx.map(x => x.date).sort()[0] || t;
    return { ini: [ym + '-01', t], lalu: [lalu + '-01', `${lalu}-${daysIn(lalu)}`], tahun: [t.slice(0, 4) + '-01-01', t], semua: [awal, t], sendiri: [L.dari || ym + '-01', L.sampai || t] }[L.p];
  }
  const isiLaporan = () => { const [dari, sampai] = rentang(); return Laporan.susun(S, { dari, sampai, dompet: wal(L.w) ? L.w : '', OUT, IN, KINDS, dibuat: today() }); };
  function laporanPage() {
    const [dari, sampai] = rentang(), salah = dari > sampai, d = salah ? null : isiLaporan();
    return `<main>${top('Laporan', '#/insight', `<div><p class="small">Pilih periode, lalu simpan dalam format yang Anda perlukan.</p></div>${cat('kacamata')}`)}
      <section class="card stack"><div><p class="flabel" style="margin-bottom:8px">Periode</p>${pilihan('periode', [['ini', 'Bulan ini'], ['lalu', 'Bulan lalu'], ['tahun', 'Tahun ini'], ['semua', 'Semua'], ['sendiri', 'Atur sendiri']], L.p, 'Periode')}</div>
      ${L.p === 'sendiri' ? `<div class="row"><div class="field" style="flex:1 1 140px"><label for="l-dari">Dari tanggal</label><input type="date" id="l-dari" data-l="dari" max="${today()}" value="${dari}"></div><div class="field" style="flex:1 1 140px"><label for="l-sampai">Sampai tanggal</label><input type="date" id="l-sampai" data-l="sampai" max="${today()}" value="${sampai}"></div></div>` : ''}
      <div class="field"><label for="l-w">Dompet</label><select id="l-w" data-l="w"><option value="">Semua dompet</option>${S.wallets.map(w => `<option value="${w.id}" ${w.id === L.w ? 'selected' : ''}>${esc(w.name)}</option>`).join('')}</select></div></section>
      ${salah ? '<section class="card"><p class="warn" role="alert"><b>Tanggal awal lebih baru dari tanggal akhir.</b> Tukar keduanya.</p></section>' : `<section class="card"><h2>${d.periode}</h2><dl class="ringkas">${[['Saldo awal', d.total.awal], ['Pemasukan', d.total.masuk], ['Pengeluaran', -d.total.keluar], ...(L.w ? [['Pindah saldo', d.total.pindah]] : []), ['Tabungan', d.total.tabung], ['Saldo akhir', d.total.akhir]].map(([n, v]) => `<div><dt>${n}</dt><dd class="num">${secret(v)}</dd></div>`).join('')}</dl><p class="small muted">${d.tx.length ? d.tx.length + ' transaksi ikut dalam laporan.' : 'Tidak ada transaksi di periode ini. Pilih periode lain.'}${S.hide ? ' Nominal di berkas tetap ditulis lengkap.' : ''}</p></section>
      <section class="unduh" aria-label="Simpan laporan">${[['pdf', 'PDF', 'Rapi untuk dicetak atau dikirim'], ['xlsx', 'Excel', 'Empat lembar dengan rumus total'], ['csv', 'CSV', 'Data mentah untuk aplikasi lain']].map(([k, n, x]) => `<button class="card" data-act="laporan" data-v="${k}" ${d.tx.length ? '' : 'disabled'}><span class="jenis" data-j="${k}">${k.toUpperCase()}</span><span><b>Simpan ${n}</b><small>${x}</small></span></button>`).join('')}</section>`}</main>`;
  }
  // ikon aplikasi sebagai JPEG di atas warna kepala laporan
  const logoLaporan = () => new Promise(ok => { const i = new Image(); i.onerror = () => ok(null); i.onload = () => { try { const c = document.createElement('canvas'); c.width = c.height = 192; const g = c.getContext('2d'); g.fillStyle = '#2B3219'; g.fillRect(0, 0, 192, 192); g.drawImage(i, 0, 0, 192, 192); ok({ data: Uint8Array.from(atob(c.toDataURL('image/jpeg', .92).split(',')[1]), x => x.charCodeAt(0)), w: 192, h: 192 }); } catch (e) { ok(null); } }; i.src = 'icon-192.png'; });
  async function buatLaporan(j) {
    if (membuat) return; membuat = true;
    try {
      const d = isiLaporan(), nama = `laporan-finfree-${d.dari}-sampai-${d.sampai}.${j}`;
      if (j === 'csv') download(nama, Laporan.csv(d), 'text/csv;charset=utf-8'); else unduhBita(nama, j === 'pdf' ? Laporan.pdf(d, await logoLaporan()) : Laporan.xlsx(d), j === 'pdf' ? 'application/pdf' : 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      BR || toast('Laporan diunduh');
    } catch (e) { toast('Laporan gagal dibuat. Coba periode yang lebih pendek.'); } finally { membuat = false; }
  }

  /* ---------- Panduan dua HP ---------- */
  const ATURAN = `{
  "rules": {
    ".read": false,
    ".write": false,
    "r": {
      "\$ruang": {
        ".read": "\$ruang.length === 64",
        ".write": "\$ruang.length === 64",
        "\$butir": { ".validate": "newData.isString() && \$butir.length === 40 && newData.val().length < 8000" }
      }
    }
  }
}`;
  function panduanPage() {
    const langkah = (n, j, isi) => `<section class="card langkah"><b class="num">${n}</b><div><h2>${j}</h2>${isi}</div></section>`;
    return `<main>${top('Panduan dua HP', '#/setelan', `<div><p class="small">Satu catatan untuk dua HP atau dua akun, tersimpan di database milik Anda sendiri. Kira-kira 10 menit, cukup sekali, dan bisa dari HP atau laptop.</p></div>${cat('kacamata')}`)}
      ${langkah(1, 'Buat proyek Firebase', `<p>Buka Firebase dan masuk dengan akun Google Anda. Ketuk <b>Create a project</b>, beri nama bebas, misalnya <b>catatan-rumah</b>. Google Analytics boleh dimatikan.</p>${BR ? '<button class="btn primary" data-act="firebase">Buka Firebase</button>' : '<a class="btn primary" href="https://console.firebase.google.com/" target="_blank" rel="noopener">Buka Firebase</a>'}`)}
      ${langkah(2, 'Buat database', '<p>Di menu Firebase, cari <b>Realtime Database</b> (di dalam kelompok <b>Databases & Storage</b> atau <b>Build</b>). Jangan tertukar dengan Firestore. Ketuk <b>Create Database</b>, pilih lokasi <b>Singapore</b>, lalu <b>Start in locked mode</b> dan <b>Enable</b>.</p>')}
      ${langkah(3, 'Pasang aturan', `<p>Buka tab <b>Rules</b>. Hapus semua isinya, tempel aturan ini, lalu ketuk <b>Publish</b>. Aturan ini hanya membuka ruang dengan alamat acak 64 huruf, dan isinya sudah dikunci sebelum dikirim.</p><textarea id="aturan" class="kode kecil" readonly rows="6" aria-label="Aturan Firebase">${esc(ATURAN)}</textarea><button class="btn primary" data-act="salinaturan">${ic('salin')}Salin aturan</button>`)}
      ${langkah(4, 'Salin alamat database', '<p>Kembali ke tab <b>Data</b>. Di atas tabel ada alamat yang diawali <b>https://</b> dan diakhiri <b>firebasedatabase.app</b>. Salin alamat itu.</p>')}
      ${langkah(5, 'Sambungkan HP pertama', '<p>Di HP yang catatannya paling lengkap, buka <b>Catatan bersama</b>, tempel alamatnya di bagian <b>Buat catatan bersama</b>, lalu ketuk <b>Buat dan sambungkan</b>.</p><a class="btn primary" href="#/bersama">Buka Catatan bersama</a>')}
      ${langkah(6, 'Sambungkan HP kedua', '<p>Di HP pertama ketuk <b>Tampilkan kode</b> lalu <b>Salin kode</b>. Kirim ke HP kedua lewat chat pribadi. Di HP kedua, buka <b>Catatan bersama</b> dan tempel di <b>Gabung dengan kode</b>. Akun Google di kedua HP boleh berbeda.</p>')}
      <section class="card stack"><h2>Yang perlu diketahui</h2><p>Kode undangan sama dengan kunci rumah: siapa pun yang memegangnya bisa membaca dan mengubah catatan. Hapus pesannya setelah dipakai.</p><p>Paket gratis Firebase (Spark) tidak meminta kartu kredit. Pakai versi FinFree yang sama di kedua HP supaya semuanya ikut terbaca. Untuk memastikan isinya sama, bandingkan <b>Tanda kecocokan</b> di halaman Catatan bersama.</p><p><b>Muncul "Ditolak oleh Firebase"?</b> Ulangi langkah 3 dan pastikan <b>Publish</b> sudah ditekan.</p><p><b>"Alamat database tidak ditemukan"?</b> Salin ulang dari langkah 4, bukan dari alamat di kolom browser.</p></section></main>`;
  }
  function salin(id, beres) { const t = $('#' + id); t.focus(); t.select(); const cara = () => { try { return document.execCommand('copy'); } catch (e) { return false; } }, beri = ok => toast(ok ? beres : 'Tekan lama teksnya untuk menyalin.'); if (navigator.clipboard) navigator.clipboard.writeText(t.value).then(() => beri(true), () => beri(cara())); else beri(cara()); }


  /* ---------- Catatan bersama ---------- */
  function cekButir(j, v) { // isi dari HP lain diperiksa seperti cadangan
    const num = n => typeof n === 'number' && isFinite(n), str = s => typeof s === 'string', id = s => str(s) && /^[\w-]+$/.test(s), day = s => str(s) && /^\d{4}-\d\d-\d\d$/.test(s), ym = s => str(s) && /^\d{4}-\d\d$/.test(s);
    if (j === 'u') return POLA_KAT.test(v[0]) && num(v[1]);
    if (j === 'k') return okKat(v); if (j === 'h') return okUtang(v); if (j === 'r') return okRutin(v);
    if (j === 'p') return v[1] && rapiProfil({ [v[0]]: v[1] })[v[0]] === v[1];
    if (j === 's') { const [k, x] = v, d = { theme: { auto: 1, light: 1, dark: 1 }, nuansa: NUANSA, kucing: Kucing.JENIS, huruf: HURUF, pose: POSE, bunyi: Suara.CATAT, meong: Suara.KUCING }[k]; return str(x) && (k === 'name' ? x.length <= 30 : k === 'dismiss' ? day(x) : Object.prototype.hasOwnProperty.call(d, x) || (x === '' && ['pose', 'bunyi', 'meong'].includes(k))); }
    if (!v || typeof v !== 'object' || !id(v.id) || (v.color !== undefined && !str(v.color))) return false;
    if (j === 'w') return str(v.name) && !!KINDS[v.kind] && num(v.init);
    if (j === 'g') return str(v.name) && num(v.target) && (v.tempo === undefined || day(v.tempo));
    if (j === 'b') return str(v.name) && v.amt > 0 && str(v.cat) && POLA_KAT.test(v.cat) && v.day >= 1 && v.day <= 31 && ym(v.from) && (v.paid === '' || ym(v.paid)) && id(v.wallet);
    return ['out', 'in', 'move', 'save', 'take', 'lepas', 'terima'].includes(v.type) && (!['lepas', 'terima'].includes(v.type) || id(v.utang)) && num(v.amt) && day(v.date) && day(v.at) && str(v.note) && id(v.wallet) && (v.type !== 'move' || id(v.to)) && (!['save', 'take'].includes(v.type) || id(v.goal)) && (v.rutin === undefined || id(v.rutin)) && (v.patungan === undefined || num(v.patungan)) && (v.reim === undefined || num(v.reim)) && (v.klaim === undefined || id(v.klaim)) && (v.cat == null || /^\w*$/.test(v.cat)) && (v.time == null || /^[\d:.]*$/.test(v.time)) && (v.ikon == null || (str(v.ikon) && POLA_IKON.test(v.ikon)));
  }
  let tundaGambar = 0;
  const sedangIsi = () => F || $('#dlg').open || document.activeElement && document.activeElement.closest('#fprofil, #ikut, #buatsama');
  // jangan mengganggu orang yang sedang mengisi formulir atau dialog
  const gambarNanti = () => { clearTimeout(tundaGambar); if (sedangIsi()) tundaGambar = setTimeout(gambarNanti, 1500); else { const y = scrollY; render(); scrollTo(0, y); } };
  const bersama = Sinkron.mesin({
    ambil: () => S, cek: cekButir,
    simpan() { Object.values(S.apps).forEach(a => { if (!wal(a.wallet)) a.wallet = S.wallets[0].id; }); tulis(); },
    berubah() { theme(); rutinSekarang(); gambarNanti(); },
    status() { const el = $('#sync-st'), c = $('#sync-cap'); if (el) el.innerHTML = statusBersama(); if (c) c.innerHTML = cocokBersama(); }
  });
  function cocokBersama() {
    if (!S.sync) return ''; if (bersama.status !== 'nyala' || Object.keys(S.sync.kirim).length) return '<p class="small muted">Tandanya muncul setelah semua perubahan terkirim.</p>';
    return `<p class="tanda num">${Sinkron.tanda(S)}</p><p class="small muted">${S.wallets.length} kartu, ${S.tx.length} transaksi, ${S.bills.length} tagihan, ${S.utang.length} hutang piutang, ${S.rutin.length} transaksi rutin, ${S.goals.length} target.</p>`;
  }
  function statusBersama() {
    const n = S.sync ? Object.keys(S.sync.kirim).length : 0;
    return ({ nyala: ['good', n ? 'Mengirim perubahan...' : 'Tersambung. Semua perubahan sudah terkirim.'], menyambung: ['muted', 'Menyambungkan...'], putus: ['warn', `Belum tersambung. ${n ? n + ' perubahan menunggu dikirim, ' : ''}Anda tetap bisa mencatat.`.replace(', Anda', ', dan Anda')], ditolak: ['warn', 'Ditolak oleh Firebase. Periksa aturan (Rules) di Realtime Database.'], mati: ['muted', 'Berhenti sementara.'] }[bersama.status] || ['', '']).map((x, i) => i ? x + '</span>' : `<span class="${x}">`).join('');
  }
  let lihatKode = false;
  function bersamaPage() {
    const back = S.wallets.length ? '#/setelan' : '#/', bantu = '<a class="card between menu1" href="#/panduan"><span class="tile">' + ic('buku') + '</span><span><b>Belum punya database?</b><br><span class="small muted">Ikuti panduannya langkah demi langkah</span></span>' + ic('next') + '</a>';
    if (S.sync) return `<main>${top('Catatan bersama', back)}<section class="card stack"><div><h2>Status</h2><p id="sync-st" role="status" style="margin-top:6px">${statusBersama()}</p></div><button class="btn" data-act="samakan">Samakan sekarang</button></section>
      <section class="card stack"><div><h2>Tanda kecocokan</h2><p class="small muted" style="margin-top:6px">Buka halaman ini di kedua HP. Kalau tandanya sama, isinya sama persis.</p></div><div id="sync-cap">${cocokBersama()}</div></section>
      <section class="card stack"><div><h2>Kode undangan</h2><p class="small muted" style="margin-top:6px">Masukkan kode ini di HP kedua. Siapa pun yang punya kode bisa membaca dan mengubah catatan, jadi berikan hanya kepada orang yang Anda percaya.</p></div>
      ${lihatKode ? `<textarea id="kode" class="kode" readonly rows="4" aria-label="Kode undangan">${esc(Sinkron.tulisKode(S.sync))}</textarea><div class="row"><button class="btn primary" data-act="salinkode">Salin kode</button><button class="btn" data-act="lihatkode">Sembunyikan</button></div>` : '<button class="btn primary" data-act="lihatkode">Tampilkan kode</button>'}</section>
      <section class="card stack"><div><h2>Yang ikut dibagi</h2><p class="small muted" style="margin-top:6px">Semua catatan (kartu, transaksi, kategori, anggaran, target, tagihan), profil dan fotonya, serta tampilan (nuansa, huruf, kucing, suara). Yang tetap di HP masing-masing: PIN, tombol sembunyikan saldo, pilihan aplikasi, dan notifikasi yang belum dicek.</p></div><button class="btn danger" data-act="putuskan">Putuskan HP ini</button></section></main>`;
    return `<main>${top('Catatan bersama', back)}${bantu}<section class="card stack"><form id="ikut" class="stack" novalidate><div><h2>Gabung dengan kode</h2><p class="small muted" style="margin-top:6px">Untuk HP kedua. ${S.wallets.length ? 'Catatan, profil, dan tampilan di HP ini akan diganti dengan yang di HP pertama.' : 'Catatan bersama akan langsung muncul di sini.'}</p></div>
      <div class="field"><label for="k-kode">Kode undangan</label><textarea id="k-kode" class="kode" rows="4" autocomplete="off" autocapitalize="off" spellcheck="false"></textarea></div><p class="err" role="alert"></p><button class="btn primary">Gabung</button></form></section>
      ${S.wallets.length ? `<section class="card stack"><form id="buatsama" class="stack" novalidate><div><h2>Buat catatan bersama</h2><p class="small muted" style="margin-top:6px">Untuk HP pertama. Catatan di HP ini dikunci dulu, lalu disimpan di Firebase milik Anda. Google hanya melihat teks acak.</p></div>
      <div class="field"><label for="k-host">Alamat Realtime Database</label><input id="k-host" inputmode="url" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="https://nama-default-rtdb.asia-southeast1.firebasedatabase.app"></div><p class="err" role="alert"></p><button class="btn">Buat dan sambungkan</button></form></section>` : ''}</main>`;
  }
  const galatSinkron = e => e && (e.kode === 401 || e.kode === 403) ? 'Firebase menolak. Tempelkan aturan (Rules) dari panduan, lalu tekan Publish.' : e && e.kode === 404 ? 'Alamat database tidak ditemukan. Salin lagi dari Firebase.' : 'Tidak bisa tersambung. Periksa internet dan alamatnya.';
  async function kirimForm(form, kerja) {
    const b = form.querySelector('button'), err = form.querySelector('.err'), t = b.textContent; if (b.disabled) return;
    err.textContent = ''; b.disabled = true; b.textContent = 'Menyambungkan...';
    try { const m = await kerja(); if (m) err.textContent = m; } catch (e) { err.textContent = galatSinkron(e); }
    b.disabled = false; b.textContent = t;
  }
  const adaKripto = () => !!(window.crypto && crypto.subtle);
  function formBersama(form) {
    if (!adaKripto()) { form.querySelector('.err').textContent = 'Fitur ini butuh alamat https.'; return; }
    if (form.id === 'buatsama') return kirimForm(form, async () => {
      const host = Sinkron.alamat($('#k-host').value); if (!host) return 'Alamatnya belum benar. Harus berakhiran firebasedatabase.app atau firebaseio.com.';
      await bersama.buat(host); lihatKode = true; render(true); toast('Catatan bersama siap');
    });
    kirimForm(form, async () => {
      const k = Sinkron.bacaKode($('#k-kode').value); if (!k) return 'Kode belum lengkap. Salin seluruhnya, termasuk bagian setelah tanda @.';
      const gabung = async () => { if (!await bersama.ikut(k)) return 'Kode tidak ditemukan. Minta kode terbaru dari HP pertama.'; keep(); lihatKode = false; go('#/'); toast('Tersambung ke catatan bersama'); };
      if (!S.tx.length) return gabung();
      ask({ title: 'Ganti catatan di HP ini?', text: `${S.tx.length} transaksi, profil, dan tampilan di HP ini akan diganti dengan catatan bersama. Unduh cadangan dulu kalau masih perlu.`, ok: 'Ganti dan gabung', danger: true, onOk() { kirimForm(form, gabung); } });
    });
  }

  /* ---------- Router ---------- */
  const TABS = [['#/', 'home', 'Beranda'], ['#/rencana', 'plan', 'Rencana'], ['#/catat', 'plus', 'Catat'], ['#/dompet', 'wallet', 'Dompet'], ['#/insight', 'chart', 'Insight']];
  function render(focus) {
    stopMic(); pasangKat(S.kat);
    const [, page = '', arg = ''] = (location.hash || '#/').split('/');
    const app = $('#app');
    if (!S.wallets.length && (page === 'bersama' || page === 'panduan')) { document.body.classList.remove('app', 'fill'); app.innerHTML = page === 'bersama' ? bersamaPage() : panduanPage().replace('href="#/setelan"', 'href="#/bersama"'); if (focus) scrollTo(0, 0); return; }
    if (!S.wallets.length) { document.body.classList.remove('app', 'fill'); app.innerHTML = welcome(); return; }
    document.body.classList.add('app');
    document.body.classList.toggle('fill', page === 'catat' || page === 'ubah' || (page === 'cek' && !!arg));
    document.body.classList.toggle('still', !focus); // gerak masuk hanya saat pindah halaman
    let view;
    if (page === 'catat') { if (!F || F.editId || F.inbox || focus) F = F && F.keep ? { ...F, keep: false } : { text: '', items: [blank(TYPES[arg] ? arg : 'out')], i: 0 }; view = record(); }
    else if (page === 'ubah') {
      const t = S.tx.find(x => x.id === arg);
      if (!t) { location.replace('#/'); return; }
      if (t.type === 'save' || t.type === 'take') view = `<main>${top('Transaksi tabungan', '#/riwayat')}<section class="card stack"><ul>${txRow(t, true)}</ul><button class="btn danger" data-act="del" data-id="${t.id}">${ic('trash')}Hapus transaksi</button></section></main>`;
      else if (t.type === 'lepas' || t.type === 'terima') view = `<main>${top('Transaksi hutang piutang', '#/riwayat')}<section class="card stack"><ul>${txRow(t, true)}</ul><button class="btn primary" data-act="keutang" data-id="${t.utang}" data-ke="${utang(t.utang).reim ? 'reimburse' : 'hutang'}">Buka catatannya</button>${t.pokok ? '' : `<button class="btn danger" data-act="del" data-id="${t.id}">${ic('trash')}Hapus pembayaran</button>`}</section></main>`;
      else { if (!F || F.editId !== arg) F = { text: '', items: [{ ...blank(), ...rinciLama(t), to: t.to || (S.wallets.find(w => w.id !== t.wallet) || {}).id, alts: [], touched: {} }], i: 0, editId: arg }; view = `<main>${top('Ubah transaksi', '#/riwayat')}<form id="form" class="stack" novalidate>${formView()}</form></main>`; }
    } else if (page === 'cek' && arg) {
      const x = S.inbox.find(y => y.id === arg);
      if (!x) { location.replace('#/cek'); return; }
      if (!F || F.inbox !== arg) F = { text: '', items: [{ ...blank(), ...fixed(x), alts: [], touched: {} }], i: 0, inbox: arg };
      view = `<main>${top('Cek transaksi', '#/cek')}<p class="note small"><b>${esc(x.app)}</b><br>${esc(x.raw)}</p><form id="form" class="stack" novalidate>${formView()}</form></main>`;
    } else view = ({ '': home, cek: inboxPage, notif: notifPage, rencana: plan, dompet: walletsPage, tagihan: billsPage, hutang: utangPage, reimburse: reimPage, insight, riwayat: history_, voucher, streak: streakPage, profil: profilPage, setelan, kategori: kategoriPage, laporan: laporanPage, panduan: panduanPage, bersama: bersamaPage }[page] || home)();
    if (page !== 'catat' && page !== 'ubah' && !(page === 'cek' && arg)) F = null;
    const on = { tagihan: 'dompet', hutang: 'dompet', reimburse: 'dompet', riwayat: 'insight', voucher: 'insight', ubah: 'insight', streak: '', cek: '', notif: 'x', profil: 'x', setelan: 'x', kategori: 'x', panduan: 'x', laporan: 'insight', bersama: 'x' }[page];
    app.innerHTML = view + `<nav class="tabs" aria-label="Utama">${TABS.map(([h, i, n]) => `<a href="${h}" aria-label="${n}" class="${i === 'plus' ? 'main' : ''}" ${h === '#/' + (on === undefined ? page : on) ? 'aria-current="page"' : ''}>${ic(i)}<span>${n}</span></a>`).join('')}</nav>`;
    kepala(); muatkan();
    if (focus) { scrollTo(0, 0); const h = $('h1'); if (h) h.focus({ preventScroll: true }); }
  }
  const go = h => { if (location.hash === h) render(true); else location.hash = h; };
  // nominal panjang mengecil sampai muat satu baris, tidak pernah terpotong
  function muatkan() {
    document.querySelectorAll('.num.big, .num.lead, .kpis .num, .bdua .num, #party .num').forEach(e => {
      e.style.fontSize = ''; const w = e.matches('.big') ? e.parentNode : e, isi = x => { const c = getComputedStyle(x); return x.clientWidth - parseFloat(c.paddingLeft) - parseFloat(c.paddingRight); }, r = document.createRange(); r.selectNodeContents(e);
      const ada = isi(w) - (w === e ? 0 : 16), perlu = r.getBoundingClientRect().width; if (ada > 0 && perlu > ada) e.style.fontSize = Math.max(10, Math.floor(parseFloat(getComputedStyle(e).fontSize) * ada / perlu * 10 - 1) / 10) + 'px';
    });
  }
  window.addEventListener('resize', muatkan); if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', muatkan);
  // di HP, bilah status mengikuti kepala halaman yang gelap
  function kepala() { if (!BR || !BR.setHead) return; const g = !!$('.hero, main > .band:first-child') && innerWidth < 1000, cs = getComputedStyle(document.documentElement); BR.setHead(cs.getPropertyValue(g ? '--utama' : '--bg').trim(), g || document.documentElement.dataset.theme === 'dark'); }
  // di web tiap huruf diambil saat dibutuhkan; di APK semuanya sudah ada (font/font.css)
  function muatHuruf(k) { const f = HURUF[k][1]; if (BR || !f || k === 'jakarta' || document.getElementById('h-' + k)) return; const l = document.createElement('link'); l.id = 'h-' + k; l.rel = 'stylesheet'; l.href = `https://fonts.googleapis.com/css2?family=${f.replace(/ /g, '+')}:wght@400..${k === 'fredoka' || k === 'lora' ? 700 : 800}&display=swap`; document.head.append(l); }
  function theme() {
    const dark = S.theme === 'dark' || (S.theme === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.dataset.theme = dark ? 'dark' : 'light'; document.documentElement.dataset.nuansa = S.nuansa; document.documentElement.dataset.huruf = S.huruf; muatHuruf(S.huruf); Kucing.pakai(S.kucing);
    const bg = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim(); if (BR && BR.setBars) BR.setBars(bg, dark);
    $('meta[name=theme-color]').content = bg; kepala(); muatkan();
  }

  /* ---------- Umpan balik ---------- */
  let toastT;
  function toast(msg, undo) {
    clearTimeout(toastT); const el = $('#toast');
    el.innerHTML = `<span>${esc(msg)}</span>${undo ? '<button>Urungkan</button>' : ''}`;
    if (undo) el.querySelector('button').onclick = () => { el.innerHTML = ''; undo(); };
    toastT = setTimeout(() => { el.innerHTML = ''; }, undo ? 7000 : 4500);
  }
  let partyT;
  const bunyikan = () => { if (S.bunyi) Suara.catat(S.bunyi, S.meong || 'mungil'); };
  function party(big, small, pose = 'koin') {
    bunyikan(); const el = $('#party'); el.innerHTML = `${cat(pose)}<div class="num">${big.replace(/,\d\d$/, '<span class="sen">$&</span>')}</div><p>${esc(small)}</p>`; el.hidden = false; muatkan();
    clearTimeout(partyT); partyT = setTimeout(() => { el.hidden = true; }, 2300);
  }
  $('#party').onclick = () => { $('#party').hidden = true; };

  /* Dialog generik: fields = [{k,label,type:'text'|'money'|'select',val,opts}] */
  function ask({ title, text, fields = [], ok, danger, onOk, extra, lihat, siap }) {
    const dlg = $('#dlg');
    dlg.innerHTML = `<form novalidate><div class="dkepala"><h2 id="dlg-title">${esc(title)}</h2>${lihat && title.includes('dompet') ? '<div class="pra" aria-hidden="true"></div>' : ''}</div><div class="dbadan stack">${text ? `<p class="muted">${esc(text)}</p>` : ''}${lihat && !title.includes('dompet') ? '<div class="pra" aria-hidden="true"></div>' : ''}${fields.map(f => f.type === 'ikon' ? kolomIkon(f) : f.type === 'corak' ? `<fieldset class="pcorak"><legend>${esc(f.label)}</legend><div>${[['', 'Otomatis'], ...Object.entries(CORAK)].map(([k, n]) => `<label><input type="radio" name="d-${f.k}" value="${k}" ${k === (f.val || '') ? 'checked' : ''}><i class="kb" data-pola="${k || 'x'}">${k ? '' : 'Auto'}</i><small>${n}</small></label>`).join('')}</div></fieldset>` : f.type === 'logo' ? `<fieldset class="plogo"><legend>${esc(f.label)}</legend><input type="search" class="search" data-saring aria-label="Cari ${esc(f.label.toLowerCase())}" placeholder="Cari, ${f.opts.length} pilihan" autocomplete="off"><p class="small muted kosong" hidden>Tidak ketemu. Pilih "Tanpa logo" lalu tulis namanya.</p><div>${[['', 'Otomatis'], ['-', 'Tanpa logo'], ...f.opts.map(k => [k, MEREK[k].n])].map(([k, n]) => `<label data-n="${esc(n.toLowerCase())}"><input type="radio" name="d-${f.k}" value="${k}" ${k === (f.val || '') ? 'checked' : ''}><i>${k && k !== '-' ? `<img src="logo/${k}.svg" alt="" loading="lazy">` : ic(k ? 'eyeoff' : 'check')}</i><small>${esc(n)}</small></label>`).join('')}</div></fieldset>` : f.type === 'color' ? `<fieldset class="warna"><legend>${esc(f.label)}</legend>${[['', 'Otomatis', ''], ...Object.entries(WARNA).map(([k, [n, c]]) => [k, n, c])].map(([k, n, c]) => `<label title="${n}"><input type="radio" name="d-${f.k}" value="${k}" aria-label="${n}" ${k === (f.val || '') ? 'checked' : ''}><i style="${c ? 'background:' + c : ''}">${c ? '' : 'Auto'}</i></label>`).join('')}</fieldset>` : `<div class="field"><label for="d-${f.k}">${esc(f.label)}</label>${f.type === 'select' ? `<select id="d-${f.k}">${f.opts.map(([v, n]) => `<option value="${v}" ${v === f.val ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select>` : f.type === 'teks' ? `<textarea id="d-${f.k}" class="kode pesan" rows="6" maxlength="1000">${esc(f.val || '')}</textarea>` : `<input id="d-${f.k}" ${f.saran && f.saran.length ? `list="s-${f.k}"` : ''} ${f.contoh ? `placeholder="${esc(f.contoh)}"` : ''} ${f.type === 'telp' ? 'type="tel" inputmode="tel" maxlength="24" placeholder="081234567890"' : f.type === 'money' ? 'data-money inputmode="decimal" placeholder="0,00"' : f.type === 'bulat' ? 'data-money="bulat" inputmode="numeric" placeholder="0"' : f.type === 'angka4' ? 'inputmode="numeric" maxlength="4" placeholder="1234"' : f.type === 'date' ? `type="date" ${f.max ? `max="${f.max}"` : ''}` : `maxlength="${f.panjang || 40}"`} autocomplete="off" value="${esc(f.type === 'money' ? group(f.val) : f.val || '')}">${f.saran && f.saran.length ? `<datalist id="s-${f.k}">${f.saran.slice(0, 50).map(x => `<option value="${esc(x)}"></option>`).join('')}</datalist>` : ''}`}${f.tombol ? `<button type="button" class="btn" data-act="${f.tombol[0]}">${ic(f.tombol[1])}${f.tombol[2]}</button>` : ''}${f.info ? `<small class="muted">${esc(f.info)}</small>` : ''}</div>`).join('')}
      ${extra ? `<button type="button" class="btn ${extra.biasa ? '' : 'danger'}" data-extra>${esc(extra.label)}</button>` : ''}</div>
      <div class="dkaki"><p class="err" role="alert"></p><div class="row"><button type="button" class="btn" data-x>Batal</button><button class="btn ${danger ? 'danger' : 'primary'}">${esc(ok)}</button></div></div></form>`;
    // memilih logo sekaligus mengisi nama, selama nama itu belum diketik sendiri
    dlg.querySelectorAll('.plogo input[type=radio]').forEach(x => { x.onchange = () => { const n = $('#d-name'), k = $('#d-kind'), m = MEREK[x.value]; if (!m) return; if (!n.value || Object.values(MEREK).some(y => y.n === n.value)) n.value = m.n; if (k && m.j) k.value = m.j; }; });
    const terpilih = dlg.querySelector('.plogo input:checked'); if (terpilih) setTimeout(() => { const d = terpilih.closest('.plogo > div'); d.scrollTop = terpilih.closest('label').offsetTop - 90; }, 0);
    dlg.querySelectorAll('[data-saring]').forEach(x => { x.oninput = () => { const f = x.closest('fieldset'), q = x.value.trim().toLowerCase(); let n = 0; f.querySelectorAll('label[data-n]').forEach(l => { l.hidden = !!q && !l.dataset.n.includes(q); if (!l.hidden) n++; }); const k = f.querySelector('.kosong'); if (k) k.hidden = n > 0; }; x.onkeydown = e => { if (e.key === 'Enter') e.preventDefault(); }; });
    dlg.querySelectorAll('[data-tab]').forEach(x => { x.onclick = () => { const f = x.closest('fieldset'); f.querySelectorAll('[data-tab]').forEach(y => y.setAttribute('aria-pressed', y === x)); f.querySelectorAll('[data-isi]').forEach(y => { y.hidden = y.dataset.isi !== x.dataset.tab; }); }; });
    const isian = () => { const v = {}; fields.forEach(f => { const p = dlg.querySelector(`[name=d-${f.k}]:checked`), x = ['color', 'logo', 'corak', 'ikon'].includes(f.type) ? (p ? p.value : '') : $('#d-' + f.k).value; v[f.k] = f.type === 'money' || f.type === 'bulat' ? digits(x) : x.trim(); }); return v; };
    const contoh = () => { if (lihat) dlg.querySelector('.pra').innerHTML = lihat(isian()); }; contoh(); dlg.querySelector('form').addEventListener('input', () => setTimeout(contoh, 0)); dlg.querySelector('form').addEventListener('change', () => setTimeout(contoh, 0));
    dlg.querySelector('[data-x]').onclick = () => dlg.close();
    if (extra) dlg.querySelector('[data-extra]').onclick = () => { const t = extra.sebelum && extra.sebelum(); dlg.close(); extra.run(t); };
    dlg.querySelector('form').onsubmit = e => {
      e.preventDefault(); const v = isian();
      const err = onOk(v); if (err) { dlg.querySelector('.err').textContent = err; return; }
      dlg.close();
    };
    if (!dlg.open) dlg.showModal(); dlg.querySelector('.dbadan').scrollTop = 0; if (siap) siap();
  }
  /* Pemilih ikon: 3D, garis, atau logo merek */
  function kolomIkon(f) {
    const v = f.val || '', aktif = v[0] === 'g' ? 'g' : v[0] === 'm' ? 'm' : '3', w = f.warna || 'arang';
    const satu = (k, n, isi) => `<label ${k[0] === 'm' ? `data-n="${esc(n.toLowerCase())}"` : ''} title="${esc(n)}"><input type="radio" name="d-${f.k}" value="${k}" aria-label="${esc(n)}" ${k === v ? 'checked' : ''}>${isi || petak(k, w)}</label>`;
    return `<fieldset class="pikon"><legend>${esc(f.label)}</legend><div class="seg">${[['3', 'Ikon 3D'], ['g', 'Ikon garis'], ['m', 'Logo merek']].map(([k, n]) => `<button type="button" data-tab="${k}" aria-pressed="${k === aktif}">${n}</button>`).join('')}</div>
      <div data-isi="3" class="kisi" ${aktif === '3' ? '' : 'hidden'}>${f.kosong ? satu('', f.kosong, '<span class="tile auto">Auto</span>') : ''}${IKON.filter(k => !['scan', 'mic'].includes(k)).map(k => satu('3:' + k, (OUT[k] || IN[k] || k).toString())).join('')}</div>
      <div data-isi="g" ${aktif === 'g' ? '' : 'hidden'}>${Object.entries(GARIS.kelompok).map(([n, a]) => `<h3>${n}</h3><div class="kisi">${a.map(k => satu('g:' + k, k)).join('')}</div>`).join('')}</div>
      <div data-isi="m" ${aktif === 'm' ? '' : 'hidden'}><input type="search" class="search" data-saring aria-label="Cari merek" placeholder="Cari merek" autocomplete="off"><p class="small muted kosong" hidden>Merek ini belum ada.</p><div class="kisi">${Object.keys(MEREK).sort((a, b) => MEREK[a].n.localeCompare(MEREK[b].n)).map(k => satu('m:' + k, MEREK[k].n)).join('')}</div></div></fieldset>`;
  }
  const commit = msg => { const ok = save(); render(); if (ok && msg) toast(msg); };

  function editWallet(id) {
    const w = wal(id), used = w && (S.tx.some(t => t.wallet === id || t.to === id) || S.bills.some(b => b.wallet === id) || S.rutin.some(r => r.wallet === id));
    ask({ title: w ? 'Ubah dompet' : 'Tambah dompet', ok: 'Simpan dompet', fields: [{ k: 'brand', label: 'Bank atau e-wallet', type: 'logo', val: w && w.brand, opts: Object.keys(MEREK).filter(k => MEREK[k].j) }, { k: 'name', label: 'Nama dompet', val: w && w.name }, { k: 'kind', label: 'Jenis', type: 'select', val: w ? w.kind : 'ewallet', opts: Object.entries(KINDS) }, { k: 'bal', label: 'Saldo sekarang (Rp)', type: 'money', val: w ? Math.max(0, bal(w)) : 0 }, { k: 'last4', label: '4 angka terakhir kartu (opsional)', type: 'angka4', val: w && w.last4 }, { k: 'net', label: 'Jaringan kartu (opsional)', type: 'select', val: (w && w.net) || '', opts: [['', 'Tidak ditampilkan'], ...Object.entries(JARINGAN)] }, { k: 'color', label: 'Warna kartu', type: 'color', val: w && w.color }, { k: 'corak', label: 'Corak kartu', type: 'corak', val: w && w.corak }],
      lihat: v => { const x = { ...v, name: v.name || 'Dompet baru', color: v.color || undefined }, r = rupa(x); return `<div class="kb ${r.g ? 'gelap' : ''}" data-pola="${r.p}" style="--a:${r.a};--b:${r.b}"><span class="kbatas">${logoKartu(x, r)}<span class="saldo num">${secret(v.bal)}</span></span>${isiKartu({ ...x, last4: /^\d{4}$/.test(v.last4) ? v.last4 : '' }, r)}</div>`; },
      onOk: v => {
        if (!v.name) return 'Nama dompet belum diisi.';
        if (v.last4 && !/^\d{4}$/.test(v.last4)) return 'Isi tepat 4 angka terakhir, atau kosongkan.';
        const rupaBaru = { color: v.color || undefined, corak: v.corak || undefined, brand: v.brand || undefined, net: v.net || undefined, last4: v.last4 || undefined };
        if (S.wallets.some(x => x.id !== id && x.name.toLowerCase() === v.name.toLowerCase())) return 'Nama ini sudah dipakai dompet lain.';
        if (w) { const keep = v.bal === Math.max(0, bal(w)); Object.assign(w, { name: v.name, kind: v.kind, ...rupaBaru }); if (!keep) w.init = sen(v.bal - flow(id)); }
        else { const n = { id: uid(), name: v.name, kind: v.kind, init: v.bal, ...rupaBaru }; S.wallets.push(n); buka.kartu = n.id; }
        commit('Dompet disimpan');
      },
      extra: w && S.wallets.length > 1 ? { label: 'Hapus dompet', run: () => { if (used) return toast('Dompet ini masih dipakai transaksi, tagihan, atau transaksi rutin, jadi tidak bisa dihapus.'); S.wallets = S.wallets.filter(x => x.id !== id); commit('Dompet dihapus'); } } : null });
  }
  /* Kategori buatan sendiri */
  const dipakai = (t, k) => S.tx.filter(x => x.type === t && x.cat === k).length + S.rutin.filter(r => r.type === t && r.cat === k).length + (t === 'out' ? S.bills.filter(b => b.cat === k).length + (S.budgets[k] ? 1 : 0) : 0);
  function editKat(t, k, sesudah) {
    const asli = k && K0[t][k], r = k ? rinci[t][k] || {} : {}, id = k ? t + '-' + k : '';
    const pasang = x => { S.kat = S.kat.filter(y => y.id !== x.id).concat(x); pasangKat(S.kat); };
    ask({ title: k ? 'Ubah kategori' : t === 'in' ? 'Kategori pemasukan baru' : 'Kategori pengeluaran baru', ok: 'Simpan kategori', fields: [{ k: 'n', label: 'Nama kategori', val: k ? namaKat(t, k) : '' }, { k: 'i', label: 'Ikon', type: 'ikon', val: k ? ikonKat(t, k) : 'g:star', warna: warnaKat(t, k) }, { k: 'c', label: 'Warna ikon garis', type: 'color', val: k ? r.c || '' : 'zamrud' }],
      lihat: v => `<div class="contohkat">${petak(v.i || '3:lain', v.c || (k && KAT[k]) || 'arang')}<b>${esc(v.n || 'Nama kategori')}</b></div>`,
      onOk: v => {
        const n = v.n.replace(/[<>"'`]/g, '').trim(); if (!n) return 'Nama kategori belum diisi.'; if (n.length > 24) return 'Nama paling panjang 24 huruf.';
        if (Object.keys(daftarKat(t)).some(x => x !== k && !(rinci[t][x] || {}).h && daftarKat(t)[x].toLowerCase() === n.toLowerCase())) return 'Nama ini sudah dipakai kategori lain.';
        const kunci = k || 'k' + uid(), x = { id: t + '-' + kunci, t, n }; if (v.i) x.i = v.i; if (v.c) x.c = v.c; pasang(x); if (sesudah) sesudah(kunci); commit('Kategori disimpan');
      },
      extra: !k || k === 'lain' ? (asli && rinci[t][k] ? { label: 'Kembalikan ke bawaan', run: kembali } : null) : r.h ? { label: 'Tampilkan lagi', run() { const x = { ...r }; delete x.h; pasang(x); commit('Kategori ditampilkan lagi'); } } : { label: asli || dipakai(t, k) ? 'Sembunyikan kategori' : 'Hapus kategori', run() {
        const lama = S.kat; if (asli || dipakai(t, k)) pasang({ id, t, n: namaKat(t, k), ...r, h: 1 }); else S.kat = S.kat.filter(y => y.id !== id);
        commit(); toast(asli || dipakai(t, k) ? 'Disembunyikan dari pilihan. Catatan lama tetap ada.' : 'Kategori dihapus', () => { S.kat = lama; save(); render(); });
      } } });
    function kembali() { S.kat = S.kat.filter(y => y.id !== id); commit('Kembali ke bawaan'); }
  }
  function kategoriPage() {
    return `<main>${top('Kategori dan ikon', '#/setelan')}<p class="muted small">Ketuk kategori untuk mengganti nama, ikon, atau warnanya. Ikon satu transaksi saja bisa diganti lewat gambar di samping kolom Catatan.</p>
      ${[['out', 'Pengeluaran'], ['in', 'Pemasukan']].map(([t, n]) => `<section class="card"><div class="head"><h2>${n}</h2><button class="link" data-act="kat" data-t="${t}">Tambah</button></div><ul>${Object.keys(daftarKat(t)).sort((a, b) => !!(rinci[t][a] || {}).h - !!(rinci[t][b] || {}).h || (a === 'lain') - (b === 'lain')).map(k => { const h = (rinci[t][k] || {}).h, j = S.tx.filter(x => x.type === t && x.cat === k).length; return `<li><button class="tx ${h ? 'pudar' : ''}" data-act="kat" data-t="${t}" data-k="${k}">${petakKat(t, k)}<span><b>${namaKat(t, k)}</b><small>${h ? 'Disembunyikan' : j ? j + ' transaksi' : 'Belum dipakai'}</small></span>${ic('next')}</button></li>`; }).join('')}</ul></section>`).join('')}</main>`;
  }
  function editBudget(cat) {
    const free = (cat ? [cat] : pilihKat('out').filter(k => !S.budgets[k])).map(k => [k, namaKat('out', k)]);
    if (!free.length) return toast('Semua kategori sudah punya anggaran.');
    ask({ title: cat ? 'Ubah anggaran ' + namaKat('out', cat) : 'Buat anggaran', ok: 'Simpan anggaran', fields: [...(cat ? [] : [{ k: 'cat', label: 'Kategori', type: 'select', val: free[0][0], opts: free }]), { k: 'amt', label: 'Batas per bulan (Rp)', type: 'money', val: cat ? S.budgets[cat] : 0 }],
      onOk: v => { if (!v.amt) return 'Isi batas per bulan.'; S.budgets[cat || v.cat] = v.amt; commit('Anggaran disimpan'); },
      extra: cat ? { label: 'Hapus anggaran', run: () => { delete S.budgets[cat]; commit('Anggaran dihapus'); } } : null });
  }
  function editGoal(id) {
    const g = goal(id);
    ask({ title: g ? 'Ubah target' : 'Buat target tabungan', ok: 'Simpan target', fields: [{ k: 'name', label: 'Menabung untuk apa?', val: g && g.name }, { k: 'target', label: 'Jumlah target (Rp)', type: 'money', val: g ? g.target : 0 }, { k: 'tempo', label: 'Ingin tercapai tanggal (opsional)', type: 'date', val: g && g.tempo }],
      onOk: v => { const tempo = v.tempo; delete v.tempo; if (!v.name) return 'Isi tujuan menabungnya.'; if (!v.target) return 'Isi jumlah target.'; const x = g || { id: uid() }; Object.assign(x, v); if (tempo) x.tempo = tempo; else delete x.tempo; if (!g) S.goals.push(x); commit('Target disimpan'); },
      extra: g ? { label: 'Hapus target', run: () => { if (saved(id) > 0) return toast('Ambil dulu uang di target ini sebelum menghapusnya.'); S.goals = S.goals.filter(x => x.id !== id); S.rutin = S.rutin.filter(r => r.goal !== id); S.tx = S.tx.filter(t => t.goal !== id); commit('Target dihapus'); } } : null });
  }
  const stamp = () => { const n = new Date(); return { id: uid(), time: String(n.getHours()).padStart(2, '0') + ':' + String(n.getMinutes()).padStart(2, '0'), at: today() }; };
  function moveGoal(id, type) {
    if (!S.goals.length) return editGoal();
    const put = type === 'save';
    ask({ title: put ? 'Nabung' : 'Ambil tabungan', ok: put ? 'Sisihkan uang' : 'Kembalikan ke dompet', fields: [{ k: 'goal', label: 'Target', type: 'select', val: id || S.goals[0].id, opts: S.goals.map(g => [g.id, g.name]) }, { k: 'wallet', label: put ? 'Dari dompet' : 'Ke dompet', type: 'select', val: S.wallets[0].id, opts: S.wallets.map(w => [w.id, `${w.name} (${secret(bal(w))})`]) }, { k: 'amt', label: 'Jumlah (Rp)', type: 'money' }],
      onOk: v => {
        if (!v.amt) return 'Isi jumlahnya.';
        if (put && v.amt > bal(wal(v.wallet))) return 'Saldo dompet ini tidak cukup.';
        if (!put && v.amt > saved(v.goal)) return `Tabungannya hanya ${rp(saved(v.goal))}.`;
        S.tx.push({ ...stamp(), type, amt: v.amt, disc: 0, cat: null, wallet: v.wallet, goal: v.goal, note: '', date: today() }); bunyikan(); commit(put ? 'Uang disisihkan ke tabungan' : 'Uang kembali ke dompet');
      } });
  }
  function removeTx(id) {
    const t = S.tx.find(x => x.id === id); if (!t) return;
    if (t.type === 'save' && saved(t.goal) < t.amt) return toast('Uang ini sudah diambil dari tabungan. Hapus dulu catatan pengambilannya.');
    const b = t.bill && bill(t.bill), undoPaid = b && b.paid === t.billYm; if (undoPaid) b.paid = shiftMonth(t.billYm, -1);
    const kl = t.klaim && utang(t.klaim); if (kl) kl.total = kl.amt;
    const r = t.rutin && rutin(t.rutin), ym = t.id.slice(-6, -2) + '-' + t.id.slice(-2); if (r) r.lewati = (r.lewati || []).concat(ym).slice(-24);
    S.tx = S.tx.filter(x => x.id !== id); save(); F = null; go('#/riwayat');
    toast('Transaksi dihapus', () => { S.tx.push(t); if (kl) kl.total = sen(kl.amt + t.amt); if (undoPaid) b.paid = t.billYm; if (r) { r.lewati = r.lewati.filter(x => x !== ym); if (!r.lewati.length) delete r.lewati; } save(); render(); });
  }
  function submitForm() {
    const salahGanti = d => d.type === 'out' && d.gantiOn && (!gantiKini(d) || gantiKini(d) > d.amt), bad = F.items.findIndex(d => salahGanti(d) || !d.amt || !d.date || d.date > today() || (d.type === 'move' && (!d.to || d.to === d.wallet)));
    if (bad >= 0) {
      const d = F.items[bad]; F.i = bad;
      F.err = !d.amt ? 'Nominal belum diisi.' : !d.date ? 'Pilih tanggalnya.' : d.date > today() ? 'Tanggal tidak boleh di masa depan.' : salahGanti(d) ? (gantiKini(d) ? 'Yang diganti tidak boleh lebih besar dari nominalnya.' : 'Isi jumlah yang diganti.') : 'Dompet asal dan tujuan harus berbeda.';
      return paintForm();
    }
    const rinci = d => d.type === 'out' && !!(rapiIsi(d.isi) || rapiLain(d.lain)), clean = d => ({ type: d.type, amt: d.amt, disc: d.type !== 'out' ? 0 : rinci(d) && !d.patungan && !d.reim ? jumlahIsi(d).disc : d.disc, cat: d.type === 'move' ? null : d.cat, wallet: d.wallet, to: d.type === 'move' ? d.to : null, note: d.note.trim(), date: d.date, ikon: d.type === 'move' ? undefined : d.ikon, isi: rinci(d) ? rapiIsi(d.isi) : undefined, lain: rinci(d) ? rapiLain(d.lain) : undefined, biaya: undefined });
    if (F.editId) {
      const t = S.tx.find(x => x.id === F.editId), d = F.items[0], balik = d.gantiOn && potret(), u = t.klaim && utang(t.klaim); Object.assign(t, clean(d)); if (u) { if (t.type === 'out') t.reim = u.total = sen(t.amt + u.amt); else { delete t.klaim; delete t.reim; u.total = u.amt; } }
      if (balik) { const { tx, ut } = pecahKlaim(d, t); if (!tx.includes(t)) { lewatiRutin(t); S.tx = S.tx.filter(x => x !== t); } S.tx.push(...tx.filter(x => x !== t)); S.utang.push(...ut); }
      const ok = save(); F = null; go(balik ? '#/reimburse' : '#/riwayat'); if (ok) toast(balik ? 'Masuk ke Reimburse' : 'Perubahan disimpan', balik || undefined); return;
    }
    const from = F.inbox && S.inbox.find(x => x.id === F.inbox);
    const total = sum(F.items, d => d.amt), nama0 = (t => t.note || meta(t).name)(clean(F.items[0])), masuk = F.items.every(d => d.type === 'in'), banyak = F.items.length;
    const pecah = F.items.map(d => pecahKlaim(d, { ...stamp(), ...(from ? { time: from.hm } : {}), ...clean(d) })), items = [].concat(...pecah.map(x => x.tx)), klaim = [].concat(...pecah.map(x => x.ut));
    if (from) S.inbox = S.inbox.filter(x => x !== from);
    S.tx.push(...items); S.utang.push(...klaim); const ok = save(); F = null; go(from && S.inbox.length ? '#/cek' : '#/');
    if (!ok) return;
    party(rp(total), banyak > 1 ? banyak + ' transaksi tercatat' : nama0 + ' tercatat', masuk ? 'joget' : 'koin');
    toast(klaim.length ? `Tersimpan, ${rp(sum(klaim, u => u.amt))} menunggu diganti` : 'Tersimpan', () => { S.tx = S.tx.filter(t => !items.includes(t)); S.utang = S.utang.filter(u => !klaim.includes(u)); if (from) S.inbox.push(from); save(); render(); });
  }

  /* ---------- Kunci PIN ----------
     Penghalang layar, bukan enkripsi: isi catatan tetap tersimpan biasa di perangkat. */
  const hash = async (pin, salt) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(salt + ':' + pin)))].map(x => x.toString(16).padStart(2, '0')).join('');
  let K = null, salah = 0, tunggu = 0;
  function kunci(mode) {
    if (mode !== 'buka' && !(window.crypto && crypto.subtle)) return toast('Kunci PIN butuh alamat https.');
    const dlg = $('#dlg'); if (dlg.open) dlg.close();
    stopMic(); K = { mode, pin: '', first: '' }; document.body.classList.add('locked'); $('#lock').hidden = false; paintLock();
  }
  function tutup() { K = null; document.body.classList.remove('locked'); $('#lock').hidden = true; $('#lock').innerHTML = ''; }
  function paintLock(msg = '') {
    const judul = { buka: 'Masukkan PIN', lepas: 'PIN saat ini', buat: K.first ? 'Ulangi PIN baru' : 'Buat PIN 4 angka' }[K.mode];
    $('#lock').innerHTML = `${cat(msg ? 'cemas' : 'senang')}<h2 id="lock-t">${judul}</h2><p class="titik" role="status" aria-label="${K.pin.length} dari 4 angka">${[0, 1, 2, 3].map(i => `<i class="${i < K.pin.length ? 'on' : ''}"></i>`).join('')}</p><p class="lmsg" role="alert">${msg}</p>
      <div class="pad">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button data-pin="${n}">${n}</button>`).join('')}<button class="teks" data-pin="${K.mode === 'buka' ? 'lupa' : 'batal'}">${K.mode === 'buka' ? 'Lupa PIN' : 'Batal'}</button><button data-pin="0">0</button><button class="teks" data-pin="hapus">Hapus</button></div>`;
  }
  async function tekan(k) {
    if (!K || K.busy) return;
    if (k === 'batal') { tutup(); return; }
    if (k === 'lupa') { return ask({ title: 'Lupa PIN?', text: 'PIN tidak bisa dilihat lagi. Satu-satunya cara masuk adalah menghapus semua data di perangkat ini, lalu memulihkan cadangan kalau ada.', ok: 'Hapus semua data', danger: true, onOk() { S = { ...fresh(), theme: S.theme, nuansa: S.nuansa }; bersama.putus(); save(); syncApps(); tutup(); go('#/'); } }); }
    if (k === 'hapus') { K.pin = K.pin.slice(0, -1); return paintLock(); }
    if (Date.now() < tunggu) return paintLock(`Terlalu banyak salah. Coba lagi ${Math.ceil((tunggu - Date.now()) / 1000)} detik lagi.`);
    K.pin += k; paintLock(); const f = $(`[data-pin="${k}"]`); if (f) f.focus({ preventScroll: true });
    if (K.pin.length < 4) return;
    const { mode, pin, first } = K; K.busy = true; await new Promise(ok => setTimeout(ok, 120));
    if (mode === 'buat') {
      K.busy = false; K.pin = '';
      if (!first) { K.first = pin; return paintLock(); }
      if (first !== pin) { K.first = ''; return paintLock('PIN tidak sama. Mulai lagi.'); }
      const salt = [...crypto.getRandomValues(new Uint8Array(16))].map(x => x.toString(16).padStart(2, '0')).join('');
      S.pin = { salt, hash: await hash(pin, salt) }; const ok = save(); tutup(); render(); if (ok) toast('Kunci PIN aktif. Simpan PIN baik-baik.'); return;
    }
    const cocok = await hash(pin, S.pin.salt) === S.pin.hash; K.busy = false; K.pin = '';
    if (!cocok) { if (++salah >= 5) { salah = 0; tunggu = Date.now() + 30000; } return paintLock(tunggu > Date.now() ? 'Terlalu banyak salah. Tunggu 30 detik.' : 'PIN salah.'); }
    salah = 0; tutup(); if (mode === 'lepas') { S.pin = null; save(); toast('Kunci PIN dimatikan'); } render();
  }
  $('#lock').onclick = e => { const b = e.target.closest('[data-pin]'); if (b) tekan(b.dataset.pin); };
  document.addEventListener('keydown', e => { if (!K || $('#dlg').open) return; if (/^\d$/.test(e.key)) tekan(e.key); else if (e.key === 'Backspace') tekan('hapus'); else if (e.key === 'Escape' && K.mode !== 'buka') tekan('batal'); });
  let pergi = 0;
  document.addEventListener('visibilitychange', () => { if (document.hidden) pergi = Date.now(); else if (S.pin && !K && pergi && Date.now() - pergi > 30000) kunci('buka'); });

  /* ---------- Suara ---------- */
  /* Terus mendengarkan sampai pengguna menekan Selesai: pengenal suara berhenti sendiri tiap ada jeda, jadi potongannya dikumpulkan dan pendengarnya dinyalakan lagi. */
  let rec = null, dengar = null; // dengar = { jadi: [potongan selesai], kini: potongan berjalan, tutup: sudah ditekan selesai, sunyi }
  function stopMic() { if (rec) { const r = rec; rec = null; r.onend = r.onresult = r.onerror = null; r.abort(); } if (dengar && BR && BR.stopSpeech) BR.stopSpeech(true); dengar = null; }
  function micUi(on) { const b = $('#mic'); if (b) { b.classList.toggle('on', on); b.innerHTML = ic(on ? 'stop' : 'mic'); b.setAttribute('aria-label', on ? 'Selesai bicara' : 'Bicara'); } const s = $('#say'); if (s) s.placeholder = on ? 'Mendengarkan...' : 'kopi susu 18 ribu tunai'; }
  const pakaiUcapan = t => { const s = $('#say'); if (!s) return; s.value = t; F.scan = null; interpret(t); $('#hint').innerHTML = hint(); paintForm(); s.scrollTop = s.scrollHeight; };
  const tampilUcapan = () => pakaiUcapan([...dengar.jadi, dengar.kini].filter(Boolean).join(' '));
  function mulaiDengar() { dengar = { jadi: [], kini: '', sunyi: 0 }; F.scan = null; F.items = [blank()]; F.i = 0; pakaiUcapan(''); micUi(true); }
  function usaiDengar(pesan) { if (!dengar) return; const kosong = !dengar.jadi.length && !dengar.kini; if (dengar.kini) { dengar.jadi.push(dengar.kini); dengar.kini = ''; } tampilUcapan(); dengar = null; rec = null; micUi(false); $('#hint').innerHTML = hint(); if (pesan || kosong) toast(pesan || 'Tidak ada suara terdengar. Ketuk mikrofon lalu coba lagi.'); }
  window.onFinFreeSpeech = t => { if (t && $('#say')) pakaiUcapan(t); };
  // dari Android: mulai, sebagian, hasil, putus (jeda, lalu lanjut), selesai, galat
  window.onFinFreeSuara = (jenis, teks) => {
    if (!$('#say')) return; if (jenis === 'mulai') { if (!dengar) mulaiDengar(); return; }
    if (jenis === 'galat') { if (teks === 'cadangan') { stopMic(); micUi(false); $('#hint').innerHTML = hint(); if (!BR.listen()) toast('HP ini belum punya pengenal suara. Pakai mikrofon di keyboard.'); return; } const p = { izin: 'Izin mikrofon ditolak. Aktifkan lewat pengaturan aplikasi FinFree.', jaringan: 'Pengenal suara butuh internet.', bahasa: 'Pengenal suara HP ini belum punya bahasa Indonesia. Unduh dulu di pengaturan suara Google.' }[teks] || 'Suara tidak bisa dikenali. Coba lagi atau ketik saja.'; if (dengar) usaiDengar(p); else toast(p); return; }
    if (!dengar) return;
    if (jenis === 'sebagian') { if (teks) { dengar.kini = teks; tampilUcapan(); } }
    else if (jenis === 'hasil') { dengar.kini = ''; if (teks) dengar.jadi.push(teks); tampilUcapan(); }
    else if (jenis === 'putus') { if (dengar.kini) { dengar.jadi.push(dengar.kini); dengar.kini = ''; } }
    else if (jenis === 'selesai') usaiDengar();
  };
  function mic() {
    if (dengar) { dengar.tutup = true; if (BR) BR.stopSpeech(false); else if (rec) rec.stop(); setTimeout(() => { if (dengar && dengar.tutup) usaiDengar(); }, 2500); return; }
    if (BR) { if (BR.startSpeech && BR.startSpeech()) return; if (!BR.listen()) toast('HP ini belum punya pengenal suara. Pakai mikrofon di keyboard.'); return; }
    const R = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!R) return toast('Browser ini belum mendukung input suara. Coba Chrome, atau pakai mikrofon di keyboard HP.');
    const nyala = () => {
      const r = rec = new R(); let galat = ''; r.lang = 'id-ID'; r.interimResults = true; r.continuous = true;
      r.onresult = e => { if (!dengar) return; dengar.sunyi = 0; let kini = ''; for (let i = e.resultIndex; i < e.results.length; i++) { const t = e.results[i][0].transcript.trim(); if (e.results[i].isFinal) { if (t) dengar.jadi.push(t); } else kini += ' ' + t; } dengar.kini = kini.trim(); tampilUcapan(); };
      r.onerror = e => { galat = e.error; };
      r.onend = () => {
        if (!dengar) return; const p = { 'not-allowed': 'Izin mikrofon ditolak. Aktifkan lewat pengaturan situs di browser.', 'service-not-allowed': 'Pengenal suara diblokir oleh browser ini.', network: 'Pengenal suara butuh internet.', 'audio-capture': 'Mikrofon tidak ditemukan.', 'language-not-supported': 'Browser ini belum mengenali bahasa Indonesia.' }[galat];
        if (dengar.kini) { dengar.jadi.push(dengar.kini); dengar.kini = ''; } if (p) return usaiDengar(p); if (dengar.tutup || ++dengar.sunyi > 3) return usaiDengar(); nyala();
      };
      r.start();
    };
    try { mulaiDengar(); nyala(); } catch (e) { stopMic(); micUi(false); $('#hint').innerHTML = hint(); toast('Mikrofon tidak bisa dinyalakan.'); }
  }

  /* ---------- Struk ---------- */
  const TESS = BR ? 'ocr/tesseract.min.js' : 'https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js';
  const here = p => new URL(p, document.baseURI).href;
  const OCR = BR ? { workerPath: here('ocr/worker.min.js'), corePath: here('ocr'), langPath: here('ocr'), gzip: false, workerBlobURL: false } : {};
  let tess;
  const loadTess = () => tess || (tess = new Promise((ok, no) => { const s = document.createElement('script'); s.src = TESS; s.onload = ok; s.onerror = () => { tess = null; s.remove(); no(new Error('net')); }; document.head.append(s); }));
  async function bukaFoto(file) {
    if (window.createImageBitmap) { try { return await createImageBitmap(file, { imageOrientation: 'from-image' }); } catch (e) { try { return await createImageBitmap(file); } catch (x) { /* coba cara lama */ } } }
    return new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = URL.createObjectURL(file); });
  }
  // seberapa meyakinkan satu hasil baca; percobaan berikutnya hanya dilakukan bila yang ini lemah
  const nilaiBaca = (r, yakin) => (r.cocok ? 4 : r.amt && !r.guessed ? 2 : 0) + (r.isi.length ? 2 : 0) + (r.toko ? 1 : 0) + (r.dateFound ? .5 : 0) + yakin / 100;
  /* Android: Google ML Kit di dalam APK. Hasilnya kata dan letaknya, lalu disusun jadi baris oleh parser.js. */
  const tungguOcr = {}; let noOcr = 0;
  window.onFinFreeOcr = (id, kata) => { const f = tungguOcr[id]; delete tungguOcr[id]; if (f) f(kata); };
  const bacaAsli = c => new Promise(ok => { const id = ++noOcr; tungguOcr[id] = ok; setTimeout(() => { if (tungguOcr[id]) { delete tungguOcr[id]; ok(null); } }, 20000); if (!BR.readText(id, c.toDataURL('image/jpeg', .92).split(',')[1])) { delete tungguOcr[id]; ok(null); } });
  async function scan(file) {
    const url = URL.createObjectURL(file), job = { url, msg: 'Meluruskan foto struk...', busy: true };
    F = { text: '', items: [blank()], i: 0, scan: job, keep: true };
    if (location.hash.startsWith('#/catat')) render(true); else location.hash = '#/catat';
    const alive = () => F && F.scan === job;
    const say = (m, p) => { job.msg = m; if (alive()) { const a = $('#scanmsg'), b = $('#scanbar'); if (a) a.textContent = m; if (b && p) b.style.width = p + '%'; } };
    let worker, ke = 0;
    try {
      let foto, kertas; const napas = () => new Promise(ok => setTimeout(ok, 60)); await napas();
      const pilih = (t, yakin) => { const x = parseReceipt(t), n = nilaiBaca(x, yakin); if (n > nilai) { r = x; nilai = n; teks = t; } }; let r = null, nilai = -1, teks = '';
      try { foto = await bukaFoto(file); } catch (e) { throw new Error('img'); }
      if (BR && BR.readText) {
        say('Membaca struk baris demi baris...', 30);
        for (const balik of [0, 90]) { const kata = await bacaAsli(Struk.foto(foto, balik)); if (!alive()) return; if (kata && kata.length) pilih(susunBaris(tegakkan(kata)), 75); if (!kata || kata.length > 11) break; await napas(); }
      }
      if (nilai < 6.4) try {
      say(r ? 'Memeriksa ulang angkanya...' : 'Menyiapkan pembaca struk...', 45); await napas(); await loadTess();
      worker = await window.Tesseract.createWorker('ind', 1, { ...OCR, logger: m => { if (m.status === 'recognizing text') say(ke > 1 ? 'Tulisannya sulit, mencoba cara lain...' : 'Membaca struk baris demi baris...', 10 + m.progress * 88); } });
      for (const [psm, balik, lengkung] of [['4', 0, 0], ['4', 0, 1], ['6', 0, 0], ['4', 180, 0], ['4', 90, 0], ['4', 270, 0]]) {
        if (balik && nilai > 3) break; ke++; await napas(); kertas = Struk.siapkan(foto, balik, lengkung);
        await worker.setParameters({ tessedit_pageseg_mode: psm, preserve_interword_spaces: '1', user_defined_dpi: '300' });
        const { data } = await worker.recognize(kertas); if (!alive()) return;
        pilih(data.text, data.confidence); if (nilai >= 6.45 || (balik && nilai > 3)) break;
      }
      } catch (e) { if (!r) throw e; }
      const d = complete({ ...r, wallet: dompetStruk(r.bayar) }); if (!r.amt && !r.isi.length) { delete d.isi; delete d.lain; }
      F.items = [d]; job.busy = false; job.teks = teks.trim(); job.toko = r.toko && adaMerek(r.toko) ? r.toko : ''; job.nama = r.toko ? r.note : '';
      job.msg = !r.amt ? 'Nominal tidak terbaca. Isi manual, atau foto ulang: struk rata, seluruh lebarnya masuk foto, dan cahaya cukup.' : `${r.isi.length ? r.isi.length + ' barang terbaca' + (r.disc ? ', termasuk diskon ' + rp(r.disc) : '') + '. ' : ''}${r.cocok ? 'Totalnya cocok dengan hitungan di struk.' : r.guessed ? 'Baris total tidak ditemukan, jadi nominalnya tebakan.' : 'Total ditemukan, tetapi belum cocok dengan jumlah barangnya.'}${r.dateFound ? '' : ' Tanggal tidak terbaca, jadi diisi hari ini.'} Periksa sebelum menyimpan.`;
    } catch (e) {
      job.busy = false; job.msg = e.message === 'img' ? 'File ini tidak bisa dibuka sebagai gambar. Pakai foto JPG atau PNG.' : 'Pembaca struk gagal dimuat. Periksa internet, lalu pilih fotonya lagi. Anda tetap bisa mengisi manual.';
    } finally { if (worker) worker.terminate(); }
    if (alive()) { $('#hint').innerHTML = hint(); paintForm(); }
  }

  /* ---------- Berkas ---------- */
  function download(name, text, type) { if (BR) { BR.saveFile(name, type.split(';')[0], text); return; } const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); }
  function unduhBita(name, bita, type) {
    if (BR) { let t = ''; for (let i = 0; i < bita.length; i += 8192) t += String.fromCharCode.apply(null, bita.subarray(i, i + 8192)); BR.saveBytes(name, type, btoa(t)); return; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([bita], { type })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }
  function demo() {
    const t = today(), W = [{ id: 'd1', name: 'BCA', kind: 'bank', init: 1850000 }, { id: 'd2', name: 'GoPay', kind: 'ewallet', init: 220000 }, { id: 'd3', name: 'Dompet Tunai', kind: 'cash', init: 300000 }];
    const x = [[0, 'out', 18000, 'makan', 'd2', 'Kopi Susu', 7000], [0, 'out', 27000, 'makan', 'd3', 'Nasi Padang'], [1, 'out', 50000, 'transport', 'd1', 'Bensin'], [1, 'out', 42000, 'makan', 'd2', 'Ayam Geprek', 15000], [2, 'out', 86000, 'harian', 'd1', 'Sabun & Beras'], [4, 'in', 5000000, 'gaji', 'd1', 'Gaji'], [5, 'out', 150000, 'tagihan', 'd1', 'Token Listrik'], [6, 'out', 35000, 'makan', 'd2', 'Bakso', 10000], [8, 'out', 120000, 'gaya', 'd1', 'Kaos'], [11, 'out', 45000, 'hiburan', 'd2', 'Nonton'], [14, 'out', 52000, 'makan', 'd3', 'Makan Malam'], [33, 'out', 210000, 'harian', 'd1', 'Belanja Bulanan'], [36, 'out', 95000, 'makan', 'd1', 'Makan Keluarga'], [38, 'in', 4800000, 'gaji', 'd1', 'Gaji']];
    S = { ...fresh(), theme: S.theme, name: 'Contoh', wallets: W, budgets: { makan: 450000, transport: 300000, harian: 400000 }, goals: [{ id: 'g1', name: 'Dana darurat', target: 3000000 }],
      bills: [['PLN Listrik', 450000, 'tagihan', 1], ['IndiHome', 350000, 'tagihan', 7], ['Spotify', 54990, 'hiburan', 12], ['Netflix', 186000, 'hiburan', 20]].map(([name, amt, c, n], i) => { const d = addDays(t, n); return { id: 'b' + i, name, amt, cat: c, day: D(d).getDate(), wallet: 'd1', from: d.slice(0, 7), paid: '' }; }),
      tx: x.map((r, i) => ({ id: 'x' + String(50 - i), type: r[1], amt: r[2], disc: r[6] || 0, cat: r[3], wallet: r[4], to: null, note: r[5], date: addDays(t, -r[0]), at: addDays(t, -r[0]), time: '12:' + String(50 - i) })) };
    S.tx.push({ id: 'x99', type: 'save', amt: 750000, disc: 0, cat: null, wallet: 'd1', to: null, goal: 'g1', note: '', date: addDays(t, -4), at: addDays(t, -4), time: '18:00' });
    S.utang = [{ id: 'h1', arah: 'piutang', name: 'Andi', amt: 500000, date: addDays(t, -9), tempo: addDays(t, 5), note: 'Servis motor', hp: '081200000000' }, { id: 'h2', arah: 'hutang', name: 'Rina', amt: 150000, date: addDays(t, -6), tempo: '', note: '' }];
    S.tx.push(...[['x96', 'lepas', 500000, 'h1', 9, true], ['x97', 'terima', 200000, 'h1', 2], ['x98', 'terima', 150000, 'h2', 6, true]].map(([id, type, amt, u, n, p]) => ({ id, type, amt, disc: 0, cat: null, wallet: 'd1', note: '', date: addDays(t, -n), at: addDays(t, -n), time: '17:00', utang: u, ...(p ? { pokok: true } : {}) })));
    save(); go('#/'); toast('Ini data contoh. Hapus kapan saja lewat Setelan.');
  }

  /* ---------- Peristiwa ---------- */
  const fokus = (act, v) => { const x = document.querySelector(`[data-act=${act}][data-v="${v}"]`); if (x) x.focus({ preventScroll: true }); }, tekanGrup = b => b.parentNode.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)), tekan1 = b => b.parentNode.querySelectorAll('.chip').forEach(x => x.setAttribute('aria-pressed', x === b));
  const ACT = {
    barang(b) { ubahBarang(+b.dataset.i); }, pisah() { pisahkan(); }, gabung() { F.items = F.asal; F.asal = null; F.i = 0; paintForm(); }, pakaijumlah() { const d = F.items[F.i]; d.amt = jumlahIsi(d).bersih; d.ikut = true; d.alts = []; d.touched.amt = 1; paintForm(); },
    demo, pet(b) { Kucing.sapa(b.querySelector('canvas')); if (S.meong) Suara.kucing(S.meong); },
    kucing(b) { S.kucing = b.dataset.v; save(); theme(); tekanGrup(b); if (S.meong) Suara.kucing(S.meong); }, huruf(b) { S.huruf = b.dataset.v; save(); theme(); tekanGrup(b); },
    pose(b) { S.pose = b.dataset.v; save(); const y = scrollY; render(); scrollTo(0, y); fokus('pose', S.pose); }, meong(b) { S.meong = b.dataset.v; save(); if (S.meong) Suara.kucing(S.meong); tekan1(b); }, bunyi(b) { S.bunyi = b.dataset.v; save(); bunyikan(); tekan1(b); },
    foto() { $('#foto').value = ''; $('#foto').click(); }, hapusfoto() { const f = S.profil.foto; delete S.profil.foto; commit(); toast('Foto dihapus', () => { S.profil.foto = f; save(); render(); }); },
    kat(b) { editKat(b.dataset.t, b.dataset.k); }, katbaru() { const d = F.items[F.i]; editKat(d.type, null, k => { d.cat = k; d.touched.cat = 1; }); },
    ikontx() { const d = F.items[F.i]; ask({ title: 'Ikon transaksi', text: 'Dipakai untuk transaksi ini, dan otomatis dipakai lagi untuk catatan dengan nama yang sama.', ok: 'Pakai ikon ini', fields: [{ k: 'i', label: 'Pilih ikon', type: 'ikon', val: d.ikon || '', kosong: 'Ikuti kategori atau merek', warna: warnaKat(d.type, d.cat) }], onOk(v) { d.ikon = v.i || undefined; d.touched.ikon = 1; paintForm(); $('#f-ikon').focus(); } }); },
    periode(b) { L.p = b.dataset.v; const y = scrollY; render(); scrollTo(0, y); fokus('periode', L.p); }, laporan(b) { buatLaporan(b.dataset.v); },
    firebase() { BR.openFirebase(); }, salinaturan() { salin('aturan', 'Aturan disalin'); },
    kebill(b) { buka.tagihan = b.dataset.id; go('#/tagihan'); },
    hide() { S.hide = !S.hide; save(); const y = scrollY; render(); scrollTo(0, y); const b = $('.mata'); if (b) b.focus({ preventScroll: true }); },
    scan() { $('#receipt').value = ''; $('#receipt').click(); }, talk() { go('#/catat'); setTimeout(mic, 60); }, mic,
    sample(b) { $('#say').value = b.textContent; interpret(b.textContent); $('#hint').innerHTML = ''; paintForm(); $('#say').focus(); },
    pick(b) { F.i = +b.dataset.i; F.err = ''; paintForm(); },
    alt(b) { const d = F.items[F.i], v = +b.dataset.v; d.alts = d.alts.map(a => a === v ? d.amt : a).filter(Boolean); d.amt = v; d.touched.amt = 1; paintForm(); },
    del(b) { removeTx(b.dataset.id); }, once() { S.dismiss = monday(today()); commit('Oke, dianggap kejadian sekali'); },
    raise(b) { const c = b.dataset.cat; S.budgets[c] = raised(c, +b.dataset.over); S.dismiss = monday(today()); commit(`Anggaran ${namaKat('out', c)} jadi ${rp(S.budgets[c])}`); },
    budget(b) { editBudget(b.dataset.cat); }, goal(b) { editGoal(b.dataset.id); }, nabung(b) { moveGoal(b.dataset.id, 'save'); }, ambil(b) { moveGoal(b.dataset.id, 'take'); }, wallet(b) { editWallet(b.dataset.id); },
    month(b) { M = shiftMonth(M, +b.dataset.n); render(); const x = $(`[data-act=month][data-n="${b.dataset.n}"]`); if (x) x.focus(); }, ftype(b) { filter.type = b.dataset.v; render(); $(`[data-act=ftype][data-v="${filter.type}"]`).focus(); }, clearq() { filter = { type: '', q: '' }; render(); },
    theme(b) { S.theme = b.dataset.v; save(); theme(); render(); $(`[data-act=theme][data-v="${S.theme}"]`).focus(); },
    backup() { download(`cadangan-finfree-${today()}.json`, JSON.stringify({ ...S, inbox: [], apps: {}, pin: null, sync: null, ingat: null }), 'application/json'); BR || toast('Cadangan diunduh'); }, restore() { if (S.sync) return toast('Putuskan Catatan bersama dulu, supaya cadangan tidak menimpa HP lain.'); $('#restore').value = ''; $('#restore').click(); },
    wipe() { ask({ title: 'Hapus semua data?', text: `${S.tx.length} transaksi, dompet, anggaran, hutang piutang, transaksi rutin, dan target akan hilang dan tidak bisa dikembalikan.${S.sync ? ' HP lain di Catatan bersama tidak terpengaruh.' : ''}`, ok: 'Hapus semua', danger: true, onOk() { S = { ...fresh(), theme: S.theme, nuansa: S.nuansa }; bersama.putus(); save(); syncApps(); go('#/'); } }); },
    take(b) { takeInbox(S.inbox.filter(x => x.id === b.dataset.id)); }, takeall() { takeInbox(S.inbox.filter(x => x.sure && !twin(x))); },
    skip(b) { const x = S.inbox.find(y => y.id === b.dataset.id); S.inbox = S.inbox.filter(y => y !== x); save(); render(); toast('Notifikasi diabaikan', () => { S.inbox.push(x); save(); render(); }); },
    buka(b) { const { jenis, id } = b.dataset; buka[jenis] = jenis === 'utang' && buka.utang === id ? null : id; const y = scrollY; render(); scrollTo(0, y); $(`[data-act=buka][data-id="${id}"]`).focus({ preventScroll: true }); },
    mutasi(b) { filter = { type: '', q: wal(b.dataset.id).name }; go('#/riwayat'); }, lihat(b) { lihat = b.dataset.v; render(); $(`[data-act=lihat][data-v="${lihat}"]`).focus(); },
    utang(b) { editUtang(b.dataset.id); }, cicil(b) { cicil(b.dataset.id); }, keutang(b) { buka.utang = b.dataset.id; go('#/' + b.dataset.ke); },
    ganti() { const d = F.items[F.i]; d.gantiOn = !d.gantiOn; F.err = ''; paintForm(); const x = $('[data-act=ganti]'); x.focus({ preventScroll: true }); if (d.gantiOn) $('#rganti').scrollIntoView({ block: 'center' }); }, reimbaru() { F = { text: '', items: [{ ...blank('out'), gantiOn: true }], i: 0, keep: true }; go('#/catat'); },
    ubahklaim(b) { ubahKlaim(b.dataset.id); }, tolakklaim(b) { tolakKlaim(b.dataset.id); }, terimasemua(b) { terimaSemua(b.dataset.n); }, daftarklaim(b) { daftarKlaim(b.dataset.n); },
    batal() { batal(); }, rinci() { const d = F.items[F.i]; d.isi = d.isi || []; d.lain = d.lain || []; d.rinci = 1; paintForm(); ubahBarang(-1); }, biaya(b) { ubahBiaya(+b.dataset.i); }, satukan() { satukan(); },
    pakaitip(b) { const d = F.items[F.i], x = d.luar.splice(+b.dataset.i, 1)[0]; ubahRinci(d, () => { d.lain = (d.lain || []).concat({ n: x.n, v: x.v }); }); paintForm(); },
    kontakhp() { pilihKontak(); }, kontak(b) { editUtang(b.dataset.id, { keHp: true }); }, ingatkan(b) { ingatkan(b.dataset.id); }, ikhlas(b) { ikhlaskan(b.dataset.id); }, tagihlagi(b) { delete utang(b.dataset.id).ikhlas; commit('Sisanya ditagih lagi'); },
    utanglagi(b) { const u = utang(b.dataset.id); editUtang(null, { arah: u.arah, name: u.name, hp: u.hp }); }, telepon(b) { const h = utang(b.dataset.id).hp; if (BR && BR.dial) BR.dial(h); else location.href = 'tel:' + h; },
    patungan(b) { patungan(b.dataset.id ? S.tx.find(t => t.id === b.dataset.id) : null); }, rutin(b) { editRutin(b.dataset.id); },
    ingat() { S.ingat = S.ingat ? null : { jam: 8 }; save(); if (S.ingat && !BR.remindersAllowed()) BR.askReminders(); const y = scrollY; render(); scrollTo(0, y); $('[data-act=ingat]').focus({ preventScroll: true }); }, iziningat() { BR.openReminders(); }, cobaingat() { if (BR.remindersAllowed()) { BR.testReminder(); toast('Notifikasi contoh dikirim'); } else BR.askReminders(); },
    bill(b) { editBill(b.dataset.id); }, bayar(b) { payBill(b.dataset.id); },
    nuansa(b) { S.nuansa = b.dataset.v; save(); theme(); render(); $(`[data-act=nuansa][data-v="${S.nuansa}"]`).focus(); },
    sembunyi(b) { S.hide = !S.hide; save(); render(); $('[data-act=sembunyi]').focus(); }, pin() { kunci(S.pin ? 'lepas' : 'buat'); },
    lihatkode() { lihatKode = !lihatKode; render(); },
    samakan() { bersama.sambung(); },
    salinkode() { salin('kode', 'Kode disalin'); },
    putuskan() { ask({ title: 'Putuskan HP ini?', text: 'Catatan terakhir tetap ada di HP ini, tetapi tidak lagi mengikuti HP lain. Untuk tersambung lagi Anda perlu kodenya.', ok: 'Putuskan', danger: true, onOk() { S.sync = null; bersama.putus(); lihatKode = false; save(); render(true); toast('HP ini sudah diputus'); } }); },
    access() { BR.openAccess(); }, update() { BR.openUpdate(); }, appinfo() { BR.openAppInfo(); }, allapps() { allApps = !allApps; render(); }
  };
  document.addEventListener('click', e => {
    const set = e.target.closest('[data-set]');
    if (set && F) {
      const d = F.items[F.i], k = set.dataset.set; d[k] = set.dataset.val; d.touched[k] = 1; F.err = '';
      if (k === 'type' && !(d.type === 'in' ? IN : OUT)[d.cat]) d.cat = 'lain';
      if (k === 'wallet' && d.type === 'move' && d.to === d.wallet) d.to = (S.wallets.find(w => w.id !== d.wallet) || {}).id;
      const scr = [...document.querySelectorAll('#form .chips')].map(x => x.scrollLeft);
      paintForm(); [...document.querySelectorAll('#form .chips')].forEach((x, i) => { x.scrollLeft = scr[i] || 0; });
      $(`[data-set="${k}"][data-val="${set.dataset.val}"]`).focus({ preventScroll: true }); return;
    }
    const b = e.target.closest('[data-act]'); if (b) ACT[b.dataset.act](b);
  });
  // selesai mengisi: tampilkan dua angka di belakang koma. Mulai mengisi: buang ",00" supaya mudah disambung
  document.addEventListener('focusout', e => { const el = e.target; if (el.dataset && 'money' in el.dataset) el.value = (el.dataset.money === 'bulat' ? bulatkan : group)(digits(el.value)); });
  document.addEventListener('focusin', e => { const el = e.target; if (el.dataset && 'money' in el.dataset) el.value = el.value.replace(/,00$/, ''); });
  const segarkan = d => { const s = $('#savebtn'), g = $('#f-ganti'), r = $('#rganti'); s.textContent = saveLabel(); s.disabled = !F.items.every(x => x.amt > 0); if (g && !d.touched.ganti && document.activeElement !== g) g.value = group(d.amt); if (r) r.innerHTML = isiGanti(d); };
  document.addEventListener('input', e => {
    const el = e.target;
    if ('money' in el.dataset) rapikanUang(el, e.inputType, e.data);
    if (el.dataset.r && F) {
      const d = F.items[F.i], x = d[el.dataset.r][+el.dataset.i], v = digits(el.value); ubahRinci(d, () => { if (el.dataset.r === 'isi') { x.t = v; if (x.d > v) x.d = 0; } else x.v = x.v < 0 || (x.v === 0 && x.min) ? -v : v; if (el.dataset.r === 'lain') x.min = !!el.parentNode.querySelector('i'); });
      if (el.dataset.r === 'isi') el.closest('li').querySelector('small').innerHTML = ketBarang(x); $('#rhitung').innerHTML = hitunganIsi(d); const a = $('#f-amt'); if (a) a.value = group(d.amt); segarkan(d);
    }
    if (el.dataset.f && F) {
      const d = F.items[F.i], k = el.dataset.f; d[k] = 'money' in el.dataset ? digits(el.value) : el.value; d.touched[k] = 1;
      if (k === 'note' && !d.touched.cat && d.type !== 'move') { const c = memoryCat(d.note.trim(), d.type) || guessCat(d.note.toLowerCase(), d.type); if (c && c !== d.cat) { d.cat = c; document.querySelectorAll('[data-set=cat]').forEach(x => x.setAttribute('aria-pressed', x.dataset.val === c)); } }
      if (k === 'note' && d.type !== 'move') { if (!d.touched.ikon && !F.editId) d.ikon = ingatIkon(d.note, d.type); const x = $('#f-ikon'); if (x) x.outerHTML = tombolIkon(d); }
      if (k === 'amt') { d.ikut = false; const h = $('#rhitung'); if (h) h.innerHTML = hitunganIsi(d); } segarkan(d);
    }
    if (el.id === 'say') { F.scan = null; if (!el.value) F.items = [blank()]; if (dengar) { const t = el.value; stopMic(); micUi(false); el.value = t; } interpret(el.value); $('#hint').innerHTML = hint(); paintForm(); }
    if (el.id === 'q') { filter.q = el.value; $('#hist').innerHTML = historyList(); }
  });
  document.addEventListener('keydown', e => { if (e.target.id === 'say' && e.key === 'Enter') { e.preventDefault(); if (F.items.every(x => x.amt > 0)) submitForm(); else $('#f-amt').focus(); } if (e.key === 'Escape') $('#party').hidden = true; });
  document.addEventListener('submit', e => {
    if (e.target.id === 'ikut' || e.target.id === 'buatsama') { e.preventDefault(); formBersama(e.target); }
    if (e.target.id === 'form') { e.preventDefault(); submitForm(); }
    if (e.target.id === 'fprofil') { e.preventDefault(); simpanProfil(e.target); }
    if (e.target.id === 'ftempel') { e.preventDefault(); if (!bacaTeks($('#tempel').value)) e.target.querySelector('.err').textContent = $('#tempel').value.trim() ? 'Nominalnya tidak ketemu. Pastikan teksnya memuat jumlah, misalnya Rp 50.000.' : 'Tempel teksnya dulu.'; }
    if (e.target.id === 'start') {
      e.preventDefault(); S.name = $('#w-name').value.trim();
      const mb = $('#w-merek').value, mw = $('#w-dompet').value;
      S.wallets = [{ id: uid(), name: mb ? MEREK[mb].n : 'Rekening Utama', kind: 'bank', init: digits($('#w-bank').value) }, { id: uid(), name: mw ? MEREK[mw].n : 'E-Wallet', kind: 'ewallet', init: 0 }, { id: uid(), name: 'Dompet Tunai', kind: 'cash', init: digits($('#w-cash').value) }];
      save(); keep(); go('#/');
    }
  });
  document.addEventListener('pointermove', e => {
    const c = e.target.closest && e.target.closest('#chart'); if (!c) return;
    const s = series(), r = c.getBoundingClientRect(), vx = (e.clientX - r.left) / r.width * 520, d = Math.max(1, Math.min(s.now, Math.round((vx - 46) / 462 * (s.n - 1)) + 1)), x = 46 + (d - 1) / (s.n - 1) * 462, pt = c.querySelector('polyline').points[d - 1];
    const l = $('#cross'); l.setAttribute('x1', x); l.setAttribute('x2', x); l.setAttribute('visibility', 'visible'); $('#dot').setAttribute('cx', pt.x); $('#dot').setAttribute('cy', pt.y);
    $('#chartread').textContent = `Tanggal ${d}: ${rp(s.daily[d - 1])}, total sejak awal bulan ${rp(s.cum[d - 1])}`;
  });
  $('#receipt').onchange = e => { if (e.target.files[0]) scan(e.target.files[0]); };
  $('#foto').onchange = e => { if (e.target.files[0]) pakaiFoto(e.target.files[0]); };
  $('#restore').onchange = async e => {
    const f = e.target.files[0]; if (!f) return;
    let d; try { d = JSON.parse(await f.text()); } catch (x) { d = null; }
    if (!valid(d) || !d.wallets.length) return toast('File ini bukan cadangan FinFree yang utuh.');
    ask({ title: 'Pulihkan cadangan?', text: `Isi cadangan: ${d.tx.length} transaksi dan ${d.wallets.length} dompet. Data yang ada sekarang akan diganti.`, ok: 'Ganti data', danger: true, onOk() { S = tidy({ ...fresh(), ...d, inbox: [], apps: S.apps, pin: S.pin, ingat: S.ingat }); Object.values(S.apps).forEach(a => { if (!wal(a.wallet)) a.wallet = S.wallets[0].id; }); save(); syncApps(); theme(); go('#/'); toast('Cadangan dipulihkan'); rutinSekarang(); } });
  };
  document.addEventListener('change', e => {
    const el = e.target;
    if (el.dataset.app) {
      const k = el.dataset.app, label = el.dataset.label;
      if (el.checked) S.apps[k] = { label, wallet: parseNotif({ app: label, text: 'Transaksi Rp 1.000', time: Date.now() }, S.wallets).wallet }; else delete S.apps[k];
      save(); syncApps(); render(); const x = document.querySelector(`[data-app="${CSS.escape(k)}"]`); if (x) x.focus();
    }
    if (el.dataset.l) { L[el.dataset.l] = el.value; const y = scrollY, id = el.id; render(); scrollTo(0, y); const x = $('#' + id); if (x) x.focus({ preventScroll: true }); }
    if ('jam' in el.dataset) { S.ingat = { jam: +el.value }; save(); toast('Jam pengingat disimpan'); }
    if (el.dataset.appwallet) { S.apps[el.dataset.appwallet].wallet = el.value; save(); toast('Dompet disimpan'); }
  });
  // dipanggil Android saat aplikasi dibuka lagi atau ada notifikasi baru
  window.onFinFreeIzin = () => { if (!$('#dlg').open && location.hash === '#/setelan') { const y = scrollY; render(); scrollTo(0, y); } };
  window.onFinFreeResume = () => { const n = [pull(), rutinSekarang()].some(Boolean); terimaBagikan(); if (!F && !$('#dlg').open && (n || location.hash === '#/notif')) render(); };
  window.addEventListener('hashchange', () => render(true));
  // tab lain mengubah data: ikuti, kecuali sedang mengisi formulir
  window.addEventListener('storage', e => { if (e.key === KEY) { const lama = S.sync && S.sync.rahasia; S = load(); if (lama !== (S.sync && S.sync.rahasia)) bersama.sambung(); if (!F) render(); } });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', theme);
  if (!BR && 'serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
  if (S.wallets.length) keep();
  syncApps(); pull(); rutinSekarang(); kirimIngat();
  theme(); render(true); terimaBagikan();
  if (S.pin) kunci('buka');
  // sambungan ditutup saat aplikasi di latar, supaya hemat baterai dan kuota
  if (S.sync) save();
  const sambungkan = () => { if (S.sync && !document.hidden) bersama.sambung(); };
  document.addEventListener('visibilitychange', () => { if (document.hidden) bersama.jeda(); else sambungkan(); });
  window.addEventListener('online', sambungkan); sambungkan();
})();
