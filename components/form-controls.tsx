import { inputClass } from '@/components/form-styles'
import { Field } from '@/components/section-card'

type ControlBase = {
  id: string
  name: string
  label: string
  error?: string
  required?: boolean
  hint?: string
}

export function TextControl({
  type = 'text',
  defaultValue,
  placeholder,
  ...base
}: ControlBase & {
  type?: string
  defaultValue?: string | number | null
  placeholder?: string
}) {
  return (
    <Field id={base.id} label={base.label} error={base.error} hint={base.hint}>
      <input
        id={base.id}
        name={base.name}
        type={type}
        required={base.required}
        defaultValue={defaultValue ?? undefined}
        placeholder={placeholder}
        aria-invalid={Boolean(base.error) || undefined}
        className={inputClass}
      />
    </Field>
  )
}

export function SelectControl({
  options,
  defaultValue,
  placeholderOption,
  ...base
}: ControlBase & {
  options: { value: string; label: string }[]
  defaultValue?: string | null
  placeholderOption?: string
}) {
  return (
    <Field id={base.id} label={base.label} error={base.error} hint={base.hint}>
      <select
        id={base.id}
        name={base.name}
        required={base.required}
        defaultValue={defaultValue ?? ''}
        aria-invalid={Boolean(base.error) || undefined}
        className={inputClass}
      >
        {placeholderOption !== undefined ? (
          <option value="">{placeholderOption}</option>
        ) : null}
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </Field>
  )
}

export function TextareaControl({
  defaultValue,
  ...base
}: ControlBase & { defaultValue?: string | null }) {
  return (
    <Field id={base.id} label={base.label} error={base.error} hint={base.hint}>
      <textarea
        id={base.id}
        name={base.name}
        rows={3}
        required={base.required}
        defaultValue={defaultValue ?? ''}
        aria-invalid={Boolean(base.error) || undefined}
        className={inputClass}
      />
    </Field>
  )
}
