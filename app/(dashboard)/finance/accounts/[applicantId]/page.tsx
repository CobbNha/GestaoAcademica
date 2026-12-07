import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { registerPaymentAction } from '@/app/actions/finance'
import { AccountCharges } from '@/components/finance/account-charges'
import { PaymentForm } from '@/components/finance/payment-form'
import { PaymentList } from '@/components/finance/payment-list'
import { PageHeader } from '@/components/page-header'
import { EmptyState, SectionCard } from '@/components/section-card'
import { outstandingOf } from '@/lib/finance'
import { formatMoney } from '@/lib/money'
import { getAccountCharges, getAccountHeader } from '@/lib/queries-finance'
import { getCurrentUser, hasPermission } from '@/lib/rbac'

export const metadata: Metadata = { title: 'Conta' }

type AccountPageProps = {
  params: Promise<{ applicantId: string }>
}

export default async function AccountPage({ params }: AccountPageProps) {
  const { applicantId } = await params
  const current = await getCurrentUser()
  if (!current || !hasPermission(current, 'finance:read')) {
    return <EmptyState>Não tem acesso a esta área.</EmptyState>
  }

  const header = await getAccountHeader(applicantId)
  if (!header) notFound()

  const canWrite = hasPermission(current, 'finance:write')
  const balances = await getAccountCharges(applicantId)
  const outstanding = balances.reduce((sum, balance) => sum + outstandingOf(balance), 0)

  return (
    <>
      <div className="mb-2">
        <Link href="/finance/accounts" className="text-sm font-medium text-primary hover:underline">
          ← Voltar às contas
        </Link>
      </div>
      <PageHeader
        title={header.fullName}
        description={`${header.studentCode ?? 'Candidato'} · ${header.idDocumentNumber} · Em aberto: ${formatMoney(outstanding)}`}
      />

      <div className="grid gap-6">
        {canWrite ? (
          <SectionCard
            title="Registar pagamento"
            description="O valor é aplicado às cobranças mais antigas primeiro. Não pode exceder o saldo em aberto."
          >
            <PaymentForm action={registerPaymentAction.bind(null, applicantId)} />
          </SectionCard>
        ) : null}

        <SectionCard title="Cobranças">
          <AccountCharges balances={balances} />
        </SectionCard>

        <SectionCard title="Pagamentos e recibos">
          <PaymentList applicantId={applicantId} canWrite={canWrite} />
        </SectionCard>
      </div>
    </>
  )
}
