'use strict';

const { app, BrowserWindow, ipcMain, Menu, Tray, shell, dialog, nativeTheme, nativeImage } = require('electron');
const path = require('path');
const { spawn, exec } = require('child_process');
const http = require('http');
const fs = require('fs');
const Store = require('electron-store');

// ─── Config store ─────────────────────────────────────────────────────────────
const store = new Store({
  name: 'nexa-config',
  defaults: {
    firstRun: true,
    ollamaUrl: 'http://localhost:11434',
    defaultModel: 'llama3:latest',
    backendPort: 8000,
    theme: 'dark',
    minimizeToTray: true,
    launchAtStartup: false,
    windowBounds: { width: 1400, height: 900 }
  }
});

// ─── State ────────────────────────────────────────────────────────────────────
let mainWindow = null;
let splashWindow = null;
let tray = null;
let backendProcess = null;
let backendReady = false;
const isDev = process.env.NODE_ENV === 'development' || !app.isPackaged;
const BACKEND_PORT = store.get('backendPort', 8000);

// ─── Paths ────────────────────────────────────────────────────────────────────
const ROOT_DIR = app.isPackaged
  ? path.join(process.resourcesPath)
  : path.join(__dirname, '..');

const BACKEND_DIR = app.isPackaged
  ? path.join(process.resourcesPath, 'backend')
  : path.join(ROOT_DIR, 'backend');

const FRONTEND_DIST_DIR = app.isPackaged
  ? path.join(process.resourcesPath, 'frontend', 'dist')
  : path.join(ROOT_DIR, 'frontend', 'dist');

// ─── Utility: Poll HTTP ───────────────────────────────────────────────────────
function pollUrl(url, maxAttempts = 40, intervalMs = 500) {
  return new Promise((resolve, reject) => {
    let attempts = 0;
    const check = () => {
      http.get(url, (res) => {
        if (res.statusCode < 500) {
          resolve(true);
        } else {
          retry();
        }
      }).on('error', () => {
        retry();
      });
    };
    const retry = () => {
      attempts++;
      if (attempts >= maxAttempts) {
        reject(new Error(`Service at ${url} not ready after ${maxAttempts} attempts`));
      } else {
        setTimeout(check, intervalMs);
      }
    };
    check();
  });
}

// ─── Backend Launcher ─────────────────────────────────────────────────────────
async function startBackend() {
  return new Promise((resolve, reject) => {
    if (isDev) {
      // In dev mode, assume backend is already running
      resolve(true);
      return;
    }

    const venvPython = process.platform === 'win32'
      ? path.join(BACKEND_DIR, '.venv', 'Scripts', 'python.exe')
      : path.join(BACKEND_DIR, '.venv', 'bin', 'python');
    const pythonExe = fs.existsSync(venvPython)
      ? venvPython
      : (process.platform === 'win32' ? 'python' : 'python3');
    const env = {
      ...process.env,
      PYTHONPATH: BACKEND_DIR,
      PYTHONUNBUFFERED: '1',
      DATABASE_URL: `sqlite+aiosqlite:///${path.join(app.getPath('userData'), 'nexa.db')}`,
      UPLOAD_DIR: path.join(app.getPath('userData'), 'uploads'),
      VECTOR_DIR: path.join(app.getPath('userData'), 'vectorstore'),
      OLLAMA_BASE_URL: store.get('ollamaUrl', 'http://localhost:11434'),
      SERVE_FRONTEND: '1',
      FRONTEND_DIST_DIR: FRONTEND_DIST_DIR
    };

    // Ensure data dirs
    fs.mkdirSync(env.UPLOAD_DIR, { recursive: true });
    fs.mkdirSync(env.VECTOR_DIR, { recursive: true });

    backendProcess = spawn(
      pythonExe,
      ['-m', 'uvicorn', 'app.main:app', '--host', '127.0.0.1', '--port', String(BACKEND_PORT), '--no-access-log'],
      { cwd: BACKEND_DIR, env, windowsHide: true }
    );

    backendProcess.stdout.on('data', (d) => {
      const msg = d.toString();
      console.log('[Backend]', msg.trim());
      if (mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.webContents.send('backend:log', msg.trim());
      }
    });

    backendProcess.stderr.on('data', (d) => {
      const msg = d.toString();
      console.error('[Backend STDERR]', msg.trim());
    });

    backendProcess.on('error', (err) => {
      console.error('[Backend launch error]', err);
      reject(err);
    });

    backendProcess.on('exit', (code) => {
      console.log(`[Backend] exited with code ${code}`);
      if (mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.webContents.send('backend:status', 'offline');
      }
    });

    // Poll until backend is ready
    setTimeout(() => {
      pollUrl(`http://127.0.0.1:${BACKEND_PORT}/`)
        .then(() => {
          backendReady = true;
          resolve(true);
        })
        .catch(reject);
    }, 500);
  });
}

