import {
  tableCellClass,
  tableClass,
  tableHeadCellClass,
  tableRowClass,
  tableWrapperClass,
} from '@/components/form-styles'
import { EmptyState } from '@/components/section-card'
import { formatDateTime } from '@/lib/format'
import { getRecentAuditLogs } from '@/lib/queries'

export async function AuditTable() {
  const entries = await getRecentAuditLogs(100)

  if (entries.length === 0) {
    return <EmptyState>Ainda não existem registos de auditoria.</EmptyState>
  }

  return (
    <div className={tableWrapperClass}>
      <table className={tableClass}>
        <caption className="sr-only">Últimas operações registadas</caption>
        <thead className="bg-muted">
          <tr>
            <th scope="col" className={tableHeadCellClass}>Data</th>
            <th scope="col" className={tableHeadCellClass}>Responsável</th>
            <th scope="col" className={tableHeadCellClass}>Operação</th>
            <th scope="col" className={tableHeadCellClass}>Módulo</th>
            <th scope="col" className={tableHeadCellClass}>Alterações</th>
          </tr>
        </thead>
        <tbody>
          {entries.map((entry) => (
            <tr key={entry.id} className={tableRowClass}>
              <td className={`${tableCellClass} whitespace-nowrap`}>{formatDateTime(entry.createdAt)}</td>
              <td className={tableCellClass}>{entry.actorEmail ?? 'Sistema'}</td>
              <td className={`${tableCellClass} font-mono text-xs`}>{entry.action}</td>
              <td className={tableCellClass}>{entry.module}</td>
              <td className={tableCellClass}>
                {entry.beforeData || entry.afterData ? (
                  <details>
                    <summary className="cursor-pointer text-sm font-medium text-primary">Ver detalhes</summary>
                    <pre className="mt-2 max-w-md overflow-x-auto rounded-md bg-muted p-3 text-xs text-foreground">
                      {JSON.stringify({ antes: entry.beforeData, depois: entry.afterData }, null, 2)}
                    </pre>
                  </details>
                ) : (
                  <span className="text-muted-foreground">—</span>
                )}
                {entry.reason ? <p className="mt-1 text-xs text-muted-foreground">Motivo: {entry.reason}</p> : null}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
