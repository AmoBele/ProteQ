'use strict';

const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const fs = require('fs');
const crypto = require('crypto');
const express = require('express');
const cors = require('cors');
const multer = require('multer');
const firebaseStore = require('./firebase-store');

const PORT = Number(process.env.PORT) || 8080;
const ADMIN_TOKEN = process.env.ADMIN_TOKEN || 'dev-admin-token-change-me';
const PUBLIC_BASE_URL = (process.env.PUBLIC_BASE_URL || `http://localhost:${PORT}`).replace(/\/+$/, '');

const DATA_DIR = path.join(__dirname, 'data');
const REPORTS_FILE = path.join(DATA_DIR, 'reports.json');
const UPLOAD_DIR = path.join(__dirname, 'uploads');
const SITE_ROOT = path.join(__dirname, '..', 'frontend', 'dist');

function ensureDirs() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

function getStorageKind() {
  return firebaseStore.useFirebase() ? 'firebase' : 'json';
}

function getRemoteStore() {
  return firebaseStore.useFirebase() ? firebaseStore : null;
}

async function saveReport(report) {
  const store = getRemoteStore();
  if (store) {
    await store.insertReport(report);
    return;
  }
  const reports = loadReports();
  reports.push(report);
  saveReports(reports);
}

async function getReportById(id) {
  const store = getRemoteStore();
  if (store) {
    return store.findById(id);
  }
  return loadReports().find((r) => r.id.toUpperCase() === String(id).toUpperCase()) || null;
}

