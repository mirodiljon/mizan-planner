'use strict';
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('kunimNative', {
  schedule: (list) => ipcRenderer.send('schedule', list),
  getAutostart: () => ipcRenderer.invoke('getAutostart'),
  setAutostart: (on) => ipcRenderer.invoke('setAutostart', !!on),
  copy: (t) => ipcRenderer.send('copy', String(t)),
  openExternal: (u) => ipcRenderer.send('openExternal', String(u)),
  sysinfo: () => ipcRenderer.invoke('sysinfo'),
  fullscreen: (on) => ipcRenderer.send('fullscreen', !!on),
  notify: (t, b) => ipcRenderer.send('notify', String(t), String(b))
});
