import type { Metadata } from 'next'
import { AuditTable } from '@/components/audit/audit-table'
import { PageHeader } from '@/components/page-header'
import { EmptyState } from '@/components/section-card'
import { getCurrentUser, hasPermission } from '@/lib/rbac'

export const metadata: Metadata = { title: 'Auditoria' }

export default async function AuditPage() {
  const current = await getCurrentUser()
  if (!current || !hasPermission(current, 'audit:read')) {
    return <EmptyState>Não tem acesso a esta área.</EmptyState>
  }

  return (
    <>
      <PageHeader
        title="Auditoria"
        description="Histórico das operações sensíveis, com responsável, data e valores anteriores e novos. Os registos não podem ser alterados nem apagados."
      />
      <AuditTable />
    </>
  )
}
