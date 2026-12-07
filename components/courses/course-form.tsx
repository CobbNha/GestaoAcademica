'use client'

import { ActionForm } from '@/components/action-form'
import { inputClass } from '@/components/form-styles'
import { Field } from '@/components/section-card'
import type { ActionState } from '@/lib/action-state'
import {
  COURSE_LEVEL_LABELS,
  COURSE_MODALITY_LABELS,
  COURSE_REGIME_LABELS,
  COURSE_STATUS_LABELS,
  DURATION_UNIT_LABELS,
} from '@/lib/labels'
import {
  COURSE_LEVELS,
  COURSE_MODALITIES,
  COURSE_REGIMES,
  COURSE_STATUSES,
  DURATION_UNITS,
} from '@/lib/schemas'

export type CourseDefaults = {
  code: string
  name: string
  description: string | null
  level: string
  area: string | null
  degree: string | null
  duration: number
  durationUnit: string
  modality: string
  regime: string
  vacancies: number | null
  status: string
}

type CourseFormProps = {
  action: (state: ActionState, formData: FormData) => Promise<ActionState>
  submitLabel: string
  idPrefix: string
  defaults?: Partial<CourseDefaults>
  showStatus?: boolean
  resetOnSuccess?: boolean
}

export function CourseForm({
  action,
  submitLabel,
  idPrefix,
  defaults,
  showStatus = false,
  resetOnSuccess = true,
}: CourseFormProps) {
  const fieldId = (name: string) => `${idPrefix}-${name}`

  return (
    <ActionForm action={action} submitLabel={submitLabel} resetOnSuccess={resetOnSuccess}>
      {(errors) => (
        <div className="grid gap-4 md:grid-cols-2">
          <Field id={fieldId('code')} label="Código do curso" error={errors.code}>
            <input
              id={fieldId('code')}
              name="code"
              required
              defaultValue={defaults?.code}
              aria-invalid={Boolean(errors.code) || undefined}
              className={inputClass}
            />
          </Field>
          <Field id={fieldId('name')} label="Nome completo" error={errors.name}>
            <input
              id={fieldId('name')}
              name="name"
              required
              defaultValue={defaults?.name}
              aria-invalid={Boolean(errors.name) || undefined}
              className={inputClass}
            />
          </Field>
          <Field id={fieldId('level')} label="Nível académico" error={errors.level}>
            <select
              id={fieldId('level')}
              name="level"
              required
              defaultValue={defaults?.level ?? 'licenciatura'}
              aria-invalid={Boolean(errors.level) || undefined}
              className={inputClass}
            >
              {COURSE_LEVELS.map((level) => (
                <option key={level} value={level}>
                  {COURSE_LEVEL_LABELS[level]}
                </option>
              ))}
            </select>
          </Field>
          <Field id={fieldId('area')} label="Área de formação" error={errors.area}>
            <input
              id={fieldId('area')}
              name="area"
              defaultValue={defaults?.area ?? ''}
              aria-invalid={Boolean(errors.area) || undefined}
              className={inputClass}
            />
          </Field>
          <Field id={fieldId('degree')} label="Grau académico" error={errors.degree}>
            <input
              id={fieldId('degree')}
              name="degree"
              defaultValue={defaults?.degree ?? ''}
              aria-invalid={Boolean(errors.degree) || undefined}
              className={inputClass}
            />
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field id={fieldId('duration')} label="Duração" error={errors.duration}>
              <input
                id={fieldId('duration')}
                name="duration"
                type="number"
                min={1}
                required
                defaultValue={defaults?.duration}
                aria-invalid={Boolean(errors.duration) || undefined}
                className={inputClass}
              />
            </Field>
            <Field id={fieldId('durationUnit')} label="Unidade" error={errors.durationUnit}>
              <select
                id={fieldId('durationUnit')}
                name="durationUnit"
                required
                defaultValue={defaults?.durationUnit ?? 'years'}
                aria-invalid={Boolean(errors.durationUnit) || undefined}
                className={inputClass}
              >
                {DURATION_UNITS.map((unit) => (
                  <option key={unit} value={unit}>
                    {DURATION_UNIT_LABELS[unit]}
                  </option>
                ))}
              </select>
            </Field>
          </div>
          <Field id={fieldId('modality')} label="Modalidade" error={errors.modality}>
            <select
              id={fieldId('modality')}
              name="modality"
              required
              defaultValue={defaults?.modality ?? 'presencial'}
              aria-invalid={Boolean(errors.modality) || undefined}
              className={inputClass}
            >
              {COURSE_MODALITIES.map((modality) => (
                <option key={modality} value={modality}>
                  {COURSE_MODALITY_LABELS[modality]}
                </option>
              ))}
            </select>
          </Field>
          <Field id={fieldId('regime')} label="Regime" error={errors.regime}>
            <select
              id={fieldId('regime')}
              name="regime"
              required
              defaultValue={defaults?.regime ?? 'laboral'}
              aria-invalid={Boolean(errors.regime) || undefined}
              className={inputClass}
            >
              {COURSE_REGIMES.map((regime) => (
                <option key={regime} value={regime}>
                  {COURSE_REGIME_LABELS[regime]}
                </option>
              ))}
            </select>
          </Field>
          <Field
            id={fieldId('vacancies')}
            label="Número de vagas"
            hint="Opcional."
            error={errors.vacancies}
          >
            <input
              id={fieldId('vacancies')}
              name="vacancies"
              type="number"
              min={0}
              defaultValue={defaults?.vacancies ?? ''}
              aria-invalid={Boolean(errors.vacancies) || undefined}
              className={inputClass}
            />
          </Field>
          {showStatus ? (
            <Field id={fieldId('status')} label="Estado" error={errors.status}>
              <select
                id={fieldId('status')}
                name="status"
                defaultValue={defaults?.status ?? 'active'}
                aria-invalid={Boolean(errors.status) || undefined}
                className={inputClass}
              >
                {COURSE_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {COURSE_STATUS_LABELS[status]}
                  </option>
                ))}
              </select>
            </Field>
          ) : null}
          <div className="md:col-span-2">
            <Field id={fieldId('description')} label="Descrição" error={errors.description}>
              <textarea
                id={fieldId('description')}
                name="description"
                rows={3}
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
