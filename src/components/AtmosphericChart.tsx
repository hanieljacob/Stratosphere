import { useState } from 'react'
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'
import type { Flight } from '../lib/flights'

type ChartType = 'altitude' | 'temperature' | 'wind'

interface Props {
  flight: Flight
  color?: string
  compact?: boolean
}

export function AtmosphericChart({ flight, color, compact = false }: Props) {
  const [active, setActive] = useState<ChartType>('altitude')

  const configs: Record<ChartType, { label: string; unit: string; stroke: string; data: number[] }> = {
    altitude:    { label: 'Altitude',    unit: 'km',  stroke: color ?? flight.color, data: flight.altSeries  },
    temperature: { label: 'Temperature', unit: '°C',  stroke: '#f76faa',             data: flight.tempSeries },
    wind:        { label: 'Wind',        unit: 'kt',  stroke: '#f7c94f',             data: flight.windSeries },
  }

  const cfg = configs[active]
  const chartData = cfg.data.map((v, i) => ({ i, value: +v.toFixed(1) }))

  return (
    <div>
      {/* Tabs */}
      <div className="flex gap-1 mb-2">
        {(Object.keys(configs) as ChartType[]).map(key => (
          <button
            key={key}
            onClick={() => setActive(key)}
            className="flex-1 rounded-md py-1 text-[10px] font-medium transition-all duration-150 cursor-pointer"
            style={{
              background:  active === key ? 'var(--color-accent2)' : 'transparent',
              border:      `1px solid ${active === key ? 'var(--color-accent)' : 'var(--color-border2)'}`,
              color:       active === key ? '#fff' : 'var(--color-faint)',
            }}
          >
            {configs[key].label}
          </button>
        ))}
      </div>

      {/* Chart */}
      <div
        className="rounded-lg p-2"
        style={{ background: 'var(--color-surface2)', border: '1px solid var(--color-border)', height: compact ? 120 : 180 }}
      >
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id={`grad-${active}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%"  stopColor={cfg.stroke} stopOpacity={0.3} />
                <stop offset="95%" stopColor={cfg.stroke} stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <XAxis
              dataKey="i"
              tick={{ fill: 'var(--color-faint)', fontSize: 9, fontFamily: 'JetBrains Mono' }}
              tickLine={false}
              axisLine={false}
              interval={9}
              tickFormatter={v => `${((v / 50) * flight.currentAlt).toFixed(0)}km`}
            />
            <YAxis
              tick={{ fill: 'var(--color-faint)', fontSize: 9, fontFamily: 'JetBrains Mono' }}
              tickLine={false}
              axisLine={false}
              tickCount={4}
            />
            <Tooltip
              contentStyle={{
                background: 'var(--color-surface2)',
                border: '1px solid var(--color-border2)',
                borderRadius: 6,
                fontSize: 11,
                color: 'var(--color-text)',
                fontFamily: 'JetBrains Mono',
              }}
              itemStyle={{ color: cfg.stroke }}
              formatter={(v: number) => [`${v} ${cfg.unit}`, cfg.label]}
              labelFormatter={v => `Alt ${((+v / 50) * flight.currentAlt).toFixed(1)} km`}
            />
            <Area
              type="monotone"
              dataKey="value"
              stroke={cfg.stroke}
              strokeWidth={1.5}
              fill={`url(#grad-${active})`}
              dot={false}
              animationDuration={400}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
