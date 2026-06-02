import React, { useState, useEffect } from 'react';
import TemplatePreview from './TemplatePreview';

/**
 * Template card component for the template selection grid
 * Displays visual thumbnail mockups with zoom hover effects
 */
function TemplateCard({ template, selected, onSelect }) {
  const [thumbnailSrc, setThumbnailSrc] = useState(null);

  // Load thumbnail via IPC for reliable desktop file loading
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
          console.error('[TemplateCard] Error loading thumbnail:', error);
        }
      }
    }
    loadThumbnail();
  }, [template.thumbnail_path]);

  // Parse photo slots to get count
  let photoCount = 1;
  try {
    const slots = JSON.parse(template.photo_slots_json);
    photoCount = slots.length;
  } catch (e) {
    // fallback
  }

  // Get icon based on template name
  const getIcon = () => {
    if (template.icon) return template.icon;
    const name = template.name.toLowerCase();
    if (name.includes('wedding')) return '💒';
    if (name.includes('birthday')) return '🎂';
    if (name.includes('corporate')) return '🏢';
    if (name.includes('strip')) return '📸';
    if (name.includes('gold')) return '✨';
    if (name.includes('colorful') || name.includes('fun')) return '🌈';
    if (name.includes('minimalist')) return '⬜';
    if (name.includes('grid')) return '⊞';
    if (name.includes('mosaic')) return '🧩';
    return '🖼️';
  };

  // Get category label
  const getCategoryLabel = () => {
    const cat = template.category || 'single';
    const labels = {
      single: '1 Foto',
      duo: '2 Foto',
      strip: 'Strip',
      grid: 'Grid',
      collage: 'Kolase',
    };
    return labels[cat] || cat;
  };

  return (
    <div
      id={`template-card-${template.id}`}
      className={`template-card ${selected ? 'selected' : ''}`}
      onClick={() => onSelect(template)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && onSelect(template)}
    >
      {/* Visual Layout Preview */}
      <div className="template-preview-wrapper-card">
        {thumbnailSrc ? (
          <img
            src={thumbnailSrc}
            alt={template.name}
            className="template-thumbnail-img"
            loading="lazy"
          />
        ) : (
          <div style={{ padding: '16px 12px 8px' }}>
            <TemplatePreview template={template} maxWidth={200} maxHeight={140} />
          </div>
        )}
      </div>

      {/* Info */}
      <div className="template-info">
        <div className="template-name">
          {getIcon()} {template.name}
        </div>
        <div className="template-meta">
          <span className="template-badge">📷 {photoCount} foto</span>
          <span className="template-badge">{getCategoryLabel()}</span>
          <span className="template-badge" style={{ opacity: 0.6 }}>
            {template.canvas_width}×{template.canvas_height}
          </span>
        </div>
      </div>
    </div>
  );
}

export default TemplateCard;
