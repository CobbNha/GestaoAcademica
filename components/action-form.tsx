'use client'

import { useActionState, useEffect, useRef, type ReactNode } from 'react'
import { idleActionState, type ActionState } from '@/lib/action-state'
import { primaryButtonClass } from '@/components/form-styles'

type ActionFormProps = {
  action: (state: ActionState, formData: FormData) => Promise<ActionState>
  submitLabel: string
  pendingLabel?: string
  resetOnSuccess?: boolean
  children: (fieldErrors: Record<string, string>) => ReactNode
}

export function ActionForm({
  action,
  submitLabel,
  pendingLabel = 'A guardar…',
  resetOnSuccess = true,
  children,
}: ActionFormProps) {
  const [state, formAction, isPending] = useActionState(action, idleActionState)
  const formRef = useRef<HTMLFormElement>(null)

  useEffect(() => {
    if (resetOnSuccess && state.status === 'success') formRef.current?.reset()
  }, [state, resetOnSuccess])

  return (
    <form ref={formRef} action={formAction} className="grid gap-4">
      {children(state.fieldErrors)}
      <FormMessage state={state} />
      <div>
        <button type="submit" disabled={isPending} className={primaryButtonClass}>
          {isPending ? pendingLabel : submitLabel}
        </button>
      </div>
    </form>
  )
}

export function FormMessage({ state }: { state: ActionState }) {
  if (!state.message) return null
  const isError = state.status === 'error'
  return (
    <p
      role={isError ? 'alert' : 'status'}
      className={
        isError
          ? 'rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive'
          : 'rounded-md bg-muted px-3 py-2 text-sm text-foreground'
      }
    >
      {state.message}
    </p>
  )
}
