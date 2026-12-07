'use client'

import { ActionForm } from '@/components/action-form'
import { inputClass } from '@/components/form-styles'
import { Field } from '@/components/section-card'
import type { ActionState } from '@/lib/action-state'

type SemesterSubjectFormProps = {
  action: (state: ActionState, formData: FormData) => Promise<ActionState>
  subjects: { id: string; label: string }[]
  idPrefix: string
}

export function SemesterSubjectForm({ action, subjects, idPrefix }: SemesterSubjectFormProps) {
  const fieldId = (name: string) => `${idPrefix}-${name}`

  return (
    <ActionForm action={action} submitLabel="Adicionar ao semestre" pendingLabel="A adicionar…">
      {(errors) => (
        <>
          <Field id={fieldId('subject')} label="Disciplina" error={errors.subjectId}>
            <select
              id={fieldId('subject')}
              name="subjectId"
              required
              defaultValue=""
              aria-invalid={Boolean(errors.subjectId) || undefined}
              className={inputClass}
            >
              <option value="" disabled>
                Selecione uma disciplina
              </option>
              {subjects.map((subject) => (
                <option key={subject.id} value={subject.id}>
                  {subject.label}
                </option>
              ))}
            </select>
          </Field>
          <label className="flex items-center gap-2 text-sm text-foreground">
            <input name="isMandatory" type="checkbox" defaultChecked className="size-4 accent-primary" />
            Disciplina obrigatória
          </label>
        </>
      )}
    </ActionForm>
  )
}
