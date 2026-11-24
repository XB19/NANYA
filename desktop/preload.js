const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('nanya', {
  getConfig: () => ipcRenderer.invoke('config:get'),
  testConfig: (cfg) => ipcRenderer.invoke('config:test', cfg),
  saveConfig: (cfg) => ipcRenderer.invoke('config:save', cfg),
  onError: (cb) => ipcRenderer.on('setup:error', (_e, msg) => cb(msg)),
});
