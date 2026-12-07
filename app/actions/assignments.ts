'use server'

import { and, eq } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import { runAction, type ActionState } from '@/lib/action-state'
import { recordAudit } from '@/lib/audit'
import { db } from '@/lib/db'
import {
  classes,
  curriculumSubjects,
  roles,
  subjectAssignments,
  user,
  userRoles,
} from '@/lib/db/schema'
import { DomainError } from '@/lib/errors'
import { requirePermission } from '@/lib/rbac'
import { teacherAssignmentSchema } from '@/lib/schemas'

export async function assignTeacherAction(
  classId: string,
  curriculumSubjectId: string,
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  return runAction(async () => {
    const actor = await requirePermission('structure:write')
    const { userId } = teacherAssignmentSchema.parse(Object.fromEntries(formData))

    const message = await db.transaction(async (tx) => {
      const [cls] = await tx
        .select({ semesterId: classes.curriculumSemesterId })
        .from(classes)
        .where(eq(classes.id, classId))
        .limit(1)
      if (!cls) throw new DomainError('Turma não encontrada.')

      const [subject] = await tx
        .select({ semesterId: curriculumSubjects.curriculumSemesterId })
        .from(curriculumSubjects)
        .where(eq(curriculumSubjects.id, curriculumSubjectId))
        .limit(1)
      if (!subject || subject.semesterId !== cls.semesterId) {
        throw new DomainError('A disciplina não pertence ao semestre da turma.')
      }

      const [before] = await tx
        .select()
        .from(subjectAssignments)
        .where(
          and(
            eq(subjectAssignments.classId, classId),
            eq(subjectAssignments.curriculumSubjectId, curriculumSubjectId),
          ),
        )
        .limit(1)

      if (!userId) {
        if (before) {
          await tx.delete(subjectAssignments).where(eq(subjectAssignments.id, before.id))
          await recordAudit(tx, {
            actor,
            action: 'assignment.remove',
            module: 'grades',
            entityType: 'class',
            entityId: classId,
            before: { curriculumSubjectId, userId: before.userId },
          })
        }
        return 'Atribuição removida.'
      }

      const [teacher] = await tx
        .select({ id: user.id })
        .from(user)
        .innerJoin(userRoles, eq(userRoles.userId, user.id))
        .innerJoin(roles, eq(roles.id, userRoles.roleId))
        .where(and(eq(user.id, userId), eq(roles.key, 'docente'), eq(user.active, true)))
        .limit(1)
      if (!teacher) throw new DomainError('O utilizador seleccionado não é um docente activo.')

      await tx
        .insert(subjectAssignments)
        .values({ classId, curriculumSubjectId, userId })
        .onConflictDoUpdate({
          target: [subjectAssignments.classId, subjectAssignments.curriculumSubjectId],
          set: { userId, updatedAt: new Date() },
        })

      await recordAudit(tx, {
        actor,
        action: before ? 'assignment.change' : 'assignment.set',
        module: 'grades',
        entityType: 'class',
        entityId: classId,
        before: before ? { curriculumSubjectId, userId: before.userId } : null,
        after: { curriculumSubjectId, userId },
      })
      return 'Docente atribuído.'
    })

    revalidatePath(`/classes/${classId}`)
    revalidatePath(`/grades/classes/${classId}`)
    revalidatePath('/grades')
    return message
  })
}
