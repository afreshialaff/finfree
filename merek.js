/* Merek bank, e-wallet, dan layanan langganan. Logo di folder logo/ (lihat README untuk sumber dan lisensi).
   n nama, r pola nama yang dikenali, c dua warna kartu, p corak kartu, l bentuk logo di kartu:
   'k' satu warna (berkas -k.svg), 'a' warna asli, 'i' ikon asli + nama. g: teks gelap. */
(function () {
  'use strict';
  const M = {
    // kartu dan e-wallet
    blu: { n: 'blu', r: 'blu|bca digital', c: ['#0A7D8A', '#075E6C'], p: 'ombak', l: 'k', j: 'bank' },
    bca: { n: 'BCA', r: 'm-?bca|mybca|bca', c: ['#1266BE', '#0A3F86'], p: 'lengkung', l: 'k', j: 'bank' },
    bri: { n: 'BRI', r: 'bri|brimo|britama|simpedes', c: ['#0A4F92', '#062C57'], p: 'garis', l: 'k', j: 'bank' },
    bni: { n: 'BNI', r: 'bni|wondr|taplus', c: ['#BF4D14', '#8C3208'], p: 'batik', l: 'k', j: 'bank' },
    emoney: { n: 'e-money', r: 'e-?money', c: ['#164A86', '#0B2A52'], p: 'garis', l: 'k', j: 'ewallet' },
    mandiri: { n: 'Mandiri', r: 'mandiri|livin', c: ['#A06A0A', '#714703'], p: 'kisi', l: 'k', j: 'bank' },
    bsi: { n: 'BSI', r: 'bsi|byond', c: ['#04807A', '#04544F'], p: 'batik', l: 'k', j: 'bank' },
    btn: { n: 'BTN', r: 'btn|bale', c: ['#0B57B7', '#08336E'], p: 'sorot', l: 'k', j: 'bank' },
    cimb: { n: 'CIMB Niaga', r: 'cimb|octo', c: ['#8E0F18', '#560A10'], p: 'sorot', l: 'i', j: 'bank' },
    permata: { n: 'Permata', r: 'permata', c: ['#10705A', '#0A4538'], p: 'kisi', l: 'k', j: 'bank' },
    danamon: { n: 'Danamon', r: 'danamon|d-bank', c: ['#B2500C', '#7C3405'], p: 'sorot', l: 'k', j: 'bank' },
    jago: { n: 'Jago', r: 'jago', c: ['#FFB31A', '#F39A00'], p: 'lengkung', l: 'k', g: 1, j: 'bank' },
    seabank: { n: 'SeaBank', r: 'sea ?bank', c: ['#C94A06', '#983402'], p: 'ombak', l: 'k', j: 'bank' },
    jenius: { n: 'Jenius', r: 'jenius|btpn|smbc', c: ['#0A78A8', '#07506F'], p: 'garis', l: 'k', j: 'bank' },
    ocbc: { n: 'OCBC', r: 'ocbc', c: ['#B80F22', '#7A0815'], p: 'ombak', l: 'k', j: 'bank' },
    maybank: { n: 'Maybank', r: 'maybank', c: ['#FFCB2E', '#F5B700'], p: 'sorot', l: 'a', g: 1, j: 'bank' },
    neobank: { n: 'Neobank', r: 'neo ?bank|bank neo|bnc', c: ['#FFD21F', '#FFBE0A'], p: 'lengkung', l: 'i', g: 1, j: 'bank' },
    allo: { n: 'Allo Bank', r: 'allo', c: ['#2A2B31', '#121317'], p: 'sorot', l: 'k', j: 'bank' },
    superbank: { n: 'Superbank', r: 'super ?bank', c: ['#0C3527', '#061A13'], p: 'garis', l: 'i', j: 'bank' },
    krom: { n: 'Krom', r: 'krom', c: ['#5A34B8', '#371C7C'], p: 'sorot', l: 'i', j: 'bank' },
    sinarmas: { n: 'Sinarmas', r: 'sinar ?mas', c: ['#8C1119', '#54080D'], p: 'garis', l: 'k', j: 'bank' },
    line: { n: 'LINE Bank', r: 'line ?bank', c: ['#1D2B45', '#0D1526'], p: 'lengkung', l: 'i', j: 'bank' },
    aladin: { n: 'Aladin', r: 'aladin', c: ['#2A22B4', '#170F75'], p: 'ombak', l: 'k', j: 'bank' },
    raya: { n: 'Bank Raya', r: 'bank raya', c: ['#0B4E95', '#062D59'], p: 'lengkung', l: 'k', j: 'bank' },
    panin: { n: 'Panin', r: 'panin', c: ['#0D5BA6', '#083866'], p: 'kisi', l: 'k', j: 'bank' },
    uob: { n: 'UOB', r: 'uob|tmrw', c: ['#0B2A6B', '#061640'], p: 'sorot', l: 'k', j: 'bank' },
    gopay: { n: 'GoPay', r: 'go-?pay', c: ['#067A99', '#044E63'], p: 'ombak', l: 'k', j: 'ewallet' },
    ovo: { n: 'OVO', r: 'ovo', c: ['#4F2D90', '#2E175A'], p: 'sorot', l: 'i', j: 'ewallet' },
    dana: { n: 'DANA', r: 'dana(?! *(darurat|pensiun|sosial|cadangan|pendidikan|haji|umroh|nikah|liburan))', c: ['#0E6FCB', '#084789'], p: 'ombak', l: 'k', j: 'ewallet' },
    shopeepay: { n: 'ShopeePay', r: 'shopee ?pay|s-?pay', c: ['#C93A1A', '#93230B'], p: 'lengkung', l: 'k', j: 'ewallet' },
    linkaja: { n: 'LinkAja', r: 'link ?aja', c: ['#C31A14', '#840E0A'], p: 'sorot', l: 'k', j: 'ewallet' },
    flazz: { n: 'Flazz', r: 'flazz', c: ['#0B5CA8', '#073A6D'], p: 'garis', l: 'i', j: 'ewallet' },
    brizzi: { n: 'BRIZZI', r: 'brizzi', c: ['#15468C', '#0A2752'], p: 'garis', l: 'k', j: 'ewallet' },
    tapcash: { n: 'TapCash', r: 'tap ?cash', c: ['#B24F10', '#7D3305'], p: 'sorot', l: 'k', j: 'ewallet' },
    // tagihan dan langganan
    pln: { n: 'PLN Listrik', r: 'pln|listrik', c: ['#0D7285', '#084A57'] }, pdam: { n: 'PDAM Air', r: 'pdam|pam|tagihan air|air pdam', c: ['#0C6F9E', '#07476A'] }, bpjs: { n: 'BPJS Kesehatan', r: 'bpjs', c: ['#0B7A46', '#064E2C'] },
    indihome: { n: 'IndiHome', r: 'indi ?home', c: ['#C11A22', '#7D0D13'] }, biznet: { n: 'Biznet', r: 'biznet', c: ['#0F4C9A', '#082B5B'] }, myrepublic: { n: 'MyRepublic', r: 'my ?republic', c: ['#6A2C86', '#421754'] }, iconnet: { n: 'ICONNET', r: 'iconnet|icon ?net', c: ['#0A6E7F', '#06444F'] },
    telkomsel: { n: 'Telkomsel', r: 'telkomsel|simpati|kartu halo', c: ['#C4121C', '#820A11'] }, xl: { n: 'XL', r: 'xl', c: ['#1C2FA8', '#0F1A66'] }, axis: { n: 'AXIS', r: 'axis', c: ['#6B2C91', '#42185C'] }, im3: { n: 'IM3', r: 'im3|indosat', c: ['#8A5A00', '#5E3C00'] }, tri: { n: 'Tri', r: 'tri|3 indonesia', c: ['#33343A', '#17181C'] }, smartfren: { n: 'Smartfren', r: 'smartfren', c: ['#B0124F', '#720A32'] }, byu: { n: 'by.U', r: 'by\\.?u', c: ['#0A74A6', '#064A6B'] },
    netflix: { n: 'Netflix', r: 'netflix', c: ['#B1121B', '#6E090F'], t: 1 }, spotify: { n: 'Spotify', r: 'spotify', c: ['#127A3A', '#0A4C23'], t: 1 }, disney: { n: 'Disney+', r: 'disney\\+?', c: ['#11307F', '#091B4C'], t: 1 }, youtube: { n: 'YouTube Premium', r: 'you ?tube', c: ['#A61B1B', '#650E0E'], t: 1 }, vidio: { n: 'Vidio', r: 'vidio', c: ['#B81345', '#77092B'], t: 1 }, hbomax: { n: 'HBO Max', r: 'hbo|hbo max', c: ['#2B2473', '#161140'], t: 1 }, crunchyroll: { n: 'Crunchyroll', r: 'crunchyroll', c: ['#B4500A', '#783203'], t: 1 }, applemusic: { n: 'Apple Music', r: 'apple music', c: ['#B31E3B', '#730F23'], t: 1 },
    icloud: { n: 'iCloud+', r: 'icloud\\+?', c: ['#1D63B8', '#103D75'], t: 1 }, googledrive: { n: 'Google One', r: 'google one|google drive', c: ['#1F5FBF', '#123A78'], t: 1 }, googlegemini: { n: 'Google AI Pro', r: 'gemini|google ai( pro)?', c: ['#4A4FB5', '#2B2F73'], t: 1 }, dropbox: { n: 'Dropbox', r: 'dropbox', c: ['#0F55C9', '#09357F'], t: 1 },
    claude: { n: 'Claude', r: 'claude', c: ['#A14F33', '#6B3220'], t: 1 }, perplexity: { n: 'Perplexity', r: 'perplexity', c: ['#0F6470', '#093F47'], t: 1 }, cursor: { n: 'Cursor', r: 'cursor', c: ['#2F3035', '#151619'], t: 1 }, github: { n: 'GitHub Copilot', r: 'github|copilot', c: ['#234A9C', '#132C61'], t: 1 }, figma: { n: 'Figma', r: 'figma', c: ['#5A38AE', '#382171'], t: 1 }, notion: { n: 'Notion', r: 'notion', c: ['#37352F', '#1C1B18'], t: 1 }, zoom: { n: 'Zoom', r: 'zoom', c: ['#0F56C4', '#0A367C'], t: 1 }, hostinger: { n: 'Hostinger', r: 'hostinger', c: ['#5630C0', '#351B7B'], t: 1 }, duolingo: { n: 'Duolingo', r: 'duolingo', c: ['#2F7A0C', '#1C4C06'], t: 1 },
    discord: { n: 'Discord Nitro', r: 'discord', c: ['#4650C4', '#2A3180'], t: 1 }, telegram: { n: 'Telegram Premium', r: 'telegram', c: ['#13709F', '#0B4767'], t: 1 }, x: { n: 'X Premium', r: 'x premium|twitter', c: ['#2A2B2F', '#101113'], t: 1 }, playstation: { n: 'PlayStation Plus', r: 'play ?station|ps ?plus', c: ['#0F4FA8', '#09306A'], t: 1 }, steam: { n: 'Steam', r: 'steam', c: ['#1C3B57', '#0E2033'], t: 1 },
    shopee: { n: 'Shopee', r: 'shopee|spaylater', c: ['#C0391B', '#7E220D'], t: 1 }, gojek: { n: 'Gojek', r: 'gojek|go-?food|go-?ride|gocar', c: ['#0B7A17', '#064C0E'], t: 1 }, grab: { n: 'Grab', r: 'grab|grabfood', c: ['#0C7A3C', '#074C25'], t: 1 }, kredivo: { n: 'Kredivo', r: 'kredivo', c: ['#0F5C98', '#08395F'], t: 1 }, akulaku: { n: 'Akulaku', r: 'akulaku', c: ['#BA2A20', '#761710'], t: 1 }
  };
  Object.keys(M).forEach(k => { M[k].re = new RegExp(`(^|[^a-z0-9])(${M[k].r})(?![a-z0-9])`, 'i'); });
  const ada = k => Object.prototype.hasOwnProperty.call(M, k);
  /** x.brand: kunci merek, '-' berarti sengaja tanpa logo, kosong berarti dikenali dari nama. */
  function cari(x, kartu) {
    if (x.brand === '-') return null; if (x.brand && ada(x.brand)) return x.brand; if (x.kind === 'cash') return null;
    const s = String(x.name || ''); return Object.keys(M).find(k => (!kartu || M[k].j) && M[k].re.test(s)) || null;
  }
  const dariCatatan = s => Object.keys(M).find(k => M[k].t && M[k].re.test(s)) || null;
  window.Merek = { M, ada, cari, dariCatatan };
})();
