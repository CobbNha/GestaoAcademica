'use client'

import { ActionForm } from '@/components/action-form'
import { SelectControl, TextControl } from '@/components/form-controls'
import type { ActionState } from '@/lib/action-state'

type EnrollFormProps = {
  action: (state: ActionState, formData: FormData) => Promise<ActionState>
  versions: { id: string; label: string }[]
  classes: { id: string; label: string }[]
}

export function EnrollForm({ action, versions, classes }: EnrollFormProps) {
  return (
    <ActionForm action={action} submitLabel="Efectuar matrícula" pendingLabel="A matricular…">
      {(errors) => (
        <div className="grid gap-4 md:grid-cols-3">
          <SelectControl
            id="enroll-version"
            name="curriculumVersionId"
            label="Plano curricular"
            required
            placeholderOption="Selecione o plano"
            error={errors.curriculumVersionId}
            options={versions.map((version) => ({ value: version.id, label: version.label }))}
          />
          <TextControl
            id="enroll-year"
            name="curriculumYear"
            label="Ano curricular"
            type="number"
            required
            defaultValue={1}
            error={errors.curriculumYear}
          />
          <SelectControl
            id="enroll-class"
            name="classId"
            label="Turma"
            hint="Opcional. Apenas turmas abertas do mesmo ano lectivo e curso."
            placeholderOption="Sem turma"
            error={errors.classId}
            options={classes.map((classRow) => ({ value: classRow.id, label: classRow.label }))}
          />
        </div>
      )}
    </ActionForm>
  )
}
