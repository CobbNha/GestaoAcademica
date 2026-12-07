'use server'

import { eq } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import { runAction, type ActionState } from '@/lib/action-state'
import { recordAudit } from '@/lib/audit'
import { db } from '@/lib/db'
import { courses } from '@/lib/db/schema'
import { DomainError } from '@/lib/errors'
import { requirePermission } from '@/lib/rbac'
import { courseSchema } from '@/lib/schemas'

const PATH = '/courses'

export async function createCourseAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  return runAction(async () => {
    const actor = await requirePermission('structure:write')
    const values = courseSchema.parse(Object.fromEntries(formData))

    await db.transaction(async (tx) => {
      const [created] = await tx.insert(courses).values(values).returning()
      await recordAudit(tx, {
        actor,
        action: 'course.create',
        module: 'structure',
        entityType: 'course',
        entityId: created.id,
        after: created,
      })
    })

    revalidatePath(PATH)
    return 'Curso criado.'
  })
}

export async function updateCourseAction(
  courseId: string,
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  return runAction(async () => {
    const actor = await requirePermission('structure:write')
    const values = courseSchema.parse(Object.fromEntries(formData))

    await db.transaction(async (tx) => {
      const [before] = await tx
        .select()
        .from(courses)
        .where(eq(courses.id, courseId))
        .limit(1)
      if (!before) throw new DomainError('Curso não encontrado.')

      const [after] = await tx
        .update(courses)
        .set({ ...values, updatedAt: new Date() })
        .where(eq(courses.id, courseId))
        .returning()
      await recordAudit(tx, {
        actor,
        action: 'course.update',
        module: 'structure',
        entityType: 'course',
        entityId: courseId,
        before,
        after,
      })
    })

    revalidatePath(PATH)
    revalidatePath(`${PATH}/${courseId}`)
    return 'Curso actualizado.'
  })
}

export async function deleteCourseAction(
  courseId: string,
  _previous: ActionState,
  _formData: FormData,
): Promise<ActionState> {
  return runAction(async () => {
    const actor = await requirePermission('structure:write')

    await db.transaction(async (tx) => {
      const [before] = await tx
        .select()
        .from(courses)
        .where(eq(courses.id, courseId))
        .limit(1)
      if (!before) throw new DomainError('Curso não encontrado.')

      await tx.delete(courses).where(eq(courses.id, courseId))
      await recordAudit(tx, {
        actor,
        action: 'course.delete',
        module: 'structure',
        entityType: 'course',
        entityId: courseId,
        before,
      })
    })

    revalidatePath(PATH)
    return 'Curso removido.'
  })
}
