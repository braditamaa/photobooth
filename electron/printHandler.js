const { BrowserWindow } = require('electron');

/**
 * Setup print-related IPC handlers
 * @param {Electron.IpcMain} ipcMain
 */
function setupPrintHandlers(ipcMain) {
  /**
   * Print an image file
   * Options:
   * - imagePath: path to the image to print
   * - silent: boolean, if true prints without dialog
   * - printerName: string, specific printer name (optional)
   * - copies: number of copies
   */
  ipcMain.handle('print:image', async (event, options = {}) => {
    const { imagePath, silent = false, printerName = '', copies = 1 } = options;

    try {
      // Create a hidden window for printing
      const printWindow = new BrowserWindow({
        show: false,
        width: 800,
        height: 600,
        webPreferences: {
          contextIsolation: true,
          nodeIntegration: false,
        },
      });

      // Load a simple HTML page with the image
      const htmlContent = `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            * { margin: 0; padding: 0; }
            body {
              display: flex;
              justify-content: center;
              align-items: center;
              width: 100%;
              height: 100vh;
            }
            img {
              max-width: 100%;
              max-height: 100%;
              object-fit: contain;
            }
            @media print {
              body { margin: 0; }
              img {
                width: 100%;
                height: auto;
                page-break-inside: avoid;
              }
            }
          </style>
        </head>
        <body>
          <img src="file://${imagePath.replace(/\\/g, '/')}" />
        </body>
        </html>
      `;

      await printWindow.loadURL(
        `data:text/html;charset=utf-8,${encodeURIComponent(htmlContent)}`
      );

      // Wait a moment for the image to load
      await new Promise((resolve) => setTimeout(resolve, 500));

      // Print options
      const printOptions = {
        silent: silent,
        printBackground: true,
        copies: copies,
        margins: {
          marginType: 'none',
        },
      };

      if (printerName) {
        printOptions.deviceName = printerName;
      }

      return new Promise((resolve, reject) => {
        printWindow.webContents.print(printOptions, (success, failureReason) => {
          printWindow.close();
          if (success) {
            resolve({ success: true });
          } else {
            reject(new Error(failureReason || 'Print failed'));
          }
        });
      });
    } catch (error) {
      console.error('[Print] Error:', error);
      throw error;
    }
  });

  /**
   * Get list of available printers
   */
  ipcMain.handle('print:getPrinters', async (event) => {
    const focusedWindow = BrowserWindow.getFocusedWindow();
    if (focusedWindow) {
      const printers = focusedWindow.webContents.getPrintersAsync
        ? await focusedWindow.webContents.getPrintersAsync()
        : [];
      return printers.map((p) => ({
        name: p.name,
        displayName: p.displayName || p.name,
        isDefault: p.isDefault,
        status: p.status,
      }));
    }
    return [];
  });
}

module.exports = { setupPrintHandlers };
