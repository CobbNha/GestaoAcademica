import { resetUserPasswordAction, setUserActiveAction, updateUserRolesAction } from '@/app/actions/users'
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
import { UserPasswordForm, UserRolesForm } from '@/components/users/user-roles-form'
import type { RoleOption } from '@/components/users/user-form'
import { formatDateTime } from '@/lib/format'
import { ROLE_LABELS } from '@/lib/labels'
import { getUsersWithAccess } from '@/lib/queries'
import { ASSIGNABLE_ROLE_KEYS } from '@/lib/schemas'

type UserListProps = {
  canWrite: boolean
  canGrantSuperAdmin: boolean
}

export async function UserList({ canWrite, canGrantSuperAdmin }: UserListProps) {
  const users = await getUsersWithAccess()

  if (users.length === 0) {
    return <EmptyState>Ainda não existem utilizadores.</EmptyState>
  }

  const roleOptions: RoleOption[] = ASSIGNABLE_ROLE_KEYS.map((key) => ({
    key,
    label: ROLE_LABELS[key] ?? key,
    disabled: key === 'super_admin' && !canGrantSuperAdmin,
  }))

  return (
    <div className={tableWrapperClass}>
      <table className={tableClass}>
        <caption className="sr-only">Utilizadores do sistema</caption>
        <thead className="bg-muted">
          <tr>
            <th scope="col" className={tableHeadCellClass}>Utilizador</th>
            <th scope="col" className={tableHeadCellClass}>Funções</th>
            <th scope="col" className={tableHeadCellClass}>Último acesso</th>
            <th scope="col" className={tableHeadCellClass}>Estado</th>
            {canWrite ? <th scope="col" className={tableHeadCellClass}>Acções</th> : null}
          </tr>
        </thead>
        <tbody>
          {users.map((person) => (
            <UserRows
              key={person.id}
              person={person}
              canWrite={canWrite}
              roleOptions={roleOptions}
            />
          ))}
        </tbody>
      </table>
    </div>
  )
}

type PersonRow = Awaited<ReturnType<typeof getUsersWithAccess>>[number]

function UserRows({
  person,
  canWrite,
  roleOptions,
}: {
  person: PersonRow
  canWrite: boolean
  roleOptions: RoleOption[]
}) {
  const roleLabels = person.roleKeys.map((key) => ROLE_LABELS[key] ?? key)

  return (
    <>
      <tr className={tableRowClass}>
        <td className={tableCellClass}>
          <p className="font-medium">{person.name}</p>
          <p className="text-xs text-muted-foreground">{person.email}</p>
        </td>
        <td className={tableCellClass}>
          {roleLabels.length > 0 ? roleLabels.join(', ') : 'Sem funções atribuídas'}
        </td>
        <td className={tableCellClass}>{formatDateTime(person.lastAccess)}</td>
        <td className={tableCellClass}>
          <StatusBadge label={person.active ? 'Activa' : 'Desactivada'} tone={person.active ? 'positive' : 'critical'} />
        </td>
        {canWrite ? (
          <td className={tableCellClass}>
            <RowAction
              action={setUserActiveAction.bind(null, person.id, !person.active)}
              label={person.active ? 'Desactivar conta' : 'Activar conta'}
              tone={person.active ? 'danger' : 'default'}
              confirmMessage={person.active ? 'Desactivar esta conta? As sessões activas serão terminadas.' : undefined}
            />
          </td>
        ) : null}
      </tr>
      {canWrite ? (
        <tr className="bg-muted/40">
          <td colSpan={5} className="px-4 py-3">
            <div className="grid gap-6 lg:grid-cols-2">
              <details>
                <summary className="cursor-pointer text-sm font-medium text-primary">
                  Funções de {person.name}
                </summary>
                <div className="mt-4">
                  <UserRolesForm
                    action={updateUserRolesAction.bind(null, person.id)}
                    roleOptions={roleOptions}
                    currentRoleKeys={person.roleKeys}
                    idPrefix={`roles-${person.id}`}
                  />
                </div>
              </details>
              <details>
                <summary className="cursor-pointer text-sm font-medium text-primary">
                  Repor palavra-passe de {person.name}
                </summary>
                <div className="mt-4">
                  <UserPasswordForm
                    action={resetUserPasswordAction.bind(null, person.id)}
                    idPrefix={`password-${person.id}`}
                  />
                </div>
              </details>
            </div>
          </td>
        </tr>
      ) : null}
    </>
  )
}
