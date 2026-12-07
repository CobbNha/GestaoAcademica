import type { Metadata } from 'next'
import { createUserAction } from '@/app/actions/users'
import { PageHeader } from '@/components/page-header'
import { EmptyState, SectionCard } from '@/components/section-card'
import type { RoleOption } from '@/components/users/user-form'
import { UserForm } from '@/components/users/user-form'
import { UserList } from '@/components/users/user-list'
import { ROLE_LABELS } from '@/lib/labels'
import { getCurrentUser, hasPermission } from '@/lib/rbac'
import { ASSIGNABLE_ROLE_KEYS } from '@/lib/schemas'

export const metadata: Metadata = { title: 'Utilizadores' }

export default async function UsersPage() {
  const current = await getCurrentUser()
  if (!current || !hasPermission(current, 'users:read')) {
    return <EmptyState>Não tem acesso a esta área.</EmptyState>
  }

  const canWrite = hasPermission(current, 'users:write')
  const canGrantSuperAdmin = current.isSuperAdmin
  const roleOptions: RoleOption[] = ASSIGNABLE_ROLE_KEYS.map((key) => ({
    key,
    label: ROLE_LABELS[key] ?? key,
    disabled: key === 'super_admin' && !canGrantSuperAdmin,
  }))

  return (
    <>
      <PageHeader
        title="Utilizadores e funções"
        description="Crie contas, atribua funções, active ou desactive acessos e reponha palavras-passe. As contas não são criadas através de registo público."
      />
      <div className="grid gap-6">
        {canWrite ? (
          <SectionCard title="Novo utilizador">
            <UserForm action={createUserAction} roleOptions={roleOptions} />
          </SectionCard>
        ) : null}
        <UserList canWrite={canWrite} canGrantSuperAdmin={canGrantSuperAdmin} />
      </div>
    </>
  )
}
