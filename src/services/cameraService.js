/**
 * Camera service - handles webcam access and photo capture
 * Currently uses WebRTC getUserMedia. Structured for future DSLR integration.
 */

export const cameraService = {
  /**
   * Get available video devices
   * @returns {Array} List of video input devices
   */
  async getDevices() {
    try {
      const devices = await navigator.mediaDevices.enumerateDevices();
      return devices.filter((device) => device.kind === 'videoinput');
    } catch (error) {
      console.error('[Camera] Error enumerating devices:', error);
      return [];
    }
  },

  /**
   * Start webcam stream
   * @param {string} deviceId - Optional specific device ID
   * @param {object} resolution - { width, height } defaults to 1280x720
   * @returns {MediaStream} The webcam media stream
   */
  async startStream(deviceId = null, resolution = { width: 1280, height: 720 }) {
    try {
      const constraints = {
        video: {
          width: { ideal: resolution.width },
          height: { ideal: resolution.height },
          facingMode: 'user',
        },
        audio: false,
      };

      if (deviceId) {
        constraints.video.deviceId = { exact: deviceId };
      }

      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      console.log('[Camera] Stream started successfully');
      return stream;
    } catch (error) {
      console.error('[Camera] Error starting stream:', error);
      throw error;
    }
  },

  /**
   * Stop webcam stream
   * @param {MediaStream} stream - The stream to stop
   */
  stopStream(stream) {
    if (stream) {
      stream.getTracks().forEach((track) => {
        track.stop();
      });
      console.log('[Camera] Stream stopped');
    }
  },

  /**
   * Capture a frame from a video element
   * @param {HTMLVideoElement} videoElement - The video element showing the stream
   * @param {boolean} mirror - Whether to mirror the capture (selfie mode)
   * @returns {string} Base64 data URL of the captured frame
   */
  captureFrame(videoElement, mirror = true) {
    const canvas = document.createElement('canvas');
    canvas.width = videoElement.videoWidth;
    canvas.height = videoElement.videoHeight;

    const ctx = canvas.getContext('2d');

    if (mirror) {
      ctx.translate(canvas.width, 0);
      ctx.scale(-1, 1);
    }

    ctx.drawImage(videoElement, 0, 0, canvas.width, canvas.height);

    const dataUrl = canvas.toDataURL('image/jpeg', 0.95);
    return dataUrl;
  },

  /**
   * Save a captured photo to the file system
   * @param {string} dataUrl - Base64 data URL
   * @param {string} filename - Target filename
   * @param {string} folder - 'raw' or 'final'
   * @returns {string} Full path of saved file
   */
  async saveCapture(dataUrl, filename, folder = 'raw') {
    try {
      const api = window.electronAPI;
      const filePath = await api.savePhoto({
        dataUrl,
        filename,
        folder,
      });
      console.log('[Camera] Photo saved to:', filePath);
      return filePath;
    } catch (error) {
      console.error('[Camera] Error saving capture:', error);
      throw error;
    }
  },

  /**
   * Generate a filename for a raw capture
   * @param {number} sessionId - Current session ID
   * @param {number} slotIndex - Photo slot index
   * @returns {string} Filename
   */
  generateRawFilename(sessionId, slotIndex) {
    const now = new Date();
    const timestamp = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}_${String(now.getHours()).padStart(2, '0')}${String(now.getMinutes()).padStart(2, '0')}${String(now.getSeconds()).padStart(2, '0')}`;
    return `raw_s${sessionId}_slot${slotIndex}_${timestamp}.jpg`;
  },

  // ==========================================
  // Future DSLR Integration Points
  // ==========================================

  /**
   * [FUTURE] Connect to a DSLR/Mirrorless camera
   * Will use gphoto2 or camera SDK
   */
  async connectDSLR() {
    console.warn('[Camera] DSLR connection not yet implemented');
    return false;
  },

  /**
   * [FUTURE] Capture from DSLR
   * Will trigger shutter and download the photo
   */
  async captureDSLR() {
    console.warn('[Camera] DSLR capture not yet implemented');
    return null;
  },
};

export default cameraService;
