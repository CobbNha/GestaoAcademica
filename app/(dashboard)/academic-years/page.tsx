import type { Metadata } from 'next'
import { createAcademicYearAction } from '@/app/actions/academic-years'
import { AcademicYearForm } from '@/components/academic-years/academic-year-form'
import { AcademicYearList } from '@/components/academic-years/academic-year-list'
import { PageHeader } from '@/components/page-header'
import { SectionCard, EmptyState } from '@/components/section-card'
import { getCurrentUser, hasPermission } from '@/lib/rbac'

export const metadata: Metadata = { title: 'Anos lectivos' }

export default async function AcademicYearsPage() {
  const current = await getCurrentUser()
  if (!current || !hasPermission(current, 'structure:read')) {
    return <EmptyState>Não tem acesso a esta área.</EmptyState>
  }
  const canWrite = hasPermission(current, 'structure:write')

  return (
    <>
      <PageHeader
        title="Anos lectivos"
        description="Defina os anos lectivos, os períodos de inscrição e o ano activo. Apenas um ano lectivo pode estar activo de cada vez."
      />
      <div className="grid gap-6">
        {canWrite ? (
          <SectionCard title="Novo ano lectivo">
            <AcademicYearForm action={createAcademicYearAction} submitLabel="Criar ano lectivo" idPrefix="new-year" />
          </SectionCard>
        ) : null}
        <AcademicYearList canWrite={canWrite} />
      </div>
    </>
  )
}
