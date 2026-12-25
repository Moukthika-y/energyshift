import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import ForecastChart from '../components/ForecastChart'

export default function Home() {
  const [countries, setCountries] = useState([])
  const [history, setHistory] = useState({})
  const [forecasts, setForecasts] = useState({})
  const [selected, setSelected] = useState('')

  // Load the three JSON files once, when the page first appears
  useEffect(() => {
    Promise.all([
      fetch('/data/countries.json').then((r) => r.json()),
      fetch('/data/history.json').then((r) => r.json()),
      fetch('/data/forecasts.json').then((r) => r.json()),
    ]).then(([c, h, f]) => {
      setCountries(c)
      setHistory(h)
      setForecasts(f)
      setSelected(c.find((x) => x.country === 'India')?.country ?? c[0].country)
    })
  }, [])

  if (!selected) return <p className="text-stone-500">Loading…</p>

  return (
    <div>
      <h1 className="max-w-2xl font-serif text-4xl leading-tight">
        Where will each country's renewable energy share be in 2027?
      </h1>
      <p className="mt-3 max-w-xl text-stone-500">
        Forecasts for {countries.length} countries, with honest uncertainty ranges.
      </p>

      <div className="mt-6 flex gap-2">
        <select
          value={selected}
          onChange={(e) => setSelected(e.target.value)}
          className="flex-1 rounded-lg border border-stone-300 bg-white px-3 py-2"
        >
          {countries.map((c) => (
            <option key={c.country} value={c.country}>{c.country}</option>
          ))}
        </select>
        <Link
          to={`/explore?country=${encodeURIComponent(selected)}`}
          className="rounded-lg bg-emerald-800 px-5 py-2 font-medium text-white hover:bg-emerald-900"
        >
          See forecast
        </Link>
      </div>

      <div className="mt-8 rounded-xl border border-stone-200 bg-white p-4">
        <p className="mb-2 text-sm text-stone-500">
          {selected}: renewable share of energy, 1990 to 2027
        </p>
        <ForecastChart history={history[selected]} forecast={forecasts[selected]} />
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        <Link to="/movers" className="rounded-lg border border-stone-200 bg-white p-4 hover:border-emerald-700">
          <p className="font-medium">Biggest risers</p>
          <p className="text-sm text-stone-500">Who gains the most</p>
        </Link>
        <Link to="/movers" className="rounded-lg border border-stone-200 bg-white p-4 hover:border-emerald-700">
          <p className="font-medium">Biggest fallers</p>
          <p className="text-sm text-stone-500">And why it happens</p>
        </Link>
        <Link to="/accuracy" className="rounded-lg border border-stone-200 bg-white p-4 hover:border-emerald-700">
          <p className="font-medium">How accurate is this?</p>
          <p className="text-sm text-stone-500">Model vs simple baseline</p>
        </Link>
      </div>
    </div>
  )
}