// Menguji APK di emulator lewat adb dan DevTools WebView. Notifikasi dikirim oleh com.android.shell.
import { execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import Sinkron from '../../sinkron.js';
import { tiruan } from './firebase-tiruan.mjs';
const [debugApk, releaseApk, lamaApk, ringanApk, notifApk] = process.argv.slice(2), PKG = 'id.finfree.app';
const W = ms => new Promise(r => setTimeout(r, ms));
const adb = (...a) => execFileSync('adb', a, { maxBuffer: 5e7 });
const sh = c => adb('shell', c).toString().trim();
fs.mkdirSync('hasil', { recursive: true });
const shot = n => fs.writeFileSync(`hasil/${n}.png`, adb('exec-out', 'screencap', '-p'));
let gagal = 0;
// Rekaman untuk mencari sebab bila emulator mati: memori emulator dan mesin tiap 2 detik, plus logcat
const rekam = [spawn('sh', ['-c', 'while sleep 2; do echo "$(date +%T) emulator $(ps -eo rss,comm | grep qemu | sort -n | tail -1) kB, bebas $(free -m | awk \'/Mem/{print $7}\') MB"; done > hasil/memori.txt']), spawn('sh', ['-c', 'exec adb logcat -v time > hasil/logcat.txt'])];
rekam.forEach(p => p.unref()); process.on('exit', () => rekam.forEach(p => p.kill()));
const cek = (nama, ok, info = '') => { if (!ok) gagal++; console.log(`${ok ? 'LOLOS' : 'GAGAL'}  ${nama}${ok ? '' : '  ' + JSON.stringify(info)}`); };
const until = async (f, ms = 20000) => { const t = Date.now(); let v; do { try { v = await f(); } catch (e) { if (/terputus/.test(e.message)) throw e; v = null; } if (v) return v; await W(400); } while (Date.now() - t < ms); return v; };

let ws, n = 0; const wait = {};
async function connect() {
  const page = await until(async () => {
    const pid = sh(`pidof ${PKG}`); if (!pid) return null;
    adb('forward', 'tcp:9222', `localabstract:webview_devtools_remote_${pid}`);
    return (await (await fetch('http://127.0.0.1:9222/json')).json()).find(x => x.type === 'page');
  }, 60000);
  if (!page) throw new Error('WebView tidak bisa dihubungi');
  ws = new WebSocket(page.webSocketDebuggerUrl); await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && wait[m.id]) { wait[m.id](m); delete wait[m.id]; } };
  ws.onclose = () => Object.keys(wait).forEach(k => { wait[k]({ result: { exceptionDetails: { exception: { description: 'DevTools terputus' } } } }); delete wait[k]; });
}
const J = async x => {
  if (ws.readyState !== WebSocket.OPEN) throw new Error('DevTools terputus');
  const m = await new Promise(r => { wait[++n] = r; ws.send(JSON.stringify({ id: n, method: 'Runtime.evaluate', params: { expression: `(async()=>{const W=m=>new Promise(r=>setTimeout(r,m)),q=s=>document.querySelector(s),G=()=>JSON.parse(FinFreeAndroid.loadState());${x}})()`, awaitPromise: true, returnByValue: true } })); });
  if (m.result?.exceptionDetails) throw new Error(m.result.exceptionDetails.exception?.description);
  return m.result?.result?.value;
};
const post = (tag, title, text) => sh(`cmd notification post -S bigtext -t '${title}' ${tag} '${text}'`);
const start = () => { // emulator kadang belum siap, jadi dicoba sampai lima kali
  for (let i = 1; ; i++) try { return sh(`am start -W -n ${PKG}/.MainActivity`); } catch (e) { console.log(`am start gagal ke-${i}: ${String(e.stderr || e).slice(0, 200)}`); if (i === 5) throw e; execFileSync('sleep', ['3']); }
};

// Emulator kadang mematikan aplikasi karena layanan Google Play di dalamnya mati (DEPENDENCY DIED) atau WebView diperbarui.
// Hanya sebab dari luar itu yang boleh diulang; sebab lain tetap dihitung gagal.
const tahan = async f => {
  for (let i = 1; ; i++) try { return await f(); } catch (e) {
    if (!/terputus/.test(e.message)) throw e;
    const info = sh(`dumpsys activity exit-info ${PKG} | grep -A3 "reason=" | grep -m1 "process=${PKG} " || true`); console.log('Aplikasi mati saat diuji:', info || 'alasan tidak tercatat');
    if (i === 3 || !/DEPENDENCY DIED|PACKAGE UPDATED/.test(info)) { console.log(sh(`logcat -d -v brief | grep -E "Killing|has died|${PKG}" | tail -30 || true`)); throw e; }
    await W(4000); start(); await connect(); await W(2000);
    await J(`if(!q('#lock').hidden)for(const c of '2580'){q('[data-pin="'+c+'"]').click();await W(250)}await W(600)`);
  }
};

