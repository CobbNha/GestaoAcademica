import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { AuthShell } from '@/components/auth-shell'
import { SetupForm } from '@/components/setup-form'
import { countActiveSuperAdmins } from '@/lib/rbac'

export const metadata: Metadata = { title: 'Configuração inicial' }

export default async function SetupPage() {
  if ((await countActiveSuperAdmins()) > 0) redirect('/sign-in')

  return (
    <AuthShell
      title="Configuração inicial"
      description="Crie a conta do Administrador Principal. Esta página deixa de estar disponível após a criação."
    >
      <SetupForm />
    </AuthShell>
  )
}
