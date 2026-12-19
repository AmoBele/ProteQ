# ProteQ — Smart Community Crime Reporting & Police Accountability Platform

**Live Demo:** [https://proteq.onrender.com](https://proteq.onrender.com)

ProteQ is a full-stack community safety platform built for underserved and local South African communities (piloted for Thohoyandou / Venda in Limpopo). It enables citizens to report crimes online (with optional anonymity), visualize live crime hotspots on an interactive map, track report progress with a unique reference ID, and monitor police acknowledgment times through a 5-minute SLA accountability dashboard.

> Full product specifications and roadmap are documented in [PRD.md](PRD.md). Deployment instructions are in [DEPLOY.md](DEPLOY.md).

---

## Key Features

- **Anonymous-Friendly Crime Reporting (`/report-crime`):** Citizens submit incident type, date/time, details, optional photo/video evidence, and GPS or geocoded location. Name and phone number are optional; email is used only for the tracking ID and status updates.
- **Interactive Crime Heat Map (`/heatmap`):** Built with **Leaflet** and OpenStreetMap. Clusters reports within a ~140 m radius into **Caution** (yellow, 1 report) and **Danger** (red, 2+ clustered reports) zones with count badges, landmarks, and directions.
- **Report Status Tracking (`/track-report`):** Generates a unique reference ID (`CRS-YYYY-XXXXXX`) emailed to the reporter with a 4-stage progress tracker (`Received` → `Acknowledged / Review` → `In progress` → `Resolved`) and officer notes.
- **Officer Incident & SLA Accountability Dashboard (`/login`, `/admin-dashboard`):** Includes a one-click **Demo Officer Login** for portfolio visitors, an incident management feed (`Acknowledge`, `Resolve`, `Dismiss`), and a **5-minute SLA score** (`+1` Fast / `-1` Late) plotted with Chart.js.
- **Thuso Safety Assistant:** Built-in virtual assistant guiding citizens to reporting, tracking, heatmap views, and emergency contacts (`10111`).

---

## System Architecture

```mermaid
flowchart LR
    Citizen["Citizen / Officer Browser<br/>(React 18 + Vite + Leaflet + Chart.js)"]

    subgraph Render["Render Web Service (Node.js 22 + Express)"]
        Static["Static SPA Assets<br/>(frontend/dist)"]
        API["REST API (/api/*)<br/>Multer + Auth + SLA Engine"]
    end

    Firestore[("Firebase Cloud Firestore<br/>(crime_reports collection)")]
    GAS["Google Apps Script Web App<br/>(HTTPS Email Relay)"]
    Nominatim["OpenStreetMap Nominatim<br/>(GPS Reverse Geocoding)"]
    OSM["OpenStreetMap / CARTO<br/>(Map Tiles)"]

    Citizen -- "HTTPS (Page Loads & SPA Routes)" --> Static
    Citizen -- "HTTPS REST (JSON / Multipart)" --> API
    Citizen -- "Geocode / Tiles" --> Nominatim
    Citizen -- "Map Tiles" --> OSM
    API -- "firebase-admin SDK" --> Firestore
    API -- "HTTPS POST + Shared Secret" --> GAS
```

### Architecture Overview

1. **Client Layer (`frontend/`):** A React 18 single-page application bundled with Vite. Static assets (Bootstrap 5, template styles, images, videos) live in `frontend/public/assets/`, while interactive views use React Router, Leaflet (`HeatmapView.jsx`), and Chart.js (`AdminDashboardPage.jsx`).
2. **Application & API Layer (`backend/`):** Express serves the compiled React build (`frontend/dist`) with SPA fallback routing and exposes the REST API under `/api/*`, handling multipart evidence uploads (`multer`), SLA scoring (`applyAutoLatePenalties`), and bearer-token admin authorization.
3. **Database Layer (`backend/firebase-store.js`):** Uses the `firebase-admin` SDK to persist and query incident records in **Firebase Cloud Firestore** (`crime_reports`), with a local JSON fallback (`backend/data/reports.json`) when running offline without Firebase credentials.
4. **Email Notification Layer (`google-apps-script/`):** Outbound SMTP ports are restricted on cloud hosts like Render, so confirmation and status-update emails are sent via HTTPS POST (protected by a shared secret) to a **Google Apps Script** Web App relay.

---

## Project Structure

```text
proteq-crime-reporting/
├── package.json                  # Root build/start scripts for Render & local dev
├── render.yaml                   # Render Web Service blueprint
├── PRD.md                        # Product Requirements Document
├── DEPLOY.md                     # Deployment & environment setup guide
├── backend/
│   ├── index.js                  # Express API, SLA logic & SPA static server
│   ├── firebase-store.js         # Cloud Firestore storage adapter
│   ├── package.json
│   └── env.example               # Sample environment variables
└── frontend/
    ├── index.html
    ├── package.json
    ├── vite.config.js            # Vite config & local /api proxy
    ├── public/assets/            # CSS, fonts, images, and videos
    └── src/
        ├── App.jsx               # Routes & legacy .html redirects
        ├── utils/api.js          # API base helper & officer session helpers
        ├── styles/app.css        # Custom component & dashboard styles
        ├── components/           # Layout, Header, Footer, HeatmapView, ThusoWidget
        └── pages/                # Home, About, Heatmap, ReportCrime, TrackReport,
                                  # Contact, Login, AdminDashboard, NotFound
```

---

## Core API Endpoints

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | Health check & active storage backend (`firebase` / `json`) |
| `POST` | `/api/reports` | Public | Submit a crime report (multipart form + optional media) |
| `GET` | `/api/reports/map` | Public | Non-PII coordinates and incident types for the heatmap |
| `GET` | `/api/reports/track/:id` | Public | Look up report status and officer message by tracking ID |
| `GET` | `/api/admin/reports` | Officer (`Bearer`) | List all reports + SLA performance summary |
| `PATCH` | `/api/admin/reports/:id` | Officer (`Bearer`) | `acknowledge`, `review`, `progress`, `resolve`, or `dismiss` |

---

## Local Setup

```powershell
# 1. Configure backend/.env from backend/env.example
# 2. Install dependencies & build the React frontend
npm run build

# 3. Start Express serving the built app + API on http://localhost:8080
npm start
```

For hot-reload frontend development (`http://localhost:5173` proxying `/api` to port `8080`):
```powershell
npm run dev:backend
npm run dev:frontend
```

---

*Built as a portfolio and community safety project. All rights reserved.*
