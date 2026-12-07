import Link from 'next/link'
import { deleteClassAction, setClassStatusAction, updateClassAction } from '@/app/actions/classes'
import { ClassForm } from '@/components/classes/class-form'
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
import { CLASS_STATUS_LABELS } from '@/lib/labels'
import { getClassesWithContext } from '@/lib/queries'
import type { ClassStatus } from '@/lib/schemas'

type ClassListProps = {
  canWrite: boolean
  academicYears: { id: string; label: string }[]
  semesters: { id: string; label: string }[]
}

export async function ClassList({ canWrite, academicYears, semesters }: ClassListProps) {
  const classRows = await getClassesWithContext()

  if (classRows.length === 0) {
    return <EmptyState>Ainda não existem turmas. Crie a primeira ao lado.</EmptyState>
  }

  return (
    <div className={tableWrapperClass}>
      <table className={tableClass}>
        <caption className="sr-only">Turmas registadas</caption>
        <thead className="bg-muted">
          <tr>
            <th scope="col" className={tableHeadCellClass}>Turma</th>
            <th scope="col" className={tableHeadCellClass}>Ano lectivo</th>
            <th scope="col" className={tableHeadCellClass}>Curso e semestre</th>
            <th scope="col" className={tableHeadCellClass}>Capacidade</th>
            <th scope="col" className={tableHeadCellClass}>Estado</th>
            {canWrite ? <th scope="col" className={tableHeadCellClass}>Acções</th> : null}
          </tr>
        </thead>
        <tbody>
          {classRows.map((classRow) => {
            const status = classRow.status as ClassStatus
            return (
              <ClassRows
                key={classRow.id}
                row={classRow}
                status={status}
                canWrite={canWrite}
                academicYears={academicYears}
                semesters={semesters}
              />
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

type ClassRowData = Awaited<ReturnType<typeof getClassesWithContext>>[number]

function ClassRows({
  row,
  status,
  canWrite,
  academicYears,
  semesters,
}: {
  row: ClassRowData
  status: ClassStatus
  canWrite: boolean
  academicYears: { id: string; label: string }[]
  semesters: { id: string; label: string }[]
}) {
  return (
    <>
      <tr className={tableRowClass}>
        <td className={tableCellClass}>
          <p className="font-medium">
            {row.code}
            {row.name ? ` · ${row.name}` : ''}
          </p>
          <Link href={`/classes/${row.id}`} className="mt-1 inline-block text-xs font-medium text-primary hover:underline">
            Docentes e pauta
          </Link>
        </td>
        <td className={tableCellClass}>{row.academicYearCode}</td>
        <td className={tableCellClass}>
          {row.courseCode} · Plano {row.versionCode} · {row.semesterName}
        </td>
        <td className={tableCellClass}>{row.capacity ?? '—'}</td>
        <td className={tableCellClass}>
          <StatusBadge
            label={CLASS_STATUS_LABELS[status] ?? status}
            tone={status === 'open' ? 'positive' : 'neutral'}
          />
        </td>
        {canWrite ? (
          <td className={tableCellClass}>
            <div className="flex flex-wrap gap-2">
              <RowAction
                action={setClassStatusAction.bind(null, row.id, status === 'open' ? 'closed' : 'open')}
                label={status === 'open' ? 'Fechar turma' : 'Abrir turma'}
              />
              <RowAction
                action={deleteClassAction.bind(null, row.id)}
                label="Eliminar"
                tone="danger"
                confirmMessage="Eliminar esta turma?"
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
                Editar turma {row.code}
              </summary>
              <div className="mt-4 max-w-4xl">
                <ClassForm
                  action={updateClassAction.bind(null, row.id)}
                  submitLabel="Guardar alterações"
                  idPrefix={`edit-class-${row.id}`}
                  resetOnSuccess={false}
                  showStatus
                  academicYears={academicYears}
                  semesters={semesters}
                  defaults={{
                    academicYearId: row.academicYearId,
                    curriculumSemesterId: row.curriculumSemesterId,
                    code: row.code,
                    name: row.name,
                    capacity: row.capacity,
                    status: row.status,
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
