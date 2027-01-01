/* Kunim: bir gapdan ishlar ro'yxatini ajratish (o'zbekcha, internetsiz). */
(function (global) {
  'use strict';

  var WD = { dushanba: 1, seshanba: 2, chorshanba: 3, payshanba: 4, juma: 5, shanba: 6, yakshanba: 0 };
  var MON = { yanvar: 0, fevral: 1, mart: 2, aprel: 3, may: 4, iyun: 5, iyul: 6, avgust: 7, sentabr: 8, sentyabr: 8, oktabr: 9, oktyabr: 9, noyabr: 10, dekabr: 11 };
  var CAT_WORDS = [
    ['ibodat', /namoz|qur'?on|quron|zikr|duo|tasbeh|ro'?za|masjid|tahajjud|sura|oyat|tafsir|sadaqa/],
    ['oqish', /kutubxona|dars|o'?qish|kitob|imtihon|test|uy vazifa|vazifa|kurs|referat|seminar|ma'?ruza|konspekt|insho|matematika|fizika|kimyo|biologiya|ingliz|tarix|ona tili|adabiyot|universitet|institut|maktab|kollej|ustoz|repetitor|sessiya|kontrakt|diplom|kurs ishi/],
    ['oila', /\b(oila\w*|ona|onam\w*|onaga|onamga|ota|otam\w*|otaga|opa|opam\w*|singil|singlim\w*|uka|ukam\w*|aka|akam\w*|buvi\w*|bobo\w*|xola\w*|amma|ammam\w*|tog'a\w*|amaki\w*|qarindosh\w*|mehmon\w*|jiyan\w*)\b/],
    ['salomatlik', /sport|yugur|mashq|yoga|zal|piyoda|uyqu|shifokor|doktor|vrach|stomatolog|dori|vitamin|suv ich/],
    ['ozim', /o'?zim|dam ol|rasm|xobbi|tikish|to'?qish|kosmetika|soch|kiyim|do'?st|dugona/]
  ];

  function norm(s) {
    return String(s || '').replace(/[\u2018\u2019\u02BB\u02BC`\u00B4]/g, "'").replace(/\s+/g, ' ').trim();
  }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function ymd(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function addDays(d, n) { var x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() + n); return x; }

  function guessCat(t) {
    var s = t.toLowerCase();
    for (var i = 0; i < CAT_WORDS.length; i++) if (CAT_WORDS[i][1].test(s)) return CAT_WORDS[i][0];
    return 'boshqa';
  }

  /* Bitta bo'lak: sana, vaqt, davomiylik va nomni ajratadi. ctx oldingi bo'lakdagi sanani olib o'tadi. */
  function parsePiece(raw, today, ctx) {
    var s = ' ' + norm(raw) + ' ';
    var low = s.toLowerCase();
    var date = ctx.date || today, part = null, time = null, dur = null, m;

    var rm = function (re) { s = s.replace(re, ' '); low = s.toLowerCase(); };

    if (/\bbugun(gi)?\b/.test(low)) { date = today; rm(/\bbugun(gi)?\b/i); }
    if (/\bertaga(gi)?\b/.test(low)) { date = addDays(today, 1); rm(/\bertaga(gi)?\b/i); }
    if (/\bindinga\b/.test(low)) { date = addDays(today, 2); rm(/\bindinga\b/i); }
    for (var w in WD) {
      var re = new RegExp('\\b' + w + '(\\s+kuni)?\\b', 'i');
      if (re.test(low)) {
        var diff = (WD[w] - today.getDay() + 7) % 7;
        date = addDays(today, diff);
        rm(re);
      }
    }
    m = low.match(/\b(\d{1,2})[\s-]*(yanvar|fevral|mart|aprel|may|iyun|iyul|avgust|sentabr|sentyabr|oktabr|oktyabr|noyabr|dekabr)\w*/);
    if (m) {
      var dd = new Date(today.getFullYear(), MON[m[2]], +m[1]);
      if (dd < addDays(today, -1)) dd.setFullYear(dd.getFullYear() + 1);
      date = dd; rm(new RegExp(m[0].replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'));
    }

    if (/\b(ertalab|tongda|erta bilan)\b/.test(low)) { part = 'ertalab'; rm(/\b(ertalab|tongda|erta bilan)\b/i); }
    if (/\b(tushlikda|tushda|kunduzi|tushdan keyin)\b/.test(low)) { part = 'kunduzi'; rm(/\b(tushlikda|tushda|kunduzi|tushdan keyin)\b/i); }
    if (/\b(kechqurun|oqshom|kechasi|kechki)\b/.test(low)) { part = 'kechqurun'; rm(/\b(kechqurun|oqshom|kechasi|kechki)\b/i); }

    m = low.match(/\b(\d+)\s*(soat|daqiqa|minut)\s*(davomida|mobaynida)?\b(?!\s*\d)/);
    if (m && !/soat\s*$/.test(low.slice(0, low.indexOf(m[0]) + m[1].length + 1))) {
      if (m[3] || /\b\d+\s*(daqiqa|minut)\b/.test(m[0]) || /\b\d+\s*soat\s*(davomida|mobaynida)/.test(m[0])) {
        dur = m[2] === 'soat' ? +m[1] * 60 : +m[1];
        rm(new RegExp(m[0].replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'));
      }
    }

    m = low.match(/\b(?:soat\s*)?(\d{1,2})[:.](\d{2})\b(\s*(da|ga|dan))?/);
    if (m) { time = { h: +m[1], m: +m[2] }; rm(new RegExp(m[0].replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i')); }
    else {
      m = low.match(/\bsoat\s*(\d{1,2})(\s*(da|ga|dan|lar|larda))?\b/);
      if (m) { time = { h: +m[1], m: 0 }; rm(new RegExp(m[0].replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i')); }
    }
    if (time) {
      if (time.h < 12 && (part === 'kechqurun' || part === 'kunduzi') && time.h !== 12) {
        if (!(part === 'kunduzi' && time.h >= 11)) time.h += 12;
      } else if (time.h >= 1 && time.h <= 6 && part !== 'ertalab') time.h += 12;
      if (time.h > 23 || time.m > 59) time = null;
    }

    var title = s.replace(/\s+(da|ga|kuni)\s*$/i, ' ').replace(/^\s*(va|hamda|keyin)\s+/i, '').replace(/\s+/g, ' ').trim();
    title = title.replace(/^[-–—:]+|[-–—:]+$/g, '').trim();
    if (!title) return null;
    title = title.charAt(0).toUpperCase() + title.slice(1);
    ctx.date = date;
    return {
      title: title, date: ymd(date),
      time: time ? pad(time.h) + ':' + pad(time.m) : null,
      part: time ? null : part, dur: dur, cat: guessCat(title)
    };
  }

  function parse(text, today) {
    today = today || new Date();
    var res = { items: [], water: 0 };
    var t = norm(text);
    var wm = t.toLowerCase().match(/(\d+)\s*(ta\s*)?(stakan|piyola|krujka)\s*suv/);
    if (wm) { res.water = +wm[1]; t = t.replace(new RegExp(wm[0], 'i'), ' '); }
    var pieces = t.split(/\s*(?:[,;\n]|\s+hamda\s+|\s+keyin\s+|\s+so'ng\s+)\s*/i);
    var split = [];
    pieces.forEach(function (p) {
      var parts = p.split(/\s+va\s+/i);
      if (parts.length === 2 && parts[0].trim().split(' ').length >= 2 && parts[1].trim().split(' ').length >= 2) split.push(parts[0], parts[1]);
      else split.push(p);
    });
    var ctx = {};
    split.forEach(function (p) {
      if (!p || !p.trim() || /^(ichish|ichaman|ich)$/i.test(p.trim())) return;
      var it = parsePiece(p, today, ctx);
      if (it) res.items.push(it);
    });
    return res;
  }

  global.KunimParser = { parse: parse, guessCat: guessCat, norm: norm, ymd: ymd, addDays: addDays };
})(typeof window !== 'undefined' ? window : globalThis);
