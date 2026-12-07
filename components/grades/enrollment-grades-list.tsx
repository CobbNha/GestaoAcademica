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
import { ENROLLMENT_STATUS_LABELS } from '@/lib/labels'
import { getEnrollments } from '@/lib/queries-admissions'
import type { EnrollmentStatus } from '@/lib/schemas'

export async function EnrollmentGradesList({ classIds }: { classIds: string[] | null }) {
  const rows = (await getEnrollments()).filter(
    (row) =>
      row.status !== 'cancelled' &&
      (classIds === null || (row.classId !== null && classIds.includes(row.classId))),
  )

  if (rows.length === 0) {
    return <EmptyState>Ainda não existem matrículas activas para registar notas.</EmptyState>
  }

  return (
    <div className={tableWrapperClass}>
      <table className={tableClass}>
        <caption className="sr-only">Matrículas para registo de notas</caption>
        <thead className="bg-muted">
          <tr>
            <th scope="col" className={tableHeadCellClass}>Nº matrícula</th>
            <th scope="col" className={tableHeadCellClass}>Estudante</th>
            <th scope="col" className={tableHeadCellClass}>Curso e ano lectivo</th>
            <th scope="col" className={tableHeadCellClass}>Estado</th>
            <th scope="col" className={tableHeadCellClass}><span className="sr-only">Acções</span></th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id} className={tableRowClass}>
              <td className={`${tableCellClass} font-medium`}>{row.enrollmentNumber}</td>
              <td className={tableCellClass}>
                <p className="font-medium">{row.fullName}</p>
                <p className="text-xs text-muted-foreground">{row.studentCode}</p>
              </td>
              <td className={tableCellClass}>
                {row.courseCode} · {row.academicYearCode} · {row.curriculumYear}.º ano
              </td>
              <td className={tableCellClass}>
                <StatusBadge
                  label={ENROLLMENT_STATUS_LABELS[row.status as EnrollmentStatus] ?? row.status}
                  tone={row.status === 'active' ? 'positive' : 'neutral'}
                />
              </td>
              <td className={tableCellClass}>
                <Link
                  href={`/grades/${row.id}`}
                  className="inline-flex items-center rounded-md border border-border bg-card px-3 py-1.5 text-sm font-medium text-foreground hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                >
                  Notas
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
