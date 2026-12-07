import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { PrintButton } from '@/components/finance/print-button'
import { GradeCertificate } from '@/components/grades/grade-certificate'
import { EmptyState } from '@/components/section-card'
import { getEnrollmentSheet } from '@/lib/grades'
import { getCurrentUser, hasPermission } from '@/lib/rbac'

export const metadata: Metadata = { title: 'Certidão de notas' }

type CertificatePageProps = {
  params: Promise<{ id: string }>
}

export default async function CertificatePage({ params }: CertificatePageProps) {
  const { id } = await params
  const current = await getCurrentUser()
  if (!current || !hasPermission(current, 'grades:manage')) {
    return <EmptyState>Não tem acesso a esta área.</EmptyState>
  }

  const sheet = await getEnrollmentSheet(id)
  if (!sheet) notFound()

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 print:hidden">
        <Link href={`/grades/${id}`} className="text-sm font-medium text-primary hover:underline">
          ← Voltar às notas
        </Link>
        {sheet.blocked ? null : <PrintButton />}
      </div>
      <GradeCertificate sheet={sheet} />
    </>
  )
}
