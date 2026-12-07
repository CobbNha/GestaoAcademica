'use client'

import { ActionForm } from '@/components/action-form'
import { Field } from '@/components/section-card'
import { inputClass } from '@/components/form-styles'
import { signInAction } from '@/app/actions/session'

export function SignInForm() {
  return (
    <ActionForm action={signInAction} submitLabel="Entrar" pendingLabel="A verificar…" resetOnSuccess={false}>
      {(errors) => (
        <>
          <Field id="email" label="Email" error={errors.email}>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              aria-invalid={Boolean(errors.email) || undefined}
              className={inputClass}
            />
          </Field>
          <Field id="password" label="Palavra-passe" error={errors.password}>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              aria-invalid={Boolean(errors.password) || undefined}
              className={inputClass}
            />
          </Field>
        </>
      )}
    </ActionForm>
  )
}
