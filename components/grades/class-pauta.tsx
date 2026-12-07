import {
  tableCellClass,
  tableClass,
  tableHeadCellClass,
  tableRowClass,
  tableWrapperClass,
} from '@/components/form-styles'
import { EmptyState } from '@/components/section-card'
import { PASS_MARK, getClassPauta } from '@/lib/grades'

export async function ClassPauta({ classId, semesterId }: { classId: string; semesterId: string }) {
  const pauta = await getClassPauta(classId, semesterId)

  if (pauta.subjects.length === 0) {
    return <EmptyState>O semestre desta turma ainda não tem disciplinas no plano curricular.</EmptyState>
  }
  if (pauta.rows.length === 0) {
    return <EmptyState>Ainda não existem matrículas activas nesta turma.</EmptyState>
  }

  return (
    <div className={tableWrapperClass}>
      <table className={tableClass}>
        <caption className="sr-only">Pauta da turma</caption>
        <thead className="bg-muted">
          <tr>
            <th scope="col" className={tableHeadCellClass}>Estudante</th>
            {pauta.subjects.map((subject) => (
              <th key={subject.curriculumSubjectId} scope="col" className={`${tableHeadCellClass} text-right`}>
                {subject.code}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {pauta.rows.map((row) => (
            <tr key={row.enrollmentId} className={tableRowClass}>
              <td className={tableCellClass}>
                <p className="font-medium">{row.fullName}</p>
                <p className="text-xs text-muted-foreground">
                  {row.studentCode} · {row.enrollmentNumber}
                </p>
              </td>
              {row.values.map((value, index) => (
                <td
                  key={pauta.subjects[index].curriculumSubjectId}
                  className={`${tableCellClass} text-right tabular-nums ${value !== null && value < PASS_MARK ? 'text-destructive' : 'text-foreground'}`}
                >
                  {value === null ? '—' : value.toFixed(1)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
