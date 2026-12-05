# Deploying FitPath

The repository includes `render.yaml`, a Render Blueprint that creates the database, the API and the website together. The same steps work on other hosts: you need a PostgreSQL database, a place to run the API, and a place to serve the built frontend.

**Important:** this setup was written and checked on a local machine. It has not been run on Render yet, so expect to adjust names or plan settings the first time and check Render's current free-plan terms.

## 1. Put the code on GitHub
Run these in the project folder (the one containing `frontend` and `backend`):
```
git init
git add .
git commit -m "FitPath"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/fitpath.git
git push -u origin main
```
Create the empty repository `fitpath` on github.com first. The `.gitignore` keeps `node_modules` and `.env` (your passwords) out of GitHub. Check that no `.env` file appears on the repository page.

After the push, open the **Actions** tab. The CI workflow should run and show green ticks for Backend and Frontend. To make it required, go to Settings, Branches, and add a rule for `main` that requires the CI checks to pass before merging.

## 2. Create everything on Render
1. Sign in at render.com with GitHub.
2. Choose **New**, then **Blueprint**, pick your `fitpath` repository, and continue. Render reads `render.yaml` and shows a database (`fitpath-db`), an API (`fitpath-api`) and a website (`fitpath-web`).
3. It asks for two values it cannot know yet: `CLIENT_URL` (on the API) and `VITE_API_URL` (on the website). Type a temporary value such as `https://example.com` for both, then apply.
4. Wait for the first deploy. When it finishes, open each service and copy its URL, for example `https://fitpath-api.onrender.com` and `https://fitpath-web.onrender.com`.
5. Update the two values:
   - On **fitpath-api**, Environment: set `CLIENT_URL` to the website URL (no slash at the end).
   - On **fitpath-web**, Environment: set `VITE_API_URL` to the API URL (no slash at the end).
6. Redeploy both services (Manual Deploy). The website must be rebuilt because the API address is baked into it at build time.

The API creates the database tables itself on every start (`npm run migrate`), so there is no extra database step.

## 3. Check that it works
1. Open `https://YOUR-API.onrender.com/api/health`. You should see `{"ok":true}`.
2. Open the website, click **Sign up**, create an account and log a workout.
3. Log out, log in again, and check the workout is still there.

## 4. Optional: demo account on the hosted database
From your computer, in `backend/`, using the **External Database URL** from the database page on Render (PowerShell):
```
$env:DATABASE_URL="PASTE-THE-EXTERNAL-URL"
$env:DATABASE_SSL="true"
npm run seed
```
This creates `demo@fitpath.app` / `demo1234` with a week of sample data. The sample dates follow the date on the computer you run it on.

## Settings reference
| Variable | Where | Meaning |
|---|---|---|
| `DATABASE_URL` | API | connection string, filled in automatically by the blueprint |
| `DATABASE_SSL` | API | set to `true` if your database requires SSL (common for external connections and some hosts) |
| `JWT_SECRET` | API | secret used to sign login tokens, generated automatically |
| `CLIENT_URL` | API | the website address allowed to call the API (several, separated by commas, are allowed) |
| `VITE_API_URL` | website | the API address |

## If something goes wrong
- **"Cannot reach the server" on the website:** `VITE_API_URL` is wrong, was changed without redeploying the website, or the API is still starting. Free services go to sleep when idle and the first request can take a minute.
- **Browser console shows a CORS error:** `CLIENT_URL` on the API does not exactly match the website address (check `https`, and no slash at the end).
- **API logs say it cannot connect to the database, or mention SSL:** set `DATABASE_SSL=true` on the API.
- **API stops with "Missing JWT_SECRET or DATABASE_URL":** the variable is missing in the Environment tab.
- **Using Railway, Neon or another host:** create a PostgreSQL database there, set `DATABASE_URL`, `JWT_SECRET`, `CLIENT_URL` and (usually) `DATABASE_SSL=true` on the API, run `npm start` as the start command, and build the frontend with `npm run build` and the `VITE_API_URL` variable set.
