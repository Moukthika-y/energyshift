# EnergyShift: project context (read this first)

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

## Design decisions (final)
- Style: light editorial. Off-white background (#fbfaf7), deep green accent
  (emerald-800), serif headlines, sans-serif UI. Charts: green solid line = history,
  dashed = forecast, shaded band = likely range. Red/green only for falling/rising.
- Pages: Home, Explore, Compare, Movers, Accuracy, About.
- World map is a stretch feature, not core.

## Stack
- Frontend: React + Vite, Tailwind CSS v4, Recharts, React Router. Folder: /fronted
- Data access: every page loads data ONLY through `src/api.js` (`getJson`).
  - If `VITE_API_URL` is set, requests go to the backend, e.g. `${VITE_API_URL}/forecasts`.
  - If it is not set, `getJson` reads the static files in `/frontend/public/data`.
  - Local dev value lives in `frontend/.env.development`:
    `VITE_API_URL=http://localhost:8000/api` (restart `npm run dev` after changing it).
- Backend: FastAPI, folder /api. Serves the five datasets at `/api/{name}`
  (countries, history, forecasts, accuracy, movers) plus `/api/country/{name}` and
  `/api/health`. Interactive docs at http://localhost:8000/docs.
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

  data/ is the master. After re-exporting, copy to backend/data and frontend/public/data

## Frontend conventions
- Explore: country chosen with `/explore?country=Name`.
- Compare: up to 4 countries, `/compare?country=A&country=B`. Order of priority:
  address bar, then last choice saved in localStorage (`compare-countries`),
  then the first two countries.
- Years shown in text should come from the data, not be hard-coded.

## Status
- Frontend core DONE: all six pages (Home, Explore, Compare, Movers, Accuracy,
  About), pushed to GitHub.
- Backend DONE locally: FastAPI serving the data at /api/...; the frontend reads it
  through api.js when VITE_API_URL is set.
To do (in order): deploy the frontend to Vercel (static JSON, with frontend/vercel.json
rewrite so React Router pages survive a refresh), README with screenshots, what-if
simulator (saved model + a /predict endpoint), deploy the backend to Render, then
stretch: world map, forecast vs actual page, dark mode.

## Gotchas
- Never commit a `.env` that points to localhost: Vite bakes it into the production
  build and the live site would break. Use `.env.development`.
- When the backend is deployed, add the Vercel address to `allow_origins` (CORS) in
  main.py. Free backend hosting may sleep, so keep the static fallback working.
- After re-exporting from the notebook, copy the five JSON files to every place that
  holds them (frontend/public/data, and the backend's data folder if it has its own).
- NaN is not valid JSON: check exports with Ctrl+F for `NaN`.

## Environment
Windows laptop, VS Code, Node LTS, Git. Notebook run in JupyterLab.
Run the site: `cd frontend`, `npm run dev` (http://localhost:5173)
Run the backend: `cd api`, activate the virtual environment
(Windows: `.venv\Scripts\activate`), then `uvicorn main:app --reload`
(http://localhost:8000)