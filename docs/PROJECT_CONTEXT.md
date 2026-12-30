# EnergyShift: project context (read this first)

_Last updated: 2026-12-30_

## Goal
Website built on an ML project forecasting national renewable energy shares
for 2023-2027 (Kaggle data, notebook in /notebooks). Meant for a resume, so
polish, a live link and a good README matter. Wants it done quickly.

## About the developer
Strong in Python ML libraries (pandas, scikit-learn). First time building a
website: no frontend or backend experience. Wants to LEARN, not just receive
finished code. How to help:
- Give code in small steps, with plain-language explanations of each part.
- End each step with 1-3 small "hands-on tasks" the developer does alone.
- Assume nothing about web terminology; explain it.
- Ask for error messages (browser console F12, or terminal) when something breaks.

## Repository structure
```
EnergyShift/
├── backend/      FastAPI server (main.py, requirements.txt, .venv)
├── frontend/     React app (own node_modules, package.json)
├── data/         MASTER export of the five JSON files from the notebook
├── docs/         PROJECT_CONTEXT.md (this file)
├── notebooks/    the ML notebook
└── .gitignore
```

## Design decisions (final)
- Style: light editorial. Off-white background (#fbfaf7), deep green accent
  (emerald-800), serif headlines, sans-serif UI. Charts: green solid line = history,
  dashed = forecast, shaded band = likely range. Red/green only for falling/rising.
- Pages: Home, Explore, Compare, Movers, Accuracy, About.
- Home is a landing page: hero with a country picker, four statistics computed from
  the data files, and cards linking to the other pages. It has no chart.
- World map is a stretch feature, not core.

## Stack
- Frontend: React + Vite, Tailwind CSS v4, Recharts, React Router. Folder: /frontend
- Data access: every page loads data ONLY through `src/api.js` (`getJson`).
  - If `VITE_API_URL` is set, requests go to the backend, e.g. `${VITE_API_URL}/forecasts`.
  - If it is not set, `getJson` reads the static files in `/frontend/public/data`.
  - Local dev value lives in `frontend/.env.development`:
    `VITE_API_URL=http://localhost:8000/api` (restart `npm run dev` after changing it).
- Backend: FastAPI, folder /backend. Serves the five datasets at `/api/{name}`
  (countries, history, forecasts, accuracy, movers) plus `/api/country/{name}` and
  `/api/health`. Interactive docs at http://localhost:8000/docs.
  - `main.py` reads the MASTER `/data` folder at the repo root (`../data`); the
    backend has no data copy of its own.
  - Allowed CORS origins come from the `ALLOWED_ORIGINS` environment variable
    (comma-separated; default `http://localhost:5173`).
- Next backend step: what-if simulator using joblib-saved models.
- Hosting plan: Vercel (frontend), Render (backend).

## Data contract (exported from the notebook, 68 countries)
- countries.json: [{country, iso_code, share_2022}]
- history.json: {country: [{year, share}]} 1990-2022
- forecasts.json: {country: [{year, prediction, low, high}]} 2023-2027
- accuracy.json: {last_data_year, horizons:[{horizon, forecast_year, baseline_mae,
  model_mae, improvement_pct}], covid:{model_mae_all, baseline_mae_all,
  model_mae_excl_2020, baseline_mae_excl_2020}}
- movers.json: [{country, share_2022, share_2027, change_pp,
  renewable_growth_2022_pct, energy_growth_2022_pct}]

`data/` is the master. After re-exporting from the notebook, replace the files in
`data/`, then copy the same five files to `frontend/public/data` (the static fallback).
The backend reads `data/` directly, so it needs no copy.

## Frontend conventions
- Explore: country chosen with `/explore?country=Name`.
  Selection priority: address bar, then this tab's session, then India, then the
  first country.
- Compare: up to 4 countries, `/compare?country=A&country=B`.
  Selection priority: address bar, then this tab's session, then the first two countries.
- Home: the country picker starts on the country last used in Explore (this tab),
  else India, else the first country. Statistics are calculated from the data files;
  the average share is a simple average across countries (not weighted by size), and
  the page says so.
- Session memory: `src/session.js` exports `KEYS`, `loadSession` and `saveSession`,
  which wrap `sessionStorage` in try/catch. Keys: `energyshift:explore-country` and
  `energyshift:compare-countries`. Session storage is cleared when the tab is closed.
  This replaced the earlier localStorage approach.
- Years shown in text should come from the data, not be hard-coded.

## Status
- Frontend core DONE: all six pages (Home, Explore, Compare, Movers, Accuracy,
  About). Home redesigned as a landing page; Explore has summary cards; Explore and
  Compare remember the selection per tab.
- Repo restructured into backend/, frontend/, data/, docs/, notebooks/.
- Backend DONE locally: FastAPI serving the data at /api/...; the frontend reads it
  through api.js when VITE_API_URL is set.

To do (in order): deploy the frontend to Vercel (Root Directory `frontend`, static JSON,
with `frontend/vercel.json` rewrite so React Router pages survive a refresh), README
with screenshots, what-if simulator (saved model + a /predict endpoint), deploy the
backend to Render, then stretch: world map, forecast vs actual page, dark mode.

Known gaps:
- The Explore sentence still hard-codes "2022" and "2027", and the Compare chart loops
  over 1990-2027. Take these from the data.
- Add the GitHub username on the About page.

## Gotchas
- Never commit a `.env` that points to localhost: Vite bakes it into the production
  build and the live site would break. Use `.env.development` (read only by
  `npm run dev`).
- Root `.gitignore` should cover `venv/`, `.venv/`, `__pycache__/`, `node_modules/`,
  `dist/`, `.env` and `.env.local`. No `node_modules`, `package.json` or
  `package-lock.json` should sit in the repo root; they belong in `frontend/`.
- Vercel: set Root Directory to `frontend`; `vercel.json` lives in `frontend/`.
- The backend reads `../data`, so deploy it from the WHOLE repository (leave the
  host's root directory empty), not with `backend/` as the root. Example start
  command (check the host's docs): `cd backend && uvicorn main:app --host 0.0.0.0 --port $PORT`.
- CORS: when the backend is deployed, set `ALLOWED_ORIGINS` to the live Vercel address.
  No spaces after commas and no trailing slash. Vercel preview URLs differ per deploy.
  Free backend hosting may sleep, so keep the static fallback working.
- NaN is not valid JSON: check exports with Ctrl+F for `NaN` (FastAPI also fails on it).
- Testing "new session" behaviour: duplicating a tab copies its sessionStorage, so close
  the tab and open a new one instead.

## Environment
Windows laptop, VS Code, Node LTS, Git. Notebook run in JupyterLab.
Run the site: `cd frontend`, `npm run dev` (http://localhost:5173)
Run the backend: `cd backend`, activate the virtual environment
(Windows: `.venv\Scripts\activate`), then `uvicorn main:app --reload`
(http://localhost:8000)