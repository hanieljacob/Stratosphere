import { useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import { indexRoute } from '../router'
import { fetchFlights } from '../lib/flights'
import type { Flight, FlightStatus } from '../lib/flights'
import { MapView } from '../components/MapView'
import { FlightCard } from '../components/FlightCard'
import { DetailPanel } from '../components/DetailPanel'

const FILTERS: { label: string; value: FlightStatus | 'all' }[] = [
  { label: 'All',       value: 'all'        },
  { label: '↑ Asc',    value: 'ascending'  },
  { label: '◈ Float',  value: 'float'      },
  { label: '↓ Desc',   value: 'descending' },
]

export function DashboardComponent() {
  const { selected } = indexRoute.useSearch()
  const navigate = useNavigate({ from: '/' })
  const [filter, setFilter] = useState<FlightStatus | 'all'>('all')

  const { data: flights = [], isLoading } = useQuery({
    queryKey: ['flights'],
    queryFn: fetchFlights,
    refetchInterval: 60_000,
  })

  const selectedFlight = flights.find(f => f.id === selected)
  const filtered = filter === 'all' ? flights : flights.filter(f => f.status === filter)

  const handleSelect = (id: string) => {
    navigate({ search: prev => ({ ...prev, selected: id }) })
  }

  const handleDeselect = () => {
    navigate({ search: prev => ({ ...prev, selected: undefined }) })
  }

  return (
    <div className="flex h-full" style={{ background: 'var(--color-bg)' }}>

      {/* Sidebar */}
      <aside
        className="flex flex-col flex-shrink-0 overflow-hidden"
        style={{ width: 240, background: 'var(--color-surface)', borderRight: '1px solid var(--color-border)' }}
      >
        <div className="px-3.5 pt-3.5 pb-2.5 flex-shrink-0" style={{ borderBottom: '1px solid var(--color-border)' }}>
          <span
            className="block text-[10px] font-semibold uppercase tracking-widest mb-2.5"
            style={{ color: 'var(--color-faint)' }}
          >
            Balloon Fleet
          </span>
          <div className="flex gap-1">
            {FILTERS.map(f => (
              <button
                key={f.value}
                onClick={() => setFilter(f.value)}
                className="flex-1 rounded-md py-1 text-[10px] font-medium transition-all duration-150 cursor-pointer"
                style={{
                  background:  filter === f.value ? 'var(--color-accent2)' : 'transparent',
                  border:      `1px solid ${filter === f.value ? 'var(--color-accent)' : 'var(--color-border2)'}`,
                  color:       filter === f.value ? '#fff' : 'var(--color-faint)',
                }}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-1.5 py-2">
          {isLoading
            ? Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)
            : filtered.map(f => (
                <FlightCard
                  key={f.id}
                  flight={f}
                  selected={f.id === selected}
                  onClick={() => handleSelect(f.id)}
                />
              ))}
        </div>
      </aside>

      {/* Map */}
      <main className="flex-1 relative">
        {!isLoading && (
          <MapView
            flights={flights}
            selectedId={selected}
            onSelect={handleSelect}
          />
        )}

        {/* Bottom timeline strip */}
        <Timeline flights={flights} selectedId={selected} onSelect={handleSelect} />
      </main>

      {/* Detail panel */}
      <DetailPanel flight={selectedFlight} onClose={handleDeselect} />
    </div>
  )
}

function Timeline({
  flights,
  selectedId,
  onSelect,
}: {
  flights: Flight[]
  selectedId: string | undefined
  onSelect: (id: string) => void
}) {
  if (!flights.length) return null
  const now = Date.now()
  const window24h = 24 * 3_600_000

  return (
    <div
      className="absolute bottom-0 left-0 right-0 flex items-center gap-2.5 px-4"
      style={{ height: 40, background: 'rgba(9,11,17,0.85)', backdropFilter: 'blur(8px)', borderTop: '1px solid var(--color-border)' }}
    >
      <span className="text-[10px] font-semibold uppercase tracking-wider flex-shrink-0" style={{ color: 'var(--color-faint)' }}>
        24h timeline
      </span>
      <div className="flex-1 relative h-4 rounded overflow-hidden" style={{ background: 'var(--color-surface2)', border: '1px solid var(--color-border)' }}>
        {flights.map(f => {
          const age = now - f.launchTime
          const pct = Math.max(0, Math.min(98, (1 - age / window24h) * 100))
          return (
            <button
              key={f.id}
              onClick={() => onSelect(f.id)}
              title={`${f.id} — ${f.duration.toFixed(1)}h ago`}
              className="absolute top-1 h-[calc(100%-8px)] w-[3px] rounded-sm cursor-pointer transition-opacity"
              style={{
                left: `${pct}%`,
                background: f.color,
                opacity: selectedId && f.id !== selectedId ? 0.3 : 0.75,
              }}
            />
          )
        })}
      </div>
    </div>
  )
}


function SkeletonCard() {
  return (
    <div
      className="rounded-lg px-3 py-2.5 mb-1.5 animate-pulse"
      style={{ background: 'var(--color-surface2)', border: '1px solid var(--color-border)', height: 80 }}
    />
  )
}
