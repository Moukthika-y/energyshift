import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getJson } from '../api'

function MoverTable({ title, rows, showReason }) {
  return (
    <div className="rounded-xl border border-stone-200 bg-white p-4">
      <h2 className="mb-3 font-medium">{title}</h2>
      <table className="w-full text-left text-sm">
        <thead className="text-stone-500">
          <tr>
            <th className="py-1">Country</th>
            <th>2022</th>
            <th>2027</th>
            <th>Change</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => {
            const energyOutpaced =
              showReason && r.energy_growth_2022_pct > r.renewable_growth_2022_pct
            return (
              <tr key={r.country} className="border-t border-stone-100">
                <td className="py-1.5">
                  <Link
                    to={`/explore?country=${encodeURIComponent(r.country)}`}
                    className="text-emerald-800 hover:underline"
                  >
                    {r.country}
                  </Link>
                  {energyOutpaced && (
                    <span className="ml-1 text-xs text-stone-400" title="In 2022, total energy use grew faster than renewable energy use">
                      *
                    </span>
                  )}
                </td>
                <td>{r.share_2022}%</td>
                <td>{r.share_2027}%</td>
                <td className={r.change_pp >= 0 ? 'text-emerald-700' : 'text-red-600'}>
                  {r.change_pp > 0 ? '+' : ''}{r.change_pp}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

export default function Movers() {
  const [movers, setMovers] = useState(null)

  useEffect(() => {
    getJson('movers').then(setMovers)
  }, [])

  if (!movers) return <p className="text-stone-500">Loading…</p>

  const sorted = [...movers].sort((a, b) => b.change_pp - a.change_pp)
  const risers = sorted.slice(0, 7)
  const fallers = sorted.slice(-7).reverse()

  return (
    <div>
      <h1 className="font-serif text-3xl">Biggest movers, 2022 to 2027</h1>
      <p className="mt-2 max-w-2xl text-stone-500">
        Change in renewable share, in percentage points, as forecast by the model.
        Click a country to see its full forecast.
      </p>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <MoverTable title="Biggest risers" rows={risers} />
        <MoverTable title="Biggest fallers" rows={fallers} showReason />
      </div>

      <p className="mt-4 max-w-2xl text-sm text-stone-500">
        * A country's renewable share can fall even while it adds renewable energy,
        if its total energy use grows faster. The star marks countries where, in 2022,
        total energy use grew faster than renewable energy use.
      </p>
    </div>
  )
}