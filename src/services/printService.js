/**
 * Print service - handles printing through Electron IPC
 * Supports both dialog-based and silent printing
 */

const api = window.electronAPI;

export const printService = {
  /**
   * Print an image with print dialog
   * @param {string} imagePath - Path to the image file
   * @param {number} copies - Number of copies
   */
  async printWithDialog(imagePath, copies = 1) {
    try {
      const result = await api.printImage({
        imagePath,
        silent: false,
        copies,
      });
      return result;
    } catch (error) {
      console.error('[Print] Error printing with dialog:', error);
      throw error;
    }
  },

  /**
   * Print an image silently (no dialog)
   * @param {string} imagePath - Path to the image file
   * @param {string} printerName - Printer name
   * @param {number} copies - Number of copies
   */
  async printSilent(imagePath, printerName = '', copies = 1) {
    try {
      const result = await api.printImage({
        imagePath,
        silent: true,
        printerName,
        copies,
      });
      return result;
    } catch (error) {
      console.error('[Print] Error silent printing:', error);
      throw error;
    }
  },

  /**
   * Get list of available printers
   * @returns {Array} List of printer objects
   */
  async getPrinters() {
    try {
      return await api.getPrinters();
    } catch (error) {
      console.error('[Print] Error getting printers:', error);
      return [];
    }
  },

  /**
   * Print based on settings (auto or dialog)
   * @param {string} imagePath - Path to the image file
   * @param {object} settings - App settings
   * @param {number} copies - Number of copies
   */
  async print(imagePath, settings = {}, copies = 1) {
    const autoPrint = settings.auto_print === '1';
    const printerName = settings.printer_name || '';

    if (autoPrint && printerName) {
      return this.printSilent(imagePath, printerName, copies);
    }
    return this.printWithDialog(imagePath, copies);
  },
};

export default printService;
