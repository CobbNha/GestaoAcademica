import Link from 'next/link'
import { deleteCourseAction, updateCourseAction } from '@/app/actions/courses'
import { CourseForm } from '@/components/courses/course-form'
import { RowAction } from '@/components/row-action'
import {
  tableCellClass,
  tableClass,
  tableHeadCellClass,
  tableRowClass,
  tableWrapperClass,
} from '@/components/form-styles'
import { EmptyState } from '@/components/section-card'
import { StatusBadge } from '@/components/status-badge'
import {
  COURSE_LEVEL_LABELS,
  COURSE_MODALITY_LABELS,
  COURSE_REGIME_LABELS,
  COURSE_STATUS_LABELS,
  DURATION_UNIT_LABELS,
} from '@/lib/labels'
import { getCourses } from '@/lib/queries'

export async function CourseList({ canWrite }: { canWrite: boolean }) {
  const courseRows = await getCourses()

  if (courseRows.length === 0) {
    return <EmptyState>Ainda não existem cursos. Crie o primeiro ao lado.</EmptyState>
  }

  return (
    <div className={tableWrapperClass}>
      <table className={tableClass}>
        <caption className="sr-only">Cursos registados</caption>
        <thead className="bg-muted">
          <tr>
            <th scope="col" className={tableHeadCellClass}>Curso</th>
            <th scope="col" className={tableHeadCellClass}>Nível</th>
            <th scope="col" className={tableHeadCellClass}>Duração</th>
            <th scope="col" className={tableHeadCellClass}>Modalidade / Regime</th>
            <th scope="col" className={tableHeadCellClass}>Estado</th>
            <th scope="col" className={tableHeadCellClass}>Acções</th>
          </tr>
        </thead>
        <tbody>
          {courseRows.map((course) => (
            <CourseRows key={course.id} course={course} canWrite={canWrite} />
          ))}
        </tbody>
      </table>
    </div>
  )
}

type CourseRow = Awaited<ReturnType<typeof getCourses>>[number]

function CourseRows({ course, canWrite }: { course: CourseRow; canWrite: boolean }) {
  return (
    <>
      <tr className={tableRowClass}>
        <td className={tableCellClass}>
          <p className="font-medium">{course.name}</p>
          <p className="text-xs text-muted-foreground">{course.code}</p>
        </td>
        <td className={tableCellClass}>
          {COURSE_LEVEL_LABELS[course.level as keyof typeof COURSE_LEVEL_LABELS] ?? course.level}
        </td>
        <td className={tableCellClass}>
          {course.duration} {DURATION_UNIT_LABELS[course.durationUnit as keyof typeof DURATION_UNIT_LABELS]?.toLowerCase()}
        </td>
        <td className={tableCellClass}>
          {COURSE_MODALITY_LABELS[course.modality as keyof typeof COURSE_MODALITY_LABELS]} ·{' '}
          {COURSE_REGIME_LABELS[course.regime as keyof typeof COURSE_REGIME_LABELS]}
        </td>
        <td className={tableCellClass}>
          <StatusBadge
            label={COURSE_STATUS_LABELS[course.status as keyof typeof COURSE_STATUS_LABELS] ?? course.status}
            tone={course.status === 'active' ? 'positive' : 'neutral'}
          />
        </td>
        <td className={tableCellClass}>
          <div className="flex flex-wrap gap-2">
            <Link
              href={`/courses/${course.id}`}
              className="inline-flex items-center rounded-md border border-border bg-card px-3 py-1.5 text-sm font-medium text-foreground hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              Plano curricular
            </Link>
            {canWrite ? (
              <RowAction
                action={deleteCourseAction.bind(null, course.id)}
                label="Eliminar"
                tone="danger"
                confirmMessage="Eliminar este curso? Só é possível se não tiver planos curriculares associados."
              />
            ) : null}
          </div>
        </td>
      </tr>
      {canWrite ? (
        <tr className="bg-muted/40">
          <td colSpan={6} className="px-4 py-3">
            <details>
              <summary className="cursor-pointer text-sm font-medium text-primary">
                Editar {course.code}
              </summary>
              <div className="mt-4 max-w-4xl">
                <CourseForm
                  action={updateCourseAction.bind(null, course.id)}
                  submitLabel="Guardar alterações"
                  idPrefix={`edit-course-${course.id}`}
                  resetOnSuccess={false}
                  showStatus
                  defaults={course}
                />
              </div>
            </details>
          </td>
        </tr>
      ) : null}
    </>
  )
}
