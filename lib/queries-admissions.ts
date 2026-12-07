import { asc, desc, eq, ne, and } from 'drizzle-orm'
import { db } from '@/lib/db'
import {
  academicYears,
  applicants,
  applications,
  classes,
  courses,
  curriculumSemesters,
  curriculumVersions,
  enrollments,
  students,
} from '@/lib/db/schema'

export function getApplications() {
  return db
    .select({
      id: applications.id,
      status: applications.status,
      regime: applications.regime,
      modality: applications.modality,
      fullName: applicants.fullName,
      idDocumentNumber: applicants.idDocumentNumber,
      courseCode: courses.code,
      courseName: courses.name,
      academicYearCode: academicYears.code,
      createdAt: applications.createdAt,
    })
    .from(applications)
    .innerJoin(applicants, eq(applicants.id, applications.applicantId))
    .innerJoin(courses, eq(courses.id, applications.courseId))
    .innerJoin(academicYears, eq(academicYears.id, applications.academicYearId))
    .orderBy(desc(applications.createdAt))
}

export async function getApplicationDetail(applicationId: string) {
  const [row] = await db
    .select({
      application: applications,
      applicant: applicants,
      courseCode: courses.code,
      courseName: courses.name,
      courseDuration: courses.duration,
      courseDurationUnit: courses.durationUnit,
      academicYearCode: academicYears.code,
      academicYearName: academicYears.name,
    })
    .from(applications)
    .innerJoin(applicants, eq(applicants.id, applications.applicantId))
    .innerJoin(courses, eq(courses.id, applications.courseId))
    .innerJoin(academicYears, eq(academicYears.id, applications.academicYearId))
    .where(eq(applications.id, applicationId))
    .limit(1)
  return row ?? null
}

export function getEnrollmentsForApplication(applicationId: string) {
  return db
    .select({
      id: enrollments.id,
      enrollmentNumber: enrollments.enrollmentNumber,
      status: enrollments.status,
      curriculumYear: enrollments.curriculumYear,
    })
    .from(enrollments)
    .where(eq(enrollments.applicationId, applicationId))
    .orderBy(asc(enrollments.enrollmentNumber))
}

export function getStudents() {
  return db
    .select({
      id: students.id,
      studentCode: students.studentCode,
      status: students.status,
      fullName: applicants.fullName,
      idDocumentNumber: applicants.idDocumentNumber,
      phone: applicants.phone,
      email: applicants.email,
    })
    .from(students)
    .innerJoin(applicants, eq(applicants.id, students.applicantId))
    .orderBy(asc(students.studentCode))
}

export function getEnrollments() {
  return db
    .select({
      id: enrollments.id,
      enrollmentNumber: enrollments.enrollmentNumber,
      status: enrollments.status,
      curriculumYear: enrollments.curriculumYear,
      enrolledOn: enrollments.enrolledOn,
      studentCode: students.studentCode,
      fullName: applicants.fullName,
      courseCode: courses.code,
      academicYearCode: academicYears.code,
      versionCode: curriculumVersions.versionCode,
      classId: enrollments.classId,
      classCode: classes.code,
    })
    .from(enrollments)
    .innerJoin(students, eq(students.id, enrollments.studentId))
    .innerJoin(applicants, eq(applicants.id, students.applicantId))
    .innerJoin(courses, eq(courses.id, enrollments.courseId))
    .innerJoin(academicYears, eq(academicYears.id, enrollments.academicYearId))
    .innerJoin(
      curriculumVersions,
      eq(curriculumVersions.id, enrollments.curriculumVersionId),
    )
    .leftJoin(classes, eq(classes.id, enrollments.classId))
    .orderBy(desc(enrollments.createdAt))
}

export function getVersionOptionsForCourse(courseId: string) {
  return db
    .select({
      id: curriculumVersions.id,
      versionCode: curriculumVersions.versionCode,
      name: curriculumVersions.name,
    })
    .from(curriculumVersions)
    .where(
      and(
        eq(curriculumVersions.courseId, courseId),
        ne(curriculumVersions.status, 'retired'),
      ),
    )
    .orderBy(asc(curriculumVersions.versionCode))
}

export function getClassOptionsForApplication(
  academicYearId: string,
  courseId: string,
) {
  return db
    .select({
      id: classes.id,
      code: classes.code,
      status: classes.status,
      versionCode: curriculumVersions.versionCode,
      semesterName: curriculumSemesters.name,
    })
    .from(classes)
    .innerJoin(
      curriculumSemesters,
      eq(curriculumSemesters.id, classes.curriculumSemesterId),
    )
    .innerJoin(
      curriculumVersions,
      eq(curriculumVersions.id, curriculumSemesters.curriculumVersionId),
    )
    .where(
      and(
        eq(classes.academicYearId, academicYearId),
        eq(curriculumVersions.courseId, courseId),
        eq(classes.status, 'open'),
      ),
    )
    .orderBy(asc(classes.code))
}
