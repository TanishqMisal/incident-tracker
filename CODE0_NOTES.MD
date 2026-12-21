# CodeZero (Code0) Development Log

Project: **Incident & Downtime Tracker (Mini-StatusPage)**  
Purpose: Tracking 3–5 specific development activities where the CodeZero VS Code extension (`frigga.code0`) was used, what was independently verified, and the final outcome.

---

### Activity 1: Initial Backend Architecture & Code Graph Verification
- **Stage:** Backend Setup (after adding MVC files)
- **Code0 Feature Used:** CodeZero Graph (`Files` view) & Local Repository Indexing
- **How it helped:** Indexed the Express repository locally and visually mapped the file dependency chain (`server.js` → `incidentRoutes.js` → `incidentController.js` → `Incident.js` and `db.js`).
- **What I independently verified:**
  - Confirmed the Graph only picked up tracked source files (and no secrets or `node_modules/`).
  - Verified `.gitignore` excluded `.env` and `node_modules/` before committing CP1 and CP2 to GitHub.
  - Tested `POST /api/incidents` and `GET /api/incidents` live against MongoDB Atlas via PowerShell.
- **Final outcome:** Clean, verified MVC backend baseline connected to MongoDB Atlas and pushed to GitHub.

---

### Activity 2: Planned Mode — Centralized Error Handling, Filters & Stats API
- **Stage:** Step 6 (Backend Hardening)
- **Code0 Feature Used:** CodeZero Chat (`Planned` Mode)
- **How it helped:** Generated a structured plan for `errorHandler.js`, query filtering in `getIncidents`, and the `/api/incidents/stats` endpoint before touching any files.
- **What I independently verified:**
  - Verified `/stats` route was registered before `/:id` in `incidentRoutes.js` to avoid Express route shadowing.
  - Tested `GET /api/incidents/stats`, `?severity=Critical` filtering, and an invalid MongoDB ObjectId (`CastError`) live via PowerShell.### Activity 2: Planned Mode — Centralized Error Handling, Filters & Stats API
- **Stage:** Step 6 (Backend Hardening)
- **Code0 Feature Used:** CodeZero Chat (`Planned` Mode)
- **How it helped:** Generated a structured plan for `errorHandler.js`, query filtering in `getIncidents`, and the `/api/incidents/stats` endpoint before touching any files.
- **What I independently verified:**
  - Verified `/stats` route was registered before `/:id` in `incidentRoutes.js` to avoid Express route shadowing.
  - Tested `GET /api/incidents/stats`, `?severity=Critical` filtering, and an invalid MongoDB ObjectId (`CastError`) live via PowerShell.
- **Final outcome:** Backend now returns clean `400`/`404`/`500` JSON errors and powers dashboard summary stats and filters.
- **Final outcome:** Backend now returns clean `400`/`404`/`500` JSON errors and powers dashboard summary stats and filters.

---

### Activity 3: Feature Mapping — React Dashboard ↔ Express API Flow
- **Stage:** Step 8 (Frontend Integration)
- **Code0 Feature Used:** CodeZero Graph (`Files` view)
- **How it helped:** Visualized the end-to-end dependency flow from the React UI (`App.jsx` → `IncidentModal.jsx` → `incidentApi.js`) to the Express backend (`incidentRoutes.js` → `incidentController.js` → `Incident.js`).
- **What I independently verified:** Verified API base URL configuration via `VITE_API_URL` in `client/.env` and tested live CRUD operations from `http://localhost:5173`.
- **Final outcome:** Full-stack data flow confirmed cleanly across frontend and backend.

---

### Activity 4: Validation & Debugging — Template Literals & Delete Route Fix
- **Stage:** Step 8 (Testing & Bug Fixes)
- **Code0 Feature Used:** Manual DevTools inspection alongside repository structure review
- **How it helped:** Isolated two bugs during live CRUD testing:
  1. `PATCH` and `DELETE` requests hit `/api/incidents/$%7Bid%7D` due to single quotes instead of backticks in `client/src/api/incidentApi.js`.
  2. Verified `DELETE /:id` routing and response handling inside `incidentRoutes.js` and `incidentController.js`.
- **What I independently verified:** Re-tested Create, Update (with timeline notes & `Resolved` status), Filter/Search, and Delete in the browser with `200`/`201` responses in DevTools Network tab.
- **Final outcome:** All CRUD flows and inline validation/error states work reliably end to end.

---

### Activity 5: Git Tree — Final Diff & Pre-Submission Audit
- **Stage:** Step 9 (Before Final Submission)
- **Code0 Feature Used:** CodeZero `Git Tree` tab
- **How it helped:** Reviewed commit history, feature branch integration, and final diffs across `server/` and `client/`.
- **What I independently verified:** Confirmed `.env`, `node_modules/`, and any secrets/API keys are excluded from GitHub, and `.env.example` files are committed for reviewers.
- **Final outcome:** Clean, public GitHub repository ready for assessment review.