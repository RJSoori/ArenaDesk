import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { useAuth } from '@/lib/auth'
import { screens } from '@/lib/screens'
import { renderAt, userWith } from '@/test/render'
import { RequireAuth, RequireRole } from './Guards'

const owner = screens.find((s) => s.path === '/owner')!

describe('RequireRole', () => {
  it('shows "Not allowed" when a front desk user opens the owner dashboard', () => {
    useAuth.getState().setUser(userWith('FRONT_DESK'))
    renderAt('/owner', <RequireRole screen={owner}><p>Owner content</p></RequireRole>)

    expect(screen.getByRole('heading', { name: 'Not allowed' })).toBeInTheDocument()
    expect(screen.queryByText('Owner content')).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Go to Front desk' })).toHaveAttribute('href', '/desk')
  })

  it('shows the screen to a role that may open it', () => {
    useAuth.getState().setUser(userWith('OWNER'))
    renderAt('/owner', <RequireRole screen={owner}><p>Owner content</p></RequireRole>)

    expect(screen.getByText('Owner content')).toBeInTheDocument()
  })
})

describe('RequireAuth', () => {
  it('sends signed-out users to the login page', () => {
    renderAt('/desk', <RequireAuth />)

    expect(screen.getByText('Navigated away')).toBeInTheDocument()
  })
})
