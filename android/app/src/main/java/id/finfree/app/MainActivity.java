package id.finfree.app;

import android.Manifest;
import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.ClipData;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.ApplicationInfo;
import android.content.pm.PackageManager;
import android.content.pm.ResolveInfo;
import android.database.Cursor;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Color;
import android.graphics.Matrix;
import android.graphics.Point;
import android.media.ExifInterface;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.provider.ContactsContract.CommonDataKinds.Phone;
import android.provider.MediaStore;
import android.provider.Settings;
import android.speech.RecognitionListener;
import android.speech.RecognizerIntent;
import android.speech.SpeechRecognizer;
import android.util.Base64;
import android.view.View;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;
import com.google.mlkit.vision.common.InputImage;
import com.google.mlkit.vision.text.Text;
import com.google.mlkit.vision.text.TextRecognition;
import com.google.mlkit.vision.text.TextRecognizer;
import com.google.mlkit.vision.text.latin.TextRecognizerOptions;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.lang.ref.WeakReference;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.Set;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

public class MainActivity extends Activity {
    private static final String HOST = "finfree.local", HOME = "https://" + HOST + "/index.html";
    private static final int FILE = 1, SPEECH = 2, SAVE = 3, KONTAK = 4, IZIN = 5, MIK = 6;
    private static WeakReference<MainActivity> live = new WeakReference<>(null);

    private WebView web;
    private ValueCallback<Uri[]> fileCallback;
    private byte[] saveData;
    private TextRecognizer pembaca; // ML Kit, dibuat saat struk pertama dibaca
    private SpeechRecognizer pendengar;
    private boolean mendengar; // benar sampai pengguna menekan Selesai
    private int kosong; // berapa kali berturut-turut tidak ada suara
    private Intent dibagikan; // isi menu Bagikan yang belum diambil halaman web

