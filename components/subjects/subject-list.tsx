import { deleteSubjectAction, updateSubjectAction } from '@/app/actions/subjects'
import {
  tableCellClass,
  tableClass,
  tableHeadCellClass,
  tableRowClass,
  tableWrapperClass,
} from '@/components/form-styles'
import { RowAction } from '@/components/row-action'
import { SubjectForm } from '@/components/subjects/subject-form'
import { EmptyState } from '@/components/section-card'
import { getSubjects } from '@/lib/queries'

export async function SubjectList({ canWrite }: { canWrite: boolean }) {
  const subjectRows = await getSubjects()

  if (subjectRows.length === 0) {
    return <EmptyState>Ainda não existem disciplinas. Crie a primeira ao lado.</EmptyState>
  }

  return (
    <div className={tableWrapperClass}>
      <table className={tableClass}>
        <caption className="sr-only">Disciplinas registadas</caption>
        <thead className="bg-muted">
          <tr>
            <th scope="col" className={tableHeadCellClass}>Código</th>
            <th scope="col" className={tableHeadCellClass}>Disciplina</th>
            <th scope="col" className={tableHeadCellClass}>Carga horária</th>
            <th scope="col" className={tableHeadCellClass}>Créditos</th>
            {canWrite ? <th scope="col" className={tableHeadCellClass}>Acções</th> : null}
          </tr>
        </thead>
        <tbody>
          {subjectRows.map((subject) => (
            <tr key={subject.id} className={tableRowClass}>
              <td className={`${tableCellClass} font-medium`}>{subject.code}</td>
              <td className={tableCellClass}>{subject.name}</td>
              <td className={tableCellClass}>{subject.workloadHours} h</td>
              <td className={tableCellClass}>{subject.credits ?? '—'}</td>
              {canWrite ? (
                <td className={tableCellClass}>
                  <div className="grid gap-3">
                    <details>
                      <summary className="cursor-pointer text-sm font-medium text-primary">
                        Editar
                      </summary>
                      <div className="mt-3 max-w-2xl">
                        <SubjectForm
                          action={updateSubjectAction.bind(null, subject.id)}
                          submitLabel="Guardar alterações"
                          idPrefix={`edit-subject-${subject.id}`}
                          resetOnSuccess={false}
                          defaults={subject}
                        />
                      </div>
                    </details>
                    <div>
                      <RowAction
                        action={deleteSubjectAction.bind(null, subject.id)}
                        label="Eliminar"
                        tone="danger"
                        confirmMessage="Eliminar esta disciplina? Só é possível se não estiver associada a planos curriculares."
                      />
                    </div>
                  </div>
                </td>
              ) : null}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
