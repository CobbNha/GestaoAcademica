import { and, asc, eq } from 'drizzle-orm'
import { db } from '@/lib/db'
import {
  academicYears,
  applicants,
  courses,
  curriculumSemesters,
  curriculumSubjects,
  enrollments,
  grades,
  students,
  subjects,
} from '@/lib/db/schema'
import { DomainError } from '@/lib/errors'
import { hasOverdueDebt } from '@/lib/finance'

export const PASS_MARK = 10
const GRADE_FIELD_PREFIX = 'grade-'
const GRADE_PATTERN = /^\d{1,2}([.,]\d)?$/

export type GradeEntry = { curriculumSubjectId: string; value: number }

export function parseGradeEntries(formData: FormData): GradeEntry[] {
  const entries: GradeEntry[] = []
  for (const [key, raw] of formData.entries()) {
    if (!key.startsWith(GRADE_FIELD_PREFIX) || typeof raw !== 'string') continue
    const text = raw.trim()
    if (text === '') continue

    const value = Number(text.replace(',', '.'))
    if (!GRADE_PATTERN.test(text) || value < 0 || value > 20) {
      throw new DomainError(`Nota inválida: "${text}". Use valores de 0 a 20, com uma casa decimal.`)
    }
    entries.push({ curriculumSubjectId: key.slice(GRADE_FIELD_PREFIX.length), value })
  }
  return entries
}

export async function getEnrollmentSheet(enrollmentId: string) {
  const [enrollment] = await db
    .select({
      id: enrollments.id,
      enrollmentNumber: enrollments.enrollmentNumber,
      status: enrollments.status,
      curriculumVersionId: enrollments.curriculumVersionId,
      curriculumYear: enrollments.curriculumYear,
      applicantId: students.applicantId,
      studentCode: students.studentCode,
      fullName: applicants.fullName,
      courseCode: courses.code,
      courseName: courses.name,
      academicYearCode: academicYears.code,
    })
    .from(enrollments)
    .innerJoin(students, eq(students.id, enrollments.studentId))
    .innerJoin(applicants, eq(applicants.id, students.applicantId))
    .innerJoin(courses, eq(courses.id, enrollments.courseId))
    .innerJoin(academicYears, eq(academicYears.id, enrollments.academicYearId))
    .where(eq(enrollments.id, enrollmentId))
    .limit(1)
  if (!enrollment) return null

  const subjectRows = await db
    .select({
      curriculumSubjectId: curriculumSubjects.id,
      code: subjects.code,
      name: subjects.name,
      semesterNumber: curriculumSemesters.semesterNumber,
    })
    .from(curriculumSubjects)
    .innerJoin(curriculumSemesters, eq(curriculumSemesters.id, curriculumSubjects.curriculumSemesterId))
    .innerJoin(subjects, eq(subjects.id, curriculumSubjects.subjectId))
    .where(
      and(
        eq(curriculumSemesters.curriculumVersionId, enrollment.curriculumVersionId),
        eq(curriculumSemesters.yearNumber, enrollment.curriculumYear),
      ),
    )
    .orderBy(asc(curriculumSemesters.semesterNumber), asc(subjects.code))

  const savedGrades = await db
    .select({ curriculumSubjectId: grades.curriculumSubjectId, value: grades.value })
    .from(grades)
    .where(eq(grades.enrollmentId, enrollmentId))
  const valueBySubject = new Map(savedGrades.map((grade) => [grade.curriculumSubjectId, Number(grade.value)]))

  return {
    enrollment,
    subjects: subjectRows.map((subject) => ({
      ...subject,
      value: valueBySubject.get(subject.curriculumSubjectId) ?? null,
    })),
    blocked: await hasOverdueDebt(enrollment.applicantId),
  }
}

export type EnrollmentSheet = NonNullable<Awaited<ReturnType<typeof getEnrollmentSheet>>>
