import { and, asc, eq, inArray, ne, sql } from 'drizzle-orm'
import { db } from '@/lib/db'
import {
  applicants,
  charges,
  feeSchedules,
  paymentAllocations,
  payments,
} from '@/lib/db/schema'
import { DomainError } from '@/lib/errors'
import { formatMoney } from '@/lib/money'
import type { FeeKind } from '@/lib/schemas'

export type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0]

export type ChargeBalance = {
  id: string
  kind: string
  description: string
  amountCents: number
  paidCents: number
  dueOn: string
}

type ChargeOrigin = {
  applicantId: string
  academicYearId: string
  courseId: string
  applicationId?: string
  enrollmentId?: string
}

const ACCOUNT_TIME_ZONE = 'Africa/Maputo'

export function todayIso() {
  return new Intl.DateTimeFormat('en-CA', { timeZone: ACCOUNT_TIME_ZONE }).format(new Date())
}

export function addMonths(isoDate: string, months: number) {
  const [year, month, day] = isoDate.split('-').map(Number)
  const target = new Date(Date.UTC(year, month - 1 + months, 1))
  const lastDay = new Date(
    Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0),
  ).getUTCDate()
  const dueDay = Math.min(day, lastDay)
  return [
    target.getUTCFullYear(),
    String(target.getUTCMonth() + 1).padStart(2, '0'),
    String(dueDay).padStart(2, '0'),
  ].join('-')
}

export function outstandingOf(balance: ChargeBalance) {
  return balance.amountCents - balance.paidCents
}

export async function getAccountBalances(tx: Tx, applicantId: string): Promise<ChargeBalance[]> {
  return tx
    .select({
      id: charges.id,
      kind: charges.kind,
      description: charges.description,
      amountCents: charges.amountCents,
      dueOn: charges.dueOn,
      paidCents: sql<number>`coalesce(sum(${paymentAllocations.amountCents}) filter (where ${payments.status} = 'valid'), 0)`.mapWith(Number),
    })
    .from(charges)
    .leftJoin(paymentAllocations, eq(paymentAllocations.chargeId, charges.id))
    .leftJoin(payments, eq(payments.id, paymentAllocations.paymentId))
    .where(and(eq(charges.applicantId, applicantId), eq(charges.status, 'open')))
    .groupBy(charges.id)
    .orderBy(asc(charges.dueOn), asc(charges.description))
}

export async function hasOverdueDebt(applicantId: string) {
  return db.transaction(async (tx) => {
    const balances = await getAccountBalances(tx, applicantId)
    const today = todayIso()
    return balances.some((balance) => outstandingOf(balance) > 0 && balance.dueOn < today)
  })
}

async function createChargesFromSchedules(tx: Tx, origin: ChargeOrigin, kinds: FeeKind[]) {
  const schedules = await tx
    .select()
    .from(feeSchedules)
    .where(
      and(
        eq(feeSchedules.academicYearId, origin.academicYearId),
        eq(feeSchedules.courseId, origin.courseId),
        inArray(feeSchedules.kind, kinds),
      ),
    )

  const today = todayIso()
  const rows = schedules.flatMap((schedule) => {
    const base = {
      applicantId: origin.applicantId,
      applicationId: origin.applicationId ?? null,
      enrollmentId: origin.enrollmentId ?? null,
      feeScheduleId: schedule.id,
      kind: schedule.kind,
      amountCents: schedule.amountCents,
    }
    if (schedule.kind !== 'tuition') {
      return [{ ...base, description: schedule.name, dueOn: today }]
    }
    const firstDueOn = schedule.firstDueOn ?? today
    return Array.from({ length: schedule.installments }, (_, index) => ({
      ...base,
      description: `${schedule.name} · ${index + 1}/${schedule.installments}`,
      dueOn: addMonths(firstDueOn, index),
    }))
  })

  if (rows.length > 0) await tx.insert(charges).values(rows)
}

export async function createApplicationCharges(tx: Tx, origin: ChargeOrigin) {
  await createChargesFromSchedules(tx, origin, ['application'])
}

export async function createEnrollmentCharges(tx: Tx, origin: ChargeOrigin) {
  await createChargesFromSchedules(tx, origin, ['enrollment', 'tuition'])
}

export async function nextReceiptNumber(tx: Tx) {
  const result = await tx.execute(sql`SELECT nextval('receipt_number_seq') AS value`)
  const value = Number((result.rows[0] as { value: string | number }).value)
  return `RC-${String(value).padStart(6, '0')}`
}

export async function allocatePayment(
  tx: Tx,
  input: { paymentId: string; applicantId: string; amountCents: number },
) {
  await tx
    .select({ id: applicants.id })
    .from(applicants)
    .where(eq(applicants.id, input.applicantId))
    .for('update')

  const open = (await getAccountBalances(tx, input.applicantId))
    .map((balance) => ({ ...balance, outstandingCents: outstandingOf(balance) }))
    .filter((balance) => balance.outstandingCents > 0)

  const totalOutstanding = open.reduce((sum, balance) => sum + balance.outstandingCents, 0)
  if (input.amountCents > totalOutstanding) {
    throw new DomainError(
      `O valor excede o saldo em aberto da conta (${formatMoney(totalOutstanding)}).`,
    )
  }

  let remaining = input.amountCents
  const allocations: { paymentId: string; chargeId: string; amountCents: number }[] = []
  for (const balance of open) {
    if (remaining === 0) break
    const amountCents = Math.min(balance.outstandingCents, remaining)
    allocations.push({ paymentId: input.paymentId, chargeId: balance.id, amountCents })
    remaining -= amountCents
  }

  await tx.insert(paymentAllocations).values(allocations)
}