adb('install', '-r', debugApk);
sh('settings put global animator_duration_scale 1'); // CI mematikan animasi, sedangkan maskot diam bila setelan itu aktif
sh('logcat -c'); start(); await connect(); await W(2000);
cek('halaman sambutan tampil', await until(() => J(`return !!q('#start')`)));
cek('gambar dan font lokal termuat', await J(`await document.fonts.ready;return [...document.images].every(i=>i.naturalWidth)&&document.fonts.check('16px "Plus Jakarta Sans"')`));
shot('1-sambutan');
await J(`q('#w-name').value='Uji';q('#w-bank').value='1000000';q('#w-cash').value='100000';q('#start .primary').click();await W(600)`);
cek('beranda terbuka', await J(`return !!q('.hero')`));
// Mesin di bawah Chrome 80 (emulator Android 10) membuang bagian tembus pandang video, jadi di sana fotonya yang bernapas
// Emulator tanpa GPU tersendat beberapa detik saat beranda pertama dibuka, jadi geraknya ditunggu paling lama 12 detik
const maskot = await J(`const c=q('.hero canvas.cat'),p=()=>{const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let n=0,h=0;for(let i=3;i<d.length;i+=4){if(d[i]>200)n++;h=(h*31+d[i-1])|0}return[+(n/(d.length/4)).toFixed(3),h]};for(let i=0;i<40&&c.isi!==2&&Kucing.keadaan().bisa;i++)await W(500);await W(1200);const u=[];for(let i=0;i<24&&(i<4||new Set(u.map(x=>x[1])).size<4);i++){u.push(p());await W(500)}return{u,lebar:c.width,mesin:+navigator.userAgent.match(/Chrome.(.+?)[.]/)[1],video:Kucing.bergerak(),k:Kucing.keadaan()}`);
cek('maskot tergambar dan bergerak', maskot && maskot.u.every(x => x[0] > .15) && new Set(maskot.u.map(x => x[1])).size > 3 && (maskot.video || maskot.mesin < 80), maskot); shot('1b-beranda-baru');
cek('kartu beranda berjarak dari tepi layar', await J(`const k=q('.kipas .kb:last-child').getBoundingClientRect();return k.left>=16&&innerWidth-k.right>=16`));
cek('alamat selain Firebase ditolak', await J(`const f=u=>fetch(u,{mode:'cors'}).then(r=>r.status,()=>0);const a=await Promise.all(['https://example.com/','https://contoh.firebaseio.com/lain.json','https://firebaseio.com.example.com/r/'+'a'.repeat(64)+'.json'].map(f));return a.every(s=>s===0||s===404)`));
cek('daftar aplikasi HP terbaca', (await J(`return JSON.parse(FinFreeAndroid.apps()).length`)) > 2);
cek('izin notifikasi awalnya mati', (await J(`return FinFreeAndroid.allowed()`)) === false);
sh(`cmd notification allow_listener ${PKG}/${PKG}.NotifService`); await W(2500);
cek('izin notifikasi aktif setelah diberi', await J(`return FinFreeAndroid.allowed()`));

post('t0', 'Bank Uji', 'Pembayaran Rp 99.000 ke TOKO LAIN berhasil'); await W(2000);
cek('aplikasi yang tidak dipilih dilewati', (await J(`return G().inbox.length+JSON.parse(FinFreeAndroid.pending()).length`)) === 0);

await J(`const g=G();g.apps={'com.android.shell':{label:'Shell',wallet:g.wallets[0].id}};FinFreeAndroid.saveState(JSON.stringify(g));location.reload()`).catch(() => {});
await W(3000);
post('t1', 'Transaksi Berhasil', 'Pembayaran QRIS Rp 25.000 ke KEDAI SENJA berhasil');
cek('uang keluar terbaca saat aplikasi terbuka', await until(() => J(`const x=G().inbox.find(i=>i.amt===25000);return x&&x.type==='out'&&x.note==='Kedai Senja'`)), await J(`return G().inbox`));
post('t2', 'OTP', 'Kode OTP 123456 untuk transaksi Rp 500.000'); post('t3', 'Info', 'Halo selamat pagi'); await W(2000);
cek('OTP dan pesan biasa dilewati', (await J(`return G().inbox.length+JSON.parse(FinFreeAndroid.pending()).length`)) === 1);

