# FinFree

Catatan keuangan pribadi. Tanpa akun, data tersimpan di perangkat.

## Catatan bersama (opsional, satu catatan untuk dua HP)

Memakai Firebase Realtime Database milik Anda sendiri. Isi dikunci di HP (AES-GCM) sebelum dikirim, dan kuncinya hanya ada di kode undangan.

1. Di https://console.firebase.google.com buat proyek, lalu buka Realtime Database dan pilih Create database (locked mode).
2. Di tab Rules, ganti isinya dengan `aturan-firebase.json`, lalu Publish.
3. Salin alamat database, buka FinFree > Setelan > Catatan bersama > Buat dan sambungkan.
4. Di HP kedua, tempelkan kode undangan di Gabung dengan kode.

Langkah yang sama ada di aplikasi: Setelan > Panduan dua HP. Pakai versi yang sama di kedua HP supaya semuanya ikut terbaca. Catatan, profil, dan tampilan sama di semua HP; PIN dan tombol sembunyikan saldo tetap per HP. Tanda kecocokan yang sama di halaman Catatan bersama berarti isinya sama persis.

## Struk, suara, dan rincian

- Foto struk dibaca di dalam HP. Di APK oleh Google ML Kit yang modelnya ikut di dalam aplikasi, dengan Tesseract sebagai pemeriksa kedua; di browser oleh Tesseract. Foto tidak dikirim ke mana pun, dan layanan pengirim statistik ML Kit dibuang dari APK (diperiksa di CI).
- Setiap barang, PPN atau PB1, biaya layanan, biaya penanganan, ongkir, voucher, dan diskon bisa diubah, ditambah, atau dihapus, termasuk di catatan lama.
- Mikrofon menyala sampai tombol Selesai ditekan. Kalimat panjang dipecah menjadi barang, biaya, dan diskon. Suaranya diolah pengenal suara bawaan HP.
- Reimburse: bagian belanja yang akan diganti kantor dicatat sebagai uang yang akan kembali, jadi tidak masuk pengeluaran maupun pemasukan. Bisa seluruhnya atau sebagian.

## Hutang piutang, transaksi rutin, dan pengingat

- Dompet > Hutang: catat piutang dan hutang, cicilan bulanan, pembayaran, sisa yang diikhlaskan, dan patungan. Nomor kontak opsional; dipakai untuk membuka WhatsApp dengan pesan yang sudah terisi atau papan telepon. Pengguna sendiri yang menekan kirim atau panggil.
- Tombol Ambil dari kontak memakai pemilih kontak Android, tanpa izin membaca seluruh kontak.
- Rencana > Transaksi rutin tercatat sendiri tiap bulan, juga untuk bulan yang terlewat selama aplikasi tidak dibuka (paling lama setahun).
- Setelan > Pengingat jatuh tempo (hanya aplikasi Android) memakai alarm biasa di HP, tanpa server.

## Dua APK

- `finfree.apk`: unduhan utama, tanpa akses notifikasi. Teks notifikasi bisa ditempel atau dikirim lewat menu Bagikan.
- `finfree-notifikasi.apk`: bisa mencatat dari notifikasi bank. Play Protect memblokirnya bila dipasang dari browser, jadi pasang lewat kabel dengan `adb install -r finfree-notifikasi.apk`.

Keduanya memakai ID dan tanda tangan yang sama, jadi bisa saling menimpa tanpa menghapus catatan.

## Pengembangan


- Coba cepat: buka `index.html` dengan Chrome.
- Agar bisa dipasang, offline, dan memakai mikrofon dengan lancar, jalankan dari server: `python -m http.server 8123` di folder ini, lalu buka http://localhost:8123. Di HP perlu alamat https.
- Tes pembaca kalimat dan struk: `node --test`
- Maskot: foto `kucing.webp` yang digerakkan oleh `kucing.js` (kanvas 2D, tanpa WebGL). Dengan setelan kurangi gerak, fotonya diam.
- Logo merek di folder `logo/`: [idn-finlogos](https://www.npmjs.com/package/idn-finlogos) 2.6.0 (CC BY-NC 4.0, hanya nonkomersial; varian satu warna adalah ubahan) dan [Simple Icons](https://simpleicons.org) 16.42.0 (CC0). Logo tetap milik pemegang mereknya; FinFree tidak terafiliasi dengan mereka.
- Laporan PDF, Excel, dan CSV dibuat di perangkat oleh `laporan.js`, tanpa layanan luar.
- Ikon garis di `ikon.js`: [Lucide](https://lucide.dev) 1.96.0 (ISC).
- Suara kucing di folder `suara/`, semuanya CC0 dari OpenGameArt: [Kitten Mew](https://opengameart.org/content/kitten-mew) (AntumDeluge), [Cat Purr Meow](https://opengameart.org/content/cat-purr-meow) (Kerzoven), [Meow](https://opengameart.org/content/meow) (IgnasD). Bunyi transaksi disintesis oleh `suara.js`.
