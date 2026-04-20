export type FlightStatus = 'ascending' | 'float' | 'descending'

export interface LaunchSite {
  name: string
  lat: number
  lon: number
}

export interface Flight {
  id: string
  site: LaunchSite
  status: FlightStatus
  currentAlt: number
  maxAlt: number
  ascentRate: number
  temp: number
  pressure: number
  windSpeed: number
  duration: number
  lat: number
  lon: number
  launchTime: number
  path: [number, number, number][]  // [lat, lon, alt]
  altSeries: number[]
  tempSeries: number[]
  windSeries: number[]
  color: string
}

const LAUNCH_SITES: LaunchSite[] = [
  { name: 'Fairbanks, AK',   lat: 64.84,  lon: -147.72 },
  { name: 'Reykjavik, IS',   lat: 64.13,  lon: -21.82  },
  { name: 'Barrow, AK',      lat: 71.29,  lon: -156.78 },
  { name: 'Tromsø, NO',      lat: 69.64,  lon:  18.95  },
  { name: 'Nuuk, GL',        lat: 64.18,  lon: -51.72  },
  { name: 'Yellowknife, CA', lat: 62.45,  lon: -114.37 },
  { name: 'Svalbard, NO',    lat: 78.22,  lon:  15.65  },
  { name: 'Churchill, CA',   lat: 58.77,  lon: -94.16  },
  { name: 'Nome, AK',        lat: 64.50,  lon: -165.41 },
  { name: 'Tiksi, RU',       lat: 71.64,  lon: 128.87  },
  { name: 'Lena Delta, RU',  lat: 73.18,  lon: 123.50  },
  { name: 'Pevek, RU',       lat: 69.70,  lon: 170.31  },
]

const STATUSES: FlightStatus[] = ['ascending', 'ascending', 'ascending', 'float', 'float', 'descending']

const COLORS = [
  '#4f8ef7', '#f76faa', '#4fd4a0', '#f7c94f', '#af7ff7',
  '#f7804f', '#4fc4f7', '#f74f6f', '#8ef74f', '#f74fc4',
  '#4ff7c4', '#f7af4f', '#7f4ff7', '#f7f74f', '#4ff77f',
  '#f74faf', '#4faff7', '#f7af7f', '#af4ff7', '#7ff7f7',
]

function seededRand(seed: number) {
  let s = seed
  return () => {
    s = (s * 16807 + 0) % 2147483647
    return (s - 1) / 2147483646
  }
}

function tempAtAlt(altKm: number, seed: number): number {
  const r = seededRand(seed)
  if (altKm < 11)  return 15 - 6.5 * altKm + (r() - 0.5) * 4
  if (altKm < 20)  return -56.5 + (r() - 0.5) * 3
  if (altKm < 32)  return -56.5 + (altKm - 20) * 1.0 + (r() - 0.5) * 3
  if (altKm < 47)  return -44.5 + (altKm - 32) * 2.8 + (r() - 0.5) * 4
  return -2.5 + (r() - 0.5) * 5
}

function pressureAtAlt(altKm: number): number {
  return 1013.25 * Math.pow(1 - 0.0065 * altKm * 1000 / 288.15, 5.2561)
}

function windAtAlt(altKm: number, seed: number): number {
  const r = seededRand(seed + 77)
  const base = altKm < 12 ? 15 + altKm * 3 : altKm < 25 ? 50 - (altKm - 12) * 1.5 : 30 + altKm * 0.5
  return Math.max(0, base + (r() - 0.5) * 20)
}

