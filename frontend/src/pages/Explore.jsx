import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import ForecastChart from '../components/ForecastChart'
import { getJson } from '../api'
import { loadSession, saveSession, KEYS } from '../session'

function Card({ label, value, tone }) {
  return (
    <div className="rounded-xl border border-stone-200 bg-white p-4">
      <p className="text-sm text-stone-500">{label}</p>
      <p className={`mt-1 text-3xl font-medium ${tone}`}>{value}</p>
    </div>
  )
}

export default function Explore() {
  const [params, setParams] = useSearchParams()
  const [countries, setCountries] = useState([])
  const [history, setHistory] = useState({})
  const [forecasts, setForecasts] = useState({})

  useEffect(() => {
    Promise.all([
      getJson('countries'),
      getJson('history'),
      getJson('forecasts'),
    ]).then(([c, h, f]) => {
      setCountries(c)
      setHistory(h)
      setForecasts(f)
    })
  }, [])

  // Decide which country to show: URL first, then this tab's session, then India, then the first one
  const names = countries.map((c) => c.country)
  let country = null
  if (names.length) {
    const fromUrl = params.get('country')
    const fromSession = loadSession(KEYS.explore, null)
    if (names.includes(fromUrl)) country = fromUrl
    else if (names.includes(fromSession)) country = fromSession
    else if (names.includes('India')) country = 'India'
    else country = names[0]
  }

  // Remember the choice for this tab
  useEffect(() => {
    if (country) saveSession(KEYS.explore, country)
  }, [country])

  if (!country) return <p className="text-stone-500">Loading…</p>

  const hist = history[country]
  const fc = forecasts[country]
  const start = hist[hist.length - 1].share
  const end = fc[fc.length - 1]
  const change = end.prediction - start
  const changeText = `${change > 0 ? '+' : ''}${change.toFixed(1)} pts`
  const changeTone = change >= 0 ? 'text-emerald-700' : 'text-red-600'

  let sentence
  if (Math.abs(change) < 0.5) {
    sentence = `${country}'s renewable share was ${start}% in 2022 and is expected to stay roughly flat, ending near ${end.prediction}% in 2027.`
  } else {
    sentence = `${country}'s renewable share was ${start}% in 2022. The model expects it to ${
      change > 0 ? 'rise' : 'fall'
    } to about ${end.prediction}% by 2027, a change of ${Math.abs(change).toFixed(1)} percentage points.`
  }

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm uppercase tracking-wide text-stone-400">Country analysis</p>
          <h1 className="font-serif text-4xl">{country}</h1>
        </div>
        <div>
          <label htmlFor="country" className="sr-only">Choose a country</label>
          <select
            id="country"
            value={country}
            onChange={(e) => setParams({ country: e.target.value })}
            className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 sm:w-64"
          >
            {countries.map((c) => (
              <option key={c.country} value={c.country}>{c.country}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        <Card label="Renewable share, 2022" value={`${start}%`} tone="text-stone-800" />
        <Card label="Forecast, 2027" value={`${end.prediction}%`} tone="text-emerald-800" />
        <Card label="Change, 2022 to 2027" value={changeText} tone={changeTone} />
      </div>

      <p className="mt-6 max-w-2xl text-lg">{sentence}</p>
      <p className="mt-1 text-sm text-stone-500">
        The likely range in 2027 is {end.low}% to {end.high}%. The shaded band on the chart shows this range for each year.
      </p>

      <div className="mt-6 rounded-xl border border-stone-200 bg-white p-4">
        <ForecastChart history={hist} forecast={fc} />
      </div>

      <table className="mt-6 w-full max-w-xl text-left text-sm">
        <thead className="text-stone-500">
          <tr>
            <th className="py-2">Year</th>
            <th>Forecast</th>
            <th>Likely range</th>
          </tr>
        </thead>
        <tbody>
          {fc.map((p) => (
            <tr key={p.year} className="border-t border-stone-200">
              <td className="py-2">{p.year}</td>
              <td>{p.prediction}%</td>
              <td>{p.low}% to {p.high}%</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}