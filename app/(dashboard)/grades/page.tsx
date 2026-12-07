import type { Metadata } from 'next'
import { EnrollmentGradesList } from '@/components/grades/enrollment-grades-list'
import { PageHeader } from '@/components/page-header'
import { EmptyState } from '@/components/section-card'
import { getAssignedClassIds } from '@/lib/grades'
import { getCurrentUser, hasPermission } from '@/lib/rbac'

export const metadata: Metadata = { title: 'Notas' }

export default async function GradesPage() {
  const current = await getCurrentUser()
  if (!current || !hasPermission(current, 'grades:read')) {
    return <EmptyState>Não tem acesso a esta área.</EmptyState>
  }

  const classIds = hasPermission(current, 'grades:manage') ? null : await getAssignedClassIds(current.id)

  return (
    <>
      <PageHeader
        title="Notas"
        description="Escolha uma matrícula para registar ou consultar as notas. Os docentes veem apenas as turmas e disciplinas que lhes foram atribuídas. A certidão de notas fica bloqueada enquanto a conta tiver cobranças em atraso."
      />
      <EnrollmentGradesList classIds={classIds} />
    </>
  )
}
