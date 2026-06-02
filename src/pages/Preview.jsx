import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import Button from '../components/Button';
import sessionService from '../services/sessionService';
import printService from '../services/printService';
import dbService from '../services/database';

/**
 * Preview page
 * Shows the final composited image with options to print, retake, or finish.
 * Loads image via IPC data URL for reliable display in Electron.
 */
function Preview() {
  const navigate = useNavigate();
  const location = useLocation();
  const { imagePath, filename } = location.state || {};

  const [imageSrc, setImageSrc] = useState(null);
  const [imageLoading, setImageLoading] = useState(true);
  const [isPrinting, setIsPrinting] = useState(false);
  const [printStatus, setPrintStatus] = useState(null);
  const session = sessionService.getSession();

  // Load image as data URL via IPC for reliable display
  useEffect(() => {
    async function loadImage() {
      setImageLoading(true);
      try {
        if (!imagePath) {
          setImageLoading(false);
          return;
        }

        // If already a data URL, use directly
        if (imagePath.startsWith('data:')) {
          setImageSrc(imagePath);
          setImageLoading(false);
          return;
        }

        // Load via IPC as data URL (works reliably in Electron)
        if (window.electronAPI) {
          const dataUrl = await window.electronAPI.readFileAsDataUrl(imagePath);
          if (dataUrl) {
            setImageSrc(dataUrl);
          } else {
            // Fallback: try file:// protocol
            setImageSrc(`file:///${imagePath.replace(/\\/g, '/')}`);
          }
        } else {
          // Browser fallback
          setImageSrc(imagePath);
        }
      } catch (error) {
        console.error('Error loading preview image:', error);
        // Fallback
        setImageSrc(`file:///${imagePath.replace(/\\/g, '/')}`);
      } finally {
        setImageLoading(false);
      }
    }
    loadImage();
  }, [imagePath]);

  /**
   * Handle print button
   */
  async function handlePrint() {
    if (!imagePath) return;

    setIsPrinting(true);
    setPrintStatus(null);

    try {
      let settings = {};
      if (window.electronAPI) {
        settings = await dbService.getAllSettings();
      }

      // Determine number of copies from package
      const copies = session.packagePrintCount || 1;

      await printService.print(imagePath, settings, copies);
      await sessionService.recordPrint(copies);

      setPrintStatus({ type: 'success', message: `Berhasil mencetak ${copies} lembar!` });
    } catch (error) {
      console.error('Error printing:', error);
      setPrintStatus({ type: 'error', message: 'Gagal mencetak. Silakan coba lagi.' });
    } finally {
      setIsPrinting(false);
    }
  }

  /**
   * Handle retake - go back to camera
   */
  function handleRetake() {
    sessionService.resetPhotos();
    navigate('/camera');
  }

  /**
   * Handle finish - complete session and return to payment gate
   */
  async function handleFinish() {
    await sessionService.completeSession();
    await sessionService.resetSession();
    navigate('/');
  }

  return (
    <div className="preview-container bg-gradient">
      {/* Header */}
      <div style={{ textAlign: 'center', flexShrink: 0 }}>
        <h1 className="page-title" style={{ marginBottom: '8px' }}>
          ✨ Hasil Foto
        </h1>
        <p className="page-subtitle">
          {session.templateName && `Template: ${session.templateName}`}
          {filename && ` • ${filename}`}
        </p>
      </div>

      {/* Preview Image */}
      <div className="preview-image-wrapper">
        {imageLoading ? (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '16px',
            }}
          >
            <div className="loading-spinner" />
            <span style={{ color: 'var(--color-text-muted)' }}>Memuat preview...</span>
          </div>
        ) : imageSrc ? (
          <img
            className="preview-image"
            src={imageSrc}
            alt="Preview hasil foto"
            onError={(e) => {
              console.error('Image load error');
              e.target.style.display = 'none';
            }}
          />
        ) : (
          <div
            style={{
              width: '400px',
              height: '600px',
              background: 'var(--bg-surface)',
              borderRadius: 'var(--radius-lg)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--color-text-muted)',
              fontSize: '1.2rem',
              gap: '16px',
              border: '1px solid var(--color-border)',
            }}
          >
            <span style={{ fontSize: '3rem' }}>📷</span>
            Preview tidak tersedia
          </div>
        )}
      </div>

      {/* Print Status */}
      {printStatus && (
        <div className={`status-message status-${printStatus.type}`}>
          {printStatus.type === 'success' ? '✅' : '❌'} {printStatus.message}
        </div>
      )}

      {/* Action Buttons */}
      <div className="preview-actions">
        {!session.isDigitalOnly && (
          <Button
            id="btn-print"
            variant="primary"
            size="large"
            onClick={handlePrint}
            disabled={isPrinting || !imageSrc}
          >
            {isPrinting ? '⏳ Mencetak...' : '🖨️ Cetak'}
          </Button>
        )}

        <Button
          id="btn-retake"
          variant="secondary"
          size="large"
          onClick={handleRetake}
        >
          🔄 Ulangi Foto
        </Button>

        <Button
          id="btn-finish"
          variant="ghost"
          size="large"
          onClick={handleFinish}
        >
          ✅ Selesai
        </Button>
      </div>
    </div>
  );
}

export default Preview;
