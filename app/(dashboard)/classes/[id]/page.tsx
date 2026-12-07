import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ClassTeachingTable } from '@/components/classes/class-teaching-table'
import { PageHeader } from '@/components/page-header'
import { EmptyState, SectionCard } from '@/components/section-card'
import { getClassContext } from '@/lib/grades'
import { getCurrentUser, hasPermission } from '@/lib/rbac'

export const metadata: Metadata = { title: 'Turma' }

type ClassDetailPageProps = {
  params: Promise<{ id: string }>
}

export default async function ClassDetailPage({ params }: ClassDetailPageProps) {
  const { id } = await params
  const current = await getCurrentUser()
  if (!current || !hasPermission(current, 'structure:read')) {
    return <EmptyState>Não tem acesso a esta área.</EmptyState>
  }

  const context = await getClassContext(id)
  if (!context) notFound()

  const canWrite = hasPermission(current, 'structure:write')
  const canViewPauta = hasPermission(current, 'grades:read')

  return (
    <>
      <div className="mb-2">
        <Link href="/classes" className="text-sm font-medium text-primary hover:underline">
          ← Voltar às turmas
        </Link>
      </div>
      <PageHeader
        title={`Turma ${context.code}${context.name ? ` · ${context.name}` : ''}`}
        description={`${context.courseCode} · Plano ${context.versionCode} · ${context.semesterName} · ${context.academicYearCode}`}
        actions={
          canViewPauta ? (
            <Link
              href={`/grades/classes/${id}`}
              className="inline-flex items-center rounded-md border border-border bg-card px-3 py-1.5 text-sm font-medium text-foreground hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              Ver pauta
            </Link>
          ) : null
        }
      />
      <SectionCard
        title="Docentes por disciplina"
        description="Cada disciplina da turma tem um docente responsável, que pode lançar as notas das matrículas desta turma."
      >
        <ClassTeachingTable classId={id} semesterId={context.semesterId} canWrite={canWrite} />
      </SectionCard>
    </>
  )
}
