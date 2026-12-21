import { useAuth, type User } from './auth'

/** An error from the API, carrying the problem-details message and any field errors. */
export class ApiError extends Error {
  readonly status: number
  readonly fieldErrors: Record<string, string>

  constructor(status: number, message: string, fieldErrors: Record<string, string> = {}) {
    super(message)
    this.status = status
    this.fieldErrors = fieldErrors
  }
}

export async function api<T>(path: string, init: RequestInit = {}, retry = true): Promise<T> {
  const token = useAuth.getState().accessToken
  const headers = new Headers(init.headers)
  if (init.body) headers.set('Content-Type', 'application/json')
  // Auth endpoints never get the Bearer header: an expired token there would be rejected before the cookie is read.
  if (token && !path.startsWith('/api/auth/')) headers.set('Authorization', `Bearer ${token}`)

  let res: Response
  try {
    res = await fetch(path, { ...init, headers, credentials: 'same-origin' })
  } catch {
    throw new ApiError(0, "Can't reach the server. Check the connection and try again.")
  }

  if (res.status === 401 && retry && token && (await refreshSession())) {
    return api<T>(path, init, false)
  }
  if (!res.ok) {
    const problem = await res.json().catch(() => ({}))
    throw new ApiError(res.status, problem.detail ?? `Request failed (${res.status}).`, problem.errors)
  }
  const text = await res.text()
  return (text ? JSON.parse(text) : undefined) as T
}

let refreshing: Promise<boolean> | null = null

/**
 * Swaps the refresh cookie for a new access token. Only one refresh runs at a time, across tabs too:
 * the cookie is shared, so a waiting tab sends the already-rotated token instead of a stale one.
 */
export function refreshSession(): Promise<boolean> {
  refreshing ??= (navigator.locks ? navigator.locks.request('arenadesk-refresh', doRefresh) : doRefresh()).finally(
    () => (refreshing = null),
  )
  return refreshing
}

async function doRefresh(): Promise<boolean> {
  try {
    const { accessToken } = await api<{ accessToken: string }>('/api/auth/refresh', { method: 'POST' }, false)
    useAuth.getState().setToken(accessToken)
    return true
  } catch {
    useAuth.getState().clear()
    return false
  }
}

export async function login(username: string, password: string): Promise<User> {
  const { accessToken } = await api<{ accessToken: string }>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ username, password }),
  })
  useAuth.getState().setToken(accessToken)
  return loadMe()
}

export async function loadMe(): Promise<User> {
  const user = await api<User>('/api/me')
  useAuth.getState().setUser(user)
  return user
}

export async function logout(): Promise<void> {
  try {
    await api('/api/auth/logout', { method: 'POST' })
  } finally {
    useAuth.getState().clear()
  }
}
