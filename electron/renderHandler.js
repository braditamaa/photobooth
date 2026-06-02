const sharp = require('sharp');
const path = require('path');
const fs = require('fs');

/**
 * Setup render/composite IPC handlers
 * Uses Sharp for high-quality image composition
 * @param {Electron.IpcMain} ipcMain
 */
function setupRenderHandlers(ipcMain) {
  /**
   * Composite photos onto a template
   * Options:
   * - photos: array of { dataUrl, slotIndex }
   * - template: { canvas_width, canvas_height, overlay_path, photo_slots_json }
   * - outputFilename: string (optional, auto-generated if not provided)
   */
  ipcMain.handle('render:composite', async (event, options) => {
    const { photos, template, outputFilename } = options;

    try {
      const photoSlots = JSON.parse(template.photo_slots_json);
      const canvasWidth = template.canvas_width || 1200;
      const canvasHeight = template.canvas_height || 1800;

      // Create the base canvas (white background)
      let composite = sharp({
        create: {
          width: canvasWidth,
          height: canvasHeight,
          channels: 4,
          background: { r: 255, g: 255, b: 255, alpha: 1 },
        },
      }).png();

      // Prepare composition layers
      const layers = [];

      // Add each photo to its slot
      for (const photo of photos) {
        const slot = photoSlots[photo.slotIndex];
        if (!slot) continue;

        // Convert data URL to buffer
        let photoBuffer;
        if (photo.dataUrl.startsWith('data:')) {
          const base64Data = photo.dataUrl.replace(/^data:image\/\w+;base64,/, '');
          photoBuffer = Buffer.from(base64Data, 'base64');
        } else if (fs.existsSync(photo.dataUrl)) {
          // It's a file path
          photoBuffer = fs.readFileSync(photo.dataUrl);
        } else {
          console.error('[Render] Invalid photo source:', photo.dataUrl.substring(0, 50));
          continue;
        }

        // Resize photo to fit the slot
        const resizedPhoto = await sharp(photoBuffer)
          .resize(slot.width, slot.height, {
            fit: 'cover',
            position: 'centre',
          })
          .png()
          .toBuffer();

        layers.push({
          input: resizedPhoto,
          left: slot.x,
          top: slot.y,
        });
      }

      // Add template overlay if it exists
      const overlayPath = path.join(__dirname, '..', template.overlay_path);
      if (template.overlay_path && fs.existsSync(overlayPath)) {
        const overlayBuffer = await sharp(overlayPath)
          .resize(canvasWidth, canvasHeight, {
            fit: 'contain',
            background: { r: 0, g: 0, b: 0, alpha: 0 },
          })
          .png()
          .toBuffer();

        layers.push({
          input: overlayBuffer,
          left: 0,
          top: 0,
        });
      }

      // Compose all layers
      const result = await composite.composite(layers).jpeg({ quality: 95 }).toBuffer();

      // Generate output filename
      const now = new Date();
      const timestamp = now
        .toISOString()
        .replace(/[-:T]/g, '')
        .replace(/\..+/, '')
        .substring(0, 15);
      const finalFilename = outputFilename || `photobooth_${timestamp}.jpg`;

      // Save to output/final/
      const outputDir = path.join(__dirname, '..', 'output', 'final');
      if (!fs.existsSync(outputDir)) {
        fs.mkdirSync(outputDir, { recursive: true });
      }
      const outputPath = path.join(outputDir, finalFilename);
      fs.writeFileSync(outputPath, result);

      console.log('[Render] Composite saved to:', outputPath);
      return {
        success: true,
        outputPath: outputPath,
        filename: finalFilename,
      };
    } catch (error) {
      console.error('[Render] Error compositing:', error);
      throw error;
    }
  });
}

module.exports = { setupRenderHandlers };
