import { and, asc, eq, ne } from 'drizzle-orm'
import { db } from '@/lib/db'
import {
  academicYears,
  applicants,
  classes,
  courses,
  curriculumSemesters,
  curriculumSubjects,
  curriculumVersions,
  enrollments,
  grades,
  roles,
  students,
  subjectAssignments,
  subjects,
  user,
  userRoles,
} from '@/lib/db/schema'
import { DomainError } from '@/lib/errors'
import { hasOverdueDebt, type Tx } from '@/lib/finance'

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
      classId: enrollments.classId,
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

export async function getAssignedSubjectIds(tx: Tx, classId: string | null, userId: string) {
  if (!classId) return new Set<string>()
  const rows = await tx
    .select({ curriculumSubjectId: subjectAssignments.curriculumSubjectId })
    .from(subjectAssignments)
    .where(and(eq(subjectAssignments.classId, classId), eq(subjectAssignments.userId, userId)))
  return new Set(rows.map((row) => row.curriculumSubjectId))
}

export async function getAssignedClassIds(userId: string) {
  const rows = await db
    .selectDistinct({ classId: subjectAssignments.classId })
    .from(subjectAssignments)
    .where(eq(subjectAssignments.userId, userId))
  return rows.map((row) => row.classId)
}

export async function getTeachers() {
  return db
    .selectDistinct({ id: user.id, name: user.name, email: user.email })
    .from(user)
    .innerJoin(userRoles, eq(userRoles.userId, user.id))
    .innerJoin(roles, eq(roles.id, userRoles.roleId))
    .where(and(eq(roles.key, 'docente'), eq(user.active, true)))
    .orderBy(asc(user.name))
}

export async function getClassContext(classId: string) {
  const [row] = await db
    .select({
      id: classes.id,
      code: classes.code,
      name: classes.name,
      status: classes.status,
      academicYearCode: academicYears.code,
      courseCode: courses.code,
      courseName: courses.name,
      versionCode: curriculumVersions.versionCode,
      semesterId: classes.curriculumSemesterId,
      semesterName: curriculumSemesters.name,
      curriculumYear: curriculumSemesters.yearNumber,
    })
    .from(classes)
    .innerJoin(academicYears, eq(academicYears.id, classes.academicYearId))
    .innerJoin(curriculumSemesters, eq(curriculumSemesters.id, classes.curriculumSemesterId))
    .innerJoin(curriculumVersions, eq(curriculumVersions.id, curriculumSemesters.curriculumVersionId))
    .innerJoin(courses, eq(courses.id, curriculumVersions.courseId))
    .where(eq(classes.id, classId))
    .limit(1)
  return row ?? null
}

export async function getSemesterSubjects(semesterId: string) {
  return db
    .select({
      curriculumSubjectId: curriculumSubjects.id,
      code: subjects.code,
      name: subjects.name,
    })
    .from(curriculumSubjects)
    .innerJoin(subjects, eq(subjects.id, curriculumSubjects.subjectId))
    .where(eq(curriculumSubjects.curriculumSemesterId, semesterId))
    .orderBy(asc(subjects.code))
}

export async function getClassTeachingRows(classId: string, semesterId: string) {
  const [subjectRows, assignments] = await Promise.all([
    getSemesterSubjects(semesterId),
    db
      .select({
        curriculumSubjectId: subjectAssignments.curriculumSubjectId,
        teacherId: subjectAssignments.userId,
        teacherName: user.name,
      })
      .from(subjectAssignments)
      .innerJoin(user, eq(user.id, subjectAssignments.userId))
      .where(eq(subjectAssignments.classId, classId)),
  ])
  const assignmentBySubject = new Map(assignments.map((assignment) => [assignment.curriculumSubjectId, assignment]))
  return subjectRows.map((subject) => {
    const assignment = assignmentBySubject.get(subject.curriculumSubjectId)
    return {
      ...subject,
      teacherId: assignment?.teacherId ?? null,
      teacherName: assignment?.teacherName ?? null,
    }
  })
}

export async function getClassPauta(classId: string, semesterId: string) {
  const [subjectRows, enrolled, saved] = await Promise.all([
    getSemesterSubjects(semesterId),
    db
      .select({
        enrollmentId: enrollments.id,
        enrollmentNumber: enrollments.enrollmentNumber,
        studentCode: students.studentCode,
        fullName: applicants.fullName,
      })
      .from(enrollments)
      .innerJoin(students, eq(students.id, enrollments.studentId))
      .innerJoin(applicants, eq(applicants.id, students.applicantId))
      .where(and(eq(enrollments.classId, classId), ne(enrollments.status, 'cancelled')))
      .orderBy(asc(applicants.fullName)),
    db
      .select({
        enrollmentId: grades.enrollmentId,
        curriculumSubjectId: grades.curriculumSubjectId,
        value: grades.value,
      })
      .from(grades)
      .innerJoin(enrollments, eq(enrollments.id, grades.enrollmentId))
      .where(eq(enrollments.classId, classId)),
  ])

  const valueByCell = new Map(
    saved.map((grade) => [`${grade.enrollmentId}:${grade.curriculumSubjectId}`, Number(grade.value)]),
  )
  return {
    subjects: subjectRows,
    rows: enrolled.map((row) => ({
      ...row,
      values: subjectRows.map(
        (subject) => valueByCell.get(`${row.enrollmentId}:${subject.curriculumSubjectId}`) ?? null,
      ),
    })),
  }
}
