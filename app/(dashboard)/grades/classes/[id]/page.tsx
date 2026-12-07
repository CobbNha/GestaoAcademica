import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { PrintButton } from '@/components/finance/print-button'
import { ClassPauta } from '@/components/grades/class-pauta'
import { PageHeader } from '@/components/page-header'
import { EmptyState, SectionCard } from '@/components/section-card'
import { getAssignedClassIds, getClassContext } from '@/lib/grades'
import { getCurrentUser, hasPermission } from '@/lib/rbac'

export const metadata: Metadata = { title: 'Pauta da turma' }

type ClassPautaPageProps = {
  params: Promise<{ id: string }>
}

export default async function ClassPautaPage({ params }: ClassPautaPageProps) {
  const { id } = await params
  const current = await getCurrentUser()
  if (!current || !hasPermission(current, 'grades:read')) {
    return <EmptyState>Não tem acesso a esta área.</EmptyState>
  }

  const context = await getClassContext(id)
  if (!context) notFound()

  if (!hasPermission(current, 'grades:manage')) {
    const assignedClassIds = await getAssignedClassIds(current.id)
    if (!assignedClassIds.includes(id)) {
      return <EmptyState>Não tem disciplinas atribuídas nesta turma.</EmptyState>
    }
  }

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 print:hidden">
        <Link href="/grades" className="text-sm font-medium text-primary hover:underline">
          ← Voltar às notas
        </Link>
        <div className="flex flex-wrap items-center gap-2">
          <a
            href={`/api/pautas/${id}`}
            className="inline-flex items-center rounded-md border border-border bg-card px-3 py-1.5 text-sm font-medium text-foreground hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            Descarregar PDF
          </a>
          <PrintButton />
        </div>
      </div>
      <PageHeader
        title={`Pauta · Turma ${context.code}`}
        description={`${context.courseCode} · Plano ${context.versionCode} · ${context.semesterName} · ${context.academicYearCode}. Valores abaixo de 10 aparecem a vermelho.`}
      />
      <SectionCard title="Notas por estudante">
        <ClassPauta classId={id} semesterId={context.semesterId} />
      </SectionCard>
    </>
  )
}