// ─── Splash Screen ────────────────────────────────────────────────────────────
function createSplash() {
  splashWindow = new BrowserWindow({
    width: 520,
    height: 340,
    frame: false,
    transparent: true,
    alwaysOnTop: true,
    center: true,
    resizable: false,
    skipTaskbar: true,
    webPreferences: { nodeIntegration: false, contextIsolation: true }
  });
  splashWindow.loadFile(path.join(__dirname, 'splash.html'));
  splashWindow.show();
}

// ─── Main Window ──────────────────────────────────────────────────────────────
function createMainWindow() {
  const bounds = store.get('windowBounds');
  const savedTheme = store.get('theme', 'dark');

  mainWindow = new BrowserWindow({
    width: bounds.width || 1400,
    height: bounds.height || 900,
    minWidth: 900,
    minHeight: 600,
    frame: true,
    titleBarStyle: process.platform === 'darwin' ? 'hiddenInset' : 'default',
    backgroundColor: savedTheme === 'dark' ? '#0b0f19' : '#f8fafc',
    show: false,
    icon: path.join(__dirname, 'assets', process.platform === 'win32' ? 'icon.ico' : 'icon.png'),
    title: 'Nexa AI',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
      webSecurity: true,
      allowRunningInsecureContent: false,
      devTools: isDev
    }
  });

  // Load URL
  if (isDev) {
    mainWindow.loadURL('http://localhost:3000');
  } else {
    mainWindow.loadURL(`http://127.0.0.1:${BACKEND_PORT}/`);
  }

  // Window events
  mainWindow.once('ready-to-show', () => {
    if (splashWindow && !splashWindow.isDestroyed()) {
      splashWindow.destroy();
    }
    mainWindow.show();
    if (isDev) mainWindow.webContents.openDevTools({ mode: 'detach' });
  });

  mainWindow.on('close', (e) => {
    if (store.get('minimizeToTray') && tray) {
      e.preventDefault();
      mainWindow.hide();
    }
  });

  mainWindow.on('closed', () => { mainWindow = null; });

  // Save window size on resize
  mainWindow.on('resize', () => {
    if (!mainWindow.isMaximized()) {
      store.set('windowBounds', mainWindow.getBounds());
    }
  });

  // Open external links in default browser
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: 'deny' };
  });

  setupMenu();
  createTray();
}

