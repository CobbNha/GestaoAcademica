import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { updateApplicationDecisionAction } from '@/app/actions/admissions'
import { enrollApplicationAction } from '@/app/actions/enrollments'
import { ApplicationDecisionForm } from '@/components/admissions/application-decision-form'
import { EnrollForm } from '@/components/admissions/enroll-form'
import { PageHeader } from '@/components/page-header'
import { EmptyState, SectionCard } from '@/components/section-card'
import { StatusBadge } from '@/components/status-badge'
import { formatDate } from '@/lib/format'
import {
  APPLICATION_STATUS_LABELS,
  COURSE_MODALITY_LABELS,
  COURSE_REGIME_LABELS,
  ENROLLMENT_STATUS_LABELS,
  GENDER_LABELS,
  ID_DOCUMENT_TYPE_LABELS,
} from '@/lib/labels'
import {
  getApplicationDetail,
  getClassOptionsForApplication,
  getEnrollmentsForApplication,
  getVersionOptionsForCourse,
} from '@/lib/queries-admissions'
import { getCurrentUser, hasPermission } from '@/lib/rbac'
import type { ApplicationStatus, CourseModality, CourseRegime, EnrollmentStatus, Gender, IdDocumentType } from '@/lib/schemas'

export const metadata: Metadata = { title: 'Candidatura' }

type ApplicationDetailPageProps = {
  params: Promise<{ id: string }>
}

export default async function ApplicationDetailPage({ params }: ApplicationDetailPageProps) {
  const { id } = await params
  const current = await getCurrentUser()
  if (!current || !hasPermission(current, 'admissions:read')) {
    return <EmptyState>Não tem acesso a esta área.</EmptyState>
  }

  const detail = await getApplicationDetail(id)
  if (!detail) notFound()

  const { application, applicant } = detail
  const status = application.status as ApplicationStatus
  const canDecide = hasPermission(current, 'admissions:write')
  const canEnroll = hasPermission(current, 'enrollments:write')

  const enrollmentRows = await getEnrollmentsForApplication(id)
  const hasOpenEnrollment = enrollmentRows.some((row) => row.status !== 'cancelled')
  const showEnrollForm = canEnroll && status === 'approved' && !hasOpenEnrollment

  const [versions, classes] = showEnrollForm
    ? await Promise.all([
        getVersionOptionsForCourse(application.courseId),
        getClassOptionsForApplication(application.academicYearId, application.courseId),
      ])
    : [[], []]

  return (
    <>
      <div className="mb-2">
        <Link href="/admissions" className="text-sm font-medium text-primary hover:underline">
          ← Voltar às candidaturas
        </Link>
      </div>
      <PageHeader
        title={applicant.fullName}
        description={`${detail.courseCode} · ${detail.academicYearCode}. ${COURSE_REGIME_LABELS[application.regime as CourseRegime]}, ${COURSE_MODALITY_LABELS[application.modality as CourseModality].toLowerCase()}.`}
        actions={
          <StatusBadge
            label={APPLICATION_STATUS_LABELS[status]}
            tone={status === 'approved' ? 'positive' : status === 'rejected' ? 'critical' : 'neutral'}
          />
        }
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <SectionCard title="Dados do candidato">
          <dl className="grid gap-3 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-muted-foreground">Data de nascimento</dt>
              <dd className="font-medium text-foreground">{formatDate(applicant.birthDate)}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Sexo</dt>
              <dd className="font-medium text-foreground">{GENDER_LABELS[applicant.gender as Gender]}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Documento</dt>
              <dd className="font-medium text-foreground">
                {ID_DOCUMENT_TYPE_LABELS[applicant.idDocumentType as IdDocumentType]} {applicant.idDocumentNumber}
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Contacto</dt>
              <dd className="font-medium text-foreground">{applicant.phone}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Email</dt>
              <dd className="font-medium text-foreground">{applicant.email ?? '—'}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Endereço</dt>
              <dd className="font-medium text-foreground">{applicant.address ?? '—'}</dd>
            </div>
          </dl>
          {application.decisionReason ? (
            <p className="mt-4 rounded-md bg-muted px-3 py-2 text-sm text-foreground">
              Justificação: {application.decisionReason}
            </p>
          ) : null}
        </SectionCard>

        {canDecide && status !== 'approved' ? (
          <SectionCard title="Decisão sobre a candidatura" description="Uma candidatura aprovada não pode ser alterada.">
            <ApplicationDecisionForm
              action={updateApplicationDecisionAction.bind(null, id)}
              currentStatus={status}
            />
          </SectionCard>
        ) : null}
      </div>

      {showEnrollForm ? (
        <div className="mt-6">
          <SectionCard
            title="Matricular estudante"
            description="Cria o estudante se for a primeira matrícula e regista a matrícula no plano, ano curricular e turma escolhidos."
          >
            <EnrollForm
              action={enrollApplicationAction.bind(null, id)}
              versions={versions.map((version) => ({ id: version.id, label: `Plano ${version.versionCode} · ${version.name}` }))}
              classes={classes.map((classRow) => ({ id: classRow.id, label: `Turma ${classRow.code} · Plano ${classRow.versionCode} · ${classRow.semesterName}` }))}
            />
          </SectionCard>
        </div>
      ) : null}

      {enrollmentRows.length > 0 ? (
        <div className="mt-6">
          <SectionCard title="Matrículas desta candidatura">
            <ul className="grid gap-2 text-sm">
              {enrollmentRows.map((row) => (
                <li key={row.id} className="flex flex-wrap items-center justify-between gap-2">
                  <span>
                    {row.enrollmentNumber} · {row.curriculumYear}.º ano
                  </span>
                  <StatusBadge
                    label={ENROLLMENT_STATUS_LABELS[row.status as EnrollmentStatus] ?? row.status}
                    tone={row.status === 'active' ? 'positive' : 'neutral'}
                  />
                </li>
              ))}
            </ul>
          </SectionCard>
        </div>
      ) : null}
    </>
  )
}
