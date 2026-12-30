#!/bin/sh
# Menyalin aplikasi web, font, dan pembaca struk ke dalam APK agar berjalan tanpa internet.
set -e
cd "$(dirname "$0")/.."
A=android/app/src/main/assets/web
rm -rf "$A" && mkdir -p "$A/ocr" "$A/font" android/app/src/main/res/drawable-nodpi
cp index.html style.css app.js merek.js kucing.js ikon.js suara.js laporan.js parser.js sinkron.js ./*.webp icon-192.png "$A/" && cp -r logo suara "$A/"
cp icon-maskable.png android/app/src/main/res/drawable-nodpi/ikon_depan.png
T=$(mktemp -d)
(cd "$T" && npm init -y >/dev/null && npm install --silent --ignore-scripts tesseract.js@5.1.1 @tesseract.js-data/ind@1.0.0 @fontsource-variable/plus-jakarta-sans@6.0.1)
N="$T/node_modules"
cp "$N/tesseract.js/dist/tesseract.min.js" "$N/tesseract.js/dist/worker.min.js" "$N/tesseract.js-core/tesseract-core-lstm.wasm.js" "$N/tesseract.js-core/tesseract-core-simd-lstm.wasm.js" "$A/ocr/"
gunzip -c "$(find "$N/@tesseract.js-data/ind" -name 'ind.traineddata.gz' | sort | grep best_int | head -1)" > "$A/ocr/ind.traineddata"
cp "$N/@fontsource-variable/plus-jakarta-sans/files/plus-jakarta-sans-latin-wght-normal.woff2" "$A/font/huruf.woff2"
cat > "$A/font/font.css" <<'C'
@font-face { font-family: "Plus Jakarta Sans"; src: url(huruf.woff2) format("woff2"); font-weight: 200 800; }
C
sed -i -e '/preconnect/d' -e '/rel="manifest"/d' -e 's#https://fonts.googleapis.com[^"]*#font/font.css#' "$A/index.html"
if grep -n "https://" "$A/index.html"; then echo "index.html masih memuat alamat luar"; exit 1; fi
test -s "$A/ocr/ind.traineddata"
rm -rf "$T"; du -sh "$A"
