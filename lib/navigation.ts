import type { NavItem, NavSection } from '@/components/sidebar-nav'
import { hasPermission, type CurrentUser } from '@/lib/rbac'

export function buildNavSections(current: CurrentUser): NavSection[] {
  const sections: NavSection[] = [
    {
      title: 'Geral',
      items: [{ href: '/', label: 'Painel', icon: 'dashboard' }],
    },
  ]

  if (hasPermission(current, 'structure:read')) {
    sections.push({
      title: 'Estrutura académica',
      items: [
        { href: '/academic-years', label: 'Anos lectivos', icon: 'years' },
        { href: '/courses', label: 'Cursos e planos', icon: 'courses' },
        { href: '/subjects', label: 'Disciplinas', icon: 'subjects' },
        { href: '/classes', label: 'Turmas', icon: 'classes' },
      ],
    })
  }

  const academicRecords: NavItem[] = []
  if (hasPermission(current, 'admissions:read')) {
    academicRecords.push({ href: '/admissions', label: 'Candidaturas', icon: 'admissions' })
  }
  if (hasPermission(current, 'students:read')) {
    academicRecords.push({ href: '/students', label: 'Estudantes', icon: 'students' })
  }
  if (hasPermission(current, 'enrollments:read')) {
    academicRecords.push({ href: '/enrollments', label: 'Matrículas', icon: 'enrollments' })
  }
  if (academicRecords.length > 0) {
    sections.push({ title: 'Admissões e matrículas', items: academicRecords })
  }

  if (hasPermission(current, 'finance:read')) {
    sections.push({
      title: 'Financeiro',
      items: [
        { href: '/finance', label: 'Painel financeiro', icon: 'finance' },
        { href: '/finance/accounts', label: 'Contas de estudantes', icon: 'accounts' },
        { href: '/finance/fees', label: 'Tabela de preços', icon: 'fees' },
      ],
    })
  }

  if (hasPermission(current, 'grades:read')) {
    sections.push({
      title: 'Avaliação',
      items: [{ href: '/grades', label: 'Notas', icon: 'grades' }],
    })
  }

  const administration: NavItem[] = []
  if (hasPermission(current, 'users:read')) {
    administration.push({ href: '/users', label: 'Utilizadores', icon: 'users' })
  }
  if (hasPermission(current, 'audit:read')) {
    administration.push({ href: '/audit', label: 'Auditoria', icon: 'audit' })
  }
  if (administration.length > 0) {
    sections.push({ title: 'Administração', items: administration })
  }

  return sections
}
