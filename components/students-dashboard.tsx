'use client'

import { useState } from 'react'
import type { Estudante } from '@/lib/db/schema'
import { SignOutButton } from '@/components/sign-out-button'
import { StudentForm } from '@/components/student-form'
import { StudentsTable } from '@/components/students-table'

type StudentsDashboardProps = {
  students: Estudante[]
  userName: string
  initialSearch: string
}

export function StudentsDashboard({ students, userName, initialSearch }: StudentsDashboardProps) {
  const [editingId, setEditingId] = useState<number | null>(null)
  const editingStudent = students.find((student) => student.id === editingId) ?? null

  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-foreground/10 bg-surface">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <div className="flex flex-col">
            <h1 className="text-xl font-semibold">Gestão Académica</h1>
            <p className="text-sm text-foreground/60">Sessão iniciada como {userName}</p>
          </div>
          <SignOutButton />
        </div>
      </header>

      <main className="mx-auto grid w-full max-w-6xl flex-1 items-start gap-6 px-4 py-8 sm:px-6 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]">
        <StudentForm
          key={editingStudent?.id ?? 'new'}
          student={editingStudent}
          onCancel={() => setEditingId(null)}
        />
        <StudentsTable
          students={students}
          activeId={editingId}
          initialSearch={initialSearch}
          onEdit={(student) => setEditingId(student.id)}
          onDeleted={(id) => setEditingId((current) => (current === id ? null : current))}
        />
      </main>
    </div>
  )
}
