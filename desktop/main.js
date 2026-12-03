/*
 * NANYA Gestion - application desktop.
 * Démarre le serveur Spring Boot embarqué (qui sert aussi l'interface React),
 * attend qu'il soit prêt puis l'affiche dans une fenêtre native.
 */
const { app, BrowserWindow, ipcMain, Menu, shell, dialog } = require('electron');
const { spawn, execFile } = require('child_process');
const fs = require('fs');
const path = require('path');
const http = require('http');
const net = require('net');

const DEMO = process.argv.includes('--demo');
// Le mode démo a son propre dossier de données : il peut tourner à côté de l'application réelle
if (DEMO) app.setPath('userData', `${app.getPath('userData')} (démo)`);
const CONFIG_FILE = path.join(app.getPath('userData'), 'config.json');
const LOG_FILE = path.join(app.getPath('userData'), 'serveur.log');

const DEFAULT_CONFIG = {
  dbHost: 'localhost',
  dbPort: 5432,
  dbName: 'nanya',
  dbUser: 'postgres',
  dbPassword: '',
  port: 8085,
};

let backend = null;
let mainWindow = null;
let splash = null;
let setupWindow = null;
let quitting = false;

// ------------------------------------------------------------------ configuration

function loadConfig() {
  try {
    return { ...DEFAULT_CONFIG, ...JSON.parse(fs.readFileSync(CONFIG_FILE, 'utf8')) };
  } catch {
    return null;
  }
}

function saveConfig(cfg) {
  fs.mkdirSync(path.dirname(CONFIG_FILE), { recursive: true });
  fs.writeFileSync(CONFIG_FILE, JSON.stringify(cfg, null, 2), 'utf8');
}

function jarPath() {
  return app.isPackaged
    ? path.join(process.resourcesPath, 'backend', 'nanya-backend.jar')
    : path.join(__dirname, '..', 'backend', 'target', 'nanya-backend.jar');
}

