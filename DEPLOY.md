# Deploying ProteQ / Venda CRS (Netlify + Render + Google Apps Script)

Because Render blocks/restricts outbound SMTP mail ports on web services, the backend supports sending emails over HTTPS via a **Google Apps Script Web App**, while hosting the **frontend on Netlify** and the **backend API on Render**.

---

## 1. Set up Google Apps Script for Emails

1. Go to [script.google.com](https://script.google.com) and click **New project**.
2. Replace the contents of `Code.gs` with the code in [google-apps-script/Code.gs](google-apps-script/Code.gs).
3. Choose a secret string (e.g. `my-proteq-mail-secret-2026`) and set it in **either**:
   - `const SHARED_SECRET = 'my-proteq-mail-secret-2026';` at the top of `Code.gs`, **or**
   - **Project Settings → Script Properties → Add script property**: `MAIL_SECRET` = `my-proteq-mail-secret-2026`.
4. Click **Deploy → New deployment**:
   - Type: **Web app**
   - Execute as: **Me**
   - Who has access: **Anyone**
5. Authorize Gmail/Mail permissions when Google prompts you, then copy the **Web app URL** (`https://script.google.com/macros/s/.../exec`).

> Note: Whenever you edit `Code.gs`, create a **New deployment** (or Manage deployments → New version) so changes go live.

---

## 2. Set up Firebase Firestore (Database)

1. Go to the [Firebase Console](https://console.firebase.google.com/) and create/open your project.
2. In the left sidebar, go to **Build → Firestore Database → Create database** (start in production or test mode; the backend uses the Admin SDK so it works regardless of client rules).
3. Go to **Project Settings (gear icon) → Service accounts → Generate new private key** and download the `.json` key file.
   - **Never commit this `.json` file to GitHub** (`.gitignore` already ignores `*service-account*.json` and `firebase-*.json`).
   - For **Render**: copy the **entire contents** of that downloaded `.json` file onto one line (or as-is) to paste into the `FIREBASE_SERVICE_ACCOUNT_JSON` environment variable.
   - For **local development**: save the file in `backend/` and set `FIREBASE_SERVICE_ACCOUNT_PATH=./your-key-file.json` in `backend/.env`.

---

## 3. Deploy the Backend on Render

1. Push this repository to GitHub (`.gitignore` excludes `backend/.env`, `node_modules/`, and Firebase key files).
2. In [Render](https://dashboard.render.com), click **New + → Web Service** (or **Blueprint** to auto-read `render.yaml`) and select your repo:
   - **Root Directory:** `backend`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Health Check Path:** `/api/health`
3. Add **Environment Variables** in Render:
   - `ADMIN_TOKEN` = `dev-admin-token-change-me` (must match `frontend/login.html` unless you update both)
   - `PUBLIC_BASE_URL` = `https://YOUR-SITE.netlify.app` (used in tracking links inside emails)
   - `GOOGLE_SCRIPT_URL` = `https://script.google.com/macros/s/.../exec`
   - `GOOGLE_SCRIPT_SECRET` = `my-proteq-mail-secret-2026` (must match `Code.gs`)
   - `MAIL_FROM_NAME` = `ProteQ / Venda CRS`
   - `FIREBASE_SERVICE_ACCOUNT_JSON` = *(paste the full Firebase service account JSON)*
   - `FIREBASE_COLLECTION` = `crime_reports`
4. Once deployed, copy your Render URL (e.g. `https://proteq-crime-reporting-api.onrender.com`). Opening `/api/health` should return `{"ok":true,"storage":"firebase"}`.

---

## 4. Deploy the Frontend on Netlify

Choose **one** of these two ways to connect the Netlify frontend to your Render backend:

- **Option A (Simplest):** Edit `frontend/assets/js/api-config.js` and set:
  ```js
  window.PROTEQ_API_BASE = 'https://proteq-crime-reporting-api.onrender.com';
  ```
- **Option B (Netlify proxy):** Leave `api-config.js` as `''`, uncomment the `[[redirects]]` block in `netlify.toml`, and replace `YOUR_RENDER_APP` with your Render service name.

Then deploy on [Netlify](https://app.netlify.com):
1. Click **Add new site → Import an existing project** and connect your GitHub repo.
2. `netlify.toml` already sets **Publish directory** to `frontend` (leave Build command empty).
3. Deploy, then copy your Netlify URL back into Render's `PUBLIC_BASE_URL` environment variable.
