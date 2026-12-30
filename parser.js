/* Mengubah kalimat sehari-hari dan teks struk menjadi data transaksi. Tanpa jaringan. */
(function (root) {
  'use strict';

  const UNIT = { satu: 1, dua: 2, tiga: 3, empat: 4, lima: 5, enam: 6, tujuh: 7, delapan: 8, sembilan: 9 };
  const SPECIAL = { sepuluh: 10, sebelas: 11, seratus: 100, seribu: 1000, sejuta: 1e6 };
  const SCALE = ['belas', 'puluh', 'ratus', 'ribu', 'juta'];
  const SLANG = { goceng: 5000, ceban: 10000, noban: 20000, goban: 50000, gocap: 50000, cepek: 100000 };
  const BULAN = ['jan', 'feb', 'mar', 'apr', 'mei', 'jun', 'jul', 'agu', 'sep', 'okt', 'nov', 'des'];

  const sen = n => Math.round(n * 100) / 100; // nominal: dua angka di belakang koma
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
        ? +raw.replace(/,\d{1,2}$/, '').replace(/[.,]/g, '') + +('0.' + ((/^.*\d{3},(\d{1,2})$/.exec(raw) || [])[1] || '0'))
        : parseFloat(raw.replace(',', '.'));
      if (/^(ribu|rebu|rb|k)/.test(unit)) v *= 1e3;
      if (/^(juta|jt)/.test(unit)) v *= 1e6;
      const cur = { value: sen(v), start: m.index, end: m.index + m[0].length, strong: !!unit || !!m[1] || v >= 1000, juta: /^(juta|jt)/.test(unit) };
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

  /* ---------- Struk ----------
     Membaca per baris: toko di kepala struk, barang (jumlah, harga, diskon), lalu baris total.
     Hasil OCR sering salah satu-dua huruf, jadi kata kunci dicocokkan dengan toleransi. */
  // jarak edit, berhenti begitu melewati batas
  function beda(a, b, maks) {
    if (Math.abs(a.length - b.length) > maks) return maks + 1;
    let p = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) {
      const q = [i]; let k = i;
      for (let j = 1; j <= b.length; j++) { q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); k = Math.min(k, q[j]); }
      if (k > maks) return maks + 1;
      p = q;
    }
    return p[b.length];
  }
  const huruf = s => s.toLowerCase().replace(/0/g, 'o').replace(/[1|!]/g, 'l').replace(/5/g, 's').replace(/8/g, 'b').replace(/[^a-z ]+/g, ' ').replace(/\s+/g, ' ').trim();
  const samar = s => s.replace(/l/g, 'i');
  const mirip = (kata, target) => beda(samar(kata), samar(target), target.length >= 9 ? 2 : target.length >= 5 ? 1 : 0) <= (target.length >= 9 ? 2 : target.length >= 5 ? 1 : 0);
  const punya = (l, ...t) => { const k = huruf(l).split(' '); return t.some(x => k.some(w => mirip(w, x))); };

  // [kunci merek, nama, kata khas di kepala struk (dipisah |), kategori]
  const TOKO = [
    ['alfamidi', 'Alfamidi', 'alfamidi|midi utama', 'harian'], ['alfamart', 'Alfamart', 'alfamart|alfaria|alfa tower', 'harian'],
    ['pointcoffee', 'Point Coffee', 'point coffee|point cafe', 'makan'], ['indomaret', 'Indomaret', 'indomaret|indomarco', 'harian'],
    ['familymart', 'FamilyMart', 'familymart|family mart|fajar mitra indah', 'harian'], ['lawson', 'Lawson', 'lawson|lancar wiguna', 'harian'],
    ['circlek', 'Circle K', 'circle k|circleka', 'harian'], ['superindo', 'Super Indo', 'superindo|super indo|lion super', 'harian'],
    ['hypermart', 'Hypermart', 'hypermart|matahari putra', 'harian'], ['transmart', 'Transmart', 'transmart|trans retail|carrefour', 'harian'],
    ['lottemart', 'Lotte Mart', 'lottemart|lotte mart|lotte shopping|lotte grosir', 'harian'], ['yogya', 'Yogya', 'yogya|toserba yogya|griya yogya', 'harian'],
    ['hero', 'Hero Supermarket', 'hero supermarket', 'harian'], ['tuku', 'Toko Kopi Tuku', 'kopi tuku|tuku', 'makan'],
    ['fore', 'Fore Coffee', 'fore coffee|fore kopi', 'makan'], ['kopijaya', 'Toko Kopi Jaya', 'kopi jaya', 'makan'],
    ['kopikenangan', 'Kopi Kenangan', 'kopi kenangan|kenangan', 'makan'], ['janjijiwa', 'Janji Jiwa', 'janji jiwa', 'makan'],
    ['starbucks', 'Starbucks', 'starbucks|sari coffee', 'makan'], ['tomoro', 'Tomoro Coffee', 'tomoro', 'makan'], ['kopijago', 'Jago Coffee', 'jago coffee|kopi jago', 'makan'],
    ['mcdonalds', "McDonald's", 'mcdonalds|mcdonald s|rekso nasional', 'makan'], ['kfc', 'KFC', 'kfc|fastfood indonesia|fast food indonesia', 'makan'],
    ['mixue', 'Mixue', 'mixue', 'makan'], ['chatime', 'Chatime', 'chatime', 'makan'], ['jco', 'J.CO', 'j co|jco', 'makan'],
    ['guardian', 'Guardian', 'guardian', 'kesehatan'], ['watsons', 'Watsons', 'watsons', 'kesehatan'], ['kimiafarma', 'Kimia Farma', 'kimia farma', 'kesehatan'], ['k24', 'Apotek K-24', 'apotek k', 'kesehatan'],
    ['ikea', 'IKEA', 'ikea|rumah mebel', 'gaya'], ['uniqlo', 'UNIQLO', 'uniqlo|fast retailing', 'gaya'], ['miniso', 'MINISO', 'miniso', 'gaya'], ['gramedia', 'Gramedia', 'gramedia', 'pendidikan'],
    ['pertamina', 'Pertamina', 'pertamina|spbu', 'transport'], ['shell', 'Shell', 'shell', 'transport']
  ];
  function cariToko(baris) {
    const kepala = baris.slice(0, 12).concat(baris.slice(-6));
    for (const l of kepala) {
      const w = huruf(l).split(' ');
      for (const [kunci, nama, pola, cat] of TOKO) {
        for (const p of pola.split('|')) {
          const t = p.split(' '), n = t.length;
          for (let i = 0; i + n <= w.length; i++) if (t.every((x, j) => (n === 1 && x.length < 5 ? w[i + j] === x : mirip(w[i + j], x)))) return { kunci, nama, cat };
          // OCR kadang memisah satu kata: "ALFA MART"
          if (n === 1 && p.length >= 7) for (let i = 0; i + 1 < w.length; i++) if (mirip(w[i] + w[i + 1], p)) return { kunci, nama, cat };
        }
      }
    }
    return null;
  }

  // Angka uang yang rusak sedikit: "43.7O0", "l2,500", "6 200" (spasi setelah pemisah), "(2,000)", "-500", "12.500,00"
  function rapiAngka(l) {
    return l.replace(/[A-Za-z0-9|]*[0-9][A-Za-z0-9|]*(?:\s?[.,]\s?[A-Za-z0-9|]{3})+(?![A-Za-z0-9])/g, m => {
      const t = m.replace(/\s/g, ''), d = (t.match(/\d/g) || []).length;
      const u = t.replace(/[oOQD]/g, '0').replace(/[lI|i]/g, '1').replace(/[sS]/g, '5').replace(/B/g, '8').replace(/[zZ]/g, '2');
      return d * 2 >= t.replace(/[.,]/g, '').length && /^\d{1,3}(?:[.,]\d{3})+$/.test(u) ? u : m.replace(/(\d)\s?([.,])\s?(\d{3})(?!\d)/g, '$1$2$3');
    });
  }
  const UANG = /(^|[\s(:=xX@*RrPp-])([-(]?)\s?(?:rp\.?\s?)?(\d{1,3}(?:[.,]\d{3})+|\d{3,7})(?:[.,](\d{2}))?(?=$|[\s)=xX*-]|[.,](?:\s|$))/gi;
  function uang(l) {
    const r = []; let m; UANG.lastIndex = 0;
    while ((m = UANG.exec(l))) {
      const v = +m[3].replace(/[.,]/g, '') + +(m[4] || 0) / 100, i = m.index + m[1].length;
      if (v >= 50) r.push({ v, i, minus: /[-(]/.test(m[2]) || /[-(]\s?$/.test(l.slice(0, i)), pisah: /[.,]/.test(m[3]) });
      UANG.lastIndex = m.index + m[0].length;
    }
    return r;
  }
  const JENIS = l => {
    const h = huruf(l), ada = (...t) => punya(l, ...t), total = ada('total', 'jumlah', 'tagihan') || /\bttl\b/.test(h);
    if (ada('kembalian', 'kembali', 'change')) return 'kembali';
    if (ada('hemat', 'penghematan') || (total && (ada('diskon', 'discount', 'potongan', 'voucher', 'promo') || /\bdis[ck]\b/.test(h)))) return 'totaldisk';
    if (/\bsub\b|\bsubtotal|\bsubtotai/.test(h) || ada('subtotal') || /harga juai|harga jual|total (item|ltem|item|qty|barang|harga|produk)/.test(h) || (total && ada('item'))) return 'sub';
    if (/^layanan (konsumen|peianggan|pelanggan)/.test(h)) return 'info';
    if (/^(ppn|dpp|pbi|pbl|pb|pajak|tax|service|servis|biaya|layanan|ongkir|pembuiatan|pembulatan|rounding|admin)\b/.test(h) || ada('pembulatan', 'service charge')) return 'biaya';
    if (/^grand\b/.test(h) || total) return 'total';
    if (/^(tunai|cash|debit|debet|kredit|credit|qris|gopay|ovo|dana|shopeepay|linkaja|kartu|card|edc|bca|bri|bni|mandiri|non tunai|bayar|dibayar|payment|flazz|e money|emoney|brizzi|tapcash|isaku|i saku|virgo)\b/.test(h) || (h.split(' ')[0] || '').length > 4 && mirip(h.split(' ')[0], 'tunai')) return 'bayar';
    if (/^(disc|disk|dlsc|diskon|dlskon|discount|potongan|pot|voucher|voucer|vc|promo|cashback|hemat|member)\b/.test(h) || ada('diskon', 'discount', 'voucher', 'potongan')) return 'diskon';
    if (/^(npwp|telp|teip|tlp|phone|kasir|cashier|bon|no|nota|struk|receipt|order|meja|table|tgl|tanggal|date|jam|time|jl|jln|jalan|kritik|sms|wa|call|layanan|email|www|http|member|poin|point|stamp|terima|harga|barang|ref|trx|trace|approval|terminal|id|antrian|queue|pax|server|waiter)\b/.test(h) && !/^(point coffee)/.test(h)) return 'info';
    return '';
  };
  const NAMA_SAMPAH = /^(pcs|qty|item|harga|nama|jml|x|rp|idr|total|unit|barang|deskripsi)( |$)/i;

  function parseReceipt(text, now) {
    now = now || new Date();
    const lines = String(text || '').split(/\n+/).map(l => rapiAngka(l.replace(/[‘’`´“”"]/g, '').replace(/[—–]/g, '-')).replace(/\s+/g, ' ').trim()).filter(l => /[a-z0-9]/i.test(l));
    const toko = cariToko(lines);

    /* barang */
    const items = [], v = { total: [], sub: 0, disk: 0, biaya: 0, bayar: 0, kembali: 0 }; let gantung = '', selesai = false, cara = '';
    lines.forEach((l, n) => {
      let j = JENIS(l); if (!j) { const m = /^\W*(?:[^\s]{1,3}\s+){1,2}(?=\S{3})/.exec(l); if (m && !/^\W*\d+\s*[xX]?\s/.test(l)) { const k = JENIS(l.slice(m[0].length)); if (k === 'info' || k === 'biaya') j = k; } } // coretan di tepi foto ikut terbaca di depan baris
      const u = uang(l), akhir = u.length ? u[u.length - 1] : null;
      if (j === 'info') { gantung = ''; return; }
      if (j === 'total') { const kuat = /^grand|bayar|tagihan|pembayaran/.test(huruf(l)) ? 3 : punya(l, 'belanja') ? 2 : 1; if (akhir) v.total.push({ v: akhir.v, kuat, n }); if (akhir || items.length) selesai = true; gantung = ''; return; }
      if (j === 'sub') { if (akhir && akhir.v >= 100) { v.sub = v.sub || akhir.v; selesai = true; } gantung = ''; return; }
      if (j === 'totaldisk') { if (akhir) v.disk = Math.max(v.disk, akhir.v); if (items.length) selesai = true; return; }
      if (j === 'kembali') { if (akhir) v.kembali = akhir.v; selesai = true; return; }
      if (j === 'bayar') { cara = cara || l; if (akhir) v.bayar = sen(v.bayar + akhir.v); if (items.length) selesai = true; return; }
      if (j === 'biaya') { if (akhir && !/=|\bdpp|\bdasar/i.test(l) && !(akhir.minus && /ppn|pajak|tax/i.test(l)) && (akhir.pisah || akhir.v < 1e5)) v.biaya = sen(v.biaya + (akhir.minus ? -akhir.v : akhir.v)); return; }
      if (j === 'diskon' || (akhir && akhir.minus && items.length && !selesai && !/[a-z]{4}/i.test(l.replace(/rp|idr/gi, '')))) {
        if (!akhir) return;
        const t = items[items.length - 1]; if (t && !selesai && akhir.v < t.total + 1) t.disc = sen(t.disc + akhir.v); else v.lepas = sen((v.lepas || 0) + akhir.v); return;
      }
      if (selesai || !u.length) { gantung = !selesai && /[a-z]{3}/i.test(l) && n > 0 ? l : ''; return; }
      if (/\d{1,2}[-/.:]\d{2}[-/.:]\d{2,4}|\b\d{1,2}[ -](jan|feb|mar|apr|mei|may|jun|jul|agu|aug|sep|okt|oct|nov|des|dec)[a-z]*\.?[ -]\d{2,4}\b/i.test(l)) { gantung = ''; return; }
      // angka uang yang berderet di ujung kanan: harga satuan dan jumlah
      const ekor = u.slice(-2), s = akhir.v; let awal = akhir.i, harga = s, qty = 1;
      if (s < 100) return;
      if (ekor.length === 2 && /^[\d.,\s()xX@*=rpRP:]*$/.test(l.slice(ekor[0].i, akhir.i)) && ekor[0].v <= s * 1.0001) { harga = ekor[0].v; awal = ekor[0].i; }
      let nama = l.slice(0, awal).replace(/\b(rp|idr)\.?\s*$/i, '').replace(/[@=:*]+\s*$/, '').trim(), m;
      if ((m = /(?:^|\s)(\d{1,3})\s*(?:pcs|pc|bh|btl|pak|pck|x|X|kg|gr|unit|item)?\s*[xX@*]?\s*$/i.exec(nama)) && +m[1] > 0 && (m.index > 0 || !/[a-z]{3}/i.test(nama))) { qty = +m[1]; nama = nama.slice(0, m.index).trim(); }
      else if ((m = /^(\d{1,3})\s*[xX]?\s+(?=[a-z])/i.exec(nama))) { qty = +m[1]; nama = nama.slice(m[0].length).trim(); }
      if (harga !== s) { const q = s / harga; if (Math.abs(q - Math.round(q)) < .001 && q < 1000) qty = Math.round(q); else if (qty * harga !== s) harga = sen(s / qty); }
      else if (qty > 1) harga = sen(s / qty);
      nama = nama.replace(/[^\p{L}\p{N}%&/.+\-' ]+/gu, ' ').replace(/^[\s.\-]+|[\s.\-]+$/g, '').replace(/\s+/g, ' ');
      nama = nama.replace(/^(?:(?!es |mi |ac |uc )[^\s]{1,2} )+(?=[A-Za-z]{4})/i, '');
      if ((nama.match(/[a-z]/gi) || []).length < 3 || NAMA_SAMPAH.test(nama)) { if (!gantung) return; nama = gantung.replace(/[^\p{L}\p{N}%&/.+\-' ]+/gu, ' ').replace(/^\d+\s*[xX.]\s+/, '').trim(); } // nama di baris atas, angka di bawahnya
      gantung = '';
      items.push({ nama: nama.slice(0, 40), qty, harga, total: s, disc: 0, minus: akhir.minus, lain: ekor.length === 2 ? ekor[0].v * qty : 0 });
    });
    // baris minus yang punya nama (mis. "PROMO JSM -2,000") adalah diskon barang sebelumnya
    for (let i = items.length - 1; i >= 0; i--) if (items[i].minus) { const [x] = items.splice(i, 1); if (items[i - 1] && x.total <= items[i - 1].total) items[i - 1].disc = sen(items[i - 1].disc + x.total); else v.lepas = sen((v.lepas || 0) + x.total); }

    /* total: baris total, lalu dicek silang dengan jumlah barang dan uang bayar */
    // Tiap angka di struk saling menguatkan: baris total, uang bayar dikurangi kembalian, subtotal dikurangi diskon, dan jumlah barang. Yang paling banyak didukung menang.
    const jum = () => sen(items.reduce((a, x) => a + x.total, 0)), potong = sen(items.reduce((a, x) => a + x.disc, 0) + (v.lepas || 0)), disk = v.disk || potong;
    const tunai = v.kembali && v.bayar > v.kembali ? sen(v.bayar - v.kembali) : 0, dariSub = v.sub ? sen(v.sub - disk + v.biaya) : 0, suara = {};
    const pilih = (x, n) => { x = sen(x); if (x > 0) suara[x] = (suara[x] || 0) + n; };
    v.total.sort((a, b) => b.kuat - a.kuat || b.n - a.n); const tertulis = v.total.length ? v.total[0].v : 0;
    pilih(tertulis, 3); v.total.slice(1).forEach(x => pilih(x.v, 1)); pilih(tunai, 2); pilih(dariSub, 2); [...new Set([jum() - disk + v.biaya, jum() - potong + v.biaya, jum() + v.biaya])].forEach(x => pilih(x, 2));
    let total = 0; Object.keys(suara).forEach(k => { if (!total || suara[k] > suara[total] || (suara[k] === suara[total] && +k === tertulis)) total = +k; });
    if (suara[total] === 2 && !tertulis) total = tunai || (items.length || v.sub ? dariSub || Math.max(0, sen(jum() - disk + v.biaya)) : 0);
    // satu angka barang salah baca (7,500 jadi 1,500 atau 71,500): diganti hanya bila hasilnya membuat seluruh struk pas dan angkanya memang mirip
    const kotor = sen(total + disk - v.biaya), beda1 = sen(kotor - jum());
    if (total && beda1 && items.length && suara[total] > 3) { const c = items.filter(x => x.total + beda1 >= 100 && (x.lain === sen(x.total + beda1) || beda(String(x.total), String(sen(x.total + beda1))) <= 1)); if (c.length === 1) { c[0].total = sen(c[0].total + beda1); } }
    const jumlah = jum(), disc = v.disk && (sen(jumlah - v.disk + v.biaya) === total || dariSub === total) ? v.disk : Math.max(v.disk, potong);
    const bukti = [tunai, dariSub, jumlah - disc + v.biaya, jumlah - disc, jumlah + v.biaya].map(sen).filter(x => x > 0);
    const guessed = !tertulis && !(tunai && tunai === total && sen(jumlah - disc + v.biaya) === total);
    const formatted = lines.flatMap(l => uang(l).filter(x => x.pisah).map(x => x.v));
    const cand = [...new Set(formatted.filter(x => x >= 500 && x < 1e8))].sort((a, b) => b - a);
    if (!total) total = cand[0] || 0;

    let date = null;
    const okDate = (y, m, d) => {
      y = +y; if (y < 100) y += 2000;
      const x = new Date(y, m - 1, +d);
      if (x.getMonth() === m - 1 && x.getDate() === +d && x <= now && y >= 2015) date = iso(x);
    };
    for (const l of lines) {
      let m;
      if ((m = /\b(20\d\d)\s?[-/.]\s?(\d{1,2})\s?[-/.]\s?(\d{1,2})\b/.exec(l))) okDate(m[1], +m[2], m[3]);
      if (!date && (m = /(?:^|[^\d.])(\d{1,2})\s?[-/.]\s?(\d{1,2})\s?[-/.]\s?(20\d\d|\d\d)(?![\d.])/.exec(l))) okDate(m[3], +m[2], m[1]);
      if (!date && (m = /\b(\d{1,2})[\s-]+(jan|feb|mar|apr|mei|may|jun|jul|agu|aug|sep|okt|oct|nov|des|dec)[a-z]*\.?[\s-]+(20\d\d|\d\d)\b/i.exec(l))) {
        const k = { may: 'mei', aug: 'agu', oct: 'okt', dec: 'des' }[m[2].toLowerCase()] || m[2].toLowerCase();
        okDate(m[3], BULAN.indexOf(k) + 1, m[1]);
      }
      if (date) break;
    }
    const merchant = toko ? toko.nama : titleCase((lines.slice(0, 6).find(l => (l.match(/[a-z]/gi) || []).length >= 4 && !/^(jl|jln|jalan)\b|telp|www|npwp|struk|receipt|\d{4,}/i.test(l) && !uang(l).length) || '')
      .replace(/[^\p{L}\p{N}&.\- ]+/gu, ' ').replace(/\s+/g, ' ').trim().slice(0, 40).toLowerCase());
    const cocok = !!total && bukti.includes(total);
    return { type: 'out', amt: total, guessed, cocok, alts: cocok ? [] : cand.filter(x => x !== total && x !== disc).slice(0, 4), disc: disc < total * 20 ? disc : 0, cat: (toko && toko.cat) || guessCat(text.toLowerCase(), 'out'), wallet: null, to: null, note: merchant, toko: toko ? toko.kunci : null,
      isi: items.map(x => ({ n: titleCase(x.nama.toLowerCase()), q: x.qty, t: x.total, d: x.disc })), biaya: v.biaya, bayar: cara ? huruf(cara) : '', date: date || iso(now), dateFound: !!date };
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
      const a = m[1].replace(/[.,]+$/, ''), k = /[.,](\d{2})$/.exec(a), v = +(k ? a.slice(0, k.index) : a).replace(/[.,]/g, '') + (k ? +k[1] / 100 : 0);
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

  const api = { parseText, parseReceipt, cariToko, parseNotif, FINANCE, guessCat, iso };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Parser = api;
})(this);
