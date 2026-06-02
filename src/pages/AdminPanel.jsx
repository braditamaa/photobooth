import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../components/Button';
import dbService from '../services/database';
import printService from '../services/printService';

/**
 * Admin Panel page
 * Dashboard with template management, settings, and daily reports.
 */
function AdminPanel() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [templates, setTemplates] = useState([]);
  const [settings, setSettings] = useState({});
  const [stats, setStats] = useState({ totalSessions: 0, totalPrints: 0 });
  const [sessions, setSessions] = useState([]);
  const [printers, setPrinters] = useState([]);
  const [loading, setLoading] = useState(true);

  // New template form
  const [newTemplate, setNewTemplate] = useState({
    name: '',
    canvas_width: 1200,
    canvas_height: 1800,
    overlay_path: '',
    thumbnail_path: '',
    photo_slots_json: '[{"x":60,"y":60,"width":1080,"height":1440}]',
  });

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      if (window.electronAPI) {
        const [tmpls, allSettings, todayStats, todaySessions, printerList] = await Promise.all([
          dbService.getTemplates(false),
          dbService.getAllSettings(),
          dbService.getTodayStats(),
          dbService.getTodaySessions(),
          printService.getPrinters(),
        ]);
        setTemplates(tmpls || []);
        setSettings(allSettings || {});
        setStats(todayStats || { totalSessions: 0, totalPrints: 0 });
        setSessions(todaySessions || []);
        setPrinters(printerList || []);
      }
    } catch (error) {
      console.error('Error loading admin data:', error);
    } finally {
      setLoading(false);
    }
  }

  async function handleToggleTemplate(id, currentState) {
    try {
      await dbService.toggleTemplate(id, !currentState);
      setTemplates((prev) =>
        prev.map((t) => (t.id === id ? { ...t, is_active: currentState ? 0 : 1 } : t))
      );
    } catch (error) {
      console.error('Error toggling template:', error);
    }
  }

  async function handleDeleteTemplate(id) {
    if (!confirm('Hapus template ini?')) return;
    try {
      await dbService.deleteTemplate(id);
      setTemplates((prev) => prev.filter((t) => t.id !== id));
    } catch (error) {
      console.error('Error deleting template:', error);
    }
  }

  async function handleAddTemplate() {
    if (!newTemplate.name.trim()) return;
    try {
      const id = await dbService.addTemplate({
        ...newTemplate,
        is_active: true,
      });
      setTemplates((prev) => [...prev, { ...newTemplate, id, is_active: 1 }]);
      setNewTemplate({
        name: '',
        canvas_width: 1200,
        canvas_height: 1800,
        overlay_path: '',
        thumbnail_path: '',
        photo_slots_json: '[{"x":60,"y":60,"width":1080,"height":1440}]',
      });
    } catch (error) {
      console.error('Error adding template:', error);
    }
  }

  async function handleSaveSetting(key, value) {
    try {
      await dbService.setSetting(key, value);
      setSettings((prev) => ({ ...prev, [key]: value }));
    } catch (error) {
      console.error('Error saving setting:', error);
    }
  }

  function handleBack() {
    navigate('/');
  }

  const tabs = [
    { id: 'dashboard', label: '📊 Dashboard', icon: '📊' },
    { id: 'templates', label: '🖼️ Template', icon: '🖼️' },
    { id: 'settings', label: '⚙️ Pengaturan', icon: '⚙️' },
    { id: 'reports', label: '📋 Laporan', icon: '📋' },
  ];

  if (loading) {
    return (
      <div className="page bg-gradient flex-center">
        <div className="loading-spinner" />
      </div>
    );
  }

  return (
    <div className="admin-container">
      {/* Sidebar */}
      <div className="admin-sidebar">
        <div className="admin-sidebar-title">⚙️ Admin Panel</div>
        {tabs.map((tab) => (
          <button
            key={tab.id}
            className={`admin-nav-item ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
        <div style={{ marginTop: 'auto' }}>
          <button className="admin-nav-item" onClick={handleBack}>
            ← Kembali
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="admin-content">
        {/* ===== Dashboard Tab ===== */}
        {activeTab === 'dashboard' && (
          <div>
            <h2 className="admin-section-title">Dashboard Hari Ini</h2>
            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-value">{stats.totalSessions}</div>
                <div className="stat-label">Total Sesi</div>
              </div>
              <div className="stat-card">
                <div className="stat-value">{stats.totalPrints}</div>
                <div className="stat-label">Total Cetak</div>
              </div>
              <div className="stat-card">
                <div className="stat-value">{templates.filter((t) => t.is_active).length}</div>
                <div className="stat-label">Template Aktif</div>
              </div>
              <div className="stat-card">
                <div className="stat-value">{printers.length}</div>
                <div className="stat-label">Printer Tersedia</div>
              </div>
            </div>

            {/* Recent sessions */}
            <h3 style={{ color: 'var(--color-text-secondary)', marginBottom: '16px' }}>
              Sesi Terbaru
            </h3>
            {sessions.length === 0 ? (
              <p className="text-muted">Belum ada sesi hari ini.</p>
            ) : (
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Paket</th>
                    <th>Template</th>
                    <th>Cetak</th>
                    <th>Status</th>
                    <th>Waktu</th>
                  </tr>
                </thead>
                <tbody>
                  {sessions.slice(0, 10).map((s) => (
                    <tr key={s.id}>
                      <td>#{s.id}</td>
                      <td>{s.package_name}</td>
                      <td>{s.template_name || '-'}</td>
                      <td>{s.print_count}x</td>
                      <td>
                        <span
                          style={{
                            color:
                              s.status === 'completed'
                                ? 'var(--color-success)'
                                : s.status === 'cancelled'
                                ? 'var(--color-danger)'
                                : 'var(--color-warning)',
                          }}
                        >
                          {s.status}
                        </span>
                      </td>
                      <td>{new Date(s.created_at).toLocaleTimeString('id-ID')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {/* ===== Templates Tab ===== */}
        {activeTab === 'templates' && (
          <div>
            <h2 className="admin-section-title">Kelola Template</h2>

            {/* Template List */}
            <table className="admin-table" style={{ marginBottom: '32px' }}>
              <thead>
                <tr>
                  <th>Nama</th>
                  <th>Ukuran</th>
                  <th>Foto</th>
                  <th>Status</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {templates.map((t) => {
                  let photoCount = 1;
                  try {
                    photoCount = JSON.parse(t.photo_slots_json).length;
                  } catch (e) {}

                  return (
                    <tr key={t.id}>
                      <td style={{ fontWeight: 600 }}>{t.name}</td>
                      <td>
                        {t.canvas_width}×{t.canvas_height}
                      </td>
                      <td>{photoCount} foto</td>
                      <td>
                        <label className="toggle-switch">
                          <input
                            type="checkbox"
                            checked={t.is_active === 1}
                            onChange={() => handleToggleTemplate(t.id, t.is_active === 1)}
                          />
                          <span className="toggle-slider" />
                        </label>
                      </td>
                      <td>
                        <button
                          className="btn btn-ghost"
                          style={{ padding: '6px 12px', fontSize: '0.8rem', color: 'var(--color-danger)' }}
                          onClick={() => handleDeleteTemplate(t.id)}
                        >
                          🗑️ Hapus
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            {/* Add Template Form */}
            <div
              className="card"
              style={{ maxWidth: '600px', marginTop: '16px' }}
            >
              <h3 style={{ marginBottom: '20px', color: 'var(--color-primary)' }}>
                ➕ Tambah Template Baru
              </h3>
              <div className="form-group">
                <label className="form-label">Nama Template</label>
                <input
                  className="form-input"
                  type="text"
                  value={newTemplate.name}
                  onChange={(e) => setNewTemplate({ ...newTemplate, name: e.target.value })}
                  placeholder="Contoh: Wedding Elegant"
                />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div className="form-group">
                  <label className="form-label">Lebar Canvas (px)</label>
                  <input
                    className="form-input"
                    type="number"
                    value={newTemplate.canvas_width}
                    onChange={(e) =>
                      setNewTemplate({ ...newTemplate, canvas_width: parseInt(e.target.value) || 1200 })
                    }
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Tinggi Canvas (px)</label>
                  <input
                    className="form-input"
                    type="number"
                    value={newTemplate.canvas_height}
                    onChange={(e) =>
                      setNewTemplate({ ...newTemplate, canvas_height: parseInt(e.target.value) || 1800 })
                    }
                  />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Path Overlay PNG</label>
                <input
                  className="form-input"
                  type="text"
                  value={newTemplate.overlay_path}
                  onChange={(e) => setNewTemplate({ ...newTemplate, overlay_path: e.target.value })}
                  placeholder="assets/templates/nama_file.png"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Path Thumbnail</label>
                <input
                  className="form-input"
                  type="text"
                  value={newTemplate.thumbnail_path}
                  onChange={(e) => setNewTemplate({ ...newTemplate, thumbnail_path: e.target.value })}
                  placeholder="assets/thumbnails/nama_file.png"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Photo Slots (JSON)</label>
                <input
                  className="form-input"
                  type="text"
                  value={newTemplate.photo_slots_json}
                  onChange={(e) => setNewTemplate({ ...newTemplate, photo_slots_json: e.target.value })}
                  placeholder='[{"x":60,"y":60,"width":1080,"height":1440}]'
                />
              </div>
              <Button variant="primary" onClick={handleAddTemplate} disabled={!newTemplate.name.trim()}>
                ➕ Tambah Template
              </Button>
            </div>
          </div>
        )}

        {/* ===== Settings Tab ===== */}
        {activeTab === 'settings' && (
          <div>
            <h2 className="admin-section-title">Pengaturan</h2>
            <div style={{ maxWidth: '600px' }}>
              <div className="form-group">
                <label className="form-label">Nama Brand</label>
                <input
                  className="form-input"
                  type="text"
                  value={settings.brand_name || ''}
                  onChange={(e) => handleSaveSetting('brand_name', e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">PIN Admin</label>
                <input
                  className="form-input"
                  type="password"
                  value={settings.admin_pin || ''}
                  onChange={(e) => handleSaveSetting('admin_pin', e.target.value)}
                  maxLength={6}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Durasi Countdown (detik)</label>
                <input
                  className="form-input"
                  type="number"
                  value={settings.countdown_duration || '3'}
                  onChange={(e) => handleSaveSetting('countdown_duration', e.target.value)}
                  min={1}
                  max={10}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Jumlah Cetak Default</label>
                <input
                  className="form-input"
                  type="number"
                  value={settings.default_print_count || '1'}
                  onChange={(e) => handleSaveSetting('default_print_count', e.target.value)}
                  min={1}
                  max={10}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Printer Default</label>
                <select
                  className="form-input"
                  value={settings.printer_name || ''}
                  onChange={(e) => handleSaveSetting('printer_name', e.target.value)}
                >
                  <option value="">-- Pilih Printer --</option>
                  {printers.map((p) => (
                    <option key={p.name} value={p.name}>
                      {p.displayName} {p.isDefault ? '(Default)' : ''}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Folder Output</label>
                <input
                  className="form-input"
                  type="text"
                  value={settings.output_folder || 'output'}
                  onChange={(e) => handleSaveSetting('output_folder', e.target.value)}
                />
              </div>

              <div className="form-group" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <label className="toggle-switch">
                  <input
                    type="checkbox"
                    checked={settings.auto_print === '1'}
                    onChange={(e) => handleSaveSetting('auto_print', e.target.checked ? '1' : '0')}
                  />
                  <span className="toggle-slider" />
                </label>
                <span style={{ color: 'var(--color-text-secondary)' }}>Auto Print (tanpa dialog)</span>
              </div>
            </div>
          </div>
        )}

        {/* ===== Reports Tab ===== */}
        {activeTab === 'reports' && (
          <div>
            <h2 className="admin-section-title">Laporan Hari Ini</h2>

            <div className="stats-grid" style={{ marginBottom: '32px' }}>
              <div className="stat-card">
                <div className="stat-value">{stats.totalSessions}</div>
                <div className="stat-label">Jumlah Sesi</div>
              </div>
              <div className="stat-card">
                <div className="stat-value">{stats.totalPrints}</div>
                <div className="stat-label">Total Cetak</div>
              </div>
            </div>

            <h3 style={{ color: 'var(--color-text-secondary)', marginBottom: '16px' }}>
              Detail Semua Sesi
            </h3>
            {sessions.length === 0 ? (
              <p className="text-muted">Belum ada sesi hari ini.</p>
            ) : (
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Paket</th>
                    <th>Template</th>
                    <th>Jumlah Foto</th>
                    <th>Cetak</th>
                    <th>Status</th>
                    <th>Waktu</th>
                  </tr>
                </thead>
                <tbody>
                  {sessions.map((s) => (
                    <tr key={s.id}>
                      <td>#{s.id}</td>
                      <td>{s.package_name}</td>
                      <td>{s.template_name || '-'}</td>
                      <td>{s.total_photos}</td>
                      <td>{s.print_count}x</td>
                      <td>
                        <span
                          style={{
                            color:
                              s.status === 'completed'
                                ? 'var(--color-success)'
                                : s.status === 'cancelled'
                                ? 'var(--color-danger)'
                                : 'var(--color-warning)',
                          }}
                        >
                          {s.status}
                        </span>
                      </td>
                      <td>{new Date(s.created_at).toLocaleString('id-ID')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            <Button
              variant="secondary"
              onClick={loadData}
              style={{ marginTop: '16px' }}
            >
              🔄 Refresh Data
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminPanel;
