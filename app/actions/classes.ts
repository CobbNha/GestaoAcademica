'use server'

import { eq } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import { runAction, type ActionState } from '@/lib/action-state'
import { recordAudit } from '@/lib/audit'
import { db } from '@/lib/db'
import { classes } from '@/lib/db/schema'
import { DomainError } from '@/lib/errors'
import { requirePermission } from '@/lib/rbac'
import { classSchema, type ClassStatus } from '@/lib/schemas'

const PATH = '/classes'

export async function createClassAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  return runAction(async () => {
    const actor = await requirePermission('structure:write')
    const values = classSchema.parse(Object.fromEntries(formData))

    await db.transaction(async (tx) => {
      const [created] = await tx.insert(classes).values(values).returning()
      await recordAudit(tx, {
        actor,
        action: 'class.create',
        module: 'structure',
        entityType: 'class',
        entityId: created.id,
        after: created,
      })
    })

    revalidatePath(PATH)
    return 'Turma criada.'
  })
}

export async function updateClassAction(
  classId: string,
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  return runAction(async () => {
    const actor = await requirePermission('structure:write')
    const values = classSchema.parse(Object.fromEntries(formData))

    await db.transaction(async (tx) => {
      const [before] = await tx
        .select()
        .from(classes)
        .where(eq(classes.id, classId))
        .limit(1)
      if (!before) throw new DomainError('Turma não encontrada.')

      const [after] = await tx
        .update(classes)
        .set({ ...values, updatedAt: new Date() })
        .where(eq(classes.id, classId))
        .returning()
      await recordAudit(tx, {
        actor,
        action: 'class.update',
        module: 'structure',
        entityType: 'class',
        entityId: classId,
        before,
        after,
      })
    })

    revalidatePath(PATH)
    return 'Turma actualizada.'
  })
}

export async function setClassStatusAction(
  classId: string,
  status: ClassStatus,
  _previous: ActionState,
  _formData: FormData,
): Promise<ActionState> {
  return runAction(async () => {
    const actor = await requirePermission('structure:write')

    await db.transaction(async (tx) => {
      const [before] = await tx
        .select()
        .from(classes)
        .where(eq(classes.id, classId))
        .limit(1)
      if (!before) throw new DomainError('Turma não encontrada.')

      const [after] = await tx
        .update(classes)
        .set({ status, updatedAt: new Date() })
        .where(eq(classes.id, classId))
        .returning()
      await recordAudit(tx, {
        actor,
        action: `class.status.${status}`,
        module: 'structure',
        entityType: 'class',
        entityId: classId,
        before: { status: before.status },
        after: { status: after.status },
      })
    })

    revalidatePath(PATH)
    return 'Estado da turma actualizado.'
  })
}

export async function deleteClassAction(
  classId: string,
  _previous: ActionState,
  _formData: FormData,
): Promise<ActionState> {
  return runAction(async () => {
    const actor = await requirePermission('structure:write')

    await db.transaction(async (tx) => {
      const [before] = await tx
        .select()
        .from(classes)
        .where(eq(classes.id, classId))
        .limit(1)
      if (!before) throw new DomainError('Turma não encontrada.')

      await tx.delete(classes).where(eq(classes.id, classId))
      await recordAudit(tx, {
        actor,
        action: 'class.delete',
        module: 'structure',
        entityType: 'class',
        entityId: classId,
        before,
      })
    })

    revalidatePath(PATH)
    return 'Turma removida.'
  })
}
