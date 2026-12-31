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
        if (w in UNIT) { if (t[i - 2] in UNIT && group) { group -= last; last = last * 10 + UNIT[w]; } else last = UNIT[w]; group += last; } // "dua lima ribu" = 25 ribu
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
    s = s.replace(/\b(satu|dua|tiga|empat|lima|enam|tujuh|delapan|sembilan|\d+) setengah (juta|ribu)\b/g, (_, a, b) => `${UNIT[a] || a},5 ${b}`);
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
    ['harian', /\b(sabun|sampo|shampoo|deterjen|detergen|rinso|pasta gigi|pewangi|beras|minyak|telur|sayur|gas|galon|indomaret|alfamart|supermarket|pasar|tisu|popok|belanja bulanan|warung)\b/],
    ['makan', /\b(makan|sarapan|nasi|kopi|coffee|ngopi|teh|jajan|bakso|mie|mi ayam|ayam|kulit|kentang|crispy|latte|americano|cappuccino|geprek|soto|rendang|es krim|donat|kue|sate|roti|snack|cemilan|camilan|minum|es|boba|matcha|susu|martabak|gorengan|gofood|grabfood|shopeefood|kfc|mcd|pizza|burger|restoran|resto|cafe|kafe|padang|warteg|seblak|dimsum)\b/],
    ['gaya', /\b(baju|celana|rambut|jepit|sepatu|tas|kaos|jaket|skincare|makeup|parfum|shopee|tokopedia|lazada|checkout|potong rambut|salon|hp|laptop|aksesoris|jam tangan)\b/]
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
      alts: [...new Set(amounts.slice(1).map(n => n.value).concat(disc && type === 'out' && amounts[0] && amounts[0].value > disc.value ? sen(amounts[0].value - disc.value) : []))],
      disc: disc && type === 'out' ? disc.value : 0,
      cat: guessCat(s, type), wallet, to, note: titleCase(name), date: dt.date
    };
  }

  /* Belanja yang diceritakan panjang: "di indomaret roti 15 ribu susu 2 kotak 20 ribu ongkir 5 ribu diskon 3 ribu pakai gopay".
     Tiap nominal menutup satu potongan kalimat; potongan itu barang, biaya, diskon, atau total. Hasilnya satu catatan dengan rincian. */
  const BIAYA = /\b(ongkir|ongkos kirim|ongkos antar|pajak(?! (?:motor|mobil|kendaraan|bumi|rumah|stnk))|ppn|pb ?1|tax|tip|biaya (?:admin\w*|layanan|pelayanan|penanganan|pengiriman|kirim|antar|lain(?:nya|[- ]lain)?|aplikasi|jasa|servis|service|platform|packing|kemasan|bungkus|parkir|tambahan)(?: dan (?:pengiriman|layanan))?|admin|(?:service|servis) charge|layanan|penanganan|kemasan|packing)\b/;
  const DISKON = /\b((?:gratis|free|bebas) ongkir|diskon|discount|voucher|vocer|potongan|dipotong|hemat|promo|cashback)(?:nya)?\b/, TOTAL = /\b(total(?:nya)?|jumlah(?:nya)?|semua(?:nya)?|jadi(?:nya)?(?: semua)?)\b/;
  const SATUAN = 'porsi|gelas|botol|bungkus|kotak|buah|biji|pcs|piring|mangkok|cup|kaleng|dus|pak|lembar|potong|sachet|butir|ekor|bks|btl', PER = /\b(satunya|satuannya|harga satuan|satuan|per ?(?:item|porsi|gelas|botol|bungkus|kotak|buah|biji|pcs|piring|mangkok|cup|satu)|masing[- ]masing|@|an)\b/;
  function parseCerita(s, wallets, now) {
    if (/\b(top ?up|isi saldo|pindah|pindahkan|tarik tunai|gaji|gajian|bonus|thr|refund|pemasukan|jualan|penjualan|honor|omzet)\b/.test(s)) return null;
    const dt = takeDate(s, now); let k = ' ' + dt.s.replace(/\s+/g, ' ').trim() + ' ';
    const persen = []; k = k.replace(/(\d{1,2}(?:[.,]\d+)?) ?(?:persen|%)/g, (_, a) => { persen.push(parseFloat(a.replace(',', '.'))); return `§${persen.length - 1}§`; });
    let nums = findAmounts(k); const kuat = nums.some(n => n.strong);
    if (kuat) nums = nums.filter(n => n.strong); else nums = nums.filter((n, i) => n.value > 0 && !(n.value < 10 && nums[i + 1] && /^ [a-z ]+$/.test(k.slice(n.end, nums[i + 1].start)) && !/\b(dan|sama|terus|lalu|plus|tambah)\b/.test(k.slice(n.end, nums[i + 1].start)))).map(n => ({ ...n, value: n.value * 1000 }));
    let m; const re = /§(\d+)§/g; while ((m = re.exec(k))) nums.push({ pct: persen[+m[1]], start: m.index, end: m.index + m[0].length });
    nums.sort((a, b) => a.start - b.start); if (nums.length < 2) return null;
    const hits = findWallets(k, wallets), toko = cariToko([k]);
    // penjual: merek yang dikenal, atau "di ..." di awal cerita
    let penjual = toko ? toko.nama : '', buang = ''; const di = /\b(?:di|dari) ((?:(?!beli|belanja|pesan|pesen|order|harga)[a-z'&.-]+ ?){1,4}?)(?= *(?:,|;|:|\b(?:beli|belanja|pesan|pesen|order|ada|yaitu|isinya|itemnya|barangnya)\b))/.exec(k.slice(0, nums[0].start)); if (di) { buang = k.slice(0, di.index + di[0].length); if (!penjual) penjual = titleCase(di[1].trim()); }
    const pasar = /\b(?:di|dari|lewat|via) (shopee ?food|shopee|tokopedia|lazada|tik ?tok(?: shop)?|blibli|go ?food|grab ?food)\b/.exec(k); if (pasar && !penjual) { penjual = titleCase(pasar[1]); buang = pasar[0]; }
    const terus = /\b(terus|trus|lalu|kemudian|habis itu|abis itu)\b/.test(k);
    const bersih = x => { x = x.replace(/§\d+§/g, ' '); if (buang) x = x.replace(buang, ' '); if (toko) { const w = x.split(' '); x = w.filter(y => !toko.kunci.includes(huruf(y).replace(/ /g, '')) || y.length < 4).join(' '); } hits.forEach(h => { x = x.replace(new RegExp(`(?<![a-z0-9])${escRe(h.word)}(?![a-z0-9])`), ' '); }); return x.replace(FILLER, ' ').replace(/\b(ada|yaitu|isinya|itemnya|barangnya|belanja|pesan|order|juga|sama|dan|plus|tambah|ditambah|kena|sekitar|cuma|nya|jadi|itu|yang|satunya|satuannya|satuan|masing[- ]masing|per ?(?:item|porsi|gelas|botol|bungkus|kotak|buah|biji|pcs|piring|mangkok|cup|satu))\b/g, ' ').replace(/[^\p{L}\p{N}&\-/ ]+/gu, ' ').replace(/\s+/g, ' ').trim(); };
    const depan = nums.map((n, i) => k.slice(i ? nums[i - 1].end : 0, n.start)), ekor = k.slice(nums[nums.length - 1].end);
    // "15 ribu roti, 20 ribu susu": nama disebut sesudah harganya
    const belah = g => { const i = [/[,;]/, BIAYA, DISKON, TOTAL].map(r => { const h = r.exec(g); return h ? h.index : 1e9; }).reduce((a, b) => Math.min(a, b)); return i > 1e8 ? [g, ''] : [g.slice(0, i), g.slice(i)]; };
    const sela = nums.map((n, i) => belah(i + 1 < nums.length ? depan[i + 1] : ekor)), balik = !bersih(depan[0]) && !!bersih(sela[0][0]) && !BIAYA.test(depan[0]) && !DISKON.test(depan[0]);
    if (!balik) { const v = /^.*\b(?:beli|belanja|pesan|pesen|order|yaitu|isinya|itemnya|barangnya)\b/.exec(depan[0]); if (v && bersih(depan[0].slice(v[0].length))) depan[0] = depan[0].slice(v[0].length); }
    const teks = nums.map((n, i) => balik ? (i && /[a-z]/.test(sela[i - 1][1]) ? sela[i - 1][1] : sela[i][0]) : depan[i]);
    const isi = [], lain = []; let total = 0, akhirIsi = null;
    nums.forEach((n, i) => {
      let t = teks[i]; const lanjut = balik ? '' : i + 1 < nums.length ? depan[i + 1] : ekor, d = DISKON.exec(t), b = BIAYA.exec(t);
      if (d) { const nama = b || /ongkir|kirim/.test(d[0] + t) ? 'Diskon ongkir' : /voucher|vocer/.test(d[0]) ? 'Voucher' : 'Diskon'; lain.push({ n: n.pct ? `${nama} ${n.pct}%` : nama, v: n.value ? -n.value : 0, pct: n.pct ? -n.pct : 0, x: nama === 'Diskon ongkir' ? null : akhirIsi, langsung: i > 0 && akhirIsi && akhirIsi.i === i - 1 }); return; }
      if (b) { const w = b[0].replace(/\s+/g, ' '), nama = /ongk|kirim|antar/.test(w) && !/penanganan|layanan/.test(w) ? 'Ongkir' : /^ppn/.test(w) ? 'PPN' : /^pb/.test(w) ? 'Pajak PB1' : /^(pajak|tax)/.test(w) ? 'Pajak' : /^admin/.test(w) ? 'Biaya admin' : /^layanan/.test(w) ? 'Biaya layanan' : w[0].toUpperCase() + w.slice(1); lain.push({ n: n.pct ? `${nama} ${n.pct}%` : nama, v: n.value || 0, pct: n.pct || 0 }); return; }
      if (n.pct) return;
      if (TOTAL.test(t) && (isi.length || lain.length) && !bersih(t.replace(TOTAL, ' '))) { total = n.value; return; }
      let q = 1, nama = bersih(t); const kali = /(?:^|\s)(\d{1,3}) ?(?:x|kali)\s*$/.exec(nama), jml = new RegExp(`(?:^|\\s)(\\d{1,3}) ?(?:${SATUAN})?(?=\\s|$)`).exec(nama);
      if (kali) { q = +kali[1]; nama = nama.slice(0, kali.index); } else if (jml && +jml[1] > 0) { q = +jml[1]; nama = nama.replace(jml[0], ' '); }
      const per = kali || PER.test(t) || new RegExp('^\\s*' + PER.source).test(lanjut); nama = titleCase(nama.replace(/\s+/g, ' ').trim());
      akhirIsi = { n: (nama || 'Barang ' + (isi.length + 1)).slice(0, 60), q, t: sen(per ? n.value * q : n.value), d: 0, i }; isi.push(akhirIsi);
    });
    if (!isi.length) return null;
    const satuNota = lain.some(x => x.v > 0 || x.pct) || (total && isi.length > 1) || (lain.length && isi.length > 1) || ((penjual || /\b(belanja|item|barang)\b/.test(k)) && isi.length > 1 && !terus);
    if (!satuNota) return null;
    const jum = () => sen(isi.reduce((a, x) => a + x.t - x.d, 0)), kotor = jum();
    // diskon yang disebut tepat sesudah satu barang milik barang itu, kecuali disebut di akhir cerita
    for (let i = lain.length - 1; i >= 0; i--) { const x = lain[i]; if (x.v < 0 || x.pct < 0) { const akhirCerita = !nums.slice(x.langsung ? x.x.i + 2 : 0).some((n, j) => { const t = teks[(x.langsung ? x.x.i + 2 : 0) + j]; return !BIAYA.test(t) && !DISKON.test(t) && !TOTAL.test(t); }); if (x.langsung && !akhirCerita) { const v = x.pct ? sen(-x.pct / 100 * x.x.t) : -x.v; if (v <= x.x.t) { x.x.d = sen(x.x.d + v); lain.splice(i, 1); } } } }
    lain.filter(x => x.pct < 0).forEach(x => { x.v = -sen(-x.pct / 100 * (x.n.startsWith('Diskon ongkir') ? lain.filter(y => y.n === 'Ongkir').reduce((a, y) => a + y.v, 0) : jum())); });
    const dasar = sen(jum() + lain.filter(x => x.v < 0 && !/ongkir/.test(x.n)).reduce((a, x) => a + x.v, 0)); lain.filter(x => x.pct > 0).forEach(x => { x.v = sen(x.pct / 100 * dasar); });
    const hitung = sen(jum() + lain.reduce((a, x) => a + x.v, 0)), potong = sen(isi.reduce((a, x) => a + x.d, 0) - lain.filter(x => x.v < 0).reduce((a, x) => a + x.v, 0)); if (hitung <= 0 && !total) return null;
    const nama = penjual || isi.map(x => x.n).join(', ').slice(0, 60);
    return [{ type: 'out', amt: total || hitung, alts: total && total !== hitung && hitung > 0 ? [hitung] : [], disc: potong, cat: (toko && toko.cat) || guessCat(k, 'out'), wallet: hits.length ? hits[hits.length - 1].id : null, to: null, note: nama, date: dt.date, isi: isi.map(x => ({ n: x.n, q: x.q, t: x.t, d: x.d })), lain: lain.map(x => ({ n: x.n, v: x.v })) }];
  }

  function parseText(text, wallets, now) {
    now = now || new Date();
    const s = normalize(text);
    if (!s) return [];
    const cerita = parseCerita(s, wallets, now); if (cerita) return cerita;
    // ucapan tidak punya tanda baca: nominal yang diikuti nama lain menutup satu catatan
    const pecah = b => { const n = findAmounts(b).filter(x => x.strong), out = []; let a = 0; for (let i = 0; i + 1 < n.length; i++) { const sela = b.slice(n[i].end, n[i + 1].start), inti = sela.replace(FILLER, ' ').replace(/\b(tunai|cash|qris|debit|gopay|ovo|dana|shopeepay|bca|bri|bni|mandiri|e-?wallet|rekening)\b/g, ' ').replace(/[^a-z]+/g, ' ').trim(); if (inti.length < 3 || DISKON.test(sela)) continue; const w = /^\s*(?:(?:pakai|pake|via|lewat|dengan) \S+|tunai|cash|qris)(?=\s)/.exec(sela), p = n[i].end + (w ? w[0].length : 0); out.push(b.slice(a, p)); a = p; } out.push(b.slice(a)); return out; };
    const bits = s.split(/\s*(?:\b(?:terus|trus|lalu|kemudian|dan|sama|plus)\b|[;\n]|,(?!\d))\s*/).flatMap(pecah).map(b => b.trim()).filter(Boolean);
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
    ['fore', 'Fore Coffee', 'fore coffee|fore kopi', 'makan'], ['kopijaya', 'Toko Kopi Jaya', 'tokokopijaya|kopi jaya', 'makan'],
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
    l = l.replace(/(\d)(?=rp\s?\.?\s?\d)/gi, '$1 ').replace(/(rp\.?\s?\d{1,3})-(\d{3})(?!\d)/gi, '$1.$2'); // "Rp45.000Rp10.956", harga coret "Rp45-000"
    // cetakan titik-titik: 0 terbaca U, 9 terbaca Y. Hanya di ujung baris sesudah Rp atau spasi lebar, dan minimal satu angkanya utuh
    l = l.replace(/((?:rp[.:]?\s*|\s{2,}))([0-9A-Za-z]{1,3})([.,]{1,2}\s?)([0-9A-Za-z]{3})[.\s]*$/i, (m, a, b, c, d) => { const u = (b + d).replace(/[oOQDU]/g, '0').replace(/[lI|i]/g, '1').replace(/[sS]/g, '5').replace(/B/g, '8').replace(/[bG]/g, '6').replace(/[zZ]/g, '2').replace(/[Yyqg]/g, '9').replace(/A/g, '4').replace(/T/g, '7').replace(/E/g, '2'); return /^\d+$/.test(u) && (/\d/.test(b + d) || (/rp/i.test(a) && !/[a-z]/.test(b + d))) ? a + u.slice(0, -3) + c[0] + u.slice(-3) : m; });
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
  const TELEPON = /(?:\+?62|\b0)[\s)]*8?\d{1,3}[\s-]\d{3,5}[\s-]\d{2,5}|\b\d{3,4}-\d{3,4}-\d{3,5}\b/;
  const JENIS = l => {
    const h = huruf(l), ada = (...t) => punya(l, ...t), total = ada('total', 'jumlah', 'tagihan') || /\bttl\b/.test(h);
    if (TELEPON.test(l) || /^\W{0,2}@\w|\.(com|co|id)\/|www\./i.test(l)) return 'info';
    if (/^pembelian\b/.test(h)) return 'info';
    if (ada('kembalian', 'kembali', 'change')) return 'kembali';
    if (/\b(kamu|dengan vip|sudah hemat)\b/.test(h) && ada('hemat')) return 'info'; // kalimat promosi, bukan potongan
    const potong = ada('diskon', 'discount', 'voucher', 'potongan', 'cashback') || /\bdis[ck]\b/.test(h);
    if (/\b(pengiriman|ongkir|ongkos kirim|delivery|kirim)\b/.test(h) || ada('pengiriman')) return potong ? 'diskon' : /^(alamat|info|detail|opsi|jasa|estimasi|nomor|no|waktu)\b/.test(h) ? 'info' : 'biaya';
    if (ada('hemat', 'penghematan') || (total && (potong || ada('promo')))) return 'totaldisk';
    if (/^\W*harga\W*(rp|idr)?[\s.,\d]*$/i.test(l)) return 'sub';
    if (/\bsub\b|\bsubtotal|\bsubtotai/.test(h) || ada('subtotal') || /harga juai|harga jual|total (item|ltem|item|qty|barang|harga|produk|belanja sebelum)/.test(h) || (total && ada('item'))) return 'sub';
    if (/^layanan (konsumen|peianggan|pelanggan)/.test(h)) return 'info';
    if (/^(ppn|dpp|pbi|pbl|pb|pajak|tax|vat|service|servis|biaya|layanan|ongkir|pembuiatan|pembulatan|rounding|admin|asuransi|proteksi|penanganan|handling|packing|kemasan|parkir)\b/.test(h) || ada('pembulatan', 'service charge')) return 'biaya';
    if (/^(tip|tips)\b/.test(h)) return 'tip';
    if (/^grand\b/.test(h) || total) return 'total';
    if (/^(tunai|cash|debit|debet|kredit|credit|qris|gopay|ovo|dana|shopeepay|linkaja|kartu|card|edc|bca|bri|bni|mandiri|non tunai|bayar|dibayar|paid|payment|metode|flazz|e money|emoney|brizzi|tapcash|isaku|i saku|virgo)\b/.test(h) || (h.split(' ')[0] || '').length > 4 && mirip(h.split(' ')[0], 'tunai')) return 'bayar';
    if (/^(disc|disk|dlsc|diskon|dlskon|discount|potongan|pot|voucher|voucer|vc|promo|cashback|hemat|member)\b/.test(h) || potong) return 'diskon';
    if (/^(npwp|telp|teip|tlp|phone|kasir|cashier|customer|pelanggan|bon|no|nota|note|catatan|struk|receipt|order|meja|table|tgl|tanggal|date|jam|time|jl|jln|jalan|kritik|saran|follow|sms|wa|call|layanan|email|www|http|member|poin|point|stamp|terima|thank|harga|barang|ref|trx|trace|approval|amount|terminal|id|antrian|antrean|queue|pax|server|waiter|takeaway|take away|dine in|transaksi|rincian|rangkuman|detail|pembelian|alamat|lihat|password ?wifi)\b/.test(h) && !/^(point coffee)/.test(h)) return 'info';
    return '';
  };
  const NAMA_SAMPAH = /^(pcs|qty|item|harga|nama|jml|x|rp|idr|total|unit|barang|deskripsi)( |$)/i;
  const PAJAK = /^(ppn|pb ?1|pbi|pbl|pb|pajak|tax|vat)\b/i;
  /** Nama biaya atau potongan seperti tertulis di struk, tanpa angka uang dan coretan. */
  function namaBiaya(l, minus) {
    const h = huruf(l), kirim = /pengiriman|ongkir|kirim|delivery/.test(h);
    if (kirim && minus) return 'Diskon ongkir'; if (kirim && !/penanganan|layanan|handling/.test(h)) return 'Ongkir';
    const persen = (/(\d{1,2}(?:[.,]\d)?)\s?%/.exec(l) || [])[1];
    if (/^(ppn|vat)\b/.test(h)) return persen ? `PPN ${persen}%` : 'PPN'; if (/^(tax|pajak|pb)/.test(h)) return (/pb\s?[1il]/i.test(l) ? 'Pajak PB1' : 'Pajak') + (persen ? ` ${persen}%` : '');
    if (/pembu[il]atan|rounding/.test(h)) return 'Pembulatan'; if (/^(service|servis)/.test(h)) return 'Biaya layanan' + (persen ? ` ${persen}%` : '');
    const n = l.replace(/\(?-?\s?(rp|idr)\.?\s*-?[\d.,]+\)?/gi, ' ').replace(/-?\d[\d.,]*\d{3}\b/g, ' ').replace(/[^\p{L}\p{N}%&/ ]+/gu, ' ').replace(/\bdigunakan\b/i, ' ').replace(/(\s+\S{1,2})+\s*$/, '').replace(/\s+/g, ' ').trim();
    return n.length > 2 ? n[0].toUpperCase() + n.slice(1, 40).toLowerCase() : minus ? 'Diskon' : 'Biaya lain';
  }

  /** Menyusun kata hasil pembaca teks menjadi baris struk. kata: [teks, x kiri, y kiri, x kanan, y kanan, tinggi], y di tengah huruf.
      Kertas sering melengkung, jadi kemiringan dihitung setempat dari kata-kata di sekitarnya, lalu tiap kata digeser ke garis yang sama. */
  /** Kata dari pembaca bisa terbalik atau rebah kalau fotonya begitu; arah tulisan tiap kata menunjukkan putarannya. */
  function tegakkan(kata) {
    let x = 0, y = 0; kata.forEach(k => { x += k[3] - k[1]; y += k[4] - k[2]; }); if (x >= Math.abs(y)) return kata;
    const p = -x >= Math.abs(y) ? (a, b) => [-a, -b] : y > 0 ? (a, b) => [b, -a] : (a, b) => [-b, a]; return kata.map(k => [k[0], ...p(k[1], k[2]), ...p(k[3], k[4]), k[5]]);
  }
  function susunBaris(kata) {
    kata = kata.filter(k => k[0] && k[0].trim() && k[5] > 0); if (!kata.length) return '';
    const urut = (a, f) => a.map(f).sort((x, y) => x - y), T = urut(kata, k => k[5])[kata.length >> 1], x0 = Math.min(...kata.map(k => k[1])), x1 = Math.max(...kata.map(k => k[3])), y0 = Math.min(...kata.map(k => k[2])), y1 = Math.max(...kata.map(k => k[2]));
    const acuan = kata.filter(k => k[3] - k[1] > T * 1.6).map(k => ({ x: (k[1] + k[3]) / 2, y: (k[2] + k[4]) / 2, m: (k[4] - k[2]) / (k[3] - k[1]), b: k[3] - k[1] })).filter(k => Math.abs(k.m) < .6);
    const tengah = acuan.length ? urut(acuan, k => k.m)[acuan.length >> 1] : 0, sx = Math.max(T * 3, (x1 - x0) * .13), sy = Math.max(T * 4, (y1 - y0) * .12);
    /* Di celah kosong antara nama dan harga tidak ada kata yang menunjukkan kemiringan. Beberapa dugaan bentuk kertas dicoba
       (lurus, berubah dari kiri ke kanan, melengkung), lalu dipakai yang barisnya paling sedikit dan paling rapat. */
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, L = (x1 - x0) / 2 || 1, H = (y1 - y0) / 2 || 1, ciri = (x, y) => { const u = (x - mx) / L; return [1, u, (y - my) / H, u * u - .33]; };
    const dugaan = (n, ridge) => { // kuadrat terkecil yang mengabaikan pencilan
      let c = [tengah, 0, 0, 0]; for (let u = 0; u < 4; u++) {
        const M = [0, 1, 2, 3].map(i => [0, 1, 2, 3].map(j => i === j ? i >= n ? 1e9 : i ? ridge * T : 1e-6 : 0).concat(0));
        acuan.forEach(k => { const v = ciri(k.x, k.y), s = (k.m - v.reduce((t, q, i) => t + q * c[i], 0)) / .06, w = k.b / (1 + s * s); for (let i = 0; i < 4; i++) { for (let j = 0; j < 4; j++) M[i][j] += w * v[i] * v[j]; M[i][4] += w * v[i] * k.m; } });
        for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if (i !== j) { const f = M[j][i] / M[i][i]; for (let q = i; q < 5; q++) M[j][q] -= f * M[i][q]; } c = M.map((b, i) => b[4] / b[i]);
      } return c;
    };
    const susun = c => {
      const miring = (x, y) => { let a = ciri(x, y).reduce((t, q, i) => t + q * c[i], 0) * T * .3, b = T * .3; acuan.forEach(k => { const w = k.b * Math.exp(-(((x - k.x) / sx) ** 2 + ((y - k.y) / sy) ** 2) / 2); a += w * k.m; b += w; }); return a / b; };
      const xr = mx, titik = kata.map(k => { let x = (k[1] + k[3]) / 2, y = (k[2] + k[4]) / 2; const n = 14, d = (xr - x) / n; for (let i = 0; i < n; i++) { y += miring(x + d / 2, y) * d; x += d; } return { t: k[0].trim(), a: k[1], z: k[3], v: y, h: k[5] }; }).sort((p, q) => p.v - q.v);
      const baris = [];
      titik.forEach(p => {
        let b = null; for (const r of baris.slice(-3)) { const j = Math.abs(r.v - p.v); if (j < T * .55 && (!b || j < Math.abs(b.v - p.v)) && !r.k.some(o => Math.min(o.z, p.z) - Math.max(o.a, p.a) > T * .5)) b = r; }
        if (b) { b.k.push(p); b.v = b.k.reduce((s, o) => s + o.v * (o.z - o.a), 0) / b.k.reduce((s, o) => s + (o.z - o.a), 0); } else baris.push({ v: p.v, k: [p] });
      });
      return { baris, nilai: baris.length + baris.reduce((s, r) => s + r.k.reduce((t, o) => t + Math.abs(o.v - r.v), 0) / r.k.length, 0) / T };
    };
    const { baris } = (acuan.length > 5 ? [dugaan(1, 1), dugaan(3, 1), dugaan(4, .3)] : [[tengah, 0, 0, 0]]).map(susun).reduce((p, q) => q.nilai < p.nilai - .3 ? q : p);
    return baris.sort((p, q) => p.v - q.v).map(r => r.k.sort((p, q) => p.a - q.a).reduce((s, p, i, a) => s + (i ? (p.a - a[i - 1].z > T * 1.3 ? '   ' : ' ') : '') + p.t, '')).join('\n');
  }

  function parseReceipt(text, now) {
    now = now || new Date();
    const lines = String(text || '').split(/\n+/).map(l => rapiAngka(l.replace(/[‘’`´“”"]/g, '').replace(/[—–]/g, '-').replace(/[×✕]/g, 'x').replace(/^(\W*\d{1,3}\s?)[xX]{2,3}(?=\s)/, '$1x').replace(/^\W*[il|I]\s?[xX](?=\s+(?:rp)?\s*\d)/i, '1 x')).replace(/\t/g, '   ').replace(/ {3,}/g, '  ').trim()).filter(l => /[a-z0-9]/i.test(l));
    const toko = cariToko(lines), online = /rincian pesanan|total pesanan|subtotal produk/i.test(text), kata = l => (l.match(/[a-z]{3,}/gi) || []).length;

    /* barang */
    const items = [], lain = [], luar = [], polos = [], v = { total: [], sub: 0, disk: 0, bayar: 0, kembali: 0 }, caraBayar = []; let calon = [], selesai = false, penjual = '';
    const bersihNama = x => x.replace(/^\W*[a-z]{1,3}\s+(?=[A-Z]{3})/, '').replace(/[^\p{L}\p{N}%&/.+\-#' ]+/gu, ' ').replace(/^[\s.\-#]+|[\s.\-]+$/g, '').replace(/\s+/g, ' ');
    // nama di atas angka: judul barang, kadang diikuti baris varian "Hitam x1"
    const dariCalon = () => {
      let q = 0, i = calon.length - 1; if (i < 0) return null; const m = /(?:^|\s)[xXv]\s?(\d{1,3})$/.exec(calon[i]);
      if (m) { q = +m[1]; const sisa = calon[i].slice(0, m.index).trim(); if (i > 0 && (kata(sisa) < 1 || /^\W*#/.test(sisa) || online)) i--; else calon[i] = sisa; }
      while (i > 0 && kata(calon[i]) < 2 && kata(calon[i - 1]) >= 3) i--; // coretan gambar barang di antara judul dan harga
      if (online && !items.length && i > 0) penjual = calon[i - 1];
      return { n: calon[i].replace(/^\d+\s*[xX.]\s+/, ''), q };
    };
    lines.forEach((l, n) => {
      let j = JENIS(l); if (!j) { const m = /^\W*(?:[^\s]{1,3}\s+){1,2}(?=\S{3})/.exec(l); if (m && !/^\W*\d+\s*[xX]?\s/.test(l)) { const k = JENIS(l.slice(m[0].length)); if (k === 'info' || k === 'biaya') j = k; } } // coretan di tepi foto ikut terbaca di depan baris
      const u = uang(l), akhir = u.length ? u[u.length - 1] : null;
      if (j === 'info') { calon = []; return; }
      if (j === 'total') { if (akhir && !akhir.pisah && akhir.v < 1000) return; const kuat = /^grand|bayar|tagihan|pembayaran|pesanan/.test(huruf(l)) ? 3 : punya(l, 'belanja') || /ppn|pajak|tax/i.test(l) ? 2 : 1; if (akhir) v.total.push({ v: akhir.v, kuat, n }); if (akhir || items.length) selesai = true; calon = []; return; }
      if (j === 'sub') { if (akhir && akhir.v >= 100) { v.sub = v.sub || akhir.v; selesai = true; } calon = []; return; }
      if (j === 'totaldisk') { if (akhir) v.disk = Math.max(v.disk, akhir.v); if (items.length) selesai = true; return; }
      if (j === 'kembali') { if (akhir) v.kembali = akhir.v; selesai = true; return; }
      if (j === 'bayar') { caraBayar.push(huruf(l)); if (akhir) v.bayar = sen(v.bayar + akhir.v); if (items.length) selesai = true; return; }
      if (j === 'tip') { if (akhir) (v.total.length ? luar : lain).push({ n: 'Tip', v: akhir.v }); return; }
      if (j === 'biaya') { if (akhir && !/=|\bdpp|\bdasar/i.test(l) && !(akhir.minus && /ppn|pajak|tax/i.test(l)) && (akhir.pisah || akhir.v < 1e5)) lain.push({ n: namaBiaya(l, akhir.minus), v: akhir.minus ? -akhir.v : akhir.v, pajak: PAJAK.test(l.replace(/^\W+/, '')) }); calon = []; return; }
      if (j === 'diskon' || (akhir && akhir.minus && items.length && !selesai && !/[a-z]{4}/i.test(l.replace(/rp|idr/gi, '')))) {
        if (!akhir) return;
        const t = items[items.length - 1]; if (t && !selesai && akhir.v < t.total + 1) t.disc = sen(t.disc + akhir.v); else lain.push({ n: namaBiaya(l, true), v: -akhir.v }); return;
      }
      if (selesai) return;
      if (!u.length) {
        const m = /^(.*[a-z]{3}.*?)\s{2,}[xX]?\s?(\d{1,2})$/i.exec(l) || /^\W*(\d{1,2})\s?[xX]\s+(.*[a-z]{3}.*)$/i.exec(l); if (m) polos.push(/^\d+$/.test(m[1]) ? { n: m[2], q: +m[1] } : { n: m[1], q: +m[2] });
        if ((/[a-z]{3}/i.test(l) || /^[xXv]\s?\d{1,3}$/.test(l)) && n > 0) calon.push(l); else if (!online) calon = []; return;
      }
      if (/\d{1,2}[-/.:]\d{2}[-/.:]\d{2,4}|\b\d{1,2}[ -](jan|feb|mar|apr|mei|may|jun|jul|agu|aug|sep|okt|oct|nov|des|dec)[a-z]*\.?[ -]\d{2,4}\b/i.test(l)) { calon = []; return; }
      // angka uang yang berderet di ujung kanan: harga satuan dan jumlah
      const ekor = u.slice(-2), s = akhir.v; let awal = akhir.i, harga = s, qty = 1;
      if (s < 100) return;
      const rapat = ekor.length === 2 && /^[\d.,\s()xX@*=rpRP:]*$/.test(l.slice(ekor[0].i, akhir.i));
      if (rapat) { awal = ekor[0].i; if (ekor[0].v <= s * 1.0001) harga = ekor[0].v; } // angka pertama lebih besar: harga coret, yang dipakai harga sesudahnya
      let nama = l.slice(0, awal).replace(/\b(rp|idr)\.?\s*$/i, '').replace(/[@=:*]+\s*$/, '').trim(), m;
      if ((m = /(?:^|\s)(\d{1,3})\s*(?:pcs|pc|bh|btl|pak|pck|x|X|kg|gr|unit|item)?\s*[xX@*]?\s*$/i.exec(nama)) && +m[1] > 0 && (m.index > 0 || !/[a-z]{3}/i.test(nama))) { qty = +m[1]; nama = nama.slice(0, m.index).trim(); }
      else if ((m = /^(\d{1,3})\s*[xX]?\s+(?=[a-z])/i.exec(nama))) { qty = +m[1]; nama = nama.slice(m[0].length).trim(); }
      nama = bersihNama(nama.replace(/\s{2,}\S{1,2}$/, '')).replace(/^(?:(?!es |mi |ac |uc )[^\s]{1,2} )+(?=[A-Za-z]{4})/i, '');
      const kosong = (nama.match(/[a-z]/gi) || []).length < 3 || NAMA_SAMPAH.test(nama) || (calon.length && !kata(nama.replace(/\b(.)\1+\b/g, '')) && nama.length < 8), t = items[items.length - 1];
      // "1 x 14,546" di bawah baris yang sudah berharga hanya merinci barang itu
      if (kosong && t && t.sebaris && !calon.some(c => kata(c) > 1) && (Math.abs(qty * harga - t.total) <= 1 || /\d\s*[xX@*]/.test(l))) { const d = sen(qty * harga); if (beda(String(d), String(t.total), 2) >= 2) t.lain = d; else if (Math.abs(d - t.total) > 1) { t.lain = t.total; t.total = d; t.ragu = true; } t.qty = qty; t.sebaris = false; calon = []; return; }
      const dua = qty > 1 && ekor.length === 1 && kosong && /[xX@*]\s*(rp\.?\s*)?[\d.,]+\W*$/i.test(l); // "2 x 5,000" tanpa jumlah: harga satuan
      if (harga !== s) { const q = s / harga; if (Math.abs(q - Math.round(q)) < .001 && q < 1000) qty = Math.round(q); else if (qty * harga !== s) harga = sen(s / qty); }
      else if (qty > 1 && !dua) harga = sen(s / qty);
      if (kosong) { if (!akhir.pisah && !/rp|idr|\d\s*[xX@*]/i.test(l)) return; const c = dariCalon(); if (!c) return; nama = bersihNama(c.n); if (c.q && qty === 1) { qty = c.q; harga = sen(s / qty); } }
      calon = [];
      items.push({ nama: nama.slice(0, 60), qty, harga, total: dua ? sen(s * qty) : s, disc: 0, minus: akhir.minus, sebaris: !kosong && ekor.length === 1 && qty === 1, lain: ekor.length === 2 ? ekor[0].v * qty : dua ? s : 0 });
    });
    // baris minus yang punya nama (mis. "PROMO JSM -2,000") adalah diskon barang sebelumnya
    for (let i = items.length - 1; i >= 0; i--) if (items[i].minus) { const [x] = items.splice(i, 1); if (items[i - 1] && x.total <= items[i - 1].total) items[i - 1].disc = sen(items[i - 1].disc + x.total); else lain.push({ n: x.nama || 'Diskon', v: -x.total }); }
    // aplikasi pesan antar hanya menulis jumlah porsi; harganya satu angka untuk semua
    if (!items.length && v.sub && polos.length) { const q = polos.length === 1 ? polos[0].q : 1; items.push({ nama: polos.map(p => bersihNama(p.n)).join(', ').slice(0, 60), qty: q, harga: sen(v.sub / q), total: v.sub, disc: 0, lain: 0 }); }

    /* total: baris total, lalu dicek silang dengan jumlah barang dan uang bayar */
    // Tiap angka di struk saling menguatkan: baris total, uang bayar dikurangi kembalian, subtotal dikurangi diskon, dan jumlah barang. Yang paling banyak didukung menang.
    const J = (a, f) => sen(a.reduce((x, y) => x + f(y), 0)), jum = () => J(items, x => x.total), pot = J(items, x => x.disc), plus = f => J(lain.filter(f || (() => true)), x => x.v), kurang = -plus(x => x.v < 0), tanpaPajak = plus(x => !x.pajak), semua = plus();
    // harga di baris barang dan di rinciannya beda satu angka: pakai pasangan yang jumlahnya sama dengan subtotal
    const ragu = items.filter(x => x.ragu).slice(0, 8); if (v.sub && ragu.length && Math.abs(jum() - pot - v.sub) > 1) for (let b = 1; b < 1 << ragu.length; b++) { const tukar = () => ragu.forEach((x, i) => { if (b >> i & 1) [x.total, x.lain] = [x.lain, x.total]; }); tukar(); if (Math.abs(jum() - pot - v.sub) <= 1) break; tukar(); }
    const potong = sen(pot + kurang), sisaDisk = Math.max(0, sen(v.disk - potong)), tunai = v.kembali && v.bayar > v.kembali ? sen(v.bayar - v.kembali) : 0, suara = {};
    const pilih = (x, n) => { x = sen(x); if (x > 0) suara[x] = (suara[x] || 0) + n; };
    // cara menghitung: [dasar, tambahan, nama] diurutkan dari yang paling lengkap
    const cara = [[semua, 'semua'], [sen(semua - sisaDisk), 'disk'], [tanpaPajak, 'tanpapajak'], [sen(tanpaPajak - sisaDisk), 'tanpapajakdisk'], [-kurang, 'potongsaja'], [0, 'barang']];
    const dekat = (a, b) => Math.abs(a - b) <= Math.min(100, b * .01 + 1); // pembulatan kasir
    v.total.sort((a, b) => b.kuat - a.kuat || b.n - a.n); const tertulis = v.total.length ? v.total[0].v : 0, bulat = x => [tertulis, tunai, v.bayar].find(y => y && dekat(x, y)) || x;
    pilih(tertulis, 3); v.total.slice(1).forEach(x => pilih(x.v, 1)); pilih(tunai, 2); if (v.bayar && !tunai) pilih(v.bayar, 1);
    if (v.sub) [...new Set([semua, tanpaPajak].map(x => bulat(sen(v.sub + x))))].forEach((x, i) => pilih(x, i ? 2 : 3));
    if (items.length) [...new Set(cara.map(c => bulat(sen(jum() - pot + c[0]))))].forEach(x => pilih(x, 2));
    let total = 0; Object.keys(suara).forEach(k => { if (!total || suara[k] > suara[total] || (suara[k] === suara[total] && +k === tertulis)) total = +k; });
    if (suara[total] <= 2 && !tertulis) total = tunai || (v.sub ? Math.max(0, sen(v.sub + semua)) : items.length ? Math.max(0, sen(jum() - pot + semua - sisaDisk)) : 0);
    // satu angka barang salah baca (7,500 jadi 1,500 atau 71,500): diganti hanya bila hasilnya membuat seluruh struk pas dan angkanya memang mirip
    const pas = () => items.length && cara.find(c => dekat(sen(jum() - pot + c[0]), total));
    if (total && items.length && !pas()) {
      const calonBeda = v.sub && Math.abs(v.sub + semua - total) <= 100 ? [sen(v.sub - jum())] : cara.map(c => sen(total - c[0] + pot - jum()));
      for (const b of calonBeda) { const c = items.filter(x => x.total + b >= 100 && (x.lain === sen(x.total + b) || (x.lain && beda(String(x.lain), String(sen(x.total + b)), 1) <= 1) || beda(String(x.total), String(sen(x.total + b))) <= 1)); if (c.length === 1 && suara[total] >= 3) { c[0].total = sen(c[0].total + b); break; } }
    }
    const cocokCara = total && pas(), subCocok = v.sub && total && dekat(sen(v.sub + semua), total);
    // biaya yang sudah termasuk di harga barang (PPN minimarket) tidak ditambahkan lagi
    let biaya = lain.map(x => ({ n: x.n, v: x.v, pajak: x.pajak }));
    if (cocokCara) {
      const k = cocokCara[1]; if (/^tanpapajak/.test(k)) biaya = biaya.filter(x => !x.pajak); if (k === 'potongsaja') biaya = biaya.filter(x => x.v < 0); if (k === 'barang') biaya = [];
      if (/disk$/.test(k) && sisaDisk) biaya.push({ n: 'Diskon', v: -sisaDisk });
      const sisa = sen(total - (jum() - pot + J(biaya, x => x.v))); if (sisa) biaya.push({ n: 'Pembulatan', v: sisa });
    }
    biaya = biaya.map(x => ({ n: x.n, v: x.v }));
    const disc = sen(pot - J(biaya.filter(x => x.v < 0 && x.n !== 'Pembulatan'), x => x.v)), cocok = !!total && !!((cocokCara && (total === tertulis || total === tunai || total === v.bayar || subCocok)) || (tunai && tunai === total) || (subCocok && !items.length));
    const guessed = !tertulis && !(tunai && tunai === total && cocokCara);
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
      if (!date && (m = /\b(hari ini|kemarin)\b[, ]+\d{1,2}[:.]\d\d/i.exec(l))) date = iso(new Date(now.getFullYear(), now.getMonth(), now.getDate() - (/kemarin/i.test(m[1]) ? 1 : 0)));
      if (date) break;
    }
    // penjual: ditulis sesudah "Alamat restoran", di atas barang pertama (aplikasi belanja), atau di kepala struk
    const iResto = lines.findIndex(l => /alamat (restoran|toko|penjual)/i.test(l)), rapiPenjual = x => x.replace(/^\W*(?:(?:star\s?\+?|mall|ori|official|\||l|i)\s+)+/i, '').replace(/[>›].*$/, '').replace(/\.{2,}.*$/, '');
    const kepala = lines.slice(0, 7).find(l => (l.match(/[a-z]/gi) || []).length >= 4 && (l.match(/[a-z]/gi) || []).length > l.replace(/\s/g, '').length * .6 && !JENIS(l) && !/^(jl|jln|jalan)\b|telp|www|npwp|struk|receipt|\d{4,}|rincian|rangkuman|hari ini|device|^\W*\d{1,2}[:.]\d\d/i.test(l) && !uang(l).length);
    const mentah = (x => x.replace(/^\W*[a-z]{1,2}\s+(?=[A-Z]{3})/, ''))(iResto >= 0 && lines[iResto + 1] ? lines[iResto + 1].replace(/^\W*(?:\S{1,2}\s+)+(?=\S{3})/, '') : penjual ? rapiPenjual(penjual) : online ? '' : kepala || '');
    const merchant = toko ? toko.nama : titleCase(mentah.replace(/[^\p{L}\p{N}&.,\- ]+/gu, ' ').replace(/\s+/g, ' ').replace(/^[\s\-.,]+|[\s\-.,]+$/g, '').slice(0, 40).toLowerCase());
    const cat = (toko && toko.cat) || guessCat(`${merchant} ${items.map(x => x.nama).join(' ')}`.toLowerCase(), 'out') || guessCat(text.toLowerCase(), 'out');
    return { type: 'out', amt: total, guessed, cocok, alts: cocok ? [] : cand.filter(x => x !== total && x !== disc).slice(0, 4), disc: disc < total * 20 ? disc : 0, cat, wallet: null, to: null, note: merchant, toko: toko ? toko.kunci : null,
      isi: items.map(x => ({ n: titleCase(x.nama.toLowerCase()), q: x.qty, t: x.total, d: x.disc })), lain: biaya, luar, bayar: caraBayar.join(' '), date: date || iso(now), dateFound: !!date };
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

  const api = { parseText, parseReceipt, susunBaris, tegakkan, cariToko, parseNotif, FINANCE, guessCat, iso };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Parser = api;
})(this);
