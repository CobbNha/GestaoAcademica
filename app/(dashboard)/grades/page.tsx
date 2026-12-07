import type { Metadata } from 'next'
import { EnrollmentGradesList } from '@/components/grades/enrollment-grades-list'
import { PageHeader } from '@/components/page-header'
import { EmptyState } from '@/components/section-card'
import { getCurrentUser, hasPermission } from '@/lib/rbac'

export const metadata: Metadata = { title: 'Notas' }

export default async function GradesPage() {
  const current = await getCurrentUser()
  if (!current || !hasPermission(current, 'grades:read')) {
    return <EmptyState>Não tem acesso a esta área.</EmptyState>
  }

  return (
    <>
      <PageHeader
        title="Notas"
        description="Escolha uma matrícula para registar ou consultar as notas das disciplinas do ano curricular. A certidão de notas fica bloqueada enquanto a conta tiver cobranças em atraso."
      />
      <EnrollmentGradesList />
    </>
  )
}
