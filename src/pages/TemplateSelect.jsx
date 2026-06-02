import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import TemplateCard from '../components/TemplateCard';
import TemplatePreview from '../components/TemplatePreview';
import Button from '../components/Button';
import dbService from '../services/database';
import sessionService from '../services/sessionService';
import defaultTemplates from '../data/defaultTemplates';

/**
 * Template Selection page
 * Displays templates in a filterable grid with category tabs.
 * After selecting, shows a detail modal with layout preview.
 */

const CATEGORIES = [
  { id: 'all', label: '🎨 Semua', count: 0 },
  { id: 'single', label: '🖼️ 1 Foto', count: 0 },
  { id: 'duo', label: '📐 2 Foto', count: 0 },
  { id: 'strip', label: '📸 Strip', count: 0 },
  { id: 'grid', label: '⊞ Grid', count: 0 },
  { id: 'collage', label: '🧩 Kolase', count: 0 },
];

function TemplateSelect() {
  const navigate = useNavigate();
  const [templates, setTemplates] = useState([]);
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [showDetail, setShowDetail] = useState(false);
  const [activeCategory, setActiveCategory] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTemplates();
  }, []);

  async function loadTemplates() {
    try {
      let tmpls = [];
      if (window.electronAPI) {
        tmpls = await dbService.getTemplates(true);
      }

      if (!tmpls || tmpls.length === 0) {
        tmpls = defaultTemplates.filter((t) => t.is_active);
      }

      // Add category from defaultTemplates if missing
      tmpls = tmpls.map((t) => {
        if (!t.category) {
          const def = defaultTemplates.find((d) => d.name === t.name);
          return { ...t, category: def?.category || guessCategory(t) };
        }
        return t;
      });

      setTemplates(tmpls);
    } catch (error) {
      console.error('Error loading templates:', error);
      setTemplates(defaultTemplates.filter((t) => t.is_active));
    } finally {
      setLoading(false);
    }
  }

  function guessCategory(template) {
    try {
      const slots = JSON.parse(template.photo_slots_json);
      const count = slots.length;
      if (count === 1) return 'single';
      if (count === 2) return 'duo';
      const name = template.name.toLowerCase();
      if (name.includes('strip')) return 'strip';
      if (name.includes('grid')) return 'grid';
      if (count >= 3) return 'grid';
      return 'single';
    } catch {
      return 'single';
    }
  }

  // Filter templates by category
  const filteredTemplates =
    activeCategory === 'all'
      ? templates
      : templates.filter((t) => t.category === activeCategory);

  // Count templates per category
  const categoryCounts = CATEGORIES.map((cat) => ({
    ...cat,
    count:
      cat.id === 'all'
        ? templates.length
        : templates.filter((t) => t.category === cat.id).length,
  })).filter((cat) => cat.id === 'all' || cat.count > 0);

  function handleSelectTemplate(template) {
    setSelectedTemplate(template);
    setShowDetail(true);
  }

  async function handleUseTemplate() {
    if (!selectedTemplate) return;

    try {
      await sessionService.setTemplate(selectedTemplate);
      navigate('/camera');
    } catch (error) {
      console.error('Error setting template:', error);
    }
  }

  function handleBack() {
    sessionService.resetSession();
    navigate('/');
  }

  function getPhotoCount(template) {
    try {
      return JSON.parse(template.photo_slots_json).length;
    } catch {
      return 1;
    }
  }

  if (loading) {
    return (
      <div className="page bg-gradient flex-center">
        <div className="loading-spinner" />
      </div>
    );
  }

  return (
    <div className="page bg-gradient">
      <div
        style={{
          padding: '24px 32px',
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          height: '100vh',
          overflow: 'hidden',
        }}
      >
        {/* Header */}
        <div style={{ marginBottom: '8px', textAlign: 'center', flexShrink: 0 }}>
          <h1 className="page-title" style={{ marginBottom: '8px' }}>Pilih Template</h1>
          <p className="page-subtitle">Pilih layout untuk foto kamu</p>
        </div>

        {/* Category Filter Tabs */}
        <div className="category-tabs" style={{ flexShrink: 0 }}>
          {categoryCounts.map((cat) => (
            <button
              key={cat.id}
              className={`category-tab ${activeCategory === cat.id ? 'active' : ''}`}
              onClick={() => setActiveCategory(cat.id)}
            >
              {cat.label}
              <span className="category-count">{cat.count}</span>
            </button>
          ))}
        </div>

        {/* Template Grid */}
        <div className="templates-grid" style={{ flex: 1, minHeight: 0 }}>
          {filteredTemplates.length === 0 ? (
            <div
              style={{
                gridColumn: '1 / -1',
                textAlign: 'center',
                padding: '60px 20px',
                color: 'var(--color-text-muted)',
              }}
            >
              <div style={{ fontSize: '3rem', marginBottom: '16px' }}>🖼️</div>
              <p>Tidak ada template dalam kategori ini</p>
            </div>
          ) : (
            filteredTemplates.map((template) => (
              <TemplateCard
                key={template.id}
                template={template}
                selected={selectedTemplate?.id === template.id}
                onSelect={handleSelectTemplate}
              />
            ))
          )}
        </div>

        {/* Back Button */}
        <div style={{ flexShrink: 0, paddingTop: '12px' }}>
          <Button variant="ghost" onClick={handleBack}>
            ← Kembali
          </Button>
        </div>
      </div>

      {/* Template Detail Modal */}
      {showDetail && selectedTemplate && (
        <div className="modal-overlay" onClick={() => setShowDetail(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            {/* Layout Preview */}
            <div
              style={{
                padding: '24px',
                background: 'var(--bg-secondary)',
                borderRadius: 'var(--radius-md)',
                marginBottom: '20px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <TemplatePreview
                template={selectedTemplate}
                maxWidth={280}
                maxHeight={200}
                showLabels={true}
              />
            </div>

            <h2 className="modal-template-name">{selectedTemplate.name}</h2>
            <div className="modal-template-info">
              <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', flexWrap: 'wrap' }}>
                <span className="template-badge" style={{ fontSize: '0.85rem', padding: '6px 14px' }}>
                  📷 {getPhotoCount(selectedTemplate)} foto
                </span>
                <span className="template-badge" style={{ fontSize: '0.85rem', padding: '6px 14px' }}>
                  📐 {selectedTemplate.canvas_width} × {selectedTemplate.canvas_height} px
                </span>
                {selectedTemplate.category && (
                  <span className="template-badge" style={{ fontSize: '0.85rem', padding: '6px 14px' }}>
                    {selectedTemplate.category === 'grid' ? '⊞' : '🎨'} {selectedTemplate.category}
                  </span>
                )}
              </div>
            </div>

            <div className="modal-actions" style={{ marginTop: '24px' }}>
              <Button variant="secondary" onClick={() => setShowDetail(false)}>
                Batal
              </Button>
              <Button variant="primary" onClick={handleUseTemplate}>
                ✅ Gunakan Template
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default TemplateSelect;
