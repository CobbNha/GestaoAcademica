'use client'

import { ActionForm } from '@/components/action-form'
import { inputClass } from '@/components/form-styles'
import { Field } from '@/components/section-card'
import { RoleCheckboxes, type RoleOption } from '@/components/users/user-form'
import type { ActionState } from '@/lib/action-state'

type UserRolesFormProps = {
  action: (state: ActionState, formData: FormData) => Promise<ActionState>
  roleOptions: RoleOption[]
  currentRoleKeys: string[]
  idPrefix: string
}

export function UserRolesForm({ action, roleOptions, currentRoleKeys, idPrefix }: UserRolesFormProps) {
  return (
    <ActionForm action={action} submitLabel="Guardar funções" resetOnSuccess={false}>
      {() => <RoleCheckboxes options={roleOptions} defaultChecked={currentRoleKeys} />}
    </ActionForm>
  )
}

export function UserPasswordForm({
  action,
  idPrefix,
}: {
  action: (state: ActionState, formData: FormData) => Promise<ActionState>
  idPrefix: string
}) {
  return (
    <ActionForm action={action} submitLabel="Repor palavra-passe" pendingLabel="A repor…">
      {(errors) => (
        <Field
          id={`${idPrefix}-password`}
          label="Nova palavra-passe"
          hint="Mínimo de 8 caracteres. Todas as sessões activas do utilizador serão terminadas."
          error={errors.password}
        >
          <input
            id={`${idPrefix}-password`}
            name="password"
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
            aria-invalid={Boolean(errors.password) || undefined}
            className={inputClass}
          />
        </Field>
      )}
    </ActionForm>
  )
}
