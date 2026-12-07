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
import { outstandingOf, todayIso, type ChargeBalance } from '@/lib/finance'
import { FEE_KIND_LABELS } from '@/lib/labels'
import { formatMoney } from '@/lib/money'
import type { FeeKind } from '@/lib/schemas'

function chargeStatus(balance: ChargeBalance, today: string) {
  const outstanding = outstandingOf(balance)
  if (outstanding <= 0) return { label: 'Paga', tone: 'positive' as const }
  if (balance.dueOn < today) return { label: 'Em atraso', tone: 'critical' as const }
  if (balance.paidCents > 0) return { label: 'Parcial', tone: 'neutral' as const }
  return { label: 'Em aberto', tone: 'neutral' as const }
}

export function AccountCharges({ balances }: { balances: ChargeBalance[] }) {
  if (balances.length === 0) {
    return <EmptyState>Sem cobranças nesta conta.</EmptyState>
  }

  const today = todayIso()

  return (
    <div className={tableWrapperClass}>
      <table className={tableClass}>
        <caption className="sr-only">Cobranças da conta</caption>
        <thead className="bg-muted">
          <tr>
            <th scope="col" className={tableHeadCellClass}>Cobrança</th>
            <th scope="col" className={tableHeadCellClass}>Vencimento</th>
            <th scope="col" className={tableHeadCellClass}>Valor</th>
            <th scope="col" className={tableHeadCellClass}>Pago</th>
            <th scope="col" className={tableHeadCellClass}>Em aberto</th>
            <th scope="col" className={tableHeadCellClass}>Estado</th>
          </tr>
        </thead>
        <tbody>
          {balances.map((balance) => {
            const status = chargeStatus(balance, today)
            return (
              <tr key={balance.id} className={tableRowClass}>
                <td className={tableCellClass}>
                  <p className="font-medium">{balance.description}</p>
                  <p className="text-xs text-muted-foreground">{FEE_KIND_LABELS[balance.kind as FeeKind]}</p>
                </td>
                <td className={`${tableCellClass} whitespace-nowrap`}>{formatDate(balance.dueOn)}</td>
                <td className={`${tableCellClass} whitespace-nowrap`}>{formatMoney(balance.amountCents)}</td>
                <td className={`${tableCellClass} whitespace-nowrap`}>{formatMoney(balance.paidCents)}</td>
                <td className={`${tableCellClass} whitespace-nowrap font-medium`}>{formatMoney(outstandingOf(balance))}</td>
                <td className={tableCellClass}>
                  <StatusBadge label={status.label} tone={status.tone} />
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
