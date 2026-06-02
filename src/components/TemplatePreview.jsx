import React, { useState, useEffect } from 'react';

/**
 * TemplatePreview component
 * Renders a high-resolution visual thumbnail mockup of the template.
 * Falls back to a CSS-based preview showing photo slot layouts if image is unavailable.
 */

const slotColors = [
  'linear-gradient(135deg, #2d2d3f, #3a3a50)',
  'linear-gradient(135deg, #2d3f2d, #3a503a)',
  'linear-gradient(135deg, #3f2d3f, #503a50)',
  'linear-gradient(135deg, #2d3f3f, #3a5050)',
  'linear-gradient(135deg, #3f3f2d, #50503a)',
  'linear-gradient(135deg, #3f2d2d, #503a3a)',
];

function TemplatePreview({ template, maxWidth = 220, maxHeight = 160, showLabels = true }) {
  const [thumbnailSrc, setThumbnailSrc] = useState(null);

  // Load visual mockup from local assets
  useEffect(() => {
    async function loadThumbnail() {
      if (template.thumbnail_path) {
        try {
          if (window.electronAPI) {
            const absPath = await window.electronAPI.getAbsolutePath(template.thumbnail_path);
            const dataUrl = await window.electronAPI.readFileAsDataUrl(absPath);
            if (dataUrl) {
              setThumbnailSrc(dataUrl);
            }
          }
        } catch (error) {
          console.error('[TemplatePreview] Error loading preview thumbnail:', error);
        }
      }
    }
    loadThumbnail();
  }, [template.thumbnail_path]);

  let slots = [];
  try {
    slots = JSON.parse(template.photo_slots_json);
  } catch (e) {
    slots = [{ x: 60, y: 60, width: 1080, height: 1440 }];
  }

  const canvasW = template.canvas_width || 1200;
  const canvasH = template.canvas_height || 1800;

  // Calculate scale to fit within constraints
  const scaleX = maxWidth / canvasW;
  const scaleY = maxHeight / canvasH;
  const scale = Math.min(scaleX, scaleY);

  const scaledW = canvasW * scale;
  const scaledH = canvasH * scale;

  if (thumbnailSrc) {
    return (
      <div
        className="template-preview-canvas"
        style={{
          width: `${scaledW}px`,
          height: `${scaledH}px`,
          position: 'relative',
          background: '#0e0e11',
          borderRadius: '8px',
          overflow: 'hidden',
          margin: '0 auto',
          boxShadow: '0 8px 30px rgba(0, 0, 0, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.05)',
          border: '1.5px solid rgba(212, 168, 83, 0.2)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <img
          src={thumbnailSrc}
          alt={template.name}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'contain',
          }}
        />
      </div>
    );
  }

  // Fallback box layout rendering
  return (
    <div
      className="template-preview-canvas"
      style={{
        width: `${scaledW}px`,
        height: `${scaledH}px`,
        position: 'relative',
        background: '#151518',
        borderRadius: '6px',
        overflow: 'hidden',
        margin: '0 auto',
        boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.06)',
      }}
    >
      {slots.map((slot, i) => {
        const left = slot.x * scale;
        const top = slot.y * scale;
        const width = slot.width * scale;
        const height = slot.height * scale;

        return (
          <div
            key={i}
            className="template-preview-slot"
            style={{
              position: 'absolute',
              left: `${left}px`,
              top: `${top}px`,
              width: `${width}px`,
              height: `${height}px`,
              background: slotColors[i % slotColors.length],
              borderRadius: '3px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '2px',
              border: '1px solid rgba(255,255,255,0.08)',
              transition: 'all 0.2s ease',
            }}
          >
            <span style={{ fontSize: width > 40 ? '14px' : '10px', opacity: 0.5 }}>📷</span>
            {showLabels && width > 30 && (
              <span
                style={{
                  fontSize: '9px',
                  color: 'rgba(255,255,255,0.4)',
                  fontWeight: 600,
                  letterSpacing: '0.5px',
                }}
              >
                {i + 1}
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}

export default TemplatePreview;
