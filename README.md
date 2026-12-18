# Incident & Bug Triage Tracker

A full-stack MERN application for logging production incidents, enforcing resolution documentation, filtering active issues, and linking bugs directly to GitHub issues or pull requests.

## Features

- **Incident CRUD & Triage:** Create, edit, and delete incidents with title, affected service, description, severity (`Low`, `Medium`, `High`, `Critical`), and status (`Open`, `Investigating`, `Resolved`).
- **Resolution Enforcement:** Both frontend and backend validation block marking an incident as `Resolved` unless `resolutionNotes` are provided.
- **Live Summary Metrics:** Tracks total, open, investigating, resolved, and active critical incident counts via a dedicated aggregation endpoint.
- **Debounced Search & Filtering:** Filter by status, severity, and case-insensitive keyword search across title, service, and description.
- **GitHub Issue Mapping:** Links existing GitHub issues/PRs (rendering formatted `#number` badges) or generates a pre-filled **Raise GitHub Issue** link when no URL is attached.
- **Centralized Error Handling:** Express middleware normalizes `404` unknown routes, Mongoose `CastError` (`400`), `ValidationError` (`400`), and malformed JSON payloads into a consistent JSON format.

## Tech Stack

- **Frontend:** React (Vite), Axios, custom CSS
- **Backend:** Node.js, Express, Mongoose, MongoDB Atlas
- **Testing:** Jest, Supertest

## Project Structure

```text
incident-tracker/
├── client/
│   ├── src/
│   │   ├── api/incidentApi.js
│   │   ├── components/
│   │   │   ├── FilterBar.jsx
│   │   │   ├── IncidentForm.jsx
│   │   │   ├── IncidentList.jsx
│   │   │   └── SummaryCards.jsx
│   │   ├── App.jsx
│   │   └── index.css
│   ├── .env.example
│   └── package.json
└── server/
    ├── config/db.js
    ├── controllers/incidentController.js
    ├── middleware/errorHandler.js
    ├── models/Incident.js
    ├── routes/incidentRoutes.js
    ├── tests/
    │   ├── app.test.js
    │   └── Incident.test.js
    ├── app.js
    ├── server.js
    ├── .env.example
    └── package.json
```

## API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | API health check |
| `GET` | `/api/incidents/summary` | Dashboard counts (`total`, `open`, `investigating`, `resolved`, `criticalOpen`) |
| `GET` | `/api/incidents` | List incidents (supports `?status=`, `?severity=`, `?search=`) |
| `GET` | `/api/incidents/:id` | Fetch a single incident by ID |
| `POST` | `/api/incidents` | Create a new incident |
| `PATCH` | `/api/incidents/:id` | Update fields, status, or resolution notes |
| `DELETE` | `/api/incidents/:id` | Delete an incident |

## Local Setup

### Prerequisites
- Node.js (v18+ recommended)
- MongoDB Atlas connection string (or local MongoDB URI)

### 1. Clone the Repository
```bash
git clone [https://github.com/pranav-358/incident-tracker.git](https://github.com/pranav-358/incident-tracker.git)
cd incident-tracker
```

### 2. Configure & Run the Backend
```bash
cd server
npm install
```

Create a `server/.env` file based on `server/.env.example`:
```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
```

Start the backend server:
```bash
npm run dev
```
The API runs on `http://localhost:5000`.

### 3. Configure & Run the Frontend
Open a second terminal from the project root:
```bash
cd client
npm install
```

Create a `client/.env` file based on `client/.env.example`:
```env
VITE_API_BASE_URL=http://localhost:5000/api
```

Start the Vite dev server:
```bash
npm run dev
```
Open `http://localhost:5173` in your browser.

## Running Automated Tests

Express app setup (`server/app.js`) is separated from server startup (`server/server.js`) so tests run cleanly without binding a port or requiring a live MongoDB connection.

```bash
cd server
npm test
```

**Test Coverage (2 suites, 7 passing tests):**
- `tests/Incident.test.js`: Validates Mongoose schema rules, including optional empty `githubUrl` handling and rejecting non-GitHub URLs.
- `tests/app.test.js`: Tests REST endpoints, query filtering, `Resolved`-without-notes `400` enforcement, `CastError` handling, and `404` unknown route middleware using Supertest and mocked model calls.

## AI-Assisted Development Log (CodeZero)

CodeZero was used selectively to scaffold focused modules, followed by manual review, edge-case testing, and integration:

1. **Mongoose Schema (`server/models/Incident.js`):** Generated the incident schema with enum constraints and URL validation; verified that empty optional `githubUrl` strings pass validation while invalid URLs are rejected.
2. **Error Handling Middleware (`server/middleware/errorHandler.js`):** Built centralized `notFound` and `errorHandler` middleware; verified `CastError`, `ValidationError`, malformed JSON, and `404` responses return consistent JSON without leaking stack traces in production.
3. **Frontend API Client (`client/src/api/incidentApi.js`):** Created a centralized Axios instance with a response interceptor; verified backend validation arrays (`errors[]`) surface directly in the UI form and `"All"` filters are omitted from query params.
4. **Automated Backend Tests (`server/tests/Incident.test.js`, `server/tests/app.test.js`):** Separated `app.js` from `server.js` and generated isolated Jest + Supertest suites; configured `npm test` and verified all 7 tests pass offline.
