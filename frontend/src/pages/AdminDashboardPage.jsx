import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Chart from 'chart.js/auto';
import { apiUrl, clearOfficerSession, getAdminToken } from '../utils/api';

const STATUS_STYLE = {
  pending: { bg: 'rgba(220, 53, 69, 0.1)', color: '#dc3545', label: 'PENDING' },
  acknowledged: { bg: 'rgba(13, 110, 253, 0.12)', color: '#0d6efd', label: 'ACKNOWLEDGED' },
  under_review: { bg: 'rgba(253, 126, 20, 0.12)', color: '#fd7e14', label: 'UNDER REVIEW' },
  in_progress: { bg: 'rgba(13, 202, 240, 0.12)', color: '#0dcaf0', label: 'IN PROGRESS' },
  resolved: { bg: 'rgba(25, 135, 84, 0.12)', color: '#198754', label: 'RESOLVED' },
  dismissed: { bg: 'rgba(108, 117, 125, 0.15)', color: '#6c757d', label: 'DISMISSED' }
};

export default function AdminDashboardPage() {
  const navigate = useNavigate();
  const canvasRef = useRef(null);
  const chartRef = useRef(null);

  const [reports, setReports] = useState([]);
  const [perf, setPerf] = useState({ points: 0, fast: 0, late: 0 });
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [busyId, setBusyId] = useState('');
  const [promptModal, setPromptModal] = useState(null); // { reportId, action, note }
  const [alertText, setAlertText] = useState('');

  const refreshReports = useCallback(async () => {
    const tok = getAdminToken();
    if (!tok) {
      navigate('/login', { replace: true });
      return;
    }
    try {
      const res = await fetch(apiUrl('/api/admin/reports'), {
        headers: { Authorization: `Bearer ${tok}` }
      });
      if (res.status === 401) {
        clearOfficerSession();
        navigate('/login', { replace: true });
        return;
      }
      if (!res.ok) throw new Error('Failed to load reports.');
      const payload = await res.json();
      const list = Array.isArray(payload) ? payload : payload.reports || [];
      setReports(list);
      if (payload && payload.performance) {
        setPerf({
          points: Number(payload.performance.points) || 0,
          fast: Number(payload.performance.fast) || 0,
          late: Number(payload.performance.late) || 0
        });
      }
      setErrorMsg('');
    } catch {
      setErrorMsg('Cannot reach backend API. Make sure the server is running.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    document.title = 'ProteQ Admin Dashboard';
    if (!getAdminToken()) {
      navigate('/login', { replace: true });
      return undefined;
    }
    refreshReports();

    // Pressing browser Back/Forward (< / >) invalidates the officer session so > cannot re-enter without logging in again
    const handlePopState = () => {
      clearOfficerSession();
    };
    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, [navigate, refreshReports]);

  useEffect(() => {
    if (!canvasRef.current) return;
    if (chartRef.current) chartRef.current.destroy();

    const scored = reports.filter((r) => r.scoreApplied && r.scoreDelta);
    const labels = scored.length
      ? scored.slice(0, 12).reverse().map((r) => r.id.slice(-6))
      : ['Inc 1', 'Inc 2', 'Inc 3', 'Inc 4', 'Inc 5'];
    const dataPoints = scored.length
      ? scored.slice(0, 12).reverse().map((r) => Number(r.scoreDelta))
      : [1, -1, 1, 1, -1];

    chartRef.current = new Chart(canvasRef.current.getContext('2d'), {
      type: 'line',
      data: {
        labels,
        datasets: [
          {
            label: 'SLA Score',
            data: dataPoints,
            borderColor: '#4CAF50',
            borderWidth: 3,
            pointBackgroundColor: (ctx) => ((ctx.raw ?? 0) >= 0 ? '#4CAF50' : '#f44336'),
            pointBorderColor: '#ffffff',
            pointBorderWidth: 2,
            pointRadius: 5,
            tension: 0.35
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          y: { min: -2, max: 2, ticks: { display: false } },
          x: { ticks: { color: '#6c757d', font: { weight: '600', size: 11 } }, grid: { display: false } }
        }
      }
    });

    return () => {
      if (chartRef.current) chartRef.current.destroy();
    };
  }, [reports]);

  async function executeAction(reportId, action, note = '') {
    const tok = getAdminToken();
    setBusyId(reportId);
    try {
      const res = await fetch(apiUrl(`/api/admin/reports/${encodeURIComponent(reportId)}`), {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${tok}`
        },
        body: JSON.stringify({ action, note })
      });
      if (!res.ok) throw new Error('Update failed');
      await refreshReports();
    } catch {
      setAlertText('Could not update report. Check server and try again.');
    } finally {
      setBusyId('');
    }
  }

  function handleActionClick(reportId, action) {
    if (action === 'dismiss') {
      if (window.confirm('Are you sure you want to completely delete this case from the database?')) {
        executeAction(reportId, 'dismiss', '');
      }
      return;
    }
    setPromptModal({ reportId, action, note: '' });
  }

  const pendingCount = reports.filter((r) => (r.status || 'pending') === 'pending').length;
  const resolvedCount = reports.filter((r) => r.status === 'resolved').length;

  if (!getAdminToken()) {
    return null;
  }

  return (
    <div className="admin-shell">
      <div className="admin-sidebar">
        <div className="d-flex flex-column align-items-center mb-4">
          <div
            className="position-relative d-flex align-items-center justify-content-center mb-3"
            style={{ width: 140, height: 140 }}
          >
            <div
              style={{
                width: 120,
                height: 120,
                borderRadius: '50%',
                overflow: 'hidden',
                border: '4px solid #fff',
                background: '#fff'
              }}
            >
              <img
                src="/assets/img/logo/logo.png"
                alt="Officer"
                style={{ width: '100%', height: '100%', objectFit: 'contain' }}
              />
            </div>
            <span
              className="badge rounded-pill position-absolute"
              style={{
                top: 4,
                left: 0,
                background: perf.points >= 0 ? '#4CAF50' : '#f44336',
                border: '2px solid #fff',
                fontSize: 13,
                padding: '6px 10px'
              }}
            >
              {perf.points} pts
            </span>
          </div>
          <h5 className="fw-bold mb-1">ProteQ Officer</h5>
          <small style={{ color: '#cbd5e1' }}>SAPS Station Portal</small>
        </div>

        <nav className="flex-grow-1">
          <Link to="/admin-dashboard" className="admin-nav-link active">
            <i className="fas fa-tachometer-alt" /> Dashboard
          </Link>
          <Link to="/heatmap" className="admin-nav-link">
            <i className="fas fa-map-marked-alt" /> Live Heat Map
          </Link>
          <Link to="/" className="admin-nav-link">
            <i className="fas fa-globe" /> Public Website
          </Link>
        </nav>

        <button
          type="button"
          className="btn btn-outline-light w-100 fw-semibold"
          onClick={() => {
            clearOfficerSession();
            navigate('/login', { replace: true });
          }}
        >
          <i className="fas fa-sign-out-alt me-2" /> Logout
        </button>
      </div>

      <div className="admin-main">
        <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-3">
          <div>
            <h3 className="fw-bold text-dark mb-1">Incident Management &amp; SLA Dashboard</h3>
            <p className="text-muted mb-0" style={{ fontSize: 14 }}>
              Acknowledge reports within 5 minutes (+1 Fast / -1 Late)
            </p>
          </div>
          <button type="button" className="btn btn-primary fw-semibold" onClick={refreshReports}>
            <i className="fas fa-sync-alt me-2" /> Refresh Feed
          </button>
        </div>

        {/* Summary & Performance Chart */}
        <div className="row g-4 mb-4">
          <div className="col-lg-5">
            <div className="row g-3">
              <div className="col-6">
                <div className="card border-0 shadow-sm p-3" style={{ borderRadius: 12 }}>
                  <small className="text-muted fw-bold">TOTAL REPORTS</small>
                  <h2 className="fw-bold text-dark mb-0 mt-1">{reports.length}</h2>
                </div>
              </div>
              <div className="col-6">
                <div className="card border-0 shadow-sm p-3" style={{ borderRadius: 12 }}>
                  <small className="text-muted fw-bold">PENDING</small>
                  <h2 className="fw-bold text-danger mb-0 mt-1">{pendingCount}</h2>
                </div>
              </div>
              <div className="col-6">
                <div className="card border-0 shadow-sm p-3" style={{ borderRadius: 12 }}>
                  <small className="text-muted fw-bold">RESOLVED</small>
                  <h2 className="fw-bold text-success mb-0 mt-1">{resolvedCount}</h2>
                </div>
              </div>
              <div className="col-6">
                <div className="card border-0 shadow-sm p-3" style={{ borderRadius: 12 }}>
                  <small className="text-muted fw-bold">SLA SCORE</small>
                  <h2 className="fw-bold text-primary mb-0 mt-1">{perf.points}</h2>
                </div>
              </div>
            </div>
          </div>

          <div className="col-lg-7">
            <div className="card border-0 shadow-sm p-3 h-100" style={{ borderRadius: 12 }}>
              <div className="d-flex justify-content-between align-items-center mb-2 flex-wrap gap-2">
                <h6 className="fw-bold text-dark mb-0">Officer Response SLA Performance</h6>
                <div className="d-flex gap-2" style={{ fontSize: 12 }}>
                  <span className="badge bg-success-subtle text-success border border-success-subtle">
                    Fast: {perf.fast}
                  </span>
                  <span className="badge bg-danger-subtle text-danger border border-danger-subtle">
                    Late: {perf.late}
                  </span>
                </div>
              </div>
              <div style={{ height: 150, position: 'relative' }}>
                <canvas ref={canvasRef} />
              </div>
            </div>
          </div>
        </div>

        {/* Incident Table */}
        <div className="card border-0 shadow-sm" style={{ borderRadius: 12 }}>
          <div className="card-header bg-white border-0 pt-4 pb-2 px-4">
            <h5
              style={{
                fontWeight: 800,
                fontSize: 14,
                color: '#fff',
                letterSpacing: 2,
                background: 'linear-gradient(to right, #3350B9 0%, #3350B9 80%, rgba(51,80,185,0) 100%)',
                padding: '12px 20px',
                borderRadius: 8,
                margin: 0
              }}
            >
              INCIDENT MANAGEMENT FEED
            </h5>
          </div>
          <div className="card-body p-4 pt-2">
            <div className="table-responsive">
              <table className="table table-hover align-middle">
                <thead style={{ backgroundColor: '#3350B9', color: '#fff' }}>
                  <tr>
                    <th style={{ padding: '12px 16px' }}>INCIDENT ID</th>
                    <th style={{ padding: '12px 16px' }}>CATEGORY</th>
                    <th style={{ padding: '12px 16px' }}>LOCATION</th>
                    <th style={{ padding: '12px 16px' }}>CONTACT EMAIL</th>
                    <th style={{ padding: '12px 16px' }}>STATUS</th>
                    <th style={{ padding: '12px 16px' }}>ACTIONS</th>
                  </tr>
                </thead>
                <tbody>
                  {loading && (
                    <tr>
                      <td colSpan={6} className="text-center py-4 text-muted">
                        Loading reports...
                      </td>
                    </tr>
                  )}
                  {!loading && errorMsg && (
                    <tr>
                      <td colSpan={6} className="text-center py-4 text-danger">
                        {errorMsg}
                      </td>
                    </tr>
                  )}
                  {!loading && !errorMsg && reports.length === 0 && (
                    <tr>
                      <td colSpan={6} className="text-center py-4 text-muted">
                        No reports yet. Submissions from Report Crime will list here.
                      </td>
                    </tr>
                  )}
                  {!loading &&
                    !errorMsg &&
                    reports.map((r) => {
                      const st = (r.status || 'pending').toLowerCase();
                      const badge = STATUS_STYLE[st] || STATUS_STYLE.pending;
                      const isPending = st === 'pending';
                      const canResolve = st !== 'resolved' && st !== 'dismissed';
                      const canDismiss = st !== 'dismissed';
                      const isBusy = busyId === r.id;

                      return (
                        <tr key={r.id}>
                          <td className="fw-bold" style={{ color: '#3350B9' }}>
                            {r.id}
                          </td>
                          <td className="fw-semibold">{r.incident_type || '—'}</td>
                          <td>{r.location || '—'}</td>
                          <td className="text-muted">{r.reporter_email || '—'}</td>
                          <td>
                            <span
                              className="badge rounded-pill"
                              style={{ backgroundColor: badge.bg, color: badge.color, padding: '6px 12px' }}
                            >
                              {badge.label}
                            </span>
                          </td>
                          <td>
                            <div className="d-flex flex-wrap gap-2">
                              {isPending && (
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  className="btn btn-sm btn-outline-primary fw-bold"
                                  onClick={() => handleActionClick(r.id, 'acknowledge')}
                                >
                                  Acknowledge
                                </button>
                              )}
                              {canResolve && (
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  className="btn btn-sm btn-outline-success fw-bold"
                                  onClick={() => handleActionClick(r.id, 'resolve')}
                                >
                                  Resolve
                                </button>
                              )}
                              {canDismiss && (
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  className="btn btn-sm btn-outline-danger fw-bold"
                                  onClick={() => handleActionClick(r.id, 'dismiss')}
                                >
                                  Dismiss
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* Action Note Prompt Modal */}
      {promptModal && (
        <div
          className="modal fade show"
          style={{ display: 'block', background: 'rgba(0,0,0,0.55)' }}
          tabIndex="-1"
        >
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content border-0 shadow" style={{ borderRadius: 12 }}>
              <div className="modal-header border-0 bg-light">
                <h5 className="modal-title fw-bold text-dark">
                  <i className="fas fa-shield-alt text-primary me-2" /> SAPS Action ({promptModal.action})
                </h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setPromptModal(null)}
                />
              </div>
              <div className="modal-body">
                <label className="form-label text-secondary fw-semibold mb-2" style={{ fontSize: 13 }}>
                  Optional message for the citizen (shown on Track Report):
                </label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Enter message here..."
                  autoFocus
                  value={promptModal.note}
                  onChange={(e) => setPromptModal({ ...promptModal, note: e.target.value })}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      const { reportId, action, note } = promptModal;
                      setPromptModal(null);
                      executeAction(reportId, action, note);
                    }
                  }}
                />
              </div>
              <div className="modal-footer border-0">
                <button
                  type="button"
                  className="btn btn-light text-secondary fw-semibold"
                  onClick={() => setPromptModal(null)}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn btn-primary fw-bold"
                  style={{ backgroundColor: '#3350B9' }}
                  onClick={() => {
                    const { reportId, action, note } = promptModal;
                    setPromptModal(null);
                    executeAction(reportId, action, note);
                  }}
                >
                  OK
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Alert Modal */}
      {alertText && (
        <div
          className="modal fade show"
          style={{ display: 'block', background: 'rgba(0,0,0,0.55)' }}
          tabIndex="-1"
        >
          <div className="modal-dialog modal-dialog-centered modal-sm">
            <div className="modal-content border-0 shadow" style={{ borderRadius: 12 }}>
              <div className="modal-body text-center p-4">
                <i className="fas fa-exclamation-circle text-warning mb-3" style={{ fontSize: '3rem' }} />
                <h5 className="fw-bold mb-2">Notice</h5>
                <p className="text-secondary mb-4" style={{ fontSize: 14 }}>
                  {alertText}
                </p>
                <button
                  type="button"
                  className="btn btn-primary fw-bold px-4"
                  style={{ backgroundColor: '#3350B9' }}
                  onClick={() => setAlertText('')}
                >
                  OK
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
