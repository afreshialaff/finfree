package id.finfree.app;

import android.content.Context;
import android.content.SharedPreferences;
import android.util.AtomicFile;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.HashSet;
import java.util.Set;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/** Aplikasi yang diizinkan dan antrean notifikasi yang belum diambil halaman web. */
final class Store {
    private static final int MAX = 300;

    private Store() {}

    private static SharedPreferences prefs(Context c) {
        return c.getSharedPreferences("notif", Context.MODE_PRIVATE);
    }

    private static AtomicFile state(Context c) {
        return new AtomicFile(new File(c.getFilesDir(), "catatan.json"));
    }

    static synchronized String load(Context c) {
        try {
            return new String(state(c).readFully(), StandardCharsets.UTF_8);
        } catch (IOException e) {
            return "";
        }
    }

    /** Berkas lama tetap utuh bila penulisan terputus. */
    static synchronized boolean save(Context c, String json) {
        AtomicFile f = state(c);
        FileOutputStream o = null;
        try {
            o = f.startWrite();
            o.write(json.getBytes(StandardCharsets.UTF_8));
            f.finishWrite(o);
            return true;
        } catch (IOException e) {
            if (o != null) f.failWrite(o);
            return false;
        }
    }

    static synchronized void setApps(Context c, String json) throws JSONException {
        Set<String> s = new HashSet<>();
        JSONArray a = new JSONArray(json);
        for (int i = 0; i < a.length(); i++) s.add(a.getString(i));
        prefs(c).edit().putStringSet("apps", s).commit();
    }

    static synchronized boolean allows(Context c, String pkg) {
        return prefs(c).getStringSet("apps", new HashSet<>()).contains(pkg);
    }

    static synchronized JSONArray queue(Context c) {
        try {
            return new JSONArray(prefs(c).getString("queue", "[]"));
        } catch (JSONException e) {
            return new JSONArray();
        }
    }

    /** Mengabaikan notifikasi yang sama persis bila diposting ulang dalam satu menit. */
    static synchronized boolean add(Context c, JSONObject n) throws JSONException {
        String sig = n.getString("pkg") + "|" + n.getString("title") + "|" + n.getString("text");
        SharedPreferences p = prefs(c);
        long now = n.getLong("time");
        if (sig.equals(p.getString("lastSig", "")) && Math.abs(now - p.getLong("lastTime", 0)) < 60_000) return false;
        JSONArray q = queue(c);
        q.put(n);
        while (q.length() > MAX) q.remove(0);
        p.edit().putString("queue", q.toString()).putString("lastSig", sig).putLong("lastTime", now).commit();
        return true;
    }

    static synchronized void ack(Context c, String json) throws JSONException {
        Set<String> done = new HashSet<>();
        JSONArray a = new JSONArray(json);
        for (int i = 0; i < a.length(); i++) done.add(a.getString(i));
        JSONArray q = queue(c), left = new JSONArray();
        for (int i = 0; i < q.length(); i++) if (!done.contains(q.getJSONObject(i).getString("id"))) left.put(q.getJSONObject(i));
        prefs(c).edit().putString("queue", left.toString()).commit();
    }
}
