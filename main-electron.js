import { app, BrowserWindow } from 'electron';
import path from 'node:path';
import url from 'node:url';

const __filename = url.fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let win;
const createWindow = () => {
  win = new BrowserWindow({
    width: 960 * 2,
    height: 540 * 2,
    backgroundColor: '#000000',
    useContentSize: true,
    autoHideMenuBar: true,
    // frame: false,
  });

  // Hide the initial white bg by minimizing
  win.minimize();

  const startUrl = process.env.ELECTRON_START_URL || url.format({
    pathname: path.join(__dirname, '/build/index.html'),
    protocol: 'file:',
    slashes: true
  });

  win.loadURL(startUrl);

  win.webContents.on('did-finish-load', () => {
    // Now that loding is finished, we can restore the window
    win.show();
  });

  win.webContents.openDevTools({
    mode: 'detach',
  });

  // Emitted when the window is closed.
  win.on('closed', () => {
    win = null;
  });
}

app.commandLine.appendSwitch('high-dpi-support', 1);
app.commandLine.appendSwitch('force-device-scale-factor', 1);

app.on('ready', createWindow);

// Mac special cases
app.on('window-all-closed', () => {
  // On macOS it is common for applications and their menu bar
  // to stay active until the user quits explicitly with Cmd + Q
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
app.on('activate', () => {
  // On macOS it's common to re-create a window in the app when the
  // dock icon is clicked and there are no other windows open.
  if (win === null) {
    createWindow();
  }
});

app.on('gpu-info-update', () => {
  const gpuStatus = app.getGPUFeatureStatus();
  console.log('[electron] gpu status', gpuStatus);
});
