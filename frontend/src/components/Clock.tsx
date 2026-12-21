import { useNow } from '@/lib/hooks'
import { cn } from '@/lib/utils'

/** Arena-local date and time. 24-hour until the time-format setting arrives in Step 02. */
export function Clock({ timeZone, className }: { timeZone: string; className?: string }) {
  const now = useNow()
  const time = new Intl.DateTimeFormat('en-GB', { timeZone, hour: '2-digit', minute: '2-digit' }).format(now)
  const date = new Intl.DateTimeFormat('en-GB', { timeZone, weekday: 'short', day: 'numeric', month: 'short' }).format(now)
  return (
    <time dateTime={now.toISOString()} className={cn('flex flex-col items-end leading-tight', className)}>
      <span className="font-heading text-2xl font-semibold tabular-nums">{time}</span>
      <span className="text-sm text-muted-foreground">{date}</span>
    </time>
  )
}
