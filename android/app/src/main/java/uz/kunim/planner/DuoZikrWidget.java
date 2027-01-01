package uz.kunim.planner;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;
import android.os.VibrationEffect;
import android.os.Vibrator;

import org.json.JSONArray;
import org.json.JSONObject;

import java.util.Calendar;

/** Bosh ekran vidjeti: kun duosi va tasbeh hisoblagichi. */
public class DuoZikrWidget extends AppWidgetProvider {
    static final String ACTION_TAP = "uz.kunim.planner.ZIKR_TAP";
    static final String ACTION_NEXT = "uz.kunim.planner.ZIKR_NEXT";
    static final String ACTION_RESET = "uz.kunim.planner.ZIKR_RESET";

    private static final String[][] FALLBACK_DHIKR = {
        { "\u0633\u064f\u0628\u0652\u062d\u064e\u0627\u0646\u064e \u0671\u0644\u0644\u0651\u064e\u0670\u0647\u0650", "Subhanalloh", "33" },
        { "\u0671\u0644\u0652\u062d\u064e\u0645\u0652\u062f\u064f \u0644\u0650\u0644\u0651\u064e\u0670\u0647\u0650", "Alhamdulillah", "33" },
        { "\u0671\u0644\u0644\u0651\u064e\u0670\u0647\u064f \u0623\u064e\u0643\u0652\u0628\u064e\u0631\u064f", "Allohu akbar", "34" }
    };

    @Override
    public void onUpdate(Context ctx, AppWidgetManager mgr, int[] ids) {
        push(ctx, mgr, ids);
    }

    @Override
    public void onReceive(Context ctx, Intent intent) {
        super.onReceive(ctx, intent);
        String a = intent.getAction();
        if (ACTION_TAP.equals(a) || ACTION_NEXT.equals(a) || ACTION_RESET.equals(a)) {
            JSONObject d = WidgetStore.data(ctx);
            int len = dhikrCount(d);
            SharedPreferences p = state(ctx);
            int idx = p.getInt("idx", 0) % Math.max(1, len);
            int count = p.getInt("count", 0);
            int total = p.getInt("total", 0);
            SharedPreferences.Editor e = p.edit();
            if (ACTION_TAP.equals(a)) {
                int n = dhikrN(d, idx);
                count += 1;
                total += 1;
                if (n > 0 && count >= n) {
                    vibrate(ctx, 120);
                } else {
                    vibrate(ctx, 15);
                }
                if (n > 0 && count > n) count = 1;
            } else if (ACTION_NEXT.equals(a)) {
                idx = (idx + 1) % Math.max(1, len);
                count = 0;
            } else {
                count = 0;
            }
            e.putInt("idx", idx).putInt("count", count).putInt("total", total).apply();
            updateAll(ctx);
        } else if (Intent.ACTION_DATE_CHANGED.equals(a) || Intent.ACTION_TIME_CHANGED.equals(a) || Intent.ACTION_MY_PACKAGE_REPLACED.equals(a)) {
            updateAll(ctx);
        }
    }

    static void updateAll(Context ctx) {
        AppWidgetManager mgr = AppWidgetManager.getInstance(ctx);
        int[] ids = mgr.getAppWidgetIds(new ComponentName(ctx, DuoZikrWidget.class));
        if (ids == null || ids.length == 0) return;
        push(ctx, mgr, ids);
    }

    private static void push(Context ctx, AppWidgetManager mgr, int[] ids) {
        android.widget.RemoteViews v = build(ctx);
        for (int id : ids) mgr.updateAppWidget(id, v);
    }

    /** Har kuni hisob noldan boshlanadi; umumiy son ham kunlik. */
    private static SharedPreferences state(Context ctx) {
        SharedPreferences p = ctx.getSharedPreferences(WidgetStore.STATE_PREFS, Context.MODE_PRIVATE);
        String today = todayKey();
        if (!today.equals(p.getString("date", ""))) {
            p.edit().putString("date", today).putInt("count", 0).putInt("total", 0).apply();
        }
        return p;
    }

    private static String todayKey() {
        Calendar c = Calendar.getInstance();
        return c.get(Calendar.YEAR) + "-" + (c.get(Calendar.MONTH) + 1) + "-" + c.get(Calendar.DAY_OF_MONTH);
    }

    private static int dhikrCount(JSONObject d) {
        JSONArray a = d == null ? null : d.optJSONArray("dhikr");
        return a != null && a.length() > 0 ? a.length() : FALLBACK_DHIKR.length;
    }

    private static int dhikrN(JSONObject d, int idx) {
        JSONArray a = d == null ? null : d.optJSONArray("dhikr");
        if (a != null && a.length() > 0) {
            JSONObject o = a.optJSONObject(idx % a.length());
            return o == null ? 33 : o.optInt("n", 33);
        }
        return Integer.parseInt(FALLBACK_DHIKR[idx % FALLBACK_DHIKR.length][2]);
    }