async function listReportsSorted() {
  const store = getRemoteStore();
  if (store) {
    return store.findAllDesc();
  }
  return [...loadReports()].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

async function updateReportStored(id, fields) {
  const store = getRemoteStore();
  if (store) {
    return store.updateReport(id, fields);
  }
  const reports = loadReports();
  const idx = reports.findIndex((r) => r.id.toUpperCase() === String(id).toUpperCase());
  if (idx === -1) return null;
  const r = reports[idx];
  if (fields.status !== undefined) r.status = fields.status;
  if (fields.publicMessage !== undefined) r.publicMessage = fields.publicMessage;
  if (fields.scoreApplied !== undefined) r.scoreApplied = !!fields.scoreApplied;
  if (fields.scoreDelta !== undefined) r.scoreDelta = Number(fields.scoreDelta || 0);
  r.updatedAt = new Date().toISOString();
  reports[idx] = r;
  saveReports(reports);
  return r;
}

async function deleteReportStored(id) {
  const store = getRemoteStore();
  if (store) {
    return store.deleteReport(id);
  }
  const reports = loadReports();
  const idx = reports.findIndex((r) => r.id.toUpperCase() === String(id).toUpperCase());
  if (idx === -1) return false;
  reports.splice(idx, 1);
  saveReports(reports);
  return true;
}

function loadReports() {
  ensureDirs();
  if (!fs.existsSync(REPORTS_FILE)) return [];
  try {
    const raw = fs.readFileSync(REPORTS_FILE, 'utf8');
    const data = JSON.parse(raw);
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

function saveReports(reports) {
  ensureDirs();
  fs.writeFileSync(REPORTS_FILE, JSON.stringify(reports, null, 2), 'utf8');
}

function generateReportId() {
  const y = new Date().getFullYear();
  const hex = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `CRS-${y}-${hex}`;
}

function reportCreatedMs(report) {
  return new Date(report.createdAt || Date.now()).getTime();
}

function performanceSummary(reports) {
  let points = 0;
  let fast = 0;
  let late = 0;
  for (const r of reports) {
    const delta = Number(r.scoreDelta || 0);
    if (!r.scoreApplied || !delta) continue;
    points += delta;
    if (delta > 0) fast += 1;
    if (delta < 0) late += 1;
  }
  return { points, fast, late };
}

async function applyAutoLatePenalties() {
  const all = await listReportsSorted();
  const now = Date.now();
  for (const r of all) {
    const overdue = (now - reportCreatedMs(r)) > (5 * 60 * 1000);
    const pendingLike = (r.status || 'pending') === 'pending';
    if (!pendingLike) continue;
    if (r.scoreApplied) continue;
    if (!overdue) continue;
    await updateReportStored(r.id, { scoreApplied: true, scoreDelta: -1 });
  }
}

function statusToTrackStep(status) {
  const map = {
    pending: 0,
    acknowledged: 1,
    under_review: 1,
    in_progress: 2,
    resolved: 3,
    dismissed: -1
  };
  return map[status] !== undefined ? map[status] : 0;
}

function trackPayload(report) {
  const step = statusToTrackStep(report.status);
  const labels = {
    pending: { badge: 'badge-received', badgeLabel: 'Received', heading: 'Report Received' },
    acknowledged: { badge: 'badge-review', badgeLabel: 'Acknowledged', heading: 'Acknowledged by police' },
    under_review: { badge: 'badge-review', badgeLabel: 'Under Review', heading: 'Under Review' },
    in_progress: { badge: 'badge-attended', badgeLabel: 'In Progress', heading: 'Officers attending' },
    resolved: { badge: 'badge-resolved', badgeLabel: 'Resolved', heading: 'Case Resolved' },
    dismissed: { badge: 'badge-not-found', badgeLabel: 'Closed', heading: 'Report closed' }
  };
  const ui = labels[report.status] || labels.pending;
  const updated = new Date(report.updatedAt || report.createdAt);
  return {
    id: report.id,
    status: report.status,
    step,
    incidentType: report.incident_type,
    location: report.location,
    badgeClass: ui.badge,
    badgeLabel: ui.badgeLabel,
    heading: ui.heading,
    message: report.publicMessage || buildDefaultMessage(report),
    updatedAt: updated.toISOString(),
    updatedText: formatRelative(updated)
  };
}

function buildDefaultMessage(report) {
  switch (report.status) {
    case 'pending':
      return 'Your report has been received and is waiting for an officer.';
    case 'acknowledged':
      return 'An officer has acknowledged your report. Reference: ' + report.id + '.';
    case 'under_review':
      return 'Your report is under review by the relevant unit.';
    case 'in_progress':
      return 'This matter is being actively handled.';
    case 'resolved':
      return 'This report has been marked resolved. Thank you for helping keep the community safe.';
    case 'dismissed':
      return 'This report has been closed without further action. Contact the station if you have questions.';
    default:
      return 'Status updated.';
  }
}

function formatRelative(d) {
  const sec = Math.floor((Date.now() - d.getTime()) / 1000);
  if (sec < 60) return 'just now';
  if (sec < 3600) return Math.floor(sec / 60) + ' minutes ago';
  if (sec < 86400) return Math.floor(sec / 3600) + ' hours ago';
  return d.toLocaleString();
}

async function sendViaGoogleScript({ to, subject, text, html }) {
  const scriptUrl = (process.env.GOOGLE_SCRIPT_URL || '').trim();
  if (!scriptUrl) return null;

  const secret = (process.env.GOOGLE_SCRIPT_SECRET || '').trim();
  const senderName = (process.env.MAIL_FROM_NAME || 'ProteQ / Venda CRS').trim();

  const res = await fetch(scriptUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      secret,
      to,
      subject,
      text: text || '',
      html: html || '',
      name: senderName
    }),
    redirect: 'follow'
  });

  const bodyText = await res.text();
  if (!res.ok) {
    throw new Error(`Google Script HTTP ${res.status}: ${bodyText.slice(0, 200)}`);
  }

  let parsed = null;
  try {
    parsed = JSON.parse(bodyText);
  } catch {
    throw new Error('Google Script returned non-JSON response (check Web App deployment access is set to "Anyone").');
  }

  if (!parsed || parsed.ok !== true) {
    throw new Error(`Google Script error: ${(parsed && parsed.error) || 'unknown_error'}`);
  }
  return { sent: true, provider: 'google_script' };
}

async function sendEmail({ to, subject, text, html }) {
  const result = await sendViaGoogleScript({ to, subject, text, html });
  return result || { sent: false, reason: 'email_not_configured' };
}

async function sendReportSubmittedEmail(to, report) {
  const trackUrl = `${PUBLIC_BASE_URL}/track-report?id=${encodeURIComponent(report.id)}`;
  const subject = `ProteQ — Your report reference ${report.id}`;
  const text = [
    'Your crime report was received.',
    '',
    `Tracking ID: ${report.id}`,
    `Incident type: ${report.incident_type}`,
    `Location: ${report.location}`,
    '',
    `Track status any time: ${trackUrl}`,
    'Enter your Tracking ID on that page.',
    '',
    'Do not reply to this email. For emergencies contact your local emergency number.'
  ].join('\n');

  const html = `
    <p>Your crime report was received.</p>
    <p><strong>Tracking ID:</strong> ${escapeHtml(report.id)}</p>
    <p><strong>Incident type:</strong> ${escapeHtml(report.incident_type)}</p>
    <p><strong>Location:</strong> ${escapeHtml(report.location)}</p>
    <p><a href="${trackUrl}">Track your report status</a></p>
    <p style="color:#666;font-size:12px;">Do not reply to this message.</p>
  `;

  const result = await sendEmail({ to, subject, text, html });
  if (!result.sent) {
    console.log('[email skipped — configure GOOGLE_SCRIPT_URL env var]');
    console.log('Would send to', to, 'subject:', subject);
  }
  return result;
}

