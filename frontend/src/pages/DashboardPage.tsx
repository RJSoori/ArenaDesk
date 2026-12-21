import { Button } from '@/components/ui/button'
import { useAuth } from '@/lib/auth'
import { useDashboard } from '@/lib/dashboard'
import type { Screen } from '@/lib/screens'

function greeting(timeZone: string) {
  const hour = Number(new Intl.DateTimeFormat('en-GB', { timeZone, hour: 'numeric', hourCycle: 'h23' }).format(new Date()))
  return hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'
}

export function DashboardPage({ screen }: { screen: Screen }) {
  const user = useAuth((s) => s.user)!
  const dashboard = useDashboard(screen)

  return (
    <section className="mx-auto max-w-5xl">
      <h1 className="text-3xl font-bold">{dashboard.data?.title ?? screen.label}</h1>
      <p className="mt-1 text-lg text-muted-foreground">
        {greeting(user.arena.timezone)}, {user.fullName.split(' ')[0]}.
      </p>

      {dashboard.isPending && <p className="mt-8 text-muted-foreground">Loading…</p>}

      {dashboard.isError && (
        <div role="alert" className="mt-8 rounded-lg border border-destructive/30 bg-destructive/10 p-5">
          <p className="font-medium text-destructive">{dashboard.error.message}</p>
          <Button variant="outline" className="mt-4" onClick={() => dashboard.refetch()}>
            Try again
          </Button>
        </div>
      )}

      {dashboard.data && dashboard.data.cards.length === 0 && (
        <p className="mt-8 text-muted-foreground">Nothing to show here yet.</p>
      )}

      {dashboard.data && dashboard.data.cards.length > 0 && (
        <ul className="mt-8 grid gap-4 md:grid-cols-2">
          {dashboard.data.cards.map((card) => (
            <li key={card.title} className="rounded-lg border-2 border-dashed border-input/70 p-5">
              <div className="flex items-start justify-between gap-3">
                <h2 className="text-xl font-semibold">{card.title}</h2>
                <span className="shrink-0 rounded-full bg-muted px-2.5 py-0.5 text-sm font-medium text-muted-foreground">
                  Not built yet
                </span>
              </div>
              <p className="mt-2 text-muted-foreground">{card.message}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
