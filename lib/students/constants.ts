export const SEXO_OPTIONS = [
  { value: 'M', label: 'Masculino' },
  { value: 'F', label: 'Feminino' },
] as const

export type Sexo = (typeof SEXO_OPTIONS)[number]['value']

export const CURSOS: readonly string[] = [
  'Engenharia Informatica',
  'Recursos Humanos',
  'Contabilidade e Auditoria',
  'Engenharia Civil',
  'Direito',
  'Gestao de Empresas',
  'Medicina Geral',
  'Psicologia',
]

export const IDADE_LIMITS = { min: 1, max: 120 } as const
export const ANO_LIMITS = { min: 1, max: 6 } as const