async function sendStatusUpdateEmail(to, report) {
  const trackUrl = `${PUBLIC_BASE_URL}/track-report?id=${encodeURIComponent(report.id)}`;
  const subject = `ProteQ — Update on report ${report.id}`;
  const text = [
    `Your report ${report.id} status is now: ${report.status}.`,
    report.publicMessage ? `Message: ${report.publicMessage}` : '',
    '',
    `Track details: ${trackUrl}`
  ].join('\n');
  const html = `<p>Your report <strong>${escapeHtml(report.id)}</strong> status is now: <strong>${escapeHtml(report.status)}</strong>.</p>
      ${report.publicMessage ? `<p>${escapeHtml(report.publicMessage)}</p>` : ''}
      <p><a href="${trackUrl}">Track your report</a></p>`;

  const result = await sendEmail({ to, subject, text, html });
  if (!result.sent) {
    console.log('[status email skipped]', to, report.status);
  }
}

function escapeHtml(s) {
  if (!s) return '';
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function requireAdmin(req, res, next) {
  const auth = req.headers.authorization || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7) : '';
  if (token !== ADMIN_TOKEN) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  next();
}

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    ensureDirs();
    cb(null, UPLOAD_DIR);
  },
  filename: function (req, file, cb) {
    const ext = path.extname(file.originalname || '') || '';
    cb(null, crypto.randomBytes(8).toString('hex') + ext);
  }
});
const upload = multer({
  storage,
  limits: { fileSize: 12 * 1024 * 1024 }
});

const app = express();
app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ ok: true, storage: getStorageKind() });
});

app.post('/api/reports', upload.single('media'), async (req, res) => {
  const email = (req.body.reporter_email || '').trim().toLowerCase();
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: 'Valid email is required for tracking and confirmation.' });
  }

  const incident_type = (req.body.incident_type || '').trim();
  const location = (req.body.location || '').trim();
  const message = (req.body.message || '').trim();
  if (!incident_type || !location || !message) {
    return res.status(400).json({ error: 'Incident type, location, and details are required.' });
  }

  const latitudeRaw = (req.body.latitude || '').trim();
  const longitudeRaw = (req.body.longitude || '').trim();
  const latitude = latitudeRaw && isFinite(Number(latitudeRaw)) ? Number(latitudeRaw) : null;
  const longitude = longitudeRaw && isFinite(Number(longitudeRaw)) ? Number(longitudeRaw) : null;

  const id = generateReportId();
  const now = new Date().toISOString();
  const report = {
    id,
    incident_type,
    incident_date: req.body.incident_date || '',
    incident_time: req.body.incident_time || '',
    location,
    latitude,
    longitude,
    message,
    reporter_name: (req.body.reporter_name || '').trim(),
    reporter_phone: (req.body.reporter_phone || '').trim(),
    reporter_email: email,
    mediaFilename: req.file ? req.file.filename : null,
    status: 'pending',
    publicMessage: '',
    scoreApplied: false,
    scoreDelta: 0,
    createdAt: now,
    updatedAt: now
  };

  try {
    await saveReport(report);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Could not save report. Check database connection and logs.' });
  }

  try {
    const info = await sendReportSubmittedEmail(email, report);
    res.json({
      ok: true,
      id: report.id,
      emailSent: !!info.sent,
      emailDetail:
        info.sent
          ? undefined
          : info.reason === 'email_not_configured'
            ? 'Email not configured — set GOOGLE_SCRIPT_URL in environment variables.'
            : info.reason,
      trackUrl: '/track-report'
    });
  } catch (err) {
    console.error(err);
    res.json({
      ok: true,
      id: report.id,
      emailSent: false,
      emailError: String(err.message || err),
      trackUrl: '/track-report'
    });
  }
});

