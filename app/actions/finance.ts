'use server'

import { eq } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import { runAction, type ActionState } from '@/lib/action-state'
import { recordAudit } from '@/lib/audit'
import { db } from '@/lib/db'
import { applicants, feeSchedules, payments } from '@/lib/db/schema'
import { DomainError } from '@/lib/errors'
import { allocatePayment, nextReceiptNumber } from '@/lib/finance'
import { requirePermission } from '@/lib/rbac'
import {
  feeScheduleSchema,
  paymentCancellationSchema,
  paymentSchema,
} from '@/lib/schemas'

export async function createFeeScheduleAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  return runAction(async () => {
    const actor = await requirePermission('finance:write')
    const values = feeScheduleSchema.parse(Object.fromEntries(formData))

    await db.transaction(async (tx) => {
      const [schedule] = await tx
        .insert(feeSchedules)
        .values({
          academicYearId: values.academicYearId,
          courseId: values.courseId,
          kind: values.kind,
          name: values.name,
          amountCents: values.amountCents,
          installments: values.kind === 'tuition' ? values.installments : 1,
          firstDueOn: values.firstDueOn ?? null,
        })
        .returning()

      await recordAudit(tx, {
        actor,
        action: 'fee_schedule.create',
        module: 'finance',
        entityType: 'fee_schedule',
        entityId: schedule.id,
        after: { kind: schedule.kind, name: schedule.name, amountCents: schedule.amountCents },
      })
    })

    revalidatePath('/finance/fees')
    return 'Preço registado.'
  })
}

export async function deleteFeeScheduleAction(
  feeScheduleId: string,
  _previous: ActionState,
  _formData: FormData,
): Promise<ActionState> {
  return runAction(async () => {
    const actor = await requirePermission('finance:write')

    await db.transaction(async (tx) => {
      const [before] = await tx
        .select()
        .from(feeSchedules)
        .where(eq(feeSchedules.id, feeScheduleId))
        .limit(1)
      if (!before) throw new DomainError('Preço não encontrado.')

      await tx.delete(feeSchedules).where(eq(feeSchedules.id, feeScheduleId))

      await recordAudit(tx, {
        actor,
        action: 'fee_schedule.delete',
        module: 'finance',
        entityType: 'fee_schedule',
        entityId: feeScheduleId,
        before: { kind: before.kind, name: before.name, amountCents: before.amountCents },
      })
    })

    revalidatePath('/finance/fees')
    return 'Preço removido.'
  })
}

export async function registerPaymentAction(
  applicantId: string,
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  return runAction(async () => {
    const actor = await requirePermission('finance:write')
    const values = paymentSchema.parse(Object.fromEntries(formData))

    const receiptNumber = await db.transaction(async (tx) => {
      const number = await nextReceiptNumber(tx)
      const [payment] = await tx
        .insert(payments)
        .values({
          receiptNumber: number,
          applicantId,
          amountCents: values.amountCents,
          method: values.method,
          reference: values.reference ?? null,
          receivedBy: actor.email,
          status: 'valid',
        })
        .returning()

      await allocatePayment(tx, {
        paymentId: payment.id,
        applicantId,
        amountCents: values.amountCents,
      })

      await recordAudit(tx, {
        actor,
        action: 'payment.create',
        module: 'finance',
        entityType: 'payment',
        entityId: payment.id,
        after: {
          receiptNumber: number,
          applicantId,
          amountCents: values.amountCents,
          method: values.method,
          reference: values.reference ?? null,
        },
      })

      return number
    })

    revalidatePath('/finance')
    revalidatePath('/finance/accounts')
    revalidatePath(`/finance/accounts/${applicantId}`)
    return `Pagamento registado. Recibo ${receiptNumber}.`
  })
}

export async function cancelPaymentAction(
  paymentId: string,
  applicantId: string,
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  return runAction(async () => {
    const actor = await requirePermission('finance:write')
    const { reason } = paymentCancellationSchema.parse(Object.fromEntries(formData))

    await db.transaction(async (tx) => {
      await tx
        .select({ id: applicants.id })
        .from(applicants)
        .where(eq(applicants.id, applicantId))
        .for('update')

      const [before] = await tx
        .select()
        .from(payments)
        .where(eq(payments.id, paymentId))
        .limit(1)
      if (!before) throw new DomainError('Pagamento não encontrado.')
      if (before.status === 'cancelled') throw new DomainError('Este pagamento já foi anulado.')

      await tx
        .update(payments)
        .set({ status: 'cancelled', cancelledReason: reason, updatedAt: new Date() })
        .where(eq(payments.id, paymentId))

      await recordAudit(tx, {
        actor,
        action: 'payment.cancel',
        module: 'finance',
        entityType: 'payment',
        entityId: paymentId,
        before: { receiptNumber: before.receiptNumber, status: before.status, amountCents: before.amountCents },
        after: { status: 'cancelled' },
        reason,
      })
    })

    revalidatePath('/finance')
    revalidatePath('/finance/accounts')
    revalidatePath(`/finance/accounts/${applicantId}`)
    return 'Pagamento anulado. Os valores voltam a ficar em aberto.'
  })
}
