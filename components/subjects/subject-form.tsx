'use client'

import { ActionForm } from '@/components/action-form'
import { inputClass } from '@/components/form-styles'
import { Field } from '@/components/section-card'
import type { ActionState } from '@/lib/action-state'

export type SubjectDefaults = {
  code?: string
  name?: string
  description?: string | null
  workloadHours?: number
  credits?: number | null
}

type SubjectFormProps = {
  action: (state: ActionState, formData: FormData) => Promise<ActionState>
  submitLabel: string
  idPrefix: string
  defaults?: SubjectDefaults
  resetOnSuccess?: boolean
}

export function SubjectForm({
  action,
  submitLabel,
  idPrefix,
  defaults,
  resetOnSuccess = true,
}: SubjectFormProps) {
  const fieldId = (name: string) => `${idPrefix}-${name}`

  return (
    <ActionForm action={action} submitLabel={submitLabel} resetOnSuccess={resetOnSuccess}>
      {(errors) => (
        <div className="grid gap-4 md:grid-cols-2">
          <Field id={fieldId('code')} label="Código" error={errors.code}>
            <input
              id={fieldId('code')}
              name="code"
              required
              defaultValue={defaults?.code}
              aria-invalid={Boolean(errors.code) || undefined}
              className={inputClass}
            />
          </Field>
          <Field id={fieldId('name')} label="Nome da disciplina" error={errors.name}>
            <input
              id={fieldId('name')}
              name="name"
              required
              defaultValue={defaults?.name}
              aria-invalid={Boolean(errors.name) || undefined}
              className={inputClass}
            />
          </Field>
          <Field id={fieldId('workloadHours')} label="Carga horária (horas)" error={errors.workloadHours}>
            <input
              id={fieldId('workloadHours')}
              name="workloadHours"
              type="number"
              min={1}
              required
              defaultValue={defaults?.workloadHours}
              aria-invalid={Boolean(errors.workloadHours) || undefined}
              className={inputClass}
            />
          </Field>
          <Field id={fieldId('credits')} label="Créditos" hint="Opcional." error={errors.credits}>
            <input
              id={fieldId('credits')}
              name="credits"
              type="number"
              min={0}
              defaultValue={defaults?.credits ?? ''}
              aria-invalid={Boolean(errors.credits) || undefined}
              className={inputClass}
            />
          </Field>
          <div className="md:col-span-2">
            <Field id={fieldId('description')} label="Descrição" error={errors.description}>
              <textarea
                id={fieldId('description')}
                name="description"
                rows={2}
                defaultValue={defaults?.description ?? ''}
                aria-invalid={Boolean(errors.description) || undefined}
                className={inputClass}
              />
            </Field>
          </div>
        </div>
      )}
    </ActionForm>
  )
}
