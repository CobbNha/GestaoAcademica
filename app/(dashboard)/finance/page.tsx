import type { Metadata } from 'next'
import Link from 'next/link'
import { FinanceSummaryCards } from '@/components/finance/finance-summary'
import { PageHeader } from '@/components/page-header'
import { EmptyState, SectionCard } from '@/components/section-card'
import { getFinanceSummary } from '@/lib/queries-finance'
import { getCurrentUser, hasPermission } from '@/lib/rbac'

export const metadata: Metadata = { title: 'Financeiro' }

export default async function FinancePage() {
  const current = await getCurrentUser()
  if (!current || !hasPermission(current, 'finance:read')) {
    return <EmptyState>Não tem acesso a esta área.</EmptyState>
  }

  const summary = await getFinanceSummary()

  return (
    <>
      <PageHeader
        title="Financeiro"
        description="Situação das contas, pagamentos recebidos e preços em vigor. As cobranças são geradas automaticamente com as candidaturas e matrículas."
      />
      <div className="grid gap-6">
        <FinanceSummaryCards summary={summary} />
        <SectionCard title="Atalhos">
          <ul className="grid gap-2 text-sm sm:grid-cols-2">
            <li>
              <Link href="/finance/accounts" className="font-medium text-primary hover:underline">
                Contas de estudantes e candidatos
              </Link>
            </li>
            <li>
              <Link href="/finance/fees" className="font-medium text-primary hover:underline">
                Tabela de preços
              </Link>
            </li>
          </ul>
        </SectionCard>
      </div>
    </>
  )
}
