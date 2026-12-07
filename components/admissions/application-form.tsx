'use client'

import { ActionForm } from '@/components/action-form'
import { SelectControl, TextControl } from '@/components/form-controls'
import type { ActionState } from '@/lib/action-state'
import {
  COURSE_MODALITY_LABELS,
  COURSE_REGIME_LABELS,
  GENDER_LABELS,
  ID_DOCUMENT_TYPE_LABELS,
} from '@/lib/labels'
import {
  COURSE_MODALITIES,
  COURSE_REGIMES,
  GENDERS,
  ID_DOCUMENT_TYPES,
} from '@/lib/schemas'

type ApplicationFormProps = {
  action: (state: ActionState, formData: FormData) => Promise<ActionState>
  academicYears: { id: string; label: string }[]
  courses: { id: string; label: string }[]
}

export function ApplicationForm({ action, academicYears, courses }: ApplicationFormProps) {
  return (
    <ActionForm action={action} submitLabel="Registar candidatura" pendingLabel="A registar…">
      {(errors) => (
        <>
          <div className="grid gap-4 md:grid-cols-2">
            <TextControl id="app-fullName" name="fullName" label="Nome completo" required error={errors.fullName} />
            <TextControl id="app-birthDate" name="birthDate" label="Data de nascimento" type="date" required error={errors.birthDate} />
            <SelectControl
              id="app-gender"
              name="gender"
              label="Sexo"
              required
              error={errors.gender}
              defaultValue="feminino"
              options={GENDERS.map((gender) => ({ value: gender, label: GENDER_LABELS[gender] }))}
            />
            <TextControl id="app-phone" name="phone" label="Contacto telefónico" required error={errors.phone} />
            <TextControl id="app-email" name="email" label="Email" type="email" error={errors.email} hint="Opcional." />
            <TextControl id="app-address" name="address" label="Endereço" error={errors.address} hint="Opcional." />
            <SelectControl
              id="app-idDocumentType"
              name="idDocumentType"
              label="Tipo de documento"
              required
              error={errors.idDocumentType}
              defaultValue="bi"
              options={ID_DOCUMENT_TYPES.map((type) => ({ value: type, label: ID_DOCUMENT_TYPE_LABELS[type] }))}
            />
            <TextControl id="app-idDocumentNumber" name="idDocumentNumber" label="Número do documento" required error={errors.idDocumentNumber} hint="Se o documento já existir, a candidatura é associada ao candidato existente." />
          </div>

          <div className="grid gap-4 border-t border-border pt-4 md:grid-cols-2">
            <SelectControl
              id="app-academicYear"
              name="academicYearId"
              label="Ano lectivo"
              required
              placeholderOption="Selecione o ano lectivo"
              error={errors.academicYearId}
              options={academicYears.map((year) => ({ value: year.id, label: year.label }))}
            />
            <SelectControl
              id="app-course"
              name="courseId"
              label="Curso pretendido"
              required
              placeholderOption="Selecione o curso"
              error={errors.courseId}
              options={courses.map((course) => ({ value: course.id, label: course.label }))}
            />
            <SelectControl
              id="app-regime"
              name="regime"
              label="Regime"
              required
              error={errors.regime}
              defaultValue="laboral"
              options={COURSE_REGIMES.map((regime) => ({ value: regime, label: COURSE_REGIME_LABELS[regime] }))}
            />
            <SelectControl
              id="app-modality"
              name="modality"
              label="Modalidade"
              required
              error={errors.modality}
              defaultValue="presencial"
              options={COURSE_MODALITIES.map((modality) => ({ value: modality, label: COURSE_MODALITY_LABELS[modality] }))}
            />
          </div>
        </>
      )}
    </ActionForm>
  )
}
