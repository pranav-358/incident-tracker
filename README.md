# Incident & Bug Triage Tracker

A full-stack MERN application that helps engineering teams log production incidents, prevent duplicate bug reports, enforce root-cause documentation before resolution, and turn resolved bugs into a searchable **Fix Knowledge Base** mapped to GitHub issues and pull requests.

## Problem Statement

When production bugs happen, engineers often track them in scattered chat threads or personal notes. Months later, when the same service fails again, another teammate wastes hours debugging an already-solved problem.

**Incident & Bug Triage Tracker** solves this by combining three workflows in one shared workspace:
1. **Live Triage & System Health:** Surface active critical risk and recurring failing services immediately.
2. **Proactive Duplicate Prevention:** Warn engineers of matching past incidents and verified fixes *while* they are typing a new report.
3. **Institutional Fix Memory:** Block closing any incident without root-cause resolution notes, automatically publishing every resolved bug to a searchable team playbook.

## Key Features

- **Multi-View Engineering Workspace:** Sidebar navigation across **Overview**, **Incident Queue**, and **Fix Knowledge Base**.
- **System Health Analytics:** Live summary KPIs (`total`, `open`, `investigating`, `resolved`, `criticalOpen`), severity distribution bars, top affected services, and an urgent alert feed.
- **Live Similar-Incident Detector:** Matches typed keywords and affected service names against existing incidents inside the report modal, prioritizing resolved fixes to prevent duplicate triage.
- **Strict Resolution Enforcement:** Both client-side and server-side validation reject marking an incident as `Resolved` unless `resolutionNotes` are documented.
- **GitHub Issue & PR Mapping:** Displays formatted `#number` badges for linked GitHub issues/PRs and generates one-click pre-filled GitHub New Issue URLs when no link is attached.
- **Debounced Server-Side Filtering:** Filter the triage queue by status, severity, and regex-safe keyword search across title, service, and description.
- **Centralized Error Handling:** Express middleware normalizes `404` routes, Mongoose `CastError` (`400`), `ValidationError` (`400`), and malformed JSON payloads into one consistent JSON contract.

## Screenshots

### System Health Overview
![System Health Overview](docs/screenshots/overview.png)

### Incident Triage Queue & Detail Drawer
![Incident Queue and Detail Drawer](docs/screenshots/queue-drawer.png)

### Fix Knowledge Base (Resolved Playbooks)
![Fix Knowledge Base](docs/screenshots/knowledge-base.png)




## Tech Stack

- **Frontend:** React 19 (Vite), Axios, custom responsive CSS
- **Backend:** Node.js, Express.js, Mongoose
- **Database:** MongoDB Atlas
- **Testing:** Jest, Supertest
- **AI Development Tool:** Code0 VS Code Extension (`frigga.code0`)

## Application Architecture

```text
┌──────────────────────────────┐        HTTP / JSON         ┌────────────────────────────────────┐
│        React Frontend        │ ─────────────────────────► │        Express.js REST API         │
│  (Vite + Centralized Axios)  │ ◄───────────────────────── │                                    │
│                              │                            │  routes/incidentRoutes.js          │
│  • Sidebar Workspace         │                            │        │                           │
│  • OverviewView              │                            │  controllers/incidentController.js │
│  • IncidentList & Drawer     │                            │        │                           │
│  • KnowledgeBaseView         │                            │  middleware/errorHandler.js        │
│  • IncidentForm (Detector)   │                            │        │                           │
└──────────────────────────────┘                            │  models/Incident.js (Mongoose)     │
                                                            └──────────────────┬─────────────────┘
                                                                               │
                                                                               ▼
                                                            ┌────────────────────────────────────┐
                                                            │           MongoDB Atlas            │
                                                            └────────────────────────────────────┘
```

### Project Structure

```text
incident-tracker/
├── client/
│   ├── src/
│   │   ├── api/
│   │   │   └── incidentApi.js          # Centralized Axios instance + error interceptor
│   │   ├── components/
│   │   │   ├── FilterBar.jsx           # Controlled search, status, and severity filters
│   │   │   ├── IncidentDetailDrawer.jsx# Slide-over inspector with GitHub links & actions
│   │   │   ├── IncidentForm.jsx        # Modal create/edit form + live duplicate detector
│   │   │   ├── IncidentList.jsx        # Triage cards with severity accents & quick actions
│   │   │   ├── KnowledgeBaseView.jsx   # Searchable playbook of resolved fixes + Copy Fix
│   │   │   ├── OverviewView.jsx        # KPI cards, severity & service breakdown panels
│   │   │   ├── Sidebar.jsx             # Workspace navigation with live badge counts
│   │   │   └── SummaryCards.jsx        # Dashboard metric cards
│   │   ├── App.jsx                     # Workspace state coordination & debounced queries
│   │   └── index.css                   # Responsive light-theme design system
│   ├── .env.example
│   └── package.json
├── server/
│   ├── config/
│   │   └── db.js                       # MongoDB Atlas connection helper
│   ├── controllers/
│   │   └── incidentController.js       # CRUD, regex-safe search, summary & business rules
│   ├── middleware/
│   │   └── errorHandler.js             # Centralized 404, CastError & ValidationError handler
│   ├── models/
│   │   └── Incident.js                 # Mongoose schema with enum & GitHub URL validation
│   ├── routes/
│   │   └── incidentRoutes.js           # REST route bindings (/summary before /:id)
│   ├── tests/
│   │   ├── app.test.js                 # Supertest route, filter & middleware tests
│   │   └── Incident.test.js            # Mongoose schema validation tests
│   ├── app.js                          # Express app configuration (exported for tests)
│   ├── server.js                       # Env loader, DB connection & HTTP listener
│   ├── .env.example
│   └── package.json
└── docs/
    └── screenshots/                    # Application screenshots for documentation
```

