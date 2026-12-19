# Product Requirements Document (PRD)
# ProteQ – A Smart Community Crime Reporting and Police Accountability Platform

---

## 1. Project Overview

**ProteQ** is a technology-driven community crime reporting and police accountability platform designed to improve community safety, particularly in underserved and local communities across South Africa (piloted for Thohoyandou / Venda communities in Limpopo).

The project was born from a problem identified in many local communities: when criminal incidents occur, residents often have to travel to police stations in person or rely on phone calls to report incidents. Responses can be delayed, leaving victims and communities vulnerable. Furthermore, citizens have limited visibility into how quickly reported incidents are acknowledged, handled, and resolved, making it difficult to measure response efficiency or hold responsible authorities accountable.

**Core question:** *What if citizens had a digital platform where they could report crimes, monitor the progress of their reports, and have greater visibility into police response times?*

---

## 2. Problem Statement

1. **Barriers to reporting:** Traveling to a police station or waiting on phone lines slows down incident reporting and discourages witnesses or victims from coming forward.
2. **Fear of exposure:** Without anonymous reporting options, community members may hesitate to report sensitive incidents such as harassment, domestic abuse, or drug-related activity.
3. **Lack of post-report visibility:** After filing a report, citizens often have no simple way to check whether the report was received, reviewed, or acted upon.
4. **Limited accountability & hotspot awareness:** Communities and local stations lack accessible, real-time spatial visibility into recurring crime hotspots and measurable metrics on officer acknowledgment times.

---

## 3. Target Users

| User Group | Description | Primary Needs |
| --- | --- | --- |
| **Community Members / Citizens** | Residents, students, commuters, and business owners in underserved and local South African communities. | Fast, accessible online crime reporting (with optional anonymity), confirmation & tracking ID, transparent case updates, and neighborhood safety awareness via a live heatmap. |
| **Law Enforcement Officers / Station Admins** | Local SAPS / station personnel (e.g., Thohoyandou, Sibasa, Vhufuli) reviewing incoming reports. | Centralized incident feed, incident details & coordinates, ability to update case statuses with citizen-facing notes, and response-time performance tracking. |
| **Police Supervisors / Community Oversight** | Station leadership and accountability stakeholders. | Historical visibility into fast vs. late acknowledgments to evaluate response efficiency and encourage consistent service delivery. |

---

## 4. Proposed Solution & Key Features

ProteQ provides a web platform connecting citizens and local law enforcement through accessible reporting, spatial visualization, transparent status tracking, and response-time accountability.

### Feature 1: Crime Reporting with Anonymous Options (`/report-crime`)
- Citizens can submit reports across categories (*Harassment, Assault, Stalking, Domestic Abuse, Robbery, Theft, Vandalism, Threat, Suspicious Activity, Drug Related, Other*) with incident date, time, location, and narrative details.
- **Location capture:** Supports one-click browser GPS capture with OpenStreetMap Nominatim reverse geocoding (and fallback geocoding for typed addresses) to store latitude/longitude for the heatmap.
- **Evidence upload:** Optional photo/video attachment (`multer`, up to 12 MB).
- **Privacy / Anonymity:** Name and contact number are optional so citizens can report without revealing their identity; only an email address is required to deliver the unique tracking reference and status updates.

### Feature 2: Interactive Crime Heat Map (`/heatmap`, `HeatmapView.jsx`)
- Every report with coordinates (excluding dismissed cases) is plotted on an interactive **Leaflet** + OpenStreetMap map centered on Thohoyandou, Venda, with quick-jump presets to local landmarks and stations.
- Nearby reports within a ~140 m radius are clustered:
  - **Caution (Yellow, `#ffca28`):** 1 reported incident in an area.
  - **Danger (Red, `#ff5252`):** 2 or more clustered incidents in an area, signaling a higher concentration of reported activity.
- Cluster rings, count badges, and popups help residents and officers identify emerging hotspots and avoid high-risk zones.

