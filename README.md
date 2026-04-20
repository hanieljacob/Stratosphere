# Stratosphere

A desktop-optimised web app for exploring atmospheric balloon flight data in real time. Built as a portfolio piece demonstrating geospatial visualisation and a modern React frontend stack.

![Dashboard showing interactive world map with 20 balloon flight paths, a filterable sidebar, and a detail panel with altitude/temperature/wind charts]

## Features

- **Interactive world map** — flight paths and balloon markers rendered via MapLibre GL, styled with CARTO Dark Matter tiles
- **Live fleet sidebar** — filterable list (ascending / float / descending) with per-balloon altitude, ascent rate, and temperature
- **Detail panel** — slide-in panel showing metrics, atmospheric layer indicator, and switchable charts (altitude profile, temperature, wind speed)
- **Full flight detail page** — dedicated route with three large charts, mini flight-path map, and atmospheric layer breakdown
- **URL-driven selection** — selected flight is reflected in the URL (`/?selected=WB-001`), so views are shareable
- **24h timeline strip** — all launches plotted across the last 24 hours at the bottom of the map
- **Realistic atmospheric data** — ISA-based temperature profiles, stratosphere inversion, pressure-altitude model

## Stack

| Layer | Tech |
|---|---|
| Framework | React 19 |
| Routing | TanStack Router v1 (type-safe, URL search params) |
| Data / caching | TanStack Query v5 (stale-while-revalidate, 60s refetch) |
| Map | react-map-gl v7 + MapLibre GL JS v4 |
| Charts | Recharts v2 |
| Styling | Tailwind CSS v4 (CSS-first `@theme` config) |
| Build | Vite 6 + TypeScript 5 |

## Getting started

```bash
cd stratosphere
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

```bash
npm run build    # production build
npm run preview  # preview production build locally
```

## Project structure

```
src/
├── lib/
│   └── flights.ts          # data types, seeded data generation, query functions
├── routes/
│   ├── __root.tsx           # root layout (topbar + outlet)
│   ├── index.tsx            # / — map dashboard
│   └── flights.$flightId.tsx  # /flights/:id — full flight detail
├── components/
│   ├── Topbar.tsx           # live clock, fleet stats
│   ├── MapView.tsx          # MapLibre map with GeoJSON paths + markers
│   ├── FlightCard.tsx       # sidebar flight item
│   ├── DetailPanel.tsx      # right-side detail drawer
│   └── AtmosphericChart.tsx # tabbed recharts area chart
├── router.ts                # TanStack Router setup + type registration
├── main.tsx                 # app entry — QueryClient + RouterProvider
└── index.css                # Tailwind v4 @theme tokens + MapLibre overrides
```

## Data model

All 20 flights are generated deterministically from a seeded PRNG so the app works without a backend. Each flight includes:

- ISA-standard temperature profile with realistic troposphere/stratosphere inversion
- Barometric pressure derived from altitude
- Simulated wind speed profile peaking in the jet stream layer (~12 km)
- Full GPS path history for the flight duration (sampled every 10 minutes)

Swap `fetchFlights` / `fetchFlight` in `src/lib/flights.ts` for real API calls — TanStack Query handles loading states, caching, and background refetch automatically.
