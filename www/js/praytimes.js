/* Kunim: namoz vaqtlari hisobi.
   Usul O'zbekiston rasmiy jadvaliga moslab tekshirildi (Toshkent, 2026-yil iyun va 2027-yil yanvar):
   tong va xufton 15.5 daraja, asr Hanafiy (soya 2 baravar), shom = quyosh botishi + 4 daqiqa. */
(function (global) {
  'use strict';
  var dtr = function (d) { return d * Math.PI / 180; };
  var rtd = function (r) { return r * 180 / Math.PI; };
  var sin = function (d) { return Math.sin(dtr(d)); };
  var cos = function (d) { return Math.cos(dtr(d)); };
  var tan = function (d) { return Math.tan(dtr(d)); };
  var arcsin = function (x) { return rtd(Math.asin(x)); };
  var arccos = function (x) { return rtd(Math.acos(Math.max(-1, Math.min(1, x)))); };
  var arctan2 = function (y, x) { return rtd(Math.atan2(y, x)); };
  var arccot = function (x) { return rtd(Math.atan(1 / x)); };
  var fix = function (a, b) { a = a - b * Math.floor(a / b); return a < 0 ? a + b : a; };

  function julian(y, m, d) {
    if (m <= 2) { y -= 1; m += 12; }
    var A = Math.floor(y / 100), B = 2 - A + Math.floor(A / 4);
    return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + B - 1524.5;
  }
  function sunPos(jd) {
    var D = jd - 2451545.0;
    var g = fix(357.529 + 0.98560028 * D, 360);
    var q = fix(280.459 + 0.98564736 * D, 360);
    var L = fix(q + 1.915 * sin(g) + 0.020 * sin(2 * g), 360);
    var e = 23.439 - 0.00000036 * D;
    var RA = arctan2(cos(e) * sin(L), cos(L)) / 15;
    return { decl: arcsin(sin(e) * sin(L)), eqt: q / 15 - fix(RA, 24) };
  }

  var DEFAULTS = { fajr: 15.5, isha: 15.5, asrFactor: 2, maghribMin: 4 };

  /* Natija: soat (kasr) ko'rinishida, mahalliy vaqt zonasida. */
  function computeHours(y, m, d, lat, lng, tz, opt) {
    opt = opt || DEFAULTS;
    var jd = julian(y, m, d) - lng / (15 * 24);
    var mid = function (t) { return fix(12 - sunPos(jd + t).eqt, 24); };
    var st = function (angle, t, ccw) {
      var p = sunPos(jd + t), noon = mid(t);
      var tt = arccos((-sin(angle) - sin(p.decl) * sin(lat)) / (cos(p.decl) * cos(lat))) / 15;
      return noon + (ccw ? -tt : tt);
    };
    var asr = function (f, t) {
      var dcl = sunPos(jd + t).decl;
      return st(-arccot(f + tan(Math.abs(lat - dcl))), t);
    };
    var T = { fajr: 5 / 24, sunrise: 6 / 24, dhuhr: 12 / 24, asr: 13 / 24, sunset: 18 / 24, isha: 18 / 24 };
    for (var i = 0; i < 2; i++) {
      T = {
        fajr: st(opt.fajr, T.fajr, 1) / 24,
        sunrise: st(0.833, T.sunrise, 1) / 24,
        dhuhr: mid(T.dhuhr) / 24,
        asr: asr(opt.asrFactor, T.asr) / 24,
        sunset: st(0.833, T.sunset) / 24,
        isha: st(opt.isha, T.isha) / 24
      };
    }
    var out = {};
    for (var k in T) out[k] = T[k] * 24 + tz - lng / 15;
    out.maghrib = out.sunset + opt.maghribMin / 60;
    return out;
  }

  var KEYS = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'];

  /* Bir kun uchun Date obyektlari (shahar vaqt zonasi bo'yicha). adj: {fajr:+1,...} daqiqa tuzatishlari. */
  function forDate(date, lat, lng, tz, adj) {
    adj = adj || {};
    var y = date.getFullYear(), m = date.getMonth(), d = date.getDate();
    var h = computeHours(y, m + 1, d, lat, lng, tz);
    var base = Date.UTC(y, m, d);
    var res = {};
    KEYS.forEach(function (k) {
      var mins = Math.round(h[k] * 60) + (adj[k] || 0) - tz * 60;
      res[k] = new Date(base + mins * 60000);
    });
    return res;
  }

  global.PrayTimes = { computeHours: computeHours, forDate: forDate, KEYS: KEYS, DEFAULTS: DEFAULTS };
})(typeof window !== 'undefined' ? window : globalThis);
