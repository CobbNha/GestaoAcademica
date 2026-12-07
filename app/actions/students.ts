'use server'

import { eq } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import { db } from '@/lib/db'
import { estudantes } from '@/lib/db/schema'
import { requireCurrentUser } from '@/lib/session'
import { parseStudentForm, type StudentFieldErrors } from '@/lib/students/validation'

export type StudentActionState = {
  ok?: boolean
  message?: string
  errors?: StudentFieldErrors
}

function isValidId(id: number) {
  return Number.isInteger(id) && id > 0
}

export async function createStudent(
  _previousState: StudentActionState,
  formData: FormData,
): Promise<StudentActionState> {
  const user = await requireCurrentUser()

  const parsed = parseStudentForm(formData)
  if (!parsed.ok) {
    return { ok: false, message: 'Corrija os campos destacados.', errors: parsed.errors }
  }

  await db.insert(estudantes).values({ ...parsed.data, userId: user.id })
  revalidatePath('/')
  return { ok: true, message: 'Estudante registado com sucesso.' }
}

export async function updateStudent(
  id: number,
  _previousState: StudentActionState,
  formData: FormData,
): Promise<StudentActionState> {
  await requireCurrentUser()

  if (!isValidId(id)) {
    return { ok: false, message: 'Estudante inválido.' }
  }

  const parsed = parseStudentForm(formData)
  if (!parsed.ok) {
    return { ok: false, message: 'Corrija os campos destacados.', errors: parsed.errors }
  }

  const updated = await db
    .update(estudantes)
    .set(parsed.data)
    .where(eq(estudantes.id, id))
    .returning({ id: estudantes.id })

  if (updated.length === 0) {
    return { ok: false, message: 'O estudante já não existe.' }
  }

  revalidatePath('/')
  return { ok: true, message: 'Dados atualizados.' }
}

export async function deleteStudent(id: number): Promise<StudentActionState> {
  await requireCurrentUser()

  if (!isValidId(id)) {
    return { ok: false, message: 'Estudante inválido.' }
  }

  const deleted = await db
    .delete(estudantes)
    .where(eq(estudantes.id, id))
    .returning({ id: estudantes.id })

  if (deleted.length === 0) {
    return { ok: false, message: 'O estudante já não existe.' }
  }

  revalidatePath('/')
  return { ok: true, message: 'Estudante removido.' }
}
