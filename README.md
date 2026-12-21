# Incident & Downtime Tracker (Mini-StatusPage)

A full-stack MERN application for logging, tracking, and resolving service incidents in real time. Built as a clean, status-driven operational dashboard featuring live system health indicators, MTTR (Mean Time to Resolve) analytics, timeline updates, CSV reporting, toast notifications, and auto-refresh polling.

---

## Project Description & Features

This application provides an internal operations and status-page dashboard to monitor service health, track incident lifecycles, and measure resolution speed.

* **Live System Status Banner:** Automatically reflects overall health (`All Systems Operational`, `Partial Service Degradation`, or `Major System Outage`) based on active incidents.
* **Per-Service Health Grid:** Tracks live status (`Operational`, `Degraded`, `Outage`) across 6 core services: API Gateway, Authentication, Database, Payment Service, Frontend, and Other.
* **Incident Lifecycle & Timeline:** Create, update, and resolve incidents with timestamped timeline update notes (`Investigating` → `Identified` → `Monitoring` → `Resolved`).
* **MTTR & Summary Metrics:** Displays total logged, active, critical, resolved counts, and average resolution time (MTTR) calculated from `createdAt` to `resolvedAt`, plus duration badges on resolved incidents.
* **Search & Filtering:** Case-insensitive title search combined with status and severity filters.
* **CSV Export:** One-click client-side export of currently filtered incidents.
* **UX Polish:** Auto-dismissing toast notifications, a custom dark-mode delete confirmation modal, and a 30-second auto-refresh toggle with a "Last updated" timestamp.
* **Centralized Error Handling:** Clean `400`/`404`/`500` JSON responses for Mongoose validation and invalid ObjectId (`CastError`) requests.

---

## Technologies Used & Application Architecture

### Tech Stack
* **Frontend:** React.js (Vite), Tailwind CSS, Axios, Lucide React
* **Backend:** Node.js, Express.js, Mongoose
* **Database:** MongoDB Atlas
* **Developer Tooling:** CodeZero (`frigga.code0`) VS Code Extension + GitHub Copilot CLI

### Architecture Overview
The application follows a decoupled **Client–Server MVC architecture**:

```text
[ React Dashboard (Vite :5173) ]
         │  Axios (VITE_API_URL)
         ▼
[ Express REST API (:5000) ]
  ├── Routes        (incidentRoutes.js)
  ├── Controllers   (incidentController.js)
  ├── Middleware    (errorHandler.js)
  └── Model         (Incident.js via Mongoose)
         │
         ▼
[ MongoDB Atlas (Cloud DB) ]
```
* `/stats` **Route Ordering:** `GET /api/incidents/stats` is registered before `GET /api/incidents/:id` in Express so `"stats"` is never misread as a MongoDB `ObjectId`.
* **State & Polling:** The React dashboard fetches incidents and aggregated stats in parallel via `Promise.all` and optionally polls every 30 seconds.

## Project Structure

```
incident-tracker/
├── client/                  # React (Vite) + Tailwind CSS frontend
│   ├── src/
│   │   ├── api/incidentApi.js
│   │   ├── components/IncidentModal.jsx
│   │   ├── utils/formatters.js
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── .env.example
├── server/                  # Express + MongoDB MVC backend
│   ├── src/
│   │   ├── config/db.js
│   │   ├── controllers/incidentController.js
│   │   ├── middleware/errorHandler.js
│   │   ├── models/Incident.js
│   │   ├── routes/incidentRoutes.js
│   │   └── server.js
│   └── .env.example
├── CODE0_NOTES.md           # Detailed CodeZero usage log
└── README.md
```

## API Endpoints

| Method| Endpoint             | Description      |
|-------|----------------------|------------------|
| `GET`   | `/`                    | API health check |
| `GET`   | `/api/incidents`       | List incidents(supports `?search-`,`?status=`,`?severity=`,`?service`)     |
| `GET`   | `/api/incidents/stats` | Returns Summary counts, MTTR(`avgResolutionMinutet`),and per-service health|
| `GET`   | `/api/incidents/:id`   | Fetch as single incident with its update timeline|
| `POST`  | `/api/incidents`       | Create a new incident|
| `PATCH` | `/api/incidents/:id`   | Update status/severerity and append a timeline note|
| `DELETE`| `/api/incidents/:id`   | Permanenlty delete an incident

