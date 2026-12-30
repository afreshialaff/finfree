package id.finfree.app;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.ClipData;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.ApplicationInfo;
import android.content.pm.PackageManager;
import android.content.pm.ResolveInfo;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.provider.MediaStore;
import android.provider.Settings;
import android.speech.RecognizerIntent;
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
import java.io.ByteArrayInputStream;
import java.io.IOException;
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
    private static final int FILE = 1, SPEECH = 2, SAVE = 3;
    private static WeakReference<MainActivity> live = new WeakReference<>(null);

    private WebView web;
    private ValueCallback<Uri[]> fileCallback;
    private String saveText;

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
        web.addJavascriptInterface(new Bridge(), "FinFreeAndroid");
        web.setWebViewClient(new Client());
        web.setWebChromeClient(new Chrome());
        setContentView(web);
        SharedPreferences p = getPreferences(MODE_PRIVATE);
        if (p.contains("latar")) paintBars(p.getInt("latar", 0), p.getBoolean("gelap", false));
        live = new WeakReference<>(this);
        web.loadUrl(HOME);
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
    protected void onDestroy() {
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
        } else if (code == SAVE) {
            String text = saveText;
            saveText = null;
            if (result != RESULT_OK || data == null || data.getData() == null || text == null) return;
            try (OutputStream o = getContentResolver().openOutputStream(data.getData(), "wt")) {
                if (o == null) throw new IOException();
                o.write(text.getBytes(StandardCharsets.UTF_8));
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
            Intent chooser = Intent.createChooser(pick, image ? "Foto struk" : "Pilih file cadangan");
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
        @SuppressWarnings("deprecation")
        public void saveFile(String name, String mime, String text) {
            runOnUiThread(() -> {
                saveText = text;
                try {
                    startActivityForResult(new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType(mime).putExtra(Intent.EXTRA_TITLE, name), SAVE);
                } catch (ActivityNotFoundException e) {
                    toast("HP ini tidak punya aplikasi pengelola file.");
                }
            });
        }
    }
}