sh('input keyevent KEYCODE_HOME'); await W(1000);
post('t4', 'Dana Masuk', 'Dana masuk Rp 1.500.000 dari BUDI SANTOSO'); await W(2000); start();
cek('uang masuk terbaca saat aplikasi di latar', await until(() => J(`const x=G().inbox.find(i=>i.amt===1500000);return x&&x.type==='in'`)), await J(`return G().inbox`));
await J(`location.hash='#/cek';await W(700)`); shot('2-perlu-dicek');
await J(`q('[data-act=takeall]').click();await W(100)`);
cek('dua transaksi tersimpan dan antrean kosong', await J(`return G().tx.length===2&&!G().inbox.length&&FinFreeAndroid.pending()==='[]'`));

// Profil, saldo, suara, kategori, laporan, dan menu Bagikan
cek('profil dan setelan terpisah', await J(`location.hash='#/';await W(600);return q('.avatar').hash==='#/profil'&&!!q('.hero .top a[href="#/setelan"]')&&/20\\d\\d/.test(q('.hero .top small').textContent)`));
cek('saldo disembunyikan dari beranda', await J(`q('.mata').click();await W(200);const a=G().hide&&/•/.test(q('.num.big').textContent);q('.mata').click();await W(200);return a&&!G().hide`));
cek('suara kucing dan bunyi transaksi bisa diputar', await J(`const r=await fetch('suara/mungil.mp3'),b=await r.arrayBuffer(),c=new (window.AudioContext||webkitAudioContext)();const d=await c.decodeAudioData(b);c.close();q('.pet').click();return d.duration>.2`));
// Struk dibaca di dalam HP: gambar struk dibuat di kanvas, lalu dikirim lewat pemilih foto yang sama
await tahan(async () => {
  await J(`const c=document.createElement('canvas');c.width=1000;c.height=1300;const g=c.getContext('2d');g.fillStyle='#5a4030';g.fillRect(0,0,1000,1300);g.translate(140,90);g.rotate(window._rot||.07);g.fillStyle='#f2efe9';g.fillRect(0,0,720,1080);g.fillStyle='#333';g.font='30px monospace';['           ALFAMART','      JL. MELATI NO 5 DEPOK','-----------------------------------','INDOMIE GRG 85   2   3,100    6,200','ULTRA MILK 250   1   7,500    7,500','   DISKON                    (500)','BIMOLI KLSK 1L   1  21,500   21,500','-----------------------------------','TOTAL DISKON                    500','TOTAL BELANJA                34,700','TUNAI                        50,000','KEMBALIAN                    15,300','TGL. 27-12-2026 18:22:10'].forEach((t,i)=>g.fillText(t,30,90+i*62));window._foto=await new Promise(r=>c.toBlob(r,'image/jpeg',.9));const d=new DataTransfer();d.items.add(new File([window._foto],'struk.jpg',{type:'image/jpeg'}));const i=q('#receipt');i.files=d.files;i.dispatchEvent(new Event('change'));return true`);
  let ok = false; for (let i = 0; i < 60 && !ok; i++) { await W(3000); ok = await J(`return !!q('#scanmsg')&&!q('.busy')`); }
  cek('struk terbaca: toko, barang, diskon, total', await J(`return q('#f-amt').value==='34.700,00'&&/diskon Rp\\s?500,00/.test(q('#scanmsg').textContent)&&q('#f-note').value==='Alfamart'&&document.querySelectorAll('.isi li').length===3&&!!q('.ptoko img[src="logo/alfamart.svg"]')`), await J(`return [q('#scanmsg').textContent,q('#f-amt').value,q('#f-note').value,(q('.isi')||{}).innerText]`)); shot('23-struk');
  cek('angka barang bisa diperbaiki langsung', await J(`const e=q('[data-r=isi][data-i="0"]');e.value='7.200';e.dispatchEvent(new InputEvent('input',{bubbles:true}));return q('#f-amt').value==='35.700,00'&&q('#savebtn').textContent.includes('35.700')`), await J(`return [q('#f-amt').value,q('#rhitung').innerText]`));
  cek('Simpan dan Batal terlihat tanpa menggulir', await J(`scrollTo(0,0);await W(200);return ['[data-act=batal]','#savebtn'].every(s=>{const r=q(s).getBoundingClientRect();return r.height>=44&&r.top>0&&r.bottom<=innerHeight+1})`));
  cek('baris barang tidak saling tindih', await J(`return [...document.querySelectorAll('.isi li')].every(l=>{const r=l.getBoundingClientRect(),k=l.firstElementChild.getBoundingClientRect(),n=l.lastElementChild.getBoundingClientRect();return k.right<=n.left+1&&n.right<=r.right+1&&k.width>60})&&document.documentElement.scrollWidth<=innerWidth`));
  await J(`location.hash='#/';await W(500)`);
});
// Pembaca bawaan (ML Kit) pada struk yang kertasnya melengkung: tiap kolom gambar digeser naik turun
await tahan(async () => {
  const r = await J(`const a=document.createElement('canvas');a.width=900;a.height=900;const g=a.getContext('2d');g.fillStyle='#f4f1ea';g.fillRect(0,0,900,900);g.fillStyle='#222';g.font='30px monospace';['           KEDAI CONTOH','KULIT GORENG','1 x 14,546                       14,546','KENTANG GORENG','1 x 14,546                       14,546','Subtotal                         29,092','PPN 10%                           2,909','Total                            32,001'].forEach((t,i)=>g.fillText(t,60,110+i*85));const c=document.createElement('canvas');c.width=900;c.height=900;const h=c.getContext('2d');h.fillStyle='#f4f1ea';h.fillRect(0,0,900,900);for(let x=0;x<900;x++)h.drawImage(a,x,0,1,900,x,Math.round(45*Math.pow((x-450)/450,2)),1,900);
const lama=window.onFinFreeOcr,k=await new Promise(ok=>{window.onFinFreeOcr=(id,w)=>id===9999?ok(w):lama(id,w);if(!FinFreeAndroid.readText(9999,c.toDataURL('image/jpeg',.92).split(',')[1]))ok(null);setTimeout(()=>ok('habis waktu'),30000)});window.onFinFreeOcr=lama;if(!Array.isArray(k))return{k};const t=Parser.susunBaris(Parser.tegakkan(k)),p=Parser.parseReceipt(t);return{t,amt:p.amt,isi:p.isi.map(x=>[x.n,x.t]),lain:p.lain,cocok:p.cocok}`);
  console.log('ML Kit membaca:', JSON.stringify(r)); cek('ML Kit: struk melengkung terbaca per baris', r.amt === 32001 && r.isi.length === 2 && r.isi.every(x => x[1] === 14546) && r.lain.some(x => x.v === 2909), r);
});
cek('mendengar terus tersedia di aplikasi', await J(`return typeof FinFreeAndroid.startSpeech==='function'&&typeof FinFreeAndroid.stopSpeech==='function'`));
await tahan(async () => {
  await J(`location.hash='#/catat';await W(500);const s=q('#say');s.value='roti 15 ribu susu 20 ribu ongkir 5 ribu diskon 3 ribu';s.dispatchEvent(new Event('input',{bubbles:true}));await W(200)`);
  cek('kalimat panjang: barang, ongkir, dan diskon terpisah', await J(`return q('#f-amt').value==='37.000,00'&&document.querySelectorAll('.isi li').length===4`), await J(`return (q('.isi')||{}).innerText`)); shot('27-rincian');
  await J(`q('[data-act=ganti]').click();await W(200);const e=q('#f-ganti');e.value='30.000';e.dispatchEvent(new InputEvent('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}));await W(100);q('#savebtn').click();await W(700);q('#party').hidden=true`);
  cek('reimburse memisahkan beban sendiri', await J(`const g=G();return g.utang.length===1&&g.utang[0].reim===1&&g.utang[0].amt===30000&&g.tx.some(t=>t.type==='out'&&t.amt===7000&&t.klaim===g.utang[0].id)`));
  await J(`location.hash='#/reimburse';await W(600)`); shot('28-reimburse'); cek('halaman reimburse', await J(`return q('main').textContent.includes('30.000')&&document.documentElement.scrollWidth<=innerWidth`));
  await J(`q('#toast button').click();await W(500)`); cek('reimburse bisa diurungkan', await J(`return !G().utang.length&&!G().tx.some(t=>t.klaim)`)); await J(`location.hash='#/';await W(300)`);
});
cek('huruf pilihan tersedia tanpa internet', await J(`location.hash='#/setelan';await W(600);const r=[];for(const b of document.querySelectorAll('.phuruf button')){b.click();await W(150);const f=getComputedStyle(document.body).fontFamily.split(',')[0];if(b.dataset.v!=='sistem'){const l=await document.fonts.load('700 16px '+f,'Rp 1');r.push(l.length)}}q('[data-v=jakarta]').click();return r.length===6&&r.every(n=>n>0)`));
cek('ganti kucing: keempatnya bergerak dan tembus pandang', await J(`const c=q('.panggung canvas');c.scrollIntoView({block:'center'});const p=()=>{const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let n=0,h=0;for(let i=3;i<d.length;i+=4){if(d[i]>200)n++;h=(h*31+d[i-1])|0}return[n/(d.length/4),h,d[3]]};const o=[];for(const k of ['oranye','abu','belang','putih']){q('[data-act=kucing][data-v='+k+']').click();await W(4500);const a=p();await W(900);const b=p();o.push(a[0]>.15&&a[0]<.8&&a[2]<40&&a[1]!==b[1]&&(Kucing.bergerak()||+navigator.userAgent.match(/Chrome.(.+?)[.]/)[1]<80))}return o.every(Boolean)&&G().kucing==='putih'`)); shot('24-kucing');
await J(`location.hash='#/kategori';await W(500);q('[data-act=kat][data-t=out]:not([data-k])').click();await W(300);q('#d-n').value='Hewan';q('input[value="g:cat"]').click();q('#dlg form .primary').click();await W(500)`);
cek('kategori sendiri tersimpan', await J(`return G().kat.length===1&&/Hewan/.test(q('main').textContent)&&!!q('main .garis svg')`)); shot('18-kategori');
// Mesin lama (Android 10) tidak mengenal sebagian tata letak baru, jadi letaknya diukur
cek('baris kategori sejajar', await J(`const b=q('main button.tx'),k=b.querySelector('.tile').getBoundingClientRect(),n=b.querySelector('b').getBoundingClientRect(),p=b.lastElementChild.getBoundingClientRect(),r=b.getBoundingClientRect();return n.left>=k.right+6&&n.top<k.bottom&&p.left>n.left+60&&r.right-p.right<8&&r.height<90`));
cek('dialog selebar layar', await J(`q('main button.tx').click();await W(400);const r=q('#dlg').getBoundingClientRect();q('#dlg [data-x]').click();await W(300);return r.left<1&&innerWidth-r.right<1`));
cek('kolom tulis memenuhi lebar', await J(`location.hash='#/catat';await W(600);const a=q('.say').getBoundingClientRect(),m=q('#mic').getBoundingClientRect();return a.right-m.right<12&&q('.catatan input').getBoundingClientRect().width>150`)); shot('21-catat');
await tahan(async () => {
  await J(`location.hash='#/laporan';await W(700);q('[data-act=laporan][data-v=pdf]').click()`); await W(4000);
  const depan = sh('dumpsys activity activities | grep -m3 -i resumed'); shot('19-laporan');
  cek('laporan PDF membuka penyimpan file Android', /documentsui/i.test(depan), depan); sh('input keyevent KEYCODE_BACK'); await W(800);
});
await tahan(async () => {
  start(); await W(500); sh(`am start -n ${PKG}/${PKG}.MainActivity -a android.intent.action.SEND -t text/plain --es android.intent.extra.TEXT 'Pembayaran Rp 64.000 ke WARUNG UJI berhasil'`);
  cek('teks dari menu Bagikan mengisi formulir', await until(() => J(`return location.hash==='#/catat'&&q('#f-amt')&&q('#f-amt').value==='64.000,00'`)), await J(`return location.hash+' '+(q('#f-amt')||{}).value`)); shot('20-bagikan');
  cek('isian menerima dua angka di belakang koma', await until(() => J(`location.hash='#/catat';await W(500);const e=q('#f-amt');e.focus();e.value='15000.';e.setSelectionRange(6,6);e.dispatchEvent(new InputEvent('input',{bubbles:true,inputType:'insertText',data:'.'}));e.value+='75';e.dispatchEvent(new InputEvent('input',{bubbles:true,inputType:'insertText',data:'5'}));e.blur();return e.value==='15.000,75'&&q('#savebtn').textContent.includes('15.000,75')`)));
  await J(`location.hash='#/';await W(400)`);
});

