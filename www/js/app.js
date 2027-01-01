/* MIZAN: asosiy ilova. */
(function () {
  'use strict';
  var D = window.KunimData, P = window.KunimParser, PT = window.PrayTimes, N = window.KunimNative;
  var KEY = 'kunim.v1';
  var FARD = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];
  var PNAME = {}; D.PRAYERS.forEach(function (p) { PNAME[p.key] = p.name; });

  /* ---------------- holat ---------------- */
  function defaults() {
    return {
      v: 1, name: '', city: null, theme: 'gul', adj: {},
      rem: { fajr: true, dhuhr: true, asr: true, maghrib: true, isha: true, at: true, before: 10, tasks: true },
      pauseUntil: null, tasks: [], prayed: {}, water: {}, waterGoal: 8, quran: {}, quranGoal: 2,
      dz: { id: 'subhan', count: 0, date: '', seq: false, seqIdx: 0 }, dzTotal: {},
      classes: {}, exams: [], duaShift: 0, hideNudge: '', autostart: false, sampleShown: false, agreed: 0, termsV: 0,
      tm: { fm: 25, bm: 5, subj: '', pray: true, mute: true, sound: true, run: null }, tmLog: {},
      stat: { id: '', last: '', off: false },
      upd: { on: true, at: 0, v: '', apk: '', exe: '', page: '', told: '', hideV: '', hideUntil: 0 }
    };
  }
  function load() {
    try { var s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s) return fill(s); } catch (e) { /* */ }
    return null;
  }
  // eski saqlangan holatga yangi sozlamalarni qo'shish
  function fill(o) {
    var d = defaults(), r = Object.assign(d, o);
    ['tm', 'stat', 'upd'].forEach(function (k) { r[k] = Object.assign(defaults()[k], o[k] && typeof o[k] === 'object' ? o[k] : {}); });
    if (!r.tmLog || typeof r.tmLog !== 'object') r.tmLog = {};
    return r;
  }
  var S = load() || defaults();
  var backupTimer = null;
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* */ }
    clearTimeout(backupTimer);
    backupTimer = setTimeout(function () { N.setPref('kunim.backup', JSON.stringify(S)); }, 1500);
  }

  var UI = { view: 'today', weekSel: null, duoTab: 'zikr', duoCat: 'Hammasi', clsDay: 1, sheet: null, banner: null, shown: {}, focus: false };

  /* ---------------- yordamchilar ---------------- */
  var I = {
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2.5 12h2M19.5 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    cal: '<rect x="3" y="4.5" width="18" height="16" rx="4"/><path d="M3 9.5h18M8 2.5v4M16 2.5v4"/>',
    crescent: '<path d="M14.5 3.8a8.2 8.2 0 1 0 5.7 13.9A6.6 6.6 0 0 1 14.5 3.8z"/><path d="M18.2 4.6l.6 1.5 1.5.6-1.5.6-.6 1.5-.6-1.5-1.5-.6 1.5-.6z"/>',
    beads: '<circle cx="12" cy="4.5" r="1.8"/><circle cx="16.8" cy="6.6" r="1.8"/><circle cx="18.6" cy="11.6" r="1.8"/><circle cx="7.2" cy="6.6" r="1.8"/><circle cx="5.4" cy="11.6" r="1.8"/><circle cx="16.2" cy="16.2" r="1.8"/><circle cx="7.8" cy="16.2" r="1.8"/><path d="M12 18v3.5"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
    plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>', left: '<path d="M15 6l-6 6 6 6"/>', right: '<path d="M9 6l6 6-6 6"/>',
    bell: '<path d="M6 16v-5a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
    belloff: '<path d="M8.5 5.3A6 6 0 0 1 18 11v5l1.5 2H8M6 16v-5c0-1 .2-1.9.6-2.7"/><path d="M10 20.5a2 2 0 0 0 4 0M4 4l16 16"/>',
    drop: '<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/>',
    book: '<path d="M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5z"/><path d="M12 6.5v13"/>',
    cap: '<path d="M2 9.5l10-5 10 5-10 5z"/><path d="M6 11.5v4.5c2.5 2.3 9.5 2.3 12 0v-4.5M22 9.5v5.5"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    trash: '<path d="M4 7h16M9 7V4.5h6V7M6 7l1 13h10l1-13"/>',
    pin: '<path d="M12 21s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="9" r="2.5"/>',
    sparkle: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 16.5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z"/>',
    refresh: '<path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4.5V11h-6.5"/>',
    quote: '<path d="M10 7H6a2 2 0 0 0-2 2v4h6V7zM20 7h-4a2 2 0 0 0-2 2v4h6V7z"/><path d="M10 13c0 3-2 4.5-4 5M20 13c0 3-2 4.5-4 5"/>',
    trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8.5 21h7M10 17h4"/>',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',
    sunrise: '<path d="M3 18h18M7 18a5 5 0 0 1 10 0M12 6v4M5.5 11.5l1.4 1.4M18.5 11.5l-1.4 1.4M9.5 8l2.5-2.5L14.5 8"/>',
    heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
    copy: '<rect x="8" y="8" width="12" height="12" rx="3"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
    pause: '<rect x="6" y="5" width="4" height="14" rx="1.5"/><rect x="14" y="5" width="4" height="14" rx="1.5"/>',
    timer: '<circle cx="12" cy="13.5" r="7.5"/><path d="M12 9.5v4l2.5 2M9.5 2.5h5M12 2.5V6M18.6 6.9l1.4-1.4"/>',
    play: '<path d="M8 5.5v13l10.5-6.5z"/>',
    stop: '<rect x="6" y="6" width="12" height="12" rx="2.5"/>',
    focus: '<circle cx="12" cy="12" r="3"/><path d="M4 8.5V6a2 2 0 0 1 2-2h2.5M15.5 4H18a2 2 0 0 1 2 2v2.5M20 15.5V18a2 2 0 0 1-2 2h-2.5M8.5 20H6a2 2 0 0 1-2-2v-2.5"/>',
    download: '<path d="M12 4v11M7 10.5l5 5 5-5M5 19.5h14"/>'
  };
  function ic(n, cls) { return '<svg class="ic ' + (cls || '') + '" viewBox="0 0 24 24" aria-hidden="true">' + I[n] + '</svg>'; }
  var LOGO = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M14.5 3.8a8.2 8.2 0 1 0 5.7 13.9A6.6 6.6 0 0 1 14.5 3.8z" fill="#fff"/><path d="M18.2 4.4l.7 1.7 1.7.7-1.7.7-.7 1.7-.7-1.7-1.7-.7 1.7-.7z" fill="#fff"/></svg>';
  var AUTHOR = 'Mirodil Qosimov';
  var TERMS = [
    'MIZAN bepul ilova bo\u2018lib, \u201cqanday bo\u2018lsa, shundayligicha\u201d taqdim etiladi. U uchun hech qanday kafolat berilmaydi.',
    'Namoz vaqtlari hisoblash yo\u2018li bilan chiqadi va mahalliy jadvaldan farq qilishi mumkin. Muhim holatlarda masjid yoki rasmiy taqvim bilan solishtiring.',
    'Duo va zikr matnlari ma\u2019lumot uchun berilgan. Ularni ustoz yoki ishonchli manba bilan tekshirib oling.',
    'Internet: MIZAN vaqti-vaqti bilan GitHub\u2019dagi sahifasidan yangi versiya chiqqan-chiqmaganini tekshiradi. Foydalanuvchilar sonini bilish uchun esa kuniga bir marta anonim belgi yuboradi: tasodifiy raqam, ilova versiyasi, tizim nomi (masalan, Android 14) va vaqt mintaqasi. Ismingiz, rejalaringiz, shahringiz va boshqa ma\u2019lumotlaringiz hech qayerga yuborilmaydi. Ikkalasini ham \u201cMen\u201d bo\u2018limida o\u2018chirib qo\u2018yishingiz mumkin.',
    'Ilovadan foydalanishni boshlash orqali siz undan o\u2018z mas\u2019uliyatingiz ostida foydalanishga rozilik bildirasiz. Muallif ilovadan foydalanish natijasida yuzaga kelgan har qanday xato, kechikish yoki zarar uchun javobgar emas.'
  ];
  var TERMS_V = 2;
  function termsHtml() { return '<div class="terms-body">' + TERMS.map(function (t) { return '<p>' + t + '</p>'; }).join('') + '<p class="tiny">Muallif: ' + AUTHOR + '</p></div>'; }

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  var ymd = P.ymd, addDays = P.addDays;
  function today0() { var d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }
  function parseYmd(s) { var a = s.split('-'); return new Date(+a[0], +a[1] - 1, +a[2]); }
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
  function cityTz() { return S.city ? S.city.tz : 5; }
  function hm(date) { var x = new Date(date.getTime() + cityTz() * 3600000); return pad(x.getUTCHours()) + ':' + pad(x.getUTCMinutes()); }
  function dateLong(d) { return D.WEEKDAYS[d.getDay()] + ', ' + d.getDate() + '-' + D.MONTHS[d.getMonth()]; }
  function dateShort(d) { return d.getDate() + '-' + D.MONTHS[d.getMonth()].slice(0, 3); }
  function hijri(d) {
    var cals = ['islamic-umalqura', 'islamic-civil', 'islamic'];
    for (var i = 0; i < cals.length; i++) {
      try {
        var f = new Intl.DateTimeFormat('en-u-ca-' + cals[i] + '-nu-latn', { day: 'numeric', month: 'numeric', year: 'numeric' });
        var parts = f.formatToParts(d), o = {};
        parts.forEach(function (p) { o[p.type] = p.value; });
        var mo = parseInt(o.month, 10), da = parseInt(o.day, 10), yr = parseInt(String(o.year || o.relatedYear || '').replace(/\D/g, ''), 10);
        if (mo >= 1 && mo <= 12 && da && yr > 1300) return { d: da, m: mo, y: yr, text: da + ' ' + D.HIJRI_MONTHS[mo - 1] + ' ' + yr };
      } catch (e) { /* */ }
    }
    return null;
  }
  function plural(n, word) { return n + ' ' + word; }
  function leftText(ms) {
    var m = Math.max(0, Math.round(ms / 60000));
    if (m < 1) return 'hozir';
    var h = Math.floor(m / 60), mm = m % 60;
    return (h ? h + ' soat ' : '') + (mm ? mm + ' daqiqa' : '');
  }

  /* ---------------- namoz vaqtlari ---------------- */
  var tCache = {};
  function times(d) {
    if (!S.city) return null;
    var k = ymd(d) + '|' + S.city.lat + '|' + S.city.lng + '|' + JSON.stringify(S.adj);
    if (!tCache[k]) tCache[k] = PT.forDate(d, S.city.lat, S.city.lng, S.city.tz, S.adj);
    return tCache[k];
  }
  function nextPrayer(now) {
    now = now || new Date();
    for (var off = 0; off < 2; off++) {
      var t = times(addDays(today0(), off));
      if (!t) return null;
      for (var i = 0; i < FARD.length; i++) if (t[FARD[i]] > now) return { key: FARD[i], at: t[FARD[i]], off: off };
    }
    return null;
  }
  function paused(d) { return S.pauseUntil && ymd(d || new Date()) <= S.pauseUntil; }
  function prayedOf(dateStr) { return S.prayed[dateStr] || {}; }
  function prayedCount(dateStr) { var p = prayedOf(dateStr); return FARD.filter(function (k) { return p[k]; }).length; }

  /* ---------------- versiya, yangilanish va anonim sanash ---------------- */
  var VER = String(window.MIZAN_VERSION || '1.0.0');
  var REL_PAGE = 'https://github.com/mirodiljon/mizan-planner/releases/latest';
  var REL_API = 'https://api.github.com/repos/mirodiljon/mizan-planner/releases/latest';
  var DL_OK = /^https:\/\/github\.com\/mirodiljon\/mizan-planner\/releases\/download\/[A-Za-z0-9._\/-]+$/;
  var PAGE_OK = /^https:\/\/github\.com\/mirodiljon\/mizan-planner\/releases\/tag\/[A-Za-z0-9._-]+$/;
  var SB_RPC = 'https://xszarukpstjaubcseudd.supabase.co/rest/v1/rpc/mizan_ping';
  // Ochiq (public) kalit: faqat anonim belgi qo'sha oladi, bazadagi hech narsani o'qiy olmaydi.
  var SB_KEY = 'sb_publishable_T6VtkX9IxAmOa4DENQoOTA_a7yVknfD';
  function vparts(v) { return String(v || '').replace(/^v/i, '').split('.').map(function (x) { return parseInt(x, 10) || 0; }); }
  function newer(a, b) { a = vparts(a); b = vparts(b); for (var i = 0; i < 3; i++) { if ((a[i] || 0) !== (b[i] || 0)) return (a[i] || 0) > (b[i] || 0); } return false; }
  function hasUpdate() {
    var u = S.upd;
    if (!u.on || !u.v || !newer(u.v, VER)) return false;
    if (N.kind === 'android' && !u.apk) return false; // Android uchun APK fayli bo'lmasa xabar bermaymiz
    return true;
  }
  function updUrl() { return (N.kind === 'android' ? S.upd.apk : N.kind === 'electron' ? S.upd.exe : '') || S.upd.page || REL_PAGE; }
  var updBusy = false;
  function checkUpdate(force) {
    if (updBusy || !window.fetch || (!force && (!S.upd.on || Date.now() - (S.upd.at || 0) < 6 * 3600000))) return Promise.resolve(null);
    updBusy = true;
    var before = hasUpdate() + '|' + S.upd.v;
    return fetch(REL_API, { headers: { Accept: 'application/vnd.github+json' }, cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
      S.upd.at = Date.now();
      if (j && !j.draft && !j.prerelease && /^v?\d+\.\d+\.\d+$/.test(String(j.tag_name || ''))) {
        var apk = '', exe = '';
        (j.assets || []).forEach(function (a) {
          var u = String(a.browser_download_url || ''), n = String(a.name || '');
          if (!DL_OK.test(u)) return;
          if (!apk && /\.apk$/i.test(n)) apk = u;
          if (!exe && /\.exe$/i.test(n)) exe = u;
        });
        S.upd.v = String(j.tag_name).replace(/^v/i, ''); S.upd.apk = apk; S.upd.exe = exe;
        S.upd.page = PAGE_OK.test(String(j.html_url || '')) ? j.html_url : REL_PAGE;
      }
      save();
      if (hasUpdate() && S.upd.told !== S.upd.v) {
        S.upd.told = S.upd.v; save();
        if (N.kind === 'electron') N.notifyNow('MIZAN ' + S.upd.v + ' chiqdi', 'Yangi versiyani yuklab olish uchun MIZAN\u2019ni oching');
        banner('Yangi versiya: MIZAN ' + S.upd.v, 'Bugun sahifasidan yuklab olishingiz mumkin');
      }
      return !!j;
    }).catch(function () { return false; }).then(function (ok) {
      updBusy = false;
      if (force || before !== hasUpdate() + '|' + S.upd.v) rerender();
      return ok;
    });
  }
  function newId() {
    try { if (window.crypto && window.crypto.randomUUID) return window.crypto.randomUUID(); } catch (e) { /* */ }
    var b = new Uint8Array(16), i;
    if (window.crypto && window.crypto.getRandomValues) window.crypto.getRandomValues(b); else for (i = 0; i < 16; i++) b[i] = Math.floor(Math.random() * 256);
    b[6] = (b[6] & 15) | 64; b[8] = (b[8] & 63) | 128;
    var h = Array.prototype.map.call(b, function (x) { return (x + 256).toString(16).slice(1); }).join('');
    return h.slice(0, 8) + '-' + h.slice(8, 12) + '-' + h.slice(12, 16) + '-' + h.slice(16, 20) + '-' + h.slice(20);
  }
  var pingBusy = false;
  function ping() {
    var td = ymd(new Date());
    if (pingBusy || S.stat.off || !S.agreed || (S.termsV || 0) < TERMS_V || S.stat.last === td || !window.fetch) return;
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(S.stat.id || '')) { S.stat.id = newId(); save(); }
    pingBusy = true;
    N.sysinfo().then(function (os) {
      var tz = ''; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { /* */ }
      return fetch(SB_RPC, { method: 'POST', headers: { apikey: SB_KEY, 'Content-Type': 'application/json' },
        body: JSON.stringify({ p_id: S.stat.id, p_version: VER, p_platform: N.kind === 'electron' ? 'windows' : N.kind, p_os: os || '', p_tz: tz }) });
    }).then(function (r) { if (r && r.ok) { S.stat.last = td; save(); } }).catch(function () { /* */ }).then(function () { pingBusy = false; });
  }

  /* ---------------- o'qish taymeri ---------------- */
  var tmAudio = null, wakeLock = null;
  function mmss(ms) { var t = Math.ceil(Math.max(0, ms) / 1000), m = Math.floor(t / 60), x = t % 60; return (m < 10 ? '0' : '') + m + ':' + (x < 10 ? '0' : '') + x; }
  function tmLeft() { var r = S.tm.run; if (!r) return S.tm.fm * 60000; return r.end ? Math.max(0, r.end - Date.now()) : r.left; }
  function tmDur() { var r = S.tm.run; return r ? r.dur : S.tm.fm * 60000; }
  function tmPct() { var d = tmDur(); return d ? Math.min(100, Math.max(0, (1 - tmLeft() / d) * 100)) : 0; }
  function tmFresh() { var r = S.tm.run; return r && r.phase === 'f' && !r.end && r.left === r.dur; }
  function tmPrayAt(from) { if (!S.tm.pray || !S.city) return null; var np = nextPrayer(new Date(from)); return np ? np.at.getTime() : null; }
  function addStudy(ms) { if (!(ms > 0)) return; var td = ymd(new Date()); S.tmLog[td] = (S.tmLog[td] || 0) + Math.round(ms / 1000); }
  function studyMin(day) { return Math.round((S.tmLog[day] || 0) / 60); }
  function tmPhaseText() {
    var r = S.tm.run;
    if (!r) return 'Boshlashga tayyor';
    if (r.phase === 'b') return r.end ? 'Dam olish' : 'Dam olish to\u2018xtatildi';
    if (r.end) return 'O\u2018qish vaqti';
    if (r.why === 'pray') return 'Namoz vaqti, taymer to\u2018xtatildi';
    if (tmFresh()) return r.n ? 'Keyingi bo\u2018limga tayyor' : 'Boshlashga tayyor';
    return 'To\u2018xtatildi';
  }
  function primeAudio() {
    try { var AC = window.AudioContext || window.webkitAudioContext; if (AC && !tmAudio) tmAudio = new AC(); if (tmAudio && tmAudio.state === 'suspended') tmAudio.resume(); } catch (e) { /* */ }
  }
  function chime() {
    N.vibrate(400);
    if (!S.tm.sound || !tmAudio) return;
    try {
      var t0 = tmAudio.currentTime + 0.05;
      [659.3, 880, 1318.5].forEach(function (f, i) {
        var o = tmAudio.createOscillator(), g = tmAudio.createGain(), t = t0 + i * 0.22;
        o.type = 'sine'; o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.22, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.9);
        o.connect(g); g.connect(tmAudio.destination); o.start(t); o.stop(t + 1);
      });
    } catch (e) { /* */ }
  }
  function tmStart() {
    var now = Date.now(), r = S.tm.run;
    if (r && r.end) return;
    if (r) { r.end = now + r.left; r.left = null; r.why = ''; r.since = now; r.np = r.phase === 'f' ? tmPrayAt(now) : null; }
    else S.tm.run = { phase: 'f', end: now + S.tm.fm * 60000, left: null, dur: S.tm.fm * 60000, n: 0, subj: S.tm.subj || '', since: now, np: tmPrayAt(now), why: '' };
    save(); syncReminders();
  }
  function tmPause(at, why) {
    var r = S.tm.run; if (!r || !r.end) return;
    at = Math.min(at || Date.now(), r.end);
    if (r.phase === 'f') addStudy(at - r.since);
    r.left = Math.max(1000, r.end - at); r.end = null; r.np = null; r.why = why || '';
    save(); syncReminders();
  }
  function tmStop() {
    var r = S.tm.run; if (!r) return;
    if (r.end && r.phase === 'f') addStudy(Math.min(Date.now(), r.end) - r.since);
    S.tm.run = null; save(); syncReminders();
  }
  function tmPlus5() {
    var r = S.tm.run; if (!r) return;
    if (r.end) r.end += 300000; else r.left += 300000;
    r.dur += 300000; save(); syncReminders();
  }
  // o'qishdan keyin dam olish o'zi boshlanadi; dam olishdan keyin keyingi bo'lim tugmani kutadi
  function tmNext(at) {
    var r = S.tm.run;
    if (r.phase === 'f') {
      r.n++; r.phase = 'b'; r.dur = S.tm.bm * 60000; r.end = at + r.dur; r.left = null; r.np = null; r.why = ''; r.since = at;
      if (r.end > Date.now()) return;
    }
    r.phase = 'f'; r.dur = S.tm.fm * 60000; r.end = null; r.left = r.dur; r.np = null; r.why = '';
  }
  function tmSkip() {
    var r = S.tm.run; if (!r) return;
    var now = Date.now();
    if (r.phase === 'f' && r.end) addStudy(now - r.since);
    tmNext(now); save(); syncReminders();
  }
  function tmStep() {
    var r = S.tm.run; if (!r || !r.end) return false;
    var now = Date.now();
    if (r.phase === 'f' && r.np && r.np < r.end && now >= r.np) {
      var k = nextPrayer(new Date(r.np - 1000));
      tmPause(r.np, 'pray'); chime();
      toast((k ? PNAME[k.key] : 'Namoz') + ' vaqti kirdi. Taymer to\u2018xtatildi');
      return true;
    }
    if (now < r.end) return false;
    var wasF = r.phase === 'f', mins = Math.round(r.dur / 60000);
    if (wasF) addStudy(r.end - r.since);
    tmNext(r.end); save(); syncReminders(); chime();
    if (wasF && S.tm.run.phase === 'b') banner('Barakalla, ' + mins + ' daqiqa o\u2018qidingiz', 'Endi ' + S.tm.bm + ' daqiqa dam oling');
    else banner('Dam olish tugadi', 'Tayyor bo\u2018lsangiz, keyingi bo\u2018limni boshlang');
    return true;
  }
  function tmPaint() {
    var t = mmss(tmLeft()), p = tmPct().toFixed(2);
    root.querySelectorAll('[data-tm="t"]').forEach(function (e) { if (e.textContent !== t) e.textContent = t; });
    root.querySelectorAll('[data-tm="ring"]').forEach(function (e) { e.style.setProperty('--p', p); });
  }
  function tmLoop() {
    if (tmStep()) { rerender(); return; }
    if (S.tm.run && S.tm.run.end) tmPaint();
  }
  function lockScreen(on) {
    try {
      if (on && navigator.wakeLock && !wakeLock) navigator.wakeLock.request('screen').then(function (l) { wakeLock = l; l.addEventListener('release', function () { wakeLock = null; }); }).catch(function () { /* */ });
      if (!on && wakeLock) { wakeLock.release(); wakeLock = null; }
    } catch (e) { /* */ }
  }
  function focusOn() { UI.focus = true; N.fullscreen(true); lockScreen(true); }
  function focusOff() { UI.focus = false; N.fullscreen(false); lockScreen(false); }
  function studySubjects() {
    var seen = {}, out = [];
    Object.keys(S.classes).forEach(function (d) { (S.classes[d] || []).forEach(function (c) { var n = String(c.s || '').trim(); if (n && !seen[n.toLowerCase()] && out.length < 10) { seen[n.toLowerCase()] = 1; out.push(n); } }); });
    return out.length ? out : ['Matematika', 'Ona tili', 'Ingliz tili', 'Fizika', 'Kimyo', 'Biologiya', 'Tarix'];
  }
  function studyDua() {
    var list = D.DUAS.filter(function (x) { return x.cat === 'O\u2018qish'; });
    if (!list.length) return null;
    var r = S.tm.run, i = (r ? r.n : 0) + today0().getDate();
    return list[i % list.length];
  }

  /* ---------------- eslatmalar ---------------- */
  var schedTimer = null;
  function buildReminders() {
    var list = [], now = new Date();
    if (S.city) {
      for (var off = 0; off < 14; off++) {
        var day = addDays(today0(), off);
        if (paused(day)) continue;
        var t = times(day);
        FARD.forEach(function (k, pi) {
          if (!S.rem[k]) return;
          var at = t[k], nm = PNAME[k];
          if (S.rem.at && at > now) list.push({ id: 100000 + off * 100 + pi * 10, at: at, title: nm + ' vaqti kirdi', body: nm + ' \u00b7 ' + hm(at) + ' \u00b7 ' + S.city.name, kind: 'at', key: k });
          if (S.rem.before > 0) {
            var b = new Date(at.getTime() - S.rem.before * 60000);
            if (b > now) list.push({ id: 100000 + off * 100 + pi * 10 + 1, at: b, title: nm + ' namoziga ' + S.rem.before + ' daqiqa qoldi', body: nm + ' vaqti ' + hm(at) + ' da kiradi', kind: 'before', key: k });
          }
        });
      }
    }
    var tr = S.tm.run, quietTill = S.tm.mute && tr && tr.phase === 'f' && tr.end ? tr.end : 0;
    if (S.rem.tasks) {
      var n = 0;
      S.tasks.forEach(function (tk) {
        if (tk.done || !tk.time || n > 60) return;
        var at = parseYmd(tk.date); var hmv = tk.time.split(':');
        at.setHours(+hmv[0], +hmv[1], 0, 0);
        if (quietTill && at.getTime() <= quietTill) return; // diqqat paytida reja eslatmalari jim
        if (at > now && at - now < 14 * 864e5) { list.push({ id: 300000 + n, at: at, title: tk.title, body: 'Rejadagi ish \u00b7 ' + tk.time, channel: 'reja', kind: 'task' }); n++; }
      });
    }
    if (tr && tr.end && tr.end > now.getTime() && !(tr.phase === 'f' && tr.np && tr.np < tr.end)) {
      if (tr.phase === 'f') {
        list.push({ id: 400001, at: new Date(tr.end), title: 'O\u2018qish bo\u2018limi tugadi', body: 'Barakalla! Endi ' + S.tm.bm + ' daqiqa dam oling', channel: 'reja', kind: 'timer' });
        list.push({ id: 400002, at: new Date(tr.end + S.tm.bm * 60000), title: 'Dam olish tugadi', body: 'Tayyor bo\u2018lsangiz, keyingi bo\u2018limni boshlang', channel: 'reja', kind: 'timer' });
      } else list.push({ id: 400002, at: new Date(tr.end), title: 'Dam olish tugadi', body: 'Tayyor bo\u2018lsangiz, keyingi bo\u2018limni boshlang', channel: 'reja', kind: 'timer' });
    }
    return list;
  }
  var lastList = [];
  function syncReminders() {
    clearTimeout(schedTimer);
    schedTimer = setTimeout(function () {
      lastList = buildReminders();
      N.schedule(lastList);
      syncWidget();
    }, 600);
  }
  function syncWidget() {
    if (N.kind !== 'android' || !S.city) return;
    var days = [];
    for (var off = 0; off < 14; off++) {
      var day = addDays(today0(), off), t = times(day);
      days.push({ d: ymd(day), t: D.PRAYERS.map(function (p) { return t[p.key].getTime(); }) });
    }
    var data = {
      city: S.city.name, lat: S.city.lat, lng: S.city.lng, tz: S.city.tz, adj: D.PRAYERS.map(function (p) { return (S.adj && S.adj[p.key]) || 0; }),
      names: D.PRAYERS.map(function (p) { return p.name; }), days: days,
      duas: D.DUAS.filter(function (x) { return x.ar.length < 200; }).map(function (x) { return { ar: x.ar, uz: x.uz, t: x.title }; }),
      duaShift: S.duaShift || 0,
      dhikr: D.DHIKR.map(function (x) { return { ar: x.ar, tr: x.tr, n: x.n }; }),
      theme: S.theme
    };
    N.setPref('kunim.widget', JSON.stringify(data)).then(function () { N.refreshWidgets(); });
  }

  /* ---------------- ishlar ---------------- */
  function tasksOn(dateStr) {
    return S.tasks.filter(function (t) { return t.date === dateStr; }).sort(function (a, b) {
      var ta = a.time || (a.part === 'ertalab' ? '09:00' : a.part === 'kunduzi' ? '13:30' : a.part === 'kechqurun' ? '19:30' : '99'),
        tb = b.time || (b.part === 'ertalab' ? '09:00' : b.part === 'kunduzi' ? '13:30' : b.part === 'kechqurun' ? '19:30' : '99');
      return ta < tb ? -1 : ta > tb ? 1 : a.created - b.created;
    });
  }
  function addFromText(text, baseDate) {
    var res = P.parse(text, baseDate || today0());
    var added = [];
    res.items.forEach(function (it) {
      var t = { id: uid(), title: it.title, date: it.date, time: it.time, part: it.part, dur: it.dur, cat: it.cat, done: false, created: Date.now() };
      S.tasks.push(t); added.push(t.id);
    });
    if (res.water) { var k = ymd(today0()); S.water[k] = (S.water[k] || 0) + res.water; }
    save(); syncReminders();
    var msg = added.length ? added.length + ' ta ish qo\u2018shildi' : '';
    if (res.water) msg += (msg ? ', ' : '') + 'suv +' + res.water + ' stakan';
    if (!msg) { toast('Hech narsa topilmadi. Masalan: \u201cErtaga soat 9 da dars\u201d'); return; }
    toast(msg, function () {
      S.tasks = S.tasks.filter(function (t) { return added.indexOf(t.id) < 0; });
      if (res.water) { var k2 = ymd(today0()); S.water[k2] = Math.max(0, (S.water[k2] || 0) - res.water); }
      save(); syncReminders(); render();
    });
  }

  function catDot(c) { var cc = D.CATEGORIES[c] || D.CATEGORIES.boshqa; return '<span class="dot" style="background:' + cc.color + '"></span>' + esc(cc.name); }

  /* ---------------- ko'rinishlar ---------------- */
  function brand() {
    return '<div class="brand"><div class="brand-mark">' + LOGO + '</div><div><span class="brand-name">MIZAN</span><small>Faith \u00b7 Life \u00b7 Balance</small></div></div>';
  }
  var NAV = [['today', 'Bugun', 'sun'], ['week', 'Hafta', 'cal'], ['namoz', 'Namoz', 'crescent'], ['duo', 'Zikr', 'beads'], ['taymer', 'Taymer', 'timer'], ['men', 'Men', 'user']];

  function shell(inner) {
    var side = '<aside class="side">' + brand() + NAV.map(function (n) {
      return '<button class="navi' + (UI.view === n[0] ? ' on' : '') + '" data-a="go" data-v="' + n[0] + '"><span class="ic-wrap">' + ic(n[2]) + '</span>' + (n[0] === 'duo' ? 'Duo va zikr' : n[1]) + '</button>';
    }).join('') + '<div class="side-foot">Ma\u2019lumotlar faqat shu qurilmada saqlanadi.</div></aside>';
    var tabs = '<nav class="tabbar">' + NAV.map(function (n) {
      return '<button class="tab' + (UI.view === n[0] ? ' on' : '') + '" data-a="go" data-v="' + n[0] + '" aria-label="' + n[1] + '"><span class="tab-ic">' + ic(n[2]) + '</span>' + n[1] + '</button>';
    }).join('') + '</nav>';
    return '<div class="app">' + side + '<main class="main fadein">' + inner + '</main></div>' + tabs;
  }

  function topBar(eyebrow, title, right) {
    return '<div class="top"><div><div class="mobile-brand" style="margin-bottom:14px">' + brand() + '</div>' +
      '<div class="eyebrow">' + eyebrow + '</div><h1 class="hello">' + title + '</h1></div>' + (right ? '<div class="top-actions">' + right + '</div>' : '') + '</div>';
  }
  function cityChip() {
    return '<button class="chip" data-a="city">' + ic('pin', 'sm') + esc(S.city ? S.city.name : 'Shahar') + '</button>';
  }

  /* --- Bugun --- */
  function heroCard() {
    if (!S.city) return '<div class="card hero"><div class="hero-name">Namoz vaqtlari</div><p class="sub">Vaqtlarni hisoblash uchun shaharingizni tanlang.</p><button class="btn" data-a="city">' + ic('pin', 'sm') + 'Shaharni tanlash</button></div>';
    var now = new Date(), td = ymd(now), t = times(today0()), np = nextPrayer(now);
    var pr = prayedOf(td), isP = paused();
    var row = FARD.map(function (k) {
      var past = t[k] <= now, isNext = np && np.off === 0 && np.key === k;
      return '<button class="pr' + (pr[k] ? ' done' : '') + (past ? ' past' : '') + (isNext ? ' next' : '') + (isP ? ' paused' : '') + '" data-a="pray" data-v="' + td + '|' + k + '" aria-label="' + PNAME[k] + '">' +
        '<span class="pr-dot">' + (pr[k] ? ic('check', 'sm') : '') + '</span><span class="pr-n">' + PNAME[k] + '</span><span class="pr-t">' + hm(t[k]) + '</span></button>';
    }).join('');
    var head = np ? '<div class="hero-name">Keyingi namoz \u00b7 ' + PNAME[np.key] + (np.off ? ' (ertaga)' : '') + '</div><div class="hero-time num" data-live="np-time">' + hm(np.at) + '</div><div class="hero-left" data-live="np-left">' + cap1(leftText(np.at - now)) + ' <b>qoldi</b></div>' : '';
    var foot = isP ? '<span>' + ic('pause', 'sm') + '</span><span>Eslatmalar ' + dateShort(parseYmd(S.pauseUntil)) + 'gacha to\u2018xtatilgan</span>'
      : '<span>' + prayedCount(td) + ' / 5 o\u2018qildi</span><button class="chip" data-a="go" data-v="namoz">Barcha vaqtlar ' + ic('right', 'sm') + '</button>';
    return '<div class="card hero"><div class="hero-top"><div>' + head + '</div><div class="moon">' + ic('crescent', 'lg') + '</div></div><div class="prayers">' + row + '</div><div class="hero-foot">' + foot + '</div></div>';
  }
  function cap1(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

  function specialCards() {
    var out = '', d = new Date(), h = hijri(d);
    if (h && h.m === 9 && S.city) {
      var t = times(today0());
      out += '<div class="card"><div class="card-h"><div class="card-t">' + ic('crescent') + 'Ramazon muborak</div><span class="tiny">' + h.d + '-kun</span></div>' +
        '<div class="row between"><div><div class="tiny">Saharlik tugaydi</div><div class="big">' + hm(t.fajr) + '</div></div><div style="text-align:right"><div class="tiny">Iftorlik</div><div class="big">' + hm(t.maghrib) + '</div></div></div></div>';
    }
    if (d.getDay() === 5) {
      out += '<div class="card"><div class="card-h"><div class="card-t">' + ic('sparkle') + 'Juma muborak</div></div><div class="sub">Bugun Kahf surasini o\u2018qish va ko\u2018proq salovat aytish uchun yaxshi kun.</div>' +
        '<div class="row mt12"><button class="btn sm ghost" data-a="dzpick" data-v="salovat">Salovat aytish</button></div></div>';
    }
    return out;
  }

  function composer(dateStr) {
    var q = [['Dars', 'Dars'], ['Uy vazifa', 'Uy vazifa'], ['Qur\u2019on o\u2018qish', 'Qur\u2019on o\u2018qish'], ['Kitob o\u2018qish', 'Kitob o\u2018qish'], ['Onamga yordam', 'Onamga yordam'], ['Sport', '30 daqiqa sport']];
    return '<div class="card"><div class="card-h"><div class="card-t">' + ic('sparkle') + 'Kuningizni bir gapda yozing</div></div>' +
      '<form class="composer" data-f="compose" data-date="' + dateStr + '"><input name="q" autocomplete="off" enterkeyhint="send" placeholder="Masalan: soat 9 da dars, kechqurun Qur\u2019on o\u2018qish" aria-label="Reja"><button class="send" aria-label="Qo\u2018shish">' + ic('arrow') + '</button></form>' +
      '<div class="chips mt12">' + q.map(function (x) { return '<button class="chip" data-a="quick" data-v="' + esc(x[1]) + '" data-date="' + dateStr + '">' + ic('plus', 'sm') + esc(x[0]) + '</button>'; }).join('') + '</div></div>';
  }

  function nudge() {
    var td = ymd(new Date());
    if (S.hideNudge === td) return '';
    var old = S.tasks.filter(function (t) { return !t.done && t.date < td && t.date >= ymd(addDays(today0(), -14)); });
    if (!old.length) return '';
    return '<div class="nudge"><div class="txt">Avvalgi kunlardan <b>' + old.length + ' ta</b> ish qoldi. Bugunga ko\u2018chiraymi?</div><button class="btn sm" data-a="moveold">Bugunga</button><button class="x" data-a="hidenudge" aria-label="Yopish">' + ic('x', 'sm') + '</button></div>';
  }

  function timeline(dateStr, withPrayers) {
    var list = tasksOn(dateStr), d = parseYmd(dateStr), t = withPrayers && S.city ? times(d) : null;
    var rows = list.map(function (x) {
      var key = x.time || (x.part === 'ertalab' ? '09:00' : x.part === 'kunduzi' ? '13:30' : x.part === 'kechqurun' ? '19:30' : null);
      return { key: key, html: taskRow(x), grp: x.time ? grpOf(x.time) : (x.part || 'none') };
    });
    if (t) {
      var pr = prayedOf(dateStr);
      FARD.forEach(function (k) {
        var tm = hm(t[k]);
        rows.push({ key: tm, grp: grpOf(tm), html: '<div class="item prayer' + (pr[k] ? ' done' : '') + '"><div class="time">' + tm + '</div><div class="body"><div class="ttl">' + PNAME[k] + ' namozi</div><div class="meta">' + ic('crescent', 'sm') + 'Namoz vaqti</div></div><button class="check" data-a="pray" data-v="' + dateStr + '|' + k + '" aria-label="O\u2018qidim">' + (pr[k] ? ic('check', 'sm') : '') + '</button></div>' });
      });
    }
    if (!list.length && !t) return '';
    rows.sort(function (a, b) { var ka = a.key || '99', kb = b.key || '99'; return ka < kb ? -1 : ka > kb ? 1 : 0; });
    var groups = [['ertalab', 'Ertalab'], ['kunduzi', 'Kunduzi'], ['kechqurun', 'Kechqurun'], ['none', 'Vaqti belgilanmagan']];
    return groups.map(function (g) {
      var r = rows.filter(function (x) { return x.grp === g[0]; });
      return r.length ? '<div class="group-h">' + g[1] + '</div>' + r.map(function (x) { return x.html; }).join('') : '';
    }).join('');
  }
  function grpOf(time) { var h = +time.slice(0, 2); return h < 12 ? 'ertalab' : h < 17 ? 'kunduzi' : 'kechqurun'; }
  function taskRow(x) {
    var meta = catDot(x.cat) + (x.dur ? ' \u00b7 ' + x.dur + ' daqiqa' : '') + (!x.time && x.part ? ' \u00b7 ' + (x.part === 'ertalab' ? 'ertalab' : x.part === 'kunduzi' ? 'kunduzi' : 'kechqurun') : '');
    return '<div class="item' + (x.done ? ' done' : '') + '"><div class="time' + (x.time ? '' : ' none') + '">' + (x.time || '\u2014') + '</div>' +
      '<button class="body" style="text-align:left" data-a="edit" data-v="' + x.id + '"><div class="ttl">' + esc(x.title) + '</div><div class="meta">' + meta + '</div></button>' +
      '<button class="check" data-a="done" data-v="' + x.id + '" aria-label="Bajarildi">' + (x.done ? ic('check', 'sm') : '') + '</button></div>';
  }

  function dzById(id) { for (var i = 0; i < D.DHIKR.length; i++) if (D.DHIKR[i].id === id) return D.DHIKR[i]; return D.DHIKR[0]; }
  function dzState() {
    var td = ymd(new Date());
    if (S.dz.date !== td) { S.dz.date = td; S.dz.count = 0; S.dz.seqIdx = 0; if (S.dz.seq) S.dz.id = D.AFTER_PRAYER[0]; }
    return S.dz;
  }
  function tasbehBtn(xl) {
    var z = dzState(), dk = dzById(z.id), p = Math.min(100, z.count / dk.n * 100);
    return '<button class="tasbeh' + (xl ? ' xl' : '') + '" style="--p:' + p.toFixed(1) + '" data-a="tap" aria-label="Sanash"><span class="ring"></span><span class="core"><span><b class="num">' + z.count + '</b><span>/ ' + dk.n + '</span></span></span></button>';
  }
  function dzTodayTotal() { var t = S.dzTotal[ymd(new Date())] || {}; var s = 0; for (var k in t) s += t[k]; return s; }

  function tasbehCard() {
    var z = dzState(), dk = dzById(z.id);
    return '<div class="card"><div class="card-h"><div class="card-t">' + ic('beads') + 'Zikr</div><button class="iconbtn" data-a="dzreset" aria-label="Qaytadan">' + ic('refresh', 'sm') + '</button></div>' +
      '<div class="tasbeh-wrap">' + tasbehBtn(false) + '<div style="min-width:0;flex:1"><div class="ar" style="font-size:22px;line-height:1.6">' + dk.ar + '</div><div style="font-weight:700">' + esc(dk.tr) + '</div><div class="tiny">' + (z.seq ? 'Namozdan keyingi tasbeh \u00b7 ' + (z.seqIdx + 1) + '/3' : 'Bugun jami: ' + dzTodayTotal()) + '</div></div></div>' +
      '<div class="chips mt12">' + D.DHIKR.slice(0, 6).map(function (x) { return '<button class="chip' + (x.id === z.id ? ' on' : '') + '" data-a="dzpick" data-v="' + x.id + '">' + esc(x.tr) + '</button>'; }).join('') + '</div></div>';
  }

  function duaOfDay() {
    var d = new Date(), start = new Date(d.getFullYear(), 0, 0), doy = Math.floor((d - start) / 864e5);
    var list = D.DUAS.filter(function (x) { return x.ar.length < 200; });
    return list[((doy + S.duaShift) % list.length + list.length) % list.length];
  }
  function duaCard() {
    var x = duaOfDay();
    return '<div class="card dua-card span2"><div class="card-h"><div class="card-t">' + ic('quote') + 'Kun duosi \u00b7 ' + esc(x.title) + '</div><button class="chip" data-a="duanext">Boshqasi ' + ic('right', 'sm') + '</button></div>' +
      '<div class="ar">' + x.ar + '</div><div class="tr">' + esc(x.tr) + '</div><div class="uz">' + esc(x.uz) + '</div><div class="src">' + ic('book', 'sm') + esc(x.src) + '</div></div>';
  }

  function quranCard() {
    var td = ymd(new Date()), n = S.quran[td] || 0, g = S.quranGoal, streak = 0;
    for (var i = 0; i < 400; i++) { var k = ymd(addDays(today0(), -i)); if (S.quran[k] > 0) streak++; else if (i > 0) break; }
    return '<div class="card"><div class="card-h"><div class="card-t">' + ic('book') + 'Qur\u2019on o\u2018qish</div><span class="tiny">' + (streak ? streak + ' kun ketma-ket' : 'Bugundan boshlang') + '</span></div>' +
      '<div class="stepper"><button class="round" data-a="quran" data-v="-1" aria-label="Kamaytirish">' + ic('minus', 'sm') + '</button><div style="flex:1;text-align:center"><div class="big num">' + n + '</div><div class="tiny">sahifa bugun</div></div><button class="round solid" data-a="quran" data-v="1" aria-label="Qo\u2018shish">' + ic('plus', 'sm') + '</button></div>' +
      '<div class="bar mt12"><i style="width:' + Math.min(100, n / g * 100) + '%"></i></div><div class="tiny mt8">Maqsad: kuniga ' + g + ' sahifa</div></div>';
  }
  function waterCard() {
    var td = ymd(new Date()), n = S.water[td] || 0, g = S.waterGoal;
    return '<div class="card"><div class="card-h"><div class="card-t">' + ic('drop') + 'Suv</div><span class="tiny">Maqsad: ' + g + ' stakan</span></div>' +
      '<div class="row" style="gap:16px"><div class="glass-cup"><div class="cup"><div class="water" style="height:' + Math.min(100, n / g * 100) + '%"></div></div></div>' +
      '<div style="flex:1"><div class="big num">' + n + '<small>/ ' + g + '</small></div><div class="row mt12 wrap"><button class="btn sm" data-a="water" data-v="1">' + ic('plus', 'sm') + 'Stakan</button><button class="btn sm ghost" data-a="water" data-v="-1">Qaytarish</button></div></div></div></div>';
  }
  function classesCard() {
    var wd = new Date().getDay(), list = (S.classes[wd] || []).slice().sort(function (a, b) { return a.t < b.t ? -1 : 1; });
    var body = list.length ? list.map(function (c) { return '<div class="lesson"><div class="t">' + esc(c.t) + '</div><div class="s">' + esc(c.s) + '</div><div class="r">' + esc(c.r || '') + '</div></div>'; }).join('')
      : '<div class="sub">Bugun uchun darslar kiritilmagan.</div><button class="btn sm ghost mt12" data-a="go" data-v="men" data-scroll="classes">Dars jadvalini kiritish</button>';
    return '<div class="card"><div class="card-h"><div class="card-t">' + ic('cap') + 'Bugungi darslar</div><span class="tiny">' + D.WEEKDAYS[wd] + '</span></div>' + body + '</div>';
  }
  function examCard() {
    var td = ymd(new Date());
    var ex = S.exams.filter(function (e) { return e.date >= td; }).sort(function (a, b) { return a.date < b.date ? -1 : 1; });
    if (!ex.length) return '<div class="card"><div class="card-h"><div class="card-t">' + ic('trophy') + 'Imtihonlar</div></div><div class="sub">Yaqin imtihon yo\u2018q. Qo\u2018shsangiz, necha kun qolganini shu yerda ko\u2018rasiz.</div><button class="btn sm ghost mt12" data-a="go" data-v="men" data-scroll="exams">Imtihon qo\u2018shish</button></div>';
    var e = ex[0], days = Math.round((parseYmd(e.date) - today0()) / 864e5);
    return '<div class="card"><div class="card-h"><div class="card-t">' + ic('trophy') + 'Imtihongacha</div><span class="tiny">' + dateShort(parseYmd(e.date)) + '</span></div>' +
      '<div class="big num">' + (days === 0 ? 'Bugun' : days + '<small>kun</small>') + '</div><div style="font-weight:700;margin-top:6px">' + esc(e.title) + '</div>' +
      (ex.length > 1 ? '<div class="tiny mt8">Keyingisi: ' + esc(ex[1].title) + ' \u00b7 ' + dateShort(parseYmd(ex[1].date)) + '</div>' : '') +
      '<div class="tiny mt8">Duo: \u201cRobbi zidniy \u2018ilma\u201d</div></div>';
  }
  function weekStart(d) { var x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); var wd = (x.getDay() + 6) % 7; x.setDate(x.getDate() - wd); return x; }
  function medalsCard() {
    var ws = weekStart(new Date()), td = ymd(new Date()), full = 0;
    var cells = [0, 1, 2, 3, 4, 5, 6].map(function (i) {
      var d = addDays(ws, i), k = ymd(d), n = prayedCount(k); if (n === 5) full++;
      var cls = n === 5 ? ' full' : n > 0 ? ' part' : '';
      return '<div class="medal' + cls + (k === td ? ' today' : '') + '" style="--p:' + (n / 5 * 100) + '">' + D.WD_SHORT[d.getDay()] + '</div>';
    }).join('');
    return '<div class="card"><div class="card-h"><div class="card-t">' + ic('heart') + 'Shu hafta namozlarim</div><span class="tiny">' + full + ' kun 5/5</span></div><div class="medals">' + cells + '</div>' +
      '<div class="tiny mt12">To\u2018liq kunlar gul rangga kiradi. O\u2018tkazib yuborilgan kun hech narsani o\u2018chirmaydi, ertaga davom etasiz.</div></div>';
  }

  function viewToday() {
    var now = new Date(), h = hijri(now);
    var eyebrow = dateLong(now) + (h ? ' \u00b7 ' + h.text : '');
    var title = 'Assalomu alaykum' + (S.name ? ',<br><em>' + esc(S.name) + '</em>' : '');
    var td = ymd(now), list = tasksOn(td);
    var plan = '<h2 class="sec">Bugungi reja <span class="link">' + list.filter(function (t) { return t.done; }).length + ' / ' + list.length + ' bajarildi</span></h2>' + nudge();
    if (!list.length) {
      plan += '<div class="card flat empty"><div class="em-ic">' + ic('sparkle', 'lg') + '</div><h3>Bugun hali reja yo\u2018q</h3><div class="sub">Yuqoridagi qatorga bir gap yozing, ishlar o\u2018zi ajratiladi. Namoz vaqtlari pastda allaqachon turibdi.</div>' +
        (S.tasks.length ? '' : '<button class="btn sm ghost mt16" data-a="sample">Namuna bilan ko\u2018rish</button>') + '</div>';
    }
    plan += '<div class="mt12">' + timeline(td, true) + '</div>';
    return topBar(eyebrow, title, cityChip()) + updCard() +
      '<div class="grid two mt16" style="align-items:start"><div class="stack">' + heroCard() + specialCards() + '</div><div class="stack">' + composer(td) + tasbehCard() + '</div></div>' +
      plan +
      '<h2 class="sec">Vidjetlar</h2><div class="grid auto">' + duaCard() + timerCard() + quranCard() + waterCard() + classesCard() + examCard() + medalsCard() + '</div>';
  }

  /* --- Yangi versiya kartasi --- */
  function updCard() {
    if (!hasUpdate() || (S.upd.hideV === S.upd.v && Date.now() < (S.upd.hideUntil || 0))) return '';
    return '<div class="card upd-card mt16"><div class="card-h"><div class="card-t">' + ic('download') + 'Yangi versiya: MIZAN ' + esc(S.upd.v) + '</div><span class="tiny">Sizda ' + esc(VER) + '</span></div>' +
      '<div class="sub">' + (N.kind === 'android' ? 'Faylni yuklab oling va oching, ilova yangilanadi. Rejalaringiz va sozlamalaringiz joyida qoladi.' : N.kind === 'electron' ? 'O\u2018rnatuvchini yuklab oling va ishga tushiring. Rejalaringiz va sozlamalaringiz joyida qoladi.' : 'Yangi versiya GitHub sahifasida.') + '</div>' +
      '<div class="row wrap mt12"><button class="btn grad sm" data-a="upddl">' + ic('download', 'sm') + 'Yuklab olish</button><button class="btn ghost sm" data-a="updlater">Keyinroq</button></div></div>';
  }

  /* --- O'qish taymeri --- */
  function tmRing(size) {
    var r = S.tm.run, sub = r && r.subj ? esc(r.subj) : (r ? (r.phase === 'b' ? 'Dam olish' : 'O\u2018qish') : S.tm.fm + ' daqiqa');
    return '<div class="tmring ' + (size || '') + (r && r.phase === 'b' ? ' rest' : '') + '" data-tm="ring" style="--p:' + tmPct().toFixed(2) + '" role="timer" aria-live="off">' +
      '<span class="ring"></span><span class="core"><b class="num" data-tm="t">' + mmss(tmLeft()) + '</b><span>' + sub + '</span></span></div>';
  }
  function tmMainBtn(cls) {
    var r = S.tm.run;
    if (r && r.end) return '<button class="btn' + cls + '" data-a="tmpause">' + ic('pause', 'sm') + 'Pauza</button>';
    var label = !r ? 'Boshlash' : tmFresh() && r.n ? 'Keyingi bo\u2018lim' : r.why === 'pray' ? 'Namozdan keyin davom' : 'Davom etish';
    return '<button class="btn grad' + cls + '" data-a="tmstart">' + ic('play', 'sm') + label + '</button>';
  }
  function timerCard() {
    var r = S.tm.run, td = studyMin(ymd(new Date()));
    return '<div class="card"><div class="card-h"><div class="card-t">' + ic('timer') + 'O\u2018qish taymeri</div><span class="tiny">Bugun ' + td + ' daqiqa</span></div>' +
      '<div class="row" style="gap:16px;align-items:center">' + tmRing('sm') + '<div style="flex:1;min-width:0"><div style="font-weight:700">' + tmPhaseText() + '</div>' +
      '<div class="tiny">' + S.tm.fm + ' daqiqa o\u2018qish, ' + S.tm.bm + ' daqiqa dam olish</div>' +
      '<div class="row wrap mt12">' + tmMainBtn(' sm') + '<button class="btn ghost sm" data-a="focus">' + ic('focus', 'sm') + 'Diqqat</button>' + (r ? '' : '<button class="btn ghost sm" data-a="go" data-v="taymer">Sozlash</button>') + '</div></div></div></div>';
  }
  function viewTimer() {
    var r = S.tm.run, subs = studySubjects(), cur = r ? r.subj : S.tm.subj;
    var presets = [[25, 5], [50, 10], [90, 15]];
    var days = [], mx = 30, wk = 0;
    for (var i = 6; i >= 0; i--) { var d = addDays(today0(), -i), m = studyMin(ymd(d)); days.push({ d: d, m: m }); wk += m; if (m > mx) mx = m; }
    var bars = days.map(function (x, i) {
      var h = x.m ? Math.max(4, Math.round(x.m / mx * 100)) : 0, lab = D.WEEKDAYS[x.d.getDay()] + ': ' + x.m + ' daqiqa';
      return '<div class="tmbar' + (i === 6 ? ' today' : '') + '" title="' + lab + '" aria-label="' + lab + '" tabindex="0"><span class="v num">' + (x.m || '') + '</span><span class="col"><i style="height:' + h + '%"></i></span><span class="d">' + D.WD_SHORT[x.d.getDay()] + '</span></div>';
    }).join('');
    var sw = function (k, on, label, hint) { return '<div class="setting"><div><div class="lbl">' + label + '</div><div class="hint">' + hint + '</div></div><button class="switch' + (on ? ' on' : '') + '" data-a="tmopt" data-v="' + k + '" aria-label="' + label + '"></button></div>'; };
    var step = function (k, val, label) { return '<div class="setting"><div class="lbl">' + label + '</div><div class="stepper"><button class="round" data-a="tmset" data-v="' + k + '|-1" aria-label="Kamaytirish">' + ic('minus', 'sm') + '</button><b class="num">' + val + '</b><button class="round" data-a="tmset" data-v="' + k + '|1" aria-label="Ko\u2018paytirish">' + ic('plus', 'sm') + '</button></div></div>'; };
    var extra = r ? '<button class="btn ghost" data-a="tmplus">+5 daqiqa</button><button class="btn ghost" data-a="tmskip">' + (r.phase === 'f' ? 'Dam olishga o\u2018tish' : 'Dam olishni tugatish') + '</button><button class="btn ghost" data-a="tmstop">' + ic('stop', 'sm') + 'Tugatish</button>' : '';
    return topBar('Diqqat bilan o\u2018qish', 'Taymer', '<button class="btn sm ghost" data-a="focus">' + ic('focus', 'sm') + 'Diqqat rejimi</button>') +
      '<div class="grid two mt16" style="align-items:start"><div class="stack">' +
      '<div class="card tm-main"><div class="eyebrow" style="text-align:center">' + tmPhaseText() + (r && r.n ? ' \u00b7 ' + r.n + '-bo\u2018lim tugadi' : '') + '</div>' + tmRing('xl') +
      '<div class="row wrap tm-btns">' + tmMainBtn('') + extra + '</div></div>' +
      '<div class="card"><div class="card-t" style="margin-bottom:12px">' + ic('book') + 'Qaysi fan</div><div class="chips">' +
      '<button class="chip' + (!cur ? ' on' : '') + '" data-a="tmsubj" data-v="">Umumiy</button>' + subs.map(function (x) { return '<button class="chip' + (cur === x ? ' on' : '') + '" data-a="tmsubj" data-v="' + esc(x) + '">' + esc(x) + '</button>'; }).join('') + '</div>' +
      '<div class="tiny mt12">Fanlar dars jadvalingizdan olinadi.</div></div>' +
      '</div><div class="stack">' +
      '<div class="card"><div class="card-t" style="margin-bottom:12px">' + ic('clock') + 'Vaqt</div><div class="seg" style="margin-bottom:8px">' + presets.map(function (p) {
        return '<button class="' + (S.tm.fm === p[0] && S.tm.bm === p[1] ? 'on' : '') + '" data-a="tmpreset" data-v="' + p[0] + '|' + p[1] + '">' + p[0] + ' / ' + p[1] + '</button>';
      }).join('') + '</div>' + step('fm', S.tm.fm, 'O\u2018qish, daqiqa') + step('bm', S.tm.bm, 'Dam olish, daqiqa') +
      sw('pray', S.tm.pray, 'Namoz vaqtida to\u2018xtasin', 'Namoz vaqti kirganda taymer pauzaga o\u2018tadi.') +
      sw('mute', S.tm.mute, 'Diqqat paytida reja eslatmalari jim', 'Namoz eslatmalari baribir keladi.') +
      sw('sound', S.tm.sound, 'Ovozli signal', 'Bo\u2018lim tugaganda qisqa ohang va tebranish.') + '</div>' +
      '<div class="card"><div class="card-h"><div class="card-t">' + ic('trophy') + 'O\u2018qish vaqti</div><span class="tiny">7 kunda ' + (wk >= 60 ? Math.floor(wk / 60) + ' soat ' : '') + (wk % 60) + ' daqiqa</span></div>' +
      '<div class="tmbars" role="img" aria-label="So\u2018nggi 7 kunda o\u2018qish vaqti, daqiqada">' + bars + '</div>' +
      '<div class="tiny mt8">Bugun ' + studyMin(ymd(new Date())) + ' daqiqa o\u2018qidingiz.</div></div>' +
      '</div></div>';
  }
  function focusHtml() {
    if (!UI.focus) return '';
    var r = S.tm.run, np = S.city ? nextPrayer(new Date()) : null, du = studyDua();
    return '<div class="focus" role="dialog" aria-label="Diqqat rejimi"><button class="iconbtn focus-x" data-a="focusoff" aria-label="Diqqat rejimidan chiqish">' + ic('x') + '</button>' +
      '<div class="focus-in"><div class="eyebrow">' + tmPhaseText() + (r && r.subj ? ' \u00b7 ' + esc(r.subj) : '') + '</div>' + tmRing('fx') +
      '<div class="row wrap tm-btns">' + tmMainBtn('') + (r ? '<button class="btn ghost" data-a="tmplus">+5 daqiqa</button>' : '') + '</div>' +
      (np ? '<div class="chip focus-np">' + ic('crescent', 'sm') + PNAME[np.key] + (np.off ? ' (ertaga)' : '') + ' \u00b7 ' + hm(np.at) + '</div>' : '') +
      (du ? '<div class="focus-dua"><div class="ar" lang="ar" dir="rtl">' + du.ar + '</div><div class="uz">' + esc(du.uz) + '</div><div class="tiny">' + esc(du.src) + '</div></div>' : '') +
      (S.tm.mute ? '<div class="tiny">Diqqat paytida reja eslatmalari jim turadi.</div>' : '') + '</div></div>';
  }

  /* --- Hafta --- */
  function viewWeek() {
    var sel = UI.weekSel || today0(), ws = weekStart(sel), td = ymd(new Date());
    var bar = [0, 1, 2, 3, 4, 5, 6].map(function (i) {
      var d = addDays(ws, i), k = ymd(d), n = prayedCount(k), cnt = tasksOn(k).length;
      var dots = ''; for (var j = 0; j < 5; j++) dots += '<i class="' + (j < n ? 'on' : '') + '"></i>';
      return '<button class="wd' + (k === ymd(sel) ? ' on' : '') + (k === td ? ' today' : '') + '" data-a="wsel" data-v="' + k + '"><span class="n">' + D.WD_SHORT[d.getDay()] + '</span><span class="d">' + d.getDate() + '</span><span class="pd">' + dots + '</span><span class="n">' + (cnt ? cnt + ' ish' : '\u00a0') + '</span></button>';
    }).join('');
    var we = addDays(ws, 6);
    var allW = [], doneW = 0, full = 0, qp = 0;
    for (var i = 0; i < 7; i++) { var k = ymd(addDays(ws, i)); var l = tasksOn(k); allW = allW.concat(l); doneW += l.filter(function (t) { return t.done; }).length; if (prayedCount(k) === 5) full++; qp += S.quran[k] || 0; }
    var selStr = ymd(sel);
    var dayList = timeline(selStr, true);
    return topBar(dateShort(ws) + ' \u2013 ' + dateShort(we), 'Mening <em>haftam</em>', '<button class="iconbtn" data-a="wnav" data-v="-7" aria-label="Oldingi hafta">' + ic('left') + '</button><button class="iconbtn" data-a="wnav" data-v="7" aria-label="Keyingi hafta">' + ic('right') + '</button>') +
      '<div class="weekbar mt16">' + bar + '</div>' +
      '<div class="grid stats mt16">' +
      '<div class="card"><div class="tiny">Ishlar</div><div class="big num">' + doneW + '<small>/ ' + allW.length + '</small></div></div>' +
      '<div class="card"><div class="tiny">5/5 namozli kunlar</div><div class="big num">' + full + '<small>/ 7</small></div></div>' +
      '<div class="card"><div class="tiny">Qur\u2019on</div><div class="big num">' + qp + '<small>sahifa</small></div></div></div>' +
      '<h2 class="sec">' + dateLong(sel) + '</h2>' + composer(selStr) + '<div class="mt12">' + (dayList || '<div class="card flat empty"><div class="sub">Bu kun uchun reja yo\u2018q.</div></div>') + '</div>';
  }

  /* --- Namoz --- */
  function viewNamoz() {
    var now = new Date(), h = hijri(now);
    var top = topBar(dateLong(now) + (h ? ' \u00b7 ' + h.text : ''), 'Namoz <em>vaqtlari</em>', cityChip());
    if (!S.city) return top + '<div class="card mt16"><p class="sub">Vaqtlarni ko\u2018rish uchun shaharni tanlang.</p><button class="btn" data-a="city">Shaharni tanlash</button></div>';
    var t = times(today0()), np = nextPrayer(now);
    var rows = D.PRAYERS.map(function (p) {
      var isNext = np && np.off === 0 && np.key === p.key, past = t[p.key] <= now && !isNext;
      var bell = p.fard ? '<button class="bell' + (S.rem[p.key] ? '' : ' off') + '" data-a="bell" data-v="' + p.key + '" aria-label="Eslatma">' + ic(S.rem[p.key] ? 'bell' : 'belloff', 'sm') + '</button>' : '<span></span>';
      return '<div class="prow' + (isNext ? ' next' : '') + (past ? ' past' : '') + '"><span>' + ic(p.key === 'sunrise' ? 'sunrise' : 'crescent') + '</span><div><div class="nm">' + p.name + '</div><div class="sub">' + (isNext ? cap1(leftText(t[p.key] - now)) + ' qoldi' : p.key === 'sunrise' ? 'Bomdod vaqti tugaydi' : '') + '</div></div><div class="tm">' + hm(t[p.key]) + '</div>' + bell + '</div>';
    }).join('');
    var befOpts = [0, 5, 10, 15, 30];
    var pauseLbl = paused() ? dateShort(parseYmd(S.pauseUntil)) + 'gacha to\u2018xtatilgan' : 'Yoqilgan';
    var platformRow = '';
    if (N.kind === 'electron') platformRow = '<div class="setting"><div><div class="lbl">Windows bilan birga ochilsin</div><div class="hint">Oyna yopilsa ham ilova pastki panelda ishlab turadi va eslatadi.</div></div><button class="switch' + (S.autostart ? ' on' : '') + '" data-a="autostart" aria-label="Avtomatik ochilish"></button></div>';
    else if (N.kind === 'android') platformRow = '<div class="setting" data-live="exact"><div><div class="lbl">Aniq vaqtda kelishi</div><div class="hint">Telefon eslatmani kechiktirmasligi uchun ruxsat kerak bo\u2018lishi mumkin.</div></div><button class="btn sm ghost" data-a="exact">Tekshirish</button></div>' +
      '<div class="setting"><div><div class="lbl">Bildirishnomalar</div><div class="hint">Eslatma kelmasa, ruxsatni shu yerdan bering.</div></div><button class="btn sm ghost" data-a="perm">Ruxsat</button></div>';
    else platformRow = '<div class="setting"><div><div class="lbl">Brauzer bildirishnomasi</div><div class="hint">Brauzerda eslatma faqat sahifa ochiq turganda keladi.</div></div><button class="btn sm ghost" data-a="perm">Ruxsat</button></div>';

    var days = '';
    for (var i = 0; i < 7; i++) {
      var d = addDays(today0(), i), tt = times(d);
      days += '<tr class="' + (i === 0 ? 'today' : '') + '"><td>' + D.WD_SHORT[d.getDay()] + ' ' + d.getDate() + '</td>' + D.PRAYERS.map(function (p) { return '<td>' + hm(tt[p.key]) + '</td>'; }).join('') + '</tr>';
    }
    var adj = D.PRAYERS.map(function (p) {
      var v = S.adj[p.key] || 0;
      return '<div class="setting"><div class="lbl">' + p.name + '</div><div class="stepper"><button class="round" data-a="adj" data-v="' + p.key + '|-1" aria-label="Kamaytirish">' + ic('minus', 'sm') + '</button><b class="num" style="width:56px;text-align:center">' + (v > 0 ? '+' : '') + v + ' daq</b><button class="round" data-a="adj" data-v="' + p.key + '|1" aria-label="Oshirish">' + ic('plus', 'sm') + '</button></div></div>';
    }).join('');

    return top + '<div class="grid two mt16" style="align-items:start"><div class="stack"><div class="ptable">' + rows + '</div>' +
      '<div class="card"><div class="card-h"><div class="card-t">' + ic('cal') + '7 kunlik jadval</div></div><div style="overflow-x:auto"><table class="days7"><tr><th></th>' + D.PRAYERS.map(function (p) { return '<th>' + p.name + '</th>'; }).join('') + '</tr>' + days + '</table></div></div></div>' +
      '<div class="stack"><div class="card"><div class="card-h"><div class="card-t">' + ic('bell') + 'Eslatmalar</div><span class="tiny">' + pauseLbl + '</span></div>' +
      '<div class="setting"><div><div class="lbl">Vaqt kirganda eslatish</div><div class="hint">Qaysi namozlar uchunligini yuqoridagi qo\u2018ng\u2018iroqchalar bilan tanlang.</div></div><button class="switch' + (S.rem.at ? ' on' : '') + '" data-a="remat" aria-label="Vaqt kirganda"></button></div>' +
      '<div style="padding:12px 0;border-bottom:1px solid var(--line)"><div class="lbl" style="font-weight:600;margin-bottom:8px">Oldindan eslatish</div><div class="seg">' + befOpts.map(function (b) { return '<button class="' + (S.rem.before === b ? 'on' : '') + '" data-a="before" data-v="' + b + '">' + (b ? b + ' daq' : 'Yo\u2018q') + '</button>'; }).join('') + '</div></div>' +
      '<div style="padding:12px 0;border-bottom:1px solid var(--line)"><div class="lbl" style="font-weight:600">Vaqtincha to\u2018xtatish</div><div class="hint tiny" style="margin:2px 0 8px">Masalan, uzrli kunlarda. Bu kunlar haftalik hisobga ham qo\u2018shilmaydi.</div><div class="seg">' +
      [['0', 'Yo\u2018q'], ['1', '1 kun'], ['3', '3 kun'], ['7', '7 kun'], ['10', '10 kun']].map(function (o) {
        var on = o[0] === '0' ? !paused() : false;
        return '<button class="' + (on ? 'on' : '') + '" data-a="pause" data-v="' + o[0] + '">' + o[1] + '</button>';
      }).join('') + '</div></div>' +
      '<div class="setting"><div><div class="lbl">Rejadagi ishlar eslatmasi</div><div class="hint">Vaqti yozilgan ishlar uchun.</div></div><button class="switch' + (S.rem.tasks ? ' on' : '') + '" data-a="remtasks" aria-label="Ish eslatmalari"></button></div>' +
      platformRow + '</div>' +
      '<div class="card"><div class="card-h"><div class="card-t">' + ic('clock') + 'Hisob usuli</div></div><div class="sub">O\u2018zbekiston rasmiy jadvaliga moslangan: tong va xufton 15,5\u00b0, asr Hanafiy mazhabi bo\u2018yicha, shom quyosh botgandan 4 daqiqa keyin. Toshkent va Andijon jadvali bilan solishtirildi.</div>' +
      '<details class="mt12"><summary class="tiny" style="cursor:pointer;font-weight:700">Daqiqani qo\u2018lda tuzatish</summary>' + adj + '</details></div></div></div>';
  }

  /* --- Duo va zikr --- */
  function viewDuo() {
    var seg = '<div class="seg mt16" style="max-width:360px"><button class="' + (UI.duoTab === 'zikr' ? 'on' : '') + '" data-a="duotab" data-v="zikr">Zikr</button><button class="' + (UI.duoTab === 'duo' ? 'on' : '') + '" data-a="duotab" data-v="duo">Duolar</button></div>';
    var top = topBar('Qalb xotirjamligi', 'Duo va <em>zikr</em>', '');
    if (UI.duoTab === 'zikr') {
      var z = dzState(), dk = dzById(z.id), tot = S.dzTotal[ymd(new Date())] || {};
      return top + seg + '<div class="grid two mt16" style="align-items:start"><div class="card" style="text-align:center"><div class="ar" style="text-align:center;font-size:30px">' + dk.ar + '</div><div style="font-weight:800;font-size:18px">' + esc(dk.tr) + '</div><div class="sub">' + esc(dk.uz) + '</div>' +
        tasbehBtn(true) + '<div class="tiny">Doiraga bosib sanang. Maqsadga yetganda telefon titraydi.</div>' +
        '<div class="row mt16" style="justify-content:center"><button class="btn sm ghost" data-a="dzreset">' + ic('refresh', 'sm') + 'Qaytadan</button><button class="btn sm ' + (z.seq ? '' : 'ghost') + '" data-a="dzseq">' + (z.seq ? ic('check', 'sm') : '') + 'Namoz tasbehi 33\u00b733\u00b734</button></div></div>' +
        '<div class="stack"><div class="card"><div class="card-h"><div class="card-t">' + ic('beads') + 'Zikrni tanlang</div><span class="tiny">Bugun jami: ' + dzTodayTotal() + '</span></div>' +
        D.DHIKR.map(function (x) {
          return '<button class="item" style="width:100%;text-align:left;' + (x.id === z.id ? 'background:var(--card-2);border-color:var(--line-2)' : '') + '" data-a="dzpick" data-v="' + x.id + '"><div class="body"><div class="ttl">' + esc(x.tr) + '</div><div class="meta">' + esc(x.uz) + '</div></div><div style="text-align:right"><div class="ar" style="font-size:18px;line-height:1.5">' + x.ar + '</div><div class="tiny">' + (tot[x.id] || 0) + ' marta \u00b7 ' + x.n + '</div></div></button>';
        }).join('') + '</div></div></div>';
    }
    var cats = ['Hammasi'];
    D.DUAS.forEach(function (x) { if (cats.indexOf(x.cat) < 0) cats.push(x.cat); });
    var list = D.DUAS.filter(function (x) { return UI.duoCat === 'Hammasi' || x.cat === UI.duoCat; });
    return top + seg + '<div class="chips mt16">' + cats.map(function (c) { return '<button class="chip' + (UI.duoCat === c ? ' on' : '') + '" data-a="duocat" data-v="' + esc(c) + '">' + esc(c) + '</button>'; }).join('') + '</div>' +
      '<div class="grid two mt16" style="align-items:start">' + list.map(function (x) {
        return '<div class="card dua-card"><div class="eyebrow">' + esc(x.cat) + '</div><div style="font-weight:800;font-size:16px;margin:4px 0 6px">' + esc(x.title) + '</div><div class="ar">' + x.ar + '</div><div class="tr">' + esc(x.tr) + '</div><div class="uz">' + esc(x.uz) + '</div><div class="src">' + ic('book', 'sm') + esc(x.src) + '</div></div>';
      }).join('') + '</div><div class="note mt16">Arabcha matn, o\u2018qilishi va ma\u2019nosini ustozingiz yoki ishonchli manba bilan bir marta solishtirib oling. O\u2018qilishi lotin harfida taxminiy berilgan.</div>';
  }

  /* --- Men --- */
  function viewMen() {
    var wd = UI.clsDay, cl = (S.classes[wd] || []);
    var clsRows = cl.map(function (c, i) {
      return '<div class="in-row"><input class="inp" type="time" value="' + esc(c.t) + '" data-f="cls" data-i="' + i + '" data-k="t" aria-label="Vaqt"><input class="inp" value="' + esc(c.s) + '" placeholder="Fan" data-f="cls" data-i="' + i + '" data-k="s" aria-label="Fan"><input class="inp" value="' + esc(c.r || '') + '" placeholder="Xona" data-f="cls" data-i="' + i + '" data-k="r" aria-label="Xona"><button class="iconbtn" data-a="clsdel" data-v="' + i + '" aria-label="O\u2018chirish">' + ic('trash', 'sm') + '</button></div>';
    }).join('');
    var exams = S.exams.slice().sort(function (a, b) { return a.date < b.date ? -1 : 1; }).map(function (e) {
      return '<div class="lesson"><div class="t" style="width:auto;min-width:70px">' + dateShort(parseYmd(e.date)) + '</div><div class="s">' + esc(e.title) + '</div><button class="iconbtn" data-a="exdel" data-v="' + e.id + '" aria-label="O\u2018chirish">' + ic('trash', 'sm') + '</button></div>';
    }).join('');
    var themes = [['gul', 'Gul', 'linear-gradient(135deg,#5a1049,#c2368c)'], ['tong', 'Tong', 'linear-gradient(135deg,#fdf6f3,#f6c9dc)'], ['tun', 'Tun', 'linear-gradient(135deg,#1b111c,#4a2443)']];
    return topBar('Sozlamalar', 'Men', '') +
      '<div class="grid two mt16" style="align-items:start"><div class="stack">' +
      '<div class="card"><div class="field"><label>ISMINGIZ</label><input class="inp" data-f="name" value="' + esc(S.name) + '" placeholder="Masalan: Muslima"></div>' +
      '<div class="setting"><div><div class="lbl">Shahar</div><div class="hint">Namoz vaqtlari shunga qarab hisoblanadi</div></div><button class="chip" data-a="city">' + ic('pin', 'sm') + esc(S.city ? S.city.name : 'Tanlash') + '</button></div></div>' +
      '<div class="card"><div class="card-t" style="margin-bottom:12px">' + ic('sparkle') + 'Ko\u2018rinish</div><div class="swatches">' + themes.map(function (t) {
        return '<button class="sw card flat' + (S.theme === t[0] ? ' on' : '') + '" data-a="theme" data-v="' + t[0] + '"><div class="pv" style="background:' + t[2] + '"></div>' + t[1] + '</button>';
      }).join('') + '</div></div>' +
      '<div class="card"><div class="card-t" style="margin-bottom:6px">' + ic('heart') + 'Kunlik maqsadlar</div>' +
      '<div class="setting"><div class="lbl">Suv, stakan</div><div class="stepper"><button class="round" data-a="goal" data-v="water|-1">' + ic('minus', 'sm') + '</button><b class="num">' + S.waterGoal + '</b><button class="round" data-a="goal" data-v="water|1">' + ic('plus', 'sm') + '</button></div></div>' +
      '<div class="setting"><div class="lbl">Qur\u2019on, sahifa</div><div class="stepper"><button class="round" data-a="goal" data-v="quran|-1">' + ic('minus', 'sm') + '</button><b class="num">' + S.quranGoal + '</b><button class="round" data-a="goal" data-v="quran|1">' + ic('plus', 'sm') + '</button></div></div></div>' +
      '</div><div class="stack">' +
      '<div class="card" id="classes"><div class="card-t" style="margin-bottom:12px">' + ic('cap') + 'Dars jadvali</div><div class="seg" style="margin-bottom:12px">' + [1, 2, 3, 4, 5, 6].map(function (d) { return '<button class="' + (wd === d ? 'on' : '') + '" data-a="clsday" data-v="' + d + '">' + D.WD_SHORT[d] + '</button>'; }).join('') + '</div>' +
      (clsRows || '<div class="sub" style="margin-bottom:12px">' + D.WEEKDAYS[wd] + ' uchun dars yo\u2018q.</div>') + '<button class="btn sm ghost" data-a="clsadd">' + ic('plus', 'sm') + 'Dars qo\u2018shish</button></div>' +
      '<div class="card" id="exams"><div class="card-t" style="margin-bottom:12px">' + ic('trophy') + 'Imtihonlar</div>' + exams +
      '<form class="row mt12 wrap" data-f="exam"><input class="inp" name="title" placeholder="Fan nomi" style="flex:2;min-width:140px"><input class="inp" type="date" name="date" style="flex:1;min-width:140px"><button class="btn sm">' + ic('plus', 'sm') + 'Qo\u2018shish</button></form></div>' +
      '<div class="card"><div class="card-t" style="margin-bottom:6px">' + ic('copy') + 'Ma\u2019lumotlar</div><div class="tiny" style="margin-bottom:12px">Hammasi faqat shu qurilmada saqlanadi. Boshqa qurilmaga o\u2018tkazish uchun nusxa olib, u yerda tiklang.</div>' +
      '<div class="row wrap"><button class="btn sm ghost" data-a="export">Nusxa olish</button><button class="btn sm ghost" data-a="import">Tiklash</button>' + (S.tasks.length ? '' : '<button class="btn sm ghost" data-a="sample">Namuna</button>') + '<button class="btn sm ghost" data-a="wipe" style="color:#ff7a95">Hammasini o\u2018chirish</button></div></div>' +
      menUpdCard() +
      '<div class="card"><details class="terms"><summary>Ogohlantirish</summary>' + termsHtml() + '</details></div>' +
      '<div class="tiny" style="text-align:center;padding:8px">MIZAN ' + esc(VER) + ' \u00b7 Faith. Life. Balance.<br>Muallif: ' + AUTHOR + ' \u00b7 shrift: Manrope, Fraunces, Amiri (OFL)</div>' +
      '</div></div>';
  }

  function menUpdCard() {
    var u = S.upd, st = hasUpdate() ? 'Yangi versiya bor: ' + esc(u.v) : u.at ? 'So\u2018nggi tekshiruv: ' + dateShort(new Date(u.at)) + ', ' + hm(new Date(u.at)) : 'Hali tekshirilmagan';
    return '<div class="card"><div class="card-t" style="margin-bottom:6px">' + ic('refresh') + 'Yangilanishlar</div>' +
      '<div class="setting"><div><div class="lbl">Sizdagi versiya: ' + esc(VER) + '</div><div class="hint">' + st + '</div></div>' + (hasUpdate() ? '<button class="btn grad sm" data-a="upddl">' + ic('download', 'sm') + 'Yuklab olish</button>' : '<button class="btn sm ghost" data-a="updnow">Tekshirish</button>') + '</div>' +
      '<div class="setting"><div><div class="lbl">Yangi versiyani o\u2018zi tekshirsin</div><div class="hint">MIZAN\u2019ning GitHub sahifasidan, 6 soatda bir marta.</div></div><button class="switch' + (u.on ? ' on' : '') + '" data-a="updon" aria-label="Yangi versiyani tekshirish"></button></div>' +
      '<div class="setting"><div><div class="lbl">Anonim statistika</div><div class="hint">Nechta odam foydalanayotganini bilish uchun kuniga bir marta: tasodifiy raqam, versiya, tizim nomi va vaqt mintaqasi. Ism, reja va shahar yuborilmaydi.</div></div><button class="switch' + (S.stat.off ? '' : ' on') + '" data-a="staton" aria-label="Anonim statistika"></button></div></div>';
  }

  /* ---------------- sheet ---------------- */
  function sheetHtml() {
    var s = UI.sheet; if (!s) return '';
    var inner = '';
    if (s.type === 'onboard') {
      inner = '<div class="ob-hero"><div class="ob-ar" lang="ar" dir="rtl">\u0645\u0650\u064a\u0632\u064e\u0627\u0646</div><div class="ob-name">MIZAN</div><div class="ob-tag">BALANCE YOUR LIFE</div></div>' +
        '<h3>Assalomu alaykum!</h3><p class="sub" style="margin-top:-6px">MIZAN ibodat, o\u2018qish va kundalik hayotingizni muvozanatda tutishga yordam beradi: kun rejasi, namoz vaqtlari va zikr bir joyda. Ikki narsani kiritsangiz bo\u2018ldi.</p>' +
        '<div class="field"><label>ISMINGIZ</label><input class="inp" id="ob-name" placeholder="Masalan: Muslima" value="' + esc(S.name) + '"></div>' +
        '<div class="field"><label>SHAHRINGIZ</label><select class="inp" id="ob-city">' + D.CITIES.map(function (c, i) { return '<option value="' + i + '"' + (S.city && S.city.name === c.name ? ' selected' : (!S.city && c.name === 'Toshkent' ? ' selected' : '')) + '>' + esc(c.name) + '</option>'; }).join('') + '</select></div>' +
        '<details class="terms mt8"><summary>Ogohlantirish</summary>' + termsHtml() + '</details>' +
        '<p class="tiny terms-note">\u201cBoshlash\u201d tugmasini bosib, ogohlantirish bilan tanishganingizni va ilovadan o\u2018z mas\u2019uliyatingiz ostida foydalanishga rozi ekaningizni bildirasiz.</p>' +
        '<button class="btn grad block mt8" data-a="obsave">Boshlash</button>';
    } else if (s.type === 'terms') {
      inner = '<h3>Ogohlantirish</h3>' + (S.agreed ? '<p class="sub" style="margin-top:-6px">Ogohlantirish yangilandi: internetdan foydalanish haqida band qo\u2018shildi.</p>' : '') + termsHtml() + '<button class="btn grad block mt8" data-a="termsok">Roziman</button>';
    } else if (s.type === 'city') {
      inner = '<h3>Shaharni tanlang</h3><div class="chips wrap" style="flex-wrap:wrap">' + D.CITIES.map(function (c, i) { return '<button class="chip' + (S.city && S.city.name === c.name ? ' on' : '') + '" data-a="cityset" data-v="' + i + '">' + esc(c.name) + '</button>'; }).join('') + '</div>' +
        '<details class="mt16"><summary class="tiny" style="cursor:pointer;font-weight:700">Ro\u2018yxatda yo\u2018q joy (koordinata bilan)</summary><div class="row mt12 wrap"><input class="inp" id="cc-name" placeholder="Nomi" style="flex:2;min-width:120px"><input class="inp" id="cc-lat" placeholder="Kenglik, 40.78" inputmode="decimal" style="flex:1;min-width:110px"><input class="inp" id="cc-lng" placeholder="Uzunlik, 72.34" inputmode="decimal" style="flex:1;min-width:110px"></div><button class="btn sm mt12" data-a="citycustom">Saqlash</button></details>';
    } else if (s.type === 'edit') {
      var t = S.tasks.filter(function (x) { return x.id === s.id; })[0];
      if (!t) { UI.sheet = null; return ''; }
      inner = '<h3>Ishni tahrirlash</h3><div class="field"><label>NOMI</label><input class="inp" id="ed-title" value="' + esc(t.title) + '"></div>' +
        '<div class="row"><div class="field" style="flex:1"><label>SANA</label><input class="inp" type="date" id="ed-date" value="' + t.date + '"></div><div class="field" style="flex:1"><label>VAQT</label><input class="inp" type="time" id="ed-time" value="' + (t.time || '') + '"></div></div>' +
        '<div class="field"><label>TURI</label><div class="chips" style="flex-wrap:wrap">' + Object.keys(D.CATEGORIES).map(function (k) { return '<button class="chip' + (t.cat === k ? ' on' : '') + '" data-a="edcat" data-v="' + k + '">' + catDot(k) + '</button>'; }).join('') + '</div></div>' +
        '<div class="row wrap mt8"><button class="btn" data-a="edsave">Saqlash</button><button class="btn ghost" data-a="edtomorrow">Ertaga</button><button class="btn ghost" data-a="eddel" style="color:#ff7a95">' + ic('trash', 'sm') + 'O\u2018chirish</button></div>';
    } else if (s.type === 'export') {
      inner = '<h3>Nusxa</h3><p class="sub">Bu matnni saqlab qo\u2018ying yoki boshqa qurilmadagi MIZAN\u2019ga \u201cTiklash\u201d orqali qo\u2018ying.</p><textarea class="inp" id="ex-text" readonly>' + esc(JSON.stringify(S)) + '</textarea><div class="row mt12"><button class="btn" data-a="excopy">' + ic('copy', 'sm') + 'Nusxalash</button><button class="btn ghost" data-a="close">Yopish</button></div>';
    } else if (s.type === 'import') {
      inner = '<h3>Tiklash</h3><p class="sub">Oldin olingan nusxani shu yerga qo\u2018ying. Hozirgi ma\u2019lumotlar uning o\u2018rniga almashadi.</p><textarea class="inp" id="im-text" placeholder="{&quot;v&quot;:1, ...}"></textarea><div class="row mt12"><button class="btn" data-a="imdo">Tiklash</button><button class="btn ghost" data-a="close">Bekor qilish</button></div>';
    } else if (s.type === 'wipe') {
      inner = '<h3>Hammasini o\u2018chiraymi?</h3><p class="sub">Rejalar, namoz belgilari, zikr hisobi va sozlamalar shu qurilmadan o\u2018chadi. Buni qaytarib bo\u2018lmaydi.</p><div class="row mt12"><button class="btn danger" data-a="wipedo">Ha, o\u2018chirish</button><button class="btn ghost" data-a="close">Yo\u2018q</button></div>';
    }
    return '<div class="scrim" data-a="scrim"><div class="sheet" role="dialog" aria-modal="true"><div class="grab"></div>' + inner + '</div></div>';
  }

  /* ---------------- render ---------------- */
  var root = document.getElementById('app');
  var toastEl = null, toastTimer = null;
  function render() {
    document.documentElement.setAttribute('data-theme', S.theme);
    var meta = document.querySelector('meta[name="theme-color"]');
    var barColor = S.theme === 'tong' ? '#fbf3f1' : S.theme === 'tun' ? '#150d16' : '#3a0b31';
    if (meta) meta.setAttribute('content', barColor);
    if (UI.barColor !== barColor) { UI.barColor = barColor; N.setBars(barColor, S.theme === 'tong'); }
    var y = window.scrollY;
    var body = UI.view === 'week' ? viewWeek() : UI.view === 'namoz' ? viewNamoz() : UI.view === 'duo' ? viewDuo() : UI.view === 'taymer' ? viewTimer() : UI.view === 'men' ? viewMen() : viewToday();
    var active = document.activeElement, keep = active && active.getAttribute && active.getAttribute('data-f') === 'name' ? active.selectionStart : null;
    root.innerHTML = shell(body) + sheetHtml() + focusHtml();
    document.body.classList.toggle('focusing', !!UI.focus);
    if (UI.keepScroll) window.scrollTo(0, y);
    UI.keepScroll = false;
    if (keep != null) { var n = root.querySelector('[data-f="name"]'); if (n) { n.focus(); try { n.setSelectionRange(keep, keep); } catch (e) { /* */ } } }
  }
  function rerender() { UI.keepScroll = true; render(); }

  function toast(msg, undo) {
    if (toastEl) toastEl.remove();
    clearTimeout(toastTimer);
    toastEl = document.createElement('div');
    toastEl.className = 'toast';
    toastEl.innerHTML = '<span>' + esc(msg) + '</span>' + (undo ? '<button>Qaytarish</button>' : '');
    if (undo) toastEl.querySelector('button').onclick = function () { undo(); toastEl.remove(); toastEl = null; };
    document.body.appendChild(toastEl);
    toastTimer = setTimeout(function () { if (toastEl) { toastEl.remove(); toastEl = null; } }, undo ? 6000 : 3000);
  }
  function banner(title, body) {
    var b = document.createElement('div');
    b.className = 'banner';
    b.innerHTML = '<div class="moon" style="width:42px;height:42px;background:rgba(127,127,127,.15);border:0">' + ic('crescent') + '</div><div style="flex:1"><b>' + esc(title) + '</b><span style="font-size:13px;opacity:.8">' + esc(body) + '</span></div><button aria-label="Yopish">' + ic('x', 'sm') + '</button>';
    b.querySelector('button').onclick = function () { b.remove(); };
    document.body.appendChild(b);
    setTimeout(function () { b.remove(); }, 12000);
  }

  /* ---------------- amallar ---------------- */
  function tapDhikr() {
    var z = dzState(), dk = dzById(z.id), td = ymd(new Date());
    z.count++;
    S.dzTotal[td] = S.dzTotal[td] || {};
    S.dzTotal[td][z.id] = (S.dzTotal[td][z.id] || 0) + 1;
    if (z.count === dk.n) {
      N.vibrate(220);
      if (z.seq && z.seqIdx < 2) { z.seqIdx++; z.id = D.AFTER_PRAYER[z.seqIdx]; z.count = 0; toast(dk.tr + ' \u2713 Endi: ' + dzById(z.id).tr); }
      else toast(dk.tr + ': ' + dk.n + ' marta \u2713');
    } else N.vibrate(12);
    save();
    // tezkor yangilash: butun sahifani qayta chizmasdan
    var btns = root.querySelectorAll('.tasbeh');
    if (z.count === 0 || z.count === dk.n) { rerender(); return; }
    btns.forEach(function (b) { b.style.setProperty('--p', Math.min(100, z.count / dk.n * 100).toFixed(1)); var nb = b.querySelector('b'); if (nb) nb.textContent = z.count; });
  }

  function act(a, v, el) {
    var td = ymd(new Date());
    switch (a) {
      case 'go': UI.view = v; UI.sheet = null; render(); window.scrollTo(0, 0);
        if (el && el.getAttribute('data-scroll')) { var id = el.getAttribute('data-scroll'); setTimeout(function () { var x = document.getElementById(id); if (x) x.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 50); }
        return;
      case 'city': UI.sheet = { type: 'city' }; break;
      case 'cityset': S.city = D.CITIES[+v]; tCache = {}; UI.sheet = null; save(); syncReminders(); toast(S.city.name + ' tanlandi'); break;
      case 'citycustom': {
        var nm = (document.getElementById('cc-name').value || '').trim() || 'Mening joyim';
        var la = parseFloat((document.getElementById('cc-lat').value || '').replace(',', '.')), lo = parseFloat((document.getElementById('cc-lng').value || '').replace(',', '.'));
        if (!(la > -66 && la < 66 && lo > -180 && lo < 180)) { toast('Koordinatalarni tekshiring'); return; }
        S.city = { name: nm, lat: la, lng: lo, tz: 5 }; tCache = {}; UI.sheet = null; save(); syncReminders(); break;
      }
      case 'obsave': {
        S.name = (document.getElementById('ob-name').value || '').trim(); S.agreed = Date.now(); S.termsV = TERMS_V;
        S.city = D.CITIES[+document.getElementById('ob-city').value]; tCache = {};
        UI.sheet = null; save();
        N.requestPermission().then(function () { syncReminders(); });
        break;
      }
      case 'pray': {
        var p = v.split('|'); S.prayed[p[0]] = S.prayed[p[0]] || {};
        S.prayed[p[0]][p[1]] = !S.prayed[p[0]][p[1]];
        if (S.prayed[p[0]][p[1]]) { N.vibrate(30); if (prayedCount(p[0]) === 5) toast('Bugungi 5 vaqt namoz \u2713 Alloh qabul qilsin'); }
        save(); rerender(); return;
      }
      case 'done': { var t = S.tasks.filter(function (x) { return x.id === v; })[0]; if (t) { t.done = !t.done; if (t.done) N.vibrate(20); save(); syncReminders(); } rerender(); return; }
      case 'edit': UI.sheet = { type: 'edit', id: v }; break;
      case 'edcat': { var t2 = S.tasks.filter(function (x) { return x.id === UI.sheet.id; })[0]; if (t2) { t2.cat = v; save(); } rerender(); return; }
      case 'edsave': {
        var t3 = S.tasks.filter(function (x) { return x.id === UI.sheet.id; })[0];
        if (t3) { t3.title = document.getElementById('ed-title').value.trim() || t3.title; t3.date = document.getElementById('ed-date').value || t3.date; var tm = document.getElementById('ed-time').value; t3.time = tm || null; if (tm) t3.part = null; save(); syncReminders(); }
        UI.sheet = null; break;
      }
      case 'edtomorrow': { var t4 = S.tasks.filter(function (x) { return x.id === UI.sheet.id; })[0]; if (t4) { t4.date = ymd(addDays(parseYmd(t4.date) < today0() ? today0() : parseYmd(t4.date), 1)); save(); syncReminders(); toast('Ertaga ko\u2018chirildi'); } UI.sheet = null; break; }
      case 'eddel': {
        var idx = -1; S.tasks.forEach(function (x, i) { if (x.id === UI.sheet.id) idx = i; });
        if (idx >= 0) { var removed = S.tasks.splice(idx, 1)[0]; save(); syncReminders(); toast('O\u2018chirildi', function () { S.tasks.push(removed); save(); syncReminders(); render(); }); }
        UI.sheet = null; break;
      }
      case 'quick': addFromText(v, el && el.getAttribute('data-date') ? parseYmd(el.getAttribute('data-date')) : today0()); rerender(); return;
      case 'moveold': {
        var moved = []; S.tasks.forEach(function (x) { if (!x.done && x.date < td) { moved.push([x.id, x.date]); x.date = td; } });
        save(); syncReminders();
        toast(moved.length + ' ta ish bugunga ko\u2018chdi', function () { moved.forEach(function (m) { S.tasks.forEach(function (x) { if (x.id === m[0]) x.date = m[1]; }); }); save(); syncReminders(); rerender(); });
        rerender(); return;
      }
      case 'hidenudge': S.hideNudge = td; save(); rerender(); return;
      case 'tap': tapDhikr(); return;
      case 'dzpick': S.dz.id = v; S.dz.count = 0; S.dz.seq = false; save(); if (UI.view !== 'duo' && UI.view !== 'today') UI.view = 'duo'; rerender(); return;
      case 'dzreset': S.dz.count = 0; if (S.dz.seq) { S.dz.seqIdx = 0; S.dz.id = D.AFTER_PRAYER[0]; } save(); rerender(); return;
      case 'dzseq': S.dz.seq = !S.dz.seq; S.dz.seqIdx = 0; S.dz.count = 0; if (S.dz.seq) S.dz.id = D.AFTER_PRAYER[0]; save(); rerender(); return;
      case 'duanext': S.duaShift++; save(); syncWidget(); rerender(); return;
      case 'duotab': UI.duoTab = v; break;
      case 'duocat': UI.duoCat = v; rerender(); return;
      case 'quran': S.quran[td] = Math.max(0, (S.quran[td] || 0) + (+v)); save(); if (+v > 0 && S.quran[td] === S.quranGoal) toast('Bugungi Qur\u2019on maqsadi bajarildi \u2713'); rerender(); return;
      case 'water': S.water[td] = Math.max(0, (S.water[td] || 0) + (+v)); save(); rerender(); return;
      case 'wsel': UI.weekSel = parseYmd(v); rerender(); return;
      case 'wnav': UI.weekSel = addDays(UI.weekSel || today0(), +v); rerender(); return;
      case 'bell': S.rem[v] = !S.rem[v]; save(); syncReminders(); rerender(); return;
      case 'remat': S.rem.at = !S.rem.at; save(); syncReminders(); rerender(); return;
      case 'remtasks': S.rem.tasks = !S.rem.tasks; save(); syncReminders(); rerender(); return;
      case 'before': S.rem.before = +v; save(); syncReminders(); rerender(); return;
      case 'pause': {
        if (v === '0') S.pauseUntil = null; else S.pauseUntil = ymd(addDays(today0(), +v - 1));
        save(); syncReminders(); toast(v === '0' ? 'Eslatmalar qayta yoqildi' : 'Eslatmalar ' + v + ' kunga to\u2018xtatildi'); rerender(); return;
      }
      case 'adj': { var q = v.split('|'); S.adj[q[0]] = Math.max(-30, Math.min(30, (S.adj[q[0]] || 0) + (+q[1]))); tCache = {}; save(); syncReminders(); rerender(); return; }
      case 'perm': N.requestPermission().then(function (r) { toast(r === 'granted' ? 'Ruxsat berildi' : 'Ruxsat berilmadi. Telefon sozlamalaridan yoqishingiz mumkin'); syncReminders(); }); return;
      case 'exact': N.exactAlarm().then(function (r) { if (r === 'granted') toast('Hammasi joyida: eslatmalar aniq vaqtda keladi'); else N.openExactAlarm(); }); return;
      case 'autostart': S.autostart = !S.autostart; save(); N.setAutostart(S.autostart); rerender(); return;
      case 'theme': S.theme = v; save(); syncWidget(); rerender(); return;
      case 'goal': { var g = v.split('|'); if (g[0] === 'water') S.waterGoal = Math.max(1, Math.min(20, S.waterGoal + (+g[1]))); else S.quranGoal = Math.max(1, Math.min(40, S.quranGoal + (+g[1]))); save(); rerender(); return; }
      case 'clsday': UI.clsDay = +v; rerender(); return;
      case 'clsadd': S.classes[UI.clsDay] = S.classes[UI.clsDay] || []; S.classes[UI.clsDay].push({ t: '08:30', s: '', r: '' }); save(); rerender(); return;
      case 'clsdel': S.classes[UI.clsDay].splice(+v, 1); save(); rerender(); return;
      case 'exdel': S.exams = S.exams.filter(function (e) { return e.id !== v; }); save(); rerender(); return;
      case 'export': UI.sheet = { type: 'export' }; break;
      case 'excopy': N.copy(JSON.stringify(S)).then(function (ok) { if (ok) toast('Nusxa olindi'); else { var ta = document.getElementById('ex-text'); ta.select(); toast('Belgilandi: endi nusxalang'); } }); return;
      case 'import': UI.sheet = { type: 'import' }; break;
      case 'imdo': {
        try { var obj = JSON.parse(document.getElementById('im-text').value); if (!obj || obj.v !== 1) throw 0; S = fill(obj); S.tm.run = null; tCache = {}; save(); syncReminders(); UI.sheet = null; toast('Tiklandi'); }
        catch (e) { toast('Bu MIZAN nusxasiga o\u2018xshamaydi'); return; }
        break;
      }
      case 'wipe': UI.sheet = { type: 'wipe' }; break;
      case 'wipedo': S = defaults(); save(); syncReminders(); UI.sheet = { type: 'onboard' }; UI.view = 'today'; break;
      case 'sample': sample(); toast('Namuna qo\u2018shildi. Xohlagan vaqtda o\u2018chirasiz'); break;
      case 'close': UI.sheet = null; break;
      case 'termsok': S.agreed = Date.now(); S.termsV = TERMS_V; UI.sheet = null; save(); setTimeout(ping, 1500); break;
      case 'tmstart': primeAudio(); tmStart(); break;
      case 'tmpause': tmPause(); break;
      case 'tmstop': tmStop(); if (UI.focus) focusOff(); toast('Taymer to\u2018xtatildi. Bugun ' + studyMin(td) + ' daqiqa o\u2018qidingiz'); break;
      case 'tmplus': tmPlus5(); break;
      case 'tmskip': tmSkip(); break;
      case 'tmsubj': S.tm.subj = v || ''; if (S.tm.run) S.tm.run.subj = S.tm.subj; save(); break;
      case 'tmpreset': case 'tmset': {
        var q = String(v).split('|');
        if (a === 'tmpreset') { S.tm.fm = +q[0]; S.tm.bm = +q[1]; }
        else if (q[0] === 'fm') S.tm.fm = Math.max(5, Math.min(180, S.tm.fm + (+q[1] > 0 ? 5 : -5)));
        else S.tm.bm = Math.max(1, Math.min(60, S.tm.bm + (+q[1] > 0 ? 1 : -1)));
        if (tmFresh()) S.tm.run.left = S.tm.run.dur = S.tm.fm * 60000;
        save(); break;
      }
      case 'tmopt': S.tm[v] = !S.tm[v]; if (v === 'pray' && S.tm.run && S.tm.run.end && S.tm.run.phase === 'f') S.tm.run.np = tmPrayAt(Date.now()); save(); syncReminders(); break;
      case 'focus': primeAudio(); if (!S.tm.run) tmStart(); focusOn(); break;
      case 'focusoff': focusOff(); break;
      case 'upddl': if (!N.openUrl(updUrl())) toast('Havolani ochib bo\u2018lmadi'); return;
      case 'updlater': S.upd.hideV = S.upd.v; S.upd.hideUntil = Date.now() + 3 * 864e5; save(); toast('3 kundan keyin yana eslataman'); break;
      case 'updnow': toast('Tekshirilmoqda'); checkUpdate(true).then(function (ok) { toast(ok === false ? 'Internetga ulanib bo\u2018lmadi' : hasUpdate() ? 'Yangi versiya bor: MIZAN ' + S.upd.v : 'Sizda eng so\u2018nggi versiya'); }); return;
      case 'updon': S.upd.on = !S.upd.on; save(); break;
      case 'staton': S.stat.off = !S.stat.off; save(); if (!S.stat.off) ping(); break;
      case 'scrim': if (el === event_target && UI.sheet && UI.sheet.type !== 'onboard' && UI.sheet.type !== 'terms') { UI.sheet = null; } else return; break;
      default: return;
    }
    rerender();
  }
  var event_target = null;

  function sample() {
    var td = ymd(new Date()), tm = ymd(addDays(today0(), 1));
    var add = function (title, date, time, cat, part) { S.tasks.push({ id: uid(), title: title, date: date, time: time, part: part || null, dur: null, cat: cat, done: false, created: Date.now(), sample: true }); };
    add('Matematika: uy vazifa', td, '16:00', 'oqish');
    add('Qur\u2019on o\u2018qish', td, null, 'ibodat', 'kechqurun');
    add('Onamga kechki ovqatda yordam', td, '18:00', 'oila');
    add('Kutubxonaga kitob qaytarish', tm, '11:00', 'oqish');
    add('Dugonam bilan bog\u2018da sayr', tm, null, 'ozim', 'kunduzi');
    if (!Object.keys(S.classes).length) {
      S.classes = { 1: [{ t: '08:30', s: 'Matematika', r: '204' }, { t: '10:10', s: 'Ingliz tili', r: '311' }], 2: [{ t: '08:30', s: 'Fizika', r: '105' }], 3: [{ t: '09:00', s: 'Tarix', r: '210' }], 4: [{ t: '08:30', s: 'Matematika', r: '204' }], 5: [{ t: '08:30', s: 'Kimyo', r: '102' }] };
    }
    if (!S.exams.length) S.exams.push({ id: uid(), title: 'Matematika yakuniy imtihoni', date: ymd(addDays(today0(), 12)) });
    S.sampleShown = true; save(); syncReminders();
  }

  /* hodisalar */
  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-a]');
    if (!el) return;
    event_target = e.target;
    act(el.getAttribute('data-a'), el.getAttribute('data-v'), el);
  });
  document.addEventListener('submit', function (e) {
    var f = e.target, kind = f.getAttribute('data-f');
    e.preventDefault();
    if (kind === 'compose') {
      var inp = f.querySelector('input'), txt = inp.value.trim();
      if (!txt) return;
      addFromText(txt, parseYmd(f.getAttribute('data-date')));
      inp.value = ''; rerender();
      var ni = root.querySelector('form[data-f="compose"] input'); if (ni && window.matchMedia('(min-width: 900px)').matches) ni.focus();
    } else if (kind === 'exam') {
      var ti = f.title.value.trim(), dt = f.date.value;
      if (!ti || !dt) { toast('Fan nomi va sanasini kiriting'); return; }
      S.exams.push({ id: uid(), title: ti, date: dt }); save(); rerender();
    }
  });
  document.addEventListener('input', function (e) {
    var f = e.target.getAttribute('data-f');
    if (f === 'name') { S.name = e.target.value; save(); }
    if (f === 'cls') {
      var i = +e.target.getAttribute('data-i'), k = e.target.getAttribute('data-k');
      if (S.classes[UI.clsDay] && S.classes[UI.clsDay][i]) { S.classes[UI.clsDay][i][k] = e.target.value; save(); }
    }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && UI.sheet) { UI.sheet = null; rerender(); return; }
    if (e.key === 'Escape' && UI.focus) { focusOff(); rerender(); return; }
    if (e.key === ' ' && UI.focus && !/INPUT|TEXTAREA|SELECT|BUTTON/.test(document.activeElement.tagName)) { e.preventDefault(); primeAudio(); if (S.tm.run && S.tm.run.end) tmPause(); else tmStart(); rerender(); return; }
    if (e.key === ' ' && UI.view === 'duo' && UI.duoTab === 'zikr' && !/INPUT|TEXTAREA|SELECT|BUTTON/.test(document.activeElement.tagName)) { e.preventDefault(); tapDhikr(); }
  });

  /* jonli yangilash: keyingi namozgacha qolgan vaqt va ilova ichidagi eslatma */
  function tick() {
    var now = new Date();
    var np = nextPrayer(now);
    var el = root.querySelector('[data-live="np-left"]');
    if (el && np) el.innerHTML = cap1(leftText(np.at - now)) + ' <b>qoldi</b>';
    var et = root.querySelector('[data-live="np-time"]');
    if (et && np && et.textContent !== hm(np.at)) rerender();
    lastList.forEach(function (n) {
      var d = now - n.at;
      if (n.kind === 'at' && d >= 0 && d < 90000 && !UI.shown[n.id]) { UI.shown[n.id] = 1; banner(n.title, n.body); N.vibrate(300); }
    });
    if (UI.lastDay !== ymd(now)) { UI.lastDay = ymd(now); syncReminders(); rerender(); }
    ping(); checkUpdate(false);
  }

  /* ishga tushirish */
  function start() {
    N.setup();
    if (!S.city || !localStorage.getItem(KEY)) UI.sheet = { type: 'onboard' };
    else if (!S.agreed || (S.termsV || 0) < TERMS_V) UI.sheet = { type: 'terms' };
    UI.lastDay = ymd(new Date());
    render();
    if (S.city) syncReminders();
    if (N.kind === 'electron') N.getAutostart().then(function (on) { if (on != null && !!on !== !!S.autostart) { S.autostart = !!on; save(); } });
    setInterval(tick, 15000);
    setInterval(tmLoop, 1000);
    setTimeout(function () { ping(); checkUpdate(false); }, 4000);
    function openFromWidget() {
      N.takeLaunchView().then(function (v) {
        if ((v !== 'namoz' && v !== 'duo') || !S.city) return;
        if (UI.sheet && UI.sheet.type !== 'onboard' && UI.sheet.type !== 'terms') UI.sheet = null;
        UI.view = v; if (v === 'duo') UI.duoTab = 'duo';
        render(); window.scrollTo(0, 0);
      });
    }
    openFromWidget();
    window.addEventListener('kunim-launch', openFromWidget);
    N.onBack(function () {
      if (UI.focus && !UI.sheet) { focusOff(); rerender(); return true; }
      if (UI.sheet) { if ((UI.sheet.type === 'onboard' && !S.city) || UI.sheet.type === 'terms') return false; UI.sheet = null; rerender(); return true; }
      if (UI.view !== 'today') { UI.view = 'today'; render(); window.scrollTo(0, 0); return true; }
      return false;
    });
    document.addEventListener('visibilitychange', function () { if (!document.hidden) { tmStep(); tick(); syncReminders(); rerender(); if (UI.focus) lockScreen(true); } });
  }

  // Android'da localStorage tozalangan bo'lsa, zaxiradan tiklash
  if (!load() && N.kind === 'android') {
    N.getPref('kunim.backup').then(function (b) {
      if (b) { try { var o = JSON.parse(b); if (o && o.v === 1) { S = fill(o); save(); } } catch (e) { /* */ } }
      start();
    });
  } else start();

  window.__kunim = { S: function () { return S; }, act: act, sample: sample, render: render };
})();
