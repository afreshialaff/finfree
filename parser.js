/* Mengubah kalimat sehari-hari dan teks struk menjadi data transaksi. Tanpa jaringan. */
(function (root) {
  'use strict';

  const UNIT = { satu: 1, dua: 2, tiga: 3, empat: 4, lima: 5, enam: 6, tujuh: 7, delapan: 8, sembilan: 9 };
  const SPECIAL = { sepuluh: 10, sebelas: 11, seratus: 100, seribu: 1000, sejuta: 1e6 };
  const SCALE = ['belas', 'puluh', 'ratus', 'ribu', 'juta'];
  const SLANG = { goceng: 5000, ceban: 10000, noban: 20000, goban: 50000, gocap: 50000, cepek: 100000 };
  const BULAN = ['jan', 'feb', 'mar', 'apr', 'mei', 'jun', 'jul', 'agu', 'sep', 'okt', 'nov', 'des'];

  const pad = n => String(n).padStart(2, '0');
  const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

  // "dua puluh delapan ribu" -> "28000"
  function wordsToDigits(s) {
    const t = s.split(/\s+/);
    const out = [];
    for (let i = 0; i < t.length;) {
      if (SLANG[t[i]]) { out.push(String(SLANG[t[i++]])); continue; }
      if (!(t[i] in UNIT) && !(t[i] in SPECIAL)) { out.push(t[i++]); continue; }
      let total = 0, group = 0, last = 0;
      while (i < t.length && (t[i] in UNIT || t[i] in SPECIAL || SCALE.includes(t[i]))) {
        const w = t[i++];
        if (w in UNIT) { last = UNIT[w]; group += last; }
        else if (w === 'seribu') total += 1000;
        else if (w === 'sejuta') total += 1e6;
        else if (w in SPECIAL) group += SPECIAL[w];
        else if (w === 'belas') group += 10;
        else if (w === 'puluh') group += last * 9;
        else if (w === 'ratus') group += last * 99;
        else if (w === 'ribu') { total += (group || 1) * 1000; group = 0; }
        else if (w === 'juta') { total += (group || 1) * 1e6; group = 0; }
      }
      out.push(String(total + group));
    }
    return out.join(' ');
  }

  function normalize(text) {
    let s = ' ' + text.toLowerCase().replace(/[“”"']/g, '').replace(/\s+/g, ' ').trim() + ' ';
    s = s.replace(/\bsatu setengah (juta|ribu)\b/g, '1,5 $1').replace(/\bsetengah juta\b/g, '500 ribu');
    // jaga tanda baca pemisah agar tidak menempel ke kata bilangan
    s = s.replace(/([a-z])([,;])/g, '$1 $2');
    return wordsToDigits(s.trim());
  }

  function findAmounts(s) {
    const re = /(?<![a-z0-9.,])(rp\.?\s*)?(\d{1,3}(?:[.,]\d{3})+(?:,\d{1,2})?|\d+(?:[.,]\d+)?)\s*(ribuan|ribu|rebu|rb|k|jutaan|juta|jt)?(?![a-z0-9])/g;
    const list = [];
    let m;
    while ((m = re.exec(s))) {
      const raw = m[2], unit = m[3] || '';
      let v = /^\d{1,3}([.,]\d{3})+(,\d{1,2})?$/.test(raw)
        ? parseInt(raw.replace(/,\d{1,2}$/, '').replace(/[.,]/g, ''), 10)
        : parseFloat(raw.replace(',', '.'));
      if (/^(ribu|rebu|rb|k)/.test(unit)) v *= 1e3;
      if (/^(juta|jt)/.test(unit)) v *= 1e6;
      const cur = { value: Math.round(v), start: m.index, end: m.index + m[0].length, strong: !!unit || !!m[1] || v >= 1000, juta: /^(juta|jt)/.test(unit) };
      const prev = list[list.length - 1];
      // "1 juta 500 ribu"
      if (prev && prev.juta && cur.strong && cur.value < 1e6 && /^\s*$/.test(s.slice(prev.end, cur.start))) {
        prev.value += cur.value; prev.end = cur.end; prev.juta = false;
        continue;
      }
      list.push(cur);
    }
    return list;
  }

  const CAT = [
    ['tagihan', /\b(listrik|pln|token|pdam|air pam|wifi|internet|indihome|pulsa|paket data|kuota|kos|kost|kontrakan|sewa|cicilan|angsuran|bpjs|pajak|iuran)\b/],
    ['transport', /\b(bensin|pertalite|pertamax|parkir|tol|ojek|ojol|gojek|goride|gocar|grab ?bike|grab ?car|maxim|taksi|bus|kereta|krl|mrt|lrt|angkot|tiket pesawat|servis motor|bengkel|ban)\b/],
    ['kesehatan', /\b(obat|apotek|apotik|dokter|klinik|rumah sakit|vitamin|masker|periksa)\b/],
    ['pendidikan', /\b(buku|kursus|spp|kuliah|sekolah|les|seminar|fotokopi|print|alat tulis)\b/],
    ['hiburan', /\b(nonton|bioskop|film|netflix|spotify|game|konser|karaoke|liburan|wisata|langganan)\b/],
    ['sosial', /\b(sedekah|zakat|infak|donasi|kado|hadiah|kondangan|amplop|patungan|arisan)\b/],
    ['harian', /\b(sabun|sampo|deterjen|beras|minyak|telur|sayur|gas|galon|indomaret|alfamart|supermarket|pasar|tisu|popok|belanja bulanan|warung)\b/],
    ['makan', /\b(makan|sarapan|nasi|kopi|coffee|ngopi|teh|jajan|bakso|mie|mi ayam|ayam|sate|roti|snack|cemilan|camilan|minum|es|boba|matcha|susu|martabak|gorengan|gofood|grabfood|shopeefood|kfc|mcd|pizza|burger|restoran|resto|cafe|kafe|padang|warteg|seblak|dimsum)\b/],
    ['gaya', /\b(baju|celana|sepatu|tas|kaos|jaket|skincare|makeup|parfum|shopee|tokopedia|lazada|checkout|potong rambut|salon|hp|laptop|aksesoris|jam tangan)\b/]
  ];
  const CAT_IN = [
    ['gaji', /\b(gaji|gajian|upah|honor)\b/],
    ['bonus', /\b(bonus|thr|insentif|cashback|refund|hadiah)\b/],
    ['usaha', /\b(jual|jualan|penjualan|omzet|dagang|usaha|proyek|freelance|klien)\b/]
  ];
  function guessCat(s, type) {
    const hit = (type === 'in' ? CAT_IN : CAT).find(c => c[1].test(s));
    return hit ? hit[0] : null;
  }

  const KIND = [
    ['ewallet', /\b(e-?wallet|e wallet|dompet digital|gopay|go-pay|ovo|dana|shopee ?pay|spay|link ?aja|qris)\b/],
    ['cash', /\b(tunai|cash|kontan|dompet tunai|uang tunai)\b/],
    ['bank', /\b(rekening(?: utama)?|bank|debit|atm|transfer bank|bca|bri|bni|mandiri|bsi|jago|seabank)\b/]
  ];
  const escRe = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  function findWallets(s, wallets) {
    const hits = [];
    wallets.forEach(w => {
      const i = s.search(new RegExp(`(?<![a-z0-9])${escRe(w.name.toLowerCase())}(?![a-z0-9])`));
      if (i >= 0) hits.push({ id: w.id, i, word: w.name.toLowerCase() });
    });
    KIND.forEach(([kind, re]) => {
      const m = re.exec(s);
      if (!m || hits.some(h => m.index >= h.i && m.index < h.i + h.word.length)) return;
      const w = wallets.find(x => x.kind === kind && !hits.some(h => h.id === x.id));
      if (w) hits.push({ id: w.id, i: m.index, word: m[0] });
    });
    return hits.sort((a, b) => a.i - b.i);
  }

  function takeDate(s, now) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    let m;
    const cut = re => { s = s.replace(re, ' '); };
    if (/\b(kemarin lusa|kemaren lusa|2 hari (yang )?lalu)\b/.test(s)) { d.setDate(d.getDate() - 2); cut(/\b(kemarin lusa|kemaren lusa|2 hari (yang )?lalu)\b/); }
    else if ((m = /\b(\d{1,2}) hari (yang )?lalu\b/.exec(s))) { d.setDate(d.getDate() - +m[1]); cut(m[0]); }
    else if (/\b(kemarin|kemaren|semalam|tadi malam)\b/.test(s)) {
      if (!/\btadi malam\b/.test(s) || now.getHours() < 18) d.setDate(d.getDate() - 1);
      cut(/\b(kemarin|kemaren|semalam|tadi malam)\b/);
    } else if ((m = /\b(?:tanggal|tgl) (\d{1,2})\b/.exec(s)) && +m[1] >= 1 && +m[1] <= 31) {
      const day = +m[1];
      let x = new Date(d.getFullYear(), d.getMonth(), day);
      if (x > d) x = new Date(d.getFullYear(), d.getMonth() - 1, day);
      if (x.getDate() === day) d.setTime(x.getTime());
      cut(m[0]);
    } else cut(/\bhari ini\b/);
    return { s, date: iso(d) };
  }

  const FILLER = /\b(tadi|barusan|abis|habis|aku|saya|gue|gw|beli|bayar|pakai|pake|via|lewat|dengan|seharga|harga|harganya|sebesar|senilai|rp|dari|ke|di|masuk|dapat|dapet|terima|menerima|pengeluaran|pemasukan|pagi ini|catat|total|totalnya|top ?up|isi saldo|pindah|pindahkan|transfer|tarik tunai|diskon|voucher|hemat|potongan|promo|terus|lalu)\b/g;
  const titleCase = s => s.replace(/(^|\s)([a-z])/g, (_, a, b) => a + b.toUpperCase());

  function parseOne(part, wallets, now) {
    const dt = takeDate(part, now);
    let s = dt.s;
    let nums = findAmounts(s);
    if (nums.some(n => n.strong)) nums = nums.filter(n => n.strong);
    else nums = nums.filter(n => n.value > 0).map(n => ({ ...n, value: n.value * 1000 })); // "kopi 28" lazimnya 28 ribu
    const isDisc = n => /\b(diskon|voucher|potongan|hemat|promo|cashback)(nya)?( rp)?\s*$/.test(s.slice(0, n.start));
    const disc = nums.find(isDisc);
    const amounts = nums.filter(n => n !== disc);

    let type = 'out';
    if (/\b(top ?up|isi saldo|pindah|pindahkan|tarik tunai)\b/.test(s)) type = 'move';
    else if (/\b(gaji|gajian|masuk|terima|menerima|dapat|dapet|bonus|thr|refund|dibayar|pemasukan|jual|jualan|penjualan|honor|omzet)\b/.test(s)) type = 'in';

    const hits = findWallets(s, wallets);
    let wallet = null, to = null;
    if (type === 'move') {
      const from = hits.find(h => /\b(dari|pakai|pake|via)\s*$/.test(s.slice(0, h.i)));
      if (/\btarik tunai\b/.test(s)) {
        to = (wallets.find(w => w.kind === 'cash') || {}).id || null;
        wallet = (from || hits.find(h => h.id !== to) || {}).id || null;
      } else {
        wallet = from ? from.id : null;
        to = (hits.find(h => h !== from) || {}).id || null;
      }
      if (!wallet) wallet = (wallets.find(w => w.id !== to) || {}).id || null;
    } else if (hits.length) wallet = hits[hits.length - 1].id;

    let name = s;
    nums.slice().sort((a, b) => b.start - a.start).forEach(n => { name = name.slice(0, n.start) + ' ' + name.slice(n.end); });
    // buang nama dompet hanya bila memang disebut sebagai cara bayar
    hits.forEach(h => { name = name.replace(new RegExp(`(?<![a-z0-9])${escRe(h.word)}(?![a-z0-9])`), ' '); });
    name = name.replace(FILLER, ' ').replace(/[^\p{L}\p{N}&\-/ ]+/gu, ' ').replace(/\s+/g, ' ').trim();

    return {
      type, amt: amounts[0] ? amounts[0].value : 0,
      alts: [...new Set(amounts.slice(1).map(n => n.value))],
      disc: disc && type === 'out' ? disc.value : 0,
      cat: guessCat(s, type), wallet, to, note: titleCase(name), date: dt.date
    };
  }

  function parseText(text, wallets, now) {
    now = now || new Date();
    const s = normalize(text);
    if (!s) return [];
    const bits = s.split(/\s*(?:\b(?:terus|trus|lalu|kemudian|dan|sama|plus)\b|[;\n]|,(?!\d))\s*/).filter(Boolean);
    const parts = [];
    let buf = '';
    bits.forEach(b => {
      const has = findAmounts(takeDate(b, now).s).length > 0;
      if (parts.length && !buf && (!has || /^(diskon|voucher|potongan|hemat|promo|pakai|pake)\b/.test(b))) {
        parts[parts.length - 1] += ' ' + b;
      } else if (has) { parts.push((buf ? buf + ' & ' : '') + b); buf = ''; }
      else buf += (buf ? ' & ' : '') + b;
    });
    if (buf) parts.push(buf);
    const res = parts.map(p => parseOne(p, wallets, now));
    // tanggal di awal kalimat berlaku untuk item berikutnya
    const today = iso(now);
    for (let i = 1; i < res.length; i++) if (res[i].date === today && res[0].date !== today) res[i].date = res[0].date;
    return res;
  }

  function parseReceipt(text, now) {
    now = now || new Date();
    const lines = text.split(/\n+/).map(l => l.replace(/(\d)\s?([.,])\s?(\d{3})(?!\d)/g, '$1$2$3').trim()).filter(Boolean);
    const money = l => {
      const r = [];
      const re = /(?<![\d.,:/])(?<!\d-)(\d{1,3}(?:[.,]\d{3})+|\d{3,7})(?:[.,]00)?(?![\d:/-])/g;
      let m;
      while ((m = re.exec(l))) r.push(parseInt(m[1].replace(/[.,]/g, ''), 10));
      return r.filter(v => v >= 100);
    };
    const RANK = [/grand\s*total|total\s*(bayar|tagihan|pembayaran)|kamu membayar|jumlah\s*bayar/i, /total\s*belanja/i, /\btotal\b/i, /\b(jumlah|amount|tagihan)\b/i];
    const NOT = /sub\s*-?total|total\s*(item|qty|diskon|hemat|penghematan|disc)|kembali/i;
    let total = 0;
    for (const re of RANK) {
      const hits = lines.filter(l => re.test(l) && !NOT.test(l)).map(l => money(l).pop()).filter(Boolean);
      if (hits.length) { total = hits[hits.length - 1]; break; }
    }
    const formatted = lines.flatMap(l => (l.match(/\d{1,3}(?:[.,]\d{3})+(?!\d)/g) || []).map(x => parseInt(x.replace(/[.,]/g, ''), 10)));
    const cand = [...new Set(formatted.filter(v => v >= 500 && v < 1e8))].sort((a, b) => b - a);
    const guessed = !total;
    if (!total) total = cand[0] || 0;

    let disc = 0;
    const dl = lines.find(l => /diskon|voucher|potongan|hemat|penghematan|discount/i.test(l) && money(l).length);
    if (dl) disc = money(dl).pop();

    let date = null;
    const okDate = (y, m, d) => {
      y = +y; if (y < 100) y += 2000;
      const x = new Date(y, m - 1, +d);
      if (x.getMonth() === m - 1 && x.getDate() === +d && x <= now && y >= 2015) date = iso(x);
    };
    for (const l of lines) {
      let m;
      if ((m = /\b(20\d\d)[-/.](\d{1,2})[-/.](\d{1,2})\b/.exec(l))) okDate(m[1], +m[2], m[3]);
      else if ((m = /\b(\d{1,2})[-/.](\d{1,2})[-/.](20\d\d|\d\d)\b/.exec(l))) okDate(m[3], +m[2], m[1]);
      else if ((m = /\b(\d{1,2})\s+(jan|feb|mar|apr|mei|may|jun|jul|agu|aug|sep|okt|oct|nov|des|dec)[a-z]*\.?\s+(20\d\d)\b/i.exec(l))) {
        const k = { may: 'mei', aug: 'agu', oct: 'okt', dec: 'des' }[m[2].toLowerCase()] || m[2].toLowerCase();
        okDate(m[3], BULAN.indexOf(k) + 1, m[1]);
      }
      if (date) break;
    }
    const merchant = (lines.slice(0, 6).find(l => (l.match(/[a-z]/gi) || []).length >= 4 && !/^(jl|jalan)\b|telp|www|npwp|struk|receipt|\d{4,}/i.test(l)) || '')
      .replace(/[^\p{L}\p{N}&.\- ]+/gu, ' ').replace(/\s+/g, ' ').trim().slice(0, 40);
    return { type: 'out', amt: total, guessed, alts: cand.filter(v => v !== total && v !== disc).slice(0, 4), disc, cat: guessCat(text.toLowerCase(), 'out'), wallet: null, to: null, note: titleCase(merchant.toLowerCase()), date: date || iso(now), dateFound: !!date };
  }


  /* ---------- Notifikasi bank & e-wallet ---------- */
  const EWALLET = /gopay|gojek|ovo|\bdana\b|shopee|link ?aja|doku|i\.?saku|astrapay/i;
  const FINANCE = /\b(bca|mybca|bri|brimo|bni|wondr|livin|mandiri|jago|seabank|bsi|byond|gopay|gojek|ovo|dana|shopee|shopeepay|linkaja|cimb|octo|permata|permatamobile|danamon|d-bank|jenius|blu|neobank|allo|flip|superbank|krom|btn|bale|ocbc|panin|maybank|uob|tmrw|muamalat|sinarmas|hibank|raya|doku|isaku|astrapay)\b/i;
  const N_SECRET = /\b(otp|kode (verifikasi|rahasia|keamanan|otp|akses)|verification code|one[- ]time)\b/i;
  const N_FAIL = /\b(gagal|dibatalkan|ditolak|tidak berhasil|belum (dibayar|berhasil|selesai)|menunggu pembayaran|menunggu konfirmasi|kedaluwarsa|kadaluarsa|failed|declined|jatuh tempo|segera bayar|tagihan (kamu|anda) (sudah )?(terbit|tersedia))\b/i;
  const N_PROMO = /\b(promo|diskon|hingga|s\/d|mulai dari|menangkan|berhadiah|voucher|pinjaman|paylater|klaim|yuk|ayo|buruan|gratis|kesempatan|undian|ajak teman|cuma|hanya)\b/i;
  const N_DONE = /\b(berhasil|sukses|telah|sudah|successful|success|completed|masuk|keluar|diterima|menerima|didebet|dikreditkan)\b/i;
  const N_IN = /\b((uang|dana|transfer|saldo) masuk|masuk (ke|sebesar|rp)|(menerima|terima|dapat|mendapat(kan)?) (uang|transfer|dana|saldo|pembayaran|kiriman|refund|rp|idr)|kamu (menerima|dapat)|dikreditkan|kredit|refund|pengembalian dana|bertambah|dikirimi|received|credited|cr)\b/i;
  const N_OUT = /\b((uang|dana|transfer|saldo) keluar|transfer (ke|kepada|berhasil|sebesar|rp|idr)|(pembayaran|bayar|belanja|pembelian|transaksi|payment|purchase)|debit|didebet|terdebet|tarik tunai|penarikan|berkurang|(kirim|mengirim|terkirim) (uang|dana|rp|idr)?|paid|spent|db)\b/i;

  function notifAmount(s) {
    const re = /(?:\brp|\bidr)\.?\s*(\d[\d.,]*)/gi;
    const all = [];
    let m;
    while ((m = re.exec(s))) {
      const v = parseInt(m[1].replace(/[.,]+$/, '').replace(/[.,]\d{2}$/, '').replace(/[.,]/g, ''), 10);
      if (!v) continue;
      const side = /\b(saldo( (akhir|anda|kamu|saat ini|tersisa|sekarang))*|sisa( saldo)?|limit|biaya( admin| transaksi| layanan)?|admin|fee|balance)( (adalah|menjadi|sebesar))?\s*:?\s*$/i.test(s.slice(0, m.index));
      all.push({ v, side });
    }
    const main = all.find(x => !x.side);
    return main ? main.v : 0;
  }
  function notifParty(s, type) {
    const words = type === 'in' ? 'dari|from' : 'di|ke|kepada|merchant|to|at';
    const re = new RegExp(`\\b(?:${words})\\s*:?\\s+([\\p{L}\\d][\\p{L}\\d&.'*\\-/ ]{1,40}?)(?=\\s+(?:sebesar|senilai|sejumlah|pada|berhasil|rp|idr|dengan|melalui|via|tgl|tanggal|telah|sudah|sukses|no\\b|rek\\b|menggunakan|pakai|dari|ke)\\b|[.,;:!()\\n]|\\s-\\s|$)`, 'giu');
    let m;
    while ((m = re.exec(s))) {
      const n = m[1].replace(/[*\dxX]{4,}/g, ' ').replace(/\s+/g, ' ').trim();
      if (n.length >= 3 && !/^(rekening|rek|saldo|akun|kamu|anda|nomor|no|kartu|bank|dompet|aplikasi|sini|dalam)\b/i.test(n)) return titleCase(n.toLowerCase()).slice(0, 40);
    }
    return '';
  }
  // null = bukan transaksi (OTP, promo, gagal). sure=false = perlu diperhatikan.
  function parseNotif(n, wallets) {
    const s = `${n.title || ''}. ${n.text || ''}`.replace(/\s*\n\s*/g, '. ').replace(/[ \t\u00a0]+/g, ' ');
    if (N_SECRET.test(s) || N_FAIL.test(s)) return null;
    const amt = notifAmount(s);
    if (!amt) return null;
    const isIn = N_IN.test(s), isOut = N_OUT.test(s), top = /\b(top ?up|isi saldo)\b/i.test(s);
    if (N_PROMO.test(s) && !N_DONE.test(s)) return null;
    if (/\bcashback (hingga|sampai)\b/i.test(s)) return null;
    const label = n.app || '', ew = EWALLET.test(label), d = new Date(n.time);
    const own = wallets.find(w => new RegExp(`\\b${escRe(w.name.toLowerCase())}\\b`).test(label.toLowerCase())) || wallets.find(w => w.kind === (ew ? 'ewallet' : 'bank')) || wallets[0];
    let type = isIn && !isOut ? 'in' : isOut && !isIn ? 'out' : /\b(transfer|dana|uang|saldo) masuk\b|\b(menerima|dikreditkan|refund)\b/i.test(s) ? 'in' : 'out';
    let wallet = own && own.id, to = null;
    if (top) {
      const e = ew ? own : wallets.find(w => w.kind === 'ewallet'), b = ew ? wallets.find(w => w.kind === 'bank') : own;
      if (e && b && e.id !== b.id) { type = 'move'; wallet = b.id; to = e.id; }
    }
    const note = type === 'move' ? 'Top up' : notifParty(s, type) || label;
    return { type, amt, disc: 0, cat: guessCat(s.toLowerCase(), type) || 'lain', wallet, to, note, date: iso(d), hm: `${pad(d.getHours())}:${pad(d.getMinutes())}`, sure: top || isIn !== isOut };
  }

  const api = { parseText, parseReceipt, parseNotif, FINANCE, guessCat, iso };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Parser = api;
})(this);
