import { StatusBadge } from '@/components/status-badge'
import { formatDate } from '@/lib/format'
import { PAYMENT_METHOD_LABELS } from '@/lib/labels'
import { formatMoney } from '@/lib/money'
import type { PaymentMethod } from '@/lib/schemas'
import type { getPaymentReceipt } from '@/lib/queries-finance'

type ReceiptData = NonNullable<Awaited<ReturnType<typeof getPaymentReceipt>>>

export function ReceiptView({ receipt }: { receipt: ReceiptData }) {
  const { payment, lines } = receipt
  const cancelled = payment.status === 'cancelled'

  return (
    <article className="mx-auto max-w-2xl rounded-lg border border-border bg-card p-8 print:border-0 print:p-0">
      <header className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">ISPOTEC</p>
          <h1 className="mt-1 text-2xl font-semibold text-foreground">Recibo {payment.receiptNumber}</h1>
        </div>
        <div className="text-right text-sm">
          <p className="text-muted-foreground">Data de pagamento</p>
          <p className="font-medium text-foreground">{formatDate(payment.paidOn)}</p>
          {cancelled ? <StatusBadge label="Anulado" tone="critical" /> : null}
        </div>
      </header>

      <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
        <div>
          <dt className="text-muted-foreground">Recebido de</dt>
          <dd className="font-medium text-foreground">{payment.fullName}</dd>
          <dd className="text-muted-foreground">{payment.idDocumentNumber}</dd>
          {payment.studentCode ? <dd className="text-muted-foreground">{payment.studentCode}</dd> : null}
        </div>
        <div>
          <dt className="text-muted-foreground">Meio de pagamento</dt>
          <dd className="font-medium text-foreground">
            {PAYMENT_METHOD_LABELS[payment.method as PaymentMethod]}
            {payment.reference ? ` · ${payment.reference}` : ''}
          </dd>
          <dd className="text-muted-foreground">Recebido por {payment.receivedBy ?? 'não identificado'}</dd>
        </div>
      </dl>

      <table className="mt-6 w-full text-sm">
        <caption className="sr-only">Cobranças pagas com este recibo</caption>
        <thead>
          <tr className="border-b border-border text-left text-muted-foreground">
            <th scope="col" className="py-2 font-medium">Descrição</th>
            <th scope="col" className="py-2 text-right font-medium">Valor</th>
          </tr>
        </thead>
        <tbody>
          {lines.map((line, index) => (
            <tr key={index} className="border-b border-border">
              <td className="py-2 text-foreground">{line.description}</td>
              <td className="py-2 text-right text-foreground">{formatMoney(line.amountCents)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <th scope="row" className="pt-3 text-left font-semibold text-foreground">Total</th>
            <td className="pt-3 text-right text-lg font-semibold text-foreground">{formatMoney(payment.amountCents)}</td>
          </tr>
        </tfoot>
      </table>

      {cancelled && payment.cancelledReason ? (
        <p className="mt-6 rounded-md bg-muted px-3 py-2 text-sm text-foreground">
          Anulado: {payment.cancelledReason}
        </p>
      ) : null}
    </article>
  )
}
