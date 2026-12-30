package id.finfree.app;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/** Pengingat jatuh tempo. Jadwalnya disusun halaman web; di sini hanya disimpan dan ditampilkan pada waktunya. */
public class Pengingat extends BroadcastReceiver {
    private static final String SALURAN = "jatuh_tempo";
    private static final long BASI = 2 * 86400000L; // HP mati berhari-hari: pengingat lama tidak ditampilkan lagi

    private static SharedPreferences simpanan(Context c) {
        return c.getSharedPreferences("pengingat", Context.MODE_PRIVATE);
    }

    static boolean boleh(Context c) {
        return c.getSystemService(NotificationManager.class).areNotificationsEnabled();
    }

    /** json: [{at, judul, isi, hal}] terurut menurut waktu. */
    static synchronized void simpan(Context c, String json) throws JSONException {
        JSONArray a = new JSONArray(json);
        tampilkan(c); // yang sudah waktunya tetap muncul walau alarmnya terlambat
        simpanan(c).edit().putString("jadwal", a.toString()).apply();
        pasang(c, a);
    }

    private static void pasang(Context c, JSONArray a) {
        AlarmManager am = c.getSystemService(AlarmManager.class);
        PendingIntent p = PendingIntent.getBroadcast(c, 0, new Intent(c, Pengingat.class), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        am.cancel(p);
        long at = Long.MAX_VALUE;
        for (int i = 0; i < a.length(); i++) at = Math.min(at, a.optJSONObject(i).optLong("at", Long.MAX_VALUE));
        if (at != Long.MAX_VALUE) am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, p);
    }

    /** Menampilkan yang sudah waktunya dan mengembalikan sisanya. */
    private static JSONArray tampilkan(Context c) throws JSONException {
        JSONArray a = new JSONArray(simpanan(c).getString("jadwal", "[]")), sisa = new JSONArray();
        long kini = System.currentTimeMillis();
        for (int i = 0; i < a.length(); i++) {
            JSONObject x = a.getJSONObject(i);
            long at = x.getLong("at");
            if (at > kini) sisa.put(x);
            else if (kini - at < BASI) kirim(c, x.getString("judul"), x.getString("isi"), x.getString("hal"));
        }
        return sisa;
    }

    static void kirim(Context c, String judul, String isi, String hal) {
        NotificationManager nm = c.getSystemService(NotificationManager.class);
        nm.createNotificationChannel(new NotificationChannel(SALURAN, "Jatuh tempo", NotificationManager.IMPORTANCE_DEFAULT));
        int id = (hal + judul).hashCode();
        Intent buka = new Intent(c, MainActivity.class).putExtra("hal", hal).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        nm.notify(id, new Notification.Builder(c, SALURAN).setSmallIcon(R.drawable.ic_pengingat).setContentTitle(judul).setContentText(isi)
            .setStyle(new Notification.BigTextStyle().bigText(isi)).setVisibility(Notification.VISIBILITY_PRIVATE).setAutoCancel(true)
            .setContentIntent(PendingIntent.getActivity(c, id, buka, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE)).build());
    }

    /** Alarm, HP baru menyala, atau aplikasi baru diperbarui. */
    @Override
    public void onReceive(Context c, Intent i) {
        String aksi = i.getAction();
        if (aksi != null && !Intent.ACTION_BOOT_COMPLETED.equals(aksi) && !Intent.ACTION_MY_PACKAGE_REPLACED.equals(aksi)) return;
        synchronized (Pengingat.class) {
            try {
                JSONArray sisa = tampilkan(c);
                simpanan(c).edit().putString("jadwal", sisa.toString()).apply();
                pasang(c, sisa);
            } catch (JSONException e) {
                simpanan(c).edit().clear().apply(); // disusun lagi saat aplikasi dibuka
            }
        }
    }
}
