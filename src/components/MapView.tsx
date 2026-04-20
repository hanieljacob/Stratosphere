import { useCallback, useMemo, useRef } from 'react'
import Map, { Source, Layer, Marker, type MapRef, type LayerProps } from 'react-map-gl/maplibre'
import type { FeatureCollection, LineString } from 'geojson'
import type { Flight } from '../lib/flights'

const MAP_STYLE = {
  version: 8 as const,
  sources: {
    'carto-dark': {
      type: 'raster' as const,
      tiles: [
        'https://a.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}@2x.png',
        'https://b.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}@2x.png',
        'https://c.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}@2x.png',
        'https://d.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}@2x.png',
      ],
      tileSize: 256,
    },
  },
  layers: [{ id: 'carto-dark', type: 'raster' as const, source: 'carto-dark', paint: { 'raster-brightness-max': 0.85 } }],
}

const INITIAL_VIEW = { longitude: -30, latitude: 65, zoom: 2.8 }

interface Props {
  flights: Flight[]
  selectedId: string | undefined
  onSelect: (id: string) => void
}

export function MapView({ flights, selectedId, onSelect }: Props) {
  const mapRef = useRef<MapRef>(null)

  const geojson = useMemo<FeatureCollection<LineString>>(() => ({
    type: 'FeatureCollection',
    features: flights.map(f => ({
      type: 'Feature',
      geometry: {
        type: 'LineString',
        coordinates: f.path.map(([lat, lon]) => [lon, lat]),
      },
      properties: { id: f.id, color: f.color, selected: f.id === selectedId },
    })),
  }), [flights, selectedId])

  const pathLayer: LayerProps = {
    id: 'flight-paths',
    type: 'line',
    paint: {
      'line-color': ['get', 'color'],
      'line-width': ['case', ['get', 'selected'], 3, 1.5],
      'line-opacity': [
        'case',
        ['get', 'selected'],
        1.0,
        selectedId ? 0.25 : 0.55,
      ],
    },
    layout: { 'line-cap': 'round', 'line-join': 'round' },
  }

  const handleMapClick = useCallback(() => {
    // Clicks on features handled by marker onClick; bare map click deselects
  }, [])

  return (
    <Map
      ref={mapRef}
      initialViewState={INITIAL_VIEW}
      mapStyle={MAP_STYLE}
      onClick={handleMapClick}
      style={{ width: '100%', height: '100%' }}
      attributionControl={false}
    >
      <Source id="flight-paths-source" type="geojson" data={geojson}>
        <Layer {...pathLayer} />
      </Source>

      {flights.map(f => (
        <Marker
          key={f.id}
          longitude={f.lon}
          latitude={f.lat}
          anchor="center"
          onClick={e => { e.originalEvent.stopPropagation(); onSelect(f.id) }}
        >
          <BalloonMarker
            color={f.color}
            status={f.status}
            selected={f.id === selectedId}
            dimmed={!!selectedId && f.id !== selectedId}
          />
        </Marker>
      ))}
    </Map>
  )
}

function BalloonMarker({
  color, status, selected, dimmed,
}: {
  color: string
  status: Flight['status']
  selected: boolean
  dimmed: boolean
}) {
  const size = selected ? 22 : 14
  const opacity = dimmed ? 0.3 : 1

  return (
    <div
      className="cursor-pointer transition-all duration-200"
      style={{ opacity, filter: selected ? `drop-shadow(0 0 6px ${color})` : undefined }}
    >
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        {status === 'ascending' && (
          <>
            <circle cx="12" cy="9" r="8" fill={`${color}30`} stroke={color} strokeWidth="1.5" />
            <circle cx="12" cy="9" r="3" fill={color} />
            <line x1="12" y1="17" x2="12" y2="22" stroke={color} strokeWidth="1.5" strokeLinecap="round" />
          </>
        )}
        {status === 'float' && (
          <>
            <circle cx="12" cy="12" r="8" fill={`${color}30`} stroke={color} strokeWidth="1.5" />
            <circle cx="12" cy="12" r="3" fill={color} />
          </>
        )}
        {status === 'descending' && (
          <>
            <circle cx="12" cy="15" r="8" fill={`${color}30`} stroke={color} strokeWidth="1.5" />
            <circle cx="12" cy="15" r="3" fill={color} />
            <line x1="12" y1="2" x2="12" y2="7" stroke={color} strokeWidth="1.5" strokeLinecap="round" />
          </>
        )}
      </svg>
    </div>
  )
}
