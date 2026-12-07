'use server'

import { eq } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import { runAction, type ActionState } from '@/lib/action-state'
import { recordAudit } from '@/lib/audit'
import { db } from '@/lib/db'
import { subjects } from '@/lib/db/schema'
import { DomainError } from '@/lib/errors'
import { requirePermission } from '@/lib/rbac'
import { subjectSchema } from '@/lib/schemas'

const PATH = '/subjects'

export async function createSubjectAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  return runAction(async () => {
    const actor = await requirePermission('structure:write')
    const values = subjectSchema.parse(Object.fromEntries(formData))

    await db.transaction(async (tx) => {
      const [created] = await tx.insert(subjects).values(values).returning()
      await recordAudit(tx, {
        actor,
        action: 'subject.create',
        module: 'structure',
        entityType: 'subject',
        entityId: created.id,
        after: created,
      })
    })

    revalidatePath(PATH)
    return 'Disciplina criada.'
  })
}

export async function updateSubjectAction(
  subjectId: string,
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  return runAction(async () => {
    const actor = await requirePermission('structure:write')
    const values = subjectSchema.parse(Object.fromEntries(formData))

    await db.transaction(async (tx) => {
      const [before] = await tx
        .select()
        .from(subjects)
        .where(eq(subjects.id, subjectId))
        .limit(1)
      if (!before) throw new DomainError('Disciplina não encontrada.')

      const [after] = await tx
        .update(subjects)
        .set({ ...values, updatedAt: new Date() })
        .where(eq(subjects.id, subjectId))
        .returning()
      await recordAudit(tx, {
        actor,
        action: 'subject.update',
        module: 'structure',
        entityType: 'subject',
        entityId: subjectId,
        before,
        after,
      })
    })

    revalidatePath(PATH)
    return 'Disciplina actualizada.'
  })
}

export async function deleteSubjectAction(
  subjectId: string,
  _previous: ActionState,
  _formData: FormData,
): Promise<ActionState> {
  return runAction(async () => {
    const actor = await requirePermission('structure:write')

    await db.transaction(async (tx) => {
      const [before] = await tx
        .select()
        .from(subjects)
        .where(eq(subjects.id, subjectId))
        .limit(1)
      if (!before) throw new DomainError('Disciplina não encontrada.')

      await tx.delete(subjects).where(eq(subjects.id, subjectId))
      await recordAudit(tx, {
        actor,
        action: 'subject.delete',
        module: 'structure',
        entityType: 'subject',
        entityId: subjectId,
        before,
      })
    })

    revalidatePath(PATH)
    return 'Disciplina removida.'
  })
}
