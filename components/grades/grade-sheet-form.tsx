'use client'

import { ActionForm } from '@/components/action-form'
import { TextControl } from '@/components/form-controls'
import type { ActionState } from '@/lib/action-state'

type GradeSheetSubject = {
  curriculumSubjectId: string
  code: string
  name: string
  semesterNumber: number
  value: number | null
}

type GradeSheetFormProps = {
  action: (state: ActionState, formData: FormData) => Promise<ActionState>
  subjects: GradeSheetSubject[]
}

export function GradeSheetForm({ action, subjects }: GradeSheetFormProps) {
  return (
    <ActionForm action={action} submitLabel="Guardar notas" pendingLabel="A guardar…" resetOnSuccess={false}>
      {() => (
        <div className="grid gap-4 md:grid-cols-2">
          {subjects.map((subject) => {
            const fieldName = `grade-${subject.curriculumSubjectId}`
            return (
              <TextControl
                key={subject.curriculumSubjectId}
                id={fieldName}
                name={fieldName}
                label={`${subject.code} · ${subject.name} (semestre ${subject.semesterNumber})`}
                placeholder="0 a 20"
                hint="Deixe em branco para não alterar."
                defaultValue={subject.value}
              />
            )
          })}
        </div>
      )}
    </ActionForm>
  )
}
