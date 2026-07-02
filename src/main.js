const { app, BrowserWindow, globalShortcut, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');
const startRemoteServer = require('./server.js');

let mainWindow;
let configPath; // 1. Declaramos a variável vazia aqui no topo (global)

function createWindow() {
  mainWindow = new BrowserWindow({
    fullscreen: true,
    frame: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      webviewTag: true
    }
  });

  mainWindow.loadFile(path.join(__dirname, 'render/index.html'));
}

app.whenReady().then(() => {
  // 2. Preenchemos a variável assim que o app estiver pronto
  configPath = path.join(app.getPath('userData'), 'wall-config.json');

  createWindow();

  mainWindow.webContents.on('did-finish-load', () => {
    if (fs.existsSync(configPath)) {
      const config = JSON.parse(fs.readFileSync(configPath, 'utf-8'));
      mainWindow.webContents.send('init-config', config);
    }
  });

  // Inicia o servidor remoto
  startRemoteServer(configPath, (newConfig) => {
    if (mainWindow) {
      mainWindow.webContents.send('init-config', newConfig);
    }
  });

  // Atalhos
  globalShortcut.register('CommandOrControl+Shift+1', () => {
    mainWindow.webContents.send('set-mode', 'operation');
  });
  globalShortcut.register('CommandOrControl+Shift+2', () => {
    mainWindow.webContents.send('set-mode', 'presentation');
  });
  globalShortcut.register('CommandOrControl+Shift+S', () => {
    mainWindow.webContents.send('toggle-settings');
  });
  globalShortcut.register('F5', () => {
    mainWindow.webContents.send('reload-views');
  });
  globalShortcut.register('Escape', () => {
    app.quit();
  });
});

// 3. Agora essa função consegue "enxergar" o configPath perfeitamente!
ipcMain.on('save-config', (event, newConfig) => {
  fs.writeFileSync(configPath, JSON.stringify(newConfig, null, 2), 'utf-8');
  mainWindow.webContents.send('init-config', newConfig);
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});