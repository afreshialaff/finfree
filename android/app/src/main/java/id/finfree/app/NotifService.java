package id.finfree.app;

import android.app.Notification;
import android.content.ComponentName;
import android.content.pm.PackageManager;
import android.os.Bundle;
import android.service.notification.NotificationListenerService;
import android.service.notification.StatusBarNotification;
import java.util.UUID;
import java.util.regex.Pattern;
import org.json.JSONException;
import org.json.JSONObject;

public class NotifService extends NotificationListenerService {
    private static final Pattern MONEY = Pattern.compile("\\b(rp|idr)\\.?\\s*\\d", Pattern.CASE_INSENSITIVE);
    private static final Pattern SECRET = Pattern.compile("\\b(otp|kode (verifikasi|rahasia|keamanan|akses)|verification code|one[- ]time)\\b", Pattern.CASE_INSENSITIVE);

    @Override
    public void onNotificationPosted(StatusBarNotification sbn) {
        // Aplikasi yang tidak dipilih berhenti di sini, isinya tidak dibuka.
        if (!Store.allows(this, sbn.getPackageName())) return;
        Notification n = sbn.getNotification();
        if ((n.flags & Notification.FLAG_GROUP_SUMMARY) != 0) return;
        Bundle x = n.extras;
        String title = str(x.getCharSequence(Notification.EXTRA_TITLE));
        String text = str(x.getCharSequence(Notification.EXTRA_BIG_TEXT));
        if (text.isEmpty()) text = str(x.getCharSequence(Notification.EXTRA_TEXT));
        String all = title + " " + text;
        if (!MONEY.matcher(all).find() || SECRET.matcher(all).find()) return;
        try {
            JSONObject o = new JSONObject();
            o.put("id", UUID.randomUUID().toString());
            o.put("pkg", sbn.getPackageName());
            o.put("app", label(sbn.getPackageName()));
            o.put("title", title);
            o.put("text", text);
            o.put("time", sbn.getPostTime());
            if (Store.add(this, o)) MainActivity.refresh();
        } catch (JSONException e) {
            // Tidak mungkin untuk nilai teks biasa; notifikasi dilewati.
        }
    }

    @Override
    public void onListenerDisconnected() {
        requestRebind(new ComponentName(this, NotifService.class));
    }

    private static String str(CharSequence s) {
        return s == null ? "" : s.toString().trim();
    }

    private String label(String pkg) {
        PackageManager pm = getPackageManager();
        try {
            return pm.getApplicationLabel(pm.getApplicationInfo(pkg, 0)).toString();
        } catch (PackageManager.NameNotFoundException e) {
            return pkg;
        }
    }
}
