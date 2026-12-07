import type { FinanceSummary } from '@/lib/queries-finance'
import { formatMoney } from '@/lib/money'

export function FinanceSummaryCards({ summary }: { summary: FinanceSummary }) {
  const cards = [
    { label: 'Total em aberto', value: formatMoney(summary.outstandingCents) },
    { label: 'Recebido neste mês', value: formatMoney(summary.collectedThisMonthCents) },
    { label: 'Contas em atraso', value: String(summary.accountsOverdue) },
  ]

  return (
    <dl className="grid gap-4 sm:grid-cols-3">
      {cards.map((card) => (
        <div key={card.label} className="rounded-lg border border-border bg-card p-5">
          <dt className="text-sm text-muted-foreground">{card.label}</dt>
          <dd className="mt-2 text-2xl font-semibold tracking-tight text-foreground">{card.value}</dd>
        </div>
      ))}
    </dl>
  )
}
