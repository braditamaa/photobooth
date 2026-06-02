const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const path = require('path');
const fs = require('fs');
const { initDatabase, getDb } = require('./database');
const { setupPrintHandlers } = require('./printHandler');
const { setupRenderHandlers } = require('./renderHandler');

let mainWindow;

// Determine if running in dev mode
const isDev = !app.isPackaged;

// Get app paths
function getAppPath(relativePath) {
  if (isDev) {
    return path.join(__dirname, '..', relativePath);
  }
  return path.join(process.resourcesPath, relativePath);
}

// Ensure required directories exist
function ensureDirectories() {
  const dirs = [
    path.join(__dirname, '..', 'output', 'raw'),
    path.join(__dirname, '..', 'output', 'final'),
    path.join(__dirname, '..', 'database'),
    path.join(__dirname, '..', 'assets', 'templates'),
    path.join(__dirname, '..', 'assets', 'thumbnails'),
    path.join(__dirname, '..', 'assets', 'logo'),
  ];
  dirs.forEach((dir) => {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  });
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1920,
    height: 1080,
    fullscreen: !isDev, // Fullscreen in production, windowed in dev
    kiosk: !isDev,
    frame: isDev, // Show frame in dev for easy closing
    resizable: isDev,
    backgroundColor: '#0a0a0a',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      webSecurity: !isDev, // Allow file:// in dev mode (loaded from http://localhost)
    },
    icon: path.join(__dirname, '..', 'assets', 'logo', 'icon.png'),
  });

  // Load the app
  if (isDev) {
    mainWindow.loadURL('http://localhost:5173');
    // Open DevTools in dev mode
    mainWindow.webContents.openDevTools({ mode: 'detach' });
  } else {
    mainWindow.loadFile(path.join(__dirname, '..', 'dist', 'index.html'));
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  // Prevent navigation away from the app
  mainWindow.webContents.on('will-navigate', (event) => {
    event.preventDefault();
  });
}

// ==========================================
// IPC Handlers
// ==========================================

