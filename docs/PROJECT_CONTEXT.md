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
- Frontend: React + Vite, Tailwind CSS v4, Recharts, React Router. Folder: /web
- Data: JSON files in /web/public/data, loaded ONLY through src/api.js (getJson)
  so switching to a backend later means changing one line.
- Backend (not built yet): FastAPI serving the same JSON, then a what-if simulator
  using joblib-saved models.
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

## Status
Done and working: Home, Explore, Movers,Accuracy
To do (in order): Compare, About, FastAPI backend (+ switch api.js to it),
deploy, README with screenshots, stretch: what-if simulator, world map, dark mode.

## Environment
Windows laptop, VS Code, Node LTS, Git. Notebook run in JupyterLab.
Run the site: cd web, npm run dev (http://localhost:5173)