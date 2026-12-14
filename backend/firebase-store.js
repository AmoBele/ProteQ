'use strict';

const fs = require('fs');
const path = require('path');
const { initializeApp, getApps, cert, applicationDefault } = require('firebase-admin/app');
const { getFirestore } = require('firebase-admin/firestore');

let db = null;

function collectionName() {
  return (process.env.FIREBASE_COLLECTION || 'crime_reports').trim() || 'crime_reports';
}

function useFirebase() {
  return !!(
    (process.env.FIREBASE_SERVICE_ACCOUNT_JSON || '').trim() ||
    (process.env.FIREBASE_SERVICE_ACCOUNT_PATH || '').trim() ||
    (
      (process.env.FIREBASE_PROJECT_ID || '').trim() &&
      (process.env.FIREBASE_CLIENT_EMAIL || '').trim() &&
      (process.env.FIREBASE_PRIVATE_KEY || '').trim()
    ) ||
    (process.env.GOOGLE_APPLICATION_CREDENTIALS || '').trim()
  );
}

function parseServiceAccountJson(raw) {
  const trimmed = String(raw || '').trim();
  if (!trimmed) return null;
  // Support raw JSON or base64-encoded JSON (useful on hosting panels that strip newlines)
  const jsonText = trimmed.startsWith('{')
    ? trimmed
    : Buffer.from(trimmed, 'base64').toString('utf8');
  return JSON.parse(jsonText);
}

function loadCredential() {
  const inlineJson = (process.env.FIREBASE_SERVICE_ACCOUNT_JSON || '').trim();
  if (inlineJson) {
    return cert(parseServiceAccountJson(inlineJson));
  }

  const keyPath = (process.env.FIREBASE_SERVICE_ACCOUNT_PATH || '').trim();
  if (keyPath) {
    const resolved = path.isAbsolute(keyPath) ? keyPath : path.resolve(__dirname, keyPath);
    const parsed = JSON.parse(fs.readFileSync(resolved, 'utf8'));
    return cert(parsed);
  }

  const projectId = (process.env.FIREBASE_PROJECT_ID || '').trim();
  const clientEmail = (process.env.FIREBASE_CLIENT_EMAIL || '').trim();
  const privateKey = (process.env.FIREBASE_PRIVATE_KEY || '').replace(/\\n/g, '\n').trim();
  if (projectId && clientEmail && privateKey) {
    return cert({ projectId, clientEmail, privateKey });
  }

  return applicationDefault();
}

function normalizeDocId(id) {
  return String(id || '').trim().toUpperCase();
}

function sanitizeReport(report) {
  return {
    id: report.id,
    incident_type: report.incident_type || '',
    incident_date: report.incident_date || '',
    incident_time: report.incident_time || '',
    location: report.location || '',
    latitude: report.latitude === undefined || report.latitude === null ? null : Number(report.latitude),
    longitude: report.longitude === undefined || report.longitude === null ? null : Number(report.longitude),
    message: report.message || '',
    reporter_name: report.reporter_name || '',
    reporter_phone: report.reporter_phone || '',
    reporter_email: report.reporter_email || '',
    mediaFilename: report.mediaFilename || null,
    status: report.status || 'pending',
    publicMessage: report.publicMessage || '',
    scoreApplied: !!report.scoreApplied,
    scoreDelta: Number(report.scoreDelta || 0),
    createdAt: report.createdAt || new Date().toISOString(),
    updatedAt: report.updatedAt || new Date().toISOString()
  };
}

async function init() {
  if (!useFirebase()) return;
  if (!getApps().length) {
    initializeApp({
      credential: loadCredential()
    });
  }
  db = getFirestore();
  // Quick lightweight connectivity check so startup fails fast if credentials are invalid
  await db.collection(collectionName()).limit(1).get();
  console.log(`[firebase] Connected — Firestore collection "${collectionName()}" ready`);
}

async function insertReport(report) {
  const docId = normalizeDocId(report.id);
  const data = sanitizeReport(report);
  await db.collection(collectionName()).doc(docId).set(data);
}

async function findById(id) {
  const docId = normalizeDocId(id);
  if (!docId) return null;
  const snap = await db.collection(collectionName()).doc(docId).get();
  if (!snap.exists) return null;
  return sanitizeReport(snap.data());
}

async function findAllDesc() {
  const snap = await db.collection(collectionName()).orderBy('createdAt', 'desc').get();
  return snap.docs.map((doc) => sanitizeReport(doc.data()));
}

async function updateReport(id, fields) {
  const docId = normalizeDocId(id);
  if (!docId) return null;
  const ref = db.collection(collectionName()).doc(docId);
  const snap = await ref.get();
  if (!snap.exists) return null;

  const existing = sanitizeReport(snap.data());
  const updates = {
    updatedAt: new Date().toISOString()
  };
  if (fields.status !== undefined) updates.status = fields.status;
  if (fields.publicMessage !== undefined) updates.publicMessage = fields.publicMessage;
  if (fields.scoreApplied !== undefined) updates.scoreApplied = !!fields.scoreApplied;
  if (fields.scoreDelta !== undefined) updates.scoreDelta = Number(fields.scoreDelta || 0);

  await ref.update(updates);
  return { ...existing, ...updates };
}

async function deleteReport(id) {
  const docId = normalizeDocId(id);
  if (!docId) return false;
  const ref = db.collection(collectionName()).doc(docId);
  const snap = await ref.get();
  if (!snap.exists) return false;
  await ref.delete();
  return true;
}

module.exports = {
  useFirebase,
  init,
  insertReport,
  findById,
  findAllDesc,
  updateReport,
  deleteReport
};
