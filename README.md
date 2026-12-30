# FinFree

Catatan keuangan pribadi. Tanpa akun, data tersimpan di perangkat.

## Catatan bersama (opsional, satu catatan untuk dua HP)

Memakai Firebase Realtime Database milik Anda sendiri. Isi dikunci di HP (AES-GCM) sebelum dikirim, dan kuncinya hanya ada di kode undangan.

1. Di https://console.firebase.google.com buat proyek, lalu buka Realtime Database dan pilih Create database (locked mode).
2. Di tab Rules, ganti isinya dengan `aturan-firebase.json`, lalu Publish.
3. Salin alamat database, buka FinFree > Pengaturan > Catatan bersama > Buat dan sambungkan.
4. Di HP kedua, tempelkan kode undangan di Gabung dengan kode.

## Dua APK

- `finfree.apk`: unduhan utama, tanpa akses notifikasi.
- `finfree-notifikasi.apk`: bisa mencatat dari notifikasi bank. Play Protect memblokirnya bila dipasang dari browser, jadi pasang lewat kabel dengan `adb install -r finfree-notifikasi.apk`.

Keduanya memakai ID dan tanda tangan yang sama, jadi bisa saling menimpa tanpa menghapus catatan.

## Pengembangan


- Coba cepat: buka `index.html` dengan Chrome.
- Agar bisa dipasang, offline, dan memakai mikrofon dengan lancar, jalankan dari server: `python -m http.server 8123` di folder ini, lalu buka http://localhost:8123. Di HP perlu alamat https.
- Tes pembaca kalimat dan struk: `node --test`
- Maskot: foto `kucing.webp` yang digerakkan oleh `kucing.js` (WebGL). Tanpa WebGL atau dengan setelan kurangi gerak, fotonya diam.
- Logo merek di folder `logo/`: [idn-finlogos](https://www.npmjs.com/package/idn-finlogos) 2.6.0 (CC BY-NC 4.0, hanya nonkomersial; varian satu warna adalah ubahan) dan [Simple Icons](https://simpleicons.org) 16.42.0 (CC0). Logo tetap milik pemegang mereknya; FinFree tidak terafiliasi dengan mereka.
