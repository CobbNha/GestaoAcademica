import { setEnrollmentStatusAction } from '@/app/actions/enrollments'
import {
  tableCellClass,
  tableClass,
  tableHeadCellClass,
  tableRowClass,
  tableWrapperClass,
} from '@/components/form-styles'
import { RowAction } from '@/components/row-action'
import { EmptyState } from '@/components/section-card'
import { StatusBadge } from '@/components/status-badge'
import { formatDate } from '@/lib/format'
import { ENROLLMENT_STATUS_LABELS } from '@/lib/labels'
import { getEnrollments } from '@/lib/queries-admissions'
import type { EnrollmentStatus } from '@/lib/schemas'

export async function EnrollmentList({ canWrite }: { canWrite: boolean }) {
  const rows = await getEnrollments()

  if (rows.length === 0) {
    return <EmptyState>Ainda não existem matrículas. Efectue-as a partir de uma candidatura aprovada.</EmptyState>
  }

  return (
    <div className={tableWrapperClass}>
      <table className={tableClass}>
        <caption className="sr-only">Matrículas registadas</caption>
        <thead className="bg-muted">
          <tr>
            <th scope="col" className={tableHeadCellClass}>Nº matrícula</th>
            <th scope="col" className={tableHeadCellClass}>Estudante</th>
            <th scope="col" className={tableHeadCellClass}>Curso e ano lectivo</th>
            <th scope="col" className={tableHeadCellClass}>Plano · Ano · Turma</th>
            <th scope="col" className={tableHeadCellClass}>Data</th>
            <th scope="col" className={tableHeadCellClass}>Estado</th>
            {canWrite ? <th scope="col" className={tableHeadCellClass}>Acções</th> : null}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => {
            const status = row.status as EnrollmentStatus
            return (
              <tr key={row.id} className={tableRowClass}>
                <td className={`${tableCellClass} font-medium`}>{row.enrollmentNumber}</td>
                <td className={tableCellClass}>
                  <p className="font-medium">{row.fullName}</p>
                  <p className="text-xs text-muted-foreground">{row.studentCode}</p>
                </td>
                <td className={tableCellClass}>
                  {row.courseCode} · {row.academicYearCode}
                </td>
                <td className={tableCellClass}>
                  Plano {row.versionCode} · {row.curriculumYear}.º ano · {row.classCode ? `Turma ${row.classCode}` : 'sem turma'}
                </td>
                <td className={`${tableCellClass} whitespace-nowrap`}>{formatDate(row.enrolledOn)}</td>
                <td className={tableCellClass}>
                  <StatusBadge
                    label={ENROLLMENT_STATUS_LABELS[status] ?? status}
                    tone={status === 'active' ? 'positive' : status === 'cancelled' ? 'critical' : 'neutral'}
                  />
                </td>
                {canWrite ? (
                  <td className={tableCellClass}>
                    <div className="flex flex-wrap gap-2">
                      {status === 'active' ? (
                        <RowAction action={setEnrollmentStatusAction.bind(null, row.id, 'suspended')} label="Suspender" />
                      ) : null}
                      {status === 'suspended' ? (
                        <RowAction action={setEnrollmentStatusAction.bind(null, row.id, 'active')} label="Reactivar" />
                      ) : null}
                      {status === 'active' || status === 'suspended' ? (
                        <RowAction action={setEnrollmentStatusAction.bind(null, row.id, 'completed')} label="Concluir" />
                      ) : null}
                      {status !== 'cancelled' && status !== 'completed' ? (
                        <RowAction
                          action={setEnrollmentStatusAction.bind(null, row.id, 'cancelled')}
                          label="Cancelar"
                          tone="danger"
                          confirmMessage="Cancelar esta matrícula? O estudante pode ser matriculado novamente no mesmo curso e ano lectivo."
                        />
                      ) : null}
                    </div>
                  </td>
                ) : null}
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
