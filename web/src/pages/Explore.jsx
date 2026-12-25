import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import ForecastChart from '../components/ForecastChart'

export default function Explore() {
  const [params, setParams] = useSearchParams()
  const [countries, setCountries] = useState([])
  const [history, setHistory] = useState({})
  const [forecasts, setForecasts] = useState({})

  useEffect(() => {
    Promise.all([
      fetch('/data/countries.json').then((r) => r.json()),
      fetch('/data/history.json').then((r) => r.json()),
      fetch('/data/forecasts.json').then((r) => r.json()),
    ]).then(([c, h, f]) => {
      setCountries(c)
      setHistory(h)
      setForecasts(f)
    })
  }, [])

  if (!countries.length) return <p className="text-stone-500">Loading…</p>

  // Use the country from the web address (?country=...), or fall back to the first one
  const wanted = params.get('country')
  const country = countries.some((c) => c.country === wanted) ? wanted : countries[0].country

  const hist = history[country]
  const fc = forecasts[country]
  const start = hist[hist.length - 1].share
  const end = fc[fc.length - 1]
  const change = end.prediction - start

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
      <h1 className="font-serif text-3xl">Explore a country</h1>

      <select
        value={country}
        onChange={(e) => setParams({ country: e.target.value })}
        className="mt-4 w-full rounded-lg border border-stone-300 bg-white px-3 py-2 sm:w-80"
      >
        {countries.map((c) => (
          <option key={c.country} value={c.country}>{c.country}</option>
        ))}
      </select>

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