## Installation & Execution Instructions
### Prerequisites
* Node.js(v18+ recommended)
* MongoDB Atlas connection URI(with IP access configured)

## 1. Clone the repository
```
git clone https://github.com/TanishqMisal/incident-tracker.git
cd incidents-tracker
```

## 2. Backend Setup(`server/`)
```
cd server
npm install
```
Copy `.env.example` to `.env` and add your MongoDB Atlas URI:

```
PORT=5000
MONGO_URI=yourMongo_atlas_connection_string
```
Start the backend server:
```
npm run dev
```
## 3. Frontend Setup(`client/`)
Open a new terminal:
```
cd client
npm install
```
Copy `.env.example` to `.env`:

```
VITE_API_URI=http://localhost:5000/api/incidents
```
Start the frontend dev server:
```
npm run dev
```
Open `http://localhost:5173` in your browser.

## Screenshots

* Dashbaord Overview:

![image alt](https://github.com/TanishqMisal/incident-tracker/blob/01edb5e97f8ddd0c58bd76a91a8f9470890c2155/img1.png)

![image_alt](https://github.com/TanishqMisal/incident-tracker/blob/ad2df87744bacd49ea14d818286319265d57d42d/new_image2.png)

## Tesing & Known Limitations
### Testing Performed
All core flows were verified manually end to end via the browser (`http://localhost:5173`), Chrome DevTools (Network & Console), and direct `GET` API checks (`http://localhost:5000`):

* **CRUD Lifecycle:** Verified creating incidents, updating status/severity with timeline notes (auto-setting `resolvedAt` on `Resolved`), and permanently deleting incidents via the custom confirmation modal.
* **Filtering & Search:** Verified title search combined with `status` and `severity` dropdown filters.
* **Metrics & Export:** Verified the live System Status Banner, Per-Service Health Grid, MTTR calculation, and CSV file download.
* **Error Handling:** Confirmed inline form validation for blank/short fields, 400 JSON responses for invalid ObjectIds (`/api/incidents/invalid-id-123`), and a graceful error banner when the backend server is offline.

## Known Limitations
* **No Authentication / RBAC:** Anyone with access to the dashboard can create, modify, or delete incidents (intended as an internal demo/assessment MVP).
* **Polling vs. WebSockets:** Auto-refresh uses 30-second HTTP polling rather than real-time WebSockets (`Socket.io`).
* **Local Deployment:** Configured to run locally against MongoDB Atlas; no automated Jest/Supertest suite or CI/CD pipeline is included yet.
* **Single Timezone / Static Service List:** The 6 monitored services are predefined rather than dynamically managed from a database collection.

## CodeZero Usage Experience
I used the CodeZero (`frigga.code0`) VS Code extension (with GitHub Copilot CLI) across 5 specific development activities. See `CODE0_NOTES.md` for the complete log.

1. **Repository Indexing & Backend Graph Verification (`Files view`):** Mapped the Express MVC dependency chain (`server.js` → `incidentRoutes.js` → `incidentController.js` → `Incident.js` and `db.js`) after initial setup.
2. **Planned Mode — Backend Hardening (`errorHandler.js`, Filters &` /stats` API):** Generated a plan on a separate feature branch before editing files to add centralized `ValidationError`/`CastError` handling, dynamic query filters, and the `/api/incidents/stats` endpoint. Independently verified route ordering (`/stats` before `/:id`) and resolved a MongoDB Atlas IP whitelist error.
3. **Full-Stack Feature Mapping (`Files` view):** Traced the end-to-end flow from React (`App.jsx`, `IncidentModal.jsx`, `incidentApi.js`) to the Express API and MongoDB model.
4. **Debugging & Live Validation Support:** Used DevTools alongside the repo structure to catch and fix URL-encoded template literal bugs (`$%7Bid%7D` caused by single quotes instead of backticks in `incidentApi.js`), verify `DELETE /:id` routing, and resolve a missing `formatDuration` named export in `formatters.js`.
5. **Planned Mode — Frontend UX Polish & Git Tree Audit:** Added auto-dismissing toast notifications, a custom dark-mode delete confirmation modal, and a 30-second auto-refresh toggle on a dedicated Code0 feature branch (`code0/...`), then reviewed final diffs in the Git Tree tab to confirm no .env files or secrets were committed before merging into `main`.
