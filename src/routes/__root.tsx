import { Outlet } from '@tanstack/react-router'
import { Topbar } from '../components/Topbar'

export function Root() {
  return (
    <div className="flex flex-col h-full" style={{ background: 'var(--color-bg)' }}>
      <Topbar />
      <div className="flex-1 min-h-0">
        <Outlet />
      </div>
    </div>
  )
}
