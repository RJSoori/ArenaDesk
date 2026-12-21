import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render } from '@testing-library/react'
import type { ReactNode } from 'react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { vi } from 'vitest'
import type { Role, User } from '@/lib/auth'

export function renderAt(path: string, element: ReactNode, state?: unknown) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } })
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[{ pathname: path, state }]}>
        <Routes>
          <Route path={path} element={element} />
          <Route path="*" element={<p>Navigated away</p>} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

export const userWith = (role: Role): User => ({
  id: 'u1',
  username: 'dilani',
  fullName: 'Dilani Fernando',
  role,
  arena: { id: 'a1', name: 'Colombo Sports Arena', timezone: 'Asia/Colombo' },
})

export function json(status: number, body?: unknown) {
  return new Response(body === undefined ? null : JSON.stringify(body), {
    status,
    headers: { 'Content-Type': status >= 400 ? 'application/problem+json' : 'application/json' },
  })
}

/** Replaces fetch with a queue of responses and returns the mock to inspect calls. */
export function mockFetch(...responses: Response[]) {
  const mock = vi.fn<typeof fetch>()
  responses.forEach((r) => mock.mockResolvedValueOnce(r))
  vi.stubGlobal('fetch', mock)
  return mock
}
