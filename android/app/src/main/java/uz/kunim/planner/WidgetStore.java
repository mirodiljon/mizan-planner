package uz.kunim.planner;

import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;

import org.json.JSONArray;
import org.json.JSONObject;

import java.util.Calendar;
import java.util.TimeZone;

/** Ilova yozgan ma'lumotni (Preferences: kunim.widget) vidjetlar uchun o'qiydi. */
final class WidgetStore {
    private WidgetStore() {}

    static final String CAP_PREFS = "CapacitorStorage";
    static final String KEY_DATA = "kunim.widget";
    static final String STATE_PREFS = "kunim.widget.state";

    static final String[] DEFAULT_NAMES = { "Bomdod", "Quyosh", "Peshin", "Asr", "Shom", "Xufton" };
    static final int[] FARD = { 0, 2, 3, 4, 5 };

    static JSONObject data(Context ctx) {
        try {
            SharedPreferences p = ctx.getSharedPreferences(CAP_PREFS, Context.MODE_PRIVATE);
            String s = p.getString(KEY_DATA, null);
            if (s == null || s.isEmpty()) return null;
            return new JSONObject(s);
        } catch (Exception e) {
            return null;
        }
    }

    static String theme(JSONObject d) {
        return d == null ? "gul" : d.optString("theme", "gul");
    }

    static String[] names(JSONObject d) {
        String[] out = DEFAULT_NAMES.clone();
        JSONArray a = d == null ? null : d.optJSONArray("names");
        if (a != null) for (int i = 0; i < 6 && i < a.length(); i++) out[i] = a.optString(i, out[i]);
        return out;
    }

    /** Shahar vaqtidagi bugungi sana + off kun uchun 6 vaqt (ms). Shahar yo'q bo'lsa null. */
    static long[] times(JSONObject d, int off) {
        if (d == null || !d.has("lat") || !d.has("lng")) return null;
        double lat = d.optDouble("lat"), lng = d.optDouble("lng"), tz = d.optDouble("tz", 5);
        int[] adj = new int[6];
        JSONArray a = d.optJSONArray("adj");
        if (a != null) for (int i = 0; i < 6 && i < a.length(); i++) adj[i] = a.optInt(i, 0);
        Calendar c = Calendar.getInstance(TimeZone.getTimeZone("UTC"));
        c.setTimeInMillis(System.currentTimeMillis() + Math.round(tz * 3600000.0));
        c.add(Calendar.DAY_OF_MONTH, off);
        return PrayCalc.forDate(c.get(Calendar.YEAR), c.get(Calendar.MONTH) + 1, c.get(Calendar.DAY_OF_MONTH), lat, lng, tz, adj);
    }

    /** Keyingi farz namoz: [indeks, vaqt ms] yoki null. */
    static long[] next(JSONObject d, long now) {
        for (int off = 0; off < 2; off++) {
            long[] t = times(d, off);
            if (t == null) return null;
            for (int i : FARD) if (t[i] > now) return new long[] { i, t[i] };
        }
        return null;
    }

    /** Hozir o'qilayotgan namoz (oxirgi kirgan farz) indeksi, yo'q bo'lsa -1. */
    static int current(long[] today, long now) {
        int cur = -1;
        if (today == null) return cur;
        for (int i : FARD) if (today[i] <= now) cur = i;
        return cur;
    }

    static String hm(long ms, double tz) {
        Calendar c = Calendar.getInstance(TimeZone.getTimeZone("UTC"));
        c.setTimeInMillis(ms + Math.round(tz * 3600000.0));
        int h = c.get(Calendar.HOUR_OF_DAY), m = c.get(Calendar.MINUTE);
        return (h < 10 ? "0" : "") + h + ":" + (m < 10 ? "0" : "") + m;
    }

    static PendingIntent openApp(Context ctx, String view, int req) {
        Intent i = new Intent(ctx, MainActivity.class);
        i.setAction(Intent.ACTION_MAIN);
        i.addCategory(Intent.CATEGORY_LAUNCHER);
        i.putExtra(MainActivity.EXTRA_VIEW, view);
        i.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        return PendingIntent.getActivity(ctx, req, i, flags(true));
    }

    static int flags(boolean update) {
        int f = update ? PendingIntent.FLAG_UPDATE_CURRENT : 0;
        if (Build.VERSION.SDK_INT >= 23) f |= PendingIntent.FLAG_IMMUTABLE;
        return f;
    }

    /** Mavzu ranglari: [fon, asosiy matn, ikkinchi matn, urg'u, tasbeh tugmasi foni, tugma matni, zikr paneli]. */
    static int[] colors(String theme) {
        if ("tong".equals(theme)) return new int[] { R.drawable.wbg_tong, 0xFF2B1D2B, 0xFF7B6A7C, 0xFFC23F7E, R.drawable.wtap_dark, 0xFFFFFFFF, R.drawable.wchip_light };
        if ("tun".equals(theme)) return new int[] { R.drawable.wbg_tun, 0xFFFFFFFF, 0xB3FFFFFF, 0xFFFF8CC6, R.drawable.wtap_light, 0xFF2B1D2B, R.drawable.wchip_dark };
        return new int[] { R.drawable.wbg_gul, 0xFFFFFFFF, 0xC2FFFFFF, 0xFFFFC6E3, R.drawable.wtap_light, 0xFF5B0F4B, R.drawable.wchip_dark };
    }

    static void refreshAll(Context ctx) {
        NamozWidget.updateAll(ctx);
        DuoZikrWidget.updateAll(ctx);
    }
}