// Public map points for heatmap (no PII). Returns only reports with coordinates.
app.get('/api/reports/map', async (req, res) => {
  try {
    const all = await listReportsSorted();
    const points = all
      .filter((r) => r && r.latitude != null && r.longitude != null && r.status !== 'dismissed')
      .map((r) => ({
        id: r.id,
        lat: Number(r.latitude),
        lon: Number(r.longitude),
        status: r.status,
        type: r.incident_type,
        createdAt: r.createdAt
      }))
      .filter((p) => isFinite(p.lat) && isFinite(p.lon));
    res.json({ ok: true, points });
  } catch (err) {
    console.error(err);
    res.status(500).json({ ok: false, error: 'map_points_failed' });
  }
});

app.get('/api/reports/track/:id', async (req, res) => {
  const id = (req.params.id || '').trim();
  try {
    const report = await getReportById(id);
    if (!report) {
      return res.status(404).json({ error: 'not_found' });
    }
    res.json(trackPayload(report));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'lookup_failed' });
  }
});

app.get('/api/admin/reports', requireAdmin, async (req, res) => {
  try {
    await applyAutoLatePenalties();
    const sorted = await listReportsSorted();
    res.json({
      reports: sorted,
      performance: performanceSummary(sorted)
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'list_failed' });
  }
});

app.patch('/api/admin/reports/:id', requireAdmin, async (req, res) => {
  const id = (req.params.id || '').trim();
  const action = (req.body.action || '').toLowerCase();
  const note = (req.body.note || '').trim();

  const allowed = ['acknowledge', 'review', 'progress', 'resolve', 'dismiss'];
  if (!allowed.includes(action)) {
    return res.status(400).json({ error: 'Invalid action' });
  }

  try {
    const existing = await getReportById(id);
    if (!existing) {
      return res.status(404).json({ error: 'not_found' });
    }

    if (action === 'dismiss') {
      const deleted = await deleteReportStored(id);
      if (!deleted) return res.status(404).json({ error: 'not_found' });
      return res.json({ ok: true, deleted: true, id });
    }

    const fields = {};
    if (action === 'acknowledge') fields.status = 'acknowledged';
    if (action === 'review') fields.status = 'under_review';
    if (action === 'progress') fields.status = 'in_progress';
    if (action === 'resolve') fields.status = 'resolved';
    if (note) fields.publicMessage = note;

    let r = await updateReportStored(id, fields);
    if (!r) {
      return res.status(404).json({ error: 'not_found' });
    }

    let performance = null;
    if (action === 'acknowledge') {
      const createdMs = reportCreatedMs(existing);
      const elapsedMs = Math.max(0, Date.now() - createdMs);
      const elapsedMin = elapsedMs / 60000;
      const isFast = elapsedMin <= 5;
      const delta = existing.scoreApplied ? 0 : (isFast ? 1 : -1);
      performance = { isFast, elapsedMinutes: Number(elapsedMin.toFixed(2)), delta };
      if (!existing.scoreApplied) {
        r = await updateReportStored(id, { scoreApplied: true, scoreDelta: delta });
      }
    }

    sendStatusUpdateEmail(r.reporter_email, r).catch((e) => console.error(e));
    res.json({ ok: true, report: r, performance });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'update_failed' });
  }
});

app.use('/api', (req, res) => {
  res.status(404).json({ error: 'api_not_found' });
});

app.use(express.static(SITE_ROOT));

app.get('*', (req, res) => {
  const indexFile = path.join(SITE_ROOT, 'index.html');
  if (fs.existsSync(indexFile)) {
    return res.sendFile(indexFile);
  }
  return res.status(503).send('Frontend build not found. Run "npm run build" first.');
});

(async function start() {
  try {
    const store = getRemoteStore();
    if (store) {
      await store.init();
    } else {
      ensureDirs();
      console.log('[storage] JSON file:', REPORTS_FILE, '(set FIREBASE_SERVICE_ACCOUNT_JSON or FIREBASE_SERVICE_ACCOUNT_PATH to use Firebase)');
    }
  } catch (err) {
    console.error('Startup failed:', err.message || err);
    process.exit(1);
  }

  app.listen(PORT, () => {
    console.log(`Venda CRS server http://localhost:${PORT}`);
    console.log(`Admin API token (set ADMIN_TOKEN in env): default "${ADMIN_TOKEN}"`);
  });
})();
