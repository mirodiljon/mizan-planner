package uz.kunim.planner;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.os.Build;
import android.os.SystemClock;
import android.view.View;
import android.widget.RemoteViews;

import org.json.JSONObject;

/** Bosh ekran vidjeti: keyingi namoz, qolgan vaqt va kunning 5 vaqti. */
public class NamozWidget extends AppWidgetProvider {
    static final String ACTION_TICK = "uz.kunim.planner.NAMOZ_TICK";

    private static final int[] ROW_NAME = { R.id.n0, R.id.n2, R.id.n3, R.id.n4, R.id.n5 };
    private static final int[] ROW_TIME = { R.id.t0, R.id.t2, R.id.t3, R.id.t4, R.id.t5 };

    @Override
    public void onUpdate(Context ctx, AppWidgetManager mgr, int[] ids) {
        for (int id : ids) mgr.updateAppWidget(id, build(ctx));
        scheduleNext(ctx);
    }

    @Override
    public void onReceive(Context ctx, Intent intent) {
        super.onReceive(ctx, intent);
        String a = intent.getAction();
        if (ACTION_TICK.equals(a) || Intent.ACTION_TIME_CHANGED.equals(a) || Intent.ACTION_TIMEZONE_CHANGED.equals(a)
                || Intent.ACTION_DATE_CHANGED.equals(a) || Intent.ACTION_MY_PACKAGE_REPLACED.equals(a)) {
            updateAll(ctx);
        }
    }

    @Override
    public void onDisabled(Context ctx) {
        AlarmManager am = (AlarmManager) ctx.getSystemService(Context.ALARM_SERVICE);
        if (am != null) am.cancel(tickIntent(ctx));
    }

    static void updateAll(Context ctx) {
        AppWidgetManager mgr = AppWidgetManager.getInstance(ctx);
        int[] ids = mgr.getAppWidgetIds(new ComponentName(ctx, NamozWidget.class));
        if (ids == null || ids.length == 0) return;
        RemoteViews v = build(ctx);
        for (int id : ids) mgr.updateAppWidget(id, v);
        scheduleNext(ctx);
    }

    static RemoteViews build(Context ctx) {
        RemoteViews v = new RemoteViews(ctx.getPackageName(), R.layout.widget_namoz);
        JSONObject d = WidgetStore.data(ctx);
        int[] c = WidgetStore.colors(WidgetStore.theme(d));
        v.setInt(R.id.root, "setBackgroundResource", c[0]);
        v.setOnClickPendingIntent(R.id.root, WidgetStore.openApp(ctx, "namoz", 11));

        long now = System.currentTimeMillis();
        long[] today = WidgetStore.times(d, 0);
        if (today == null) {
            v.setTextViewText(R.id.city, "Kunim");
            v.setTextViewText(R.id.next_name, "Shaharni tanlang");
            v.setTextViewText(R.id.next_at, "");
            v.setViewVisibility(R.id.left, View.GONE);
            v.setViewVisibility(R.id.left_static, View.VISIBLE);
            v.setTextViewText(R.id.left_static, "Ilovani bir marta oching");
            v.setViewVisibility(R.id.row, View.GONE);
            tint(v, c, -1);
            return v;
        }
        double tz = d.optDouble("tz", 5);
        String[] names = WidgetStore.names(d);
        long[] nx = WidgetStore.next(d, now);
        int nextIdx = nx == null ? -1 : (int) nx[0];
        boolean nextIsTomorrow = nx != null && nx[1] > today[5];

        v.setTextViewText(R.id.city, d.optString("city", "Kunim"));
        v.setViewVisibility(R.id.row, View.VISIBLE);
        if (nx != null) {
            v.setTextViewText(R.id.next_name, names[nextIdx]);
            v.setTextViewText(R.id.next_at, WidgetStore.hm(nx[1], tz) + (nextIsTomorrow ? " (ertaga)" : ""));
            if (Build.VERSION.SDK_INT >= 24) {
                v.setViewVisibility(R.id.left, View.VISIBLE);
                v.setViewVisibility(R.id.left_static, View.GONE);
                long base = SystemClock.elapsedRealtime() + (nx[1] - now);
                v.setChronometer(R.id.left, base, "%s qoldi", true);
                v.setChronometerCountDown(R.id.left, true);
            } else {
                v.setViewVisibility(R.id.left, View.GONE);
                v.setViewVisibility(R.id.left_static, View.VISIBLE);
                v.setTextViewText(R.id.left_static, "soat " + WidgetStore.hm(nx[1], tz) + " da kiradi");
            }
        }
        for (int k = 0; k < WidgetStore.FARD.length; k++) {
            int i = WidgetStore.FARD[k];
            v.setTextViewText(ROW_NAME[k], names[i]);
            v.setTextViewText(ROW_TIME[k], WidgetStore.hm(today[i], tz));
        }
        tint(v, c, nextIsTomorrow ? -1 : nextIdx);
        return v;
    }

    private static void tint(RemoteViews v, int[] c, int nextIdx) {
        v.setTextColor(R.id.city, c[2]);
        v.setTextColor(R.id.label, c[2]);
        v.setTextColor(R.id.next_name, c[1]);
        v.setTextColor(R.id.next_at, c[3]);
        v.setTextColor(R.id.left, c[2]);
        v.setTextColor(R.id.left_static, c[2]);
        for (int k = 0; k < WidgetStore.FARD.length; k++) {
            boolean on = WidgetStore.FARD[k] == nextIdx;
            v.setTextColor(ROW_NAME[k], on ? c[3] : c[2]);
            v.setTextColor(ROW_TIME[k], on ? c[3] : c[1]);
        }
    }

    private static PendingIntent tickIntent(Context ctx) {
        Intent i = new Intent(ctx, NamozWidget.class);
        i.setAction(ACTION_TICK);
        return PendingIntent.getBroadcast(ctx, 21, i, WidgetStore.flags(true));
    }

    /** Keyingi namoz kirganda vidjetni yangilash. */
    static void scheduleNext(Context ctx) {
        AlarmManager am = (AlarmManager) ctx.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return;
        JSONObject d = WidgetStore.data(ctx);
        long now = System.currentTimeMillis();
        long[] nx = WidgetStore.next(d, now);
        long at = nx == null ? now + 30 * 60000L : nx[1] + 1000L;
        PendingIntent pi = tickIntent(ctx);
        try {
            if (Build.VERSION.SDK_INT >= 31 && !am.canScheduleExactAlarms()) {
                am.setAndAllowWhileIdle(AlarmManager.RTC, at, pi);
            } else if (Build.VERSION.SDK_INT >= 23) {
                am.setExactAndAllowWhileIdle(AlarmManager.RTC, at, pi);
            } else {
                am.setExact(AlarmManager.RTC, at, pi);
            }
        } catch (SecurityException e) {
            am.set(AlarmManager.RTC, at, pi);
        }
    }
}
