'use strict';
const { app, BrowserWindow, Notification, Tray, Menu, ipcMain, nativeImage, clipboard, powerMonitor, shell } = require('electron');
const path = require('path');
const fs = require('fs');
const os = require('os');

// Eski "Kunim" nomidagi ma'lumotlar saqlanib qolishi uchun: eski papka bo'lsa, o'shani ishlatamiz
try { const old = path.join(app.getPath('appData'), 'Kunim'); if (fs.existsSync(old)) app.setPath('userData', old); } catch (e) { /* */ }
app.setAppUserModelId('uz.kunim.planner');
if (!app.requestSingleInstanceLock()) { app.quit(); }

let win = null, tray = null, quitting = false, list = [], shown = new Set();
const startHidden = process.argv.includes('--hidden');
const flagsFile = () => path.join(app.getPath('userData'), 'flags.json');
const readFlags = () => { try { return JSON.parse(fs.readFileSync(flagsFile(), 'utf8')); } catch (e) { return {}; } };
const writeFlags = (f) => { try { fs.writeFileSync(flagsFile(), JSON.stringify(f)); } catch (e) { /* */ } };

function showWin() { if (!win) createWindow(); win.show(); if (win.isMinimized()) win.restore(); win.focus(); }

function createWindow() {
  win = new BrowserWindow({
    width: 1220, height: 840, minWidth: 380, minHeight: 600, show: false,
    backgroundColor: '#3a0b31', title: 'MIZAN', icon: path.join(__dirname, 'icon.png'), autoHideMenuBar: true,
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, sandbox: true, spellcheck: false }
  });
  win.removeMenu();
  win.loadFile(path.join(__dirname, 'www', 'index.html'));
  win.once('ready-to-show', () => { if (!startHidden) win.show(); });
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  win.webContents.on('will-navigate', (e) => e.preventDefault());
  win.on('close', (e) => {
    if (quitting) return;
    e.preventDefault(); win.hide();
    const f = readFlags();
    if (!f.trayHint && Notification.isSupported()) {
      new Notification({ title: 'MIZAN ishlashda davom etadi', body: 'Namoz eslatmalari kelib turishi uchun ilova pastki panelda qoladi. To\u2018liq yopish: belgiga o\u2018ng tugma \u2192 Chiqish.', icon: path.join(__dirname, 'icon.png') }).show();
      f.trayHint = true; writeFlags(f);
    }
  });
}

// Windows bildirishnomalari chiqishi uchun Start menyusida ilova yorlig'i bo'lishi kerak
function ensureShortcut() {
  if (process.platform !== 'win32' || !app.isPackaged) return;
  try {
    const dir = path.join(app.getPath('appData'), 'Microsoft', 'Windows', 'Start Menu', 'Programs');
    const oldLnk = path.join(dir, 'Kunim.lnk');
    if (fs.existsSync(oldLnk)) fs.unlinkSync(oldLnk);
    const lnk = path.join(dir, 'MIZAN.lnk');
    const opts = { target: process.execPath, appUserModelId: 'uz.kunim.planner', description: 'MIZAN: Faith. Life. Balance.', icon: process.execPath, iconIndex: 0 };
    shell.writeShortcutLink(lnk, fs.existsSync(lnk) ? 'replace' : 'create', opts);
  } catch (e) { /* */ }
}

function createTray() {
  const icoPath = path.join(__dirname, process.platform === 'win32' ? 'icon.ico' : 'icon.png');
  let img = nativeImage.createFromPath(icoPath);
  if (process.platform !== 'win32') img = img.resize({ width: 32, height: 32 });
  tray = new Tray(img);
  tray.setToolTip('MIZAN');
  tray.setContextMenu(Menu.buildFromTemplate([
    { label: 'MIZAN\u2019ni ochish', click: showWin },
    { type: 'separator' },
    { label: 'Chiqish', click: () => { quitting = true; app.quit(); } }
  ]));
  tray.on('click', showWin);
}

function fire(n) {
  if (!Notification.isSupported()) return;
  const notif = new Notification({ title: n.title, body: n.body, icon: path.join(__dirname, 'icon.png'), urgency: 'critical', timeoutType: 'default' });
  notif.on('click', showWin);
  notif.show();
}
// Uyqu rejimidan keyin ham o'tkazib yubormaslik uchun har 15 soniyada tekshiramiz
function check() {
  const now = Date.now();
  for (const n of list) {
    if (shown.has(n.id + ':' + n.at)) continue;
    if (n.at <= now && now - n.at < 10 * 60 * 1000) { shown.add(n.id + ':' + n.at); fire(n); }
  }
}

ipcMain.on('schedule', (_e, l) => { if (Array.isArray(l)) { list = l.filter((n) => n && typeof n.at === 'number').slice(0, 400); } });
ipcMain.handle('getAutostart', () => app.getLoginItemSettings().openAtLogin);
ipcMain.handle('setAutostart', (_e, on) => { app.setLoginItemSettings({ openAtLogin: !!on, args: ['--hidden'] }); return !!on; });
ipcMain.on('copy', (_e, t) => { if (typeof t === 'string') clipboard.writeText(t); });
// Faqat MIZAN'ning GitHub sahifasini tashqi brauzerda ochamiz
ipcMain.on('openExternal', (_e, u) => { if (typeof u === 'string' && /^https:\/\/github\.com\/mirodiljon\/mizan-planner\//.test(u)) shell.openExternal(u); });
ipcMain.handle('sysinfo', () => {
  if (process.platform === 'win32') { const b = parseInt(String(os.release()).split('.')[2] || '0', 10); return b >= 22000 ? 'Windows 11' : 'Windows 10'; }
  return process.platform === 'darwin' ? 'macOS' : 'Linux';
});
ipcMain.on('fullscreen', (_e, on) => { if (win) win.setFullScreen(!!on); });
ipcMain.on('notify', (_e, t, b) => { if (typeof t === 'string' && typeof b === 'string') fire({ title: t.slice(0, 120), body: b.slice(0, 240) }); });

app.on('second-instance', showWin);
app.whenReady().then(() => {
  ensureShortcut();
  createWindow(); createTray();
  setInterval(check, 15000);
  powerMonitor.on('resume', check);
});
app.on('before-quit', () => { quitting = true; });
app.on('window-all-closed', () => { /* pastki panelda qoladi */ });
