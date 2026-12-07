import { asc, ilike, or } from 'drizzle-orm'
import { db } from '@/lib/db'
import { estudantes } from '@/lib/db/schema'

function escapeLikePattern(term: string) {
  return term.replace(/[\\%_]/g, (char) => `\\${char}`)
}

export function listEstudantes(search: string) {
  const term = search.trim().slice(0, 120)
  const base = db.select().from(estudantes)

  if (!term) {
    return base.orderBy(asc(estudantes.nome))
  }

  const pattern = `%${escapeLikePattern(term)}%`
  return base
    .where(or(ilike(estudantes.nome, pattern), ilike(estudantes.curso, pattern)))
    .orderBy(asc(estudantes.nome))
}
