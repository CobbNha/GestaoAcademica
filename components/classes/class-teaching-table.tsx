import { assignTeacherAction } from '@/app/actions/assignments'
import { TeacherAssignmentForm } from '@/components/classes/teacher-assignment-form'
import {
  tableCellClass,
  tableClass,
  tableHeadCellClass,
  tableRowClass,
  tableWrapperClass,
} from '@/components/form-styles'
import { EmptyState } from '@/components/section-card'
import { getClassTeachingRows, getTeachers } from '@/lib/grades'

type ClassTeachingTableProps = {
  classId: string
  semesterId: string
  canWrite: boolean
}

export async function ClassTeachingTable({ classId, semesterId, canWrite }: ClassTeachingTableProps) {
  const [rows, teachers] = await Promise.all([
    getClassTeachingRows(classId, semesterId),
    getTeachers(),
  ])

  if (rows.length === 0) {
    return <EmptyState>O semestre desta turma ainda não tem disciplinas no plano curricular.</EmptyState>
  }

  const teacherOptions = teachers.map((teacher) => ({
    id: teacher.id,
    label: teacher.name || teacher.email,
  }))

  return (
    <div className={tableWrapperClass}>
      <table className={tableClass}>
        <caption className="sr-only">Docentes por disciplina da turma</caption>
        <thead className="bg-muted">
          <tr>
            <th scope="col" className={tableHeadCellClass}>Disciplina</th>
            <th scope="col" className={tableHeadCellClass}>Docente</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.curriculumSubjectId} className={tableRowClass}>
              <td className={tableCellClass}>
                <p className="font-medium">{row.code}</p>
                <p className="text-xs text-muted-foreground">{row.name}</p>
              </td>
              <td className={tableCellClass}>
                {canWrite ? (
                  <div className="max-w-sm">
                    <TeacherAssignmentForm
                      action={assignTeacherAction.bind(null, classId, row.curriculumSubjectId)}
                      teachers={teacherOptions}
                      defaultTeacherId={row.teacherId}
                      idPrefix={`teacher-${row.curriculumSubjectId}`}
                    />
                  </div>
                ) : (
                  <span>{row.teacherName ?? 'Sem docente'}</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
