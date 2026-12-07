import type { Metadata } from 'next'
import { AccountsList } from '@/components/finance/accounts-list'
import { PageHeader } from '@/components/page-header'
import { EmptyState } from '@/components/section-card'
import { getCurrentUser, hasPermission } from '@/lib/rbac'

export const metadata: Metadata = { title: 'Contas de estudantes' }

export default async function AccountsPage() {
  const current = await getCurrentUser()
  if (!current || !hasPermission(current, 'finance:read')) {
    return <EmptyState>Não tem acesso a esta área.</EmptyState>
  }

  return (
    <>
      <PageHeader
        title="Contas de estudantes"
        description="Valores cobrados, pagos e em aberto por pessoa. Uma cobrança é considerada em atraso quando passou a data de vencimento e ainda tem saldo."
      />
      <AccountsList />
    </>
  )
}
