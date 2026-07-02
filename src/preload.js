const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('wallAPI', {
  onInitConfig: (callback) => ipcRenderer.on('init-config', (_event, config) => callback(config)),
  onSetMode: (callback) => ipcRenderer.on('set-mode', (_event, mode) => callback(mode)),
  onReloadViews: (callback) => ipcRenderer.on('reload-views', () => callback()),  
  onToggleSettings: (callback) => ipcRenderer.on('toggle-settings', () => callback()),
  saveConfig: (newConfig) => ipcRenderer.send('save-config', newConfig)
});