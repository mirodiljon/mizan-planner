/* MIZAN: telefon va kompyuter imkoniyatlari (eslatma, tebranish, vidjet). Brauzerda ham ishlaydi. */
(function (g) {
  'use strict';
  var N = { kind: 'web' };
  var cap = g.Capacitor && typeof g.Capacitor.isNativePlatform === 'function' && g.Capacitor.isNativePlatform();
  if (g.kunimNative) N.kind = 'electron';
  else if (cap) N.kind = 'android';

  var LN = null, Prefs = null, Hap = null, Widget = null, App = null;
  if (N.kind === 'android') {
    var rp = (g.capacitorExports && g.capacitorExports.registerPlugin) || (g.Capacitor && g.Capacitor.registerPlugin);
    if (rp) {
      LN = rp('LocalNotifications'); Prefs = rp('Preferences'); Hap = rp('Haptics'); Widget = rp('KunimWidget'); App = rp('App');
    }
  }

  var webTimers = [];
  var safe = function (p) { return Promise.resolve(p).catch(function () { return null; }); };

  N.permission = function () {
    if (N.kind === 'electron') return Promise.resolve('granted');
    if (N.kind === 'android' && LN) return safe(LN.checkPermissions()).then(function (r) { return r ? r.display : 'prompt'; });
    if (!('Notification' in g)) return Promise.resolve('denied');
    try { return Promise.resolve(g.Notification.permission === 'default' ? 'prompt' : g.Notification.permission); } catch (e) { return Promise.resolve('denied'); }
  };
  N.requestPermission = function () {
    if (N.kind === 'electron') return Promise.resolve('granted');
    if (N.kind === 'android' && LN) return safe(LN.requestPermissions()).then(function (r) { return r ? r.display : 'denied'; });
    if (!('Notification' in g)) return Promise.resolve('denied');
    try { return safe(g.Notification.requestPermission()).then(function (r) { return r || 'denied'; }); } catch (e) { return Promise.resolve('denied'); }
  };

  N.setup = function () {
    if (N.kind === 'android' && LN) {
      return safe(LN.createChannel({ id: 'namoz', name: 'Namoz vaqtlari', description: 'Namoz vaqti kirganda va oldindan eslatma', importance: 5, visibility: 1, vibration: true, lights: true, lightColor: '#FF7EB9' }))
        .then(function () { return safe(LN.createChannel({ id: 'reja', name: 'Reja eslatmalari', description: 'Ishlar vaqti', importance: 4, visibility: 1, vibration: true })); });
    }
    return Promise.resolve();
  };

  /* list: [{id, at: Date, title, body, channel}] */
  N.schedule = function (list) {
    if (N.kind === 'electron') {
      try { g.kunimNative.schedule(list.map(function (n) { return { id: n.id, at: n.at.getTime(), title: n.title, body: n.body }; })); } catch (e) { /* */ }
      return Promise.resolve();
    }
    if (N.kind === 'android' && LN) {
      return safe(LN.getPending()).then(function (p) {
        var ids = (p && p.notifications || []).map(function (n) { return { id: n.id }; });
        return ids.length ? safe(LN.cancel({ notifications: ids })) : null;
      }).then(function () {
        if (!list.length) return null;
        return safe(LN.schedule({ notifications: list.map(function (n) {
          return { id: n.id, title: n.title, body: n.body, channelId: n.channel || 'namoz', smallIcon: 'ic_stat_kunim', iconColor: '#E2479F', schedule: { at: n.at, allowWhileIdle: true } };
        }) }));
      });
    }
    webTimers.forEach(clearTimeout); webTimers = [];
    if ('Notification' in g && g.Notification.permission === 'granted') {
      var now = Date.now();
      list.forEach(function (n) {
        var ms = n.at.getTime() - now;
        if (ms > 0 && ms < 2147000000) webTimers.push(setTimeout(function () { try { new g.Notification(n.title, { body: n.body }); } catch (e) { /* */ } }, ms));
      });
    }
    return Promise.resolve();
  };

  N.exactAlarm = function () {
    if (N.kind === 'android' && LN && LN.checkExactNotificationSetting) return safe(LN.checkExactNotificationSetting()).then(function (r) { return r ? r.exact_alarm : 'granted'; });
    return Promise.resolve('granted');
  };
  N.openExactAlarm = function () {
    if (N.kind === 'android' && LN && LN.changeExactNotificationSetting) return safe(LN.changeExactNotificationSetting());
    return Promise.resolve();
  };

  N.vibrate = function (ms) {
    if (N.kind === 'android' && Hap) { safe(Hap.vibrate({ duration: ms || 40 })); return; }
    if (g.navigator && g.navigator.vibrate) { try { g.navigator.vibrate(ms || 40); } catch (e) { /* */ } }
  };

  N.setPref = function (key, value) {
    if (N.kind === 'android' && Prefs) return safe(Prefs.set({ key: key, value: value }));
    return Promise.resolve();
  };
  N.getPref = function (key) {
    if (N.kind === 'android' && Prefs) return safe(Prefs.get({ key: key })).then(function (r) { return r ? r.value : null; });
    return Promise.resolve(null);
  };
  N.refreshWidgets = function () {
    if (N.kind === 'android' && Widget) return safe(Widget.refresh());
    return Promise.resolve();
  };

  /* Android: yuqori va pastki panel rangi mavzuga mos */
  N.setBars = function (color, light) {
    if (N.kind === 'android' && Widget) return safe(Widget.setBars({ color: color, light: !!light }));
    return Promise.resolve();
  };
  /* Android: vidjet bosilganda qaysi bo'limni ochish kerak (bir marta). */
  N.takeLaunchView = function () {
    if (N.kind === 'android' && Widget) return safe(Widget.takeLaunchView()).then(function (r) { return r && r.view ? r.view : ''; });
    return Promise.resolve('');
  };
  /* Android: orqaga tugmasi. fn() true qaytarsa ilova ichida qoladi, aks holda ilova yig'iladi. */
  N.onBack = function (fn) {
    if (N.kind !== 'android' || !App) return;
    safe(App.addListener('backButton', function () {
      var handled = false;
      try { handled = fn(); } catch (e) { /* */ }
      if (!handled) safe(App.minimizeApp());
    }));
  };

  N.getAutostart = function () {
    if (N.kind === 'electron' && g.kunimNative.getAutostart) return safe(g.kunimNative.getAutostart());
    return Promise.resolve(false);
  };
  N.setAutostart = function (on) {
    if (N.kind === 'electron' && g.kunimNative.setAutostart) return safe(g.kunimNative.setAutostart(!!on));
    return Promise.resolve();
  };
  N.copy = function (text) {
    if (N.kind === 'electron' && g.kunimNative.copy) { g.kunimNative.copy(text); return Promise.resolve(true); }
    if (g.navigator.clipboard && g.navigator.clipboard.writeText) return g.navigator.clipboard.writeText(text).then(function () { return true; }, function () { return false; });
    return Promise.resolve(false);
  };

  /* Tashqi havolani ochish: faqat MIZAN'ning GitHub sahifasi */
  var OK_URL = /^https:\/\/github\.com\/mirodiljon\/mizan-planner\//;
  N.openUrl = function (url) {
    if (typeof url !== 'string' || !OK_URL.test(url)) return false;
    if (N.kind === 'electron' && g.kunimNative.openExternal) { g.kunimNative.openExternal(url); return true; }
    if (N.kind === 'android') { g.location.href = url; return true; }
    g.open(url, '_blank', 'noopener');
    return true;
  };
  /* Tizim nomi: "Android 14", "Windows 11" va hokazo (statistika uchun) */
  N.sysinfo = function () {
    if (N.kind === 'electron' && g.kunimNative.sysinfo) return safe(g.kunimNative.sysinfo()).then(function (r) { return typeof r === 'string' ? r.slice(0, 40) : 'Windows'; });
    var ua = (g.navigator && g.navigator.userAgent) || '';
    var m = ua.match(/Android (\d+)/);
    if (m) return Promise.resolve('Android ' + m[1]);
    if (/Windows/.test(ua)) return Promise.resolve('Windows');
    if (/Mac OS X/.test(ua)) return Promise.resolve('macOS');
    if (/iPhone|iPad/.test(ua)) return Promise.resolve('iOS');
    if (/Linux/.test(ua)) return Promise.resolve('Linux');
    return Promise.resolve('Boshqa');
  };
  /* Kompyuterda diqqat rejimi uchun to'liq ekran */
  N.fullscreen = function (on) {
    if (N.kind === 'electron' && g.kunimNative.fullscreen) { g.kunimNative.fullscreen(!!on); return; }
    try {
      var d = g.document;
      if (on && d.documentElement.requestFullscreen && !d.fullscreenElement) d.documentElement.requestFullscreen().catch(function () {});
      if (!on && d.fullscreenElement && d.exitFullscreen) d.exitFullscreen().catch(function () {});
    } catch (e) { /* */ }
  };
  /* Darhol bildirishnoma (kompyuterda yangi versiya xabari uchun) */
  N.notifyNow = function (title, body) {
    if (N.kind === 'electron' && g.kunimNative.notify) { g.kunimNative.notify(String(title), String(body)); return; }
    if (N.kind === 'android' && LN) { safe(LN.schedule({ notifications: [{ id: 500001, title: title, body: body, channelId: 'reja', smallIcon: 'ic_stat_kunim' }] })); return; }
  };

  g.KunimNative = N;
})(window);
