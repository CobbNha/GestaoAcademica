'use client'

import { ActionForm } from '@/components/action-form'
import { SelectControl, TextControl } from '@/components/form-controls'
import type { ActionState } from '@/lib/action-state'
import { PAYMENT_METHOD_LABELS } from '@/lib/labels'
import { PAYMENT_METHODS } from '@/lib/schemas'

type PaymentFormProps = {
  action: (state: ActionState, formData: FormData) => Promise<ActionState>
}

export function PaymentForm({ action }: PaymentFormProps) {
  return (
    <ActionForm action={action} submitLabel="Registar pagamento" pendingLabel="A registar…">
      {(errors) => (
        <div className="grid gap-4 md:grid-cols-3">
          <TextControl
            id="payment-amount"
            name="amountCents"
            label="Valor (MT)"
            required
            placeholder="1500,00"
            hint="Aplicado às cobranças mais antigas primeiro."
            error={errors.amountCents}
          />
          <SelectControl
            id="payment-method"
            name="method"
            label="Meio de pagamento"
            required
            defaultValue="numerario"
            error={errors.method}
            options={PAYMENT_METHODS.map((method) => ({ value: method, label: PAYMENT_METHOD_LABELS[method] }))}
          />
          <TextControl
            id="payment-reference"
            name="reference"
            label="Referência"
            hint="Obrigatória excepto para numerário. Não pode repetir-se no mesmo meio."
            error={errors.reference}
          />
        </div>
      )}
    </ActionForm>
  )
}
