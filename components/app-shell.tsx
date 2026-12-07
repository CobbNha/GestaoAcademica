import Image from 'next/image'
import type { ReactNode } from 'react'
import { signOutAction } from '@/app/actions/session'
import { secondaryButtonClass } from '@/components/form-styles'
import { SidebarNav, type NavSection } from '@/components/sidebar-nav'

type AppShellProps = {
  userName: string
  roleLabels: string[]
  sections: NavSection[]
  children: ReactNode
}

export function AppShell({ userName, roleLabels, sections, children }: AppShellProps) {
  return (
    <div className="flex min-h-dvh bg-background">
      <a
        href="#conteudo"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-card focus:px-3 focus:py-2 focus:text-sm focus:shadow"
      >
        Ir para o conteúdo
      </a>

      <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col gap-8 overflow-y-auto bg-sidebar px-4 py-6 text-sidebar-foreground md:flex">
        <div className="flex flex-col gap-3 px-3">
          <div className="w-fit rounded-md bg-card p-3">
            <Image
              src="/images/ispoteclogo.png"
              alt="Logótipo do ISPOTEC"
              width={144}
              height={150}
              priority
              className="h-auto w-28"
            />
          </div>
          <p className="text-xs text-sidebar-foreground/70">Gestão Académica</p>
        </div>
        <SidebarNav sections={sections} variant="sidebar" />
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-10 grid gap-3 border-b border-border bg-card px-4 py-3 md:px-8">
          <div className="flex items-center justify-between gap-4">
            <Image
              src="/images/ispoteclogo.png"
              alt="Logótipo do ISPOTEC"
              width={144}
              height={150}
              className="h-9 w-auto md:hidden"
            />
            <p className="hidden text-sm text-muted-foreground md:block">
              Sistema integrado de gestão académica
            </p>
            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="text-sm font-medium text-foreground">{userName}</p>
                <p className="text-xs text-muted-foreground">{roleLabels.join(', ')}</p>
              </div>
              <form action={signOutAction}>
                <button type="submit" className={secondaryButtonClass}>
                  Terminar sessão
                </button>
              </form>
            </div>
          </div>
          <SidebarNav sections={sections} variant="bar" />
        </header>

        <main id="conteudo" className="flex-1 px-4 py-6 md:px-8 md:py-8">
          {children}
        </main>
      </div>
    </div>
  )
}
