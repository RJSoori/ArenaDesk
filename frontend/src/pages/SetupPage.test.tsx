import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { json, mockFetch, renderAt } from '@/test/render'
import { SetupPage } from './SetupPage'

describe('SetupPage', () => {
  it('needs an arena name before moving to the owner step', async () => {
    renderAt('/setup', <SetupPage />)

    await userEvent.click(screen.getByRole('button', { name: 'Next: owner account' }))

    expect(screen.getByText('Arena name is required.')).toBeInTheDocument()
    expect(screen.getByText('Step 1 of 2')).toBeInTheDocument()
  })

  it('checks the passwords match before calling the server, then creates the arena', async () => {
    const fetch = mockFetch(json(201))
    renderAt('/setup', <SetupPage />)

    await userEvent.type(screen.getByLabelText('Arena name'), 'Colombo Sports Arena')
    await userEvent.click(screen.getByRole('button', { name: 'Next: owner account' }))
    await userEvent.type(screen.getByLabelText('Your name'), 'Nuwan Perera')
    await userEvent.type(screen.getByLabelText('Username'), 'owner')
    await userEvent.type(screen.getByLabelText('Password'), 'Demo@1234')
    await userEvent.type(screen.getByLabelText('Confirm password'), 'Demo@12345')
    await userEvent.click(screen.getByRole('button', { name: 'Create arena' }))

    expect(screen.getByText("Passwords don't match.")).toBeInTheDocument()
    expect(fetch).not.toHaveBeenCalled()

    await userEvent.type(screen.getByLabelText('Confirm password'), '{Backspace}')
    await userEvent.click(screen.getByRole('button', { name: 'Create arena' }))

    expect(await screen.findByText('Navigated away')).toBeInTheDocument()
    const body = JSON.parse(fetch.mock.calls[0][1]?.body as string)
    expect(body).toMatchObject({ arenaName: 'Colombo Sports Arena', timezone: 'Asia/Colombo', username: 'owner' })
    expect(body).not.toHaveProperty('confirm')
  })
})
