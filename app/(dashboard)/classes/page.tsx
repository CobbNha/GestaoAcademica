import type { Metadata } from 'next'
import { createClassAction } from '@/app/actions/classes'
import { ClassForm } from '@/components/classes/class-form'
import { ClassList } from '@/components/classes/class-list'
import { PageHeader } from '@/components/page-header'
import { EmptyState, SectionCard } from '@/components/section-card'
import { getAcademicYears, getSemesterOptions } from '@/lib/queries'
import { getCurrentUser, hasPermission } from '@/lib/rbac'

export const metadata: Metadata = { title: 'Turmas' }

export default async function ClassesPage() {
  const current = await getCurrentUser()
  if (!current || !hasPermission(current, 'structure:read')) {
    return <EmptyState>Não tem acesso a esta área.</EmptyState>
  }
  const canWrite = hasPermission(current, 'structure:write')

  const [years, semesters] = await Promise.all([getAcademicYears(), getSemesterOptions()])
  const academicYears = years.map((year) => ({ id: year.id, label: `${year.code} · ${year.name}` }))

  return (
    <>
      <PageHeader
        title="Turmas"
        description="Organize as turmas de cada semestre por ano lectivo. A turma é criada a partir de um semestre de um plano curricular."
      />
      <div className="grid gap-6">
        {canWrite ? (
          <SectionCard title="Nova turma">
            <ClassForm
              action={createClassAction}
              submitLabel="Criar turma"
              idPrefix="new-class"
              academicYears={academicYears}
              semesters={semesters}
            />
          </SectionCard>
        ) : null}
        <ClassList canWrite={canWrite} academicYears={academicYears} semesters={semesters} />
      </div>
    </>
  )
}
