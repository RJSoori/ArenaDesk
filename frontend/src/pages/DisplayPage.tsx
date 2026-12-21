import { useQueryClient } from '@tanstack/react-query'
import { Link, useNavigate } from 'react-router-dom'
import { logout } from '@/lib/api'
import { useAuth } from '@/lib/auth'
import { useNow } from '@/lib/hooks'
import { screens } from '@/lib/screens'
import { useDashboard } from '@/lib/dashboard'

const display = screens.find((s) => s.dashboard === 'display')!

/** Full-screen, read-only page for the poolside TV. No app shell. */
export function DisplayPage() {
  const user = useAuth((s) => s.user)!
  const dashboard = useDashboard(display)
  const now = useNow(1000)
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const time = new Intl.DateTimeFormat('en-GB', { timeZone: user.arena.timezone, hour: '2-digit', minute: '2-digit' }).format(now)

  async function signOut() {
    await logout().catch(() => undefined)
    queryClient.removeQueries({ queryKey: ['dashboard'] })
    navigate('/login', { replace: true })
  }

  return (
    <div className="flex min-h-dvh flex-col bg-navy p-8 text-white md:p-12">
      <header className="flex items-start justify-between gap-6">
        <div>
          <h1 className="text-4xl font-bold md:text-5xl">{user.arena.name}</h1>
          <p className="mt-2 text-xl text-white/75">Pool</p>
        </div>
        <p className="font-heading text-6xl font-semibold tabular-nums md:text-7xl">{time}</p>
      </header>

      <main className="flex flex-1 items-center justify-center">
        {dashboard.isPending && <p className="text-2xl text-white/75">Loading…</p>}
        {dashboard.isError && <p className="text-2xl text-white/75">Reconnecting to the arena server…</p>}
        {dashboard.data?.cards.map((card) => (
          <div key={card.title} className="max-w-2xl rounded-xl border-2 border-dashed border-white/30 p-10 text-center">
            <h2 className="text-3xl font-semibold">{card.title}</h2>
            <p className="mt-3 text-xl text-white/75">{card.message}</p>
          </div>
        ))}
      </main>

      <footer className="flex justify-start">
        {user.role === 'DISPLAY' ? (
          <button onClick={signOut} className="min-h-11 rounded-md px-3 text-white/60 hover:text-white">
            Sign out
          </button>
        ) : (
          <Link to="/owner" className="flex min-h-11 items-center rounded-md px-3 text-white/60 hover:text-white">
            Leave display
          </Link>
        )}
      </footer>
    </div>
  )
}
