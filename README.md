# LeadFlow

Single-screen lead management for sales teams: track status, log discussions, and manage follow-ups in one place. The UI is a React single-page app; the API is a stateless Node server backed by SQLite. Authentication is optional for local demos but included for a realistic flow.

## Features

- Lead list with status badges, last note preview, and relative time since the last discussion
- Status filters (New, Contacted, Qualified, Proposal Sent, Won, Lost) and optional name search
- “Today’s follow-ups” section pinned above the main list; overdue follow-ups visually emphasized
- Modal timeline per lead (newest discussions first), inline status changes, and “add discussion” with optional follow-up date and time
- “Add new lead” modal (required name; optional company and phone; default status New)

## Architecture

### System overview

Local development:

```mermaid
flowchart LR
  subgraph browser [Browser]
    SPA[React SPA]
  end
  subgraph dev [Developer machine]
    Vite[Vite dev server]
    API[Express API]
    DB[(SQLite)]
  end
  SPA -->|same origin or proxied| Vite
  SPA -->|REST JSON| API
  API --> DB
```

Typical production split (static frontend + hosted API):

```mermaid
flowchart LR
  subgraph users [Users]
    Browser[Browser]
  end
  subgraph hosting [Hosting]
    CDN[Vercel static assets]
    Node[Node host e.g. Render]
    FS[(SQLite file on disk)]
  end
  Browser -->|HTTPS GET assets| CDN
  Browser -->|HTTPS REST API| Node
  Node --> FS
```

### Authentication and leads request flow

```mermaid
sequenceDiagram
  participant U as User
  participant F as Frontend
  participant A as API
  participant D as SQLite

  U->>F: Submit login
  F->>A: POST /auth/login
  A->>D: Verify user
  A-->>F: JWT
  F->>A: GET /leads Bearer JWT
  A->>D: Query leads
  A-->>F: Lead summaries
```

### Data model

```mermaid
erDiagram
  leads ||--o{ discussions : has

  leads {
    int id PK
    string name
    string company
    string phone
    string status
    string follow_up_at
    string created_at
    string updated_at
  }

  discussions {
    int id PK
    int lead_id FK
    string note
    string follow_up_at
    string created_at
  }
```

The `users` table supports login only; there is no foreign key from `leads` to `users`. All authenticated clients share the same lead list for this assessment build.

### Frontend layout

```mermaid
flowchart TB
  subgraph pages [Single shell]
    Header[Header and logout]
    Filters[Status filters and search]
    Pin[Today follow-ups list]
    List[All leads list]
  end
  subgraph modals [Modals]
    Add[Add lead modal]
    TL[Lead timeline modal]
  end
  Header --> Filters
  Filters --> Pin
  Pin --> List
  List --> TL
  Header --> Add
```

## Tech stack

| Layer        | Technology                                      |
| ------------ | ----------------------------------------------- |
| UI           | React 19, TypeScript, Vite 8, CSS               |
| API          | Express 5, TypeScript, Zod validation           |
| Persistence  | SQLite via better-sqlite3                       |
| Auth         | JWT access tokens; bcrypt password hashing      |
| Containers   | Docker and Docker Compose                       |

## Repository layout

| Path              | Role                                              |
| ----------------- | ------------------------------------------------- |
| `frontend/`       | Vite React SPA                                    |
| `backend/`        | Express API, schema bootstrap, seed script        |
| `.env.example`    | Template for required environment variables       |
| `docker-compose.yml` | Runs frontend and backend together locally   |
| `frontend/vercel.json` | Static SPA hints for Vercel deployments      |

## Prerequisites

- Node.js 20 or newer
- npm 10 or newer

## Environment variables

Copy `.env.example` to `.env` at the repository root, or copy `backend/.env.example` to `backend/.env`.

When you run the API from `backend/`, both the repo-root `.env` and `backend/.env` are loaded (repo root first, then backend). `DATABASE_PATH` is resolved relative to the `backend/` directory.

### Backend

| Variable           | Required | Description |
| ------------------ | -------- | ----------- |
| `PORT`             | No       | Listen port (default `4000`; Render injects `PORT`) |
| `DATABASE_PATH`    | No       | SQLite file path relative to `backend/` (default `./leadflow.db`) |
| `JWT_SECRET`       | Yes      | Signing secret, minimum 12 characters |
| `FRONTEND_ORIGIN`  | No       | CORS origin for the browser app (e.g. `http://localhost:5173` or your Vercel URL) |

### Frontend (Vite)

| Variable              | Required in production | Description |
| --------------------- | ---------------------- | ----------- |
| `VITE_API_BASE_URL`   | Yes for hosted UI      | Full base URL of the API, no trailing slash (e.g. `https://api.example.com`). In local dev, the app falls back to `http://localhost:4000` when unset. |

## Local setup

### 1. Install dependencies

```bash
cd backend && npm install
cd ../frontend && npm install
```

### 2. Configure environment

Ensure `JWT_SECRET` and other variables are set as in the table above. For a quick start, create `.env` from `.env.example` and replace placeholder values.

### 3. Seed the database (optional locally)

`npm run seed` wipes and reloads **all** demo data. On first start, the API also **bootstraps** an empty database: it creates the default admin user and five leads if `users` or `leads` are empty. That helps hosted deployments (for example Render) where you cannot easily run the CLI seed.

```bash
cd backend
npm run seed
```

Default seeded credentials (adjust if you change the seed script):

- Email: `admin@leadflow.local`
- Password: `leadflow123`

### 4. Run the API

```bash
cd backend
npm run dev
```

Health check: `GET http://localhost:4000/health` should return JSON indicating the service is up.

### 5. Run the frontend

```bash
cd frontend
npm run dev
```

Open `http://localhost:5173` in the browser.

## Docker Compose

From the repository root:

```bash
docker compose up --build
```

- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:4000`

Set secrets and URLs in line with the environment variable section when running in containers.


## API reference

Authenticated routes expect `Authorization: Bearer <token>` except where noted.

### Authentication

| Method | Path              | Description        |
| ------ | ----------------- | ------------------ |
| POST   | `/auth/register`  | Create a user      |
| POST   | `/auth/login`     | Return JWT and user |

### Leads

| Method | Path                        | Description |
| ------ | --------------------------- | ----------- |
| GET    | `/leads`                    | List leads; optional `status`, `search` query params |
| POST   | `/leads`                    | Create lead |
| GET    | `/leads/:id`                | Lead detail with discussions |
| PATCH  | `/leads/:id`                | Update status and/or follow-up |
| POST   | `/leads/:id/discussions`    | Append discussion; may set follow-up |

Typical success status codes: `200`, `201`; client or missing resource errors: `400`, `401`, `404`, `409`; server errors: `500`.

