import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import dbService from '../services/database';

/**
 * Admin Login page
 * PIN-based authentication with a numeric keypad.
 * Default PIN: 1234
 */
function AdminLogin() {
  const navigate = useNavigate();
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);
  const [shakeKey, setShakeKey] = useState(0);

  const PIN_LENGTH = 4;

  async function verifyPin(enteredPin) {
    try {
      let correctPin = '1234'; // default
      if (window.electronAPI) {
        const storedPin = await dbService.getSetting('admin_pin');
        if (storedPin) correctPin = storedPin;
      }

      if (enteredPin === correctPin) {
        navigate('/admin');
      } else {
        setError(true);
        setShakeKey((prev) => prev + 1);
        setTimeout(() => {
          setPin('');
          setError(false);
        }, 800);
      }
    } catch (err) {
      console.error('Error verifying PIN:', err);
    }
  }

  function handleKeyPress(digit) {
    if (pin.length >= PIN_LENGTH) return;

    const newPin = pin + digit;
    setPin(newPin);
    setError(false);

    if (newPin.length === PIN_LENGTH) {
      setTimeout(() => verifyPin(newPin), 200);
    }
  }

  function handleClear() {
    setPin('');
    setError(false);
  }

  function handleBackspace() {
    setPin((prev) => prev.slice(0, -1));
    setError(false);
  }

  function handleBack() {
    navigate('/');
  }

  return (
    <div className="page bg-gradient flex-center">
      <div className="pin-container">
        <h1 className="page-title">🔒 Admin Login</h1>
        <p className="page-subtitle" style={{ marginBottom: '32px' }}>
          Masukkan PIN untuk mengakses panel admin
        </p>

        {/* PIN Dots */}
        <div className="pin-dots" key={shakeKey}>
          {Array.from({ length: PIN_LENGTH }).map((_, i) => (
            <div
              key={i}
              className={`pin-dot ${i < pin.length ? 'filled' : ''} ${error ? 'error' : ''}`}
            />
          ))}
        </div>

        {error && (
          <p style={{ color: 'var(--color-danger)', marginTop: '12px', fontSize: '0.9rem' }}>
            PIN salah. Silakan coba lagi.
          </p>
        )}

        {/* Keypad */}
        <div className="pin-keypad" style={{ marginTop: '32px' }}>
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((digit) => (
            <button
              key={digit}
              className="pin-key"
              onClick={() => handleKeyPress(String(digit))}
            >
              {digit}
            </button>
          ))}
          <button className="pin-key key-clear" onClick={handleClear}>
            Clear
          </button>
          <button
            className="pin-key"
            onClick={() => handleKeyPress('0')}
          >
            0
          </button>
          <button className="pin-key key-enter" onClick={handleBackspace}>
            ⌫
          </button>
        </div>

        {/* Back button */}
        <button
          className="btn btn-ghost"
          onClick={handleBack}
          style={{ marginTop: '24px' }}
        >
          ← Kembali ke Beranda
        </button>
      </div>
    </div>
  );
}

export default AdminLogin;
