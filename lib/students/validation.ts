import { ANO_LIMITS, CURSOS, IDADE_LIMITS, SEXO_OPTIONS, type Sexo } from './constants'

export type StudentInput = {
  nome: string
  idade: number
  sexo: Sexo
  contacto: string
  curso: string
  ano: number
}

export type StudentFieldErrors = Partial<Record<keyof StudentInput, string>>

export type StudentValidationResult =
  | { ok: true; data: StudentInput }
  | { ok: false; errors: StudentFieldErrors }

function readText(formData: FormData, key: string) {
  const value = formData.get(key)
  return typeof value === 'string' ? value.trim() : ''
}

function readWholeNumber(raw: string, min: number, max: number) {
  if (!/^\d+$/.test(raw)) return null
  const value = Number(raw)
  return value >= min && value <= max ? value : null
}

export function parseStudentForm(formData: FormData): StudentValidationResult {
  const nome = readText(formData, 'nome')
  const sexo = readText(formData, 'sexo')
  const contacto = readText(formData, 'contacto')
  const curso = readText(formData, 'curso')
  const idade = readWholeNumber(readText(formData, 'idade'), IDADE_LIMITS.min, IDADE_LIMITS.max)
  const ano = readWholeNumber(readText(formData, 'ano'), ANO_LIMITS.min, ANO_LIMITS.max)

  const errors: StudentFieldErrors = {}
  if (nome.length < 2 || nome.length > 120) {
    errors.nome = 'O nome deve ter entre 2 e 120 caracteres.'
  }
  if (idade === null) {
    errors.idade = `A idade deve ser um número entre ${IDADE_LIMITS.min} e ${IDADE_LIMITS.max}.`
  }
  if (!SEXO_OPTIONS.some((option) => option.value === sexo)) {
    errors.sexo = 'Selecione um sexo válido.'
  }
  if (contacto.length < 3 || contacto.length > 30) {
    errors.contacto = 'O contacto deve ter entre 3 e 30 caracteres.'
  }
  if (!CURSOS.includes(curso)) {
    errors.curso = 'Selecione um curso válido.'
  }
  if (ano === null) {
    errors.ano = `O ano deve ser um número entre ${ANO_LIMITS.min} e ${ANO_LIMITS.max}.`
  }

  if (idade === null || ano === null || Object.keys(errors).length > 0) {
    return { ok: false, errors }
  }

  return {
    ok: true,
    data: { nome, idade, sexo: sexo as Sexo, contacto, curso, ano },
  }
}
