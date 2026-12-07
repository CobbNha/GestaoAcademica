import { asc, desc, eq, sql } from 'drizzle-orm'
import { db } from '@/lib/db'
import {
  academicYears,
  applicants,
  courses,
  feeSchedules,
  paymentAllocations,
  payments,
  students,
  charges,
} from '@/lib/db/schema'
import { getAccountBalances, todayIso } from '@/lib/finance'

const CHARGE_BALANCES = sql`charge_balances AS (
  SELECT c.id, c.applicant_id, c.amount_cents, c.due_on,
    COALESCE(SUM(a.amount_cents) FILTER (WHERE p.status = 'valid'), 0) AS paid_cents
  FROM charges c
  LEFT JOIN payment_allocations a ON a.charge_id = c.id
  LEFT JOIN payments p ON p.id = a.payment_id
  WHERE c.status = 'open'
  GROUP BY c.id
)`

export type FinanceSummary = {
  outstandingCents: number
  accountsOverdue: number
  collectedThisMonthCents: number
}

export type AccountSummary = {
  applicant_id: string
  full_name: string
  id_document_number: string
  student_code: string | null
  charges_count: number
  charged_cents: number
  paid_cents: number
  outstanding_cents: number
  overdue_charges: number
}

export async function getFinanceSummary(): Promise<FinanceSummary> {
  const today = todayIso()
  const balanceResult = await db.execute(sql`
    WITH ${CHARGE_BALANCES}
    SELECT
      COALESCE(SUM(amount_cents - paid_cents) FILTER (WHERE amount_cents > paid_cents), 0)::int AS outstanding_cents,
      COUNT(DISTINCT applicant_id) FILTER (WHERE amount_cents > paid_cents AND due_on < ${today}::date)::int AS accounts_overdue
    FROM charge_balances`)
  const collectedResult = await db.execute(sql`
    SELECT COALESCE(SUM(amount_cents), 0)::int AS total
    FROM payments
    WHERE status = 'valid' AND paid_on >= date_trunc('month', ${today}::date)`)

  const balance = balanceResult.rows[0] as { outstanding_cents: number; accounts_overdue: number }
  const collected = collectedResult.rows[0] as { total: number }
  return {
    outstandingCents: Number(balance.outstanding_cents),
    accountsOverdue: Number(balance.accounts_overdue),
    collectedThisMonthCents: Number(collected.total),
  }
}

export async function getAccounts(): Promise<AccountSummary[]> {
  const today = todayIso()
  const result = await db.execute(sql`
    WITH ${CHARGE_BALANCES}
    SELECT
      ap.id AS applicant_id,
      ap.full_name,
      ap.id_document_number,
      st.student_code,
      COUNT(cb.id)::int AS charges_count,
      COALESCE(SUM(cb.amount_cents), 0)::int AS charged_cents,
      COALESCE(SUM(cb.paid_cents), 0)::int AS paid_cents,
      COALESCE(SUM(cb.amount_cents - cb.paid_cents) FILTER (WHERE cb.amount_cents > cb.paid_cents), 0)::int AS outstanding_cents,
      COUNT(cb.id) FILTER (WHERE cb.amount_cents > cb.paid_cents AND cb.due_on < ${today}::date)::int AS overdue_charges
    FROM charge_balances cb
    JOIN applicants ap ON ap.id = cb.applicant_id
    LEFT JOIN students st ON st.applicant_id = ap.id
    GROUP BY ap.id, ap.full_name, ap.id_document_number, st.student_code
    ORDER BY ap.full_name`)
  return result.rows as AccountSummary[]
}

export async function getAccountHeader(applicantId: string) {
  const [row] = await db
    .select({
      id: applicants.id,
      fullName: applicants.fullName,
      idDocumentNumber: applicants.idDocumentNumber,
      studentCode: students.studentCode,
    })
    .from(applicants)
    .leftJoin(students, eq(students.applicantId, applicants.id))
    .where(eq(applicants.id, applicantId))
    .limit(1)
  return row ?? null
}

export async function getAccountCharges(applicantId: string) {
  return db.transaction((tx) => getAccountBalances(tx, applicantId))
}

export function getApplicantPayments(applicantId: string) {
  return db
    .select()
    .from(payments)
    .where(eq(payments.applicantId, applicantId))
    .orderBy(desc(payments.createdAt))
}

export async function getPaymentReceipt(paymentId: string) {
  const [payment] = await db
    .select({
      id: payments.id,
      applicantId: payments.applicantId,
      receiptNumber: payments.receiptNumber,
      amountCents: payments.amountCents,
      method: payments.method,
      reference: payments.reference,
      paidOn: payments.paidOn,
      status: payments.status,
      cancelledReason: payments.cancelledReason,
      receivedBy: payments.receivedBy,
      fullName: applicants.fullName,
      idDocumentNumber: applicants.idDocumentNumber,
      studentCode: students.studentCode,
    })
    .from(payments)
    .innerJoin(applicants, eq(applicants.id, payments.applicantId))
    .leftJoin(students, eq(students.applicantId, applicants.id))
    .where(eq(payments.id, paymentId))
    .limit(1)
  if (!payment) return null

  const lines = await db
    .select({
      description: charges.description,
      amountCents: paymentAllocations.amountCents,
    })
    .from(paymentAllocations)
    .innerJoin(charges, eq(charges.id, paymentAllocations.chargeId))
    .where(eq(paymentAllocations.paymentId, paymentId))
    .orderBy(asc(charges.dueOn))

  return { payment, lines }
}

export function getFeeSchedules() {
  return db
    .select({
      id: feeSchedules.id,
      kind: feeSchedules.kind,
      name: feeSchedules.name,
      amountCents: feeSchedules.amountCents,
      installments: feeSchedules.installments,
      firstDueOn: feeSchedules.firstDueOn,
      academicYearCode: academicYears.code,
      courseCode: courses.code,
    })
    .from(feeSchedules)
    .innerJoin(academicYears, eq(academicYears.id, feeSchedules.academicYearId))
    .innerJoin(courses, eq(courses.id, feeSchedules.courseId))
    .orderBy(asc(academicYears.code), asc(courses.code), asc(feeSchedules.name))
}
