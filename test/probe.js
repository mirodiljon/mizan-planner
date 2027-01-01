const { app, BrowserWindow } = require('electron');
const plan = require('./plan.js');
app.whenReady().then(async () => {
  const w = new BrowserWindow({ width: 390, height: 844, show: true });
  await w.loadFile('/home/user/kunim/www/index.html');
  const st = plan.find(p => p.name === 'week-phone');
  await w.webContents.executeJavaScript(st.storage);
  await new Promise(r => { w.webContents.once('did-finish-load', r); w.webContents.reload(); });
  await new Promise(r => setTimeout(r, 600));
  await w.webContents.executeJavaScript(st.js);
  await new Promise(r => setTimeout(r, 400));
  const res = await w.webContents.executeJavaScript(`(function(){var out=[];document.querySelectorAll('main *').forEach(function(e){var r=e.getBoundingClientRect();if(r.right>392&&e.children.length<4)out.push(e.tagName+'.'+e.className+' w='+Math.round(r.width)+' r='+Math.round(r.right));});return [document.documentElement.scrollWidth].concat(out.slice(0,25)).join('\\n')})()`);
  console.log('PROBE\n' + res);
  app.quit();
});
