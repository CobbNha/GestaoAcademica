'use client'

import { useState, useTransition } from 'react'
import { deleteStudent } from '@/app/actions/students'
import type { Estudante } from '@/lib/db/schema'
import { SEXO_OPTIONS } from '@/lib/students/constants'

type StudentsTableProps = {
  students: Estudante[]
  activeId: number | null
  initialSearch: string
  onEdit: (student: Estudante) => void
  onDeleted: (id: number) => void
}

const sexoLabel = (value: string) =>
  SEXO_OPTIONS.find((option) => option.value === value)?.label ?? value

export function StudentsTable({
  students,
  activeId,
  initialSearch,
  onEdit,
  onDeleted,
}: StudentsTableProps) {
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  function handleDelete(student: Estudante) {
    if (!window.confirm(`Remover o estudante ${student.nome}?`)) return

    setError(null)
    startTransition(async () => {
      const result = await deleteStudent(student.id)
      if (result.ok) {
        onDeleted(student.id)
      } else {
        setError(result.message ?? 'Não foi possível remover o estudante.')
      }
    })
  }

  return (
    <section
      aria-labelledby="students-heading"
      className="flex min-w-0 flex-col gap-4 rounded-xl bg-surface p-5 shadow-sm ring-1 ring-foreground/10"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="students-heading" className="text-lg font-semibold">
          Estudantes{' '}
          <span className="font-normal text-foreground/60">({students.length})</span>
        </h2>
        <form method="get" role="search" className="flex gap-2">
          <label htmlFor="student-search" className="sr-only">
            Pesquisar por nome ou curso
          </label>
          <input
            id="student-search"
            name="q"
            type="search"
            defaultValue={initialSearch}
            placeholder="Nome ou curso"
            className="h-10 w-56 rounded-lg border border-foreground/15 bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-primary"
          />
          <button
            type="submit"
            className="h-10 rounded-lg border border-foreground/15 px-4 text-sm font-medium hover:bg-background focus-visible:ring-2 focus-visible:ring-primary"
          >
            Pesquisar
          </button>
        </form>
      </div>

      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}

      {students.length === 0 ? (
        <p className="py-12 text-center text-foreground/60">Nenhum estudante encontrado.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[40rem] text-left text-sm">
            <caption className="sr-only">Estudantes registados</caption>
            <thead className="border-b border-foreground/10 text-foreground/60">
              <tr>
                <th scope="col" className="px-3 py-2 font-medium">Nome</th>
                <th scope="col" className="px-3 py-2 font-medium">Idade</th>
                <th scope="col" className="px-3 py-2 font-medium">Sexo</th>
                <th scope="col" className="px-3 py-2 font-medium">Contacto</th>
                <th scope="col" className="px-3 py-2 font-medium">Curso</th>
                <th scope="col" className="px-3 py-2 font-medium">Ano</th>
                <th scope="col" className="px-3 py-2 text-right font-medium">Ações</th>
              </tr>
            </thead>
            <tbody>
              {students.map((student) => (
                <tr
                  key={student.id}
                  className={`border-b border-foreground/10 last:border-0 ${
                    student.id === activeId ? 'bg-primary/5' : ''
                  }`}
                >
                  <td className="px-3 py-3 font-medium">{student.nome}</td>
                  <td className="px-3 py-3">{student.idade}</td>
                  <td className="px-3 py-3">{sexoLabel(student.sexo)}</td>
                  <td className="px-3 py-3">{student.contacto}</td>
                  <td className="px-3 py-3">{student.curso}</td>
                  <td className="px-3 py-3">{student.ano}</td>
                  <td className="px-3 py-3">
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => onEdit(student)}
                        disabled={isPending}
                        className="h-9 rounded-lg border border-foreground/15 px-3 text-sm font-medium hover:bg-background disabled:opacity-60 focus-visible:ring-2 focus-visible:ring-primary"
                      >
                        Editar
                        <span className="sr-only"> {student.nome}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(student)}
                        disabled={isPending}
                        className="h-9 rounded-lg px-3 text-sm font-medium text-danger hover:bg-danger/10 disabled:opacity-60 focus-visible:ring-2 focus-visible:ring-danger"
                      >
                        Remover
                        <span className="sr-only"> {student.nome}</span>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
