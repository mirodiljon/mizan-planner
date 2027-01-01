package uz.kunim.planner;

/**
 * Namoz vaqtlari hisobi (ilovadagi praytimes.js bilan bir xil):
 * tong va xufton 15.5 daraja, asr Hanafiy (soya 2 baravar), shom = quyosh botishi + 4 daqiqa.
 * Natija: 6 ta vaqt (bomdod, quyosh, peshin, asr, shom, xufton), epoch millisekundda.
 */
public final class PrayCalc {
    private PrayCalc() {}

    private static double dtr(double d) { return d * Math.PI / 180.0; }
    private static double rtd(double r) { return r * 180.0 / Math.PI; }
    private static double sin(double d) { return Math.sin(dtr(d)); }
    private static double cos(double d) { return Math.cos(dtr(d)); }
    private static double tan(double d) { return Math.tan(dtr(d)); }
    private static double arcsin(double x) { return rtd(Math.asin(x)); }
    private static double arccos(double x) { return rtd(Math.acos(Math.max(-1, Math.min(1, x)))); }
    private static double arctan2(double y, double x) { return rtd(Math.atan2(y, x)); }
    private static double arccot(double x) { return rtd(Math.atan(1.0 / x)); }
    private static double fix(double a, double b) { a = a - b * Math.floor(a / b); return a < 0 ? a + b : a; }

    private static double julian(int y, int m, int d) {
        if (m <= 2) { y -= 1; m += 12; }
        double A = Math.floor(y / 100.0), B = 2 - A + Math.floor(A / 4.0);
        return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + B - 1524.5;
    }

    /** [decl, eqt] */
    private static double[] sunPos(double jd) {
        double D = jd - 2451545.0;
        double g = fix(357.529 + 0.98560028 * D, 360);
        double q = fix(280.459 + 0.98564736 * D, 360);
        double L = fix(q + 1.915 * sin(g) + 0.020 * sin(2 * g), 360);
        double e = 23.439 - 0.00000036 * D;
        double RA = arctan2(cos(e) * sin(L), cos(L)) / 15.0;
        return new double[] { arcsin(sin(e) * sin(L)), q / 15.0 - fix(RA, 24) };
    }

    private static double mid(double jd, double t) { return fix(12 - sunPos(jd + t)[1], 24); }

    private static double st(double jd, double lat, double angle, double t, boolean ccw) {
        double[] p = sunPos(jd + t);
        double noon = mid(jd, t);
        double tt = arccos((-sin(angle) - sin(p[0]) * sin(lat)) / (cos(p[0]) * cos(lat))) / 15.0;
        return noon + (ccw ? -tt : tt);
    }

    private static double asr(double jd, double lat, double f, double t) {
        double dcl = sunPos(jd + t)[0];
        return st(jd, lat, -arccot(f + tan(Math.abs(lat - dcl))), t, false);
    }

    /** Soatlar (kasr), mahalliy vaqtda: fajr, sunrise, dhuhr, asr, maghrib, isha. */
    static double[] hours(int y, int m, int d, double lat, double lng, double tz) {
        double jd = julian(y, m, d) - lng / (15.0 * 24.0);
        double fajr = 5 / 24.0, sunrise = 6 / 24.0, dhuhr = 12 / 24.0, asrT = 13 / 24.0, sunset = 18 / 24.0, isha = 18 / 24.0;
        for (int i = 0; i < 2; i++) {
            double nf = st(jd, lat, 15.5, fajr, true) / 24.0;
            double nr = st(jd, lat, 0.833, sunrise, true) / 24.0;
            double nd = mid(jd, dhuhr) / 24.0;
            double na = asr(jd, lat, 2, asrT) / 24.0;
            double ns = st(jd, lat, 0.833, sunset, false) / 24.0;
            double ni = st(jd, lat, 15.5, isha, false) / 24.0;
            fajr = nf; sunrise = nr; dhuhr = nd; asrT = na; sunset = ns; isha = ni;
        }
        double k = tz - lng / 15.0;
        double maghrib = sunset * 24 + k + 4 / 60.0;
        return new double[] { fajr * 24 + k, sunrise * 24 + k, dhuhr * 24 + k, asrT * 24 + k, maghrib, isha * 24 + k };
    }

    /** y, m (1-12), d kun uchun 6 vaqt epoch ms da. adj: daqiqa tuzatishlari (6 ta yoki null). */
    public static long[] forDate(int y, int m, int d, double lat, double lng, double tz, int[] adj) {
        double[] h = hours(y, m, d, lat, lng, tz);
        long base = utcMidnight(y, m, d);
        long[] out = new long[6];
        for (int i = 0; i < 6; i++) {
            long mins = Math.round(h[i] * 60) + (adj != null && adj.length > i ? adj[i] : 0) - Math.round(tz * 60);
            out[i] = base + mins * 60000L;
        }
        return out;
    }

    static long utcMidnight(int y, int m, int d) {
        // Kunlar soni 1970-01-01 dan (proleptik Grigorian), java.time ishlatmasdan (API 23 uchun).
        int a = (14 - m) / 12, yy = y + 4800 - a, mm = m + 12 * a - 3;
        long jdn = d + (153 * mm + 2) / 5 + 365L * yy + yy / 4 - yy / 100 + yy / 400 - 32045;
        return (jdn - 2440588L) * 86400000L;
    }
}