    private static String[] dhikr(JSONObject d, int idx) {
        JSONArray a = d == null ? null : d.optJSONArray("dhikr");
        if (a != null && a.length() > 0) {
            JSONObject o = a.optJSONObject(idx % a.length());
            if (o != null) return new String[] { o.optString("ar", ""), o.optString("tr", ""), String.valueOf(o.optInt("n", 33)) };
        }
        return FALLBACK_DHIKR[idx % FALLBACK_DHIKR.length];
    }

    static android.widget.RemoteViews build(Context ctx) {
        android.widget.RemoteViews v = new android.widget.RemoteViews(ctx.getPackageName(), R.layout.widget_duo);
        JSONObject d = WidgetStore.data(ctx);
        int[] c = WidgetStore.colors(WidgetStore.theme(d));
        v.setInt(R.id.root, "setBackgroundResource", c[0]);

        // Kun duosi (ilovadagi bilan bir xil tanlov)
        JSONArray duas = d == null ? null : d.optJSONArray("duas");
        if (duas != null && duas.length() > 0) {
            int doy = Calendar.getInstance().get(Calendar.DAY_OF_YEAR);
            int shift = d.optInt("duaShift", 0);
            int n = duas.length();
            JSONObject o = duas.optJSONObject(((doy + shift) % n + n) % n);
            v.setTextViewText(R.id.dua_title, "Kun duosi \u00b7 " + (o == null ? "" : o.optString("t", "")));
            v.setTextViewText(R.id.dua_ar, o == null ? "" : o.optString("ar", ""));
            v.setTextViewText(R.id.dua_uz, o == null ? "" : o.optString("uz", ""));
        } else {
            v.setTextViewText(R.id.dua_title, "Kun duosi");
            v.setTextViewText(R.id.dua_ar, "\u0631\u064e\u0628\u0651\u0650 \u0632\u0650\u062f\u0652\u0646\u0650\u064a \u0639\u0650\u0644\u0652\u0645\u064b\u0627");
            v.setTextViewText(R.id.dua_uz, "Robbim, ilmimni ziyoda qil. Ilovani bir marta oching.");
        }
        v.setOnClickPendingIntent(R.id.dua_box, WidgetStore.openApp(ctx, "duo", 12));

        // Tasbeh
        SharedPreferences p = state(ctx);
        int len = dhikrCount(d);
        int idx = p.getInt("idx", 0) % Math.max(1, len);
        int count = p.getInt("count", 0);
        int total = p.getInt("total", 0);
        String[] z = dhikr(d, idx);
        int n = Integer.parseInt(z[2]);
        v.setTextViewText(R.id.z_ar, z[0]);
        v.setTextViewText(R.id.z_tr, z[1]);
        v.setTextViewText(R.id.z_count, count + "/" + n + (count >= n ? " \u2713" : ""));
        v.setTextViewText(R.id.z_total, "Bugun: " + total);
        v.setOnClickPendingIntent(R.id.z_tap, action(ctx, ACTION_TAP, 31));
        v.setOnClickPendingIntent(R.id.z_next, action(ctx, ACTION_NEXT, 32));
        v.setOnClickPendingIntent(R.id.z_reset, action(ctx, ACTION_RESET, 33));

        v.setTextColor(R.id.dua_title, c[2]);
        v.setTextColor(R.id.dua_ar, c[1]);
        v.setTextColor(R.id.dua_uz, c[2]);
        v.setTextColor(R.id.z_ar, c[1]);
        v.setTextColor(R.id.z_tr, c[2]);
        v.setTextColor(R.id.z_count, c[3]);
        v.setTextColor(R.id.z_total, c[2]);
        v.setInt(R.id.z_box, "setBackgroundResource", c[6]);
        v.setInt(R.id.z_tap, "setBackgroundResource", c[4]);
        v.setTextColor(R.id.z_tap, c[5]);
        v.setInt(R.id.z_next, "setColorFilter", c[2]);
        v.setInt(R.id.z_reset, "setColorFilter", c[2]);
        return v;
    }

    private static PendingIntent action(Context ctx, String act, int req) {
        Intent i = new Intent(ctx, DuoZikrWidget.class);
        i.setAction(act);
        return PendingIntent.getBroadcast(ctx, req, i, WidgetStore.flags(true));
    }

    @SuppressWarnings("deprecation")
    private static void vibrate(Context ctx, int ms) {
        try {
            Vibrator vb = (Vibrator) ctx.getSystemService(Context.VIBRATOR_SERVICE);
            if (vb == null || !vb.hasVibrator()) return;
            if (Build.VERSION.SDK_INT >= 26) vb.vibrate(VibrationEffect.createOneShot(ms, VibrationEffect.DEFAULT_AMPLITUDE));
            else vb.vibrate(ms);
        } catch (Exception ignored) {
            // tebranish bo'lmasa ham hisob davom etadi
        }
    }
}
