import Link from 'next/link'
import {
  tableCellClass,
  tableClass,
  tableHeadCellClass,
  tableRowClass,
  tableWrapperClass,
} from '@/components/form-styles'
import { EmptyState } from '@/components/section-card'
import { StatusBadge } from '@/components/status-badge'
import { formatMoney } from '@/lib/money'
import { getAccounts } from '@/lib/queries-finance'

export async function AccountsList() {
  const rows = await getAccounts()

  if (rows.length === 0) {
    return <EmptyState>Ainda não existem contas com cobranças.</EmptyState>
  }

  return (
    <div className={tableWrapperClass}>
      <table className={tableClass}>
        <caption className="sr-only">Contas de candidatos e estudantes</caption>
        <thead className="bg-muted">
          <tr>
            <th scope="col" className={tableHeadCellClass}>Candidato · Estudante</th>
            <th scope="col" className={tableHeadCellClass}>Cobrado</th>
            <th scope="col" className={tableHeadCellClass}>Pago</th>
            <th scope="col" className={tableHeadCellClass}>Em aberto</th>
            <th scope="col" className={tableHeadCellClass}>Situação</th>
            <th scope="col" className={tableHeadCellClass}><span className="sr-only">Acções</span></th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.applicant_id} className={tableRowClass}>
              <td className={tableCellClass}>
                <p className="font-medium">{row.full_name}</p>
                <p className="text-xs text-muted-foreground">
                  {row.student_code ?? 'Candidato'} · {row.id_document_number}
                </p>
              </td>
              <td className={`${tableCellClass} whitespace-nowrap`}>{formatMoney(row.charged_cents)}</td>
              <td className={`${tableCellClass} whitespace-nowrap`}>{formatMoney(row.paid_cents)}</td>
              <td className={`${tableCellClass} whitespace-nowrap font-medium`}>{formatMoney(row.outstanding_cents)}</td>
              <td className={tableCellClass}>
                {row.overdue_charges > 0 ? (
                  <StatusBadge label={`${row.overdue_charges} em atraso`} tone="critical" />
                ) : row.outstanding_cents > 0 ? (
                  <StatusBadge label="Em aberto" tone="neutral" />
                ) : (
                  <StatusBadge label="Regularizada" tone="positive" />
                )}
              </td>
              <td className={tableCellClass}>
                <Link
                  href={`/finance/accounts/${row.applicant_id}`}
                  className="inline-flex items-center rounded-md border border-border bg-card px-3 py-1.5 text-sm font-medium text-foreground hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                >
                  Ver conta
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
