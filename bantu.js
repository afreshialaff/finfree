/* Hitungan tanpa tampilan: nomor kontak, cicilan, transaksi rutin, patungan, dan jadwal pengingat. Diuji di bantu.test.js. */
(function (root) {
  'use strict';
  const dua = n => String(n).padStart(2, '0'), sen = n => Math.round(n * 100) / 100;
  const hariBulan = ym => { const [y, m] = ym.split('-').map(Number); return new Date(y, m, 0).getDate(); };
  const geserBulan = (ym, n) => { const [y, m] = ym.split('-').map(Number), d = new Date(y, m - 1 + n, 1); return `${d.getFullYear()}-${dua(d.getMonth() + 1)}`; };
  const diBulan = (ym, hari) => `${ym}-${dua(Math.min(hari, hariBulan(ym)))}`;
  const tambahBulan = (tgl, n) => diBulan(geserBulan(tgl.slice(0, 7), n), +tgl.slice(8)); // 31 Januari + 1 bulan = 28 Februari

  /** Nomor dari kontak sering berisi spasi, kurung, atau strip. Mengembalikan '' kalau bukan nomor yang masuk akal. */
  function rapiHp(s) { s = String(s || '').trim(); const a = s.replace(/\D/g, ''); return a.length >= 8 && a.length <= 15 ? (s[0] === '+' ? '+' : '') + a : ''; }
  /** Bentuk yang diminta WhatsApp: kode negara tanpa tanda plus. Nomor lokal dianggap Indonesia. */
  function nomorWa(s) { const h = rapiHp(s), a = h.replace('+', ''); return !h ? '' : h[0] === '+' ? a : a.startsWith('00') ? a.slice(2) : a[0] === '0' ? '62' + a.slice(1) : a[0] === '8' ? '62' + a : a; }

  /** Cicilan bulanan. u.tempo adalah cicilan pertama, u.kali banyaknya. Sisa pembagian masuk ke cicilan terakhir. */
  function cicilan(u, terbayar) {
    if (!u.kali || !u.tempo) return null;
    const per = Math.floor(u.amt / u.kali) || sen(u.amt / u.kali), batas = i => i >= u.kali ? u.amt : sen(per * i);
    let n = 0; while (n < u.kali && terbayar + .004 >= batas(n + 1)) n++;
    const ke = Math.min(n + 1, u.kali); return { per, lunas: n, ke, tempo: tambahBulan(u.tempo, ke - 1), tagih: sen(batas(ke) - terbayar) };
  }

  /** Membagi rata dalam rupiah bulat; selisih pembulatan ditanggung bagian pertama. */
  function bagiRata(total, n) { const satu = Math.floor(total / n), a = Array(n).fill(satu); a[0] = sen(total - satu * (n - 1)); return a; }
  /** "Andi, Budi dan Sari" jadi tiga nama, tanpa yang kembar. */
  function daftarNama(s) { const ada = {}; return String(s).split(/[,;\n]|\s+(?:dan|&)\s+/i).map(x => x.trim().replace(/\s+/g, ' ').slice(0, 40)).filter(x => x && !ada[x.toLowerCase()] && (ada[x.toLowerCase()] = 1)); }

  /** Transaksi rutin yang sudah jatuh tanggalnya tapi belum tercatat. Id dan isinya sama di semua HP, jadi tidak pernah dobel. */
  function rutinBaru(rutin, hari, ada) {
    const out = [], kini = hari.slice(0, 7), awal = geserBulan(kini, -12);
    rutin.forEach(r => { for (let ym = r.from > awal ? r.from : awal; ym <= kini; ym = geserBulan(ym, 1)) {
      const date = diBulan(ym, r.day), id = `r${r.id}-${ym.replace('-', '')}`;
      if (date > hari || ada(id) || (r.lewati || []).includes(ym)) continue;
      out.push({ id, time: '07:00', at: date, type: r.type, amt: r.amt, disc: 0, cat: r.type === 'save' ? null : r.cat, wallet: r.wallet, to: null, ...(r.type === 'save' ? { goal: r.goal, note: '' } : { note: r.name }), date, rutin: r.id });
    } });
    return out;
  }
  const rutinBerikut = (r, hari) => { let ym = r.from > hari.slice(0, 7) ? r.from : hari.slice(0, 7); if (diBulan(ym, r.day) <= hari) ym = geserBulan(ym, 1); return diBulan(ym, r.day); };

  /** Pengingat sehari sebelum, hari-H, dan tiga hari setelah jatuh tempo. daftar: [{ hal, nama, date }] */
  function jadwalIngat(daftar, jam, kini, rahasia) {
    const out = [];
    daftar.forEach(x => [[-1, 'Besok'], [0, 'Hari ini'], [3, 'Telat 3 hari']].forEach(([n, kapan]) => {
      const [y, m, d] = x.date.split('-').map(Number), at = new Date(y, m - 1, d + n, jam).getTime();
      if (at > kini) out.push({ at, hal: x.hal, judul: rahasia ? 'Ada yang jatuh tempo' : `${kapan}: ${x.nama}`, isi: rahasia ? 'Buka FinFree untuk melihatnya.' : x.isi });
    }));
    return out.sort((a, b) => a.at - b.at).slice(0, 60);
  }
  /** Nabung per bulan supaya target tercapai tepat waktu. */
  function perBulan(kurang, hari, tempo) { if (tempo <= hari) return kurang; const [y, m] = hari.split('-').map(Number), [a, b] = tempo.split('-').map(Number); return Math.ceil(kurang / Math.max(1, (a - y) * 12 + b - m)); }

  /** Rincian satu catatan. isi: barang {n,q,t,d}; lain: biaya (+) dan potongan (-) {n,v}. Pembulatan bukan penghematan. */
  function hitungRinci(isi, lain) {
    let kotor = 0, potong = 0, tambah = 0, kurang = 0, hemat = 0;
    (isi || []).forEach(x => { kotor += x.t; potong += x.d || 0; }); (lain || []).forEach(x => { if (x.v > 0) tambah += x.v; else { kurang -= x.v; if (!/^pembulatan/i.test(x.n)) hemat -= x.v; } });
    return { kotor: sen(kotor), potong: sen(potong), tambah: sen(tambah), kurang: sen(kurang), disc: sen(potong + hemat), bersih: sen(kotor - potong + tambah - kurang) };
  }

  const X = { hitungRinci, rapiHp, nomorWa, cicilan, tambahBulan, bagiRata, daftarNama, rutinBaru, rutinBerikut, jadwalIngat, perBulan };
  if (typeof module !== 'undefined' && module.exports) module.exports = X; else root.Bantu = X;
})(typeof window !== 'undefined' ? window : globalThis);
