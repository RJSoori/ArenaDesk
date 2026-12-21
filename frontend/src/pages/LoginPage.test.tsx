import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { useAuth } from '@/lib/auth'
import { json, mockFetch, renderAt, userWith } from '@/test/render'
import { LoginPage } from './LoginPage'

describe('LoginPage', () => {
  it('shows the server error for a wrong password and clears the password field', async () => {
    mockFetch(json(401, { status: 401, detail: 'Invalid username or password.' }))
    renderAt('/login', <LoginPage arenaName="Colombo Sports Arena" />)

    await userEvent.type(screen.getByLabelText('Username'), 'dilani')
    await userEvent.type(screen.getByLabelText('Password'), 'wrong-password')
    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid username or password.')
    expect(screen.getByLabelText('Password')).toHaveValue('')
    expect(useAuth.getState().user).toBeNull()
  })

  it('signs in, loads the user and leaves the login page', async () => {
    const fetch = mockFetch(json(200, { accessToken: 'token-1', expiresInSeconds: 900 }), json(200, userWith('FRONT_DESK')))
    renderAt('/login', <LoginPage arenaName="Colombo Sports Arena" />)

    await userEvent.type(screen.getByLabelText('Username'), 'dilani')
    await userEvent.type(screen.getByLabelText('Password'), 'Demo@1234{Enter}')

    expect(await screen.findByText('Navigated away')).toBeInTheDocument()
    expect(useAuth.getState().user?.role).toBe('FRONT_DESK')
    const meHeaders = new Headers(fetch.mock.calls[1][1]?.headers)
    expect(meHeaders.get('Authorization')).toBe('Bearer token-1')
  })
})
