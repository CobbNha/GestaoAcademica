import { db } from '@/lib/db'
import { auditLogs } from '@/lib/db/schema'

export type AuditModule =
  | 'auth'
  | 'structure'
  | 'users'
  | 'admissions'
  | 'students'
  | 'enrollments'
  | 'finance'
  | 'grades'

export type DbTransaction = Parameters<Parameters<typeof db.transaction>[0]>[0]

type AuditEntry = {
  actor: { id: string; email: string }
  action: string
  module: AuditModule
  entityType: string
  entityId?: string | null
  before?: unknown
  after?: unknown
  reason?: string | null
}

export async function recordAudit(tx: DbTransaction, entry: AuditEntry) {
  await tx.insert(auditLogs).values({
    actorUserId: entry.actor.id,
    actorEmail: entry.actor.email,
    action: entry.action,
    module: entry.module,
    entityType: entry.entityType,
    entityId: entry.entityId ?? null,
    beforeData: entry.before ?? null,
    afterData: entry.after ?? null,
    reason: entry.reason ?? null,
  })
}
