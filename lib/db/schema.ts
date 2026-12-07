import { sql } from 'drizzle-orm'
import {
  boolean,
  date,
  integer,
  jsonb,
  numeric,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from 'drizzle-orm/pg-core'

// Better Auth tables keep its camelCase column names.
export const user = pgTable('user', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  emailVerified: boolean('emailVerified').notNull().default(false),
  image: text('image'),
  active: boolean('active').notNull().default(true),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
})

export const session = pgTable('session', {
  id: text('id').primaryKey(),
  expiresAt: timestamp('expiresAt').notNull(),
  token: text('token').notNull().unique(),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
  ipAddress: text('ipAddress'),
  userAgent: text('userAgent'),
  userId: text('userId')
    .notNull()
    .references(() => user.id, { onDelete: 'cascade' }),
})

export const account = pgTable('account', {
  id: text('id').primaryKey(),
  accountId: text('accountId').notNull(),
  providerId: text('providerId').notNull(),
  userId: text('userId')
    .notNull()
    .references(() => user.id, { onDelete: 'cascade' }),
  accessToken: text('accessToken'),
  refreshToken: text('refreshToken'),
  idToken: text('idToken'),
  accessTokenExpiresAt: timestamp('accessTokenExpiresAt'),
  refreshTokenExpiresAt: timestamp('refreshTokenExpiresAt'),
  scope: text('scope'),
  password: text('password'),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
})

export const verification = pgTable('verification', {
  id: text('id').primaryKey(),
  identifier: text('identifier').notNull(),
  value: text('value').notNull(),
  expiresAt: timestamp('expiresAt').notNull(),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
})

const createdAt = { createdAt: timestamp('created_at').notNull().defaultNow() }
const timestamps = {
  ...createdAt,
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
}

export const academicYears = pgTable('academic_years', {
  id: uuid('id').primaryKey().defaultRandom(),
  code: text('code').notNull().unique(),
  name: text('name').notNull(),
  startDate: date('start_date', { mode: 'string' }).notNull(),
  endDate: date('end_date', { mode: 'string' }).notNull(),
  enrollmentStart: date('enrollment_start', { mode: 'string' }),
  enrollmentEnd: date('enrollment_end', { mode: 'string' }),
  status: text('status').notNull().default('planned'),
  ...timestamps,
})

export const courses = pgTable('courses', {
  id: uuid('id').primaryKey().defaultRandom(),
  code: text('code').notNull().unique(),
  name: text('name').notNull(),
  description: text('description'),
  level: text('level').notNull(),
  area: text('area'),
  degree: text('degree'),
  duration: integer('duration').notNull(),
  durationUnit: text('duration_unit').notNull(),
  modality: text('modality').notNull(),
  regime: text('regime').notNull(),
  vacancies: integer('vacancies'),
  status: text('status').notNull().default('active'),
  ...timestamps,
})

export const subjects = pgTable('subjects', {
  id: uuid('id').primaryKey().defaultRandom(),
  code: text('code').notNull().unique(),
  name: text('name').notNull(),
  description: text('description'),
  workloadHours: integer('workload_hours').notNull(),
  credits: integer('credits'),
  ...timestamps,
})

export const roles = pgTable('roles', {
  id: uuid('id').primaryKey().defaultRandom(),
  key: text('key').notNull().unique(),
  name: text('name').notNull(),
  description: text('description'),
  isSystem: boolean('is_system').notNull().default(false),
  ...timestamps,
})

export const permissions = pgTable('permissions', {
  key: text('key').primaryKey(),
  module: text('module').notNull(),
  description: text('description').notNull(),
})

export const rolePermissions = pgTable(
  'role_permissions',
  {
    roleId: uuid('role_id')
      .notNull()
      .references(() => roles.id, { onDelete: 'cascade' }),
    permissionKey: text('permission_key')
      .notNull()
      .references(() => permissions.key, { onDelete: 'cascade' }),
  },
  (table) => [primaryKey({ columns: [table.roleId, table.permissionKey] })],
)

export const userRoles = pgTable(
  'user_roles',
  {
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    roleId: uuid('role_id')
      .notNull()
      .references(() => roles.id, { onDelete: 'cascade' }),
    ...createdAt,
  },
  (table) => [primaryKey({ columns: [table.userId, table.roleId] })],
)