/** Java embarqué (dossier jre) en priorité, sinon JAVA_HOME, sinon le PATH. */
function javaPath() {
  const candidates = [
    app.isPackaged ? path.join(process.resourcesPath, 'jre', 'bin', 'java.exe') : path.join(__dirname, 'jre', 'bin', 'java.exe'),
  ];
  const jh = (process.env.JAVA_HOME || '').replace(/"/g, '');
  if (jh) candidates.push(path.join(jh, 'bin', 'java.exe'));
  for (const c of candidates) if (fs.existsSync(c)) return c;
  return 'java';
}

// ------------------------------------------------------------------ serveur

function portLibre(port) {
  return new Promise((resolve) => {
    const s = net.createServer();
    s.once('error', () => resolve(false));
    s.once('listening', () => s.close(() => resolve(true)));
    s.listen(port, '127.0.0.1');
  });
}

function health(port) {
  return new Promise((resolve) => {
    const req = http.get({ host: '127.0.0.1', port, path: '/actuator/health/readiness', timeout: 2000 }, (res) => {
      let body = '';
      res.on('data', (d) => (body += d));
      res.on('end', () => resolve(res.statusCode === 200 && body.includes('UP')));
    });
    req.on('error', () => resolve(false));
    req.on('timeout', () => { req.destroy(); resolve(false); });
  });
}

function startBackend(cfg) {
  return new Promise(async (resolve, reject) => {
    const port = Number(cfg.port) || 8085;
    // Une instance du serveur tourne déjà (ex. relance rapide) : on la réutilise
    if (await health(port)) return resolve(port);
    if (!(await portLibre(port))) {
      return reject(new Error(`Le port ${port} est déjà utilisé par un autre programme. Changez-le dans la configuration.`));
    }

    const jar = jarPath();
    if (!fs.existsSync(jar)) return reject(new Error(`Serveur introuvable : ${jar}`));

    const args = ['-Xms128m', '-Xmx768m', '-Dfile.encoding=UTF-8', '-jar', jar];
    if (DEMO) args.push('--spring.profiles.active=demo');
    const env = {
      ...process.env,
      NANYA_PORT: String(port),
      NANYA_DB_URL: `jdbc:postgresql://${cfg.dbHost}:${cfg.dbPort}/${cfg.dbName}`,
      NANYA_DB_USER: cfg.dbUser,
      NANYA_DB_PASSWORD: cfg.dbPassword,
    };

    const log = fs.createWriteStream(LOG_FILE, { flags: 'w' });
    backend = spawn(javaPath(), args, { env, windowsHide: true });
    backend.stdout.pipe(log);
    backend.stderr.pipe(log);

    let settled = false;
    backend.on('error', (e) => {
      if (!settled) {
        settled = true;
        reject(new Error(e.code === 'ENOENT'
          ? 'Java 17 ou supérieur est introuvable. Installez Java (ou placez un JRE dans le dossier "jre").'
          : e.message));
      }
    });
    backend.on('exit', (code) => {
      backend = null;
      if (!settled) {
        settled = true;
        reject(new Error(`Le serveur s'est arrêté (code ${code}).\n\n${derniereErreur()}`));
      } else if (!quitting && mainWindow) {
        dialog.showErrorBox('NANYA Gestion', `Le serveur s'est arrêté de façon inattendue.\n\n${derniereErreur()}`);
      }
    });

    const debut = Date.now();
    const poll = async () => {
      if (settled) return;
      if (await health(port)) {
        settled = true;
        return resolve(port);
      }
      if (Date.now() - debut > 120000) {
        settled = true;
        stopBackend();
        return reject(new Error('Le serveur ne répond pas après 2 minutes.\n\n' + derniereErreur()));
      }
      setTimeout(poll, 700);
    };
    setTimeout(poll, 1500);
  });
}

/** Extrait du journal du serveur expliquant l'échec (connexion base, mot de passe...). */
function derniereErreur() {
  try {
    const txt = fs.readFileSync(LOG_FILE, 'utf8');
    if (/password authentication failed|authentification par mot de passe/i.test(txt)) {
      return 'Connexion à PostgreSQL refusée : utilisateur ou mot de passe incorrect.';
    }
    if (/Connection to .* refused|Connection refused/i.test(txt)) {
      return 'PostgreSQL ne répond pas : vérifiez que le service est démarré et l\'adresse/port.';
    }
    const lines = txt.split(/\r?\n/).filter((l) => /ERROR|Caused by|Exception/.test(l));
    return lines.slice(-4).join('\n').slice(0, 800) || `Consultez le journal : ${LOG_FILE}`;
  } catch {
    return '';
  }
}

function stopBackend() {
  if (!backend) return;
  const pid = backend.pid;
  backend = null;
  if (process.platform === 'win32') execFile('taskkill', ['/pid', String(pid), '/T', '/F'], () => {});
  else process.kill(pid);
}

// ------------------------------------------------------------------ fenêtres

function createSplash() {
  splash = new BrowserWindow({
    width: 460, height: 300, frame: false, resizable: false, show: false, center: true,
    backgroundColor: '#1b2a44', icon: path.join(__dirname, 'assets', 'icon.png'),
  });
  splash.loadFile(path.join(__dirname, 'ui', 'splash.html'));
  splash.once('ready-to-show', () => splash.show());
}

function createSetup(message) {
  if (setupWindow) {
    setupWindow.show();
    setupWindow.focus();
    setupWindow.webContents.send('setup:error', message || null);
    return;
  }
  setupWindow = new BrowserWindow({
    width: 560, height: 640, resizable: false, show: false, title: 'NANYA Gestion - Configuration',
    backgroundColor: '#f3f5f9', icon: path.join(__dirname, 'assets', 'icon.png'),
    webPreferences: { preload: path.join(__dirname, 'preload.js') },
  });
  setupWindow.setMenu(null);
  setupWindow.loadFile(path.join(__dirname, 'ui', 'setup.html'), { query: { error: message || '' } });
  setupWindow.once('ready-to-show', () => setupWindow.show());
  setupWindow.on('closed', () => {
    setupWindow = null;
    if (!mainWindow && !backend) app.quit();
  });
}

function createMain(port) {
  mainWindow = new BrowserWindow({
    width: 1440, height: 900, minWidth: 1100, minHeight: 680, show: false, title: 'NANYA Gestion',
    backgroundColor: '#f3f5f9', icon: path.join(__dirname, 'assets', 'icon.png'),
    webPreferences: { contextIsolation: true, sandbox: true },
  });
  mainWindow.loadURL(`http://127.0.0.1:${port}/`);
  mainWindow.once('ready-to-show', () => {
    if (splash) { splash.destroy(); splash = null; }
    mainWindow.maximize();
    mainWindow.show();
  });
  // Liens externes dans le navigateur par défaut
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: 'deny' };
  });
  mainWindow.on('closed', () => { mainWindow = null; });

  const menu = Menu.buildFromTemplate([
    {
      label: 'Fichier',
      submenu: [
        { label: 'Imprimer', accelerator: 'CmdOrCtrl+P', click: () => mainWindow?.webContents.print() },
        { type: 'separator' },
        { label: 'Configuration de la base de données...', click: () => createSetup() },
        { label: 'Ouvrir le journal du serveur', click: () => shell.openPath(LOG_FILE) },
        { type: 'separator' },
        { label: 'Quitter', role: 'quit' },
      ],
    },
    {
      label: 'Affichage',
      submenu: [
        { label: 'Actualiser', accelerator: 'F5', click: () => mainWindow?.webContents.reload() },
        { label: 'Zoom avant', role: 'zoomIn' },
        { label: 'Zoom arrière', role: 'zoomOut' },
        { label: 'Taille réelle', role: 'resetZoom' },
        { type: 'separator' },
        { label: 'Plein écran', role: 'togglefullscreen' },
        { label: 'Outils de développement', accelerator: 'F12', role: 'toggleDevTools' },
      ],
    },
    {
      label: 'Aide',
      submenu: [
        {
          label: 'À propos de NANYA Gestion',
          click: () => dialog.showMessageBox(mainWindow, {
            type: 'info', title: 'À propos', message: 'NANYA Gestion',
            detail: `Version ${app.getVersion()}\nTransport · Ventes · Comptabilité · RH`,
          }),
        },
      ],
    },
  ]);
  Menu.setApplicationMenu(menu);
}

