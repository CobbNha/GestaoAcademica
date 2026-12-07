'use client'

import {
  BookOpen,
  CalendarDays,
  ClipboardCheck,
  ClipboardList,
  CreditCard,
  GraduationCap,
  IdCard,
  LayoutDashboard,
  ShieldCheck,
  UserCog,
  UserPlus,
  Receipt,
  Users,
  Wallet,
  type LucideIcon,
} from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

export type NavIconName =
  | 'dashboard'
  | 'years'
  | 'courses'
  | 'subjects'
  | 'classes'
  | 'users'
  | 'audit'
  | 'admissions'
  | 'students'
  | 'enrollments'
  | 'finance'
  | 'accounts'
  | 'fees'
  | 'grades'

export type NavItem = { href: string; label: string; icon: NavIconName }
export type NavSection = { title: string; items: NavItem[] }

const ICONS: Record<NavIconName, LucideIcon> = {
  dashboard: LayoutDashboard,
  years: CalendarDays,
  courses: GraduationCap,
  subjects: BookOpen,
  classes: Users,
  users: UserCog,
  audit: ShieldCheck,
  admissions: UserPlus,
  students: IdCard,
  enrollments: ClipboardList,
  finance: Wallet,
  accounts: CreditCard,
  fees: Receipt,
  grades: ClipboardCheck,
}

type SidebarNavProps = {
  sections: NavSection[]
  variant: 'sidebar' | 'bar'
}

export function SidebarNav({ sections, variant }: SidebarNavProps) {
  const pathname = usePathname()

  const isActive = (href: string) =>
    href === '/' ? pathname === '/' : pathname.startsWith(href)

  if (variant === 'bar') {
    return (
      <nav aria-label="Navegação principal" className="-mx-1 flex gap-1 overflow-x-auto md:hidden">
        {sections.flatMap((section) =>
          section.items.map((item) => {
            const Icon = ICONS[item.icon]
            const active = isActive(item.href)
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={`inline-flex shrink-0 items-center gap-2 rounded-md px-3 py-1.5 text-sm font-medium ${
                  active
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:bg-muted'
                }`}
              >
                <Icon className="size-4" aria-hidden="true" />
                {item.label}
              </Link>
            )
          }),
        )}
      </nav>
    )
  }

  return (
    <nav aria-label="Navegação principal" className="flex flex-col gap-6">
      {sections.map((section) => (
        <div key={section.title}>
          <p className="px-3 text-xs font-semibold uppercase tracking-wide text-sidebar-foreground/60">
            {section.title}
          </p>
          <ul className="mt-2 grid gap-1">
            {section.items.map((item) => {
              const Icon = ICONS[item.icon]
              const active = isActive(item.href)
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? 'page' : undefined}
                    className={`flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sidebar-foreground ${
                      active
                        ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                        : 'text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground'
                    }`}
                  >
                    <Icon className="size-4 shrink-0" aria-hidden="true" />
                    {item.label}
                  </Link>
                </li>
              )
            })}
          </ul>
        </div>
      ))}
    </nav>
  )
}
