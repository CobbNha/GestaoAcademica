import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { eq } from 'drizzle-orm'
import { CurriculumPanel } from '@/components/courses/curriculum-panel'
import { PageHeader } from '@/components/page-header'
import { EmptyState } from '@/components/section-card'
import { db } from '@/lib/db'
import { courses } from '@/lib/db/schema'
import { COURSE_LEVEL_LABELS } from '@/lib/labels'
import { getAcademicYears, getSubjects } from '@/lib/queries'
import { getCurrentUser, hasPermission } from '@/lib/rbac'

export const metadata: Metadata = { title: 'Plano curricular' }

type CourseDetailPageProps = {
  params: Promise<{ id: string }>
}

export default async function CourseDetailPage({ params }: CourseDetailPageProps) {
  const { id } = await params
  const current = await getCurrentUser()
  if (!current || !hasPermission(current, 'structure:read')) {
    return <EmptyState>Não tem acesso a esta área.</EmptyState>
  }

  const [course] = await db.select().from(courses).where(eq(courses.id, id)).limit(1)
  if (!course) notFound()

  const [years, subjects] = await Promise.all([getAcademicYears(), getSubjects()])

  return (
    <>
      <div className="mb-2">
        <Link href="/courses" className="text-sm font-medium text-primary hover:underline">
          ← Voltar aos cursos
        </Link>
      </div>
      <PageHeader
        title={course.name}
        description={`${course.code} · ${COURSE_LEVEL_LABELS[course.level as keyof typeof COURSE_LEVEL_LABELS] ?? course.level}. Os planos curriculares definem os semestres e as disciplinas de cada versão do curso.`}
      />
      <CurriculumPanel
        courseId={course.id}
        canWrite={hasPermission(current, 'structure:write')}
        academicYears={years.map((year) => ({ id: year.id, label: `${year.code} · ${year.name}` }))}
        subjectOptions={subjects.map((subject) => ({ id: subject.id, label: `${subject.code} · ${subject.name}` }))}
      />
    </>
  )
}
