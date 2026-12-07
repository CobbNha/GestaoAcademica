'use client'

import { ActionForm } from '@/components/action-form'
import { TextareaControl } from '@/components/form-controls'
import type { ActionState } from '@/lib/action-state'

type CancelPaymentFormProps = {
  action: (state: ActionState, formData: FormData) => Promise<ActionState>
  receiptNumber: string
}

export function CancelPaymentForm({ action, receiptNumber }: CancelPaymentFormProps) {
  return (
    <ActionForm action={action} submitLabel={`Anular recibo ${receiptNumber}`} pendingLabel="A anular…" resetOnSuccess={false}>
      {(errors) => (
        <TextareaControl
          id={`cancel-${receiptNumber}-reason`}
          name="reason"
          label="Motivo da anulação"
          required
          error={errors.reason}
        />
      )}
    </ActionForm>
  )
}
