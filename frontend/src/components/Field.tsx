import type { ComponentProps } from 'react'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

type FieldProps = ComponentProps<'input'> & { name: string; label: string; error?: string; hint?: string }

/** Labelled input with its error message wired up for screen readers. */
export function Field({ name, label, error, hint, ...input }: FieldProps) {
  const describedBy = error ? `${name}-error` : hint ? `${name}-hint` : undefined
  return (
    <div className="grid gap-1.5">
      <Label htmlFor={name} className="text-base">
        {label}
      </Label>
      <Input id={name} name={name} aria-invalid={!!error} aria-describedby={describedBy} {...input} />
      {error ? (
        <p id={`${name}-error`} className="text-sm font-medium text-destructive">
          {error}
        </p>
      ) : (
        hint && (
          <p id={`${name}-hint`} className="text-sm text-muted-foreground">
            {hint}
          </p>
        )
      )}
    </div>
  )
}

export function FormError({ message }: { message?: string }) {
  if (!message) return null
  return (
    <p role="alert" className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2.5 font-medium text-destructive">
      {message}
    </p>
  )
}
