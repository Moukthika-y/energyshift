import { useEffect, useState } from 'react'
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis,
  Tooltip, CartesianGrid, Legend,
} from 'recharts'
import { getJson } from '../api'

export default function Accuracy() {
  const [acc, setAcc] = useState(null)

  useEffect(() => {
    getJson('accuracy').then(setAcc)
  }, [])

  if (!acc) return <p className="text-stone-500">Loading…</p>

  const rows = acc.horizons.map((h) => ({
    label: `${h.forecast_year} (${h.horizon}y ahead)`,
    Baseline: h.baseline_mae,
    Model: h.model_mae,
    improvement: h.improvement_pct,
  }))

  const first = acc.horizons[0]
  const last = acc.horizons[acc.horizons.length - 1]
  const c = acc.covid

  return (
    <div>
      <h1 className="font-serif text-3xl">How accurate is this?</h1>
      <p className="mt-2 max-w-2xl text-stone-500">
        Every forecast model should be compared with a simple alternative. Ours is the
        "baseline": assume next year's renewable share equals this year's. The numbers
        below are average errors in percentage points, measured on years the model never
        saw during training. Lower is better.
      </p>

      <div className="mt-6 rounded-xl border border-stone-200 bg-white p-4">
        <p className="mb-2 text-sm text-stone-500">
          Average error by how far ahead we forecast (percentage points)
        </p>
        <ResponsiveContainer width="100%" height={320}>
          <BarChart data={rows}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7e2" />
            <XAxis dataKey="label" tick={{ fontSize: 12 }} />
            <YAxis tick={{ fontSize: 12 }} />
            <Tooltip />
            <Legend />
            <Bar dataKey="Baseline" fill="#b8bfb9" radius={[4, 4, 0, 0]} />
            <Bar dataKey="Model" fill="#0f6e56" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <p className="mt-4 max-w-2xl">
        One year ahead, the model's average error is {first.model_mae} points versus{' '}
        {first.baseline_mae} for the baseline, which is {first.improvement_pct}% better.
        By {last.forecast_year} ({last.horizon} years ahead) the model is{' '}
        {last.improvement_pct}% better than the baseline. The further ahead we look,
        the less certain any forecast becomes, which is why every forecast on this site
        comes with a likely range.
      </p>

      <table className="mt-6 w-full max-w-2xl text-left text-sm">
        <thead className="text-stone-500">
          <tr>
            <th className="py-2">Forecast year</th>
            <th>Baseline error</th>
            <th>Model error</th>
            <th>Improvement</th>
          </tr>
        </thead>
        <tbody>
          {acc.horizons.map((h) => (
            <tr key={h.horizon} className="border-t border-stone-200">
              <td className="py-2">{h.forecast_year}</td>
              <td>{h.baseline_mae}</td>
              <td>{h.model_mae}</td>
              <td>{h.improvement_pct}%</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="mt-8 max-w-2xl rounded-xl border border-amber-200 bg-amber-50 p-4">
        <h2 className="font-medium">The 2020 effect</h2>
        <p className="mt-1 text-sm">
          2020 was an unusual year: energy use dropped sharply because of COVID-19, which
          shifted renewable shares in ways no model could predict. Including 2020, the
          model's average error is {c.model_mae_all} points (baseline {c.baseline_mae_all}).
          Excluding 2020, it is {c.model_mae_excl_2020} (baseline {c.baseline_mae_excl_2020}).
        </p>
      </div>

      <p className="mt-6 max-w-2xl text-sm text-stone-500">
        Forecasts start from {acc.last_data_year}, the last year of data. Countries that
        depend heavily on hydropower can swing from year to year with rainfall, so their
        ranges are wider.
      </p>
    </div>
  )
}