import type { Metadata } from 'next'
import { createCourseAction } from '@/app/actions/courses'
import { CourseForm } from '@/components/courses/course-form'
import { CourseList } from '@/components/courses/course-list'
import { PageHeader } from '@/components/page-header'
import { EmptyState, SectionCard } from '@/components/section-card'
import { getCurrentUser, hasPermission } from '@/lib/rbac'

export const metadata: Metadata = { title: 'Cursos' }

export default async function CoursesPage() {
  const current = await getCurrentUser()
  if (!current || !hasPermission(current, 'structure:read')) {
    return <EmptyState>Não tem acesso a esta área.</EmptyState>
  }
  const canWrite = hasPermission(current, 'structure:write')

  return (
    <>
      <PageHeader
        title="Cursos e planos curriculares"
        description="Crie os cursos da instituição e, em cada curso, os seus planos curriculares com os semestres e disciplinas."
      />
      <div className="grid gap-6">
        {canWrite ? (
          <SectionCard title="Novo curso">
            <CourseForm action={createCourseAction} submitLabel="Criar curso" idPrefix="new-course" />
          </SectionCard>
        ) : null}
        <CourseList canWrite={canWrite} />
      </div>
    </>
  )
}
