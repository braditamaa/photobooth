const { contextBridge, ipcRenderer } = require('electron');

/**
 * Preload script - exposes safe IPC methods to the renderer process
 * via contextBridge. All communication between renderer and main
 * process goes through these channels.
 */
contextBridge.exposeInMainWorld('electronAPI', {
  // ==========================================
  // Database - Packages
  // ==========================================
  getPackages: () => ipcRenderer.invoke('db:getPackages'),

  // ==========================================
  // Database - Templates
  // ==========================================
  getTemplates: (activeOnly) => ipcRenderer.invoke('db:getTemplates', activeOnly),
  getTemplate: (id) => ipcRenderer.invoke('db:getTemplate', id),
  toggleTemplate: (id, isActive) => ipcRenderer.invoke('db:toggleTemplate', id, isActive),
  addTemplate: (template) => ipcRenderer.invoke('db:addTemplate', template),
  deleteTemplate: (id) => ipcRenderer.invoke('db:deleteTemplate', id),

  // ==========================================
  // Database - Sessions
  // ==========================================
  createSession: (session) => ipcRenderer.invoke('db:createSession', session),
  updateSession: (id, updates) => ipcRenderer.invoke('db:updateSession', id, updates),
  getTodaySessions: () => ipcRenderer.invoke('db:getTodaySessions'),
  getTodayStats: () => ipcRenderer.invoke('db:getTodayStats'),

  // ==========================================
  // Database - Settings
  // ==========================================
  getSetting: (key) => ipcRenderer.invoke('db:getSetting', key),
  setSetting: (key, value) => ipcRenderer.invoke('db:setSetting', key, value),
  getAllSettings: () => ipcRenderer.invoke('db:getAllSettings'),

  // ==========================================
  // Database - Photos
  // ==========================================
  savePhotoRecord: (photo) => ipcRenderer.invoke('db:savePhoto', photo),

  // ==========================================
  // File Operations
  // ==========================================
  savePhoto: (data) => ipcRenderer.invoke('file:savePhoto', data),
  getOutputPath: (folder) => ipcRenderer.invoke('file:getOutputPath', folder),
  getAssetsPath: () => ipcRenderer.invoke('file:getAssetsPath'),
  getAbsolutePath: (relativePath) => ipcRenderer.invoke('file:getAbsolutePath', relativePath),
  readFileAsDataUrl: (filePath) => ipcRenderer.invoke('file:readAsDataUrl', filePath),

  // ==========================================
  // Print Operations
  // ==========================================
  printImage: (options) => ipcRenderer.invoke('print:image', options),
  getPrinters: () => ipcRenderer.invoke('print:getPrinters'),

  // ==========================================
  // Render Operations (Sharp image composition)
  // ==========================================
  renderComposite: (options) => ipcRenderer.invoke('render:composite', options),

  // ==========================================
  // App Control
  // ==========================================
  toggleFullscreen: () => ipcRenderer.invoke('app:toggleFullscreen'),
  toggleKiosk: () => ipcRenderer.invoke('app:toggleKiosk'),
  quitApp: () => ipcRenderer.invoke('app:quit'),
});
