'use client'

import { ActionForm } from '@/components/action-form'
import { inputClass } from '@/components/form-styles'
import { Field } from '@/components/section-card'
import type { ActionState } from '@/lib/action-state'

export type RoleOption = { key: string; label: string; disabled: boolean }

export function RoleCheckboxes({
  options,
  defaultChecked,
}: {
  options: RoleOption[]
  defaultChecked: string[]
}) {
  return (
    <fieldset className="grid gap-2 sm:grid-cols-2">
      <legend className="text-sm font-medium text-foreground">Funções</legend>
      {options.map((option) => (
        <label key={option.key} className="flex items-center gap-2 text-sm text-foreground">
          <input
            type="checkbox"
            name="roles"
            value={option.key}
            defaultChecked={defaultChecked.includes(option.key)}
            disabled={option.disabled}
            className="size-4 accent-primary"
          />
          {option.label}
          {option.disabled ? (
            <span className="text-xs text-muted-foreground">(apenas Administrador Principal)</span>
          ) : null}
        </label>
      ))}
    </fieldset>
  )
}

type UserFormProps = {
  action: (state: ActionState, formData: FormData) => Promise<ActionState>
  roleOptions: RoleOption[]
}

export function UserForm({ action, roleOptions }: UserFormProps) {
  return (
    <ActionForm action={action} submitLabel="Criar utilizador" pendingLabel="A criar…">
      {(errors) => (
        <>
          <div className="grid gap-4 md:grid-cols-2">
            <Field id="user-name" label="Nome completo" error={errors.name}>
              <input
                id="user-name"
                name="name"
                required
                aria-invalid={Boolean(errors.name) || undefined}
                className={inputClass}
              />
            </Field>
            <Field id="user-email" label="Email" error={errors.email}>
              <input
                id="user-email"
                name="email"
                type="email"
                required
                autoComplete="off"
                aria-invalid={Boolean(errors.email) || undefined}
                className={inputClass}
              />
            </Field>
            <Field
              id="user-password"
              label="Palavra-passe inicial"
              hint="Mínimo de 8 caracteres. Partilhe-a com o utilizador por canal seguro."
              error={errors.password}
            >
              <input
                id="user-password"
                name="password"
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                aria-invalid={Boolean(errors.password) || undefined}
                className={inputClass}
              />
            </Field>
          </div>
          <RoleCheckboxes options={roleOptions} defaultChecked={[]} />
        </>
      )}
    </ActionForm>
  )
}
