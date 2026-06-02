/**
 * Session service - manages photobooth session state
 * Tracks current session through the entire flow:
 * Payment → Template → Capture → Preview → Print/Complete
 */

import dbService from './database';

/**
 * Session state object
 */
let currentSession = {
  id: null,
  packageName: '',
  packagePrintCount: 0,
  isDigitalOnly: false,
  templateId: null,
  templateName: '',
  template: null,
  photos: [], // Array of { dataUrl, slotIndex, filePath }
  finalImagePath: '',
  status: 'idle', // idle, active, capturing, rendering, preview, completed
};

export const sessionService = {
  /**
   * Get current session state
   */
  getSession() {
    return { ...currentSession };
  },

  /**
   * Start a new session with selected package
   * @param {object} selectedPackage - The selected package
   * @returns {number} Session ID
   */
  async startSession(selectedPackage) {
    // Create session in database
    const sessionId = await dbService.createSession({
      package_name: selectedPackage.name,
      template_name: '',
      total_photos: 0,
      print_count: 0,
      final_image_path: '',
      status: 'active',
    });

    // Update local state
    currentSession = {
      id: sessionId,
      packageName: selectedPackage.name,
      packagePrintCount: selectedPackage.print_count,
      isDigitalOnly: selectedPackage.is_digital_only === 1,
      templateId: null,
      templateName: '',
      template: null,
      photos: [],
      finalImagePath: '',
      status: 'active',
    };

    console.log('[Session] Started session:', sessionId);
    return sessionId;
  },

  /**
   * Set the selected template for the current session
   * @param {object} template - The selected template
   */
  async setTemplate(template) {
    currentSession.templateId = template.id;
    currentSession.templateName = template.name;
    currentSession.template = template;

    // Parse photo slots to know how many photos needed
    const slots = JSON.parse(template.photo_slots_json);
    currentSession.totalPhotosNeeded = slots.length;

    // Update database
    if (currentSession.id) {
      await dbService.updateSession(currentSession.id, {
        template_name: template.name,
        total_photos: slots.length,
      });
    }

    console.log('[Session] Template set:', template.name, `(${slots.length} photos)`);
  },

  /**
   * Add a captured photo to the session
   * @param {string} dataUrl - Photo data URL
   * @param {number} slotIndex - Which slot this photo is for
   * @param {string} filePath - Saved file path
   */
  addPhoto(dataUrl, slotIndex, filePath = '') {
    currentSession.photos.push({ dataUrl, slotIndex, filePath });
    console.log(
      `[Session] Photo ${currentSession.photos.length}/${currentSession.totalPhotosNeeded} captured`
    );
  },

  /**
   * Check if all photos are captured
   */
  isAllPhotosCaptured() {
    return currentSession.photos.length >= (currentSession.totalPhotosNeeded || 0);
  },

  /**
   * Get the number of photos still needed
   */
  getPhotosRemaining() {
    return Math.max(0, (currentSession.totalPhotosNeeded || 0) - currentSession.photos.length);
  },

  /**
   * Set the final rendered image path
   * @param {string} imagePath - Path to the final composited image
   */
  async setFinalImage(imagePath) {
    currentSession.finalImagePath = imagePath;
    currentSession.status = 'preview';

    if (currentSession.id) {
      await dbService.updateSession(currentSession.id, {
        final_image_path: imagePath,
        status: 'preview',
      });
    }
  },

  /**
   * Record a print action
   * @param {number} copies - Number of copies printed
   */
  async recordPrint(copies = 1) {
    if (currentSession.id) {
      const currentPrints =
        (
          await dbService
            .getTodaySessions()
            .then((sessions) => sessions.find((s) => s.id === currentSession.id))
        )?.print_count || 0;

      await dbService.updateSession(currentSession.id, {
        print_count: currentPrints + copies,
      });
    }
  },

  /**
   * Complete the current session
   */
  async completeSession() {
    currentSession.status = 'completed';

    if (currentSession.id) {
      await dbService.updateSession(currentSession.id, {
        status: 'completed',
      });
    }

    console.log('[Session] Session completed:', currentSession.id);
  },

  /**
   * Reset session for retake
   */
  resetPhotos() {
    currentSession.photos = [];
    currentSession.finalImagePath = '';
    currentSession.status = 'active';
    console.log('[Session] Photos reset for retake');
  },

  /**
   * Fully reset session (back to payment gate)
   */
  async resetSession() {
    if (currentSession.id && currentSession.status !== 'completed') {
      await dbService.updateSession(currentSession.id, {
        status: 'cancelled',
      });
    }

    currentSession = {
      id: null,
      packageName: '',
      packagePrintCount: 0,
      isDigitalOnly: false,
      templateId: null,
      templateName: '',
      template: null,
      photos: [],
      finalImagePath: '',
      status: 'idle',
    };

    console.log('[Session] Session fully reset');
  },
};

export default sessionService;