// ─── Application Menu ─────────────────────────────────────────────────────────
function setupMenu() {
  const template = [
    {
      label: 'Nexa AI',
      submenu: [
        { label: 'New Conversation', accelerator: 'CmdOrCtrl+N', click: () => mainWindow?.webContents.send('menu:new-conversation') },
        { type: 'separator' },
        { label: 'Settings', accelerator: 'CmdOrCtrl+,', click: () => mainWindow?.webContents.send('menu:settings') },
        { type: 'separator' },
        { role: 'quit', label: 'Quit Nexa AI' }
      ]
    },
    {
      label: 'View',
      submenu: [
        { label: 'Chat', accelerator: 'CmdOrCtrl+1', click: () => mainWindow?.webContents.send('menu:tab', 'chat') },
        { label: 'Knowledge Vault', accelerator: 'CmdOrCtrl+2', click: () => mainWindow?.webContents.send('menu:tab', 'knowledge') },
        { label: 'Memory', accelerator: 'CmdOrCtrl+3', click: () => mainWindow?.webContents.send('menu:tab', 'memory') },
        { label: 'Agents', accelerator: 'CmdOrCtrl+4', click: () => mainWindow?.webContents.send('menu:tab', 'agents') },
        { label: 'Workspace', accelerator: 'CmdOrCtrl+5', click: () => mainWindow?.webContents.send('menu:tab', 'workspace') },
        { label: 'Developer', accelerator: 'CmdOrCtrl+6', click: () => mainWindow?.webContents.send('menu:tab', 'dev') },
        { type: 'separator' },
        { role: 'togglefullscreen' },
        ...(isDev ? [{ role: 'toggleDevTools' }] : [])
      ]
    },
    {
      label: 'Edit',
      submenu: [
        { role: 'undo' }, { role: 'redo' }, { type: 'separator' },
        { role: 'cut' }, { role: 'copy' }, { role: 'paste' }, { role: 'selectAll' }
      ]
    },
    {
      label: 'Help',
      submenu: [
        { label: 'Open API Docs', click: () => shell.openExternal(`http://localhost:${BACKEND_PORT}/docs`) },
        { label: 'GitHub Repository', click: () => shell.openExternal('https://github.com/your-repo/nexa') },
        { type: 'separator' },
        { label: 'About Nexa AI', click: showAbout }
      ]
    }
  ];

  const menu = Menu.buildFromTemplate(template);
  Menu.setApplicationMenu(menu);
}

// ─── System Tray ──────────────────────────────────────────────────────────────
function createTray() {
  const iconPath = path.join(__dirname, 'assets', process.platform === 'win32' ? 'icon.ico' : 'icon.png');
  const icon = fs.existsSync(iconPath)
    ? nativeImage.createFromPath(iconPath).resize({ width: 16, height: 16 })
    : nativeImage.createEmpty();

  tray = new Tray(icon);
  tray.setToolTip('Nexa AI — Local AI Assistant');

  const contextMenu = Menu.buildFromTemplate([
    { label: 'Open Nexa AI', click: () => { mainWindow?.show(); mainWindow?.focus(); } },
    { label: 'New Conversation', click: () => { mainWindow?.show(); mainWindow?.webContents.send('menu:new-conversation'); } },
    { type: 'separator' },
    {
      enabled: false,
      label: backendReady ? '● Backend Online' : '○ Backend Offline'
    },
    { type: 'separator' },
    { label: 'Quit', click: () => { app.quit(); } }
  ]);

  tray.setContextMenu(contextMenu);
  tray.on('double-click', () => {
    mainWindow?.show();
    mainWindow?.focus();
  });
}

// ─── About Dialog ─────────────────────────────────────────────────────────────
function showAbout() {
  dialog.showMessageBox(mainWindow, {
    type: 'info',
    title: 'About Nexa AI',
    message: 'Nexa AI',
    detail: `Version: 1.0.0\nLocal-First AI Workspace\nPowered by Ollama & FastAPI\n\nAll data stays on your machine.\nNo cloud APIs. No telemetry.`,
    buttons: ['OK'],
    icon: path.join(__dirname, 'assets', 'icon.png')
  });
}

