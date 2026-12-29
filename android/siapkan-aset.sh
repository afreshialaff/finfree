#!/bin/sh
# Menyalin aplikasi web, font, dan pembaca struk ke dalam APK agar berjalan tanpa internet.
set -e
cd "$(dirname "$0")/.."
A=android/app/src/main/assets/web
rm -rf "$A" && mkdir -p "$A/ocr" "$A/font" android/app/src/main/res/drawable-nodpi
cp index.html style.css app.js parser.js ./*.webp icon-192.png "$A/"
cp icon-maskable.png android/app/src/main/res/drawable-nodpi/ikon_depan.png
T=$(mktemp -d)
(cd "$T" && npm init -y >/dev/null && npm install --silent --ignore-scripts tesseract.js@5.1.1 @tesseract.js-data/ind@1.0.0 @fontsource-variable/bricolage-grotesque@6.0.2 @fontsource-variable/instrument-sans@6.0.0)
N="$T/node_modules"
cp "$N/tesseract.js/dist/tesseract.min.js" "$N/tesseract.js/dist/worker.min.js" "$N/tesseract.js-core/tesseract-core-lstm.wasm.js" "$N/tesseract.js-core/tesseract-core-simd-lstm.wasm.js" "$A/ocr/"
gunzip -c "$(find "$N/@tesseract.js-data/ind" -name 'ind.traineddata.gz' | sort | grep best_int | head -1)" > "$A/ocr/ind.traineddata"
cp "$N/@fontsource-variable/bricolage-grotesque/files/bricolage-grotesque-latin-opsz-normal.woff2" "$A/font/judul.woff2"
cp "$N/@fontsource-variable/instrument-sans/files/instrument-sans-latin-wght-normal.woff2" "$A/font/isi.woff2"
cat > "$A/font/font.css" <<'C'
@font-face { font-family: "Bricolage Grotesque"; src: url(judul.woff2) format("woff2"); font-weight: 200 800; }
@font-face { font-family: "Instrument Sans"; src: url(isi.woff2) format("woff2"); font-weight: 400 700; }
C
sed -i -e '/preconnect/d' -e '/rel="manifest"/d' -e 's#https://fonts.googleapis.com[^"]*#font/font.css#' "$A/index.html"
if grep -n "https://" "$A/index.html"; then echo "index.html masih memuat alamat luar"; exit 1; fi
test -s "$A/ocr/ind.traineddata"
rm -rf "$T"; du -sh "$A"
