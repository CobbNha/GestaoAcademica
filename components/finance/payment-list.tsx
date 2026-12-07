import Link from 'next/link'
import { cancelPaymentAction } from '@/app/actions/finance'
import { CancelPaymentForm } from '@/components/finance/cancel-payment-form'
import {
  tableCellClass,
  tableClass,
  tableHeadCellClass,
  tableRowClass,
  tableWrapperClass,
} from '@/components/form-styles'
import { EmptyState } from '@/components/section-card'
import { StatusBadge } from '@/components/status-badge'
import { formatDate } from '@/lib/format'
import { PAYMENT_METHOD_LABELS } from '@/lib/labels'
import { formatMoney } from '@/lib/money'
import { getApplicantPayments } from '@/lib/queries-finance'
import type { PaymentMethod } from '@/lib/schemas'

export async function PaymentList({ applicantId, canWrite }: { applicantId: string; canWrite: boolean }) {
  const rows = await getApplicantPayments(applicantId)

  if (rows.length === 0) {
    return <EmptyState>Ainda não existem pagamentos nesta conta.</EmptyState>
  }

  return (
    <div className={tableWrapperClass}>
      <table className={tableClass}>
        <caption className="sr-only">Pagamentos e recibos desta conta</caption>
        <thead className="bg-muted">
          <tr>
            <th scope="col" className={tableHeadCellClass}>Recibo</th>
            <th scope="col" className={tableHeadCellClass}>Data</th>
            <th scope="col" className={tableHeadCellClass}>Valor</th>
            <th scope="col" className={tableHeadCellClass}>Meio · Referência</th>
            <th scope="col" className={tableHeadCellClass}>Estado</th>
            {canWrite ? <th scope="col" className={tableHeadCellClass}><span className="sr-only">Acções</span></th> : null}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id} className={tableRowClass}>
              <td className={`${tableCellClass} font-medium`}>
                <Link href={`/finance/receipts/${row.id}`} className="text-primary hover:underline">
                  {row.receiptNumber}
                </Link>
              </td>
              <td className={`${tableCellClass} whitespace-nowrap`}>{formatDate(row.paidOn)}</td>
              <td className={`${tableCellClass} whitespace-nowrap`}>{formatMoney(row.amountCents)}</td>
              <td className={tableCellClass}>
                {PAYMENT_METHOD_LABELS[row.method as PaymentMethod]}
                {row.reference ? ` · ${row.reference}` : ''}
              </td>
              <td className={tableCellClass}>
                <StatusBadge
                  label={row.status === 'valid' ? 'Válido' : 'Anulado'}
                  tone={row.status === 'valid' ? 'positive' : 'critical'}
                />
                {row.status === 'cancelled' && row.cancelledReason ? (
                  <p className="mt-1 text-xs text-muted-foreground">{row.cancelledReason}</p>
                ) : null}
              </td>
              {canWrite ? (
                <td className={tableCellClass}>
                  {row.status === 'valid' ? (
                    <details>
                      <summary className="cursor-pointer text-sm font-medium text-destructive">Anular</summary>
                      <div className="mt-3 w-72">
                        <CancelPaymentForm
                          action={cancelPaymentAction.bind(null, row.id, applicantId)}
                          receiptNumber={row.receiptNumber}
                        />
                      </div>
                    </details>
                  ) : null}
                </td>
              ) : null}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
