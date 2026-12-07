import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { AuthShell } from '@/components/auth-shell'
import { SignInForm } from '@/components/sign-in-form'
import { countActiveSuperAdmins, getCurrentUser } from '@/lib/rbac'

export const metadata: Metadata = { title: 'Iniciar sessão' }

export default async function SignInPage() {
  if (await getCurrentUser()) redirect('/')
  if ((await countActiveSuperAdmins()) === 0) redirect('/setup')

  return (
    <AuthShell
      title="Iniciar sessão"
      description="Introduza as credenciais atribuídas pela administração."
    >
      <SignInForm />
    </AuthShell>
  )
}
