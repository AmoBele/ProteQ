/**
 * ProteQ — Google Apps Script Email Relay
 *
 * Deploy as a Web App on https://script.google.com :
 *   1. Create a new project and paste this code into Code.gs.
 *   2. Set SHARED_SECRET below (or set Script Property MAIL_SECRET) to a random string.
 *   3. Click Deploy -> New deployment -> Type: Web app
 *      - Execute as: Me
 *      - Who has access: Anyone
 *   4. Copy the Web App URL (https://script.google.com/macros/s/.../exec)
 *      into Render env vars:
 *        GOOGLE_SCRIPT_URL=<your web app url>
 *        GOOGLE_SCRIPT_SECRET=<same secret>
 */

// Optional: set a strong random secret here (or in Project Settings -> Script Properties -> MAIL_SECRET).
const SHARED_SECRET = '';

function getExpectedSecret_() {
  try {
    const prop = PropertiesService.getScriptProperties().getProperty('MAIL_SECRET');
    if (prop) return String(prop).trim();
  } catch (e) {
    // ignore
  }
  return String(SHARED_SECRET || '').trim();
}

function jsonResponse_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function doGet() {
  return jsonResponse_({ ok: true, service: 'proteq-email-relay' });
}

function doPost(e) {
  try {
    const raw = e && e.postData && e.postData.contents ? e.postData.contents : '{}';
    const data = JSON.parse(raw);

    const expectedSecret = getExpectedSecret_();
    if (expectedSecret && String(data.secret || '').trim() !== expectedSecret) {
      return jsonResponse_({ ok: false, error: 'unauthorized' });
    }

    const to = String(data.to || '').trim();
    const subject = String(data.subject || '').trim();
    const text = String(data.text || '');
    const html = String(data.html || '');
    const senderName = String(data.name || 'ProteQ').trim();

    if (!to || !subject) {
      return jsonResponse_({ ok: false, error: 'missing_to_or_subject' });
    }

    const opts = {
      to: to,
      subject: subject,
      body: text || subject,
      name: senderName
    };
    if (html) {
      opts.htmlBody = html;
    }

    MailApp.sendEmail(opts);
    return jsonResponse_({ ok: true });
  } catch (err) {
    return jsonResponse_({
      ok: false,
      error: err && err.message ? err.message : String(err)
    });
  }
}
