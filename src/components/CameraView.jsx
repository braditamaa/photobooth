import React, { useRef, useEffect, useImperativeHandle, forwardRef, useState } from 'react';
import cameraService from '../services/cameraService';

/**
 * CameraView component
 * Renders a live webcam preview with mirror effect
 * Exposes capture() method via ref
 */
const CameraView = forwardRef(function CameraView({ onStreamReady, onError }, ref) {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const [isReady, setIsReady] = useState(false);

  // Start camera on mount
  useEffect(() => {
    let mounted = true;

    async function initCamera() {
      try {
        const stream = await cameraService.startStream();
        if (!mounted) {
          cameraService.stopStream(stream);
          return;
        }

        streamRef.current = stream;

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.onloadedmetadata = () => {
            videoRef.current.play();
            setIsReady(true);
            if (onStreamReady) onStreamReady();
          };
        }
      } catch (error) {
        console.error('[CameraView] Error initializing camera:', error);
        if (onError) onError(error);
      }
    }

    initCamera();

    // Cleanup on unmount
    return () => {
      mounted = false;
      if (streamRef.current) {
        cameraService.stopStream(streamRef.current);
        streamRef.current = null;
      }
    };
  }, []);

  // Expose capture method via ref
  useImperativeHandle(ref, () => ({
    capture() {
      if (videoRef.current && isReady) {
        return cameraService.captureFrame(videoRef.current, true);
      }
      return null;
    },
    getVideoElement() {
      return videoRef.current;
    },
    isReady() {
      return isReady;
    },
  }));

  return (
    <div className="camera-preview-wrapper">
      <video
        ref={videoRef}
        className="camera-video"
        autoPlay
        playsInline
        muted
      />
      {!isReady && (
        <div
          className="camera-overlay"
          style={{
            background: 'rgba(0,0,0,0.8)',
            flexDirection: 'column',
            gap: '16px',
            pointerEvents: 'auto',
          }}
        >
          <div className="loading-spinner" />
          <span style={{ color: '#888', fontSize: '1.1rem' }}>Memuat kamera...</span>
        </div>
      )}
    </div>
  );
});

export default CameraView;
