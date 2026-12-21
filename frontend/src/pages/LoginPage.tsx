import { useMutation } from '@tanstack/react-query'
import { type FormEvent, useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { AuthLayout } from '@/components/AuthLayout'
import { Field, FormError } from '@/components/Field'
import { Button } from '@/components/ui/button'
import { login } from '@/lib/api'
import { useAuth } from '@/lib/auth'
import { homeFor } from '@/lib/screens'

type LoginState = { from?: string; username?: string; created?: boolean } | null

export function LoginPage({ arenaName }: { arenaName: string | null }) {
  const user = useAuth((s) => s.user)
  const navigate = useNavigate()
  const state = useLocation().state as LoginState
  const [username, setUsername] = useState(state?.username ?? '')
  const [password, setPassword] = useState('')

  const signIn = useMutation({
    mutationFn: () => login(username, password),
    onSuccess: (me) => navigate(state?.from && state.from !== '/' ? state.from : homeFor(me.role), { replace: true }),
    onError: () => setPassword(''),
  })

  if (user && !signIn.isPending) return <Navigate to={homeFor(user.role)} replace />

  function submit(e: FormEvent) {
    e.preventDefault()
    signIn.mutate()
  }

  return (
    <AuthLayout>
      <h1 className="text-3xl font-bold">Sign in</h1>
      {arenaName && <p className="mt-1 text-lg text-muted-foreground">{arenaName}</p>}
      {state?.created && (
        <p role="status" className="mt-6 rounded-md bg-secondary px-3 py-2.5 font-medium">
          Arena created. Sign in with the owner account you just set up.
        </p>
      )}
      <form onSubmit={submit} className="mt-8 grid gap-5" noValidate>
        <Field
          name="username"
          label="Username"
          autoComplete="username"
          autoCapitalize="none"
          autoFocus={!state?.username}
          required
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        />
        <Field
          name="password"
          label="Password"
          type="password"
          autoComplete="current-password"
          autoFocus={!!state?.username}
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <FormError message={signIn.error?.message} />
        <Button type="submit" size="lg" disabled={signIn.isPending || !username || !password}>
          {signIn.isPending ? 'Signing in…' : 'Sign in'}
        </Button>
      </form>
    </AuthLayout>
  )
}
