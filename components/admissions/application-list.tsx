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
import { formatDateTime } from '@/lib/format'
import { APPLICATION_STATUS_LABELS, COURSE_MODALITY_LABELS, COURSE_REGIME_LABELS } from '@/lib/labels'
import { getApplications } from '@/lib/queries-admissions'
import type { ApplicationStatus, CourseModality, CourseRegime } from '@/lib/schemas'

export async function ApplicationList() {
  const rows = await getApplications()

  if (rows.length === 0) {
    return <EmptyState>Ainda não existem candidaturas registadas.</EmptyState>
  }

  return (
    <div className={tableWrapperClass}>
      <table className={tableClass}>
        <caption className="sr-only">Candidaturas registadas</caption>
        <thead className="bg-muted">
          <tr>
            <th scope="col" className={tableHeadCellClass}>Candidato</th>
            <th scope="col" className={tableHeadCellClass}>Curso</th>
            <th scope="col" className={tableHeadCellClass}>Ano lectivo</th>
            <th scope="col" className={tableHeadCellClass}>Regime · Modalidade</th>
            <th scope="col" className={tableHeadCellClass}>Registada em</th>
            <th scope="col" className={tableHeadCellClass}>Estado</th>
            <th scope="col" className={tableHeadCellClass}><span className="sr-only">Acções</span></th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => {
            const status = row.status as ApplicationStatus
            return (
              <tr key={row.id} className={tableRowClass}>
                <td className={tableCellClass}>
                  <p className="font-medium">{row.fullName}</p>
                  <p className="text-xs text-muted-foreground">{row.idDocumentNumber}</p>
                </td>
                <td className={tableCellClass}>{row.courseCode}</td>
                <td className={tableCellClass}>{row.academicYearCode}</td>
                <td className={tableCellClass}>
                  {COURSE_REGIME_LABELS[row.regime as CourseRegime]} · {COURSE_MODALITY_LABELS[row.modality as CourseModality]}
                </td>
                <td className={`${tableCellClass} whitespace-nowrap`}>{formatDateTime(row.createdAt)}</td>
                <td className={tableCellClass}>
                  <StatusBadge
                    label={APPLICATION_STATUS_LABELS[status] ?? status}
                    tone={status === 'approved' ? 'positive' : status === 'rejected' ? 'critical' : 'neutral'}
                  />
                </td>
                <td className={tableCellClass}>
                  <Link
                    href={`/admissions/${row.id}`}
                    className="inline-flex items-center rounded-md border border-border bg-card px-3 py-1.5 text-sm font-medium text-foreground hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                  >
                    Analisar
                  </Link>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
