/* Laporan keuangan: PDF, Excel, dan CSV. Semua dibuat di perangkat ini tanpa pustaka dan tanpa internet.
   susun(S, pilihan) menghitung datanya; pdf(d), xlsx(d) mengembalikan Uint8Array, csv(d) mengembalikan teks. */
(function (root) {
  'use strict';
  const sen = n => Math.round(n * 100) / 100 || 0, jumlah = (a, f) => sen(a.reduce((x, y) => x + f(y), 0));
  const BULAN = 'Januari Februari Maret April Mei Juni Juli Agustus September Oktober November Desember'.split(' ');
  const tgl = s => { const [y, m, d] = s.split('-').map(Number); return `${d} ${BULAN[m - 1]} ${y}`; };
  const pendek = s => { const [y, m, d] = s.split('-').map(Number); return `${String(d).padStart(2, '0')} ${BULAN[m - 1].slice(0, 3)} ${y}`; };
  const angka = n => { n = sen(n); const [a, b] = Math.abs(n).toFixed(2).split('.'), s = a.replace(/\B(?=(\d{3})+$)/g, '.') + ',' + b; return n < 0 ? '-' + s : s; };
  const rp = n => n < 0 ? '-Rp ' + angka(-n) : 'Rp ' + angka(n);
  const JENIS = { out: 'Pengeluaran', in: 'Pemasukan', move: 'Pindah saldo', save: 'Nabung', take: 'Ambil tabungan', lepas: 'Hutang piutang keluar', terima: 'Hutang piutang masuk' };

  /** S: data aplikasi. o: { dari, sampai, dompet ('' = semua), OUT, IN, KINDS, dibuat }. Saldo awal + semua mutasi selalu sama dengan saldo akhir. */
  function susun(S, o) {
    const W = S.wallets.filter(w => !o.dompet || w.id === o.dompet), ada = new Set(W.map(w => w.id)), nama = id => (S.wallets.find(w => w.id === id) || { name: '' }).name;
    const kat = t => t.type === 'in' ? o.IN[t.cat] || 'Lainnya' : t.type === 'out' ? o.OUT[t.cat] || 'Lainnya' : '';
    const terkait = t => ada.has(t.wallet) || (t.type === 'move' && ada.has(t.to)), urut = (a, b) => (a.date + a.time + a.id).localeCompare(b.date + b.time + b.id);
    const kini = S.tx.filter(t => t.date >= o.dari && t.date <= o.sampai && terkait(t)).sort(urut), lalu = S.tx.filter(t => t.date < o.dari);
    const mut = (w, a) => ({ masuk: jumlah(a.filter(t => t.type === 'in' && t.wallet === w), t => t.amt), keluar: jumlah(a.filter(t => t.type === 'out' && t.wallet === w), t => t.amt),
      pindah: jumlah(a.filter(t => t.type === 'move'), t => (t.to === w ? t.amt : 0) - (t.wallet === w ? t.amt : 0)), tabung: jumlah(a.filter(t => ['save', 'take', 'lepas', 'terima'].includes(t.type) && t.wallet === w), t => t.type === 'save' || t.type === 'lepas' ? -t.amt : t.amt) });
    const bersih = m => sen(m.masuk - m.keluar + m.pindah + m.tabung);
    const dompet = W.map(w => { const m = mut(w.id, kini), awal = sen(w.init + bersih(mut(w.id, lalu))); return { nama: w.name, jenis: o.KINDS[w.kind], awal, ...m, akhir: sen(awal + bersih(m)) }; });
    const total = ['awal', 'masuk', 'keluar', 'pindah', 'tabung', 'akhir'].reduce((x, k) => { x[k] = jumlah(dompet, d => d[k]); return x; }, {});
    const kelompok = type => { const a = kini.filter(t => t.type === type && ada.has(t.wallet)), s = jumlah(a, t => t.amt), g = {}; a.forEach(t => { const k = kat(t); g[k] = g[k] || { nama: k, n: 0, total: 0 }; g[k].n++; g[k].total = sen(g[k].total + t.amt); }); return Object.keys(g).map(k => ({ ...g[k], bagian: s ? g[k].total / s : 0 })).sort((x, y) => y.total - x.total); };
    const tx = kini.map(t => { const sm = t.type === 'in' || t.type === 'take' || t.type === 'terima' || (t.type === 'move' && !ada.has(t.wallet)), sk = t.type === 'out' || t.type === 'save' || t.type === 'lepas' || (t.type === 'move' && !ada.has(t.to)), g = t.goal && S.goals.find(x => x.id === t.goal), u = t.utang && (S.utang || []).find(x => x.id === t.utang);
      return { tgl: t.date, jam: t.time || '', jenis: JENIS[t.type], catatan: t.note || (u && u.reim ? (t.pokok ? 'Dibayar dulu, diganti ' : 'Diganti ') + u.name + (u.note ? ': ' + u.note : '') : u ? (t.pokok ? (t.type === 'lepas' ? 'Meminjamkan ke ' : 'Meminjam dari ') : t.type === 'lepas' ? 'Bayar hutang ke ' : 'Bayaran dari ') + u.name : g ? g.name : t.type === 'move' ? 'Pindah saldo' : kat(t)), kategori: kat(t), dompet: nama(t.wallet), ke: t.type === 'move' ? nama(t.to) : '', nominal: t.amt, masuk: sm ? t.amt : 0, keluar: sk ? t.amt : 0, hemat: t.disc || 0 }; });
    const hari = Math.round((Date.parse(o.sampai) - Date.parse(o.dari)) / 864e5) + 1, p = S.profil || {};
    return { nama: p.lengkap || S.name || '', periode: o.dari === o.sampai ? tgl(o.dari) : `${tgl(o.dari)} sampai ${tgl(o.sampai)}`, dari: o.dari, sampai: o.sampai, dibuat: tgl(o.dibuat), lingkup: o.dompet ? nama(o.dompet) : 'Semua dompet', dompet, total, keluar: kelompok('out'), masuk: kelompok('in'), tx, hari, hemat: jumlah(tx, t => t.hemat) };
  }

  /* ---------- CSV ---------- */
  function csv(d) {
    // awali rumus dengan kutip agar tidak dijalankan Excel
    const sel = v => { v = String(v == null ? '' : v); if (/^[=+\-@\t]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; };
    const uang = n => String(n).replace('.', ','), K = ['Tanggal', 'Jam', 'Jenis', 'Catatan', 'Kategori', 'Dompet', 'Ke dompet', 'Nominal', 'Masuk', 'Keluar', 'Hemat voucher'];
    return '\ufeffsep=;\r\n' + [K, ...d.tx.map(t => [t.tgl, t.jam, t.jenis, t.catatan, t.kategori, t.dompet, t.ke, uang(t.nominal), uang(t.masuk), uang(t.keluar), uang(t.hemat)])].map(r => r.map(sel).join(';')).join('\r\n') + '\r\n';
  }

  /* ---------- Excel ---------- */
  const te = new TextEncoder(), CRC = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
  const crc = b => { let c = ~0; for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 255] ^ (c >>> 8); return ~c >>> 0; };
  function gabungBita(a) { const o = new Uint8Array(jumlah(a, x => x.length)); let n = 0; a.forEach(x => { o.set(x, n); n += x.length; }); return o; }
  function zip(berkas) {
    const isi = [], daftar = []; let n = 0; const le = (v, b) => Array.from({ length: b }, (_, i) => (v >>> (i * 8)) & 255);
    berkas.forEach(([nama, teks]) => { const f = te.encode(nama), b = te.encode(teks), k = [...le(20, 2), ...le(0x800, 2), 0, 0, 0, 0, 0x21, 0x5a, ...le(crc(b), 4), ...le(b.length, 4), ...le(b.length, 4), ...le(f.length, 2), 0, 0];
      isi.push(Uint8Array.from([0x50, 0x4b, 3, 4, ...k]), f, b); daftar.push(Uint8Array.from([0x50, 0x4b, 1, 2, 20, 0, ...k, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, ...le(n, 4)]), f); n += 30 + f.length + b.length; });
    const c = gabungBita(daftar); return gabungBita([...isi, c, Uint8Array.from([0x50, 0x4b, 5, 6, 0, 0, 0, 0, ...le(berkas.length, 2), ...le(berkas.length, 2), ...le(c.length, 4), ...le(n, 4), 0, 0])]);
  }
  const xml = s => String(s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g, '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const kolom = i => (i >= 26 ? String.fromCharCode(64 + (i / 26 | 0)) : '') + String.fromCharCode(65 + i % 26);
  const seri = s => Math.round(Date.parse(s + 'T00:00:00Z') / 864e5) + 25569;
  // gaya sel: 0 biasa 1 judul 2 redup 3 kepala 4 rupiah 5 tanggal 6 persen 7 total teks 8 total rupiah 9 tebal 10 kepala kanan 11 bilangan
  const GAYA = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><numFmts count="2"><numFmt numFmtId="164" formatCode="&quot;Rp&quot;\\ #,##0.00;[Red]\\-&quot;Rp&quot;\\ #,##0.00"/><numFmt numFmtId="165" formatCode="dd\\ mmm\\ yyyy"/></numFmts>
<fonts count="5"><font><sz val="11"/><color rgb="FF1B1F12"/><name val="Calibri"/><family val="2"/></font><font><b/><sz val="18"/><color rgb="FF1B1F12"/><name val="Calibri"/><family val="2"/></font><font><sz val="11"/><color rgb="FF5C6250"/><name val="Calibri"/><family val="2"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/><family val="2"/></font><font><b/><sz val="11"/><color rgb="FF1B1F12"/><name val="Calibri"/><family val="2"/></font></fonts>
<fills count="4"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF2B3219"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFEAF4C8"/></patternFill></fill></fills>
<borders count="3"><border><left/><right/><top/><bottom/><diagonal/></border><border><left/><right/><top/><bottom style="thin"><color rgb="FFDADFCB"/></bottom><diagonal/></border><border><left/><right/><top style="medium"><color rgb="FF2B3219"/></top><bottom/><diagonal/></border></borders>
<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="12"><xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/><xf numFmtId="0" fontId="2" fillId="0" borderId="0" xfId="0" applyFont="1"/><xf numFmtId="0" fontId="3" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1" applyAlignment="1"><alignment vertical="center"/></xf><xf numFmtId="164" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1"/><xf numFmtId="165" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1" applyAlignment="1"><alignment horizontal="left"/></xf><xf numFmtId="10" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1"/><xf numFmtId="0" fontId="4" fillId="3" borderId="2" xfId="0" applyFont="1" applyFill="1" applyBorder="1"/><xf numFmtId="164" fontId="4" fillId="3" borderId="2" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1"/><xf numFmtId="0" fontId="4" fillId="0" borderId="0" xfId="0" applyFont="1"/><xf numFmtId="0" fontId="3" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1" applyAlignment="1"><alignment horizontal="right" vertical="center"/></xf><xf numFmtId="3" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`;
  /** baris: larik sel [nilai, gaya, rumus]. beku: jumlah baris atas yang tetap terlihat. saring: rentang filter. */
  function lembar(baris, lebar, { beku = 0, saring = '', rebah = false, judul = '' } = {}) {
    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetPr><pageSetUpPr fitToPage="1"/></sheetPr><sheetViews><sheetView showGridLines="0" workbookViewId="0">${beku ? `<pane ySplit="${beku}" topLeftCell="A${beku + 1}" activePane="bottomLeft" state="frozen"/>` : ''}</sheetView></sheetViews><sheetFormatPr defaultRowHeight="16"/><cols>${lebar.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join('')}</cols><sheetData>${baris.map((r, y) => r.length ? `<row r="${y + 1}"${r[0] && (r[0][1] === 3 || r[0][1] === 1) ? ' ht="24" customHeight="1"' : ''}>${r.map((s, x) => { if (!s) return ''; const [v, g = 0, f] = s, a = kolom(x) + (y + 1); return typeof v === 'number' ? `<c r="${a}" s="${g}">${f ? `<f>${f}</f>` : ''}<v>${v}</v></c>` : v === '' ? `<c r="${a}" s="${g}"/>` : `<c r="${a}" s="${g}" t="inlineStr"><is><t xml:space="preserve">${xml(v)}</t></is></c>`; }).join('')}</row>` : '').join('')}</sheetData>${saring ? `<autoFilter ref="${saring}"/>` : ''}<pageMargins left="0.5" right="0.5" top="0.6" bottom="0.6" header="0.3" footer="0.3"/><pageSetup paperSize="9" orientation="${rebah ? 'landscape' : 'portrait'}" fitToWidth="1" fitToHeight="0"/><headerFooter><oddFooter>&amp;L${xml(xml(judul))}&amp;RHalaman &amp;P dari &amp;N</oddFooter></headerFooter></worksheet>`;
  }
  function xlsx(d) {
    const t = d.total, kepala = (...a) => a.map((x, i) => [x.replace(/^>/, ''), x[0] === '>' ? 10 : 3]);
    // total memakai rumus, supaya ikut berubah kalau pengguna menyunting barisnya
    const jml = (h, a, b, nilai) => a > b ? [nilai, 8] : [nilai, 8, `SUM(${h}${a}:${h}${b})`];
    const D = [kepala('Dompet', 'Jenis', '>Saldo awal', '>Masuk', '>Keluar', '>Pindah saldo', '>Tabungan & hutang', '>Saldo akhir'), ...d.dompet.map((w, i) => [[w.nama], [w.jenis], [w.awal, 4], [w.masuk, 4], [w.keluar, 4], [w.pindah, 4], [w.tabung, 4], [w.akhir, 4, `C${i + 2}+D${i + 2}-E${i + 2}+F${i + 2}+G${i + 2}`]])], nD = D.length;
    D.push([['Total', 7], ['', 7], ...[['C', 'awal'], ['D', 'masuk'], ['E', 'keluar'], ['F', 'pindah'], ['G', 'tabung'], ['H', 'akhir']].map(([h, k]) => jml(h, 2, nD, t[k]))]);
    const K = []; [['Pengeluaran', d.keluar, t.keluar], ['Pemasukan', d.masuk, t.masuk]].forEach(([n, a, s]) => { if (K.length) K.push([]); K.push(kepala(n, '>Jumlah transaksi', '>Total', '>Bagian')); const m = K.length + 1; a.forEach(x => K.push([[x.nama], [x.n, 11], [x.total, 4], [x.bagian, 6]])); K.push([['Total', 7], ['', 7], jml('C', m, K.length, s), ['', 7]]); });
    const X = [kepala('Tanggal', 'Jam', 'Jenis', 'Catatan', 'Kategori', 'Dompet', 'Ke dompet', '>Masuk', '>Keluar', '>Hemat voucher'), ...d.tx.map(x => [[seri(x.tgl), 5], [x.jam], [x.jenis], [x.catatan], [x.kategori], [x.dompet], [x.ke], x.masuk ? [x.masuk, 4] : ['', 4], x.keluar ? [x.keluar, 4] : ['', 4], x.hemat ? [x.hemat, 4] : ['', 4]])];
    const R = [[['Laporan keuangan', 1]], [[d.periode, 2]], [[[d.nama, d.lingkup, 'dibuat ' + d.dibuat].filter(Boolean).join(', '), 2]], [], kepala('Ringkasan', '>Nilai'),
      [['Saldo awal'], [t.awal, 4, `Dompet!C${nD + 1}`]], [['Pemasukan'], [t.masuk, 4, `Dompet!D${nD + 1}`]], [['Pengeluaran'], [t.keluar, 4, `Dompet!E${nD + 1}`]], [['Pindah saldo (bersih)'], [t.pindah, 4, `Dompet!F${nD + 1}`]], [['Tabungan dan hutang piutang (bersih)'], [t.tabung, 4, `Dompet!G${nD + 1}`]], [['Saldo akhir', 7], [t.akhir, 8, 'B6+B7-B8+B9+B10']], [],
      kepala('Catatan lain', '>Nilai'), [['Selisih pemasukan dan pengeluaran'], [sen(t.masuk - t.keluar), 4, 'B7-B8']], [['Rata-rata pengeluaran per hari'], [sen(t.keluar / d.hari), 4, `ROUND(B8/${d.hari},2)`]], [['Hemat dari voucher'], [d.hemat, 4]], [['Jumlah transaksi'], [d.tx.length, 11]]];
    const L = [['Ringkasan', lembar(R, [40, 24], { judul: 'FinFree, ' + d.periode })], ['Transaksi', lembar(X, [14, 8, 16, 34, 20, 18, 18, 17, 17, 17], { beku: 1, saring: `A1:J${X.length}`, rebah: true, judul: 'FinFree, ' + d.periode })], ['Kategori', lembar(K, [28, 20, 20, 12], { judul: 'FinFree, ' + d.periode })], ['Dompet', lembar(D, [24, 18, 18, 18, 18, 18, 18, 18], { beku: 1, rebah: true, judul: 'FinFree, ' + d.periode })]];
    const H = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>', O = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships', P = 'http://schemas.openxmlformats.org/package/2006/';
    return zip([['[Content_Types].xml', `${H}<Types xmlns="${P}content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${L.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}</Types>`],
      ['_rels/.rels', `${H}<Relationships xmlns="${P}relationships"><Relationship Id="rId1" Type="${O}/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
      ['xl/workbook.xml', `${H}<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="${O}"><sheets>${L.map(([n], i) => `<sheet name="${n}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets><definedNames><definedName name="_xlnm._FilterDatabase" localSheetId="1" hidden="1">Transaksi!$A$1:$J$${X.length}</definedName><definedName name="_xlnm.Print_Titles" localSheetId="1">Transaksi!$1:$1</definedName></definedNames><calcPr calcId="191029" fullCalcOnLoad="1"/></workbook>`],
      ['xl/_rels/workbook.xml.rels', `${H}<Relationships xmlns="${P}relationships">${L.map((_, i) => `<Relationship Id="rId${i + 1}" Type="${O}/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('')}<Relationship Id="rId9" Type="${O}/styles" Target="styles.xml"/></Relationships>`],
      ['xl/styles.xml', GAYA], ...L.map(([, x], i) => [`xl/worksheets/sheet${i + 1}.xml`, x])]);
  }

  /* ---------- PDF ---------- */
  const W1 = '278 278 355 556 556 889 667 191 333 333 389 584 278 333 278 278 556 556 556 556 556 556 556 556 556 556 278 278 584 584 584 556 1015 667 667 722 722 667 611 778 722 278 500 667 556 833 722 778 667 778 722 667 611 722 667 944 667 667 611 278 278 278 469 556 333 556 556 500 556 556 278 556 556 222 222 500 222 833 556 556 556 556 333 500 278 556 500 722 500 500 500 334 260 334 584'.split(' ').map(Number);
  const W2 = '278 333 474 556 556 889 722 238 333 333 389 584 278 333 278 278 556 556 556 556 556 556 556 556 556 556 333 333 584 584 584 611 975 722 722 722 722 667 611 778 722 278 556 722 611 833 722 778 667 778 722 667 611 722 667 944 667 667 611 333 278 333 584 556 333 556 611 556 611 556 333 611 611 278 278 556 278 889 611 611 611 611 389 556 333 611 556 778 556 556 500 389 280 389 584'.split(' ').map(Number);
  // huruf di luar Latin (misalnya emoji) tidak ada di font bawaan PDF
  const latin = s => String(s).replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"').replace(/[\u2010-\u2015]/g, '-').replace(/[^\x20-\x7e\xa1-\xff]/g, '').replace(/\s+/g, ' ').trim();
  const luas = (s, z, b) => { let n = 0; for (let i = 0; i < s.length; i++) n += (b ? W2 : W1)[s.charCodeAt(i) - 32] || 600; return n * z / 1000; };
  const muat = (s, z, b, w) => { s = latin(s); if (luas(s, z, b) <= w) return s; while (s && luas(s + '...', z, b) > w) s = s.slice(0, -1); return s.trim() + '...'; };
  const GELAP = '.169 .196 .098', LIME = '.804 .910 .420', TINTA = '.106 .122 .071', REDUP = '.361 .384 .314', GARIS = '.855 .875 .796', MUDA = '.965 .976 .925', HIJAU = '.118 .412 .180', MERAH = '.655 .137 .137', PUTIH = '1 1 1';
  /** logo (opsional): { data: Uint8Array JPEG, w, h } */
  function pdf(d, logo) {
    const LB = 595.28, TG = 841.89, M = 40, IS = LB - 2 * M, hal = []; let o, y;
    const f = n => (Math.round(n * 100) / 100).toString();
    const kotak = (x, t, w, h, c) => { o.push(`${c} rg ${f(x)} ${f(TG - t - h)} ${f(w)} ${f(h)} re f`); };
    const bulat = (x, t, w, h, r, c) => { const b = TG - t - h, k = r * .5523, X = x + w, Y = b + h; o.push(`${c} rg ${f(x + r)} ${f(b)} m ${f(X - r)} ${f(b)} l ${f(X - r + k)} ${f(b)} ${f(X)} ${f(b + r - k)} ${f(X)} ${f(b + r)} c ${f(X)} ${f(Y - r)} l ${f(X)} ${f(Y - r + k)} ${f(X - r + k)} ${f(Y)} ${f(X - r)} ${f(Y)} c ${f(x + r)} ${f(Y)} l ${f(x + r - k)} ${f(Y)} ${f(x)} ${f(Y - r + k)} ${f(x)} ${f(Y - r)} c ${f(x)} ${f(b + r)} l ${f(x)} ${f(b + r - k)} ${f(x + r - k)} ${f(b)} ${f(x + r)} ${f(b)} c f`); };
    const teks = (s, x, t, z, { b = 0, c = TINTA, kanan = 0, w = 0 } = {}) => { s = w ? muat(s, z, b, w) : latin(s); o.push(`BT /F${b ? 2 : 1} ${z} Tf ${c} rg ${f(kanan ? x - luas(s, z, b) : x)} ${f(TG - t)} Td (${s.replace(/[\\()]/g, '\\$&')}) Tj ET`); };
    const baru = () => { o = []; hal.push(o); y = M; if (hal.length > 1) { teks('Laporan keuangan', M, y + 8, 9, { b: 1 }); teks(d.periode, LB - M, y + 8, 9, { c: REDUP, kanan: 1 }); y += 24; } };
    const perlu = h => { if (y + h > TG - 56) { baru(); return true; } return false; };
    const judul = s => { perlu(90); y += 12; teks(s, M, y + 13, 13, { b: 1 }); y += 24; };
    /** kol: [nama, lebar, kanan?]. baris: larik teks atau {t, c, b}. Kepala tabel diulang di tiap halaman. */
    function tabel(kol, baris, akhir) {
      const kepala = () => { bulat(M, y, IS, 20, 5, GELAP); let x = M; kol.forEach(([n, w, r]) => { teks(n, r ? x + w - 7 : x + 7, y + 13.5, 8, { b: 1, c: PUTIH, kanan: r, w: w - 10 }); x += w; }); y += 20; };
      const satu = (r, i, tebal) => { if (y + 19 > TG - 56) { baru(); kepala(); } if (tebal) bulat(M, y + 2, IS, 20, 5, '.918 .957 .784'); else if (i % 2) kotak(M, y, IS, 18, MUDA); let x = M; r.forEach((s, j) => { const [, w, k] = kol[j], q = s && s.t !== undefined ? s : { t: s }; let z = 8.5; if (k) while (z > 5 && luas(latin(q.t || ''), z, tebal || q.b) > w - 10) z -= .25; teks(q.t || '', k ? x + w - 7 : x + 7, y + (tebal ? 15.5 : 12.3), z, { kanan: k, w: w - 10, c: q.c || TINTA, b: tebal || q.b }); x += w; }); y += tebal ? 26 : 18; };
      perlu(64); kepala(); baris.forEach((r, i) => satu(r, i)); if (akhir) satu(akhir, 0, 1);
    }
    baru(); const t = d.total;
    // kepala laporan
    kotak(0, 0, LB, 118, GELAP); kotak(0, 118, LB, 4, LIME); let kx = M;
    if (logo) { o.push(`q 54 0 0 54 ${M} ${f(TG - 86)} cm /Im1 Do Q`); kx = M + 70; }
    teks('FinFree', kx, 45, 10, { b: 1, c: LIME }); teks('Laporan keuangan', kx, 68, 21, { b: 1, c: PUTIH }); teks(d.periode, kx, 85, 10, { c: '.86 .89 .78' });
    teks(d.nama || d.lingkup, LB - M, 45, 10, { b: 1, c: PUTIH, kanan: 1, w: 190 }); if (d.nama) teks(d.lingkup, LB - M, 60, 9, { c: '.86 .89 .78', kanan: 1, w: 190 }); teks('Dibuat ' + d.dibuat, LB - M, d.nama ? 74 : 60, 9, { c: '.86 .89 .78', kanan: 1 });
    y = 142; const kw = (IS - 30) / 4;
    [['Saldo awal', t.awal], ['Pemasukan', t.masuk, HIJAU], ['Pengeluaran', t.keluar, MERAH], ['Saldo akhir', t.akhir]].forEach(([n, v, c], i) => { const x = M + i * (kw + 10), s = rp(v); bulat(x, y, kw, 54, 8, i === 3 ? '.918 .957 .784' : MUDA); teks(n, x + 11, y + 20, 8.5, { c: REDUP }); let z = 13; while (z > 7 && luas(s, z, 1) > kw - 20) z -= .5; teks(s, x + 11, y + 40, z, { b: 1, c }); });
    y += 70; const sel = t.masuk - t.keluar;
    teks(`${sel < 0 ? 'Pengeluaran lebih besar dari pemasukan' : 'Selisih pemasukan dan pengeluaran'}: ${rp(Math.abs(sel))}.`, M, y + 4, 9.5, { c: REDUP, w: IS }); y += 14; teks(`Rata-rata pengeluaran ${rp(t.keluar / d.hari)} per hari selama ${d.hari} hari.`, M, y + 4, 9.5, { c: REDUP, w: IS }); y += 12;
    judul('Per dompet'); const w6 = (IS - 95) / 6, uang = v => ({ t: angka(v), c: v < 0 ? MERAH : TINTA });
    tabel([['Dompet', 95], ...['Saldo awal', 'Masuk', 'Keluar', 'Pindah saldo', 'Tab. & hutang', 'Saldo akhir'].map(n => [n, w6, 1])], d.dompet.map(w => [w.nama, uang(w.awal), uang(w.masuk), uang(w.keluar), uang(w.pindah), uang(w.tabung), { ...uang(w.akhir), b: 1 }]), ['Total', uang(t.awal), uang(t.masuk), uang(t.keluar), uang(t.pindah), uang(t.tabung), uang(t.akhir)]);
    [['Pengeluaran per kategori', d.keluar, t.keluar], ['Pemasukan per kategori', d.masuk, t.masuk]].forEach(([n, a, s]) => { if (!a.length) return; judul(n);
      a.forEach(x => { perlu(24); teks(x.nama, M, y + 9, 9.5, { b: 1, w: 150 }); teks(`${x.n} transaksi`, M + 160, y + 9, 8.5, { c: REDUP }); bulat(M + 235, y + 3, 140, 7, 3.5, GARIS); if (x.bagian * 140 >= 7) bulat(M + 235, y + 3, 140 * x.bagian, 7, 3.5, '.345 .475 .110'); else if (x.bagian) kotak(M + 236, y + 4, 3, 5, '.345 .475 .110'); const p = Math.round(x.bagian * 100); teks(p ? p + '%' : '<1%', M + 407, y + 9, 9, { c: REDUP, kanan: 1 }); teks(rp(x.total), LB - M, y + 9, 9.5, { b: 1, kanan: 1 }); y += 21; });
      kotak(M, y, IS, .8, GARIS); teks('Total', M, y + 14, 9.5, { b: 1 }); teks(rp(s), LB - M, y + 14, 9.5, { b: 1, kanan: 1 }); y += 22; });
    judul(`Rincian ${d.tx.length} transaksi`);
    if (d.tx.length) tabel([['Tanggal', 62], ['Catatan', 119], ['Kategori', 86], ['Dompet', 92], ['Masuk', 78, 1], ['Keluar', IS - 437, 1]], d.tx.map(x => [pendek(x.tgl), x.catatan, x.kategori || x.jenis, x.ke ? `${x.dompet} ke ${x.ke}` : x.dompet, { t: x.masuk ? angka(x.masuk) : '', c: HIJAU }, x.keluar ? angka(x.keluar) : x.masuk ? '' : { t: angka(x.nominal), c: REDUP }]));
    else teks('Tidak ada transaksi di periode ini.', M, y + 8, 9.5, { c: REDUP });
    hal.forEach((h, i) => { o = h; kotak(M, TG - 42, IS, .6, GARIS); teks('Dibuat dengan FinFree dari catatan pribadi, bukan dokumen resmi bank. Nominal dalam rupiah.', M, TG - 27, 8, { c: REDUP }); teks(`Halaman ${i + 1} dari ${hal.length}`, LB - M, TG - 27, 8, { c: REDUP, kanan: 1 }); });
    // susun berkas; tiap huruf satu bita (WinAnsi sama dengan Latin-1 untuk huruf yang dipakai)
    const bita = s => Uint8Array.from(s, c => c.charCodeAt(0) & 255), bag = [], pos = []; let n = 0; const tulis = b => { if (typeof b === 'string') b = bita(b); bag.push(b); n += b.length; }, obj = (i, isi) => { pos[i] = n; tulis(`${i} 0 obj\n`); isi.forEach(tulis); tulis('\nendobj\n'); };
    const awal = logo ? 7 : 6, heks = s => '<feff' + Array.from({ length: s.length }, (_, i) => s.charCodeAt(i).toString(16).padStart(4, '0')).join('') + '>';
    tulis('%PDF-1.4\n%\xe2\xe3\xcf\xd3\n'); obj(1, ['<< /Type /Catalog /Pages 2 0 R /Lang (id-ID) >>']); obj(2, [`<< /Type /Pages /Count ${hal.length} /Kids [${hal.map((_, i) => `${awal + i * 2} 0 R`).join(' ')}] >>`]);
    obj(3, ['<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>']); obj(4, ['<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>']); obj(5, [`<< /Title ${heks('Laporan keuangan ' + d.periode)} /Creator (FinFree) >>`]);
    if (logo) obj(6, [`<< /Type /XObject /Subtype /Image /Width ${logo.w} /Height ${logo.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${logo.data.length} >>\nstream\n`, logo.data, '\nendstream']);
    hal.forEach((h, i) => { const s = bita(h.join('\n')); obj(awal + i * 2, [`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${LB} ${TG}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >>${logo ? ' /XObject << /Im1 6 0 R >>' : ''} >> /Contents ${awal + i * 2 + 1} 0 R >>`]); obj(awal + i * 2 + 1, [`<< /Length ${s.length} >>\nstream\n`, s, '\nendstream']); });
    const x = n, jo = pos.length; tulis(`xref\n0 ${jo}\n0000000000 65535 f \n${pos.slice(1).map(p => String(p).padStart(10, '0') + ' 00000 n \n').join('')}trailer\n<< /Size ${jo} /Root 1 0 R /Info 5 0 R >>\nstartxref\n${x}\n%%EOF\n`); return gabungBita(bag);
  }
  const api = { susun, csv, xlsx, pdf, rp, tgl };
  if (typeof module === 'object') module.exports = api; else root.Laporan = api;
})(typeof self === 'object' ? self : globalThis);
