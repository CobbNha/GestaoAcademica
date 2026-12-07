import type { Metadata } from 'next'
import { createSubjectAction } from '@/app/actions/subjects'
import { PageHeader } from '@/components/page-header'
import { EmptyState, SectionCard } from '@/components/section-card'
import { SubjectForm } from '@/components/subjects/subject-form'
import { SubjectList } from '@/components/subjects/subject-list'
import { getCurrentUser, hasPermission } from '@/lib/rbac'

export const metadata: Metadata = { title: 'Disciplinas' }

export default async function SubjectsPage() {
  const current = await getCurrentUser()
  if (!current || !hasPermission(current, 'structure:read')) {
    return <EmptyState>Não tem acesso a esta área.</EmptyState>
  }
  const canWrite = hasPermission(current, 'structure:write')

  return (
    <>
      <PageHeader
        title="Disciplinas"
        description="Catálogo de disciplinas. Cada disciplina é associada aos semestres dos planos curriculares a partir da página do curso."
      />
      <div className="grid gap-6">
        {canWrite ? (
          <SectionCard title="Nova disciplina">
            <SubjectForm action={createSubjectAction} submitLabel="Criar disciplina" idPrefix="new-subject" />
          </SectionCard>
        ) : null}
        <SubjectList canWrite={canWrite} />
      </div>
    </>
  )
}