export const auditLogs = pgTable('audit_logs', {
  id: uuid('id').primaryKey().defaultRandom(),
  actorUserId: text('actor_user_id'),
  actorEmail: text('actor_email'),
  action: text('action').notNull(),
  module: text('module').notNull(),
  entityType: text('entity_type').notNull(),
  entityId: text('entity_id'),
  beforeData: jsonb('before_data'),
  afterData: jsonb('after_data'),
  reason: text('reason'),
  ...createdAt,
})

export const curriculumVersions = pgTable('curriculum_versions', {
  id: uuid('id').primaryKey().defaultRandom(),
  courseId: uuid('course_id')
    .notNull()
    .references(() => courses.id, { onDelete: 'restrict' }),
  versionCode: text('version_code').notNull(),
  name: text('name').notNull(),
  startAcademicYearId: uuid('start_academic_year_id').references(
    () => academicYears.id,
    { onDelete: 'restrict' },
  ),
  status: text('status').notNull().default('draft'),
  ...timestamps,
})

export const curriculumSemesters = pgTable('curriculum_semesters', {
  id: uuid('id').primaryKey().defaultRandom(),
  curriculumVersionId: uuid('curriculum_version_id')
    .notNull()
    .references(() => curriculumVersions.id, { onDelete: 'cascade' }),
  yearNumber: integer('year_number').notNull(),
  semesterNumber: integer('semester_number').notNull(),
  name: text('name').notNull(),
  ...createdAt,
})

export const curriculumSubjects = pgTable('curriculum_subjects', {
  id: uuid('id').primaryKey().defaultRandom(),
  curriculumSemesterId: uuid('curriculum_semester_id')
    .notNull()
    .references(() => curriculumSemesters.id, { onDelete: 'cascade' }),
  subjectId: uuid('subject_id')
    .notNull()
    .references(() => subjects.id, { onDelete: 'restrict' }),
  isMandatory: boolean('is_mandatory').notNull().default(true),
  ...createdAt,
})

export const classes = pgTable('classes', {
  id: uuid('id').primaryKey().defaultRandom(),
  academicYearId: uuid('academic_year_id')
    .notNull()
    .references(() => academicYears.id, { onDelete: 'restrict' }),
  curriculumSemesterId: uuid('curriculum_semester_id')
    .notNull()
    .references(() => curriculumSemesters.id, { onDelete: 'restrict' }),
  code: text('code').notNull(),
  name: text('name'),
  capacity: integer('capacity'),
  status: text('status').notNull().default('open'),
  ...timestamps,
})

export const applicants = pgTable('applicants', {
  id: uuid('id').primaryKey().defaultRandom(),
  fullName: text('full_name').notNull(),
  birthDate: date('birth_date', { mode: 'string' }).notNull(),
  gender: text('gender').notNull(),
  phone: text('phone').notNull(),
  email: text('email'),
  address: text('address'),
  idDocumentType: text('id_document_type').notNull(),
  idDocumentNumber: text('id_document_number').notNull(),
  ...timestamps,
})

export const applications = pgTable('applications', {
  id: uuid('id').primaryKey().defaultRandom(),
  applicantId: uuid('applicant_id')
    .notNull()
    .references(() => applicants.id, { onDelete: 'restrict' }),
  academicYearId: uuid('academic_year_id')
    .notNull()
    .references(() => academicYears.id, { onDelete: 'restrict' }),
  courseId: uuid('course_id')
    .notNull()
    .references(() => courses.id, { onDelete: 'restrict' }),
  regime: text('regime').notNull(),
  modality: text('modality').notNull(),
  status: text('status').notNull().default('submitted'),
  decisionReason: text('decision_reason'),
  ...timestamps,
})

export const students = pgTable('students', {
  id: uuid('id').primaryKey().defaultRandom(),
  studentCode: text('student_code').notNull().unique(),
  applicantId: uuid('applicant_id')
    .notNull()
    .unique()
    .references(() => applicants.id, { onDelete: 'restrict' }),
  status: text('status').notNull().default('active'),
  ...timestamps,
})

export const enrollments = pgTable(
  'enrollments',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    enrollmentNumber: text('enrollment_number').notNull().unique(),
    studentId: uuid('student_id')
      .notNull()
      .references(() => students.id, { onDelete: 'restrict' }),
    applicationId: uuid('application_id').references(() => applications.id, {
      onDelete: 'restrict',
    }),
    academicYearId: uuid('academic_year_id')
      .notNull()
      .references(() => academicYears.id, { onDelete: 'restrict' }),
    courseId: uuid('course_id')
      .notNull()
      .references(() => courses.id, { onDelete: 'restrict' }),
    curriculumVersionId: uuid('curriculum_version_id')
      .notNull()
      .references(() => curriculumVersions.id, { onDelete: 'restrict' }),
    curriculumYear: integer('curriculum_year').notNull(),
    classId: uuid('class_id').references(() => classes.id, {
      onDelete: 'restrict',
    }),
    enrolledOn: date('enrolled_on', { mode: 'string' })
      .notNull()
      .default(sql`current_date`),
    status: text('status').notNull().default('active'),
    ...timestamps,
  },
  (table) => [
    uniqueIndex('enrollments_one_open_per_course_year')
      .on(table.studentId, table.courseId, table.academicYearId)
      .where(sql`status <> 'cancelled'`),
  ],
)

