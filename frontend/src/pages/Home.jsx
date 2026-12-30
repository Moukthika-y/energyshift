import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getJson } from '../api'
import { loadSession, KEYS } from '../session'

const sections = [
  ['Explore', '/explore', 'Full history and forecast for one country, with a likely range.'],
  ['Compare', '/compare', 'Put up to four countries side by side on one chart.'],
  ['Movers', '/movers', 'See which countries are forecast to rise or fall the most.'],
  ['Accuracy', '/accuracy', 'How the model performs against a simple baseline.'],
  ['About', '/about', 'The data, the model, and the limits to keep in mind.'],
]

const average = (list) => list.reduce((a, b) => a + b, 0) / list.length

function Stat({ label, value, note }) {
  return (
    <div className="rounded-xl border border-stone-200 bg-white p-4">
      <p className="text-sm text-stone-500">{label}</p>
      <p className="mt-1 text-2xl font-medium text-emerald-800">{value}</p>
      {note && <p className="mt-1 text-xs text-stone-400">{note}</p>}
    </div>
  )
}

export default function Home() {
  const [countries, setCountries] = useState([])
  const [forecasts, setForecasts] = useState({})
  const [accuracy, setAccuracy] = useState(null)
  const [selected, setSelected] = useState('')

  useEffect(() => {
    Promise.all([
      getJson('countries'),
      getJson('forecasts'),
      getJson('accuracy'),
    ]).then(([c, f, a]) => {
      setCountries(c)
      setForecasts(f)
      setAccuracy(a)

      // Start on the country last used in Explore (this tab), else India, else the first one
      const names = c.map((x) => x.country)
      const remembered = loadSession(KEYS.explore, null)
      setSelected(
        names.includes(remembered) ? remembered : names.includes('India') ? 'India' : names[0]
      )
    })
  }, [])

  if (!selected || !accuracy) return <p className="text-stone-500">Loading…</p>

  // All statistics are calculated from the data files
  const forecastList = Object.values(forecasts)
  const years = forecastList[0].map((p) => p.year)
  const firstYear = Math.min(...years)
  const lastYear = Math.max(...years)
  const avgNow = average(countries.map((c) => c.share_2022))
  const avgEnd = average(forecastList.map((f) => f[f.length - 1].prediction))
  const oneYear = accuracy.horizons[0]

  return (
    <div>
      {/* Hero */}
      <section className="rounded-2xl bg-emerald-50 px-6 py-10 sm:px-10">
        <h1 className="max-w-2xl font-serif text-4xl leading-tight">
          Where will each country's renewable energy share be in {lastYear}?
        </h1>
        <p className="mt-3 max-w-xl text-stone-600">
          EnergyShift uses a machine learning model to forecast the share of energy that comes
          from renewable sources, with honest uncertainty ranges and a transparent check of
          how accurate it really is.
        </p>

        <div className="mt-6 flex flex-col gap-2 sm:flex-row">
          <label htmlFor="country" className="sr-only">Choose a country</label>
          <select
            id="country"
            value={selected}
            onChange={(e) => setSelected(e.target.value)}
            className="flex-1 rounded-lg border border-stone-300 bg-white px-3 py-2 sm:max-w-xs"
          >
            {countries.map((c) => (
              <option key={c.country} value={c.country}>{c.country}</option>
            ))}
          </select>
          <Link
            to={`/explore?country=${encodeURIComponent(selected)}`}
            className="rounded-lg bg-emerald-800 px-5 py-2 text-center font-medium text-white hover:bg-emerald-900"
          >
            See {selected}'s forecast
          </Link>
        </div>
      </section>

      {/* Project statistics, all from the data */}
      <section className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Countries forecast" value={countries.length} />
        <Stat label="Forecast period" value={`${firstYear} to ${lastYear}`} />
        <Stat
          label={`Average share, ${accuracy.last_data_year} to ${lastYear}`}
          value={`${avgNow.toFixed(1)}% to ${avgEnd.toFixed(1)}%`}
          note="Simple average across countries, not weighted by size"
        />
        <Stat
          label="Model vs simple baseline"
          value={`${Number(oneYear.improvement_pct).toFixed(1)}% better`}
          note={`Forecasting ${oneYear.horizon} year ahead`}
        />
      </section>

      {/* Where to go next */}
      <section className="mt-10">
        <h2 className="font-serif text-2xl">Explore the project</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {sections.map(([title, to, text]) => (
            <Link
              key={to}
              to={to}
              className="rounded-xl border border-stone-200 bg-white p-4 hover:border-emerald-700"
            >
              <p className="font-medium text-emerald-800">{title}</p>
              <p className="mt-1 text-sm text-stone-500">{text}</p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  )
}