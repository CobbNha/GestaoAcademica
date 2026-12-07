'use server'

import { and, eq, ne, sql } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import { runAction, type ActionState } from '@/lib/action-state'
import { recordAudit } from '@/lib/audit'
import { db } from '@/lib/db'
import {
  applications,
  classes,
  courses,
  curriculumSemesters,
  curriculumVersions,
  enrollments,
  students,
} from '@/lib/db/schema'
import { DomainError } from '@/lib/errors'
import { createEnrollmentCharges } from '@/lib/finance'
import { requirePermission } from '@/lib/rbac'
import { enrollmentSchema, enrollmentStatusSchema, type EnrollmentStatus } from '@/lib/schemas'

const PATH = '/enrollments'

async function nextSequenceValue(
  tx: Parameters<Parameters<typeof db.transaction>[0]>[0],
  sequenceName: 'student_code_seq' | 'enrollment_number_seq',
) {
  const result = await tx.execute(sql`SELECT nextval(${sequenceName}) AS value`)
  return Number((result.rows[0] as { value: string | number }).value)
}

export async function enrollApplicationAction(
  applicationId: string,
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  return runAction(async () => {
    const actor = await requirePermission('enrollments:write')
    const values = enrollmentSchema.parse(Object.fromEntries(formData))

    await db.transaction(async (tx) => {
      const [application] = await tx
        .select()
        .from(applications)
        .where(eq(applications.id, applicationId))
        .limit(1)
      if (!application) throw new DomainError('Candidatura não encontrada.')
      if (application.status !== 'approved') {
        throw new DomainError('Só é possível matricular candidaturas aprovadas.')
      }

      const [course] = await tx
        .select()
        .from(courses)
        .where(eq(courses.id, application.courseId))
        .limit(1)
      if (!course) throw new DomainError('Curso não encontrado.')

      const [version] = await tx
        .select()
        .from(curriculumVersions)
        .where(eq(curriculumVersions.id, values.curriculumVersionId))
        .limit(1)
      if (!version || version.courseId !== application.courseId) {
        throw new DomainError('O plano curricular não pertence ao curso da candidatura.')
      }
      if (version.status === 'retired') {
        throw new DomainError('Não é possível matricular num plano curricular retirado.')
      }
      if (course.durationUnit === 'years' && values.curriculumYear > course.duration) {
        throw new DomainError('O ano curricular excede a duração do curso.')
      }

      if (values.classId) {
        const [classRow] = await tx
          .select({
            academicYearId: classes.academicYearId,
            status: classes.status,
            curriculumVersionId: curriculumSemesters.curriculumVersionId,
          })
          .from(classes)
          .innerJoin(
            curriculumSemesters,
            eq(curriculumSemesters.id, classes.curriculumSemesterId),
          )
          .where(eq(classes.id, values.classId))
          .limit(1)
        if (!classRow) throw new DomainError('Turma não encontrada.')
        if (
          classRow.academicYearId !== application.academicYearId ||
          classRow.curriculumVersionId !== version.id
        ) {
          throw new DomainError(
            'A turma não corresponde ao ano lectivo e ao plano curricular escolhidos.',
          )
        }
        if (classRow.status !== 'open') throw new DomainError('A turma está fechada.')
      }

      let [student] = await tx
        .select()
        .from(students)
        .where(eq(students.applicantId, application.applicantId))
        .limit(1)

      if (!student) {
        const sequence = await nextSequenceValue(tx, 'student_code_seq')
        const [createdStudent] = await tx
          .insert(students)
          .values({
            studentCode: `ISP-${String(sequence).padStart(6, '0')}`,
            applicantId: application.applicantId,
          })
          .returning()
        student = createdStudent
        await recordAudit(tx, {
          actor,
          action: 'student.create',
          module: 'students',
          entityType: 'student',
          entityId: student.id,
          after: { studentCode: student.studentCode, applicantId: application.applicantId },
        })
      }

      const [openEnrollment] = await tx
        .select({ id: enrollments.id })
        .from(enrollments)
        .where(
          and(
            eq(enrollments.studentId, student.id),
            eq(enrollments.courseId, application.courseId),
            eq(enrollments.academicYearId, application.academicYearId),
            ne(enrollments.status, 'cancelled'),
          ),
        )
        .limit(1)
      if (openEnrollment) {
        throw new DomainError('O estudante já está matriculado neste curso e ano lectivo.')
      }

      const enrollmentSequence = await nextSequenceValue(tx, 'enrollment_number_seq')
      const [enrollment] = await tx
        .insert(enrollments)
        .values({
          enrollmentNumber: `MAT-${String(enrollmentSequence).padStart(6, '0')}`,
          studentId: student.id,
          applicationId,
          academicYearId: application.academicYearId,
          courseId: application.courseId,
          curriculumVersionId: version.id,
          curriculumYear: values.curriculumYear,
          classId: values.classId ?? null,
          status: 'active',
        })
        .returning()

      await createEnrollmentCharges(tx, {
        applicantId: application.applicantId,
        enrollmentId: enrollment.id,
        academicYearId: application.academicYearId,
        courseId: application.courseId,
      })

      await recordAudit(tx, {
        actor,
        action: 'enrollment.create',
        module: 'enrollments',
        entityType: 'enrollment',
        entityId: enrollment.id,
        after: enrollment,
      })
    })

    revalidatePath(PATH)
    revalidatePath('/students')
    revalidatePath('/admissions')
    revalidatePath(`/admissions/${applicationId}`)
    return 'Matrícula efectuada.'
  })
}

export async function setEnrollmentStatusAction(
  enrollmentId: string,
  status: EnrollmentStatus,
  _previous: ActionState,
  _formData: FormData,
): Promise<ActionState> {
  return runAction(async () => {
    const actor = await requirePermission('enrollments:write')
    const nextStatus = enrollmentStatusSchema.parse(status)

    await db.transaction(async (tx) => {
      const [before] = await tx
        .select()
        .from(enrollments)
        .where(eq(enrollments.id, enrollmentId))
        .limit(1)
      if (!before) throw new DomainError('Matrícula não encontrada.')

      const [after] = await tx
        .update(enrollments)
        .set({ status: nextStatus, updatedAt: new Date() })
        .where(eq(enrollments.id, enrollmentId))
        .returning()

      await recordAudit(tx, {
        actor,
        action: `enrollment.status.${nextStatus}`,
        module: 'enrollments',
        entityType: 'enrollment',
        entityId: enrollmentId,
        before: { status: before.status },
        after: { status: after.status },
      })
    })

    revalidatePath(PATH)
    return 'Estado da matrícula actualizado.'
  })
}