export const feeSchedules = pgTable('fee_schedules', {
  id: uuid('id').primaryKey().defaultRandom(),
  academicYearId: uuid('academic_year_id')
    .notNull()
    .references(() => academicYears.id, { onDelete: 'restrict' }),
  courseId: uuid('course_id')
    .notNull()
    .references(() => courses.id, { onDelete: 'restrict' }),
  kind: text('kind').notNull(),
  name: text('name').notNull(),
  amountCents: integer('amount_cents').notNull(),
  installments: integer('installments').notNull().default(1),
  firstDueOn: date('first_due_on', { mode: 'string' }),
  ...timestamps,
})

export const charges = pgTable('charges', {
  id: uuid('id').primaryKey().defaultRandom(),
  applicantId: uuid('applicant_id')
    .notNull()
    .references(() => applicants.id, { onDelete: 'restrict' }),
  applicationId: uuid('application_id').references(() => applications.id, {
    onDelete: 'restrict',
  }),
  enrollmentId: uuid('enrollment_id').references(() => enrollments.id, {
    onDelete: 'restrict',
  }),
  feeScheduleId: uuid('fee_schedule_id').references(() => feeSchedules.id, {
    onDelete: 'restrict',
  }),
  kind: text('kind').notNull(),
  description: text('description').notNull(),
  amountCents: integer('amount_cents').notNull(),
  dueOn: date('due_on', { mode: 'string' }).notNull(),
  status: text('status').notNull().default('open'),
  ...timestamps,
})

export const payments = pgTable('payments', {
  id: uuid('id').primaryKey().defaultRandom(),
  receiptNumber: text('receipt_number').notNull().unique(),
  applicantId: uuid('applicant_id')
    .notNull()
    .references(() => applicants.id, { onDelete: 'restrict' }),
  amountCents: integer('amount_cents').notNull(),
  method: text('method').notNull(),
  reference: text('reference'),
  paidOn: date('paid_on', { mode: 'string' })
    .notNull()
    .default(sql`current_date`),
  status: text('status').notNull().default('valid'),
  cancelledReason: text('cancelled_reason'),
  receivedBy: text('received_by'),
  ...timestamps,
})

export const grades = pgTable(
  'grades',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    enrollmentId: uuid('enrollment_id')
      .notNull()
      .references(() => enrollments.id, { onDelete: 'restrict' }),
    curriculumSubjectId: uuid('curriculum_subject_id')
      .notNull()
      .references(() => curriculumSubjects.id, { onDelete: 'restrict' }),
    value: numeric('value', { precision: 4, scale: 1 }).notNull(),
    recordedBy: text('recorded_by'),
    ...timestamps,
  },
  (table) => [
    uniqueIndex('grades_enrollment_subject_unique').on(
      table.enrollmentId,
      table.curriculumSubjectId,
    ),
  ],
)

export const subjectAssignments = pgTable(
  'subject_assignments',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    classId: uuid('class_id')
      .notNull()
      .references(() => classes.id, { onDelete: 'restrict' }),
    curriculumSubjectId: uuid('curriculum_subject_id')
      .notNull()
      .references(() => curriculumSubjects.id, { onDelete: 'restrict' }),
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'restrict' }),
    ...timestamps,
  },
  (table) => [
    uniqueIndex('subject_assignments_class_subject_unique').on(
      table.classId,
      table.curriculumSubjectId,
    ),
  ],
)

export const paymentAllocations = pgTable('payment_allocations', {
  id: uuid('id').primaryKey().defaultRandom(),
  paymentId: uuid('payment_id')
    .notNull()
    .references(() => payments.id, { onDelete: 'restrict' }),
  chargeId: uuid('charge_id')
    .notNull()
    .references(() => charges.id, { onDelete: 'restrict' }),
  amountCents: integer('amount_cents').notNull(),
  createdAt: timestamp('created_at').notNull().defaultNow(),
})
