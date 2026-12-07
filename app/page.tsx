import { redirect } from 'next/navigation'
import { StudentsDashboard } from '@/components/students-dashboard'
import { getCurrentUser } from '@/lib/session'
import { listEstudantes } from '@/lib/students/queries'

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>
}) {
  const user = await getCurrentUser()
  if (!user) redirect('/sign-in')

  const { q = '' } = await searchParams
  const students = await listEstudantes(q)

  return <StudentsDashboard students={students} userName={user.name} initialSearch={q} />
}
