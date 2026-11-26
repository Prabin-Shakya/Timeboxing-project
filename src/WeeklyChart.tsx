import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

const sampleWeek = [
  { day: 'Mon', planned: 5.2, focused: 4.4 },
  { day: 'Tue', planned: 6.5, focused: 5.2 },
  { day: 'Wed', planned: 5.8, focused: 4.9 },
  { day: 'Thu', planned: 7.1, focused: 6.1 },
  { day: 'Fri', planned: 6.2, focused: 5.5 },
  { day: 'Sat', planned: 3.4, focused: 2.8 },
  { day: 'Sun', planned: 2.8, focused: 2.4 },
]

function WeeklyChart() {
  return (
    <div className="chart-wrap">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={sampleWeek} margin={{ top: 8, right: 4, left: -22, bottom: 0 }}>
          <defs>
            <linearGradient id="plannedFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#9381f5" stopOpacity={0.22} />
              <stop offset="100%" stopColor="#9381f5" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="focusedFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#45d0b9" stopOpacity={0.16} />
              <stop offset="100%" stopColor="#45d0b9" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="var(--chart-grid)" vertical={false} />
          <XAxis dataKey="day" tickLine={false} axisLine={false} tick={{ fill: 'var(--muted-2)', fontSize: 11 }} dy={9} />
          <YAxis tickLine={false} axisLine={false} tick={{ fill: 'var(--muted-2)', fontSize: 11 }} tickFormatter={(value: number) => `${value}h`} />
          <Tooltip
            contentStyle={{ background: 'var(--popover)', border: '1px solid var(--border-strong)', borderRadius: 12, color: 'var(--text)', fontSize: 12 }}
            formatter={(value) => [`${value} hours`, '']}
          />
          <Area type="monotone" dataKey="planned" name="Planned" stroke="#9583f6" strokeWidth={2} fill="url(#plannedFill)" />
          <Area type="monotone" dataKey="focused" name="Completed" stroke="#4bcbb7" strokeWidth={2} fill="url(#focusedFill)" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}

export default WeeklyChart