### Feature 3: Unique Report ID & Status Tracking (`/track-report`)
- Upon submission, the system generates a unique reference ID (format: `CRS-YYYY-XXXXXX`) and emails it to the reporter along with a direct tracking link.
- Citizens can look up their report by ID and view a 4-stage progress tracker and public officer message across statuses:
  - `pending` (**Received**)
  - `acknowledged` (**Acknowledged**)
  - `under_review` (**Under Review**)
  - `in_progress` (**In Progress**)
  - `resolved` (**Resolved**)
  - `dismissed` (**Closed**)
- Email notifications are also triggered when an officer updates a report's status.
- **Planned / Future Enhancement:** Include a scannable **QR code** directly in confirmation emails, and support live responding-officer assignment and estimated time of arrival (ETA) updates on the tracking page.

### Feature 4: Officer Incident Management & Notifications (`/login`, `/admin-dashboard`)
- Authorized officers (or portfolio visitors via **Demo Officer Login**) sign in through the officer portal to access the **Incident Management Feed** (`GET /api/admin/reports`).
- Officers can **Acknowledge**, **Resolve**, or **Dismiss** reports and attach an optional public message visible to the citizen on `/track-report` (`PATCH /api/admin/reports/:id`).
- **Planned / Future Enhancement:** Real-time push/email/SMS alerts dispatched directly to relevant precinct officers the moment a new report is submitted, plus server-backed per-officer authentication and role management.

### Feature 5: Police Response Performance & Accountability Dashboard (`/admin-dashboard`)
- ProteQ enforces a **5-minute acknowledgment SLA**:
  - If an officer acknowledges a report within 5 minutes of submission, the performance score increases (**+1**, counted as **Fast**).
  - If an officer acknowledges after 5 minutes—or if a pending report exceeds 5 minutes without acknowledgment (`applyAutoLatePenalties`)—the performance score decreases (**-1**, counted as **Late**).
- The dashboard summarizes **Total Score**, **Fast**, and **Late** counts alongside a visual performance chart so leadership can track responsiveness over time.

---

## 5. System Architecture & Tech Stack

| Layer | Technology | Hosting / Role |
| --- | --- | --- |
| **Frontend** | React 18, Vite, React Router, Bootstrap 5, Leaflet, Chart.js | Built to `frontend/dist` and served by Express on **Render** |
| **Backend API** | Node.js (v22+), Express, Multer, CORS | Web service hosted on **Render** (`backend/`) |
| **Database** | **Firebase Cloud Firestore** (`firebase-admin` SDK, collection `crime_reports`, with local JSON fallback for offline dev) | Managed NoSQL cloud database |
| **Email Delivery** | **Google Apps Script Web App** (`google-apps-script/Code.gs`) via HTTPS POST | Bypasses cloud outbound SMTP blocks on Render |

### Core API Endpoints
- `GET /api/health` — Service & storage health check.
- `POST /api/reports` — Submit a new crime report (multipart form + optional media) and send tracking email.
- `GET /api/reports/map` — Public non-PII coordinates and types for the live heatmap.
- `GET /api/reports/track/:id` — Public status & message lookup by report reference ID.
- `GET /api/admin/reports` — Authenticated officer list of reports + SLA performance summary.
- `PATCH /api/admin/reports/:id` — Authenticated officer actions (`acknowledge`, `review`, `progress`, `resolve`, `dismiss`).

---

## 6. Success Metrics

- **Accessibility & Adoption:** Number of community crime reports submitted digitally without requiring in-person station visits.
- **Response Efficiency:** Percentage of reports acknowledged within the 5-minute SLA target (Fast vs. Late ratio).
- **Citizen Transparency:** Tracking page lookups and email delivery success rate for confirmation and status-update notifications.
- **Spatial Awareness:** Active geospatial coverage of reports rendered on the community heatmap.

---

## 7. Vision

ProteQ's vision is to contribute to safer South African communities by using technology to bridge the communication gap between citizens and law enforcement. By enabling citizens not only to report incidents—anonymously when needed—but also to track progress and measure response times, **ProteQ turns crime reporting into a transparent, accountable, and community-empowering system.**
