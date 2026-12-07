import Image from 'next/image'
import type { ReactNode } from 'react'

export function AuthShell({
  title,
  description,
  children,
}: {
  title: string
  description: string
  children: ReactNode
}) {
  return (
    <main className="grid min-h-dvh bg-background md:grid-cols-2">
      <section className="flex flex-col justify-between gap-10 bg-sidebar px-8 py-10 text-sidebar-foreground md:px-12">
        <div>
          <div className="inline-block rounded-md bg-card p-3">
            <Image
              src="/images/ispoteclogo.png"
              alt="Logótipo do ISPOTEC"
              width={144}
              height={150}
              priority
              className="h-auto w-28"
            />
          </div>
          <h2 className="mt-6 max-w-md text-3xl font-semibold tracking-tight text-sidebar-accent-foreground text-balance">
            Gestão académica, financeira e pedagógica num único sistema.
          </h2>
        </div>
        <p className="max-w-md text-sm text-sidebar-foreground/80">
          Acesso reservado a utilizadores autorizados. As operações efectuadas são registadas.
        </p>
      </section>

      <section className="flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-md rounded-lg border border-border bg-card p-8 shadow-sm">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">{title}</h1>
          <p className="mt-2 text-sm text-muted-foreground">{description}</p>
          <div className="mt-6">{children}</div>
        </div>
      </section>
    </main>
  )
}
