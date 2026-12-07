'use client'

import { ActionForm } from '@/components/action-form'
import { inputClass } from '@/components/form-styles'
import { Field } from '@/components/section-card'
import type { ActionState } from '@/lib/action-state'

export type ClassDefaults = {
  academicYearId?: string
  curriculumSemesterId?: string
  code?: string
  name?: string | null
  capacity?: number | null
  status?: string
}

type ClassFormProps = {
  action: (state: ActionState, formData: FormData) => Promise<ActionState>
  submitLabel: string
  idPrefix: string
  academicYears: { id: string; label: string }[]
  semesters: { id: string; label: string }[]
  defaults?: ClassDefaults
  showStatus?: boolean
  resetOnSuccess?: boolean
}

export function ClassForm({
  action,
  submitLabel,
  idPrefix,
  academicYears,
  semesters,
  defaults,
  showStatus = false,
  resetOnSuccess = true,
}: ClassFormProps) {
  const fieldId = (name: string) => `${idPrefix}-${name}`

  return (
    <ActionForm action={action} submitLabel={submitLabel} resetOnSuccess={resetOnSuccess}>
      {(errors) => (
        <div className="grid gap-4 md:grid-cols-2">
          <Field id={fieldId('academicYear')} label="Ano lectivo" error={errors.academicYearId}>
            <select
              id={fieldId('academicYear')}
              name="academicYearId"
              required
              defaultValue={defaults?.academicYearId ?? ''}
              aria-invalid={Boolean(errors.academicYearId) || undefined}
              className={inputClass}
            >
              <option value="" disabled>
                Selecione o ano lectivo
              </option>
              {academicYears.map((year) => (
                <option key={year.id} value={year.id}>
                  {year.label}
                </option>
              ))}
            </select>
          </Field>
          <Field id={fieldId('semester')} label="Semestre do plano" error={errors.curriculumSemesterId}>
            <select
              id={fieldId('semester')}
              name="curriculumSemesterId"
              required
              defaultValue={defaults?.curriculumSemesterId ?? ''}
              aria-invalid={Boolean(errors.curriculumSemesterId) || undefined}
              className={inputClass}
            >
              <option value="" disabled>
                Selecione o semestre
              </option>
              {semesters.map((semester) => (
                <option key={semester.id} value={semester.id}>
                  {semester.label}
                </option>
              ))}
            </select>
          </Field>
          <Field id={fieldId('code')} label="Código da turma" error={errors.code}>
            <input
              id={fieldId('code')}
              name="code"
              required
              defaultValue={defaults?.code}
              placeholder="A"
              aria-invalid={Boolean(errors.code) || undefined}
              className={inputClass}
            />
          </Field>
          <Field id={fieldId('name')} label="Designação" hint="Opcional." error={errors.name}>
            <input
              id={fieldId('name')}
              name="name"
              defaultValue={defaults?.name ?? ''}
              aria-invalid={Boolean(errors.name) || undefined}
              className={inputClass}
            />
          </Field>
          <Field id={fieldId('capacity')} label="Capacidade" hint="Opcional." error={errors.capacity}>
            <input
              id={fieldId('capacity')}
              name="capacity"
              type="number"
              min={1}
              defaultValue={defaults?.capacity ?? ''}
              aria-invalid={Boolean(errors.capacity) || undefined}
              className={inputClass}
            />
          </Field>
          {showStatus ? (
            <Field id={fieldId('status')} label="Estado" error={errors.status}>
              <select
                id={fieldId('status')}
                name="status"
                defaultValue={defaults?.status ?? 'open'}
                aria-invalid={Boolean(errors.status) || undefined}
                className={inputClass}
              >
                <option value="open">Aberta</option>
                <option value="closed">Fechada</option>
              </select>
            </Field>
          ) : null}
        </div>
      )}
    </ActionForm>
  )
}
