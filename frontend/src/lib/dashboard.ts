import { useQuery } from '@tanstack/react-query'
import { api } from './api'
import type { Screen } from './screens'

export type Dashboard = { title: string; cards: { title: string; message: string }[] }

export function useDashboard(screen: Screen) {
  return useQuery({
    queryKey: ['dashboard', screen.dashboard],
    queryFn: () => api<Dashboard>(`/api/dashboards/${screen.dashboard}`),
  })
}
