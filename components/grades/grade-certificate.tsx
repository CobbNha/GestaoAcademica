import { StatusBadge } from '@/components/status-badge'
import { PASS_MARK, type EnrollmentSheet } from '@/lib/grades'

function resultFor(value: number | null) {
  if (value === null) return { label: 'Sem nota', tone: 'neutral' as const }
  if (value >= PASS_MARK) return { label: 'Aprovado', tone: 'positive' as const }
  return { label: 'Reprovado', tone: 'critical' as const }
}

export function GradeCertificate({ sheet }: { sheet: EnrollmentSheet }) {
  const { enrollment, subjects } = sheet

  if (sheet.blocked) {
    return (
      <article className="mx-auto max-w-2xl rounded-lg border border-border bg-card p-8">
        <h1 className="text-2xl font-semibold text-foreground">Certidão de notas bloqueada</h1>
        <p className="mt-3 text-sm text-foreground">
          A conta de {enrollment.fullName} tem cobranças em atraso. A certidão só pode ser emitida depois de a situação ser regularizada.
        </p>
      </article>
    )
  }

  return (
    <article className="mx-auto max-w-2xl rounded-lg border border-border bg-card p-8 print:border-0 print:p-0">
      <header className="border-b border-border pb-4">
        <p className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">ISPOTEC</p>
        <h1 className="mt-1 text-2xl font-semibold text-foreground">Certidão de notas</h1>
        <dl className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-muted-foreground">Estudante</dt>
            <dd className="font-medium text-foreground">{enrollment.fullName}</dd>
            <dd className="text-muted-foreground">{enrollment.studentCode}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Curso</dt>
            <dd className="font-medium text-foreground">{enrollment.courseName}</dd>
            <dd className="text-muted-foreground">
              {enrollment.academicYearCode} · {enrollment.curriculumYear}.º ano · Matrícula {enrollment.enrollmentNumber}
            </dd>
          </div>
        </dl>
      </header>

      <table className="mt-6 w-full text-sm">
        <caption className="sr-only">Notas por disciplina</caption>
        <thead>
          <tr className="border-b border-border text-left text-muted-foreground">
            <th scope="col" className="py-2 font-medium">Disciplina</th>
            <th scope="col" className="py-2 font-medium">Semestre</th>
            <th scope="col" className="py-2 text-right font-medium">Nota</th>
            <th scope="col" className="py-2 text-right font-medium">Resultado</th>
          </tr>
        </thead>
        <tbody>
          {subjects.map((subject) => {
            const result = resultFor(subject.value)
            return (
              <tr key={subject.curriculumSubjectId} className="border-b border-border">
                <td className="py-2 text-foreground">
                  {subject.code} · {subject.name}
                </td>
                <td className="py-2 text-foreground">{subject.semesterNumber}.º</td>
                <td className="py-2 text-right text-foreground">{subject.value === null ? '—' : subject.value.toFixed(1)}</td>
                <td className="py-2 text-right">
                  <StatusBadge label={result.label} tone={result.tone} />
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </article>
  )
}
