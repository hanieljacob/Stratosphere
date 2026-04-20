import { Link } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import { flightDetailRoute } from '../router'
import { fetchFlight, ATMOS_LAYERS, currentLayer } from '../lib/flights'
import {
  AreaChart, Area, XAxis, YAxis, Tooltip,
  ResponsiveContainer, CartesianGrid
} from 'recharts'
import Map, { Source, Layer } from 'react-map-gl/maplibre'
import type { FeatureCollection, LineString } from 'geojson'

const MAP_STYLE = {
  version: 8 as const,
  sources: {
    carto: {
      type: 'raster' as const,
      tiles: ['https://a.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}@2x.png'],
      tileSize: 256,
    },
  },
  layers: [{ id: 'carto', type: 'raster' as const, source: 'carto' }],
}

export function FlightDetailComponent() {
  const { flightId } = flightDetailRoute.useParams()

  const { data: flight, isLoading, isError } = useQuery({
    queryKey: ['flights', flightId],
    queryFn: () => fetchFlight(flightId),
  })

  if (isLoading) return <LoadingState />
  if (isError || !flight) return <ErrorState id={flightId} />

  const layer = currentLayer(flight.currentAlt)

  const pathGeoJSON: FeatureCollection<LineString> = {
    type: 'FeatureCollection',
    features: [{
      type: 'Feature',
      geometry: { type: 'LineString', coordinates: flight.path.map(([lat, lon]) => [lon, lat]) },
      properties: {},
    }],
  }

  const bounds = flight.path.reduce(
    (acc, [lat, lon]) => ({
      minLon: Math.min(acc.minLon, lon), maxLon: Math.max(acc.maxLon, lon),
      minLat: Math.min(acc.minLat, lat), maxLat: Math.max(acc.maxLat, lat),
    }),
    { minLon: Infinity, maxLon: -Infinity, minLat: Infinity, maxLat: -Infinity }
  )
  const centerLon = (bounds.minLon + bounds.maxLon) / 2
  const centerLat = (bounds.minLat + bounds.maxLat) / 2

  return (
    <div className="h-full overflow-y-auto" style={{ background: 'var(--color-bg)' }}>
      <div className="max-w-6xl mx-auto px-6 py-6">

        {/* Back + header */}
        <div className="flex items-start justify-between mb-6">
          <div>
            <Link
              to="/"
              search={{ selected: flight.id }}

              className="inline-flex items-center gap-1.5 text-[12px] mb-3 no-underline transition-colors"
              style={{ color: 'var(--color-muted)' }}
            >
              ← Back to map
            </Link>
            <h1 className="font-mono text-[32px] font-bold tracking-tight" style={{ color: flight.color }}>
              {flight.id}
            </h1>
            <p className="text-[14px] mt-1" style={{ color: 'var(--color-muted)' }}>
              {flight.site.name} &middot; {flight.status.charAt(0).toUpperCase() + flight.status.slice(1)} &middot; {flight.duration.toFixed(1)}h airborne
            </p>
          </div>
          <div
            className="flex items-center gap-2 px-4 py-2 rounded-full text-[12px] font-semibold"
            style={{
              background: flight.status === 'ascending' ? 'rgba(79,142,247,0.12)' : flight.status === 'float' ? 'rgba(61,207,140,0.12)' : 'rgba(247,184,79,0.12)',
              border: `1px solid ${flight.status === 'ascending' ? 'var(--color-accent)' : flight.status === 'float' ? 'var(--color-green)' : 'var(--color-amber)'}`,
              color: flight.status === 'ascending' ? 'var(--color-accent)' : flight.status === 'float' ? 'var(--color-green)' : 'var(--color-amber)',
            }}
          >
            {flight.status === 'ascending' ? '↑' : flight.status === 'float' ? '◈' : '↓'}
            {flight.status.charAt(0).toUpperCase() + flight.status.slice(1)}
          </div>
        </div>

        {/* Metrics strip */}
        <div className="grid grid-cols-6 gap-3 mb-6">
          {[
            { label: 'Altitude',    value: flight.currentAlt,  unit: 'km'  },
            { label: 'Ascent Rate', value: (flight.ascentRate > 0 ? '+' : '') + flight.ascentRate, unit: 'm/s', raw: true },
            { label: 'Temperature', value: flight.temp,        unit: '°C'  },
            { label: 'Pressure',    value: flight.pressure,    unit: 'hPa' },
            { label: 'Wind Speed',  value: flight.windSpeed,   unit: 'kt'  },
            { label: 'Duration',    value: flight.duration,    unit: 'hrs' },
          ].map(m => (
            <div key={m.label} className="rounded-xl p-4" style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)' }}>
              <div className="text-[10px] uppercase tracking-wide mb-2" style={{ color: 'var(--color-faint)' }}>{m.label}</div>
              <div className="font-mono text-[22px] font-bold leading-none" style={{ color: 'var(--color-text)' }}>
                {m.raw ? m.value : m.value}
              </div>
              <div className="text-[11px] mt-1" style={{ color: 'var(--color-faint)' }}>{m.unit}</div>
            </div>
          ))}
        </div>

        {/* Charts + Map row */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          <ChartCard
            title="Altitude Profile"
            data={flight.altSeries.map((v, i) => ({ i, value: +v.toFixed(2) }))}
            stroke={flight.color}
            unit="km"
            altRef={flight.currentAlt}
          />
          <ChartCard
            title="Temperature (°C)"
            data={flight.tempSeries.map((v, i) => ({ i, value: +v.toFixed(1) }))}
            stroke="#f76faa"
            unit="°C"
            altRef={flight.currentAlt}
          />
          <ChartCard
            title="Wind Speed (kt)"
            data={flight.windSeries.map((v, i) => ({ i, value: +v.toFixed(1) }))}
            stroke="#f7c94f"
            unit="kt"
            altRef={flight.currentAlt}
          />
        </div>

        {/* Map + layers row */}
        <div className="grid grid-cols-5 gap-4">
          {/* Flight path map */}
          <div
            className="col-span-3 rounded-xl overflow-hidden"
            style={{ height: 320, border: '1px solid var(--color-border)' }}
          >
            <Map
              initialViewState={{ longitude: centerLon, latitude: centerLat, zoom: 3 }}
              mapStyle={MAP_STYLE}
              style={{ width: '100%', height: '100%' }}
              attributionControl={false}
            >
              <Source id="path" type="geojson" data={pathGeoJSON}>
                <Layer
                  id="path-line"
                  type="line"
                  paint={{ 'line-color': flight.color, 'line-width': 2.5, 'line-opacity': 0.9 }}
                  layout={{ 'line-cap': 'round', 'line-join': 'round' }}
                />
              </Source>
            </Map>
          </div>

          {/* Atmospheric layers + position */}
          <div className="col-span-2 flex flex-col gap-3">
            <div className="rounded-xl p-4 flex-1" style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)' }}>
              <div className="text-[11px] font-semibold uppercase tracking-wider mb-3" style={{ color: 'var(--color-faint)' }}>
                Atmospheric Layers
              </div>
              <div className="flex flex-col gap-2">
                {ATMOS_LAYERS.map(l => {
                  const isActive = l.name === layer.name
                  return (
                    <div
                      key={l.name}
                      className="flex items-center gap-3 px-3 py-2 rounded-lg transition-all"
                      style={{
                        background: isActive ? 'var(--color-surface2)' : 'transparent',
                        border: `1px solid ${isActive ? 'var(--color-border2)' : 'transparent'}`,
                      }}
                    >
                      <span
                        className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                        style={{ background: l.color, boxShadow: isActive ? `0 0 8px ${l.color}` : undefined }}
                      />
                      <span className="flex-1 text-[12px]" style={{ color: isActive ? 'var(--color-text)' : 'var(--color-faint)' }}>
                        {l.name}
                      </span>
                      <span className="font-mono text-[11px]" style={{ color: isActive ? 'var(--color-muted)' : 'var(--color-faint)' }}>
                        {l.range}
                      </span>
                    </div>
                  )
                })}
              </div>
            </div>

            <div className="rounded-xl p-4" style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)' }}>
              <div className="text-[11px] font-semibold uppercase tracking-wider mb-3" style={{ color: 'var(--color-faint)' }}>
                Position
              </div>
              {[
                ['Latitude',  `${flight.lat}°`],
                ['Longitude', `${flight.lon}°`],
                ['Launch',    flight.site.name],
              ].map(([label, value], i, arr) => (
                <div
                  key={label}
                  className="flex justify-between items-center py-2"
                  style={{ borderBottom: i < arr.length - 1 ? '1px solid var(--color-border)' : 'none' }}
                >
                  <span className="text-[12px]" style={{ color: 'var(--color-muted)' }}>{label}</span>
                  <span className="font-mono text-[12px]" style={{ color: 'var(--color-text)' }}>{value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>
    </div>
  )
}

function ChartCard({
  title, data, stroke, unit, altRef,
}: {
  title: string
  data: { i: number; value: number }[]
  stroke: string
  unit: string
  altRef: number
}) {
  return (
    <div className="rounded-xl p-4" style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)' }}>
      <div className="text-[11px] font-semibold uppercase tracking-wider mb-3" style={{ color: 'var(--color-faint)' }}>{title}</div>
      <div style={{ height: 200 }}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id={`g-${title}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%"  stopColor={stroke} stopOpacity={0.35} />
                <stop offset="95%" stopColor={stroke} stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="var(--color-border)" strokeDasharray="3 3" vertical={false} />
            <XAxis
              dataKey="i"
              tick={{ fill: 'var(--color-faint)', fontSize: 9, fontFamily: 'JetBrains Mono' }}
              tickLine={false}
              axisLine={false}
              interval={9}
              tickFormatter={v => `${((+v / 50) * altRef).toFixed(0)}km`}
            />
            <YAxis
              tick={{ fill: 'var(--color-faint)', fontSize: 9, fontFamily: 'JetBrains Mono' }}
              tickLine={false}
              axisLine={false}
              tickCount={5}
            />
            <Tooltip
              contentStyle={{
                background: 'var(--color-surface2)',
                border: '1px solid var(--color-border2)',
                borderRadius: 6,
                fontSize: 11,
                fontFamily: 'JetBrains Mono',
                color: 'var(--color-text)',
              }}
              itemStyle={{ color: stroke }}
              formatter={(v: number) => [`${v} ${unit}`, title]}
              labelFormatter={v => `Alt ${((+v / 50) * altRef).toFixed(1)} km`}
            />
            <Area
              type="monotone"
              dataKey="value"
              stroke={stroke}
              strokeWidth={2}
              fill={`url(#g-${title})`}
              dot={false}
              animationDuration={600}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}

function LoadingState() {
  return (
    <div className="flex items-center justify-center h-full" style={{ color: 'var(--color-faint)' }}>
      <div className="text-center">
        <div className="font-mono text-[13px] animate-pulse">Loading flight data…</div>
      </div>
    </div>
  )
}

function ErrorState({ id }: { id: string }) {
  return (
    <div className="flex items-center justify-center h-full">
      <div className="text-center">
        <div className="font-mono text-[16px] mb-2" style={{ color: 'var(--color-red)' }}>Flight {id} not found</div>
        <Link to="/" search={{ selected: undefined }} className="text-[13px]" style={{ color: 'var(--color-accent)' }}>← Back to map</Link>
      </div>
    </div>
  )
}