    static void refresh() {
        MainActivity a = live.get();
        if (a != null) a.js("window.onFinFreeResume && onFinFreeResume()");
    }

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        PhotoProvider.file(this).delete();
        if ((getApplicationInfo().flags & ApplicationInfo.FLAG_DEBUGGABLE) != 0) WebView.setWebContentsDebuggingEnabled(true);
        web = new WebView(this);
        web.setBackgroundColor(getColor(R.color.latar));
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(true);
        s.setMediaPlaybackRequiresUserGesture(false); // bunyi transaksi dan suara kucing
        web.addJavascriptInterface(new Bridge(), "FinFreeAndroid");
        web.setWebViewClient(new Client());
        web.setWebChromeClient(new Chrome());
        setContentView(web);
        SharedPreferences p = getPreferences(MODE_PRIVATE);
        if (p.contains("latar")) paintBars(p.getInt("latar", 0), p.getBoolean("gelap", false));
        live = new WeakReference<>(this);
        if (state == null) simpanBagikan(getIntent());
        web.loadUrl(HOME + tujuan(getIntent()));
    }

    @Override
    protected void onNewIntent(Intent i) {
        super.onNewIntent(i);
        simpanBagikan(i); // onResume sesudah ini memberi tahu halaman web
        String t = tujuan(i);
        if (!t.isEmpty()) js("location.hash=" + JSONObject.quote(t));
    }

    /** Halaman yang dibuka dari notifikasi pengingat. */
    private static String tujuan(Intent i) {
        String h = i == null ? null : i.getStringExtra("hal");
        return "hutang".equals(h) || "tagihan".equals(h) ? "#/" + h : "";
    }

    @Override
    public void onRequestPermissionsResult(int code, String[] izin, int[] hasil) {
        super.onRequestPermissionsResult(code, izin, hasil);
        if (code == MIK) {
            if (hasil.length > 0 && hasil[0] == PackageManager.PERMISSION_GRANTED) mulaiDengar(); else suara("galat", "izin");
            return;
        }
        if (code != IZIN) return;
        js("window.onFinFreeIzin && onFinFreeIzin()");
        if (!Pengingat.boleh(this)) toast("Izin notifikasi belum diberikan, jadi pengingat tidak akan muncul.");
    }

    private void suara(String jenis, String teks) {
        js("window.onFinFreeSuara && onFinFreeSuara(" + JSONObject.quote(jenis) + "," + JSONObject.quote(teks) + ")");
    }

    private static String pertama(Bundle b) {
        ArrayList<String> a = b == null ? null : b.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION);
        return a == null || a.isEmpty() || a.get(0) == null ? "" : a.get(0);
    }

    private void mulaiDengar() {
        mendengar = true;
        kosong = 0;
        if (pendengar == null) {
            pendengar = SpeechRecognizer.createSpeechRecognizer(this);
            pendengar.setRecognitionListener(new Pendengar());
        }
        suara("mulai", "");
        dengarLagi();
    }

    private void dengarLagi() {
        if (pendengar == null || !mendengar) return;
        // jeda dibuat panjang supaya orang sempat berpikir di tengah kalimat; tidak semua pengenal suara menurutinya
        pendengar.startListening(new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH)
            .putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
            .putExtra(RecognizerIntent.EXTRA_LANGUAGE, "id-ID")
            .putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, true)
            .putExtra(RecognizerIntent.EXTRA_SPEECH_INPUT_COMPLETE_SILENCE_LENGTH_MILLIS, 3500L)
            .putExtra(RecognizerIntent.EXTRA_SPEECH_INPUT_POSSIBLY_COMPLETE_SILENCE_LENGTH_MILLIS, 3500L));
    }

    private void berhentiDengar() {
        mendengar = false;
        if (pendengar != null) {
            pendengar.destroy();
            pendengar = null;
        }
    }

    /** Pengenal suara berhenti sendiri setiap ada jeda. Di sini ia dinyalakan lagi sampai pengguna menekan Selesai. */
    private class Pendengar implements RecognitionListener {
        @Override
        public void onPartialResults(Bundle b) {
            String t = pertama(b);
            if (!t.isEmpty()) suara("sebagian", t);
        }

        @Override
        public void onResults(Bundle b) {
            kosong = 0;
            suara("hasil", pertama(b));
            lanjut(0);
        }

        @Override
        public void onError(int e) {
            boolean sepi = e == SpeechRecognizer.ERROR_NO_MATCH || e == SpeechRecognizer.ERROR_SPEECH_TIMEOUT, sibuk = e == SpeechRecognizer.ERROR_CLIENT || e == SpeechRecognizer.ERROR_RECOGNIZER_BUSY;
            if (sepi || sibuk) {
                suara("putus", "");
                if (++kosong >= 3) mendengar = false;
                lanjut(sibuk ? 400 : 0);
                return;
            }
            berhentiDengar();
            // 12 dan 13: bahasa tidak didukung atau belum diunduh. Layar bicara bawaan HP masih bisa dicoba.
            suara("galat", e == SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS ? "izin" : e == SpeechRecognizer.ERROR_NETWORK || e == SpeechRecognizer.ERROR_NETWORK_TIMEOUT ? "jaringan" : "cadangan");
        }

        private void lanjut(long tunda) {
            if (mendengar) web.postDelayed(MainActivity.this::dengarLagi, tunda);
            else {
                berhentiDengar();
                suara("selesai", "");
            }
        }

        @Override public void onReadyForSpeech(Bundle b) { }
        @Override public void onBeginningOfSpeech() { }
        @Override public void onRmsChanged(float v) { }
        @Override public void onBufferReceived(byte[] b) { }
        @Override public void onEndOfSpeech() { }
        @Override public void onEvent(int t, Bundle b) { }
    }

    /** Tiap kata beserta ujung kiri dan kanannya di tengah tinggi huruf, supaya parser.js bisa menyusun baris di kertas yang melengkung. */
    private static String kataJson(Text t) {
        JSONArray out = new JSONArray();
        for (Text.TextBlock b : t.getTextBlocks()) for (Text.Line l : b.getLines()) for (Text.Element e : l.getElements()) {
            Point[] p = e.getCornerPoints();
            if (p == null || p.length < 4) continue;
            out.put(new JSONArray().put(e.getText()).put((p[0].x + p[3].x) / 2).put((p[0].y + p[3].y) / 2).put((p[1].x + p[2].x) / 2).put((p[1].y + p[2].y) / 2).put((int) Math.hypot(p[0].x - p[3].x, p[0].y - p[3].y)));
        }
        return out.toString();
    }

    /** Satu kontak yang dipilih pengguna. Pemilihnya memberi izin sekali untuk kontak itu saja. */
    private void bacaKontak(Uri u) {
        try (Cursor c = getContentResolver().query(u, new String[] {Phone.DISPLAY_NAME, Phone.NUMBER}, null, null, null)) {
            if (c != null && c.moveToFirst()) {
                String nama = c.getString(0), nomor = c.getString(1);
                js("onFinFreeContact(" + JSONObject.quote(nama == null ? "" : nama) + "," + JSONObject.quote(nomor == null ? "" : nomor) + ")");
                return;
            }
        } catch (RuntimeException e) {
            // aplikasi kontak tidak memberi izin: jatuh ke pesan di bawah
        }
        toast("Kontak ini tidak bisa dibaca. Ketik nomornya saja.");
    }

    private synchronized void simpanBagikan(Intent i) {
        if (i != null && Intent.ACTION_SEND.equals(i.getAction()) && (i.getFlags() & Intent.FLAG_ACTIVITY_LAUNCHED_FROM_HISTORY) == 0) dibagikan = i;
    }

    private synchronized Intent ambilBagikan() {
        Intent i = dibagikan;
        dibagikan = null;
        return i;
    }

    /** Gambar dari aplikasi lain, diperkecil dan diputar sesuai arah kameranya. */
    @SuppressWarnings("deprecation")
    private String bacaGambar(Intent i) throws IOException {
        Uri u = i.getParcelableExtra(Intent.EXTRA_STREAM);
        if (u == null || !"content".equals(u.getScheme())) throw new IOException();
        BitmapFactory.Options o = new BitmapFactory.Options();
        o.inJustDecodeBounds = true;
        try (InputStream in = getContentResolver().openInputStream(u)) { BitmapFactory.decodeStream(in, null, o); }
        if (o.outWidth <= 0 || o.outHeight <= 0) throw new IOException();
        o.inJustDecodeBounds = false;
        o.inSampleSize = 1;
        while (Math.max(o.outWidth, o.outHeight) / o.inSampleSize > 3000) o.inSampleSize *= 2;
        Bitmap b;
        try (InputStream in = getContentResolver().openInputStream(u)) { b = BitmapFactory.decodeStream(in, null, o); }
        if (b == null) throw new IOException();
        int putar = 0;
        try (InputStream in = getContentResolver().openInputStream(u)) {
            int a = in == null ? 0 : new ExifInterface(in).getAttributeInt(ExifInterface.TAG_ORIENTATION, 0);
            putar = a == ExifInterface.ORIENTATION_ROTATE_90 ? 90 : a == ExifInterface.ORIENTATION_ROTATE_180 ? 180 : a == ExifInterface.ORIENTATION_ROTATE_270 ? 270 : 0;
        } catch (IOException e) {
            // tanpa keterangan arah: pakai apa adanya
        }
        if (putar != 0) {
            Matrix m = new Matrix();
            m.postRotate(putar);
            b = Bitmap.createBitmap(b, 0, 0, b.getWidth(), b.getHeight(), m, true);
        }
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        b.compress(Bitmap.CompressFormat.JPEG, 90, out);
        return Base64.encodeToString(out.toByteArray(), Base64.NO_WRAP);
    }

    @SuppressWarnings("deprecation")
    private void paintBars(int color, boolean dark) {
        getWindow().setStatusBarColor(color);
        getWindow().setNavigationBarColor(color);
        getWindow().getDecorView().setSystemUiVisibility(dark ? 0 : View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR | View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR);
        web.setBackgroundColor(color);
    }

    @Override
    protected void onResume() {
        super.onResume();
        refresh();
    }

    @Override
    protected void onPause() {
        if (mendengar) {
            berhentiDengar();
            suara("selesai", "");
        }
        super.onPause();
    }

    @Override
    protected void onDestroy() {
        berhentiDengar();
        if (pembaca != null) pembaca.close();
        if (live.get() == this) live.clear();
        web.destroy();
        super.onDestroy();
    }

    @Override
    @SuppressWarnings("deprecation")
    public void onBackPressed() {
        if (web.canGoBack()) web.goBack(); else super.onBackPressed();
    }

    private void js(String code) {
        runOnUiThread(() -> { if (web != null) web.evaluateJavascript(code, null); });
    }

    private void toast(String m) {
        runOnUiThread(() -> Toast.makeText(this, m, Toast.LENGTH_LONG).show());
    }

    @Override
    @SuppressWarnings("deprecation")
    protected void onActivityResult(int code, int result, Intent data) {
        super.onActivityResult(code, result, data);
        if (code == FILE && fileCallback != null) {
            Uri u = null;
            if (result == RESULT_OK) {
                if (data != null && data.getData() != null) u = data.getData();
                else if (PhotoProvider.file(this).length() > 0) u = PhotoProvider.URI;
            }
            fileCallback.onReceiveValue(u == null ? null : new Uri[] {u});
            fileCallback = null;
        } else if (code == SPEECH && result == RESULT_OK && data != null) {
            ArrayList<String> r = data.getStringArrayListExtra(RecognizerIntent.EXTRA_RESULTS);
            if (r != null && !r.isEmpty()) js("onFinFreeSpeech(" + JSONObject.quote(r.get(0)) + ")");
        } else if (code == KONTAK) {
            if (result == RESULT_OK && data != null && data.getData() != null) bacaKontak(data.getData());
        } else if (code == SAVE) {
            byte[] isi = saveData;
            saveData = null;
            if (result != RESULT_OK || data == null || data.getData() == null || isi == null) return;
            try (OutputStream o = getContentResolver().openOutputStream(data.getData(), "wt")) {
                if (o == null) throw new IOException();
                o.write(isi);
                toast("File tersimpan");
            } catch (IOException e) {
                toast("File gagal disimpan. Coba lokasi lain.");
            }
        }
    }

    /** Satu-satunya tujuan internet: Catatan bersama di Firebase Realtime Database. Isinya sudah dikunci oleh sinkron.js. */
    private boolean firebase(Uri u) {
        String host = u.getHost(), path = u.getPath();
        if (host == null || path == null || !path.matches("/r/[0-9a-f]{64}\\.json")) return false;
        boolean debug = (getApplicationInfo().flags & ApplicationInfo.FLAG_DEBUGGABLE) != 0;
        if (debug && "127.0.0.1".equals(host)) return true; // server tiruan saat diuji
        return "https".equals(u.getScheme()) && (host.endsWith(".firebasedatabase.app") || host.endsWith(".firebaseio.com"));
    }

    /** Semua halaman dilayani dari dalam APK; selain Catatan bersama, alamat lain ditolak. */
    private class Client extends WebViewClient {
        @Override
        public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest q) {
            Uri u = q.getUrl();
            if ("blob".equals(u.getScheme()) || "data".equals(u.getScheme())) return null;
            if (HOST.equals(u.getHost()) && u.getPath() != null && !u.getPath().contains("..")) {
                String path = u.getPath().substring(1);
                try {
                    String type = mime(path);
                    boolean text = type.startsWith("text/") || type.endsWith("json");
                    return new WebResourceResponse(type, text ? "utf-8" : null, getAssets().open("web/" + path));
                } catch (IOException e) {
                    // jatuh ke 404 di bawah
                }
            }
            if (firebase(u)) return null;
            return new WebResourceResponse("text/plain", "utf-8", 404, "Tidak ada", null, new ByteArrayInputStream(new byte[0]));
        }

        @Override
        public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest q) {
            return !HOST.equals(q.getUrl().getHost());
        }

        private String mime(String p) {
            if (p.endsWith(".svg")) return "image/svg+xml";
            if (p.endsWith(".mp3")) return "audio/mpeg";
            if (p.endsWith(".webm")) return "video/webm";
            if (p.endsWith(".html")) return "text/html";
            if (p.endsWith(".js")) return "text/javascript";
            if (p.endsWith(".css")) return "text/css";
            if (p.endsWith(".webp")) return "image/webp";
            if (p.endsWith(".png")) return "image/png";
            if (p.endsWith(".woff2")) return "font/woff2";
            if (p.endsWith(".wasm")) return "application/wasm";
            if (p.endsWith(".json") || p.endsWith(".webmanifest")) return "application/json";
            return "application/octet-stream";
        }
    }

    private class Chrome extends WebChromeClient {
        @Override
        @SuppressWarnings("deprecation")
        public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
            if (fileCallback != null) fileCallback.onReceiveValue(null);
            fileCallback = cb;
            String[] types = p.getAcceptTypes();
            boolean image = types.length > 0 && types[0].startsWith("image/");
            Intent pick = new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE).setType(image ? "image/*" : "*/*");
            Intent chooser = Intent.createChooser(pick, image ? "Pilih gambar" : "Pilih file cadangan");
            if (image) {
                PhotoProvider.file(MainActivity.this).delete();
                Intent cam = new Intent(MediaStore.ACTION_IMAGE_CAPTURE).putExtra(MediaStore.EXTRA_OUTPUT, PhotoProvider.URI);
                cam.setClipData(ClipData.newRawUri("", PhotoProvider.URI));
                cam.addFlags(Intent.FLAG_GRANT_WRITE_URI_PERMISSION | Intent.FLAG_GRANT_READ_URI_PERMISSION);
                if (cam.resolveActivity(getPackageManager()) != null) chooser.putExtra(Intent.EXTRA_INITIAL_INTENTS, new Intent[] {cam});
            }
            try {
                startActivityForResult(chooser, FILE);
                return true;
            } catch (ActivityNotFoundException e) {
                fileCallback = null;
                return false;
            }
        }
    }

    /** Dipanggil halaman web lewat window.FinFreeAndroid. */
    private class Bridge {
        /** Benar hanya di finfree-notifikasi.apk. */
        @JavascriptInterface
        public boolean readsNotif() {
            return getResources().getBoolean(R.bool.baca_notifikasi);
        }

        @JavascriptInterface
        public boolean allowed() {
            String on = Settings.Secure.getString(getContentResolver(), "enabled_notification_listeners");
            return on != null && on.contains(getPackageName() + "/");
        }

        @JavascriptInterface
        public void openAccess() {
            open(new Intent(Settings.ACTION_NOTIFICATION_LISTENER_SETTINGS));
        }

        @JavascriptInterface
        public void openAppInfo() {
            open(new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.fromParts("package", getPackageName(), null)));
        }

        /** Bilah sistem mengikuti nuansa yang dipilih di aplikasi. */
        @JavascriptInterface
        public void setBars(String hex, boolean dark) {
            if (!hex.matches("#[0-9A-Fa-f]{6}")) return;
            int color = Color.parseColor(hex);
            getPreferences(MODE_PRIVATE).edit().putInt("latar", color).putBoolean("gelap", dark).apply();
            runOnUiThread(() -> paintBars(color, dark));
        }

        /** Warna bilah status saja, supaya menyatu dengan kepala halaman yang gelap. */
        @JavascriptInterface
        @SuppressWarnings("deprecation")
        public void setHead(String hex, boolean dark) {
            if (!hex.matches("#[0-9A-Fa-f]{6}")) return;
            int color = Color.parseColor(hex);
            runOnUiThread(() -> {
                View akar = getWindow().getDecorView();
                int f = akar.getSystemUiVisibility();
                getWindow().setStatusBarColor(color);
                akar.setSystemUiVisibility(dark ? f & ~View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR : f | View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR);
            });
        }

        @JavascriptInterface
        public String version() {
            try {
                return getPackageManager().getPackageInfo(getPackageName(), 0).versionName;
            } catch (PackageManager.NameNotFoundException e) {
                return "tidak diketahui";
            }
        }

        /** Dibuka oleh browser, karena aplikasi ini hanya boleh menghubungi Firebase. */
        @JavascriptInterface
        public void openUpdate() {
            open(new Intent(Intent.ACTION_VIEW, Uri.parse("https://github.com/afreshialaff/finfree/releases/latest")));
        }

        /** Untuk panduan Catatan bersama; dibuka oleh browser. */
        @JavascriptInterface
        public void openFirebase() {
            open(new Intent(Intent.ACTION_VIEW, Uri.parse("https://console.firebase.google.com/")));
        }

        /** Isi menu Bagikan sebagai JSON {text}, {img} (JPEG base64), atau {err}; kosong bila tidak ada. Hanya bisa diambil sekali. */
        @JavascriptInterface
        public String shared() {
            Intent i = ambilBagikan();
            if (i == null) return "";
            try {
                if (i.getType() != null && i.getType().startsWith("image/")) {
                    try { return new JSONObject().put("img", bacaGambar(i)).toString(); } catch (IOException | RuntimeException e) { return new JSONObject().put("err", 1).toString(); }
                }
                CharSequence t = i.getCharSequenceExtra(Intent.EXTRA_TEXT);
                return new JSONObject().put("text", t == null ? "" : t.toString()).toString();
            } catch (JSONException e) {
                return "";
            }
        }

        @JavascriptInterface
        @SuppressWarnings("deprecation")
        public void pickContact() {
            runOnUiThread(() -> {
                try { startActivityForResult(new Intent(Intent.ACTION_PICK, Phone.CONTENT_URI), KONTAK); } catch (ActivityNotFoundException e) { toast("HP ini tidak punya aplikasi kontak."); }
            });
        }

        /** Hanya membuka papan telepon; pengguna yang menekan panggil. */
        @JavascriptInterface
        public void dial(String nomor) {
            if (nomor.matches("\\+?\\d{8,15}")) open(new Intent(Intent.ACTION_DIAL, Uri.fromParts("tel", nomor, null)));
        }

        /** Membuka percakapan WhatsApp dengan pesan yang sudah terisi; pengguna yang menekan kirim. */
        @JavascriptInterface
        public void chat(String nomor, String pesan) {
            if (!nomor.matches("\\d{8,15}")) return;
            String isi = "?phone=" + nomor + "&text=" + Uri.encode(pesan);
            runOnUiThread(() -> {
                try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse("whatsapp://send" + isi))); } catch (ActivityNotFoundException e) { toast("WhatsApp tidak ada di HP ini. Pilih aplikasi lain."); share(pesan); }
            });
        }

        @JavascriptInterface
        public void share(String pesan) {
            open(Intent.createChooser(new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, pesan), "Bagikan pesan"));
        }

        @JavascriptInterface
        public void setReminders(String json) {
            try { Pengingat.simpan(MainActivity.this, json); } catch (JSONException e) { toast("Jadwal pengingat gagal disimpan."); }
        }

        @JavascriptInterface
        public boolean remindersAllowed() {
            return Pengingat.boleh(MainActivity.this);
        }

        @JavascriptInterface
        public void askReminders() {
            // setelah dua kali ditolak Android tidak bertanya lagi, jadi halaman pengaturan tetap disediakan di openReminders
            if (Build.VERSION.SDK_INT >= 33) runOnUiThread(() -> requestPermissions(new String[] {"android.permission.POST_NOTIFICATIONS"}, IZIN));
            else openReminders();
        }

        @JavascriptInterface
        public void openReminders() {
            open(new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS).putExtra(Settings.EXTRA_APP_PACKAGE, getPackageName()));
        }

        @JavascriptInterface
        public void testReminder() {
            Pengingat.kirim(MainActivity.this, "Contoh pengingat", "Beginilah pengingat jatuh tempo akan muncul.", "hutang");
        }

        private void open(Intent i) {
            runOnUiThread(() -> {
                try { startActivity(i); } catch (ActivityNotFoundException e) { toast("Tidak ada aplikasi di HP ini yang bisa membuka halaman itu."); }
            });
        }

        @JavascriptInterface
        public String apps() {
            PackageManager pm = getPackageManager();
            JSONArray out = new JSONArray();
            Set<String> seen = new HashSet<>();
            for (ResolveInfo r : pm.queryIntentActivities(new Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER), 0)) {
                String pkg = r.activityInfo.packageName;
                if (pkg.equals(getPackageName()) || !seen.add(pkg)) continue;
                try {
                    out.put(new JSONObject().put("pkg", pkg).put("label", r.activityInfo.applicationInfo.loadLabel(pm).toString()));
                } catch (JSONException e) {
                    // lewati aplikasi ini
                }
            }
            return out.toString();
        }

        @JavascriptInterface
        public void setApps(String json) {
            try { Store.setApps(MainActivity.this, json); } catch (JSONException e) { toast("Pilihan aplikasi gagal disimpan."); }
        }

        @JavascriptInterface
        public String loadState() {
            return Store.load(MainActivity.this);
        }

        @JavascriptInterface
        public boolean saveState(String json) {
            return Store.save(MainActivity.this, json);
        }

        @JavascriptInterface
        public String pending() {
            return Store.queue(MainActivity.this).toString();
        }

        @JavascriptInterface
        public void ack(String ids) {
            try { Store.ack(MainActivity.this, ids); } catch (JSONException e) { /* antrean tetap utuh dan dicoba lagi */ }
        }

        /** Membaca tulisan di foto (JPEG base64) dengan ML Kit di dalam HP. Hasilnya dikirim ke onFinFreeOcr(id, kata); null bila gagal. */
        @JavascriptInterface
        public boolean readText(int id, String jpeg) {
            byte[] d = Base64.decode(jpeg, Base64.DEFAULT);
            Bitmap b = BitmapFactory.decodeByteArray(d, 0, d.length);
            if (b == null) return false;
            runOnUiThread(() -> {
                try {
                    if (pembaca == null) pembaca = TextRecognition.getClient(TextRecognizerOptions.DEFAULT_OPTIONS);
                    pembaca.process(InputImage.fromBitmap(b, 0))
                        .addOnSuccessListener(t -> js("onFinFreeOcr(" + id + "," + kataJson(t) + ")"))
                        .addOnFailureListener(e -> js("onFinFreeOcr(" + id + ",null)"));
                } catch (RuntimeException e) {
                    js("onFinFreeOcr(" + id + ",null)"); // halaman web memakai pembaca cadangan
                }
            });
            return true;
        }

        /** Mendengarkan terus sampai stopSpeech. Kabarnya lewat onFinFreeSuara(jenis, teks). */
        @JavascriptInterface
        public boolean startSpeech() {
            if (!SpeechRecognizer.isRecognitionAvailable(MainActivity.this)) return false;
            runOnUiThread(() -> {
                if (checkSelfPermission(Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED) mulaiDengar();
                else requestPermissions(new String[] {Manifest.permission.RECORD_AUDIO}, MIK);
            });
            return true;
        }

        /** buang: hasil yang belum selesai tidak dipakai. */
        @JavascriptInterface
        public void stopSpeech(boolean buang) {
            runOnUiThread(() -> {
                if (buang) berhentiDengar();
                else if (pendengar != null) {
                    mendengar = false;
                    pendengar.stopListening();
                }
            });
        }

        @JavascriptInterface
        @SuppressWarnings("deprecation")
        public boolean listen() {
            Intent i = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH)
                .putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
                .putExtra(RecognizerIntent.EXTRA_LANGUAGE, "id-ID")
                .putExtra(RecognizerIntent.EXTRA_PROMPT, "Contoh: kopi susu 18 ribu tunai");
            if (i.resolveActivity(getPackageManager()) == null) return false;
            runOnUiThread(() -> startActivityForResult(i, SPEECH));
            return true;
        }

        @JavascriptInterface
        public void saveFile(String name, String mime, String text) {
            simpan(name, mime, text.getBytes(StandardCharsets.UTF_8));
        }

        /** Berkas biner (PDF, Excel) dikirim sebagai base64. */
        @JavascriptInterface
        public void saveBytes(String name, String mime, String base64) {
            simpan(name, mime, Base64.decode(base64, Base64.DEFAULT));
        }

        @SuppressWarnings("deprecation")
        private void simpan(String name, String mime, byte[] isi) {
            runOnUiThread(() -> {
                saveData = isi;
                try {
                    startActivityForResult(new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType(mime).putExtra(Intent.EXTRA_TITLE, name), SAVE);
                } catch (ActivityNotFoundException e) {
                    toast("HP ini tidak punya aplikasi pengelola file.");
                }
            });
        }
    }
}
