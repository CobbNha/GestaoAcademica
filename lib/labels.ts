import type {
  AcademicYearStatus,
  ClassStatus,
  CourseLevel,
  CourseModality,
  CourseRegime,
  CourseStatus,
  ApplicationStatus,
  CurriculumStatus,
  DurationUnit,
  EnrollmentStatus,
  FeeKind,
  Gender,
  IdDocumentType,
  PaymentMethod,
} from '@/lib/schemas'

export const ACADEMIC_YEAR_STATUS_LABELS: Record<AcademicYearStatus, string> = {
  planned: 'Planeado',
  active: 'Activo',
  closed: 'Encerrado',
}

export const COURSE_LEVEL_LABELS: Record<CourseLevel, string> = {
  licenciatura: 'Licenciatura',
  especializacao: 'Especialização',
  mestrado: 'Mestrado',
  pos_graduacao: 'Pós-graduação',
  outra: 'Outra formação',
}

export const DURATION_UNIT_LABELS: Record<DurationUnit, string> = {
  years: 'Anos',
  semesters: 'Semestres',
}

export const COURSE_MODALITY_LABELS: Record<CourseModality, string> = {
  presencial: 'Presencial',
  semi_presencial: 'Semi-presencial',
  distancia: 'Distância',
}

export const COURSE_REGIME_LABELS: Record<CourseRegime, string> = {
  laboral: 'Laboral',
  pos_laboral: 'Pós-laboral',
}

export const COURSE_STATUS_LABELS: Record<CourseStatus, string> = {
  active: 'Activo',
  inactive: 'Inactivo',
  archived: 'Arquivado',
}

export const CURRICULUM_STATUS_LABELS: Record<CurriculumStatus, string> = {
  draft: 'Rascunho',
  active: 'Em vigor',
  retired: 'Retirado',
}

export const CLASS_STATUS_LABELS: Record<ClassStatus, string> = {
  open: 'Aberta',
  closed: 'Fechada',
}

export const ROLE_LABELS: Record<string, string> = {
  super_admin: 'Administrador Principal',
  registo_academico: 'Registo Académico',
  daf: 'Gestão Financeira (DAF)',
  docente: 'Docente',
}

export const PERMISSION_LABELS: Record<string, string> = {
  'structure:read': 'Consultar estrutura académica',
  'structure:write': 'Gerir estrutura académica',
  'users:read': 'Consultar utilizadores',
  'users:write': 'Gerir utilizadores',
  'audit:read': 'Consultar auditoria',
  'admissions:read': 'Consultar candidaturas e inscrições',
  'admissions:write': 'Decidir candidaturas e inscrições',
  'students:read': 'Consultar estudantes',
  'enrollments:read': 'Consultar matrículas',
  'enrollments:write': 'Efectuar e alterar matrículas',
  'finance:read': 'Consultar contas e tabela de preços',
  'finance:write': 'Registar pagamentos e definir preços',
  'grades:read': 'Consultar notas e certidões de notas',
  'grades:write': 'Registar notas das disciplinas',
  'grades:manage': 'Registar notas de qualquer matrícula',
}

export const APPLICATION_STATUS_LABELS: Record<ApplicationStatus, string> = {
  submitted: 'Submetida',
  under_review: 'Em análise',
  documents_incomplete: 'Documentação incompleta',
  approved: 'Aprovada',
  rejected: 'Rejeitada',
}

export const ENROLLMENT_STATUS_LABELS: Record<EnrollmentStatus, string> = {
  pending: 'Pendente',
  active: 'Activa',
  suspended: 'Suspensa',
  cancelled: 'Cancelada',
  completed: 'Concluída',
}

export const GENDER_LABELS: Record<Gender, string> = {
  feminino: 'Feminino',
  masculino: 'Masculino',
  outro: 'Outro',
}

export const FEE_KIND_LABELS: Record<FeeKind, string> = {
  application: 'Taxa de candidatura',
  enrollment: 'Taxa de matrícula',
  tuition: 'Propina',
  other: 'Outra cobrança',
}

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  numerario: 'Numerário',
  transferencia: 'Transferência bancária',
  multicaixa: 'Multicaixa',
  pos: 'POS',
  outro: 'Outro',
}

export const ID_DOCUMENT_TYPE_LABELS: Record<IdDocumentType, string> = {
  bi: 'Bilhete de identidade',
  passaporte: 'Passaporte',
  cedula: 'Cédula pessoal',
  outro: 'Outro',
}
