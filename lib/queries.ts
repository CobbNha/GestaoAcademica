import { asc, count, desc, eq, inArray, max } from 'drizzle-orm'
import { db } from '@/lib/db'
import {
  academicYears,
  auditLogs,
  classes,
  courses,
  curriculumSemesters,
  curriculumSubjects,
  curriculumVersions,
  roles,
  session,
  subjects,
  user,
  userRoles,
} from '@/lib/db/schema'

export async function getDashboardCounts() {
  const [courseTotal, subjectTotal, openClassTotal, activeUserTotal, activeYear] =
    await Promise.all([
      db.select({ value: count() }).from(courses).where(eq(courses.status, 'active')),
      db.select({ value: count() }).from(subjects),
      db.select({ value: count() }).from(classes).where(eq(classes.status, 'open')),
      db.select({ value: count() }).from(user).where(eq(user.active, true)),
      db
        .select({ code: academicYears.code, name: academicYears.name })
        .from(academicYears)
        .where(eq(academicYears.status, 'active'))
        .limit(1),
    ])

  return {
    activeCourses: courseTotal[0]?.value ?? 0,
    subjects: subjectTotal[0]?.value ?? 0,
    openClasses: openClassTotal[0]?.value ?? 0,
    activeUsers: activeUserTotal[0]?.value ?? 0,
    activeYear: activeYear[0] ?? null,
  }
}

export function getAcademicYears() {
  return db.select().from(academicYears).orderBy(desc(academicYears.startDate))
}

export function getCourses() {
  return db.select().from(courses).orderBy(asc(courses.code))
}

export function getSubjects() {
  return db.select().from(subjects).orderBy(asc(subjects.code))
}

export async function getSemesterOptions() {
  const rows = await db
    .select({
      id: curriculumSemesters.id,
      semesterName: curriculumSemesters.name,
      versionCode: curriculumVersions.versionCode,
      courseCode: courses.code,
    })
    .from(curriculumSemesters)
    .innerJoin(
      curriculumVersions,
      eq(curriculumVersions.id, curriculumSemesters.curriculumVersionId),
    )
    .innerJoin(courses, eq(courses.id, curriculumVersions.courseId))
    .orderBy(asc(courses.code), asc(curriculumVersions.versionCode), asc(curriculumSemesters.yearNumber), asc(curriculumSemesters.semesterNumber))

  return rows.map((row) => ({
    id: row.id,
    label: `${row.courseCode} · Plano ${row.versionCode} · ${row.semesterName}`,
  }))
}

export function getClassesWithContext() {
  return db
    .select({
      id: classes.id,
      code: classes.code,
      name: classes.name,
      capacity: classes.capacity,
      status: classes.status,
      academicYearId: classes.academicYearId,
      curriculumSemesterId: classes.curriculumSemesterId,
      academicYearCode: academicYears.code,
      semesterName: curriculumSemesters.name,
      versionCode: curriculumVersions.versionCode,
      courseCode: courses.code,
      courseName: courses.name,
    })
    .from(classes)
    .innerJoin(academicYears, eq(academicYears.id, classes.academicYearId))
    .innerJoin(
      curriculumSemesters,
      eq(curriculumSemesters.id, classes.curriculumSemesterId),
    )
    .innerJoin(
      curriculumVersions,
      eq(curriculumVersions.id, curriculumSemesters.curriculumVersionId),
    )
    .innerJoin(courses, eq(courses.id, curriculumVersions.courseId))
    .orderBy(asc(academicYears.code), asc(courses.code), asc(classes.code))
}

export async function getCourseCurriculum(courseId: string) {
  const versions = await db
    .select()
    .from(curriculumVersions)
    .where(eq(curriculumVersions.courseId, courseId))
    .orderBy(asc(curriculumVersions.versionCode))
  if (versions.length === 0) return []

  const semesters = await db
    .select()
    .from(curriculumSemesters)
    .where(
      inArray(
        curriculumSemesters.curriculumVersionId,
        versions.map((version) => version.id),
      ),
    )
    .orderBy(
      asc(curriculumSemesters.yearNumber),
      asc(curriculumSemesters.semesterNumber),
    )

  const semesterSubjects = semesters.length
    ? await db
        .select({
          id: curriculumSubjects.id,
          semesterId: curriculumSubjects.curriculumSemesterId,
          code: subjects.code,
          name: subjects.name,
          workloadHours: subjects.workloadHours,
          isMandatory: curriculumSubjects.isMandatory,
        })
        .from(curriculumSubjects)
        .innerJoin(subjects, eq(subjects.id, curriculumSubjects.subjectId))
        .where(
          inArray(
            curriculumSubjects.curriculumSemesterId,
            semesters.map((semester) => semester.id),
          ),
        )
        .orderBy(asc(subjects.code))
    : []

  return versions.map((version) => ({
    ...version,
    semesters: semesters
      .filter((semester) => semester.curriculumVersionId === version.id)
      .map((semester) => ({
        ...semester,
        subjects: semesterSubjects.filter(
          (link) => link.semesterId === semester.id,
        ),
      })),
  }))
}

export async function getUsersWithAccess() {
  const rows = await db
    .select({
      id: user.id,
      name: user.name,
      email: user.email,
      active: user.active,
      roleKey: roles.key,
    })
    .from(user)
    .leftJoin(userRoles, eq(userRoles.userId, user.id))
    .leftJoin(roles, eq(roles.id, userRoles.roleId))
    .orderBy(asc(user.name))

  const lastAccess = await db
    .select({ userId: session.userId, lastAccess: max(session.createdAt) })
    .from(session)
    .groupBy(session.userId)
  const lastAccessByUser = new Map(
    lastAccess.map((row) => [row.userId, row.lastAccess]),
  )

  const users = new Map<
    string,
    {
      id: string
      name: string
      email: string
      active: boolean
      roleKeys: string[]
      lastAccess: Date | string | null
    }
  >()
  for (const row of rows) {
    const existing = users.get(row.id) ?? {
      id: row.id,
      name: row.name,
      email: row.email,
      active: row.active,
      roleKeys: [],
      lastAccess: lastAccessByUser.get(row.id) ?? null,
    }
    if (row.roleKey) existing.roleKeys.push(row.roleKey)
    users.set(row.id, existing)
  }
  return [...users.values()]
}

export function getRecentAuditLogs(limit = 100) {
  return db
    .select()
    .from(auditLogs)
    .orderBy(desc(auditLogs.createdAt))
    .limit(limit)
}
