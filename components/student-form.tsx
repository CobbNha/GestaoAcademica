'use client'

import { useActionState } from 'react'
import { createStudent, updateStudent, type StudentActionState } from '@/app/actions/students'
import type { Estudante } from '@/lib/db/schema'
import { ANO_LIMITS, CURSOS, IDADE_LIMITS, SEXO_OPTIONS } from '@/lib/students/constants'

const initialState: StudentActionState = {}

const inputClass =
  'h-11 w-full rounded-lg border border-foreground/15 bg-background px-3 text-base outline-none focus-visible:ring-2 focus-visible:ring-primary aria-[invalid=true]:border-danger'

type StudentFormProps = {
  student: Estudante | null
  onCancel: () => void
}

export function StudentForm({ student, onCancel }: StudentFormProps) {
  const action = student ? updateStudent.bind(null, student.id) : createStudent
  const [state, formAction, isPending] = useActionState(action, initialState)
  const errors = state.errors ?? {}

  return (
    <section
      aria-labelledby="student-form-heading"
      className="flex h-fit flex-col gap-5 rounded-xl bg-surface p-5 shadow-sm ring-1 ring-foreground/10"
    >
      <div className="flex items-center justify-between gap-3">
        <h2 id="student-form-heading" className="text-lg font-semibold">
          {student ? 'Editar estudante' : 'Novo estudante'}
        </h2>
        {student && (
          <button
            type="button"
            onClick={onCancel}
            className="text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-primary"
          >
            Cancelar edição
          </button>
        )}
      </div>

      <form action={formAction} className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5 sm:col-span-2">
          <label htmlFor="nome" className="text-sm font-medium">
            Nome
          </label>
          <input
            id="nome"
            name="nome"
            type="text"
            required
            maxLength={120}
            defaultValue={student?.nome}
            aria-invalid={Boolean(errors.nome)}
            aria-describedby={errors.nome ? 'nome-error' : undefined}
            className={inputClass}
          />
          <FieldError id="nome-error" message={errors.nome} />
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="idade" className="text-sm font-medium">
            Idade
          </label>
          <input
            id="idade"
            name="idade"
            type="number"
            inputMode="numeric"
            min={IDADE_LIMITS.min}
            max={IDADE_LIMITS.max}
            required
            defaultValue={student?.idade}
            aria-invalid={Boolean(errors.idade)}
            aria-describedby={errors.idade ? 'idade-error' : undefined}
            className={inputClass}
          />
          <FieldError id="idade-error" message={errors.idade} />
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="sexo" className="text-sm font-medium">
            Sexo
          </label>
          <select
            id="sexo"
            name="sexo"
            required
            defaultValue={student?.sexo ?? ''}
            aria-invalid={Boolean(errors.sexo)}
            aria-describedby={errors.sexo ? 'sexo-error' : undefined}
            className={inputClass}
          >
            <option value="" disabled>
              Selecione
            </option>
            {SEXO_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <FieldError id="sexo-error" message={errors.sexo} />
        </div>

        <div className="flex flex-col gap-1.5 sm:col-span-2">
          <label htmlFor="contacto" className="text-sm font-medium">
            Contacto
          </label>
          <input
            id="contacto"
            name="contacto"
            type="text"
            required
            maxLength={30}
            defaultValue={student?.contacto}
            aria-invalid={Boolean(errors.contacto)}
            aria-describedby={errors.contacto ? 'contacto-error' : undefined}
            className={inputClass}
          />
          <FieldError id="contacto-error" message={errors.contacto} />
        </div>

        <div className="flex flex-col gap-1.5 sm:col-span-2">
          <label htmlFor="curso" className="text-sm font-medium">
            Curso
          </label>
          <select
            id="curso"
            name="curso"
            required
            defaultValue={student?.curso ?? ''}
            aria-invalid={Boolean(errors.curso)}
            aria-describedby={errors.curso ? 'curso-error' : undefined}
            className={inputClass}
          >
            <option value="" disabled>
              Selecione
            </option>
            {CURSOS.map((curso) => (
              <option key={curso} value={curso}>
                {curso}
              </option>
            ))}
          </select>
          <FieldError id="curso-error" message={errors.curso} />
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="ano" className="text-sm font-medium">
            Ano
          </label>
          <input
            id="ano"
            name="ano"
            type="number"
            inputMode="numeric"
            min={ANO_LIMITS.min}
            max={ANO_LIMITS.max}
            required
            defaultValue={student?.ano}
            aria-invalid={Boolean(errors.ano)}
            aria-describedby={errors.ano ? 'ano-error' : undefined}
            className={inputClass}
          />
          <FieldError id="ano-error" message={errors.ano} />
        </div>

        <div className="flex flex-col justify-end gap-3 sm:col-span-2">
          {state.message && (
            <p
              role={state.ok ? 'status' : 'alert'}
              className={state.ok ? 'text-sm text-foreground/70' : 'text-sm text-danger'}
            >
              {state.message}
            </p>
          )}
          <button
            type="submit"
            disabled={isPending}
            className="h-11 rounded-lg bg-primary font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-60 focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
          >
            {isPending ? 'A guardar…' : student ? 'Guardar alterações' : 'Registar estudante'}
          </button>
        </div>
      </form>
    </section>
  )
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null
  return (
    <p id={id} className="text-sm text-danger">
      {message}
    </p>
  )
}
