import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { saveGradesAction } from '@/app/actions/grades'
import { GradeCertificate } from '@/components/grades/grade-certificate'
import { GradeSheetForm } from '@/components/grades/grade-sheet-form'
import { PageHeader } from '@/components/page-header'
import { EmptyState, SectionCard } from '@/components/section-card'
import { db } from '@/lib/db'
import { getAssignedSubjectIds, getEnrollmentSheet } from '@/lib/grades'
import { getCurrentUser, hasPermission } from '@/lib/rbac'

export const metadata: Metadata = { title: 'Notas da matrícula' }

type GradeSheetPageProps = {
  params: Promise<{ id: string }>
}

export default async function GradeSheetPage({ params }: GradeSheetPageProps) {
  const { id } = await params
  const current = await getCurrentUser()
  if (!current || !hasPermission(current, 'grades:read')) {
    return <EmptyState>Não tem acesso a esta área.</EmptyState>
  }

  const sheet = await getEnrollmentSheet(id)
  if (!sheet) notFound()

  const { enrollment, blocked } = sheet
  const canManageAll = hasPermission(current, 'grades:manage')
  const assignedSubjects = canManageAll
    ? null
    : await db.transaction((tx) => getAssignedSubjectIds(tx, enrollment.classId, current.id))

  if (assignedSubjects && assignedSubjects.size === 0) {
    return <EmptyState>Não tem disciplinas atribuídas a esta matrícula.</EmptyState>
  }

  const visibleSubjects = assignedSubjects
    ? sheet.subjects.filter((subject) => assignedSubjects.has(subject.curriculumSubjectId))
    : sheet.subjects
  const canWrite = hasPermission(current, 'grades:write')
  const canViewAccount = hasPermission(current, 'finance:read')

  return (
    <>
      <div className="mb-2">
        <Link href="/grades" className="text-sm font-medium text-primary hover:underline">
          ← Voltar às notas
        </Link>
      </div>
      <PageHeader
        title={enrollment.fullName}
        description={`${enrollment.enrollmentNumber} · ${enrollment.courseCode} · ${enrollment.academicYearCode} · ${enrollment.curriculumYear}.º ano`}
      />

      {canManageAll && blocked ? (
        <div role="status" className="mb-6 rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm text-foreground">
          <p className="font-medium">Conta em atraso</p>
          <p className="mt-1">
            A certidão de notas está bloqueada até regularizar as cobranças em atraso. O registo de notas continua disponível.
          </p>
          {canViewAccount ? (
            <Link href={`/finance/accounts/${enrollment.applicantId}`} className="mt-2 inline-block font-medium text-primary hover:underline">
              Ver conta
            </Link>
          ) : null}
        </div>
      ) : null}

      {visibleSubjects.length === 0 ? (
        <EmptyState>O plano curricular não tem disciplinas definidas para o {enrollment.curriculumYear}.º ano.</EmptyState>
      ) : canWrite ? (
        <SectionCard title="Notas das disciplinas" description="Valores entre 0 e 20, com uma casa decimal. Só são alterados os campos preenchidos.">
          <GradeSheetForm action={saveGradesAction.bind(null, id)} subjects={visibleSubjects} />
        </SectionCard>
      ) : (
        <GradeCertificate sheet={{ ...sheet, subjects: visibleSubjects }} />
      )}

      {canManageAll ? (
        <div className="mt-6">
          <Link href={`/grades/${id}/transcript`} className="text-sm font-medium text-primary hover:underline">
            Ver certidão de notas
          </Link>
        </div>
      ) : null}
    </>
  )
}
