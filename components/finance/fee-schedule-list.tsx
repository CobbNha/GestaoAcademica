import { deleteFeeScheduleAction } from '@/app/actions/finance'
import {
  tableCellClass,
  tableClass,
  tableHeadCellClass,
  tableRowClass,
  tableWrapperClass,
} from '@/components/form-styles'
import { RowAction } from '@/components/row-action'
import { EmptyState } from '@/components/section-card'
import { formatDate } from '@/lib/format'
import { FEE_KIND_LABELS } from '@/lib/labels'
import { formatMoney } from '@/lib/money'
import { getFeeSchedules } from '@/lib/queries-finance'
import type { FeeKind } from '@/lib/schemas'

export async function FeeScheduleList({ canWrite }: { canWrite: boolean }) {
  const rows = await getFeeSchedules()

  if (rows.length === 0) {
    return <EmptyState>Ainda não existem preços definidos. Sem preços, nenhuma cobrança é gerada automaticamente.</EmptyState>
  }

  return (
    <div className={tableWrapperClass}>
      <table className={tableClass}>
        <caption className="sr-only">Tabela de preços</caption>
        <thead className="bg-muted">
          <tr>
            <th scope="col" className={tableHeadCellClass}>Designação</th>
            <th scope="col" className={tableHeadCellClass}>Tipo</th>
            <th scope="col" className={tableHeadCellClass}>Curso · Ano lectivo</th>
            <th scope="col" className={tableHeadCellClass}>Valor</th>
            <th scope="col" className={tableHeadCellClass}>Vencimento</th>
            {canWrite ? <th scope="col" className={tableHeadCellClass}><span className="sr-only">Acções</span></th> : null}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id} className={tableRowClass}>
              <td className={`${tableCellClass} font-medium`}>{row.name}</td>
              <td className={tableCellClass}>{FEE_KIND_LABELS[row.kind as FeeKind]}</td>
              <td className={tableCellClass}>
                {row.courseCode} · {row.academicYearCode}
              </td>
              <td className={`${tableCellClass} whitespace-nowrap`}>
                {formatMoney(row.amountCents)}
                {row.installments > 1 ? ` × ${row.installments}` : ''}
              </td>
              <td className={`${tableCellClass} whitespace-nowrap`}>
                {row.firstDueOn ? `A partir de ${formatDate(row.firstDueOn)}` : 'Imediato'}
              </td>
              {canWrite ? (
                <td className={tableCellClass}>
                  <RowAction
                    action={deleteFeeScheduleAction.bind(null, row.id)}
                    label="Remover"
                    tone="danger"
                    confirmMessage="Remover este preço? Não é possível se já tiver cobranças geradas."
                  />
                </td>
              ) : null}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
