import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { clearOfficerSession, setOfficerSession } from '../utils/api';

export default function LoginPage() {
  const navigate = useNavigate();
  const [precinct, setPrecinct] = useState('');
  const [badgeNumber, setBadgeNumber] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [alert, setAlert] = useState(null);

  useEffect(() => {
    document.title = 'ProteQ Portal | Authorized Access';
    clearOfficerSession();
  }, []);

  function completeOfficerLogin(badge, loc) {
    setAlert({ type: 'success', text: 'Login successful! Redirecting to dashboard...' });
    setOfficerSession({
      badge,
      precinct: loc || 'thohoyandou',
      token: 'dev-admin-token-change-me'
    });
    setTimeout(() => {
      navigate('/admin-dashboard');
    }, 650);
  }

  function handleSubmit(e) {
    e.preventDefault();
    setAlert(null);
    if (!badgeNumber.trim() || !password) {
      setAlert({ type: 'error', text: 'Please enter both badge number and password.' });
      return;
    }
    setBusy(true);
    setTimeout(() => {
      if (badgeNumber.trim() === 'SAPS123' && password === 'Admin2026') {
        completeOfficerLogin(badgeNumber.trim(), precinct || 'thohoyandou');
      } else {
        setAlert({ type: 'error', text: 'Invalid credentials. Use Demo Officer Login below to preview.' });
        setBusy(false);
      }
    }, 500);
  }

  function handleDemoLogin() {
    setPrecinct('thohoyandou');
    setBadgeNumber('SAPS123');
    setPassword('Admin2026');
    setBusy(true);
    completeOfficerLogin('SAPS123', 'thohoyandou');
  }

  return (
    <div className="login-page-wrap">
      <div className="login-card-shell">
        <div className="login-left">
          <div style={{ textAlign: 'center' }}>
            <div
              style={{
                width: 170,
                height: 170,
                margin: '0 auto 24px',
                borderRadius: '50%',
                background: '#fff',
                padding: 15,
                boxShadow: '0 10px 30px rgba(0, 61, 130, 0.12)',
                border: '1px solid rgba(0, 61, 130, 0.1)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <img
                src="/assets/img/logo/logo.png"
                alt="ProteQ Officer Badge"
                style={{ width: '100%', height: '100%', objectFit: 'contain' }}
              />
            </div>
            <div style={{ fontSize: 26, fontWeight: 700, color: '#233B8E' }}>ProteQ</div>
            <div style={{ fontSize: 13, color: '#6c757d', fontWeight: 600 }}>Digital Security Portal</div>
          </div>
        </div>

        <div className="login-right">
          <div style={{ maxWidth: 380, width: '100%', margin: '0 auto' }}>
            <h2 style={{ fontSize: 32, fontWeight: 500, color: '#111', marginBottom: 24 }}>Sign In</h2>

            {alert && (
              <div
                className="mb-3 px-3 py-2 rounded-3 fw-semibold"
                style={{
                  fontSize: 14,
                  background: alert.type === 'error' ? 'rgba(220,53,69,0.1)' : 'rgba(40,167,69,0.1)',
                  border: `2px solid ${alert.type === 'error' ? 'rgba(220,53,69,0.4)' : 'rgba(40,167,69,0.4)'}`,
                  color: alert.type === 'error' ? '#dc3545' : '#28a745'
                }}
              >
                <i className={`fas ${alert.type === 'error' ? 'fa-times-circle' : 'fa-check-circle'} me-2`} />
                {alert.text}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <select
                  className="login-input-pill"
                  value={precinct}
                  onChange={(e) => {
                    setPrecinct(e.target.value);
                    setAlert(null);
                  }}
                  style={{ color: precinct ? '#333' : '#adb5bd' }}
                  required
                >
                  <option value="" disabled hidden>
                    Location
                  </option>
                  <option value="thohoyandou">Thohoyandou</option>
                  <option value="sibasa">Sibasa</option>
                  <option value="vhufuli">Vhufuli</option>
                </select>
              </div>

              <div className="mb-3">
                <input
                  type="text"
                  className="login-input-pill"
                  placeholder="Officer Badge Number"
                  autoComplete="off"
                  required
                  value={badgeNumber}
                  onChange={(e) => {
                    setBadgeNumber(e.target.value);
                    setAlert(null);
                  }}
                />
              </div>

              <div className="mb-2" style={{ position: 'relative' }}>
                <input
                  type={showPassword ? 'text' : 'password'}
                  className="login-input-pill"
                  placeholder="Password"
                  autoComplete="off"
                  required
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setAlert(null);
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  style={{
                    position: 'absolute',
                    right: 18,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    color: '#adb5bd',
                    cursor: 'pointer'
                  }}
                  aria-label="Toggle password"
                >
                  <i className={`far ${showPassword ? 'fa-eye' : 'fa-eye-slash'}`} />
                </button>
              </div>

              <div className="mb-4 ps-2">
                <span style={{ color: '#3350B9', fontSize: 13 }}>Forgot password?</span>
              </div>

              <button type="submit" className="login-btn-primary" disabled={busy}>
                <i className="fas fa-sign-in-alt me-2" />
                {busy ? 'Signing in...' : 'Sign In'}
              </button>

              <button type="button" className="login-btn-demo" disabled={busy} onClick={handleDemoLogin}>
                <i className="fas fa-user-shield me-2" />
                Demo Officer Login
              </button>
            </form>

            <div className="text-center mt-4">
              <Link
                to="/"
                style={{ color: '#6c757d', textDecoration: 'none', fontSize: 13, fontWeight: 600 }}
              >
                <i className="fas fa-arrow-left me-1" /> Back to Main Website
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
