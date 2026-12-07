'use client'

import { ActionForm } from '@/components/action-form'
import { SelectControl, TextareaControl } from '@/components/form-controls'
import type { ActionState } from '@/lib/action-state'
import { APPLICATION_STATUS_LABELS } from '@/lib/labels'
import type { ApplicationStatus } from '@/lib/schemas'

const DECIDABLE_STATUSES: ApplicationStatus[] = [
  'under_review',
  'documents_incomplete',
  'approved',
  'rejected',
]

type ApplicationDecisionFormProps = {
  action: (state: ActionState, formData: FormData) => Promise<ActionState>
  currentStatus: ApplicationStatus
}

export function ApplicationDecisionForm({ action, currentStatus }: ApplicationDecisionFormProps) {
  return (
    <ActionForm action={action} submitLabel="Registar decisão" resetOnSuccess={false}>
      {(errors) => (
        <>
          <SelectControl
            id="decision-status"
            name="status"
            label="Nova situação"
            required
            error={errors.status}
            defaultValue={currentStatus}
            options={DECIDABLE_STATUSES.map((status) => ({
              value: status,
              label: APPLICATION_STATUS_LABELS[status],
            }))}
          />
          <TextareaControl
            id="decision-reason"
            name="decisionReason"
            label="Justificação"
            hint="Obrigatória para rejeitar a candidatura."
            error={errors.decisionReason ?? errors.form}
          />
        </>
      )}
    </ActionForm>
  )
}
