// MIZAN: taymer, diqqat rejimi, yangilanish va anonim sanash sinovi (Electron, soxta tarmoq bilan)
const { app, BrowserWindow } = require('electron');
const fs = require('fs'), path = require('path');
const out = process.env.OUT || path.join(__dirname, '..', 'shots2');
const page = process.env.PAGE || path.join(__dirname, '..', 'www', 'index.html');
app.commandLine.appendSwitch('force-device-scale-factor', '1');
const wait = (ms) => new Promise(r => setTimeout(r, ms));
const city = { name: 'Toshkent', lat: 41.2995, lng: 69.2401, tz: 5 };
const base = (extra) => JSON.stringify(Object.assign({ v: 1, name: 'Muslima', city, theme: 'gul', agreed: 1, termsV: 2, sampleShown: true,
  classes: { 1: [{ t: '08:30', s: 'Matematika', r: '204' }], 2: [{ t: '09:00', s: 'Kimyo', r: '' }], 3: [{ t: '10:00', s: 'Ingliz tili', r: '' }] },
  tmLog: { [new Date(Date.now() - 864e5).toISOString().slice(0, 10)]: 2700, [new Date(Date.now() - 3 * 864e5).toISOString().slice(0, 10)]: 5400 } }, extra || {}));
const mock = `(function(){ window.__calls = []; window.fetch = function (u, o) { window.__calls.push({ u: String(u), o: o || {} });
  if (/api\\.github\\.com/.test(u)) return Promise.resolve({ ok: true, json: function () { return Promise.resolve({ tag_name: 'v1.0.9', draft: false, prerelease: false,
    html_url: 'https://github.com/mirodiljon/mizan-planner/releases/tag/v1.0.9',
    assets: [{ name: 'MIZAN.apk', browser_download_url: 'https://github.com/mirodiljon/mizan-planner/releases/download/v1.0.9/MIZAN.apk' },
             { name: 'MIZAN-Setup-1.0.9.exe', browser_download_url: 'https://github.com/mirodiljon/mizan-planner/releases/download/v1.0.9/MIZAN-Setup-1.0.9.exe' },
             { name: 'bad.exe', browser_download_url: 'https://evil.example/bad.exe' }] }); } });
  return Promise.resolve({ ok: true, status: 204, json: function () { return Promise.resolve(null); } }); }; return 1; })()`;
