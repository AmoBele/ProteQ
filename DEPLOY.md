# Deploying ProteQ (React + Express + Firebase + Google Apps Script on Render)

ProteQ uses a **Vite + React** frontend (`frontend/`) served directly by the **Node.js + Express** backend (`backend/`), backed by **Firebase Cloud Firestore** and **Google Apps Script** for email delivery over HTTPS.

---

## 1. Local Development

1. Configure `backend/.env` (copy from `backend/env.example`).
2. Install & build once:
   ```powershell
   npm run build
   ```
3. Run the backend + built React app on `http://localhost:8080`:
   ```powershell
   npm start
   ```
4. Or run Vite dev server with hot reload (`http://localhost:5173` proxying `/api` to `8080`):
   ```powershell
   npm run dev:backend
   npm run dev:frontend
   ```

---

## 2. Google Apps Script Email Relay

1. Deploy `google-apps-script/Code.gs` on [script.google.com](https://script.google.com) as a **Web app** (**Execute as: Me**, **Who has access: Anyone**).
2. Set `SHARED_SECRET` in `Code.gs` (or Script Property `MAIL_SECRET`) and copy the `/exec` URL.

---

## 3. Firebase Firestore

1. Create a **Firestore Database** in [console.firebase.google.com](https://console.firebase.google.com/).
2. Generate a Service Account private key JSON (**Project Settings → Service accounts → Generate new private key**).
3. **Never commit the `.json` file** (ignored by `.gitignore`). Paste its JSON text into Render's `FIREBASE_SERVICE_ACCOUNT_JSON` env var.

---

## 4. Single Render Deployment

In [dashboard.render.com](https://dashboard.render.com) → your Web Service → **Settings**:
- **Root Directory:** *(leave empty — repo root)*
- **Build Command:** `npm run build`
- **Start Command:** `npm start`
- **Health Check Path:** `/api/health`

Environment variables:
- `NODE_ENV` = `production`
- `ADMIN_TOKEN` = `dev-admin-token-change-me`
- `PUBLIC_BASE_URL` = `https://proteq.onrender.com` *(your Render URL, no trailing slash)*
- `GOOGLE_SCRIPT_URL` = *(your Apps Script `/exec` URL)*
- `GOOGLE_SCRIPT_SECRET` = *(your matching secret)*
- `MAIL_FROM_NAME` = `ProteQ`
- `FIREBASE_SERVICE_ACCOUNT_JSON` = *(full Firebase service account JSON)*
- `FIREBASE_COLLECTION` = `crime_reports`
