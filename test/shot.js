const { app, BrowserWindow } = require('electron');
const fs = require('fs'), path = require('path');
const out = process.env.OUT || '/home/user/kunim/shots';
const page = process.env.PAGE || '/home/user/kunim/www/index.html';
const plan = require('./plan.js');
app.commandLine.appendSwitch('force-device-scale-factor', '1');
const wait = (ms) => new Promise(r => setTimeout(r, ms));
const withTimeout = (p, ms, what) => Promise.race([p, wait(ms).then(() => { throw new Error('timeout ' + what); })]);
app.whenReady().then(async () => {
  const errors = [];
  const w = new BrowserWindow({ width: 390, height: 844, show: true, webPreferences: { backgroundThrottling: false } });
  let cur = '';
  w.webContents.on('console-message', (e, level, msg, line) => { if (level >= 2) errors.push(cur + ': ' + msg + ' @' + line); });
  await w.loadFile(page);
  const reload = () => withTimeout(new Promise(r => { w.webContents.once('did-finish-load', r); w.webContents.reload(); }), 15000, 'reload');
  for (const step of plan) {
    cur = step.name;
    try {
      w.setContentSize(step.w, step.h);
      await w.webContents.executeJavaScript(step.storage || 'localStorage.clear();1');
      await reload();
      await wait(700);
      if (step.js) { await withTimeout(w.webContents.executeJavaScript(step.js), 5000, 'js'); await wait(500); }
      if (step.full) {
        const hgt = await w.webContents.executeJavaScript('Math.max(document.documentElement.scrollHeight, document.body.scrollHeight)');
        w.setContentSize(step.w, Math.min(hgt, 7000)); await wait(700);
      }
      const img = await withTimeout(w.webContents.capturePage(), 10000, 'capture');
      fs.writeFileSync(path.join(out, step.name + '.png'), img.toPNG());
      console.log('OK', step.name, JSON.stringify(img.getSize()));
    } catch (e) { errors.push(step.name + ' FAILED ' + e.message); console.log('FAIL', step.name, e.message); }
  }
  fs.writeFileSync(path.join(out, 'errors.txt'), errors.join('\n'));
  app.quit();
});
