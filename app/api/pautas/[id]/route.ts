import { NextResponse } from 'next/server'
import { recordAudit } from '@/lib/audit'
import { db } from '@/lib/db'
import { PASS_MARK, getAssignedClassIds, getClassContext, getClassPauta } from '@/lib/grades'
import { buildPautaPdf } from '@/lib/pauta-pdf'
import { getCurrentUser, hasPermission } from '@/lib/rbac'

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const current = await getCurrentUser()
  if (!current || !hasPermission(current, 'grades:read')) {
    return NextResponse.json({ error: 'Sem permissão para exportar esta pauta.' }, { status: 403 })
  }
  if (!hasPermission(current, 'grades:manage')) {
    const assignedClassIds = await getAssignedClassIds(current.id)
    if (!assignedClassIds.includes(id)) {
      return NextResponse.json({ error: 'Sem permissão para exportar esta pauta.' }, { status: 403 })
    }
  }

  const context = await getClassContext(id)
  if (!context) return NextResponse.json({ error: 'Turma não encontrada.' }, { status: 404 })

  const pauta = await getClassPauta(id, context.semesterId)
  const issuedOn = new Intl.DateTimeFormat('pt-PT', {
    timeZone: 'Africa/Maputo',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(new Date())

  const bytes = await buildPautaPdf({
    institution: 'ISPOTEC — Instituto Superior Politécnico e de Tecnologias',
    title: 'PAUTA DE NOTAS',
    details: [
      `Curso: ${context.courseCode} — ${context.courseName}`,
      `Plano curricular ${context.versionCode} · ${context.curriculumYear}.º ano · ${context.semesterName}`,
      `Ano lectivo ${context.academicYearCode} · Turma ${context.code}${context.name ? ` (${context.name})` : ''}`,
    ],
    issuedOn,
    footer: `Pauta da turma ${context.code} · ${context.academicYearCode} · Documento gerado pela aplicação`,
    passMark: PASS_MARK,
    subjects: pauta.subjects.map((subject) => ({ code: subject.code, name: subject.name })),
    rows: pauta.rows.map((row) => ({
      fullName: row.fullName,
      studentCode: row.studentCode ?? '',
      enrollmentNumber: row.enrollmentNumber,
      values: row.values,
    })),
  })

  await db.transaction((tx) =>
    recordAudit(tx, {
      actor: current,
      action: 'pauta.export',
      module: 'grades',
      entityType: 'class',
      entityId: id,
      after: { students: pauta.rows.length, subjects: pauta.subjects.length, issuedOn },
    }),
  )

  const fileName = `pauta-${context.academicYearCode.replace('/', '-')}-${context.code}.pdf`
  return new NextResponse(new Blob([bytes as BlobPart], { type: 'application/pdf' }), {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="${fileName}"`,
      'Cache-Control': 'private, no-store',
    },
  })
}
