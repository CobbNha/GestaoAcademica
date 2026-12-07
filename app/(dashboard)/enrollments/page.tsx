import type { Metadata } from 'next'
import { PageHeader } from '@/components/page-header'
import { EmptyState } from '@/components/section-card'
import { EnrollmentList } from '@/components/enrollments/enrollment-list'
import { getCurrentUser, hasPermission } from '@/lib/rbac'

export const metadata: Metadata = { title: 'Matrículas' }

export default async function EnrollmentsPage() {
  const current = await getCurrentUser()
  if (!current || !hasPermission(current, 'enrollments:read')) {
    return <EmptyState>Não tem acesso a esta área.</EmptyState>
  }

  return (
    <>
      <PageHeader
        title="Matrículas"
        description="Matrículas dos estudantes por curso e ano lectivo. Para matricular um estudante, abra a candidatura aprovada."
      />
      <EnrollmentList canWrite={hasPermission(current, 'enrollments:write')} />
    </>
  )
}
