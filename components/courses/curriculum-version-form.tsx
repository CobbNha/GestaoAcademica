'use client'

import { ActionForm } from '@/components/action-form'
import { inputClass } from '@/components/form-styles'
import { Field } from '@/components/section-card'
import type { ActionState } from '@/lib/action-state'

type CurriculumVersionFormProps = {
  action: (state: ActionState, formData: FormData) => Promise<ActionState>
  academicYears: { id: string; label: string }[]
}

export function CurriculumVersionForm({ action, academicYears }: CurriculumVersionFormProps) {
  return (
    <ActionForm action={action} submitLabel="Criar plano curricular">
      {(errors) => (
        <div className="grid gap-4 md:grid-cols-3">
          <Field id="version-code" label="Código do plano" error={errors.versionCode}>
            <input
              id="version-code"
              name="versionCode"
              required
              placeholder="2026"
              aria-invalid={Boolean(errors.versionCode) || undefined}
              className={inputClass}
            />
          </Field>
          <Field id="version-name" label="Designação" error={errors.name}>
            <input
              id="version-name"
              name="name"
              required
              placeholder="Plano de 2026"
              aria-invalid={Boolean(errors.name) || undefined}
              className={inputClass}
            />
          </Field>
          <Field
            id="version-start-year"
            label="Ano de ingresso"
            hint="Ano lectivo a que este plano se aplica."
            error={errors.startAcademicYearId}
          >
            <select
              id="version-start-year"
              name="startAcademicYearId"
              defaultValue=""
              aria-invalid={Boolean(errors.startAcademicYearId) || undefined}
              className={inputClass}
            >
              <option value="">Não definido</option>
              {academicYears.map((year) => (
                <option key={year.id} value={year.id}>
                  {year.label}
                </option>
              ))}
            </select>
          </Field>
        </div>
      )}
    </ActionForm>
  )
}
