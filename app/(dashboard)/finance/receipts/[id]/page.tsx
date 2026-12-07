import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { PrintButton } from '@/components/finance/print-button'
import { ReceiptView } from '@/components/finance/receipt-view'
import { EmptyState } from '@/components/section-card'
import { getPaymentReceipt } from '@/lib/queries-finance'
import { getCurrentUser, hasPermission } from '@/lib/rbac'

export const metadata: Metadata = { title: 'Recibo' }

type ReceiptPageProps = {
  params: Promise<{ id: string }>
}

export default async function ReceiptPage({ params }: ReceiptPageProps) {
  const { id } = await params
  const current = await getCurrentUser()
  if (!current || !hasPermission(current, 'finance:read')) {
    return <EmptyState>Não tem acesso a esta área.</EmptyState>
  }

  const receipt = await getPaymentReceipt(id)
  if (!receipt) notFound()

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 print:hidden">
        <Link href={`/finance/accounts/${receipt.payment.applicantId}`} className="text-sm font-medium text-primary hover:underline">
          ← Voltar à conta
        </Link>
        <PrintButton />
      </div>
      <ReceiptView receipt={receipt} />
    </>
  )
}
