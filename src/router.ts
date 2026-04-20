import {
  createRouter,
  createRootRoute,
  createRoute,
} from '@tanstack/react-router'
import { Root } from './routes/__root'
import { DashboardComponent } from './routes/index'
import { FlightDetailComponent } from './routes/flights.$flightId'

export const rootRoute = createRootRoute({ component: Root })

export const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: DashboardComponent,
  validateSearch: (search: Record<string, unknown>) => ({
    selected: typeof search.selected === 'string' ? search.selected : undefined,
  }),
})

export const flightDetailRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/flights/$flightId',
  component: FlightDetailComponent,
})

const routeTree = rootRoute.addChildren([indexRoute, flightDetailRoute])

export const router = createRouter({ routeTree })

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}
