'use server'

import { eq, ne } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import { runAction, type ActionState } from '@/lib/action-state'
import { recordAudit } from '@/lib/audit'
import { db } from '@/lib/db'
import { academicYears } from '@/lib/db/schema'
import { DomainError } from '@/lib/errors'
import { requirePermission } from '@/lib/rbac'
import {
  academicYearSchema,
  academicYearStatusSchema,
  type AcademicYearStatus,
} from '@/lib/schemas'

const PATH = '/academic-years'

export async function createAcademicYearAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  return runAction(async () => {
    const actor = await requirePermission('structure:write')
    const values = academicYearSchema.parse(Object.fromEntries(formData))

    await db.transaction(async (tx) => {
      const [created] = await tx
        .insert(academicYears)
        .values({
          code: values.code,
          name: values.name,
          startDate: values.startDate,
          endDate: values.endDate,
          enrollmentStart: values.enrollmentStart,
          enrollmentEnd: values.enrollmentEnd,
        })
        .returning()
      await recordAudit(tx, {
        actor,
        action: 'academic_year.create',
        module: 'structure',
        entityType: 'academic_year',
        entityId: created.id,
        after: created,
      })
    })

    revalidatePath(PATH)
    return 'Ano lectivo criado.'
  })
}

export async function updateAcademicYearAction(
  yearId: string,
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  return runAction(async () => {
    const actor = await requirePermission('structure:write')
    const values = academicYearSchema.parse(Object.fromEntries(formData))

    await db.transaction(async (tx) => {
      const [before] = await tx
        .select()
        .from(academicYears)
        .where(eq(academicYears.id, yearId))
        .limit(1)
      if (!before) throw new DomainError('Ano lectivo não encontrado.')

      const [after] = await tx
        .update(academicYears)
        .set({
          code: values.code,
          name: values.name,
          startDate: values.startDate,
          endDate: values.endDate,
          enrollmentStart: values.enrollmentStart ?? null,
          enrollmentEnd: values.enrollmentEnd ?? null,
          updatedAt: new Date(),
        })
        .where(eq(academicYears.id, yearId))
        .returning()
      await recordAudit(tx, {
        actor,
        action: 'academic_year.update',
        module: 'structure',
        entityType: 'academic_year',
        entityId: yearId,
        before,
        after,
      })
    })

    revalidatePath(PATH)
    return 'Ano lectivo actualizado.'
  })
}

export async function setAcademicYearStatusAction(
  yearId: string,
  status: AcademicYearStatus,
  _previous: ActionState,
  _formData: FormData,
): Promise<ActionState> {
  return runAction(async () => {
    const actor = await requirePermission('structure:write')
    const nextStatus = academicYearStatusSchema.parse(status)

    await db.transaction(async (tx) => {
      const [before] = await tx
        .select()
        .from(academicYears)
        .where(eq(academicYears.id, yearId))
        .limit(1)
      if (!before) throw new DomainError('Ano lectivo não encontrado.')

      if (nextStatus === 'active') {
        const [otherActive] = await tx
          .select({ id: academicYears.id })
          .from(academicYears)
          .where(
            eq(academicYears.status, 'active'),
          )
          .limit(1)
        if (otherActive && otherActive.id !== yearId) {
          throw new DomainError(
            'Já existe um ano lectivo activo. Encerre-o antes de activar outro.',
          )
        }
      }

      const [after] = await tx
        .update(academicYears)
        .set({ status: nextStatus, updatedAt: new Date() })
        .where(eq(academicYears.id, yearId))
        .returning()
      await recordAudit(tx, {
        actor,
        action: `academic_year.status.${nextStatus}`,
        module: 'structure',
        entityType: 'academic_year',
        entityId: yearId,
        before: { status: before.status },
        after: { status: after.status },
      })
    })

    revalidatePath(PATH)
    return 'Estado do ano lectivo actualizado.'
  })
}

export async function deleteAcademicYearAction(
  yearId: string,
  _previous: ActionState,
  _formData: FormData,
): Promise<ActionState> {
  return runAction(async () => {
    const actor = await requirePermission('structure:write')

    await db.transaction(async (tx) => {
      const [before] = await tx
        .select()
        .from(academicYears)
        .where(eq(academicYears.id, yearId))
        .limit(1)
      if (!before) throw new DomainError('Ano lectivo não encontrado.')

      await tx.delete(academicYears).where(eq(academicYears.id, yearId))
      await recordAudit(tx, {
        actor,
        action: 'academic_year.delete',
        module: 'structure',
        entityType: 'academic_year',
        entityId: yearId,
        before,
      })
    })

    revalidatePath(PATH)
    return 'Ano lectivo removido.'
  })
}