function setupIpcHandlers() {
  const db = getDb();

  // ---------- Database Operations ----------
  ipcMain.handle('db:getPackages', () => {
    return db.prepare('SELECT * FROM packages WHERE is_active = 1').all();
  });

  ipcMain.handle('db:getTemplates', (event, activeOnly = true) => {
    if (activeOnly) {
      return db.prepare('SELECT * FROM templates WHERE is_active = 1').all();
    }
    return db.prepare('SELECT * FROM templates').all();
  });

  ipcMain.handle('db:getTemplate', (event, id) => {
    return db.prepare('SELECT * FROM templates WHERE id = ?').get(id);
  });

  ipcMain.handle('db:toggleTemplate', (event, id, isActive) => {
    db.prepare('UPDATE templates SET is_active = ? WHERE id = ?').run(isActive ? 1 : 0, id);
    return true;
  });

  ipcMain.handle('db:addTemplate', (event, template) => {
    const stmt = db.prepare(`
      INSERT INTO templates (name, thumbnail_path, overlay_path, canvas_width, canvas_height, photo_slots_json, is_active)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    const result = stmt.run(
      template.name,
      template.thumbnail_path,
      template.overlay_path,
      template.canvas_width,
      template.canvas_height,
      template.photo_slots_json,
      template.is_active ? 1 : 0
    );
    return result.lastInsertRowid;
  });

  ipcMain.handle('db:deleteTemplate', (event, id) => {
    db.prepare('DELETE FROM templates WHERE id = ?').run(id);
    return true;
  });

  // ---------- Session Operations ----------
  ipcMain.handle('db:createSession', (event, session) => {
    const stmt = db.prepare(`
      INSERT INTO sessions (package_name, template_name, total_photos, print_count, final_image_path, status)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    const result = stmt.run(
      session.package_name,
      session.template_name || '',
      session.total_photos || 0,
      session.print_count || 0,
      session.final_image_path || '',
      session.status || 'active'
    );
    return result.lastInsertRowid;
  });

  ipcMain.handle('db:updateSession', (event, id, updates) => {
    const fields = Object.keys(updates)
      .map((key) => `${key} = ?`)
      .join(', ');
    const values = Object.values(updates);
    db.prepare(`UPDATE sessions SET ${fields} WHERE id = ?`).run(...values, id);
    return true;
  });

  ipcMain.handle('db:getTodaySessions', () => {
    return db
      .prepare(
        `SELECT * FROM sessions WHERE date(created_at) = date('now', 'localtime') ORDER BY created_at DESC`
      )
      .all();
  });

  ipcMain.handle('db:getTodayStats', () => {
    const sessions = db
      .prepare(
        `SELECT COUNT(*) as total_sessions FROM sessions WHERE date(created_at) = date('now', 'localtime')`
      )
      .get();
    const prints = db
      .prepare(
        `SELECT COALESCE(SUM(print_count), 0) as total_prints FROM sessions WHERE date(created_at) = date('now', 'localtime')`
      )
      .get();
    return {
      totalSessions: sessions.total_sessions,
      totalPrints: prints.total_prints,
    };
  });

  // ---------- Settings Operations ----------
  ipcMain.handle('db:getSetting', (event, key) => {
    const row = db.prepare('SELECT value FROM settings WHERE key = ?').get(key);
    return row ? row.value : null;
  });

  ipcMain.handle('db:setSetting', (event, key, value) => {
    db.prepare('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)').run(key, value);
    return true;
  });

  ipcMain.handle('db:getAllSettings', () => {
    const rows = db.prepare('SELECT * FROM settings').all();
    const settings = {};
    rows.forEach((row) => {
      settings[row.key] = row.value;
    });
    return settings;
  });

  // ---------- Photo Operations ----------
  ipcMain.handle('db:savePhoto', (event, photo) => {
    const stmt = db.prepare(`
      INSERT INTO photos (session_id, photo_path, slot_index)
      VALUES (?, ?, ?)
    `);
    const result = stmt.run(photo.session_id, photo.photo_path, photo.slot_index);
    return result.lastInsertRowid;
  });

  // ---------- File Operations ----------
  ipcMain.handle('file:savePhoto', async (event, { dataUrl, filename, folder }) => {
    const base64Data = dataUrl.replace(/^data:image\/\w+;base64,/, '');
    const buffer = Buffer.from(base64Data, 'base64');
    const outputDir = path.join(__dirname, '..', 'output', folder || 'raw');
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }
    const filePath = path.join(outputDir, filename);
    fs.writeFileSync(filePath, buffer);
    return filePath;
  });

  ipcMain.handle('file:getOutputPath', (event, folder) => {
    return path.join(__dirname, '..', 'output', folder || 'raw');
  });

  ipcMain.handle('file:getAssetsPath', () => {
    return isDev
      ? path.join(__dirname, '..', 'assets')
      : path.join(process.resourcesPath, 'assets');
  });

  ipcMain.handle('file:getAbsolutePath', (event, relativePath) => {
    if (isDev) {
      return path.join(__dirname, '..', relativePath);
    }
    return path.join(process.resourcesPath, relativePath);
  });

  // ---------- Read file as data URL (for Preview image display) ----------
  ipcMain.handle('file:readAsDataUrl', async (event, filePath) => {
    try {
      if (!filePath || !fs.existsSync(filePath)) {
        console.error('[File] File not found:', filePath);
        return null;
      }
      const buffer = fs.readFileSync(filePath);
      const ext = path.extname(filePath).toLowerCase();
      const mimeTypes = {
        '.jpg': 'image/jpeg',
        '.jpeg': 'image/jpeg',
        '.png': 'image/png',
        '.gif': 'image/gif',
        '.webp': 'image/webp',
      };
      const mime = mimeTypes[ext] || 'image/jpeg';
      return `data:${mime};base64,${buffer.toString('base64')}`;
    } catch (error) {
      console.error('[File] Error reading file as data URL:', error);
      return null;
    }
  });

  // ---------- App Control ----------
  ipcMain.handle('app:toggleFullscreen', () => {
    if (mainWindow) {
      mainWindow.setFullScreen(!mainWindow.isFullScreen());
    }
  });

  ipcMain.handle('app:toggleKiosk', () => {
    if (mainWindow) {
      mainWindow.setKiosk(!mainWindow.isKiosk());
    }
  });

  ipcMain.handle('app:quit', () => {
    app.quit();
  });
}

// ==========================================
// App Lifecycle
// ==========================================

app.whenReady().then(() => {
  ensureDirectories();
  initDatabase();
  setupIpcHandlers();
  setupPrintHandlers(ipcMain);
  setupRenderHandlers(ipcMain);
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception:', error);
});
