'use server'

import { and, eq } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import { runAction, type ActionState } from '@/lib/action-state'
import { recordAudit } from '@/lib/audit'
import { db } from '@/lib/db'
import {
  curriculumSemesters,
  curriculumSubjects,
  enrollments,
  grades,
} from '@/lib/db/schema'
import { DomainError } from '@/lib/errors'
import { parseGradeEntries } from '@/lib/grades'
import { requirePermission } from '@/lib/rbac'

export async function saveGradesAction(
  enrollmentId: string,
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  return runAction(async () => {
    const actor = await requirePermission('grades:write')
    const entries = parseGradeEntries(formData)
    if (entries.length === 0) throw new DomainError('Indique pelo menos uma nota.')

    await db.transaction(async (tx) => {
      const [enrollment] = await tx
        .select()
        .from(enrollments)
        .where(eq(enrollments.id, enrollmentId))
        .limit(1)
      if (!enrollment) throw new DomainError('Matrícula não encontrada.')
      if (enrollment.status === 'cancelled') {
        throw new DomainError('Não é possível registar notas numa matrícula cancelada.')
      }

      const yearSubjects = await tx
        .select({ id: curriculumSubjects.id })
        .from(curriculumSubjects)
        .innerJoin(curriculumSemesters, eq(curriculumSemesters.id, curriculumSubjects.curriculumSemesterId))
        .where(
          and(
            eq(curriculumSemesters.curriculumVersionId, enrollment.curriculumVersionId),
            eq(curriculumSemesters.yearNumber, enrollment.curriculumYear),
          ),
        )
      const allowedSubjects = new Set(yearSubjects.map((subject) => subject.id))
      for (const entry of entries) {
        if (!allowedSubjects.has(entry.curriculumSubjectId)) {
          throw new DomainError('Uma das disciplinas não pertence ao ano curricular desta matrícula.')
        }
      }

      const saved = await tx.select().from(grades).where(eq(grades.enrollmentId, enrollmentId))
      const previousValues = new Map(saved.map((grade) => [grade.curriculumSubjectId, Number(grade.value)]))

      const changes = entries.filter((entry) => previousValues.get(entry.curriculumSubjectId) !== entry.value)

      for (const entry of entries) {
        await tx
          .insert(grades)
          .values({
            enrollmentId,
            curriculumSubjectId: entry.curriculumSubjectId,
            value: entry.value.toFixed(1),
            recordedBy: actor.email,
          })
          .onConflictDoUpdate({
            target: [grades.enrollmentId, grades.curriculumSubjectId],
            set: { value: entry.value.toFixed(1), recordedBy: actor.email, updatedAt: new Date() },
          })
      }

      if (changes.length > 0) {
        await recordAudit(tx, {
          actor,
          action: 'grade.save',
          module: 'grades',
          entityType: 'enrollment',
          entityId: enrollmentId,
          before: Object.fromEntries(
            changes.map((change) => [change.curriculumSubjectId, previousValues.get(change.curriculumSubjectId) ?? null]),
          ),
          after: Object.fromEntries(changes.map((change) => [change.curriculumSubjectId, change.value])),
        })
      }
    })

    revalidatePath('/grades')
    revalidatePath(`/grades/${enrollmentId}`)
    revalidatePath(`/grades/${enrollmentId}/transcript`)
    return 'Notas registadas.'
  })
}
