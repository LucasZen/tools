const { app, BrowserWindow, ipcMain, globalShortcut } = require('electron');
const path = require('path');
const fs = require('fs');

function getDataPath() {
  return path.join(app.getPath('userData'), 'tasks.json');
}

function ensureDataDir() {
  const dir = path.dirname(getDataPath());
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

function loadAllTasks() {
  ensureDataDir();
  const dp = getDataPath();
  try {
    if (fs.existsSync(dp)) {
      const raw = fs.readFileSync(dp, 'utf-8');
      return JSON.parse(raw);
    }
  } catch {
    // 文件损坏时返回空数据
  }
  return {};
}

function saveAllTasks(data) {
  ensureDataDir();
  const dp = getDataPath();
  const tmpPath = dp + '.tmp';
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), 'utf-8');
  fs.renameSync(tmpPath, dp);
}

let mainWindow = null;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 560,
    height: 640,
    minWidth: 110,
    minHeight: 125,
    title: '每日任务',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  mainWindow.loadFile(path.join(__dirname, 'renderer', 'index.html'));

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

function showWindow() {
  if (mainWindow) {
    mainWindow.show();
    mainWindow.focus();
  } else {
    createWindow();
  }
}

function hideWindow() {
  if (mainWindow) {
    mainWindow.hide();
  }
}

app.whenReady().then(() => {
  ipcMain.handle('load-tasks', () => loadAllTasks());

  ipcMain.handle('save-tasks', (_event, date, tasks) => {
    const all = loadAllTasks();
    if (tasks.length === 0) {
      delete all[date];
    } else {
      all[date] = tasks;
    }
    saveAllTasks(all);
    return { success: true };
  });

  createWindow();

  // 全局快捷键
  globalShortcut.register('Control+Command+L', showWindow);
  globalShortcut.register('Control+Command+G', hideWindow);
});

app.on('will-quit', () => {
  globalShortcut.unregisterAll();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

app.on('activate', () => {
  showWindow();
});
