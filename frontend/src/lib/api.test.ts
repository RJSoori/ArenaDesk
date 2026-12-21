import { describe, expect, it } from 'vitest'
import { json, mockFetch } from '@/test/render'
import { api, ApiError } from './api'
import { useAuth } from './auth'

describe('api', () => {
  it('refreshes an expired access token once and retries the request', async () => {
    useAuth.getState().setToken('expired')
    const fetch = mockFetch(json(401, {}), json(200, { accessToken: 'fresh' }), json(200, { ok: true }))

    await expect(api('/api/me')).resolves.toEqual({ ok: true })

    expect(fetch.mock.calls[1][0]).toBe('/api/auth/refresh')
    expect(new Headers(fetch.mock.calls[1][1]?.headers).has('Authorization')).toBe(false)
    expect(new Headers(fetch.mock.calls[2][1]?.headers).get('Authorization')).toBe('Bearer fresh')
  })

  it('signs the user out when the refresh fails', async () => {
    useAuth.getState().setToken('expired')
    mockFetch(json(401, {}), json(401, { detail: 'Your session has ended. Please sign in again.' }), json(401, {}))

    await expect(api('/api/me')).rejects.toBeInstanceOf(ApiError)
    expect(useAuth.getState().accessToken).toBeNull()
  })

  it('exposes problem-details messages and field errors', async () => {
    mockFetch(json(400, { detail: 'Please check the highlighted fields.', errors: { username: 'Too short.' } }))

    const error = (await api('/api/setup', { method: 'POST', body: '{}' }).catch((e) => e)) as ApiError

    expect(error.message).toBe('Please check the highlighted fields.')
    expect(error.fieldErrors).toEqual({ username: 'Too short.' })
  })
})
