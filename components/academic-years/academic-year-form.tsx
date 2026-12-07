'use client'

import { ActionForm } from '@/components/action-form'
import { inputClass } from '@/components/form-styles'
import { Field } from '@/components/section-card'
import type { ActionState } from '@/lib/action-state'

export type AcademicYearDefaults = {
  code?: string
  name?: string
  startDate?: string
  endDate?: string
  enrollmentStart?: string | null
  enrollmentEnd?: string | null
}

type AcademicYearFormProps = {
  action: (state: ActionState, formData: FormData) => Promise<ActionState>
  submitLabel: string
  idPrefix: string
  defaults?: AcademicYearDefaults
  resetOnSuccess?: boolean
}

export function AcademicYearForm({
  action,
  submitLabel,
  idPrefix,
  defaults,
  resetOnSuccess = true,
}: AcademicYearFormProps) {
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
              placeholder="2026/2027"
              aria-invalid={Boolean(errors.code) || undefined}
              className={inputClass}
            />
          </Field>
          <Field id={fieldId('name')} label="Designação" error={errors.name}>
            <input
              id={fieldId('name')}
              name="name"
              required
              defaultValue={defaults?.name}
              aria-invalid={Boolean(errors.name) || undefined}
              className={inputClass}
            />
          </Field>
          <Field id={fieldId('startDate')} label="Data de início" error={errors.startDate}>
            <input
              id={fieldId('startDate')}
              name="startDate"
              type="date"
              required
              defaultValue={defaults?.startDate}
              aria-invalid={Boolean(errors.startDate) || undefined}
              className={inputClass}
            />
          </Field>
          <Field id={fieldId('endDate')} label="Data de fim" error={errors.endDate}>
            <input
              id={fieldId('endDate')}
              name="endDate"
              type="date"
              required
              defaultValue={defaults?.endDate}
              aria-invalid={Boolean(errors.endDate) || undefined}
              className={inputClass}
            />
          </Field>
          <Field
            id={fieldId('enrollmentStart')}
            label="Início das inscrições"
            hint="Opcional."
            error={errors.enrollmentStart}
          >
            <input
              id={fieldId('enrollmentStart')}
              name="enrollmentStart"
              type="date"
              defaultValue={defaults?.enrollmentStart ?? ''}
              aria-invalid={Boolean(errors.enrollmentStart) || undefined}
              className={inputClass}
            />
          </Field>
          <Field
            id={fieldId('enrollmentEnd')}
            label="Fim das inscrições"
            hint="Opcional."
            error={errors.enrollmentEnd}
          >
            <input
              id={fieldId('enrollmentEnd')}
              name="enrollmentEnd"
              type="date"
              defaultValue={defaults?.enrollmentEnd ?? ''}
              aria-invalid={Boolean(errors.enrollmentEnd) || undefined}
              className={inputClass}
            />
          </Field>
        </div>
      )}
    </ActionForm>
  )
}
