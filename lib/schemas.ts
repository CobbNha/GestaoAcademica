import { z } from 'zod'

export const ACADEMIC_YEAR_STATUSES = ['planned', 'active', 'closed'] as const
export const COURSE_LEVELS = [
  'licenciatura',
  'especializacao',
  'mestrado',
  'pos_graduacao',
  'outra',
] as const
export const DURATION_UNITS = ['years', 'semesters'] as const
export const COURSE_MODALITIES = [
  'presencial',
  'semi_presencial',
  'distancia',
] as const
export const COURSE_REGIMES = ['laboral', 'pos_laboral'] as const
export const COURSE_STATUSES = ['active', 'inactive', 'archived'] as const
export const CURRICULUM_STATUSES = ['draft', 'active', 'retired'] as const
export const CLASS_STATUSES = ['open', 'closed'] as const
export const ASSIGNABLE_ROLE_KEYS = [
  'super_admin',
  'registo_academico',
  'daf',
  'docente',
] as const

export type AcademicYearStatus = (typeof ACADEMIC_YEAR_STATUSES)[number]
export type CourseLevel = (typeof COURSE_LEVELS)[number]
export type DurationUnit = (typeof DURATION_UNITS)[number]
export type CourseModality = (typeof COURSE_MODALITIES)[number]
export type CourseRegime = (typeof COURSE_REGIMES)[number]
export type CourseStatus = (typeof COURSE_STATUSES)[number]
export type CurriculumStatus = (typeof CURRICULUM_STATUSES)[number]
export type ClassStatus = (typeof CLASS_STATUSES)[number]
export type AssignableRoleKey = (typeof ASSIGNABLE_ROLE_KEYS)[number]

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/

const requiredText = (max: number) =>
  z
    .string()
    .trim()
    .min(1, 'Campo obrigatório.')
    .max(max, `Máximo de ${max} caracteres.`)

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Máximo de ${max} caracteres.`)
    .transform((value) => value || undefined)

const requiredDate = z
  .string()
  .regex(ISO_DATE, 'Data inválida.')

const optionalDate = z
  .string()
  .trim()
  .refine((value) => value === '' || ISO_DATE.test(value), 'Data inválida.')
  .transform((value) => value || undefined)

const requiredInt = (min: number) =>
  z
    .string()
    .trim()
    .transform((value) => Number(value))
    .pipe(
      z
        .number({ error: 'Número inválido.' })
        .int('Introduza um número inteiro.')
        .min(min, `O valor mínimo é ${min}.`),
    )

const optionalInt = (min: number) =>
  z
    .string()
    .trim()
    .transform((value) => (value === '' ? undefined : Number(value)))
    .pipe(
      z
        .number({ error: 'Número inválido.' })
        .int('Introduza um número inteiro.')
        .min(min, `O valor mínimo é ${min}.`)
        .optional(),
    )

const optionalUuid = z
  .string()
  .trim()
  .refine(
    (value) => value === '' || z.uuid().safeParse(value).success,
    'Selecione um registo válido.',
  )
  .transform((value) => value || undefined)

const requiredUuid = z.uuid({ error: 'Selecione um registo válido.' })

const enumValue = <const T extends readonly [string, ...string[]]>(
  values: T,
  label: string,
) => z.enum(values, { error: `${label} inválido.` })

const isoDateRange = <T extends { startDate: string; endDate: string }>(
  schema: z.ZodType<T>,
) =>
  schema.refine((value) => value.endDate > value.startDate, {
    message: 'A data de fim deve ser posterior à data de início.',
    path: ['endDate'],
  })

export const academicYearSchema = isoDateRange(
  z.object({
    code: requiredText(20),
    name: requiredText(120),
    startDate: requiredDate,
    endDate: requiredDate,
    enrollmentStart: optionalDate,
    enrollmentEnd: optionalDate,
  }),
)

export const academicYearStatusSchema = enumValue(
  ACADEMIC_YEAR_STATUSES,
  'Estado',
)

export const courseSchema = z.object({
  code: requiredText(30),
  name: requiredText(160),
  description: optionalText(2000),
  level: enumValue(COURSE_LEVELS, 'Nível'),
  area: optionalText(120),
  degree: optionalText(120),
  duration: requiredInt(1),
  durationUnit: enumValue(DURATION_UNITS, 'Unidade de duração'),
  modality: enumValue(COURSE_MODALITIES, 'Modalidade'),
  regime: enumValue(COURSE_REGIMES, 'Regime'),
  vacancies: optionalInt(0),
  status: enumValue(COURSE_STATUSES, 'Estado').default('active'),
})

export const curriculumVersionSchema = z.object({
  versionCode: requiredText(20),
  name: requiredText(160),
  startAcademicYearId: optionalUuid,
})

export const curriculumSubjectSchema = z.object({
  subjectId: requiredUuid,
  isMandatory: z
    .string()
    .optional()
    .transform((value) => value === 'on'),
})

export const subjectSchema = z.object({
  code: requiredText(30),
  name: requiredText(160),
  description: optionalText(2000),
  workloadHours: requiredInt(1),
  credits: optionalInt(0),
})

export const classSchema = z.object({
  academicYearId: requiredUuid,
  curriculumSemesterId: requiredUuid,
  code: requiredText(20),
  name: optionalText(120),
  capacity: optionalInt(1),
  status: enumValue(CLASS_STATUSES, 'Estado').default('open'),
})

export const userSchema = z.object({
  name: requiredText(120),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .pipe(z.email({ error: 'Email inválido.' })),
  password: z
    .string()
    .min(8, 'A palavra-passe deve ter pelo menos 8 caracteres.')
    .max(128, 'A palavra-passe é demasiado longa.'),
})

export const passwordSchema = z
  .string()
  .min(8, 'A palavra-passe deve ter pelo menos 8 caracteres.')
  .max(128, 'A palavra-passe é demasiado longa.')

export const signInSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .pipe(z.email({ error: 'Email inválido.' })),
  password: z.string().min(1, 'Introduza a palavra-passe.'),
})

export const setupSchema = userSchema
