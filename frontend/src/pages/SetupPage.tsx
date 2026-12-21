import { useMutation, useQueryClient } from '@tanstack/react-query'
import { type FormEvent, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AuthLayout } from '@/components/AuthLayout'
import { Field, FormError } from '@/components/Field'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { api, ApiError } from '@/lib/api'

const empty = {
  arenaName: '',
  address: '',
  phone: '',
  timezone: 'Asia/Colombo',
  ownerName: '',
  username: '',
  password: '',
  confirm: '',
}
type Form = typeof empty
type Errors = Partial<Record<keyof Form, string>>

const arenaFields: (keyof Form)[] = ['arenaName', 'address', 'phone', 'timezone']

function validateArena(f: Form): Errors {
  const e: Errors = {}
  if (!f.arenaName.trim()) e.arenaName = 'Arena name is required.'
  if (!/^[0-9 +()-]{0,20}$/.test(f.phone)) e.phone = 'Use digits only, e.g. 0112 581 234.'
  return e
}

function validateOwner(f: Form): Errors {
  const e: Errors = {}
  if (!f.ownerName.trim()) e.ownerName = 'Owner name is required.'
  if (!/^[a-zA-Z0-9._-]{3,40}$/.test(f.username)) e.username = '3–40 letters, digits, dots, dashes or underscores.'
  if (f.password.length < 8) e.password = 'Password must be at least 8 characters.'
  else if (f.password !== f.confirm) e.confirm = "Passwords don't match."
  return e
}

/** First-run wizard: step 1 arena details, step 2 the owner account. Only reachable while no arena exists. */
export function SetupPage() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [step, setStep] = useState<1 | 2>(1)
  const [form, setForm] = useState(empty)
  const [errors, setErrors] = useState<Errors>({})
  const timezones = useMemo(() => Intl.supportedValuesOf('timeZone'), [])

  const create = useMutation({
    mutationFn: () => {
      const { confirm: _confirm, ...body } = form
      return api('/api/setup', { method: 'POST', body: JSON.stringify(body) })
    },
    onSuccess: () => {
      navigate('/login', { replace: true, state: { username: form.username.toLowerCase(), created: true } })
      queryClient.setQueryData(['boot'], { setupNeeded: false, arenaName: form.arenaName.trim() })
    },
    onError: (error) => {
      if (error instanceof ApiError && Object.keys(error.fieldErrors ?? {}).length) {
        setErrors(error.fieldErrors)
        if (Object.keys(error.fieldErrors).some((k) => arenaFields.includes(k as keyof Form))) setStep(1)
      }
    },
  })

  const set = (key: keyof Form) => (e: { target: { value: string } }) => setForm({ ...form, [key]: e.target.value })

  function next(e: FormEvent) {
    e.preventDefault()
    const found = validateArena(form)
    setErrors(found)
    if (Object.keys(found).length === 0) setStep(2)
  }

  function submit(e: FormEvent) {
    e.preventDefault()
    const found = validateOwner(form)
    setErrors(found)
    if (Object.keys(found).length === 0) create.mutate()
  }

  return (
    <AuthLayout>
      <p className="font-medium text-turf">Step {step} of 2</p>
      <h1 className="mt-1 text-3xl font-bold">{step === 1 ? 'Set up your arena' : 'Create the owner account'}</h1>
      <p className="mt-2 text-muted-foreground">
        {step === 1
          ? 'This runs once. You can change these details later in arena settings.'
          : 'The owner manages staff, resources, prices and settings. Keep this password safe.'}
      </p>

      {step === 1 ? (
        <form onSubmit={next} className="mt-8 grid gap-5" noValidate>
          <Field name="arenaName" label="Arena name" autoFocus value={form.arenaName} onChange={set('arenaName')} error={errors.arenaName} />
          <Field name="address" label="Address (optional)" value={form.address} onChange={set('address')} error={errors.address} />
          <Field name="phone" label="Phone (optional)" type="tel" inputMode="tel" value={form.phone} onChange={set('phone')} error={errors.phone} />
          <div className="grid gap-1.5">
            <Label htmlFor="timezone" className="text-base">
              Timezone
            </Label>
            <select
              id="timezone"
              value={form.timezone}
              onChange={set('timezone')}
              className="h-11 rounded-lg border border-input bg-card px-3 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              {timezones.map((tz) => (
                <option key={tz}>{tz}</option>
              ))}
            </select>
          </div>
          <Button type="submit" size="lg">
            Next: owner account
          </Button>
        </form>
      ) : (
        <form onSubmit={submit} className="mt-8 grid gap-5" noValidate>
          <Field name="ownerName" label="Your name" autoFocus autoComplete="name" value={form.ownerName} onChange={set('ownerName')} error={errors.ownerName} />
          <Field
            name="username"
            label="Username"
            autoComplete="username"
            autoCapitalize="none"
            hint="Used to sign in, e.g. nuwan or owner."
            value={form.username}
            onChange={set('username')}
            error={errors.username}
          />
          <Field name="password" label="Password" type="password" autoComplete="new-password" hint="At least 8 characters." value={form.password} onChange={set('password')} error={errors.password} />
          <Field name="confirm" label="Confirm password" type="password" autoComplete="new-password" value={form.confirm} onChange={set('confirm')} error={errors.confirm} />
          <FormError message={create.error?.message} />
          <div className="grid grid-cols-[auto_1fr] gap-3">
            <Button type="button" variant="outline" size="lg" onClick={() => setStep(1)}>
              Back
            </Button>
            <Button type="submit" size="lg" disabled={create.isPending}>
              {create.isPending ? 'Creating arena…' : 'Create arena'}
            </Button>
          </div>
        </form>
      )}
    </AuthLayout>
  )
}
