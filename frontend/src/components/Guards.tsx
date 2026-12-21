import type { ReactNode } from 'react'
import { Link, Navigate, Outlet, useLocation } from 'react-router-dom'
import { buttonVariants } from '@/components/ui/button'
import { useAuth } from '@/lib/auth'
import { canOpen, homeFor, roleLabels, screens, type Screen } from '@/lib/screens'

export function RequireAuth() {
  const user = useAuth((s) => s.user)
  const location = useLocation()
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />
  return <Outlet />
}

export function HomeRedirect() {
  const user = useAuth((s) => s.user)
  return <Navigate to={user ? homeFor(user.role) : '/login'} replace />
}

/** Hides a screen from roles that cannot use it. The API enforces the same rule with 403. */
export function RequireRole({ screen, children }: { screen: Screen; children: ReactNode }) {
  const user = useAuth((s) => s.user)
  if (!user) return null
  if (canOpen(screen, user.role)) return children
  const home = homeFor(user.role)
  const homeLabel = screens.find((s) => s.path === home)?.label ?? 'my screen'
  return (
    <section className="mx-auto max-w-lg py-16 text-center">
      <h1 className="text-3xl font-bold">Not allowed</h1>
      <p className="mt-3 text-lg text-muted-foreground">
        {roleLabels[user.role]} accounts can't open {screen.label}. Ask the arena owner if you need access.
      </p>
      <Link to={home} className={buttonVariants({ className: 'mt-8' })}>
        Go to {homeLabel}
      </Link>
    </section>
  )
}
