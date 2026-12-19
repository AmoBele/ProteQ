import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import Layout from '../components/Layout';
import { apiUrl } from '../utils/api';

const STEP_DEFS = [
  { icon: 'far fa-envelope-open-text', label: 'Received' },
  { icon: 'far fa-search', label: 'Acknowledged / Review' },
  { icon: 'far fa-shield-alt', label: 'In progress' },
  { icon: 'far fa-check-circle', label: 'Resolved' }
];

const STATUS_ICONS = {
  pending: 'far fa-envelope-open-text',
  acknowledged: 'far fa-user-check',
  under_review: 'far fa-search',
  in_progress: 'far fa-shield-alt',
  resolved: 'far fa-check-circle',
  dismissed: 'far fa-ban'
};

export default function TrackReportPage() {
  const [searchParams] = useSearchParams();
  const [query, setQuery] = useState(() => (searchParams.get('id') || '').trim().toUpperCase());
  const [result, setResult] = useState(null); // { state: 'loading' | 'not_found' | 'error' | 'found', report?, searchedId? }

  const checkStatus = useCallback(async (rawId) => {
    const id = String(rawId || '').trim().toUpperCase();
    if (!id) {
      setResult(null);
      return;
    }
    setResult({ state: 'loading' });
    try {
      const r = await fetch(apiUrl(`/api/reports/track/${encodeURIComponent(id)}`));
      if (r.status === 404) {
        setResult({ state: 'not_found', searchedId: id });
        return;
      }
      if (!r.ok) throw new Error('server');
      const report = await r.json();
      setResult({ state: 'found', report });
    } catch {
      setResult({ state: 'error' });
    }
  }, []);

  useEffect(() => {
    document.title = 'ProteQ — Track Your Report';
    const initialId = searchParams.get('id');
    if (initialId) {
      const norm = initialId.trim().toUpperCase();
      setQuery(norm);
      checkStatus(norm);
    }
  }, [searchParams, checkStatus]);

  return (
    <Layout compactFooter>
      <div className="site-breadcrumb" style={{ backgroundImage: 'url(/assets/img/pages/breadcrumb.jpg)' }}>
        <div className="container">
          <h2 className="breadcrumb-title">Track Your Report</h2>
          <ul className="breadcrumb-menu">
            <li>
              <Link to="/">Home</Link>
            </li>
            <li className="active">Track Report</li>
          </ul>
        </div>
      </div>

      <div className="track-section">
        <div className="container">
          <div className="row justify-content-center">
            <div className="col-lg-8">
              <div className="track-search-box">
                <h3>
                  <i className="far fa-search" /> Check Your Report Status
                </h3>
                <p>Enter the Report ID you received when you submitted your report.</p>
                <div className="track-input-row">
                  <input
                    type="text"
                    className="track-input"
                    placeholder="e.g. CRS-2026-A1B2C3"
                    maxLength={40}
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') checkStatus(query);
                    }}
                  />
                  <button type="button" className="track-btn" onClick={() => checkStatus(query)}>
                    Check Status
                  </button>
                </div>
                <p className="mt-3 mb-0" style={{ color: '#64748b', fontSize: 12 }}>
                  Use the <strong>tracking ID</strong> from your email (format{' '}
                  <span style={{ color: '#3b82f6' }}>CRS-2026-XXXXXX</span>).
                </p>
              </div>

              {result && result.state === 'loading' && (
                <div className="text-center py-5" style={{ color: '#94a3b8' }}>
                  <i className="far fa-spinner fa-spin fa-2x" />
                  <p className="mt-3 mb-0">Loading...</p>
                </div>
              )}

              {result && result.state === 'not_found' && (
                <div className="not-found-card">
                  <div className="nf-icon">
                    <i className="far fa-times-circle" />
                  </div>
                  <h4>Report Not Found</h4>
                  <p>
                    We could not find a report with ID <strong style={{ color: '#f87171' }}>{result.searchedId}</strong>.
                    <br />
                    Double-check the tracking ID from your email.
                  </p>
                </div>
              )}

              {result && result.state === 'error' && (
                <div className="not-found-card">
                  <div className="nf-icon">
                    <i className="far fa-plug" />
                  </div>
                  <h4>Cannot reach server</h4>
                  <p>Could not reach the backend server. Please try again in a moment.</p>
                </div>
              )}

              {result && result.state === 'found' && result.report.status === 'dismissed' && (
                <div className="status-card">
                  <div className="status-icon-big">
                    <i className={STATUS_ICONS.dismissed} />
                  </div>
                  <div className="status-card-body">
                    <span className="status-badge badge-not-found">Closed</span>
                    <h4>Report closed</h4>
                    <div className="update-time">
                      <i className="far fa-clock" style={{ marginRight: 5 }} />
                      Last updated: {result.report.updatedText || ''}
                    </div>
                    <div className="msg">{result.report.message}</div>
                  </div>
                </div>
              )}

              {result && result.state === 'found' && result.report.status !== 'dismissed' && (
                <>
                  <div className="steps-wrapper">
                    {STEP_DEFS.map((s, i) => {
                      const step = Math.min(Math.max(result.report.step, 0), 3);
                      const statusClass = i < step ? 'done' : i === step ? 'current' : '';
                      return (
                        <div key={s.label} style={{ display: 'contents' }}>
                          {i > 0 && <div className={`step-connector ${i <= step ? 'done' : ''}`} />}
                          <div className="step-item">
                            <div className={`step-icon ${statusClass}`}>
                              <i className={s.icon} />
                            </div>
                            <div className={`step-label ${statusClass}`}>{s.label}</div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="status-card">
                    <div className="status-icon-big">
                      <i className={STATUS_ICONS[result.report.status] || STATUS_ICONS.pending} />
                    </div>
                    <div className="status-card-body">
                      <span className={`status-badge ${result.report.badgeClass}`}>
                        {result.report.badgeLabel}
                      </span>
                      <h4>{result.report.heading}</h4>
                      <div className="update-time">
                        <i className="far fa-clock" style={{ marginRight: 5 }} />
                        Last updated: {result.report.updatedText}
                      </div>
                      <p className="small text-muted mb-2">
                        Reference: <strong style={{ color: '#3b82f6' }}>{result.report.id}</strong> &bull;{' '}
                        {result.report.incidentType || ''}
                      </p>
                      <div className="msg">{result.report.message}</div>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
