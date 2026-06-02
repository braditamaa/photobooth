/**
 * Database service - wrapper for Electron IPC database calls
 * Provides a clean API for the renderer process to interact with SQLite
 */

const api = window.electronAPI;

export const dbService = {
  // ==========================================
  // Packages
  // ==========================================
  async getPackages() {
    try {
      return await api.getPackages();
    } catch (error) {
      console.error('[DB] Error getting packages:', error);
      return [];
    }
  },

  // ==========================================
  // Templates
  // ==========================================
  async getTemplates(activeOnly = true) {
    try {
      return await api.getTemplates(activeOnly);
    } catch (error) {
      console.error('[DB] Error getting templates:', error);
      return [];
    }
  },

  async getTemplate(id) {
    try {
      return await api.getTemplate(id);
    } catch (error) {
      console.error('[DB] Error getting template:', error);
      return null;
    }
  },

  async toggleTemplate(id, isActive) {
    try {
      return await api.toggleTemplate(id, isActive);
    } catch (error) {
      console.error('[DB] Error toggling template:', error);
      return false;
    }
  },

  async addTemplate(template) {
    try {
      return await api.addTemplate(template);
    } catch (error) {
      console.error('[DB] Error adding template:', error);
      return null;
    }
  },

  async deleteTemplate(id) {
    try {
      return await api.deleteTemplate(id);
    } catch (error) {
      console.error('[DB] Error deleting template:', error);
      return false;
    }
  },

  // ==========================================
  // Sessions
  // ==========================================
  async createSession(session) {
    try {
      return await api.createSession(session);
    } catch (error) {
      console.error('[DB] Error creating session:', error);
      return null;
    }
  },

  async updateSession(id, updates) {
    try {
      return await api.updateSession(id, updates);
    } catch (error) {
      console.error('[DB] Error updating session:', error);
      return false;
    }
  },

  async getTodaySessions() {
    try {
      return await api.getTodaySessions();
    } catch (error) {
      console.error('[DB] Error getting today sessions:', error);
      return [];
    }
  },

  async getTodayStats() {
    try {
      return await api.getTodayStats();
    } catch (error) {
      console.error('[DB] Error getting stats:', error);
      return { totalSessions: 0, totalPrints: 0 };
    }
  },

  // ==========================================
  // Settings
  // ==========================================
  async getSetting(key) {
    try {
      return await api.getSetting(key);
    } catch (error) {
      console.error('[DB] Error getting setting:', error);
      return null;
    }
  },

  async setSetting(key, value) {
    try {
      return await api.setSetting(key, value);
    } catch (error) {
      console.error('[DB] Error setting value:', error);
      return false;
    }
  },

  async getAllSettings() {
    try {
      return await api.getAllSettings();
    } catch (error) {
      console.error('[DB] Error getting all settings:', error);
      return {};
    }
  },

  // ==========================================
  // Photos
  // ==========================================
  async savePhotoRecord(photo) {
    try {
      return await api.savePhotoRecord(photo);
    } catch (error) {
      console.error('[DB] Error saving photo record:', error);
      return null;
    }
  },
};

export default dbService;
