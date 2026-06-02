/**
 * Render service - handles image composition via Electron IPC
 * Uses Sharp in the main process for high-quality compositing
 */

const api = window.electronAPI;

export const renderService = {
  /**
   * Composite photos onto a template
   * @param {Array} photos - Array of { dataUrl, slotIndex }
   * @param {object} template - Template data with canvas info and slots
   * @param {string} outputFilename - Optional custom filename
   * @returns {object} { success, outputPath, filename }
   */
  async compositePhotos(photos, template, outputFilename = null) {
    try {
      const result = await api.renderComposite({
        photos,
        template: {
          canvas_width: template.canvas_width,
          canvas_height: template.canvas_height,
          overlay_path: template.overlay_path,
          photo_slots_json: template.photo_slots_json,
        },
        outputFilename,
      });
      return result;
    } catch (error) {
      console.error('[Render] Error compositing:', error);
      throw error;
    }
  },

  /**
   * Generate a timestamp-based filename
   * @returns {string} Filename like photobooth_20250101_120000.jpg
   */
  generateFilename() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');
    return `photobooth_${year}${month}${day}_${hours}${minutes}${seconds}.jpg`;
  },
};

export default renderService;
