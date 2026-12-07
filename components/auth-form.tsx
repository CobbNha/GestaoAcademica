'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState, useTransition, type FormEvent } from 'react'
import { authClient } from '@/lib/auth-client'

type AuthMode = 'sign-in' | 'sign-up'

const copy = {
  'sign-in': {
    title: 'Entrar',
    description: 'Aceda à gestão de estudantes com a sua conta.',
    submit: 'Entrar',
    pending: 'A entrar…',
    error: 'Email ou palavra-passe inválidos.',
    switchText: 'Ainda não tem conta?',
    switchLabel: 'Criar conta',
    switchHref: '/sign-up',
  },
  'sign-up': {
    title: 'Criar conta',
    description: 'Crie uma conta para registar e gerir estudantes.',
    submit: 'Criar conta',
    pending: 'A criar conta…',
    error: 'Não foi possível criar a conta. Verifique os dados e tente novamente.',
    switchText: 'Já tem conta?',
    switchLabel: 'Entrar',
    switchHref: '/sign-in',
  },
} as const

const inputClass =
  'h-11 w-full rounded-lg border border-foreground/15 bg-background px-3 text-base outline-none focus-visible:ring-2 focus-visible:ring-primary'

export function AuthForm({ mode }: { mode: AuthMode }) {
  const router = useRouter()
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()
  const text = copy[mode]

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const name = String(formData.get('name') ?? '').trim()
    const email = String(formData.get('email') ?? '').trim()
    const password = String(formData.get('password') ?? '')

    setError(null)
    startTransition(async () => {
      const result =
        mode === 'sign-up'
          ? await authClient.signUp.email({ name, email, password })
          : await authClient.signIn.email({ email, password })

      if (result.error) {
        setError(text.error)
        return
      }

      router.push('/')
      router.refresh()
    })
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-12">
      <section
        aria-labelledby="auth-heading"
        className="flex w-full max-w-md flex-col gap-6 rounded-xl bg-surface p-6 shadow-sm ring-1 ring-foreground/10 sm:p-8"
      >
        <header className="flex flex-col gap-2">
          <p className="text-sm font-medium text-primary">Gestão Académica</p>
          <h1 id="auth-heading" className="text-2xl font-semibold">
            {text.title}
          </h1>
          <p className="text-foreground/70">{text.description}</p>
        </header>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {mode === 'sign-up' && (
            <div className="flex flex-col gap-1.5">
              <label htmlFor="name" className="text-sm font-medium">
                Nome
              </label>
              <input id="name" name="name" type="text" autoComplete="name" required className={inputClass} />
            </div>
          )}
          <div className="flex flex-col gap-1.5">
            <label htmlFor="email" className="text-sm font-medium">
              Email
            </label>
            <input id="email" name="email" type="email" autoComplete="email" required className={inputClass} />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="password" className="text-sm font-medium">
              Palavra-passe
            </label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete={mode === 'sign-up' ? 'new-password' : 'current-password'}
              minLength={8}
              required
              className={inputClass}
            />
          </div>

          {error && (
            <p role="alert" className="text-sm text-danger">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={isPending}
            className="h-11 rounded-lg bg-primary font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-60 focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
          >
            {isPending ? text.pending : text.submit}
          </button>
        </form>

        <p className="text-center text-sm text-foreground/70">
          {text.switchText}{' '}
          <Link href={text.switchHref} className="font-medium text-primary underline-offset-4 hover:underline">
            {text.switchLabel}
          </Link>
        </p>
      </section>
    </main>
  )
}
