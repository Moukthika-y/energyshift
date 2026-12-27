import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid,
} from 'recharts'
import { getJson } from '../api'

const COLORS = ['#0f6e56', '#2563eb', '#d97706', '#9333ea']
const MAX = 4

const STORAGE_KEY = 'compare-countries'

function loadSaved() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) ?? []
  } catch {
    return []
  }
}

export default function Compare() {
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

  if (!countries.length) return <p className="text-stone-500">Loading…</p>

  const names = countries.map((c) => c.country)

const isValid = (c) => names.includes(c)

// 1) the address bar, 2) the last saved choice, 3) the first two countries
let selected = params.getAll('country').filter(isValid).slice(0, MAX)
if (selected.length === 0) selected = loadSaved().filter(isValid).slice(0, MAX)
if (selected.length === 0) selected = names.slice(0, 2)

const update = (list) => {
  const p = new URLSearchParams()
  list.forEach((c) => p.append('country', c))
  setParams(p, { replace: true })   // replace: Back button won't step through every change
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list))
  } catch {
    // storage can be blocked (private mode); the page still works without it
  }
}
  const add = (c) => {
    if (c && !selected.includes(c) && selected.length < MAX) update([...selected, c])
  }
  const remove = (c) => {
    if (selected.length > 1) update(selected.filter((x) => x !== c))
  }

  // Build one row per year, with two columns per country (history and forecast)
  const rows = []
  for (let year = 1990; year <= 2027; year++) {
    const row = { year }
    selected.forEach((c) => {
      const h = history[c]
      const f = forecasts[c]
      const hp = h.find((p) => p.year === year)
      const fp = f.find((p) => p.year === year)
      if (hp) row[`${c} history`] = hp.share
      if (fp) row[`${c} forecast`] = fp.prediction
      // the last history year also starts the dashed line, so the two connect
      if (hp && year === h[h.length - 1].year) row[`${c} forecast`] = hp.share
    })
    rows.push(row)
  }

  return (
    <div>
      <h1 className="font-serif text-3xl">Compare countries</h1>
      <p className="mt-2 max-w-2xl text-stone-500">
        Pick up to {MAX} countries. Solid lines are history, dashed lines are the forecast.
      </p>

      <div className="mt-5 flex flex-wrap items-center gap-2">
        {selected.map((c, i) => (
          <span
            key={c}
            className="flex items-center gap-2 rounded-full border border-stone-300 bg-white px-3 py-1 text-sm"
          >
            <span className="h-2.5 w-2.5 rounded-full" style={{ background: COLORS[i] }} />
            {c}
            {selected.length > 1 && (
              <button onClick={() => remove(c)} className="text-stone-400 hover:text-stone-800">
                ×
              </button>
            )}
          </span>
        ))}
        {selected.length < MAX && (
          <select
            value=""
            onChange={(e) => add(e.target.value)}
            className="rounded-lg border border-stone-300 bg-white px-3 py-1 text-sm"
          >
            <option value="">+ Add a country</option>
            {names.filter((n) => !selected.includes(n)).map((n) => (
              <option key={n} value={n}>{n}</option>
            ))}
          </select>
        )}
      </div>

      <div className="mt-6 rounded-xl border border-stone-200 bg-white p-4">
        <ResponsiveContainer width="100%" height={360}>
          <LineChart data={rows}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7e2" />
            <XAxis dataKey="year" tick={{ fontSize: 12 }} />
            <YAxis unit="%" tick={{ fontSize: 12 }} />
            <Tooltip formatter={(v) => `${v}%`} />
            {selected.map((c, i) => [
              <Line
                key={`${c}-h`} dataKey={`${c} history`} stroke={COLORS[i]}
                strokeWidth={2.5} dot={false} connectNulls
              />,
              <Line
                key={`${c}-f`} dataKey={`${c} forecast`} stroke={COLORS[i]}
                strokeWidth={2.5} strokeDasharray="6 5" dot={false} connectNulls
              />,
            ])}
          </LineChart>
        </ResponsiveContainer>
      </div>

      <table className="mt-6 w-full max-w-2xl text-left text-sm">
        <thead className="text-stone-500">
          <tr>
            <th className="py-2">Country</th>
            <th>2022</th>
            <th>2027 forecast</th>
            <th>Likely range</th>
          </tr>
        </thead>
        <tbody>
          {selected.map((c) => {
            const h = history[c]
            const end = forecasts[c][forecasts[c].length - 1]
            return (
              <tr key={c} className="border-t border-stone-200">
                <td className="py-2">{c}</td>
                <td>{h[h.length - 1].share}%</td>
                <td>{end.prediction}%</td>
                <td>{end.low}% to {end.high}%</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}