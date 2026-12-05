# FitPath

FitPath is a fitness tracker. Users create an account and log workouts, meals, water and sleep. A dashboard shows their progress against daily goals, with weekly charts.

## How it fits together

```mermaid
flowchart LR
  A["React app<br/>(browser)"] -- "HTTPS + JWT token" --> B["Express REST API<br/>(Node.js)"]
  B -- SQL --> C[("PostgreSQL")]
```

| Part | Technology |
|---|---|
| Frontend | React 18, Vite, Chart.js (responsive, light and dark mode) |
| Backend | Node.js, Express, REST API |
| Database | PostgreSQL |
| Security | bcrypt password hashing, JWT sessions (7 days), every query filtered by the logged-in user |
| Quality | ESLint, Vitest, Node test runner, Playwright browser test, GitHub Actions |
| Hosting | Render (see `render.yaml`) |

## Features
- Register, log in and log out securely
- Profile with bio, age, height, weight and BMI, plus editable daily goals
- Workout, nutrition (calories and macros), water and sleep tracking
- Dashboard with progress rings and weekly charts
- Works on desktop, tablet and phone

## Project layout
```
frontend/   React app          (see frontend/README.md)
backend/    Express API        (see backend/README.md)
docs/       DEPLOYMENT.md, TEST_REPORT.md
.github/    CI workflow (lint + tests + build on every pull request)
render.yaml Deployment blueprint
```

## Run it on your computer
You need Node.js 20 or newer and PostgreSQL.

1. **Database.** Create a database called `fitpath` (pgAdmin: right-click Databases, Create, Database).
2. **Backend.** In `backend/`: copy `.env.example` to `.env` and set `DATABASE_URL` (your Postgres password) and `JWT_SECRET` (any long random text). Then:
   ```
   npm install
   npm run migrate      # creates the tables
   npm run seed         # creates the demo account (optional)
   npm run dev          # API on http://localhost:4000
   ```
3. **Frontend.** In `frontend/`, in a second terminal:
   ```
   npm install
   npm run dev          # app on http://localhost:5173
   ```
4. Open http://localhost:5173. Click **View demo account** (sample data) or **Sign up** (empty account).

Demo login: `demo@fitpath.app` / `demo1234`. Run `npm run seed` again any time to reset it.

## Tests and checks
| Where | Command | What it does |
|---|---|---|
| backend | `npm run lint` | code style and common mistakes |
| backend | `npm test` | 21 API tests (needs `DATABASE_URL` pointing at a test database with the tables created) |
| frontend | `npm run lint` | code style and common mistakes |
| frontend | `npm test` | 25 unit and component tests |
| frontend | `npm run e2e` | real browser through the whole app, including phone widths (needs the app and API running, see `frontend/e2e/flow.mjs`) |

GitHub Actions runs the lint, tests and build for both parts on every pull request (`.github/workflows/ci.yml`). Details and results: [docs/TEST_REPORT.md](docs/TEST_REPORT.md).

## Deploy
Step by step in [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).

## API
All routes except register, login and health need the header `Authorization: Bearer <token>`.

| Method | Path | Purpose |
|---|---|---|
| GET | /api/health | is the API running |
| POST | /api/auth/register | `{name, email, password}` returns token and user |
| POST | /api/auth/login | `{email, password}` returns token and user |
| GET, PUT | /api/me | profile: name, bio, age, height_cm, weight_kg |
| GET, PUT | /api/goals | calories, water_ml, sleep_hours, weekly_active_min |
| GET, POST | /api/workouts | `{activity, minutes, calories}` |
| GET, POST | /api/meals | `{name, calories, protein_g, carbs_g, fat_g}` |
| GET, POST | /api/water | `{amount_ml}` |
| DELETE | /api/workouts/:id, /api/meals/:id, /api/water/:id | remove an entry |
| GET, PUT | /api/sleep | PUT `{hours}` saves a day (one entry per day) |
| GET | /api/dashboard | today's calories, water and sleep, plus the week's active minutes |

Lists take `?days=7` (up to 90). Reads take `today=YYYY-MM-DD` and writes take `date` (optional) so "today" is the user's own date, not the server's. Errors are JSON: `{"error": "message"}`.

## Database
```mermaid
erDiagram
  users ||--|| profiles : has
  users ||--|| goals : has
  users ||--o{ workouts : logs
  users ||--o{ meals : logs
  users ||--o{ water_logs : logs
  users ||--o{ sleep_logs : logs
  users { int id PK
    string name
    string email UK
    string password_hash }
  profiles { int user_id PK,FK
    string bio
    int age
    float height_cm
    float weight_kg }
  goals { int user_id PK,FK
    int calories
    int water_ml
    float sleep_hours
    int weekly_active_min }
  workouts { int id PK
    int user_id FK
    string activity
    int minutes
    int calories
    date logged_on }
  meals { int id PK
    int user_id FK
    string name
    int calories
    float protein_g
    float carbs_g
    float fat_g
    date logged_on }
  water_logs { int id PK
    int user_id FK
    int amount_ml
    date logged_on }
  sleep_logs { int id PK
    int user_id FK
    float hours
    date logged_on }
```
Deleting a user deletes all of their data. Database rules reject impossible values (for example, workout minutes must be above 0, sleep must be 0 to 24 hours).

## Known limits and future work
- Not built yet: reminders and notifications, personalized recommendations, password reset, email verification.
- Login has no rate limiting yet, so a hosted version should add it before real users.
- The token lasts 7 days with no refresh. When it expires the user logs in again.
- Free hosting plans can be slow on the first request after a quiet period.

## Sprints
| Sprint | Work |
|---|---|
| 1 | Requirements, scope and MVP, UI/UX design, clickable prototype, React frontend |
| 2 | Database design, Express API, secure registration and login |
| 3 | Frontend connected to the API; real data end to end |
| 4 | Automated tests, GitHub checks, mobile layout checks, deployment setup, documentation |
