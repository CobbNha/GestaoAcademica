import {
  tableCellClass,
  tableClass,
  tableHeadCellClass,
  tableRowClass,
  tableWrapperClass,
} from '@/components/form-styles'
import { EmptyState } from '@/components/section-card'
import { StatusBadge } from '@/components/status-badge'
import { getStudents } from '@/lib/queries-admissions'

export async function StudentList() {
  const rows = await getStudents()

  if (rows.length === 0) {
    return <EmptyState>Ainda não existem estudantes. Um estudante é criado na primeira matrícula aprovada.</EmptyState>
  }

  return (
    <div className={tableWrapperClass}>
      <table className={tableClass}>
        <caption className="sr-only">Estudantes registados</caption>
        <thead className="bg-muted">
          <tr>
            <th scope="col" className={tableHeadCellClass}>Código</th>
            <th scope="col" className={tableHeadCellClass}>Nome</th>
            <th scope="col" className={tableHeadCellClass}>Documento</th>
            <th scope="col" className={tableHeadCellClass}>Contactos</th>
            <th scope="col" className={tableHeadCellClass}>Estado</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id} className={tableRowClass}>
              <td className={`${tableCellClass} font-medium`}>{row.studentCode}</td>
              <td className={tableCellClass}>{row.fullName}</td>
              <td className={tableCellClass}>{row.idDocumentNumber}</td>
              <td className={tableCellClass}>
                <p>{row.phone}</p>
                {row.email ? <p className="text-xs text-muted-foreground">{row.email}</p> : null}
              </td>
              <td className={tableCellClass}>
                <StatusBadge label={row.status === 'active' ? 'Activo' : 'Inactivo'} tone={row.status === 'active' ? 'positive' : 'neutral'} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
