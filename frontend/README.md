# FitPath frontend
React + Vite + Chart.js app that talks to the FitPath API. See the main README for the full overview.

## Run it
1. Start PostgreSQL and the backend first (see backend/README.md).
2. `npm install` then `npm run dev`
3. Open http://localhost:5173

If the API is not on http://localhost:4000, copy `.env.example` to `.env` and set `VITE_API_URL`.

## Accounts
- **View demo account** logs in as `demo@fitpath.app` (run `npm run seed` in the backend once)
- **Sign up** creates an empty account

## Scripts
| Command | Purpose |
|---|---|
| `npm run dev` | development server |
| `npm run build` | production build into `dist/` |
| `npm run lint` | ESLint |
| `npm test` | unit and component tests |
| `npm run e2e` | browser test of the whole app (needs the API and app running; first run `npx playwright-core install chromium`) |

## Files
- `src/api.js` every request to the API, including the login token
- `src/utils.js` turns API rows into the 7-day shape the pages use
- `src/App.jsx` pages and layout
