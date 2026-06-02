import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import PaymentGate from './pages/PaymentGate';
import TemplateSelect from './pages/TemplateSelect';
import CameraCapture from './pages/CameraCapture';
import Preview from './pages/Preview';
import AdminLogin from './pages/AdminLogin';
import AdminPanel from './pages/AdminPanel';

/**
 * Main App component
 * Defines all routes for the photobooth application flow:
 * Payment Gate → Template Select → Camera → Preview → (back to Payment Gate)
 * Admin: Login → Panel
 */
function App() {
  return (
    <div className="app-container">
      <Routes>
        {/* Main Flow */}
        <Route path="/" element={<PaymentGate />} />
        <Route path="/templates" element={<TemplateSelect />} />
        <Route path="/camera" element={<CameraCapture />} />
        <Route path="/preview" element={<Preview />} />

        {/* Admin */}
        <Route path="/admin-login" element={<AdminLogin />} />
        <Route path="/admin" element={<AdminPanel />} />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
}

export default App;
