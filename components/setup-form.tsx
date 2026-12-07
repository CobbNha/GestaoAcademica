'use client'

import { ActionForm } from '@/components/action-form'
import { Field } from '@/components/section-card'
import { inputClass } from '@/components/form-styles'
import { createFirstAdminAction } from '@/app/actions/session'

export function SetupForm() {
  return (
    <ActionForm action={createFirstAdminAction} submitLabel="Criar Administrador Principal" pendingLabel="A criar conta…" resetOnSuccess={false}>
      {(errors) => (
        <>
          <Field id="name" label="Nome completo" error={errors.name}>
            <input id="name" name="name" required autoComplete="name" aria-invalid={Boolean(errors.name) || undefined} className={inputClass} />
          </Field>
          <Field id="email" label="Email" error={errors.email}>
            <input id="email" name="email" type="email" required autoComplete="email" aria-invalid={Boolean(errors.email) || undefined} className={inputClass} />
          </Field>
          <Field id="password" label="Palavra-passe" hint="Mínimo de 8 caracteres." error={errors.password}>
            <input id="password" name="password" type="password" required minLength={8} autoComplete="new-password" aria-invalid={Boolean(errors.password) || undefined} className={inputClass} />
          </Field>
        </>
      )}
    </ActionForm>
  )
}
