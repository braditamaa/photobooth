import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import PackageCard from '../components/PackageCard';
import Button from '../components/Button';
import dbService from '../services/database';
import sessionService from '../services/sessionService';
import paymentService from '../services/paymentService';
import defaultPackages from '../data/defaultPackages';

/**
 * Payment Gate page
 * First page shown when the app opens.
 * User selects a package, operator confirms payment, then proceeds to photobooth.
 */
function PaymentGate() {
  const navigate = useNavigate();
  const [packages, setPackages] = useState([]);
  const [selectedPackage, setSelectedPackage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [brandName, setBrandName] = useState('ARCHANA PHOTOBOOTH');

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      // Try to load from database
      let pkgs = [];
      if (window.electronAPI) {
        pkgs = await dbService.getPackages();
        const name = await dbService.getSetting('brand_name');
        if (name) setBrandName(name);
      }

      // Fallback to defaults
      if (!pkgs || pkgs.length === 0) {
        pkgs = defaultPackages;
      }

      setPackages(pkgs);
    } catch (error) {
      console.error('Error loading packages:', error);
      setPackages(defaultPackages);
    } finally {
      setLoading(false);
    }
  }

  async function handlePaymentConfirmed() {
    if (!selectedPackage) return;

    try {
      // Start session
      await sessionService.startSession(selectedPackage);

      // Unlock session (manual payment for now)
      await paymentService.unlockSession(sessionService.getSession().id);

      // Navigate to template selection
      navigate('/templates');
    } catch (error) {
      console.error('Error starting session:', error);
    }
  }

  function handleAdminMode() {
    navigate('/admin-login');
  }

  if (loading) {
    return (
      <div className="page bg-gradient flex-center">
        <div className="loading-spinner" />
      </div>
    );
  }

  return (
    <div className="page bg-gradient payment-gate">
      <div className="bg-particles" />

      {/* Brand */}
      <div style={{ position: 'relative', zIndex: 1 }}>
        <h1 className="brand-title">{brandName}</h1>
        <p className="brand-subtitle">Pilih paket dan lakukan pembayaran ke operator</p>
      </div>

      {/* Package Cards */}
      <div className="packages-grid" style={{ position: 'relative', zIndex: 1 }}>
        {packages.map((pkg) => (
          <PackageCard
            key={pkg.id}
            pkg={pkg}
            selected={selectedPackage?.id === pkg.id}
            onSelect={setSelectedPackage}
          />
        ))}
      </div>

      {/* Payment Instruction & Button */}
      {selectedPackage && (
        <div style={{ position: 'relative', zIndex: 1, width: '100%', maxWidth: '600px' }}>
          <div className="payment-instruction">
            💰 Silakan lakukan pembayaran ke operator
          </div>

          <Button
            id="btn-payment-confirmed"
            variant="primary"
            size="large"
            fullWidth
            onClick={handlePaymentConfirmed}
          >
            ✅ Pembayaran Sudah Diterima
          </Button>
        </div>
      )}

      {/* Admin Mode Button */}
      <button
        id="btn-admin-mode"
        className="btn btn-ghost admin-mode-btn"
        onClick={handleAdminMode}
      >
        ⚙️ Admin Mode
      </button>
    </div>
  );
}

export default PaymentGate;