// Hutang piutang: saldo ikut berubah, lalu dihapus supaya hitungan uji berikutnya tetap
await J(`location.hash='#/hutang';await W(500);q('main [data-act=utang]').click();await W(300);q('#d-name').value='Budi';q('#d-amt').value='50.000,50';q('#dlg form .primary').click();await W(500)`);
cek('piutang tersimpan', await J(`const g=G();return g.utang.length===1&&g.utang[0].amt===50000.5&&g.tx.some(t=>t.type==='lepas'&&t.pokok)&&q('.orang').getBoundingClientRect().right<=innerWidth`));
await J(`q('[data-act=cicil]').click();await W(300);q('#d-amt').value='20.000';q('#dlg form .primary').click();await W(600)`);
cek('cicilan mengurangi sisa', await J(`return q('.okepala .r').textContent.includes('30.000,50')`), await J(`return (q('.orang')||{}).textContent`)); shot('25-hutang');
await J(`q('.orang [data-act=utang]').click();await W(300);q('#dlg [data-extra]').click();await W(500)`);
cek('hapus piutang mengembalikan catatan', await J(`const g=G();return !g.utang.length&&!g.tx.some(t=>t.utang)`));

// Kontak dan pengingat jatuh tempo
await tahan(async () => {
  start(); await W(500); await J(`location.hash='#/hutang';await W(500);q('main [data-act=utang]').click();await W(300);q('[data-act=kontakhp]').click()`); await W(2500);
  const lihat = () => sh('dumpsys activity activities | grep -m3 -i resumed'); await until(() => /apps.*contact|contacts\//i.test(lihat()), 15000); const depan = lihat(); shot('26-kontak');
  cek('Ambil dari kontak membuka aplikasi kontak', !depan.includes(PKG) && /contact/i.test(depan), depan);
  sh('input keyevent KEYCODE_BACK'); await W(1000); start(); await W(500);
  cek('kontak mengisi formulir', await J(`onFinFreeContact('Budi','+62 812-3456-7890');const r=q('#d-name').value==='Budi'&&q('#d-hp').value==='+6281234567890';q('#dlg [data-x]').click();return r`));
  sh(`pm grant ${PKG} android.permission.POST_NOTIFICATIONS 2>/dev/null || true`);
  cek('notifikasi pengingat diizinkan', await J(`return FinFreeAndroid.remindersAllowed()`));
  await J(`FinFreeAndroid.setReminders(JSON.stringify([{at:Date.now()+4000,judul:'Hari ini: Uji Alarm',isi:'Piutang Rp 5',hal:'hutang'},{at:Date.now()+864e5,judul:'Besok sekali',isi:'x',hal:'hutang'}]))`);
  cek('pengingat muncul pada waktunya', await until(() => sh('dumpsys notification --noredact').includes('Hari ini: Uji Alarm'), 90000), sh(`dumpsys alarm | grep -A4 ${PKG} | head -20`));
  cek('pengingat yang belum waktunya tidak muncul', !sh('dumpsys notification --noredact').includes('Besok sekali')); sh('cmd statusbar expand-notifications'); await W(1200); shot('27-pengingat'); sh('cmd statusbar collapse'); await W(600);
  await J(`FinFreeAndroid.setReminders('[]');location.hash='#/'`); sh(`am start -n ${PKG}/${PKG}.MainActivity --es hal hutang`);
  cek('pengingat membuka halaman hutang', await until(() => J(`return location.hash==='#/hutang'`)));
});

// Tagihan, nuansa, dan kunci PIN
await J(`location.hash='#/tagihan';await W(500);q('main [data-act=bill]').click();await W(300);q('#d-name').value='Listrik';q('#d-amt').value='450.000';q('#dlg form .primary').click();await W(500)`);
cek('tagihan tersimpan dengan hitung mundur', await J(`const b=G().bills;return b.length===1&&b[0].amt===450000&&!!q('.lembar .pill').textContent`)); shot('11-tagihan');
await J(`const g=G();g.wallets[0].name='BCA';g.wallets[1].name='GoPay';FinFreeAndroid.saveState(JSON.stringify(g));location.hash='#/dompet';location.reload()`).catch(() => {}); await W(2500);
cek('logo bank tampil di kartu', await J(`const a=[...document.querySelectorAll('.tumpuk .lk img')];return a.length===2&&a.every(i=>i.naturalWidth>0)`)); shot('12-kartu');
cek('saldo menempel di sisi kanan kartu', await J(`const b=q('.tumpuk .kb');return b.getBoundingClientRect().right-b.querySelector('.saldo').getBoundingClientRect().right<24`));
await J(`location.hash='#/setelan';await W(500);q('[data-act=nuansa][data-v=hutan]').click();await W(4500)`); shot('13-pengaturan');
const PIN = `const pin=async s=>{for(const c of s){q('[data-pin="'+c+'"]').click();await W(250)}await W(400)};`;
await J(PIN + `q('[data-act=pin]').click();await W(300);await pin('2580');await pin('2580')`);
cek('kunci PIN tersimpan tanpa angka aslinya', await J(`const p=G().pin;return !!p&&p.hash.length===64&&!JSON.stringify(p).includes('"2580"')`));

await tahan(async () => {
sh(`am force-stop ${PKG}`); start(); await connect(); await W(2000);
cek('PIN diminta saat dibuka lagi', await J(`return !q('#lock').hidden&&getComputedStyle(q('#app')).visibility==='hidden'`)); shot('14-kunci');
cek('PIN salah ditolak', await J(PIN + `await pin('1111');return !q('#lock').hidden`));
cek('PIN benar membuka catatan', await J(PIN + `await pin('2580');return q('#lock').hidden&&document.documentElement.dataset.nuansa==='hutan'`));
cek('catatan tetap ada setelah aplikasi ditutup', (await J(`return G().tx.length`)) === 2);
await J(`location.hash='#/';await W(700)`); shot('3-beranda');
});

await tahan(async () => {
await J(`location.hash='#/catat';await W(500);const c=document.createElement('canvas');c.width=700;c.height=620;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,700,620);x.fillStyle='#111';x.font='34px sans-serif';
['TOKO CONTOH','Roti Tawar      15.000','Susu Segar      22.500','TOTAL           37.500','TUNAI           50.000','KEMBALI         12.500'].forEach((t,i)=>x.fillText(t,60,80+i*85));
const b=await new Promise(r=>c.toBlob(r,'image/png')),d=new DataTransfer();d.items.add(new File([b],'struk.png',{type:'image/png'}));const f=q('#receipt');f.files=d.files;f.dispatchEvent(new Event('change',{bubbles:true}))`);
cek('struk terbaca tanpa internet', await until(() => J(`return q('#f-amt')&&q('#f-amt').value==='37.500,00'`), 90000), await J(`return [(q('#scanmsg')||{}).textContent,(q('#f-amt')||{}).value]`));
shot('4-struk');
});

await tahan(async () => {
await J(`location.hash='#/setelan';await W(500);q('[data-act=backup]').click()`); await W(3000);
cek('cadangan membuka penyimpan file Android', /documentsui/i.test(sh('dumpsys activity activities | grep -m3 -i resumed')), sh('dumpsys activity activities | grep -m3 -i resumed'));
shot('5-cadangan'); sh('input keyevent KEYCODE_BACK'); await W(800);
});

await tahan(async () => {
start(); await W(800); await J(`location.hash='#/setelan';await W(500);q('[data-act=update]').scrollIntoView({block:'center'});await W(300)`); shot('8-pembaruan');
cek('nomor versi tampil', await J(`return /^1\\.0\\.\\d+$/.test(FinFreeAndroid.version())&&q('main').textContent.includes(FinFreeAndroid.version())`));
await J(`q('[data-act=update]').click()`); await W(3500);
const depan = sh('dumpsys activity activities | grep -m3 -i resumed'); shot('9-browser');
cek('Cek pembaruan membuka aplikasi lain', !depan.includes(PKG), depan);
});

// Catatan bersama: emulator jadi HP 1, skrip ini jadi HP 2 lewat Firebase tiruan
const fb = tiruan(8099);
await tahan(async () => {
  adb('reverse', 'tcp:8099', 'tcp:8099'); start(); await W(800);
  await J(`if(!G().sync){location.hash='#/bersama';await W(700);q('#k-host').value='127.0.0.1:8099';q('#buatsama button').click()}`);
  cek('catatan bersama dibuat di Android', await until(() => J(`return !!G().sync&&!Object.keys(G().sync.kirim).length`)), await J(`return q('main').textContent.slice(0,400)`));
  const s = await J(`return {rahasia:G().sync.rahasia}`), K = await Sinkron.kunciDari(s.rahasia), baca = async () => (await Promise.all(Object.entries(fb.db[K.ruang] || {}).map(([n, c]) => Sinkron.buka(K, n, c)))).filter(Boolean);
  const semua = await baca();
  cek('HP 2 membaca catatan HP 1', semua.some(x => x[0][0] === 'x' && x[2] && x[2].amt === 25000), semua.length);
  cek('server hanya menyimpan teks acak', !/Kedai|Senja|Rekening|25000/.test(JSON.stringify(fb.db)));
  const w = semua.find(x => x[0][0] === 'w')[2].id, t = { id: 'hpdua', type: 'out', amt: 77000, disc: 0, cat: 'makan', wallet: w, to: null, note: 'Dari HP dua', date: '2026-12-29', at: '2026-12-29', time: '10:00' };
  const [n, c] = await Sinkron.tutup(K, 'x:hpdua', Date.now(), t);
  await fetch(`http://127.0.0.1:8099/r/${K.ruang}.json`, { method: 'PATCH', body: JSON.stringify({ [n]: c }) });
  cek('catatan HP 2 muncul di Android', await until(() => J(`return G().tx.some(t=>t.id==='hpdua'&&t.amt===77000)`)));
  const [n2, c2] = await Sinkron.tutup(K, 's:nuansa', Date.now(), 'kopi'), foto = await J(`const c=document.createElement('canvas');c.width=c.height=320;const g=c.getContext('2d'),d=g.createImageData(320,320);for(let i=0;i<d.data.length;i++)d.data[i]=i%4===3?255:Math.random()*256;g.putImageData(d,0,0);return c.toDataURL('image/jpeg',.86)`);
  const kirim = { [n2]: c2 }; (await Sinkron.bungkus(K, 'p:foto', Date.now(), foto)).forEach(([a, b]) => { kirim[a] = b; });
  await fetch(`http://127.0.0.1:8099/r/${K.ruang}.json`, { method: 'PATCH', body: JSON.stringify(kirim) });
  cek('tampilan dan foto HP 2 muncul di Android', await until(() => J(`return document.documentElement.dataset.nuansa==='kopi'&&(G().profil.foto||'').length===${foto.length}`)));
  await J(`location.hash='#/bersama';await W(1500)`); shot('15-bersama');
  cek('tanda kecocokan tampil di Android', await until(() => J(`return !!q('.tanda')&&/^[0-9A-F]{4}-[0-9A-F]{4}$/.test(q('.tanda').textContent)`)));
});
fb.tutup();

// Tombol tambah harus bebas dari bilah sistem
await tahan(async () => { start(); await W(500); await J(`location.hash='#/notif';await W(700)`); }); shot('6-notifikasi');
const rusak = () => sh('logcat -d -s AndroidRuntime:E').includes(`Process: ${PKG}`); // aplikasi lain di emulator boleh rusak sendiri
cek('tidak ada kerusakan aplikasi', !rusak(), sh('logcat -d -s AndroidRuntime:E').slice(0, 1500));

// Unduhan utama tidak punya akses notifikasi; dipasang di atas varian notifikasi, catatannya harus tetap ada
adb('install', '-r', ringanApk); sh('logcat -c');
await tahan(async () => {
  start(); await connect(); await W(2000);
  await J(PIN + `if(!q('#lock').hidden)await pin('2580');await W(400)`);
  cek('versi ringan membuka catatan varian notifikasi', (await J(`return G().tx.length`)) >= 2);
  cek('versi ringan menjelaskan notifikasi tanpa meminta izinnya', await J(`let ada=FinFreeAndroid.readsNotif();for(const h of ['#/','#/setelan','#/cek','#/notif']){location.hash=h;await W(600);ada=ada||!!q('[data-act=access]')}return !ada&&!!q('#ftempel')`)); shot('17-notif-ringan');
  cek('versi ringan tidak menyatakan layanan notifikasi', !/NotifService|BIND_NOTIFICATION/.test(sh(`dumpsys package ${PKG}`)));
  await J(`location.hash='#/';await W(700)`); shot('16-ringan');
});
cek('versi ringan tidak rusak', !rusak(), sh('logcat -d -s AndroidRuntime:E').slice(0, 1500));

adb('uninstall', PKG); adb('install', releaseApk); sh('logcat -c');
let pid, alasan = '';
for (let i = 1; ; i++) {
  start(); await W(7000); pid = sh(`pidof ${PKG} || true`);
  if (pid || rusak()) break;
  alasan = sh(`dumpsys activity exit-info ${PKG} | grep -A3 "reason=" | grep -m1 "process=${PKG} " || true`); console.log('Versi rilis mati saat diuji:', alasan || 'alasan tidak tercatat');
  if (i === 3 || !/DEPENDENCY DIED|PACKAGE UPDATED/.test(alasan)) { console.log(sh(`logcat -d -v brief | grep -E "Killing|has died|${PKG}" | tail -40 || true`)); break; }
}
shot('7-rilis');
cek('versi rilis terpasang dan terbuka', pid && !rusak(), alasan || sh('logcat -d -s AndroidRuntime:E').slice(0, 1500));
cek('versi rilis bukan versi debug', !/\bDEBUGGABLE\b/.test(sh(`dumpsys package ${PKG} | grep -i flags=`)));
// Pasang versi baru di atas rilis sebelumnya
adb('uninstall', PKG); adb('install', lamaApk); start(); await W(5000);
const ketuk = async teks => until(async () => {
  sh('uiautomator dump /sdcard/u.xml'); const m = sh('cat /sdcard/u.xml').match(new RegExp(`(?:text|content-desc)="${teks}"[^>]*bounds="\\[(\\d+),(\\d+)\\]\\[(\\d+),(\\d+)\\]"`));
  if (!m) return false; sh(`input tap ${(+m[1] + +m[3]) / 2 | 0} ${(+m[2] + +m[4]) / 2 | 0}`); return true;
}, 40000);
cek('versi lama bisa diisi', await ketuk('Buka catatan saya')); await W(1500);
adb('root'); await W(2500); adb('wait-for-device');
await until(() => sh(`dumpsys package ${PKG}`).includes('versionCode='), 60000); // layanan paket kadang belum siap setelah adb root
const catatan = () => sh(`cat /data/data/${PKG}/files/catatan.json`), kode = () => +sh(`dumpsys package ${PKG} | grep -m1 versionCode`).match(/versionCode=(\d+)/)[1];
const isi = await until(catatan), k1 = kode();
adb('install', '-r', releaseApk); const k2 = kode();
cek('versi baru terpasang di atas versi lama', k2 > k1, [k1, k2]);
cek('catatan utuh setelah diperbarui', isi.includes('wallets') && catatan() === isi);
sh('logcat -c'); start(); await W(6000); shot('10-diperbarui');
cek('versi baru terbuka dengan catatan lama', !rusak() && JSON.parse(catatan()).wallets.length === JSON.parse(isi).wallets.length);
adb('install', '-r', notifApk); sh('logcat -c'); start(); await W(5000);
cek('varian notifikasi bisa menimpa versi ringan', !rusak() && JSON.parse(catatan()).wallets.length === JSON.parse(isi).wallets.length && sh(`dumpsys package ${PKG}`).includes('NotifService'));
console.log(gagal ? `${gagal} GAGAL` : 'SEMUA LOLOS'); process.exit(gagal ? 1 : 0);
