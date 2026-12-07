import type { Metadata } from 'next'
import { createApplicationAction } from '@/app/actions/admissions'
import { ApplicationForm } from '@/components/admissions/application-form'
import { ApplicationList } from '@/components/admissions/application-list'
import { PageHeader } from '@/components/page-header'
import { EmptyState, SectionCard } from '@/components/section-card'
import { getAcademicYears, getCourses } from '@/lib/queries'
import { getCurrentUser, hasPermission } from '@/lib/rbac'

export const metadata: Metadata = { title: 'Candidaturas' }

export default async function AdmissionsPage() {
  const current = await getCurrentUser()
  if (!current || !hasPermission(current, 'admissions:read')) {
    return <EmptyState>Não tem acesso a esta área.</EmptyState>
  }
  const canWrite = hasPermission(current, 'admissions:write')

  const [years, courses] = await Promise.all([getAcademicYears(), getCourses()])

  return (
    <>
      <PageHeader
        title="Candidaturas"
        description="Registe as candidaturas, analise a documentação e decida sobre cada inscrição. As candidaturas aprovadas podem ser matriculadas."
      />
      <div className="grid gap-6">
        {canWrite ? (
          <SectionCard title="Nova candidatura">
            <ApplicationForm
              action={createApplicationAction}
              academicYears={years.map((year) => ({ id: year.id, label: `${year.code} · ${year.name}` }))}
              courses={courses
                .filter((course) => course.status === 'active')
                .map((course) => ({ id: course.id, label: `${course.code} · ${course.name}` }))}
            />
          </SectionCard>
        ) : null}
        <ApplicationList />
      </div>
    </>
  )
}