async function demarrer() {
  const cfg = DEMO ? { ...DEFAULT_CONFIG, port: 8086 } : loadConfig();
  // Toujours ouvrir la fenêtre suivante AVANT de fermer la précédente,
  // sinon Electron considère que toutes les fenêtres sont fermées et quitte.
  if (!cfg) {
    createSetup();
    closeSplash();
    return;
  }
  if (!splash) createSplash();
  try {
    const port = await startBackend(cfg);
    createMain(port);
    if (setupWindow) { setupWindow.destroy(); setupWindow = null; }
  } catch (e) {
    createSetup(e.message);
    closeSplash();
  }
}

function closeSplash() {
  if (splash) { splash.destroy(); splash = null; }
}

// ------------------------------------------------------------------ IPC (écran de configuration)

ipcMain.handle('config:get', () => loadConfig() || DEFAULT_CONFIG);

ipcMain.handle('config:test', async (_e, cfg) => {
  const { Client } = require('pg');
  const client = new Client({
    host: cfg.dbHost, port: Number(cfg.dbPort), user: cfg.dbUser, password: cfg.dbPassword,
    database: 'postgres', connectionTimeoutMillis: 5000,
  });
  try {
    await client.connect();
    const r = await client.query('SELECT 1 FROM pg_database WHERE datname = $1', [cfg.dbName]);
    await client.end();
    return { ok: true, message: r.rowCount ? `Connexion réussie. La base « ${cfg.dbName} » existe.` : `Connexion réussie. La base « ${cfg.dbName} » sera créée au démarrage.` };
  } catch (e) {
    try { await client.end(); } catch { /* ignore */ }
    const msg = /password authentication failed/i.test(e.message) ? 'Utilisateur ou mot de passe incorrect.'
      : /ECONNREFUSED/.test(e.message) ? 'PostgreSQL ne répond pas à cette adresse / ce port.' : e.message;
    return { ok: false, message: msg };
  }
});

ipcMain.handle('config:save', async (_e, cfg) => {
  saveConfig({ ...DEFAULT_CONFIG, ...cfg, dbPort: Number(cfg.dbPort), port: Number(cfg.port) });
  stopBackend();
  if (mainWindow) { mainWindow.destroy(); mainWindow = null; }
  if (setupWindow) setupWindow.hide();
  createSplash();
  setTimeout(demarrer, 800);
  return true;
});

// ------------------------------------------------------------------ cycle de vie

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', () => {
    const w = mainWindow || setupWindow;
    if (w) { if (w.isMinimized()) w.restore(); w.focus(); }
  });

  app.whenReady().then(() => {
    Menu.setApplicationMenu(null);
    createSplash();
    demarrer();
  });

  app.on('before-quit', () => { quitting = true; stopBackend(); });
  app.on('window-all-closed', () => { if (!setupWindow) app.quit(); });
}

