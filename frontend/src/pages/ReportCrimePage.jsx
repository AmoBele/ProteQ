import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import { apiUrl } from '../utils/api';

const INCIDENT_TYPES = [
  'Harassment',
  'Assault',
  'Stalking',
  'Domestic Abuse',
  'Robbery',
  'Theft',
  'Vandalism',
  'Threat',
  'Suspicious Activity',
  'Drug Related',
  'Other'
];

function formatPlaceFromNominatim(data) {
  if (!data) return null;
  const a = data.address || {};
  const line1 = a.road || a.pedestrian || a.path || a.neighbourhood || a.suburb || a.quarter;
  const line2 = a.city_district || a.suburb || a.town || a.village || a.city || a.municipality || a.county;
  const parts = [line1, line2, a.state || a.region, a.country].filter(Boolean);
  if (parts.length) return parts.join(', ');
  if (data.display_name) {
    const short = data.display_name.split(',').slice(0, 5).join(',').trim();
    return short.length > 180 ? `${short.slice(0, 177)}...` : short;
  }
  return null;
}

export default function ReportCrimePage() {
  const navigate = useNavigate();
  const fileRef = useRef(null);

  const [incidentType, setIncidentType] = useState('');
  const [incidentDate, setIncidentDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [incidentTime, setIncidentTime] = useState('');
  const [location, setLocation] = useState('');
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  const [message, setMessage] = useState('');
  const [reporterName, setReporterName] = useState('');
  const [reporterPhone, setReporterPhone] = useState('');
  const [reporterEmail, setReporterEmail] = useState('');

  const [locLoading, setLocLoading] = useState(false);
  const [locStatus, setLocStatus] = useState({ text: '', color: '#64748b' });
  const [submitting, setSubmitting] = useState(false);
  const [modalState, setModalState] = useState(null);

  useEffect(() => {
    document.title = 'ProteQ — Report a Crime';
  }, []);

  function handleUseGps() {
    if (!navigator.geolocation) {
      setLocStatus({ text: 'Geolocation not supported by your browser.', color: '#ff5252' });
      return;
    }
    setLocLoading(true);
    setLocStatus({ text: 'Acquiring your location...', color: '#ffca28' });
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lon = pos.coords.longitude;
        setLatitude(String(lat));
        setLongitude(String(lon));
        setLocStatus({ text: 'Looking up place name...', color: '#ffca28' });

        try {
          const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${encodeURIComponent(
            lat
          )}&lon=${encodeURIComponent(lon)}`;
          const r = await fetch(url, {
            headers: { Accept: 'application/json', 'Accept-Language': 'en' }
          });
          const data = await r.json();
          const label = formatPlaceFromNominatim(data);
          if (label) {
            setLocation(label);
            setLocStatus({ text: 'Place name filled from your location (you can edit it).', color: '#00e676' });
          } else {
            setLocation(`${lat.toFixed(5)}, ${lon.toFixed(5)}`);
            setLocStatus({ text: 'Could not resolve address — coordinates saved.', color: '#00e676' });
          }
        } catch {
          setLocation(`${lat.toFixed(5)}, ${lon.toFixed(5)}`);
          setLocStatus({ text: 'Address lookup failed — coordinates saved.', color: '#ffca28' });
        } finally {
          setLocLoading(false);
        }
      },
      () => {
        setLocLoading(false);
        setLocStatus({ text: 'Access denied — please type your location manually.', color: '#ff5252' });
      },
      { enableHighAccuracy: true, timeout: 20000, maximumAge: 60000 }
    );
  }

  async function geocodeIfNeeded(latVal, lonVal, locText) {
    if ((latVal && lonVal && isFinite(Number(latVal)) && isFinite(Number(lonVal))) || !locText.trim()) {
      return { lat: latVal, lon: lonVal };
    }
    try {
      const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(
        locText.trim()
      )}`;
      const r = await fetch(url, { headers: { Accept: 'application/json', 'Accept-Language': 'en' } });
      if (!r.ok) return { lat: latVal, lon: lonVal };
      const arr = await r.json();
      if (Array.isArray(arr) && arr[0]) {
        const lat = Number(arr[0].lat);
        const lon = Number(arr[0].lon);
        if (isFinite(lat) && isFinite(lon)) {
          return { lat: String(lat), lon: String(lon) };
        }
      }
    } catch {
      // ignore geocode failures
    }
    return { lat: latVal, lon: lonVal };
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);

    try {
      const coords = await geocodeIfNeeded(latitude, longitude, location);
      const fd = new FormData();
      fd.set('incident_type', incidentType);
      fd.set('incident_date', incidentDate);
      fd.set('incident_time', incidentTime);
      fd.set('location', location);
      fd.set('latitude', coords.lat || '');
      fd.set('longitude', coords.lon || '');
      fd.set('message', message);
      fd.set('reporter_name', reporterName);
      fd.set('reporter_phone', reporterPhone);
      fd.set('reporter_email', reporterEmail);

      if (fileRef.current && fileRef.current.files && fileRef.current.files[0]) {
        fd.set('media', fileRef.current.files[0]);
      }

      const r = await fetch(apiUrl('/api/reports'), { method: 'POST', body: fd });
      const j = await r.json();
      if (!r.ok || !j.ok) {
        throw new Error(j.error || 'Submission failed');
      }

      const emailNote = j.emailSent
        ? '\n\nCheck your email for your tracking ID.'
        : `\n\nEmail was not sent. Save this ID. ${j.emailError || j.emailDetail || 'Email relay is not configured.'}`;

      setModalState({
        success: true,
        text: `Report submitted.\n\nYour tracking ID: ${j.id}${emailNote}`,
        trackingId: j.id
      });
    } catch (err) {
      setModalState({
        success: false,
        text: err.message || 'Could not submit. Please check that the backend server is running.'
      });
      setSubmitting(false);
    }
  }

  function closeModal() {
    const id = modalState && modalState.trackingId;
    setModalState(null);
    if (id) {
      navigate(`/track-report?id=${encodeURIComponent(id)}`);
    }
  }

  return (
    <Layout>
      <div className="site-breadcrumb" style={{ backgroundImage: 'url(/assets/img/pages/breadcrumb.jpg)' }}>
        <div className="container">
          <h2 className="breadcrumb-title">Report Crime</h2>
          <ul className="breadcrumb-menu">
            <li>
              <Link to="/">Home</Link>
            </li>
            <li className="active">Report Crime</li>
          </ul>
        </div>
      </div>

      <div className="py-120" style={{ padding: '70px 0' }}>
        <div className="container">
          <div className="row justify-content-center">
            <div className="col-lg-8">
              <div className="rc-card">
                <h3>
                  <i className="far fa-shield-alt" style={{ color: '#ff5252', marginRight: 8 }} /> Submit a Crime Report
                </h3>
                <p className="sub">
                  Name and phone are optional for privacy. Your email is required so we can send your unique tracking ID and case updates.
                </p>

                <form onSubmit={handleSubmit}>
                  <div className="rc-section-title">Incident Details</div>

                  <div className="rc-group">
                    <label className="rc-label">
                      Incident Type <span style={{ color: '#ff5252' }}>*</span>
                    </label>
                    <select
                      className="rc-select"
                      required
                      value={incidentType}
                      onChange={(e) => setIncidentType(e.target.value)}
                    >
                      <option value="" disabled>
                        — Select incident type —
                      </option>
                      {INCIDENT_TYPES.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="row">
                    <div className="col-md-6">
                      <div className="rc-group">
                        <label className="rc-label">
                          Date of Incident <span style={{ color: '#ff5252' }}>*</span>
                        </label>
                        <input
                          type="date"
                          className="rc-input"
                          required
                          value={incidentDate}
                          onChange={(e) => setIncidentDate(e.target.value)}
                        />
                      </div>
                    </div>
                    <div className="col-md-6">
                      <div className="rc-group">
                        <label className="rc-label">
                          Time of Incident <span style={{ color: '#ff5252' }}>*</span>
                        </label>
                        <input
                          type="time"
                          className="rc-input"
                          required
                          value={incidentTime}
                          onChange={(e) => setIncidentTime(e.target.value)}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="rc-section-title">Location</div>
                  <div className="rc-group">
                    <label className="rc-label">
                      Location of Incident <span style={{ color: '#ff5252' }}>*</span>
                    </label>
                    <div style={{ display: 'flex', gap: 10 }}>
                      <input
                        type="text"
                        className="rc-input"
                        placeholder="Type street name, area, or landmark"
                        required
                        style={{ flex: 1 }}
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                      />
                      <button
                        type="button"
                        className="theme-btn"
                        disabled={locLoading}
                        onClick={handleUseGps}
                        style={{ whiteSpace: 'nowrap', padding: '0 16px', borderRadius: 8, fontSize: 13 }}
                      >
                        {locLoading ? 'Locating...' : 'Use My GPS'}
                      </button>
                    </div>
                    {locStatus.text && (
                      <small className="rc-hint" style={{ color: locStatus.color }}>
                        {locStatus.text}
                      </small>
                    )}
                  </div>

                  <div className="rc-section-title">Evidence</div>
                  <div className="rc-group">
                    <label className="rc-label">
                      Photo / Video <span className="rc-optional">(Optional)</span>
                    </label>
                    <input
                      ref={fileRef}
                      type="file"
                      className="rc-file"
                      accept="image/*,video/*"
                      capture="environment"
                    />
                    <small className="rc-hint">
                      Attach an optional photo or video (max 12 MB).
                    </small>
                  </div>

                  <div className="rc-group">
                    <label className="rc-label">
                      Details of the Incident <span style={{ color: '#ff5252' }}>*</span>
                    </label>
                    <textarea
                      className="rc-input"
                      rows="5"
                      placeholder="Describe what happened — include any relevant details about suspects, vehicles, or the sequence of events."
                      required
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                    />
                  </div>

                  <div className="rc-section-title">
                    Your Details{' '}
                    <span className="rc-optional" style={{ textTransform: 'none', fontSize: 11, color: '#64748b' }}>
                      (name/phone optional — email required for tracking ID)
                    </span>
                  </div>

                  <div className="row">
                    <div className="col-md-6">
                      <div className="rc-group">
                        <label className="rc-label">
                          Your Name <span className="rc-optional">(Optional)</span>
                        </label>
                        <input
                          type="text"
                          className="rc-input"
                          placeholder="e.g. Thabo M."
                          value={reporterName}
                          onChange={(e) => setReporterName(e.target.value)}
                        />
                      </div>
                    </div>
                    <div className="col-md-6">
                      <div className="rc-group">
                        <label className="rc-label">
                          Contact Number <span className="rc-optional">(Optional)</span>
                        </label>
                        <input
                          type="tel"
                          className="rc-input"
                          placeholder="e.g. 071 234 5678"
                          value={reporterPhone}
                          onChange={(e) => setReporterPhone(e.target.value)}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="rc-group">
                    <label className="rc-label">
                      Email address <span style={{ color: '#ff5252' }}>*</span>
                    </label>
                    <input
                      type="email"
                      className="rc-input"
                      placeholder="you@example.com"
                      required
                      autoComplete="email"
                      value={reporterEmail}
                      onChange={(e) => setReporterEmail(e.target.value)}
                    />
                    <small className="rc-hint">
                      Required: we send your <strong>tracking ID</strong> here and use it only for report updates.
                    </small>
                  </div>

                  <div className="text-center mt-4">
                    <button
                      type="submit"
                      className="theme-btn"
                      disabled={submitting}
                      style={{ padding: '14px 40px', fontSize: 15 }}
                    >
                      {submitting ? (
                        <>
                          <i className="far fa-spinner fa-spin" /> Sending...
                        </>
                      ) : (
                        <>
                          Submit Report <i className="far fa-paper-plane" />
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>

      {modalState && (
        <div
          className="modal fade show"
          style={{ display: 'block', background: 'rgba(0,0,0,0.65)' }}
          tabIndex="-1"
          role="dialog"
        >
          <div className="modal-dialog modal-dialog-centered">
            <div
              className="modal-content border-0 shadow"
              style={{
                borderRadius: 12,
                background: '#0f1623',
                color: '#e2e8f0',
                border: '1px solid #2d3748'
              }}
            >
              <div className="modal-body text-center p-4">
                <i
                  className={`fas ${modalState.success ? 'fa-check-circle' : 'fa-exclamation-triangle'} mb-3`}
                  style={{ fontSize: '3rem', color: modalState.success ? '#00e676' : '#ff5252' }}
                />
                <h5 className="fw-bold mb-3" style={{ color: '#ffffff' }}>
                  {modalState.success ? 'Report Received' : 'Submission Error'}
                </h5>
                <p
                  className="mb-4"
                  style={{
                    fontSize: 14,
                    whiteSpace: 'pre-wrap',
                    fontFamily: 'monospace',
                    textAlign: 'left',
                    background: '#1a2234',
                    padding: 15,
                    borderRadius: 8,
                    color: '#94a3b8'
                  }}
                >
                  {modalState.text}
                </p>
                <button
                  type="button"
                  className="theme-btn"
                  style={{ padding: '10px 30px', fontWeight: 600 }}
                  onClick={closeModal}
                >
                  OK
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}
