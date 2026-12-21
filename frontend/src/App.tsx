import { useQuery } from '@tanstack/react-query'
import type { ReactNode } from 'react'
import { Link, Navigate, Route, Routes } from 'react-router-dom'
import { AppShell } from '@/components/AppShell'
import { HomeRedirect, RequireAuth, RequireRole } from '@/components/Guards'
import { Button, buttonVariants } from '@/components/ui/button'
import { api, loadMe, refreshSession } from '@/lib/api'
import { useAuth } from '@/lib/auth'
import { screens } from '@/lib/screens'
import { DashboardPage } from '@/pages/DashboardPage'
import { DisplayPage } from '@/pages/DisplayPage'
import { LoginPage } from '@/pages/LoginPage'
import { SetupPage } from '@/pages/SetupPage'

type Boot = { setupNeeded: boolean; arenaName: string | null }

/** On first load: is the arena set up, and does the refresh cookie still hold a valid session? */
function useBoot() {
  return useQuery({
    queryKey: ['boot'],
    queryFn: async () => {
      const status = await api<Boot>('/api/setup/status')
      if (!status.setupNeeded && !useAuth.getState().user && (await refreshSession())) {
        await loadMe().catch(() => useAuth.getState().clear())
      }
      return status
    },
    retry: false,
    staleTime: Infinity,
  })
}

function FullScreen({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 p-6 text-center">
      <h1 className="text-2xl font-bold">{title}</h1>
      {children}
    </main>
  )
}

export default function App() {
  const boot = useBoot()

  if (boot.isPending) return <FullScreen title="Loading ArenaDesk…" />
  if (boot.isError)
    return (
      <FullScreen title="Can't reach the arena server">
        <p className="text-muted-foreground">{boot.error.message}</p>
        <Button onClick={() => boot.refetch()}>Try again</Button>
      </FullScreen>
    )

  // No redirect here: the wizard navigates to /login itself and must not be bounced back before boot updates.
  if (boot.data.setupNeeded) return <SetupPage />


  const display = screens.find((s) => s.dashboard === 'display')!
  return (
    <Routes>
      <Route path="/setup" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<LoginPage arenaName={boot.data.arenaName} />} />
      <Route element={<RequireAuth />}>
        <Route path="/" element={<HomeRedirect />} />
        <Route path="/display" element={<RequireRole screen={display}><DisplayPage /></RequireRole>} />
        <Route element={<AppShell />}>
          {screens
            .filter((s) => s !== display)
            .map((s) => (
              <Route key={s.path} path={s.path} element={<RequireRole screen={s}><DashboardPage screen={s} /></RequireRole>} />
            ))}
          <Route
            path="*"
            element={
              <FullScreen title="Page not found">
                <Link to="/" className={buttonVariants()}>Go to my dashboard</Link>
              </FullScreen>
            }
          />
        </Route>
      </Route>
    </Routes>
  )
}
