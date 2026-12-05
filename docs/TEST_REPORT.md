# FitPath test report (Sprint 4)

All results below were produced by running the commands in this repository on a clean copy of the code, using a real PostgreSQL database.

## Summary
| Area | Tests | Result |
|---|---|---|
| Backend API (`npm test`) | 21 | all passed |
| Frontend unit and component tests (`npm test`) | 25 | all passed |
| Browser end-to-end (`npm run e2e`) | 19 checks | all passed |
| Lint, backend and frontend | - | no errors or warnings |
| Frontend production build | - | succeeds |
| GitHub CI steps run locally on a fresh copy (`npm ci`, lint, migrate, tests, build) | - | all passed |

## What the backend tests cover
- Registration: success, duplicate email (any letter case), missing name, bad email, short password
- Passwords are stored as bcrypt hashes and never returned by the API
- Login: correct password, wrong password and unknown email (same error for both, so emails cannot be guessed)
- Protected routes reject missing, invalid and tampered tokens
- Profile and goals: read, update, defaults, impossible values (age 500, goals of 0 or below)
- Workouts, meals, water, sleep: add, list, delete, missing and invalid input, one sleep entry per day
- Dashboard totals match the logged entries
- One user cannot see or delete another user's data
- The user's own date is used for "today", and invalid dates are rejected
- Malformed JSON and unknown routes return clear JSON errors

To check the tests really catch problems, security was broken on purpose twice: deleting without checking the owner, and storing plain-text passwords. Both made tests fail, as they should.

## What the frontend tests cover
- Login screen: fields and buttons present, validation messages, server error shown, demo-account hint
- A new account shows an empty dashboard; a data-loading failure shows a retry screen; an empty workout is rejected
- The API client: sends the token, reports server and network errors, handles delete, sends the user's date
- Date and data-shaping logic: 7-day grouping, water totals, today's meals, workout days

## Browser end-to-end checks (19)
Run with the real API and database:
- Demo account shows the sample figures
- No horizontal scrolling on any of the 6 pages at phone (390 px), tablet (768 px) and desktop (1200 px) widths, and all 6 tabs fit on the phone screen
- A new account starts empty; a workout, meal, water entry, sleep entry and profile change each save; data survives a page refresh; wrong password shows an error; logging back in works
- The browser test was run with the database in three time zones, including one a day ahead of the browser

## Bugs found and fixed in this sprint
| Problem | Found by | Fix |
|---|---|---|
| In the evening, or whenever the database clock was on a different date than the user, new entries disappeared from the screen and demo figures were wrong, because "today" came from the database server | Running the browser test with the database in another time zone | The app now sends the user's own date; the server uses it for saving and reading |
| Navigation icons rendered as tiny dots in some fonts | Looking at phone screenshots | Replaced text symbols with SVG icons |
| Lint: empty error handlers and unstable hook dependencies in the React code | ESLint | Cleaned up |

Hardening done while writing the tests: out-of-range values now return a clear 400 error instead of a server error, malformed JSON returns 400, goals must be above 0, unknown routes return JSON 404, and the server stops with a clear message if its settings are missing.

## Not tested
- Running on Render, or a real GitHub Actions run. The same commands were run locally against a fresh database, but the hosted services have not been exercised.
- Real phones, Safari or Firefox. Phone layout was checked in Chromium at phone width.
- Load or performance testing, and a formal accessibility audit. Form fields have labels and errors use `role="alert"`.
- Login rate limiting, password reset and email verification do not exist yet.
