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
  - Tested `GET /api/incidents/stats`, `?severity=Critical` filtering, and an invalid MongoDB ObjectId (`CastError`) live via PowerShell.
- **Final outcome:** Backend now returns clean `400`/`404`/`500` JSON errors and powers dashboard summary stats and filters.

---

### Activity 3: Feature Mapping — React Dashboard ↔ Express API Flow
- **Stage:** Step 7 (Frontend Integration)
- **Code0 Feature Used:** *(To be filled in Step 7 — Feature Mapping / Graph)*
- **How it helped:** 
- **What I independently verified:** 
- **Final outcome:** 

---

### Activity 4: Normal Mode / Chat — Validation & Edge-Case Review
- **Stage:** Step 8 (Testing & Bug Fixes)
- **Code0 Feature Used:** *(To be filled in Step 8 — Chat / Normal Mode)*
- **How it helped:** 
- **What I independently verified:** 
- **Final outcome:** 

---

### Activity 5: Git Tree — Final Diff & Pre-Submission Audit
- **Stage:** Step 9 (Before Final Push)
- **Code0 Feature Used:** *(To be filled in Step 9 — Git Tree)*
- **How it helped:** 
- **What I independently verified:** 
- **Final outcome:**