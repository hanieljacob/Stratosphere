import { useEffect, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import { fetchFlights } from '../lib/flights'

export function Topbar() {
  const [utc, setUtc] = useState('')
  const { data: flights } = useQuery({ queryKey: ['flights'], queryFn: fetchFlights })

  useEffect(() => {
    const tick = () => {
      const d = new Date()
      setUtc(
        d.getUTCHours().toString().padStart(2, '0') + ':' +
        d.getUTCMinutes().toString().padStart(2, '0') + ':' +
        d.getUTCSeconds().toString().padStart(2, '0') + ' UTC'
      )
    }
    tick()
    const id = setInterval(tick, 1000)
    return () => clearInterval(id)
  }, [])

  const active   = flights?.filter(f => f.status !== 'descending').length ?? 0
  const total    = flights?.length ?? 0
  const maxAlt   = flights ? Math.max(...flights.map(f => f.maxAlt)).toFixed(1) + ' km' : '—'

  return (
    <header
      className="flex items-center justify-between px-5 gap-4 flex-shrink-0"
      style={{
        height: 52,
        background: 'var(--color-surface)',
        borderBottom: '1px solid var(--color-border)',
      }}
    >
      {/* Left */}
      <Link to="/" search={{ selected: undefined }} className="flex items-center gap-2.5 no-underline">
        <BalloonIcon />
        <span className="text-[15px] font-bold tracking-tight" style={{ color: 'var(--color-text)' }}>
          Stratosphere
        </span>
        <span
          className="text-[11px] pl-2.5"
          style={{ color: 'var(--color-faint)', borderLeft: '1px solid var(--color-border2)' }}
        >
          Atmospheric Flight Explorer
        </span>
      </Link>

      {/* Center stats */}
      <div className="flex items-center gap-2">
        <StatPill dot="green">{active} active</StatPill>
        <StatPill dot="blue">{total} total today</StatPill>
        <StatPill dot="amber">{maxAlt} max alt</StatPill>
      </div>

      {/* Right */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-1.5 text-[11px] font-bold tracking-widest" style={{ color: 'var(--color-green)' }}>
          <PulsingDot />
          LIVE
        </div>
        <span className="font-mono text-[12px]" style={{ color: 'var(--color-faint)' }}>{utc}</span>
      </div>
    </header>
  )
}

function StatPill({ dot, children }: { dot: 'green' | 'blue' | 'amber'; children: React.ReactNode }) {
  const colors = { green: 'var(--color-green)', blue: 'var(--color-accent)', amber: 'var(--color-amber)' }
  return (
    <div
      className="flex items-center gap-1.5 px-3 py-1 rounded-full text-[12px] font-medium"
      style={{ background: 'var(--color-surface2)', border: '1px solid var(--color-border)', color: 'var(--color-muted)' }}
    >
      <span
        className="w-1.5 h-1.5 rounded-full flex-shrink-0"
        style={{ background: colors[dot], boxShadow: dot === 'green' ? `0 0 6px ${colors[dot]}` : undefined }}
      />
      {children}
    </div>
  )
}

function PulsingDot() {
  return (
    <span className="relative flex w-2 h-2">
      <span
        className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-60"
        style={{ background: 'var(--color-green)' }}
      />
      <span className="relative inline-flex rounded-full w-2 h-2" style={{ background: 'var(--color-green)' }} />
    </span>
  )
}

function BalloonIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="11" r="6" stroke="#4f8ef7" strokeWidth="1.5" fill="#4f8ef720" />
      <circle cx="12" cy="11" r="2" fill="#4f8ef7" />
      <line x1="12" y1="17" x2="12" y2="21" stroke="#4f8ef7" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  )
}
