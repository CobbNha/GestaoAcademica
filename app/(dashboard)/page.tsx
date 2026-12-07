import type { Metadata } from 'next'
import Link from 'next/link'
import { StatCard } from '@/components/dashboard/stat-card'
import { PageHeader } from '@/components/page-header'
import { SectionCard } from '@/components/section-card'
import { getCurrentUser, hasPermission } from '@/lib/rbac'
import { getDashboardCounts } from '@/lib/queries'

export const metadata: Metadata = { title: 'Painel' }

const QUICK_LINKS = [
  { href: '/academic-years', label: 'Anos lectivos', permission: 'structure:read' },
  { href: '/courses', label: 'Cursos e planos curriculares', permission: 'structure:read' },
  { href: '/subjects', label: 'Disciplinas', permission: 'structure:read' },
  { href: '/classes', label: 'Turmas', permission: 'structure:read' },
  { href: '/users', label: 'Utilizadores e funções', permission: 'users:read' },
  { href: '/audit', label: 'Auditoria', permission: 'audit:read' },
] as const

export default async function DashboardPage() {
  const current = await getCurrentUser()
  const counts = await getDashboardCounts()
  const visibleLinks = QUICK_LINKS.filter(
    (link) => current && hasPermission(current, link.permission),
  )

  return (
    <>
      <PageHeader
        title="Painel"
        description="Visão geral da estrutura académica da instituição."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Ano lectivo activo"
          value={counts.activeYear ? counts.activeYear.code : 'Nenhum'}
          hint={counts.activeYear?.name}
        />
        <StatCard label="Cursos activos" value={counts.activeCourses} />
        <StatCard label="Disciplinas" value={counts.subjects} />
        <StatCard label="Turmas abertas" value={counts.openClasses} />
      </div>

      {visibleLinks.length > 0 ? (
        <SectionCard title="Acesso rápido" className="mt-6">
          <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {visibleLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="block rounded-md border border-border bg-card px-4 py-3 text-sm font-medium text-foreground hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </SectionCard>
      ) : null}
    </>
  )
}
