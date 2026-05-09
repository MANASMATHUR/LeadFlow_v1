# LeadFlow

LeadFlow is a single-screen lead management CRM where sales reps can:

- track leads by status,
- view and log full discussion timelines,
- set follow-up reminders,
- and update lead progress without page reloads.

The app includes basic login authentication and uses a React + TypeScript frontend, an Express + TypeScript backend, and SQLite for persistence.

## Tech Stack

- Frontend: React, TypeScript, Vite, CSS
- Backend: Node.js, Express, TypeScript
- Database: SQLite (`better-sqlite3`)
- Auth: JWT + bcrypt password hashing
- Containerization: Docker + Docker Compose

## Project Structure

- `frontend`: SPA UI with lead list + modal flows
- `backend`: REST API + SQLite schema + seed script
- `.env.example`: required environment variables
- `docker-compose.yml`: local containerized run

## Local Setup

### 1) Prerequisites

- Node.js 20+
- npm 10+

### 2) Configure environment

Create `.env` from `.env.example` at the **repo root** or copy `backend/.env.example` to `backend/.env`.

When you run `npm run dev` inside `backend/`, the server loads **both** the repo-root `.env` and `backend/.env` (if present). `JWT_SECRET` is required and must be at least 12 characters.

Minimum backend env:

- `PORT=4000`
- `DATABASE_PATH=./leadflow.db`
- `JWT_SECRET=<long-random-secret>`
- `FRONTEND_ORIGIN=http://localhost:5173`

Minimum frontend env:

- `VITE_API_BASE_URL=http://localhost:4000`

### 3) Install dependencies

```bash
cd backend && npm install
cd ../frontend && npm install
```

### 4) Seed the database

```bash
cd backend
npm run seed
```

Seeded login credentials:

- Email: `admin@leadflow.local`
- Password: `leadflow123`

### 5) Run the app

Backend:

```bash
cd backend
npm run dev
```

Frontend:

```bash
cd frontend
npm run dev
```

Open `http://localhost:5173`.

## Docker Compose Setup

```bash
docker compose up --build
```

Frontend: `http://localhost:5173`  
Backend API: `http://localhost:4000`

## API Endpoints

All `/leads` routes require `Authorization: Bearer <token>`.

### Auth

- `POST /auth/register`
- `POST /auth/login`

### Leads

- `GET /leads?status=<status>&search=<name>`
- `POST /leads`
- `GET /leads/:id`
- `PATCH /leads/:id`
- `POST /leads/:id/discussions`

## Functional Checklist Mapping

- Lead list displays name, status badge, last note preview, and time-since-last-discussion.
- Status filters supported: All/New/Contacted/Qualified/Proposal Sent/Won/Lost.
- Search by lead name included.
- Today follow-ups are pinned at top section.
- Overdue follow-ups are highlighted in red.
- Clicking a lead opens timeline modal (reverse chronological entries).
- Add discussion with optional follow-up date/time from modal.
- Status updates from modal persist immediately.
- Add new lead modal supports required/optional fields and defaults to New.
- No page reload needed for create/update flows.

## Screenshots / Demo Flow

Capture and include these in your submission package:

1. Lead list with filters and pinned today follow-ups.
2. Open lead timeline modal with status dropdown and discussion history.
3. Add discussion note with follow-up and verify immediate list update.
4. Add new lead modal and saved lead appearing in list.
5. Overdue follow-up highlighted.

## Notes

- SQLite database file is created automatically on backend start/seed.
- Error responses use meaningful messages and standard status codes.
