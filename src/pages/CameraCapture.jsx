import React, { useState, useRef, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import CameraView from '../components/CameraView';
import Countdown from '../components/Countdown';
import Button from '../components/Button';
import sessionService from '../services/sessionService';
import cameraService from '../services/cameraService';
import renderService from '../services/renderService';
import dbService from '../services/database';

/**
 * Camera Capture page
 * Shows live webcam preview with countdown.
 * After each photo is captured, displays a static review overlay where the customer
 * can choose to keep (Gunakan Foto) or retake (Ulangi Foto) that specific slot.
 * Once all slots are completed, composites the photos and goes to preview.
 */
function CameraCapture() {
  const navigate = useNavigate();
  const cameraRef = useRef(null);

  const [session, setSession] = useState(sessionService.getSession());
  const [isCountingDown, setIsCountingDown] = useState(false);
  const [showFlash, setShowFlash] = useState(false);
  const [currentSlot, setCurrentSlot] = useState(0);
  const [capturedPhotos, setCapturedPhotos] = useState([]);
  const [tempCapture, setTempCapture] = useState(null); // Review state for the current snapshot
  const [isRendering, setIsRendering] = useState(false);
  const [countdownDuration, setCountdownDuration] = useState(3);
  const [cameraError, setCameraError] = useState(null);

  // Get total photos needed from template
  const totalPhotos = session.totalPhotosNeeded || 1;

  useEffect(() => {
    // Load countdown duration from settings
    async function loadSettings() {
      if (window.electronAPI) {
        const duration = await dbService.getSetting('countdown_duration');
        if (duration) setCountdownDuration(parseInt(duration, 10));
      }
    }
    loadSettings();
  }, []);

  /**
   * Start the capture sequence for the current slot
   */
  function handleStartCapture() {
    setIsCountingDown(true);
  }

  /**
   * Handle countdown completion - take the photo and show review overlay
   */
  const handleCountdownComplete = useCallback(async () => {
    setIsCountingDown(false);

    // Trigger flash effect
    setShowFlash(true);
    setTimeout(() => setShowFlash(false), 400);

    // Capture from webcam
    if (cameraRef.current) {
      const dataUrl = cameraRef.current.capture();
      if (dataUrl) {
        // Save raw photo
        const filename = cameraService.generateRawFilename(session.id || 0, currentSlot);
        let filePath = '';

        try {
          if (window.electronAPI) {
            filePath = await cameraService.saveCapture(dataUrl, filename, 'raw');
          }
        } catch (err) {
          console.error('Error saving raw photo:', err);
        }

        // Put in temporary capture state for review
        setTempCapture({ dataUrl, slotIndex: currentSlot, filePath });
      }
    }
  }, [currentSlot, session]);

  /**
   * Accept the reviewed photo and proceed
   */
  async function handleAcceptPhoto() {
    if (!tempCapture) return;

    // Add to session photos list
    sessionService.addPhoto(tempCapture.dataUrl, tempCapture.slotIndex, tempCapture.filePath);

    const updatedPhotos = [...capturedPhotos, tempCapture];
    setCapturedPhotos(updatedPhotos);

    const nextSlot = currentSlot + 1;
    setTempCapture(null); // Clear review overlay

    if (nextSlot < totalPhotos) {
      // Advance to next slot and let user trigger manually
      setCurrentSlot(nextSlot);
    } else {
      // All photos captured - render the composite
      await handleRenderFinal(updatedPhotos);
    }
  }

  /**
   * Reject/retake the reviewed photo
   */
  function handleRetakePhoto() {
    // Discard the temp capture, do not advance the slot index
    setTempCapture(null);
  }

  /**
   * Render the final composited image
   */
  async function handleRenderFinal(photos) {
    setIsRendering(true);

    try {
      const template = session.template;
      if (!template) {
        console.error('No template selected');
        return;
      }

      const photosForRender = photos.map((p) => ({
        dataUrl: p.dataUrl,
        slotIndex: p.slotIndex,
      }));

      if (window.electronAPI) {
        const result = await renderService.compositePhotos(photosForRender, template);

        if (result.success) {
          await sessionService.setFinalImage(result.outputPath);
          navigate('/preview', {
            state: {
              imagePath: result.outputPath,
              filename: result.filename,
            },
          });
        } else {
          console.error('Render failed');
        }
      } else {
        // Browser fallback - show first captured photo as preview
        navigate('/preview', {
          state: {
            imagePath: photos[0]?.dataUrl || '',
            filename: 'preview.jpg',
          },
        });
      }
    } catch (error) {
      console.error('Error rendering final:', error);
    } finally {
      setIsRendering(false);
    }
  }

  /**
   * Go back to template selection
   */
  function handleBack() {
    sessionService.resetPhotos();
    navigate('/templates');
  }

  function handleCameraError(error) {
    setCameraError('Kamera tidak tersedia. Pastikan webcam terhubung dan izin diberikan.');
  }

  return (
    <div className="camera-container">
      {/* Photo counter */}
      <div className="photo-counter" style={{ position: 'absolute', top: '24px', right: '24px', zIndex: 10 }}>
        📷 Foto {Math.min(capturedPhotos.length + 1, totalPhotos)} dari {totalPhotos}
      </div>

      {/* Camera Error */}
      {cameraError ? (
        <div style={{ textAlign: 'center', padding: '40px' }}>
          <div style={{ fontSize: '4rem', marginBottom: '20px' }}>📷</div>
          <h2 style={{ color: 'var(--color-danger)', marginBottom: '16px' }}>Kamera Error</h2>
          <p style={{ color: 'var(--color-text-muted)', marginBottom: '24px' }}>{cameraError}</p>
          <Button variant="secondary" onClick={handleBack}>
            ← Kembali ke Template
          </Button>
        </div>
      ) : (
        <>
          {/* Camera Preview */}
          <CameraView ref={cameraRef} onError={handleCameraError} />

          {/* Controls */}
          <div className="camera-controls">
            <Button variant="ghost" onClick={handleBack}>
              ← Kembali
            </Button>

            {!isCountingDown && !tempCapture && (
              <Button
                id="btn-start-capture"
                variant="primary"
                size="large"
                onClick={handleStartCapture}
              >
                {currentSlot === 0 ? '📸 Mulai Foto' : `📸 Ambil Foto Ke-${currentSlot + 1}`}
              </Button>
            )}
          </div>
        </>
      )}

      {/* Countdown Overlay */}
      {isCountingDown && (
        <Countdown from={countdownDuration} onComplete={handleCountdownComplete} />
      )}

      {/* Flash Effect */}
      {showFlash && <div className="flash-overlay" />}

      {/* Photo Review Overlay */}
      {tempCapture && (
        <div className="review-overlay">
          <div className="review-card">
            <div className="review-image-container">
              <img
                src={tempCapture.dataUrl}
                alt={`Captured slot ${tempCapture.slotIndex + 1}`}
                className="review-photo-img"
              />
              <div className="review-badge">Foto {tempCapture.slotIndex + 1}</div>
            </div>
            <div className="review-actions-sidebar">
              <h2>Foto {tempCapture.slotIndex + 1} Terambil!</h2>
              <p>Tinjau hasil jepretan Anda di samping. Apakah pose ini sudah memuaskan?</p>
              <div className="review-buttons-vertical">
                <Button
                  id="btn-accept-photo"
                  variant="primary"
                  size="large"
                  onClick={handleAcceptPhoto}
                  style={{ width: '100%' }}
                >
                  ✅ Gunakan Foto
                </Button>
                <Button
                  id="btn-retake-photo"
                  variant="secondary"
                  size="large"
                  onClick={handleRetakePhoto}
                  style={{ width: '100%', borderColor: 'var(--color-danger)', color: 'var(--color-text)' }}
                >
                  🔄 Ulangi Foto
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Rendering Overlay */}
      {isRendering && (
        <div className="countdown-overlay">
          <div style={{ textAlign: 'center' }}>
            <div className="loading-spinner" style={{ margin: '0 auto 20px' }} />
            <div style={{ fontSize: '1.5rem', color: 'var(--color-primary)' }}>
              Memproses foto...
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default CameraCapture;