const results = [];
const check = (name, ok, extra) => { results.push((ok ? 'PASS ' : 'FAIL ') + name + (extra ? ' :: ' + extra : '')); };
app.whenReady().then(async () => {
  const errors = [];
  const w = new BrowserWindow({ width: 390, height: 844, show: true, webPreferences: { backgroundThrottling: false } });
  w.webContents.on('console-message', (e, level, msg, line) => { if (level >= 2) errors.push(msg + ' @' + line); });
  await w.loadFile(page);
  const js = (c) => w.webContents.executeJavaScript(c);
  const start = async (state, size) => {
    w.setContentSize(size ? size[0] : 390, size ? size[1] : 844);
    await js(`localStorage.clear(); localStorage.setItem('kunim.v1', ${JSON.stringify(state)}); 1`);
    await new Promise(r => { w.webContents.once('did-finish-load', r); w.webContents.reload(); });
    await js(mock); await wait(600);
  };
  const shot = async (name, full) => {
    if (full) { const h = await js('Math.max(document.documentElement.scrollHeight, document.body.scrollHeight)'); const [cw] = w.getContentSize(); w.setContentSize(cw, Math.min(h, 6000)); await wait(500); }
    const img = await w.webContents.capturePage(); fs.writeFileSync(path.join(out, name + '.png'), img.toPNG());
  };
  const S = (expr) => js(`(function(){ var S = window.__kunim.S(); return ${expr}; })()`);
  const act = (a, v) => js(`window.__kunim.act(${JSON.stringify(a)}, ${JSON.stringify(v == null ? null : v)}, null); 1`);
  try {
    // 1) eski foydalanuvchi: ogohlantirish qayta chiqadi, rozilikdan oldin hech narsa yuborilmaydi
    await start(base({ termsV: 0 }));
    check('old user sees terms again', await js(`!!document.querySelector('[data-a="termsok"]') && /yangilandi/.test(document.querySelector('.sheet').textContent)`));
    await wait(4500);
    check('no ping before agreeing', await js(`!window.__calls.some(function(c){return /supabase/.test(c.u)})`));
    await shot('01-terms-old-user');
    await act('termsok'); await wait(2200);
    const pc = await js(`window.__calls.filter(function(c){return /supabase/.test(c.u)}).map(function(c){return c.o.body})`);
    check('ping after agreeing', pc.length === 1, pc[0]);
    const body = pc[0] ? JSON.parse(pc[0]) : {};
    check('ping has only 5 fields', Object.keys(body).sort().join(',') === 'p_id,p_os,p_platform,p_tz,p_version', Object.keys(body).join(','));
    check('ping id is uuid', /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(body.p_id || ''), body.p_id);
    check('ping once per day', await S(`S.stat.last === new Date().toISOString().slice(0,10) || S.stat.last.length === 10`));
    const hdr = await js(`JSON.stringify(window.__calls.filter(function(c){return /supabase/.test(c.u)})[0].o.headers)`);
    check('ping uses only publishable key header', /sb_publishable_/.test(hdr) && !/Authorization/i.test(hdr), hdr);

    // 2) yangilanish: yangi versiya kartasi chiqadi, yomon havola olinmaydi
    await start(base());
    await wait(4500);
    check('update found', await S(`S.upd.v === '1.0.9' && S.upd.exe.indexOf('https://github.com/mirodiljon/mizan-planner/releases/download/') === 0`));
    check('bad url ignored', await S(`S.upd.exe.indexOf('evil') < 0`));
    check('update card shown', await js(`!!document.querySelector('.upd-card')`));
    check('only one GitHub call (6h gate)', await js(`(function(){ window.__kunim.act('go','today'); return window.__calls.filter(function(c){return /github/.test(c.u)}).length === 1; })()`));
    await shot('02-today-update-timer', true);
    await act('updlater'); await wait(200);
    check('later hides card', await js(`!document.querySelector('.upd-card')`));

    // 3) taymer
    await start(base());
    await act('go', 'taymer'); await wait(300);
    await act('tmsubj', 'Kimyo'); await act('tmstart'); await wait(1200);
    check('timer running', await S(`!!(S.tm.run && S.tm.run.end && S.tm.run.phase === 'f' && S.tm.run.subj === 'Kimyo')`));
    check('timer text ticks', await js(`/^2[45]:\\d\\d$/.test(document.querySelector('[data-tm="t"]').textContent)`), await js(`document.querySelector('[data-tm="t"]').textContent`));
    await shot('03-taymer-running', true);
    const logBefore = await S(`S.tmLog[new Date().toISOString().slice(0,10)] || 0`);
    await js(`(function(){ var r = window.__kunim.S().tm.run; r.since = Date.now() - 25*60000; r.end = Date.now() + 800; r.np = null; })()`);
    await wait(2200);
    check('focus end -> break', await S(`S.tm.run.phase === 'b' && !!S.tm.run.end && S.tm.run.n === 1`));
    const logAfter = await S(`S.tmLog[new Date().toISOString().slice(0,10)] || 0`);
    check('study time logged', logAfter - logBefore >= 1490, (logAfter - logBefore) + 's');
    await shot('04-taymer-break');
    await js(`(function(){ var r = window.__kunim.S().tm.run; r.end = Date.now() + 500; })()`);
    await wait(1800);
    check('break end -> waits for next', await S(`S.tm.run.phase === 'f' && !S.tm.run.end && S.tm.run.left === S.tm.run.dur`));
    check('next button label', await js(`/Keyingi bo/.test(document.querySelector('[data-a="tmstart"]').textContent)`));
    // namoz vaqtida pauza
    await act('tmstart'); await wait(300);
    await js(`(function(){ var r = window.__kunim.S().tm.run; r.np = Date.now() + 700; })()`);
    await wait(1800);
    check('prayer pauses timer', await S(`!S.tm.run.end && S.tm.run.why === 'pray'`));
    // eslatmalar: diqqat paytida reja eslatmasi jim
    await act('tmstart'); await wait(200);
    const rem = await js(`(function(){ var S = window.__kunim.S(); S.tasks.push({ id: 'x1', title: 'Sinov ishi', date: new Date().toISOString().slice(0,10), time: null, done: false }); return 1; })()`);
    // +5, skip, stop
    const e1 = await S(`S.tm.run.end`); await act('tmplus'); const e2 = await S(`S.tm.run.end`);
    check('+5 minutes', e2 - e1 === 300000);
    await act('tmstop'); await wait(200);
    check('stop clears run', await S(`S.tm.run === null`));

    // 4) diqqat rejimi
    await act('focus'); await wait(500);
    check('focus overlay open + timer started', await js(`!!document.querySelector('.focus') && document.body.classList.contains('focusing')`) && await S(`!!S.tm.run.end`));
    await shot('05-focus-phone');
    await js(`document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })); 1`); await wait(300);
    check('escape closes focus', await js(`!document.querySelector('.focus')`));

    // 5) kompyuter o'lchami, tong mavzusi
    await start(base({ theme: 'tong' }), [1280, 860]);
    await act('go', 'taymer'); await act('tmstart'); await wait(1200);
    await shot('06-taymer-desktop-tong', true);
    await act('focus'); await wait(500); await shot('07-focus-desktop-tong');
    await act('focusoff');
    await act('go', 'men'); await wait(400); await shot('08-men-desktop', true);
    await start(base({ theme: 'tun' }), [1280, 860]);
    await wait(4500); await shot('09-today-desktop-tun', true);

    // 6) statistika o'chirilsa hech narsa yuborilmaydi
    await start(base({ stat: { id: '', last: '', off: true } }));
    await wait(4600);
    check('stats off -> no ping', await js(`!window.__calls.some(function(c){return /supabase/.test(c.u)})`));
    await start(base({ upd: { on: false } }));
    await wait(4600);
    check('updates off -> no GitHub call', await js(`!window.__calls.some(function(c){return /github/.test(c.u)})`));
  } catch (e) { results.push('CRASH ' + e.stack); }
  fs.writeFileSync(path.join(out, 'results.txt'), results.join('\n') + '\n--- console errors ---\n' + errors.join('\n'));
  console.log(results.join('\n')); console.log('errors:', errors.length); errors.slice(0, 10).forEach(e => console.log('  ', e));
  app.quit();
});
