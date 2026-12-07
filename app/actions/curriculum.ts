'use server'

import { eq } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import { runAction, type ActionState } from '@/lib/action-state'
import { recordAudit } from '@/lib/audit'
import { db } from '@/lib/db'
import {
  courses,
  curriculumSemesters,
  curriculumSubjects,
  curriculumVersions,
} from '@/lib/db/schema'
import { DomainError } from '@/lib/errors'
import { requirePermission } from '@/lib/rbac'
import {
  curriculumSubjectSchema,
  curriculumVersionSchema,
  type CurriculumStatus,
} from '@/lib/schemas'

const COURSES_PATH = '/courses'

function coursePath(courseId: string) {
  return `${COURSES_PATH}/${courseId}`
}

export async function createCurriculumVersionAction(
  courseId: string,
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  return runAction(async () => {
    const actor = await requirePermission('structure:write')
    const values = curriculumVersionSchema.parse(Object.fromEntries(formData))

    await db.transaction(async (tx) => {
      const [course] = await tx
        .select()
        .from(courses)
        .where(eq(courses.id, courseId))
        .limit(1)
      if (!course) throw new DomainError('Curso não encontrado.')

      const [version] = await tx
        .insert(curriculumVersions)
        .values({
          courseId,
          versionCode: values.versionCode,
          name: values.name,
          startAcademicYearId: values.startAcademicYearId,
          status: 'draft',
        })
        .returning()

      // Two semesters per year; a duration expressed in semesters is used directly.
      const semesterCount =
        course.durationUnit === 'years' ? course.duration * 2 : course.duration
      const semesters = Array.from({ length: semesterCount }, (_, index) => {
        const position = index + 1
        const yearNumber = Math.ceil(position / 2)
        const semesterNumber = ((position - 1) % 2) + 1
        return {
          curriculumVersionId: version.id,
          yearNumber,
          semesterNumber,
          name: `${yearNumber}.º Ano · ${semesterNumber}.º Semestre`,
        }
      })
      await tx.insert(curriculumSemesters).values(semesters)

      await recordAudit(tx, {
        actor,
        action: 'curriculum_version.create',
        module: 'structure',
        entityType: 'curriculum_version',
        entityId: version.id,
        after: { ...version, semesters: semesterCount },
      })
    })

    revalidatePath(coursePath(courseId))
    return 'Plano curricular criado com os semestres do curso.'
  })
}

export async function setCurriculumVersionStatusAction(
  versionId: string,
  status: CurriculumStatus,
  _previous: ActionState,
  _formData: FormData,
): Promise<ActionState> {
  return runAction(async () => {
    const actor = await requirePermission('structure:write')

    const courseId = await db.transaction(async (tx) => {
      const [before] = await tx
        .select()
        .from(curriculumVersions)
        .where(eq(curriculumVersions.id, versionId))
        .limit(1)
      if (!before) throw new DomainError('Plano curricular não encontrado.')

      const [after] = await tx
        .update(curriculumVersions)
        .set({ status, updatedAt: new Date() })
        .where(eq(curriculumVersions.id, versionId))
        .returning()
      await recordAudit(tx, {
        actor,
        action: `curriculum_version.status.${status}`,
        module: 'structure',
        entityType: 'curriculum_version',
        entityId: versionId,
        before: { status: before.status },
        after: { status: after.status },
      })
      return before.courseId
    })

    revalidatePath(coursePath(courseId))
    return 'Estado do plano curricular actualizado.'
  })
}

export async function deleteCurriculumVersionAction(
  versionId: string,
  _previous: ActionState,
  _formData: FormData,
): Promise<ActionState> {
  return runAction(async () => {
    const actor = await requirePermission('structure:write')

    const courseId = await db.transaction(async (tx) => {
      const [before] = await tx
        .select()
        .from(curriculumVersions)
        .where(eq(curriculumVersions.id, versionId))
        .limit(1)
      if (!before) throw new DomainError('Plano curricular não encontrado.')

      await tx
        .delete(curriculumVersions)
        .where(eq(curriculumVersions.id, versionId))
      await recordAudit(tx, {
        actor,
        action: 'curriculum_version.delete',
        module: 'structure',
        entityType: 'curriculum_version',
        entityId: versionId,
        before,
      })
      return before.courseId
    })

    revalidatePath(coursePath(courseId))
    return 'Plano curricular removido.'
  })
}

export async function addSubjectToSemesterAction(
  semesterId: string,
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  return runAction(async () => {
    const actor = await requirePermission('structure:write')
    const values = curriculumSubjectSchema.parse(Object.fromEntries(formData))

    const courseId = await db.transaction(async (tx) => {
      const [semester] = await tx
        .select({
          courseId: curriculumVersions.courseId,
        })
        .from(curriculumSemesters)
        .innerJoin(
          curriculumVersions,
          eq(curriculumVersions.id, curriculumSemesters.curriculumVersionId),
        )
        .where(eq(curriculumSemesters.id, semesterId))
        .limit(1)
      if (!semester) throw new DomainError('Semestre não encontrado.')

      const [created] = await tx
        .insert(curriculumSubjects)
        .values({
          curriculumSemesterId: semesterId,
          subjectId: values.subjectId,
          isMandatory: values.isMandatory,
        })
        .returning()
      await recordAudit(tx, {
        actor,
        action: 'curriculum_subject.add',
        module: 'structure',
        entityType: 'curriculum_subject',
        entityId: created.id,
        after: created,
      })
      return semester.courseId
    })

    revalidatePath(coursePath(courseId))
    return 'Disciplina adicionada ao semestre.'
  })
}

export async function removeSubjectFromSemesterAction(
  curriculumSubjectId: string,
  _previous: ActionState,
  _formData: FormData,
): Promise<ActionState> {
  return runAction(async () => {
    const actor = await requirePermission('structure:write')

    const courseId = await db.transaction(async (tx) => {
      const [before] = await tx
        .select({
          row: curriculumSubjects,
          courseId: curriculumVersions.courseId,
        })
        .from(curriculumSubjects)
        .innerJoin(
          curriculumSemesters,
          eq(curriculumSemesters.id, curriculumSubjects.curriculumSemesterId),
        )
        .innerJoin(
          curriculumVersions,
          eq(curriculumVersions.id, curriculumSemesters.curriculumVersionId),
        )
        .where(eq(curriculumSubjects.id, curriculumSubjectId))
        .limit(1)
      if (!before) throw new DomainError('Disciplina do semestre não encontrada.')

      await tx
        .delete(curriculumSubjects)
        .where(eq(curriculumSubjects.id, curriculumSubjectId))
      await recordAudit(tx, {
        actor,
        action: 'curriculum_subject.remove',
        module: 'structure',
        entityType: 'curriculum_subject',
        entityId: curriculumSubjectId,
        before: before.row,
      })
      return before.courseId
    })

    revalidatePath(coursePath(courseId))
    return 'Disciplina removida do semestre.'
  })
}
