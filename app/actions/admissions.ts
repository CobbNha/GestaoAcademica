'use server'

import { and, eq } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import { runAction, type ActionState } from '@/lib/action-state'
import { recordAudit } from '@/lib/audit'
import { db } from '@/lib/db'
import { applicants, applications, courses } from '@/lib/db/schema'
import { DomainError } from '@/lib/errors'
import { createApplicationCharges } from '@/lib/finance'
import { requirePermission } from '@/lib/rbac'
import { applicationDecisionSchema, createApplicationSchema } from '@/lib/schemas'

const PATH = '/admissions'

export async function createApplicationAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  return runAction(async () => {
    const actor = await requirePermission('admissions:write')
    const { academicYearId, courseId, regime, modality, ...applicantData } =
      createApplicationSchema.parse(Object.fromEntries(formData))

    await db.transaction(async (tx) => {
      const [course] = await tx
        .select({ status: courses.status })
        .from(courses)
        .where(eq(courses.id, courseId))
        .limit(1)
      if (!course) throw new DomainError('Curso não encontrado.')
      if (course.status !== 'active') {
        throw new DomainError('O curso não está activo para novas candidaturas.')
      }

      const [existingApplicant] = await tx
        .select()
        .from(applicants)
        .where(
          and(
            eq(applicants.idDocumentType, applicantData.idDocumentType),
            eq(applicants.idDocumentNumber, applicantData.idDocumentNumber),
          ),
        )
        .limit(1)

      const applicant =
        existingApplicant ??
        (await tx.insert(applicants).values(applicantData).returning())[0]

      const [duplicate] = await tx
        .select({ id: applications.id })
        .from(applications)
        .where(
          and(
            eq(applications.applicantId, applicant.id),
            eq(applications.academicYearId, academicYearId),
            eq(applications.courseId, courseId),
          ),
        )
        .limit(1)
      if (duplicate) {
        throw new DomainError(
          'Este candidato já tem uma candidatura para este curso e ano lectivo.',
        )
      }

      const [application] = await tx
        .insert(applications)
        .values({
          applicantId: applicant.id,
          academicYearId,
          courseId,
          regime,
          modality,
          status: 'submitted',
        })
        .returning()

      await createApplicationCharges(tx, {
        applicantId: applicant.id,
        applicationId: application.id,
        academicYearId,
        courseId,
      })

      await recordAudit(tx, {
        actor,
        action: 'application.create',
        module: 'admissions',
        entityType: 'application',
        entityId: application.id,
        after: {
          applicantId: applicant.id,
          applicantReused: Boolean(existingApplicant),
          academicYearId,
          courseId,
          regime,
          modality,
        },
      })
    })

    revalidatePath(PATH)
    return 'Candidatura registada.'
  })
}

export async function updateApplicationDecisionAction(
  applicationId: string,
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  return runAction(async () => {
    const actor = await requirePermission('admissions:write')
    const values = applicationDecisionSchema.parse(Object.fromEntries(formData))
    if (values.status === 'rejected' && !values.decisionReason) {
      throw new DomainError('Indique o motivo da rejeição.')
    }

    await db.transaction(async (tx) => {
      const [before] = await tx
        .select()
        .from(applications)
        .where(eq(applications.id, applicationId))
        .limit(1)
      if (!before) throw new DomainError('Candidatura não encontrada.')
      if (before.status === 'approved' && values.status !== 'approved') {
        throw new DomainError(
          'Uma candidatura aprovada não pode ser alterada.',
        )
      }

      const [after] = await tx
        .update(applications)
        .set({
          status: values.status,
          decisionReason: values.decisionReason ?? null,
          updatedAt: new Date(),
        })
        .where(eq(applications.id, applicationId))
        .returning()

      await recordAudit(tx, {
        actor,
        action: `application.decision.${values.status}`,
        module: 'admissions',
        entityType: 'application',
        entityId: applicationId,
        before: { status: before.status },
        after: { status: after.status, decisionReason: after.decisionReason },
        reason: values.decisionReason ?? null,
      })
    })

    revalidatePath(PATH)
    revalidatePath(`${PATH}/${applicationId}`)
    return 'Decisão registada.'
  })
}
