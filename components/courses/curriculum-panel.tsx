import {
  addSubjectToSemesterAction,
  createCurriculumVersionAction,
  deleteCurriculumVersionAction,
  removeSubjectFromSemesterAction,
  setCurriculumVersionStatusAction,
} from '@/app/actions/curriculum'
import { CurriculumVersionForm } from '@/components/courses/curriculum-version-form'
import { SemesterSubjectForm } from '@/components/courses/semester-subject-form'
import { RowAction } from '@/components/row-action'
import { EmptyState, SectionCard } from '@/components/section-card'
import { StatusBadge } from '@/components/status-badge'
import { CURRICULUM_STATUS_LABELS } from '@/lib/labels'
import { getCourseCurriculum } from '@/lib/queries'
import type { CurriculumStatus } from '@/lib/schemas'

type CurriculumPanelProps = {
  courseId: string
  canWrite: boolean
  academicYears: { id: string; label: string }[]
  subjectOptions: { id: string; label: string }[]
}

export async function CurriculumPanel({
  courseId,
  canWrite,
  academicYears,
  subjectOptions,
}: CurriculumPanelProps) {
  const versions = await getCourseCurriculum(courseId)
  const academicYearLabels = new Map(academicYears.map((year) => [year.id, year.label]))

  return (
    <div className="grid gap-6">
      {canWrite ? (
        <SectionCard
          title="Novo plano curricular"
          description="Ao criar o plano, são gerados automaticamente os semestres de acordo com a duração do curso."
        >
          <CurriculumVersionForm action={createCurriculumVersionAction.bind(null, courseId)} academicYears={academicYears} />
        </SectionCard>
      ) : null}

      {versions.length === 0 ? (
        <EmptyState>Este curso ainda não tem planos curriculares.</EmptyState>
      ) : (
        versions.map((version) => (
          <SectionCard
            key={version.id}
            title={`Plano ${version.versionCode} · ${version.name}`}
            description={
              version.startAcademicYearId
                ? `Ano de ingresso: ${academicYearLabels.get(version.startAcademicYearId) ?? 'não definido'}`
                : 'Ano de ingresso não definido.'
            }
          >
            <div className="mb-5 flex flex-wrap items-center gap-2">
              <StatusBadge
                label={CURRICULUM_STATUS_LABELS[version.status as CurriculumStatus] ?? version.status}
                tone={version.status === 'active' ? 'positive' : 'neutral'}
              />
              {canWrite && version.status !== 'active' ? (
                <RowAction
                  action={setCurriculumVersionStatusAction.bind(null, version.id, 'active')}
                  label="Colocar em vigor"
                />
              ) : null}
              {canWrite && version.status === 'active' ? (
                <RowAction
                  action={setCurriculumVersionStatusAction.bind(null, version.id, 'retired')}
                  label="Retirar"
                />
              ) : null}
              {canWrite ? (
                <RowAction
                  action={deleteCurriculumVersionAction.bind(null, version.id)}
                  label="Eliminar plano"
                  tone="danger"
                  confirmMessage="Eliminar este plano curricular e os seus semestres?"
                />
              ) : null}
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              {version.semesters.map((semester) => (
                <article key={semester.id} className="rounded-md border border-border p-4">
                  <h3 className="text-sm font-semibold text-foreground">{semester.name}</h3>
                  {semester.subjects.length === 0 ? (
                    <p className="mt-2 text-sm text-muted-foreground">Sem disciplinas associadas.</p>
                  ) : (
                    <ul className="mt-2 grid gap-2">
                      {semester.subjects.map((link) => (
                        <li key={link.id} className="flex flex-wrap items-center justify-between gap-2 text-sm">
                          <span>
                            {link.code} · {link.name} ({link.workloadHours} h)
                            {link.isMandatory ? null : (
                              <span className="ml-1 text-xs text-muted-foreground">Opcional</span>
                            )}
                          </span>
                          {canWrite ? (
                            <RowAction
                              action={removeSubjectFromSemesterAction.bind(null, link.id)}
                              label="Remover"
                              tone="danger"
                              confirmMessage="Remover esta disciplina do semestre?"
                            />
                          ) : null}
                        </li>
                      ))}
                    </ul>
                  )}
                  {canWrite ? (
                    <details className="mt-4">
                      <summary className="cursor-pointer text-sm font-medium text-primary">
                        Adicionar disciplina
                      </summary>
                      <div className="mt-3">
                        <SemesterSubjectForm
                          action={addSubjectToSemesterAction.bind(null, semester.id)}
                          subjects={subjectOptions}
                          idPrefix={`semester-${semester.id}`}
                        />
                      </div>
                    </details>
                  ) : null}
                </article>
              ))}
            </div>
          </SectionCard>
        ))
      )}
    </div>
  )
}
