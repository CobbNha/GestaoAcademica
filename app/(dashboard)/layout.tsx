import { redirect } from 'next/navigation'
import { AppShell } from '@/components/app-shell'
import { ROLE_LABELS } from '@/lib/labels'
import { buildNavSections } from '@/lib/navigation'
import { countActiveSuperAdmins, getCurrentUser } from '@/lib/rbac'

export default async function DashboardLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const current = await getCurrentUser()
  if (!current) {
    redirect((await countActiveSuperAdmins()) === 0 ? '/setup' : '/sign-in')
  }

  const roleLabels = current.roleKeys.length
    ? current.roleKeys.map((key) => ROLE_LABELS[key] ?? key)
    : ['Sem funções atribuídas']

  return (
    <AppShell
      userName={current.name}
      roleLabels={roleLabels}
      sections={buildNavSections(current)}
    >
      {children}
    </AppShell>
  )
}
