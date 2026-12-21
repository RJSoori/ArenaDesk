import type { ReactNode } from 'react'
import { CourtPlan } from './CourtPlan'
import { OfflineBanner } from './OfflineBanner'

/** Two-panel layout for the setup wizard and login: a court-green panel and the form. */
export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-dvh bg-background md:grid-cols-[minmax(300px,40%)_1fr]">
      <aside className="relative hidden overflow-hidden bg-turf p-10 text-white md:flex md:flex-col md:justify-between">
        <CourtPlan className="absolute -right-24 top-1/2 h-[115%] -translate-y-1/2 rotate-[8deg] text-white/30" />
        <p className="relative font-heading text-4xl font-bold tracking-tight">ArenaDesk</p>
        <p className="relative max-w-xs text-lg text-white/90">
          Bookings, pool lanes, equipment and shift handover, kept at the front desk.
        </p>
      </aside>
      <main className="flex flex-col">
        <OfflineBanner />
        <div className="flex flex-1 items-center justify-center p-6">
          <div className="w-full max-w-md">
            <p className="mb-8 font-heading text-3xl font-bold text-turf md:hidden">ArenaDesk</p>
            {children}
          </div>
        </div>
      </main>
    </div>
  )
}
