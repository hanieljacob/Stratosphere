import type { Flight } from '../lib/flights'

const STATUS_LABEL: Record<Flight['status'], string> = {
  ascending:  '↑ Ascending',
  float:      '◈ Float',
  descending: '↓ Descending',
}

const STATUS_COLORS: Record<Flight['status'], string> = {
  ascending:  'rgba(79,142,247,0.15)',
  float:      'rgba(61,207,140,0.15)',
  descending: 'rgba(247,184,79,0.15)',
}

const STATUS_TEXT: Record<Flight['status'], string> = {
  ascending:  'var(--color-accent)',
  float:      'var(--color-green)',
  descending: 'var(--color-amber)',
}

interface Props {
  flight: Flight
  selected: boolean
  onClick: () => void
}

export function FlightCard({ flight, selected, onClick }: Props) {
  return (
    <button
      onClick={onClick}
      className="w-full text-left rounded-lg px-3 py-2.5 mb-1.5 transition-all duration-150 cursor-pointer relative overflow-hidden"
      style={{
        background: selected ? '#0e1528' : 'var(--color-surface2)',
        border: `1px solid ${selected ? 'var(--color-accent)' : 'var(--color-border)'}`,
      }}
    >
      {/* Left accent bar */}
      <div
        className="absolute left-0 top-0 bottom-0 w-[3px] rounded-sm"
        style={{ background: flight.color }}
      />

      <div className="flex items-center justify-between mb-1 pl-1">
        <span className="font-mono text-[12px] font-medium" style={{ color: 'var(--color-text)' }}>
          {flight.id}
        </span>
        <span
          className="text-[9px] font-semibold uppercase tracking-wide px-1.5 py-0.5 rounded"
          style={{ background: STATUS_COLORS[flight.status], color: STATUS_TEXT[flight.status] }}
        >
          {STATUS_LABEL[flight.status]}
        </span>
      </div>

      <div className="text-[11px] pl-1 mb-2 truncate" style={{ color: 'var(--color-faint)' }}>
        {flight.site.name}
      </div>

      <div className="flex gap-3 pl-1">
        <Stat value={flight.currentAlt.toString()} label="km alt" />
        <Stat value={(flight.ascentRate > 0 ? '+' : '') + flight.ascentRate} label="m/s" />
        <Stat value={flight.temp + '°'} label="°C" />
      </div>
    </button>
  )
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div className="flex flex-col">
      <span className="font-mono text-[12px] font-medium" style={{ color: 'var(--color-text)' }}>{value}</span>
      <span className="text-[9px] uppercase tracking-wide" style={{ color: 'var(--color-faint)' }}>{label}</span>
    </div>
  )
}
