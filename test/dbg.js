const { app, BrowserWindow } = require('electron');
app.whenReady().then(async () => {
  for (let i = 0; i < 3; i++) {
    const w = new BrowserWindow({ width: 390, height: 844, show: true });
    w.webContents.on('did-fail-load', (e, code, desc, url, main) => console.log('fail', i, code, desc, url, main));
    w.webContents.on('did-start-navigation', (e) => console.log('nav', i, e.url || ''));
    try { await w.loadFile('/home/user/kunim/www/index.html'); console.log('loaded', i); } catch (e) { console.log('ERR', i, e.message); }
    await new Promise(r => setTimeout(r, 500));
    w.destroy();
  }
  app.quit();
});