// ─── IPC Handlers ─────────────────────────────────────────────────────────────
function setupIPC() {
  // Config store operations
  ipcMain.handle('store:get', (_e, key) => store.get(key));
  ipcMain.handle('store:set', (_e, key, value) => { store.set(key, value); return true; });
  ipcMain.handle('store:getAll', () => store.store);

  // App info
  ipcMain.handle('app:getVersion', () => app.getVersion());
  ipcMain.handle('app:getPlatform', () => process.platform);
  ipcMain.handle('app:getPath', (_e, name) => app.getPath(name));

  // Backend status
  ipcMain.handle('backend:isReady', () => backendReady);
  ipcMain.handle('backend:getPort', () => BACKEND_PORT);
  ipcMain.handle('backend:getUrl', () => `http://127.0.0.1:${BACKEND_PORT}`);

  // Ollama check
  ipcMain.handle('ollama:check', async () => {
    const ollamaUrl = store.get('ollamaUrl', 'http://localhost:11434');
    return new Promise((resolve) => {
      http.get(`${ollamaUrl}/api/version`, (res) => {
        resolve({ online: res.statusCode < 400, url: ollamaUrl });
      }).on('error', () => resolve({ online: false, url: ollamaUrl }));
    });
  });

  // Native file dialog for drag-and-drop fallback
  ipcMain.handle('dialog:openFile', async () => {
    const result = await dialog.showOpenDialog(mainWindow, {
      title: 'Add Document to Knowledge Vault',
      properties: ['openFile', 'multiSelections'],
      filters: [
        { name: 'Documents', extensions: ['pdf', 'docx', 'txt', 'csv'] },
        { name: 'Code Files', extensions: ['py', 'js', 'ts', 'json', 'md'] },
        { name: 'All Files', extensions: ['*'] }
      ]
    });
    return result;
  });

  // Window controls
  ipcMain.handle('window:minimize', () => mainWindow?.minimize());
  ipcMain.handle('window:maximize', () => {
    if (mainWindow?.isMaximized()) mainWindow.restore();
    else mainWindow?.maximize();
  });
  ipcMain.handle('window:close', () => mainWindow?.close());
  ipcMain.handle('window:isMaximized', () => mainWindow?.isMaximized() ?? false);

  // Open external
  ipcMain.handle('shell:openExternal', (_e, url) => shell.openExternal(url));

  // Theme sync
  ipcMain.handle('theme:set', (_e, theme) => {
    store.set('theme', theme);
    nativeTheme.themeSource = theme;
  });

  // Restart backend
  ipcMain.handle('backend:restart', async () => {
    if (backendProcess) {
      backendProcess.kill();
      backendProcess = null;
    }
    backendReady = false;
    await startBackend();
    return backendReady;
  });

  // First-run completion
  ipcMain.handle('wizard:complete', (_e, config) => {
    store.set('firstRun', false);
    if (config.ollamaUrl) store.set('ollamaUrl', config.ollamaUrl);
    if (config.defaultModel) store.set('defaultModel', config.defaultModel);
    mainWindow?.webContents.send('wizard:done', config);
  });
}

// ─── App Lifecycle ────────────────────────────────────────────────────────────
app.whenReady().then(async () => {
  createSplash();
  setupIPC();

  // Update splash status
  const updateSplash = (msg) => {
    if (splashWindow && !splashWindow.isDestroyed()) {
      splashWindow.webContents.send('splash:status', msg);
    }
  };

  try {
    if (!isDev) {
      updateSplash('Starting Nexa AI backend...');
      await startBackend();
      updateSplash('Backend ready!');
    } else {
      backendReady = true;
    }

    // Small pause to show splash branding
    await new Promise(r => setTimeout(r, isDev ? 800 : 1500));

    createMainWindow();
  } catch (err) {
    console.error('Startup failed:', err);
    dialog.showErrorBox('Nexa AI Startup Error', `Failed to start backend.\n\n${err.message}\n\nMake sure Python 3.10+ is installed and try again.`);
    app.quit();
  }
});

app.on('before-quit', () => {
  // Kill backend subprocess on exit
  if (backendProcess) {
    backendProcess.kill();
  }
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

app.on('activate', () => {
  if (mainWindow === null) createMainWindow();
  else { mainWindow.show(); mainWindow.focus(); }
});

// Security: prevent new window navigation
app.on('web-contents-created', (_e, contents) => {
  contents.on('will-navigate', (event, url) => {
    const validOrigins = [
      'http://localhost:3000',
      `http://localhost:${BACKEND_PORT}`,
      `http://127.0.0.1:${BACKEND_PORT}`
    ];
    const isValid = validOrigins.some(o => url.startsWith(o)) || url.startsWith('file://');
    if (!isValid) {
      event.preventDefault();
      shell.openExternal(url);
    }
  });
});
