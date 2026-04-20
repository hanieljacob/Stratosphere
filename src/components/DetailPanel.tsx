import { Link } from '@tanstack/react-router'
import type { Flight } from '../lib/flights'
import { ATMOS_LAYERS, currentLayer } from '../lib/flights'
import { AtmosphericChart } from './AtmosphericChart'

interface Props {
  flight: Flight | undefined
  onClose: () => void
}

export function DetailPanel({ flight, onClose }: Props) {
  if (!flight) {
    return (
      <aside
        className="flex flex-col items-center justify-center gap-3 flex-shrink-0"
        style={{ width: 272, background: 'var(--color-surface)', borderLeft: '1px solid var(--color-border)' }}
      >
        <EmptyIcon />
        <p className="text-[13px] text-center leading-relaxed" style={{ color: 'var(--color-faint)' }}>
          Select a flight<br />to view details
        </p>
      </aside>
    )
  }

  const layer = currentLayer(flight.currentAlt)

  return (
    <aside
      className="flex flex-col flex-shrink-0 overflow-y-auto"
      style={{ width: 272, background: 'var(--color-surface)', borderLeft: '1px solid var(--color-border)' }}
    >
      {/* Header */}
      <div className="flex items-start justify-between p-4 pb-3" style={{ borderBottom: '1px solid var(--color-border)' }}>
        <div>
          <div className="font-mono text-[20px] font-semibold" style={{ color: flight.color }}>
            {flight.id}
          </div>
          <div className="text-[11px] mt-0.5" style={{ color: 'var(--color-muted)' }}>
            {flight.site.name}
          </div>
        </div>
        <button
          onClick={onClose}
          className="w-6 h-6 rounded-md flex items-center justify-center text-[11px] transition-colors cursor-pointer"
          style={{ background: 'var(--color-surface2)', border: '1px solid var(--color-border2)', color: 'var(--color-faint)' }}
        >
          ✕
        </button>
      </div>

      <div className="p-4 flex flex-col gap-4">
        {/* Metrics */}
        <div className="grid grid-cols-2 gap-2">
          <Metric label="Altitude"    value={flight.currentAlt.toString()} unit="km"  />
          <Metric label="Ascent Rate" value={(flight.ascentRate > 0 ? '+' : '') + flight.ascentRate} unit="m/s" />
          <Metric label="Temperature" value={flight.temp.toString()}        unit="°C"  />
          <Metric label="Pressure"    value={flight.pressure.toString()}    unit="hPa" />
          <Metric label="Wind Speed"  value={flight.windSpeed.toString()}   unit="kt"  />
          <Metric label="Duration"    value={flight.duration.toString()}    unit="hrs" />
        </div>

        {/* Chart */}
        <AtmosphericChart flight={flight} compact />

        {/* Atmospheric layer */}
        <div>
          <SectionLabel>Atmospheric Layers</SectionLabel>
          <div className="flex flex-col gap-1">
            {ATMOS_LAYERS.map(l => {
              const isActive = l.name === layer.name
              return (
                <div
                  key={l.name}
                  className="flex items-center gap-2 px-2.5 py-1.5 rounded-md"
                  style={{
                    background: isActive ? 'var(--color-surface2)' : 'transparent',
                    border: `1px solid ${isActive ? 'var(--color-border2)' : 'transparent'}`,
                  }}
                >
                  <span
                    className="w-2 h-2 rounded-full flex-shrink-0"
                    style={{ background: l.color, boxShadow: isActive ? `0 0 5px ${l.color}` : undefined }}
                  />
                  <span className="flex-1 text-[11px]" style={{ color: isActive ? 'var(--color-text)' : 'var(--color-faint)' }}>
                    {l.name}
                  </span>
                  <span className="font-mono text-[10px]" style={{ color: isActive ? 'var(--color-muted)' : 'var(--color-faint)' }}>
                    {l.range}
                  </span>
                </div>
              )
            })}
          </div>
        </div>

        {/* Coordinates */}
        <div>
          <SectionLabel>Position</SectionLabel>
          <div
            className="rounded-lg overflow-hidden"
            style={{ border: '1px solid var(--color-border)' }}
          >
            <CoordRow label="Lat"    value={`${flight.lat}°`} />
            <CoordRow label="Lon"    value={`${flight.lon}°`} last={false} />
            <CoordRow label="Launch" value={flight.site.name} last />
          </div>
        </div>

        {/* CTA */}
        <Link
          to="/flights/$flightId"
          params={{ flightId: flight.id }}
          className="block text-center py-2 rounded-lg text-[12px] font-semibold transition-colors no-underline"
          style={{ background: 'var(--color-accent2)', border: '1px solid var(--color-accent)', color: '#fff' }}
        >
          View Full Details →
        </Link>
      </div>
    </aside>
  )
}

function Metric({ label, value, unit }: { label: string; value: string; unit: string }) {
  return (
    <div className="rounded-lg p-2.5" style={{ background: 'var(--color-surface2)', border: '1px solid var(--color-border)' }}>
      <div className="text-[10px] uppercase tracking-wide mb-1" style={{ color: 'var(--color-faint)' }}>{label}</div>
      <div className="font-mono text-[16px] font-semibold leading-none" style={{ color: 'var(--color-text)' }}>{value}</div>
      <div className="text-[10px] mt-0.5" style={{ color: 'var(--color-faint)' }}>{unit}</div>
    </div>
  )
}

function CoordRow({ label, value, last = false }: { label: string; value: string; last?: boolean }) {
  return (
    <div
      className="flex justify-between items-center px-3 py-2"
      style={{ borderBottom: last ? 'none' : '1px solid var(--color-border)' }}
    >
      <span className="text-[11px]" style={{ color: 'var(--color-faint)' }}>{label}</span>
      <span className="font-mono text-[11px]" style={{ color: 'var(--color-text)' }}>{value}</span>
    </div>
  )
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div className="text-[10px] font-semibold uppercase tracking-wider mb-2" style={{ color: 'var(--color-faint)' }}>
      {children}
    </div>
  )
}

function EmptyIcon() {
  return (
    <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
      <circle cx="20" cy="20" r="8" stroke="var(--color-border2)" strokeWidth="1.5" />
      <line x1="20" y1="4"  x2="20" y2="12" stroke="var(--color-border2)" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="20" y1="28" x2="20" y2="36" stroke="var(--color-border2)" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="4"  y1="20" x2="12" y2="20" stroke="var(--color-border2)" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="28" y1="20" x2="36" y2="20" stroke="var(--color-border2)" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  )
}
