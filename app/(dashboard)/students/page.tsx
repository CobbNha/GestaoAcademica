import type { Metadata } from 'next'
import { PageHeader } from '@/components/page-header'
import { EmptyState } from '@/components/section-card'
import { StudentList } from '@/components/students/student-list'
import { getCurrentUser, hasPermission } from '@/lib/rbac'

export const metadata: Metadata = { title: 'Estudantes' }

export default async function StudentsPage() {
  const current = await getCurrentUser()
  if (!current || !hasPermission(current, 'students:read')) {
    return <EmptyState>Não tem acesso a esta área.</EmptyState>
  }

  return (
    <>
      <PageHeader
        title="Estudantes"
        description="Estudantes com código institucional. O código é atribuído automaticamente na primeira matrícula aprovada."
      />
      <StudentList />
    </>
  )
}