function generateFlight(id: number, siteSeed: number): Flight {
  const r = seededRand(siteSeed)
  const site = LAUNCH_SITES[id % LAUNCH_SITES.length]
  const status = STATUSES[Math.floor(r() * STATUSES.length)]

  const hoursAgo = r() * 18 + 1
  const launchTime = Date.now() - hoursAgo * 3_600_000

  let maxAlt: number, currentAlt: number, ascentRate: number
  if (status === 'ascending') {
    currentAlt = r() * 25 + 5
    maxAlt = currentAlt
    ascentRate = 4 + r() * 3
  } else if (status === 'float') {
    currentAlt = 25 + r() * 13
    maxAlt = currentAlt
    ascentRate = (r() - 0.5) * 0.5
  } else {
    maxAlt = 25 + r() * 15
    currentAlt = r() * maxAlt * 0.6
    ascentRate = -(3 + r() * 8)
  }

  const steps = Math.floor(hoursAgo * 6)
  let lat = site.lat, lon = site.lon
  const path: [number, number, number][] = []

  for (let i = 0; i <= steps; i++) {
    const frac = i / steps
    const rp = seededRand(siteSeed + i * 17)
    lat += (rp() - 0.46) * 0.18
    lon += (rp() - 0.44) * 0.22
    let alt: number
    if (status === 'ascending') {
      alt = currentAlt * frac
    } else if (status === 'float') {
      alt = i < steps * 0.4 ? maxAlt * (i / (steps * 0.4)) : maxAlt + (rp() - 0.5) * 0.5
    } else {
      alt = i < steps * 0.4
        ? maxAlt * (i / (steps * 0.4))
        : maxAlt * (1 - ((i - steps * 0.4) / (steps * 0.6)) * 0.6)
    }
    path.push([lat, lon, Math.max(0, alt)])
  }

  const altSeries: number[]  = []
  const tempSeries: number[] = []
  const windSeries: number[] = []
  for (let i = 0; i <= 50; i++) {
    const a = (currentAlt * i) / 50
    altSeries.push(a)
    tempSeries.push(tempAtAlt(a, siteSeed + i))
    windSeries.push(windAtAlt(a, siteSeed + i))
  }

  const last = path[path.length - 1]
  return {
    id: `WB-${String(id + 1).padStart(3, '0')}`,
    site,
    status,
    currentAlt: +currentAlt.toFixed(2),
    maxAlt: +maxAlt.toFixed(2),
    ascentRate: +ascentRate.toFixed(1),
    temp: +tempAtAlt(currentAlt, siteSeed).toFixed(1),
    pressure: +pressureAtAlt(currentAlt).toFixed(1),
    windSpeed: +windAtAlt(currentAlt, siteSeed).toFixed(1),
    duration: +hoursAgo.toFixed(1),
    lat: +last[0].toFixed(4),
    lon: +last[1].toFixed(4),
    launchTime,
    path,
    altSeries,
    tempSeries,
    windSeries,
    color: COLORS[id % COLORS.length],
  }
}

export const ALL_FLIGHTS: Flight[] = Array.from({ length: 20 }, (_, i) =>
  generateFlight(i, (i + 1) * 31337)
)

export async function fetchFlights(): Promise<Flight[]> {
  await new Promise(r => setTimeout(r, 400))
  return ALL_FLIGHTS
}

export async function fetchFlight(id: string): Promise<Flight> {
  await new Promise(r => setTimeout(r, 200))
  const flight = ALL_FLIGHTS.find(f => f.id === id)
  if (!flight) throw new Error(`Flight ${id} not found`)
  return flight
}

export const ATMOS_LAYERS = [
  { name: 'Troposphere',  range: '0–12 km',  color: '#4f8ef7', min: 0,  max: 12       },
  { name: 'Stratosphere', range: '12–50 km', color: '#3dcf8c', min: 12, max: 50       },
  { name: 'Mesosphere',   range: '50–80 km', color: '#f7c94f', min: 50, max: 80       },
  { name: 'Thermosphere', range: '80+ km',   color: '#f76f6f', min: 80, max: Infinity },
] as const

export function currentLayer(altKm: number) {
  return ATMOS_LAYERS.find(l => altKm >= l.min && altKm < l.max) ?? ATMOS_LAYERS[0]
}
