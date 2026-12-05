# FitPath backend
Node.js + Express REST API with PostgreSQL, JWT login and bcrypt-hashed passwords. See the main README for the full overview, endpoint list and ER diagram.

## Run it
1. Create a database (for example `fitpath`) in PostgreSQL.
2. Copy `.env.example` to `.env` and set `DATABASE_URL` and `JWT_SECRET`.
3. `npm install`
4. `npm run migrate` creates the tables (safe to run again)
5. `npm run seed` creates the demo account `demo@fitpath.app` / `demo1234` (optional)
6. `npm run dev` starts the API on http://localhost:4000

## Scripts
| Command | Purpose |
|---|---|
| `npm run dev` | start with auto-restart |
| `npm start` | start normally (used when deployed) |
| `npm run migrate` | create the tables from `schema.sql` |
| `npm run seed` | create or reset the demo account |
| `npm run lint` | ESLint |
| `npm test` | API tests (set `DATABASE_URL` to a test database with the tables created first) |

## Files
- `src/app.js` all routes; `src/server.js` starts the server; `src/db.js` database connection
- `schema.sql` tables; `tests/api.test.js` API tests
