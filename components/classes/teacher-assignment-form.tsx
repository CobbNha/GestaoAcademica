'use client'

import { ActionForm } from '@/components/action-form'
import { SelectControl } from '@/components/form-controls'
import type { ActionState } from '@/lib/action-state'

type TeacherAssignmentFormProps = {
  action: (state: ActionState, formData: FormData) => Promise<ActionState>
  teachers: { id: string; label: string }[]
  defaultTeacherId: string | null
  idPrefix: string
}

export function TeacherAssignmentForm({
  action,
  teachers,
  defaultTeacherId,
  idPrefix,
}: TeacherAssignmentFormProps) {
  return (
    <ActionForm action={action} submitLabel="Guardar" pendingLabel="A guardar…" resetOnSuccess={false}>
      {(errors) => (
        <SelectControl
          id={`${idPrefix}-teacher`}
          name="userId"
          label="Docente"
          placeholderOption="Sem docente"
          defaultValue={defaultTeacherId}
          error={errors.userId}
          options={teachers.map((teacher) => ({ value: teacher.id, label: teacher.label }))}
        />
      )}
    </ActionForm>
  )
}
