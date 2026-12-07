import {
  deleteAcademicYearAction,
  setAcademicYearStatusAction,
  updateAcademicYearAction,
} from '@/app/actions/academic-years'
import { AcademicYearForm } from '@/components/academic-years/academic-year-form'
import { RowAction } from '@/components/row-action'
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
import { ACADEMIC_YEAR_STATUS_LABELS } from '@/lib/labels'
import { getAcademicYears } from '@/lib/queries'

export async function AcademicYearList({ canWrite }: { canWrite: boolean }) {
  const years = await getAcademicYears()

  if (years.length === 0) {
    return (
      <EmptyState>
        Ainda não existem anos lectivos. Crie o primeiro ao lado.
      </EmptyState>
    )
  }

  return (
    <div className={tableWrapperClass}>
      <table className={tableClass}>
        <caption className="sr-only">Anos lectivos registados</caption>
        <thead className="bg-muted">
          <tr>
            <th scope="col" className={tableHeadCellClass}>Código</th>
            <th scope="col" className={tableHeadCellClass}>Designação</th>
            <th scope="col" className={tableHeadCellClass}>Período</th>
            <th scope="col" className={tableHeadCellClass}>Inscrições</th>
            <th scope="col" className={tableHeadCellClass}>Estado</th>
            {canWrite ? <th scope="col" className={tableHeadCellClass}>Acções</th> : null}
          </tr>
        </thead>
        <tbody>
          {years.map((year) => (
            <AcademicYearRows key={year.id} year={year} canWrite={canWrite} />
          ))}
        </tbody>
      </table>
    </div>
  )
}

type YearRow = Awaited<ReturnType<typeof getAcademicYears>>[number]

function AcademicYearRows({ year, canWrite }: { year: YearRow; canWrite: boolean }) {
  const statusTone = year.status === 'active' ? 'positive' : 'neutral'
  const statusLabel = ACADEMIC_YEAR_STATUS_LABELS[year.status as keyof typeof ACADEMIC_YEAR_STATUS_LABELS] ?? year.status

  return (
    <>
      <tr className={tableRowClass}>
        <td className={`${tableCellClass} font-medium`}>{year.code}</td>
        <td className={tableCellClass}>{year.name}</td>
        <td className={tableCellClass}>
          {formatDate(year.startDate)} – {formatDate(year.endDate)}
        </td>
        <td className={tableCellClass}>
          {year.enrollmentStart || year.enrollmentEnd
            ? `${formatDate(year.enrollmentStart)} – ${formatDate(year.enrollmentEnd)}`
            : '—'}
        </td>
        <td className={tableCellClass}>
          <StatusBadge label={statusLabel} tone={statusTone} />
        </td>
        {canWrite ? (
          <td className={tableCellClass}>
            <div className="flex flex-wrap gap-2">
              {year.status !== 'active' && year.status !== 'closed' ? (
                <RowAction
                  action={setAcademicYearStatusAction.bind(null, year.id, 'active')}
                  label="Activar"
                />
              ) : null}
              {year.status === 'active' ? (
                <RowAction
                  action={setAcademicYearStatusAction.bind(null, year.id, 'closed')}
                  label="Encerrar"
                  confirmMessage="Encerrar este ano lectivo?"
                />
              ) : null}
              {year.status === 'closed' ? (
                <RowAction
                  action={setAcademicYearStatusAction.bind(null, year.id, 'planned')}
                  label="Reabrir"
                />
              ) : null}
              <RowAction
                action={deleteAcademicYearAction.bind(null, year.id)}
                label="Eliminar"
                tone="danger"
                confirmMessage="Eliminar este ano lectivo? Esta acção não pode ser desfeita."
              />
            </div>
          </td>
        ) : null}
      </tr>
      {canWrite ? (
        <tr className="bg-muted/40">
          <td colSpan={6} className="px-4 py-3">
            <details>
              <summary className="cursor-pointer text-sm font-medium text-primary">
                Editar {year.code}
              </summary>
              <div className="mt-4 max-w-3xl">
                <AcademicYearForm
                  action={updateAcademicYearAction.bind(null, year.id)}
                  submitLabel="Guardar alterações"
                  idPrefix={`edit-year-${year.id}`}
                  resetOnSuccess={false}
                  defaults={{
                    code: year.code,
                    name: year.name,
                    startDate: year.startDate,
                    endDate: year.endDate,
                    enrollmentStart: year.enrollmentStart,
                    enrollmentEnd: year.enrollmentEnd,
                  }}
                />
              </div>
            </details>
          </td>
        </tr>
      ) : null}
    </>
  )
}
