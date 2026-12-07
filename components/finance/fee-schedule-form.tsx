'use client'

import { ActionForm } from '@/components/action-form'
import { SelectControl, TextControl } from '@/components/form-controls'
import type { ActionState } from '@/lib/action-state'
import { FEE_KIND_LABELS } from '@/lib/labels'
import { FEE_KINDS } from '@/lib/schemas'

type FeeScheduleFormProps = {
  action: (state: ActionState, formData: FormData) => Promise<ActionState>
  academicYears: { id: string; label: string }[]
  courses: { id: string; label: string }[]
}

export function FeeScheduleForm({ action, academicYears, courses }: FeeScheduleFormProps) {
  return (
    <ActionForm action={action} submitLabel="Registar preço" pendingLabel="A registar…">
      {(errors) => (
        <div className="grid gap-4 md:grid-cols-2">
          <SelectControl
            id="fee-academicYear"
            name="academicYearId"
            label="Ano lectivo"
            required
            placeholderOption="Selecione o ano lectivo"
            error={errors.academicYearId}
            options={academicYears.map((year) => ({ value: year.id, label: year.label }))}
          />
          <SelectControl
            id="fee-course"
            name="courseId"
            label="Curso"
            required
            placeholderOption="Selecione o curso"
            error={errors.courseId}
            options={courses.map((course) => ({ value: course.id, label: course.label }))}
          />
          <SelectControl
            id="fee-kind"
            name="kind"
            label="Tipo de cobrança"
            required
            defaultValue="enrollment"
            error={errors.kind}
            options={FEE_KINDS.map((kind) => ({ value: kind, label: FEE_KIND_LABELS[kind] }))}
          />
          <TextControl
            id="fee-name"
            name="name"
            label="Designação"
            required
            placeholder="Taxa de matrícula 2026"
            error={errors.name}
          />
          <TextControl
            id="fee-amount"
            name="amountCents"
            label="Valor (MT)"
            required
            placeholder="1500,00"
            hint="Para propinas, valor de cada prestação."
            error={errors.amountCents}
          />
          <TextControl
            id="fee-installments"
            name="installments"
            label="Número de prestações"
            type="number"
            required
            defaultValue={1}
            hint="Só para propinas. Outras cobranças são de uma única vez."
            error={errors.installments}
          />
          <TextControl
            id="fee-firstDueOn"
            name="firstDueOn"
            label="Data da primeira prestação"
            type="date"
            hint="Obrigatória para propinas. As restantes vencem todos os meses."
            error={errors.firstDueOn}
          />
        </div>
      )}
    </ActionForm>
  )
}