## API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | API health check |
| `GET` | `/api/incidents/summary` | Aggregate counts (`total`, `open`, `investigating`, `resolved`, `criticalOpen`) |
| `GET` | `/api/incidents` | List incidents with optional `?status=`, `?severity=`, and `?search=` filters |
| `GET` | `/api/incidents/:id` | Retrieve a single incident by MongoDB ObjectId |
| `POST` | `/api/incidents` | Create an incident (blocks `Resolved` status without `resolutionNotes`) |
| `PATCH` | `/api/incidents/:id` | Update incident fields, status, or resolution notes with full schema validation |
| `DELETE` | `/api/incidents/:id` | Delete an incident by ID |

## Setup & Installation

### Prerequisites
- Node.js (v18+ recommended)
- MongoDB Atlas connection string (or local MongoDB instance)

### 1. Clone the Repository
```bash
git clone [https://github.com/pranav-358/incident-tracker.git](https://github.com/pranav-358/incident-tracker.git)
cd incident-tracker
```

### 2. Install & Configure the Backend
```bash
cd server
npm install
```

Create a `server/.env` file using `server/.env.example`:
```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
```

### 3. Install & Configure the Frontend
In a second terminal from the project root:
```bash
cd client
npm install
```

Create a `client/.env` file using `client/.env.example`:
```env
VITE_API_BASE_URL=http://localhost:5000/api
```

## Running the Application

Start both servers in separate terminals:

**Terminal 1 — Backend API (`http://localhost:5000`):**
```bash
cd server
npm run dev
```

**Terminal 2 — React Frontend (`http://localhost:5173`):**
```bash
cd client
npm run dev
```

Open `http://localhost:5173` in your browser.

## Running Automated Tests

Express setup (`server/app.js`) is separated from server startup (`server/server.js`) so tests run cleanly without binding a port or connecting to a live MongoDB cluster.

```bash
cd server
npm test
```

**Verified Test Output:** `2 passed` test suites, `7 passed` tests covering:
- Mongoose schema validation for optional empty `githubUrl` strings and invalid URL rejection (`tests/Incident.test.js`).
- REST endpoint responses, query filtering, `400` rejection of `Resolved` incidents missing `resolutionNotes`, Mongoose `CastError` normalization, and `404` unknown route handling (`tests/app.test.js`).

## AI Development Experience (Code0)

The **Code0 VS Code Extension (`frigga.code0`)** was used selectively to scaffold focused modules, middleware, and automated tests. Every generated snippet was reviewed, tested locally against edge cases, and adjusted where needed before merging into `main`.

### Specific Development Tasks Using Code0

1. **Mongoose Incident Schema (`server/models/Incident.js`)**
   - **How Code0 helped:** Generated the base `incidentSchema` with field length constraints, `severity`/`status` enums, timestamps, and a custom GitHub URL validator.
   - **What I independently verified:** Tested both empty optional `githubUrl` values and non-GitHub URLs to confirm optional empty strings are allowed while malformed URLs fail validation cleanly.
   - **Final outcome:** A strict, self-documenting schema that enforces data integrity on both creation and updates (`save()`).

2. **Centralized Error Handling Middleware (`server/middleware/errorHandler.js`)**
   - **How Code0 helped:** Scaffolded `notFound` and `errorHandler` Express middleware to catch unknown routes and translate Mongoose `CastError` and `ValidationError` exceptions.
   - **What I independently verified:** Tested invalid ObjectIds, missing required fields, malformed JSON payloads, and non-existent endpoints (`/api/does-not-exist`) via PowerShell and Chrome, and ensured stack traces are suppressed when `NODE_ENV === "production"`.
   - **Final outcome:** Every backend error returns a predictable `{ success: false, message, errors? }` JSON shape without duplicating `try/catch` formatting in controllers.

3. **Centralized Axios API Client (`client/src/api/incidentApi.js`)**
   - **How Code0 helped:** Created a single Axios instance configured with `import.meta.env.VITE_API_BASE_URL` and a response interceptor to normalize API responses and error messages.
   - **What I independently verified:** Verified that backend `ValidationError` arrays (`errors[]`) surface verbatim inside the React modal form, localhost fallback works when `.env` is absent, and default `"All"` filter values are stripped before sending query parameters.
   - **Final outcome:** UI components stay free of raw HTTP boilerplate and display clear, actionable validation feedback.

4. **Automated Backend Test Suite (`server/tests/Incident.test.js` & `server/tests/app.test.js`)**
   - **How Code0 helped:** Generated isolated Jest and Supertest suites for the `Incident` schema and Express routes after separating `server/app.js` from `server/server.js`.
   - **What I independently verified:** Configured `"test": "jest"` in `server/package.json`, inspected each test case with `npm test -- --verbose`, and confirmed all 7 tests pass offline without touching MongoDB Atlas.
   - **Final outcome:** Repeatable, zero-setup verification that evaluators can execute immediately with `npm test`.

## Known Limitations & Future Improvements

- **Authentication & Employee Attribution:** User login/RBAC was intentionally deferred for this MVP so evaluators can test the complete triage workflow without account friction. In production, this would integrate company SSO/JWT to auto-track `reportedBy`, `assignedTo`, and role-based delete permissions.
- **Real-Time Multi-User Sync:** Updates refresh on action or reload rather than pushing live over WebSockets (`Socket.IO`).
- **Client-Side Similarity Matching:** The live similar-incident detector matches against fetched incidents in memory; at larger scale (thousands of records), this should move to a MongoDB Atlas text/vector search endpoint with pagination.
- **Frontend Automated Tests:** Automated test coverage currently focuses on backend schema, middleware, and API contracts; adding React Testing Library component tests is the next planned step.
