import {
  ResponsiveContainer, ComposedChart, Area, Line,
  XAxis, YAxis, Tooltip, CartesianGrid,
} from 'recharts'

export default function ForecastChart({ history, forecast }) {
  // History points. The last one also starts the forecast line and band,
  // so the dashed line connects smoothly to the solid one.
  const data = history.map((p, i) =>
    i === history.length - 1
      ? { year: p.year, history: p.share, forecast: p.share, band: [p.share, p.share] }
      : { year: p.year, history: p.share }
  )

  // Forecast points
  forecast.forEach((p) => {
    data.push({ year: p.year, forecast: p.prediction, band: [p.low, p.high] })
  })

  return (
    <ResponsiveContainer width="100%" height={320}>
      <ComposedChart data={data}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7e2" />
        <XAxis dataKey="year" tick={{ fontSize: 12 }} />
        <YAxis unit="%" tick={{ fontSize: 12 }} />
        <Tooltip
          formatter={(v) => (Array.isArray(v) ? `${v[0]}% to ${v[1]}%` : `${v}%`)}
        />
        <Area dataKey="band" name="Likely range" stroke="none" fill="#1d9e75" fillOpacity={0.18} />
        <Line dataKey="history" name="History" stroke="#0f6e56" strokeWidth={2.5} dot={false} />
        <Line
          dataKey="forecast" name="Forecast" stroke="#0f6e56" strokeWidth={2.5}
          strokeDasharray="6 5" dot={false}
        />
      </ComposedChart>
    </ResponsiveContainer>
  )
}