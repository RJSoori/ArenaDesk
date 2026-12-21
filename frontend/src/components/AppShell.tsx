import { useQueryClient } from '@tanstack/react-query'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { logout } from '@/lib/api'
import { useAuth } from '@/lib/auth'
import { canOpen, roleLabels, screens } from '@/lib/screens'
import { cn } from '@/lib/utils'
import { Clock } from './Clock'
import { OfflineBanner } from './OfflineBanner'

export function AppShell() {
  const user = useAuth((s) => s.user)!
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  async function signOut() {
    await logout().catch(() => undefined)
    queryClient.removeQueries({ queryKey: ['dashboard'] })
    navigate('/login', { replace: true })
  }

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[15rem_1fr]">
      {/* Sidebar on landscape tablets and laptops, a top strip on portrait tablets. */}
      <nav aria-label="Main" className="flex items-center bg-sidebar text-sidebar-foreground lg:flex-col lg:items-stretch">
        <p className="shrink-0 px-4 font-heading text-xl font-bold text-white lg:px-6 lg:pb-4 lg:pt-6 lg:text-2xl">ArenaDesk</p>
        <ul className="flex gap-1 overflow-x-auto p-2 lg:flex-col lg:p-3">
          {screens
            .filter((s) => canOpen(s, user.role))
            .map((s) => (
              <li key={s.path} className="shrink-0">
                <NavLink
                  to={s.path}
                  className={({ isActive }) =>
                    cn(
                      'flex min-h-11 items-center whitespace-nowrap rounded-md border-b-4 border-transparent px-3 font-medium lg:border-b-0 lg:border-l-4',
                      isActive ? 'border-turf bg-sidebar-accent text-white' : 'hover:bg-sidebar-accent/60',
                    )
                  }
                >
                  {s.label}
                </NavLink>
              </li>
            ))}
        </ul>
      </nav>

      <div className="flex min-w-0 flex-col">
        <header className="flex min-h-16 flex-wrap items-center gap-x-6 gap-y-2 border-b bg-card px-4 py-2 md:px-8">
          <p className="mr-auto truncate font-heading text-xl font-semibold">{user.arena.name}</p>
          <Clock timeZone={user.arena.timezone} />
          <div className="leading-tight">
            <p className="font-medium">{user.fullName}</p>
            <p className="text-sm text-muted-foreground">{roleLabels[user.role]}</p>
          </div>
          <Button variant="outline" onClick={signOut}>
            Sign out
          </Button>
        </header>
        <OfflineBanner />
        <main className="flex-1 p-4 md:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
