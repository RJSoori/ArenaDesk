import { useOnline } from '@/lib/hooks'

export function OfflineBanner() {
  const online = useOnline()
  if (online) return null
  return (
    <div role="status" className="bg-signal px-4 py-2 text-center font-medium text-white">
      Offline. Nothing can be saved until the connection is back.
    </div>
  )
}
