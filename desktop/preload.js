'use strict';
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('kunimNative', {
  schedule: (list) => ipcRenderer.send('schedule', list),
  getAutostart: () => ipcRenderer.invoke('getAutostart'),
  setAutostart: (on) => ipcRenderer.invoke('setAutostart', !!on),
  copy: (t) => ipcRenderer.send('copy', String(t))
});
