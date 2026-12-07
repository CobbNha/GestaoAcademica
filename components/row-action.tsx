'use client'

import { useActionState } from 'react'
import { idleActionState, type ActionState } from '@/lib/action-state'
import { dangerButtonClass, secondaryButtonClass } from '@/components/form-styles'

type RowActionProps = {
  action: (state: ActionState, formData: FormData) => Promise<ActionState>
  label: string
  pendingLabel?: string
  confirmMessage?: string
  tone?: 'default' | 'danger'
}

export function RowAction({
  action,
  label,
  pendingLabel = 'A processar…',
  confirmMessage,
  tone = 'default',
}: RowActionProps) {
  const [state, formAction, isPending] = useActionState(action, idleActionState)

  return (
    <form
      action={formAction}
      onSubmit={(event) => {
        if (confirmMessage && !window.confirm(confirmMessage)) event.preventDefault()
      }}
      className="inline-flex flex-col items-start gap-1"
    >
      <button
        type="submit"
        disabled={isPending}
        className={tone === 'danger' ? dangerButtonClass : secondaryButtonClass}
      >
        {isPending ? pendingLabel : label}
      </button>
      {state.message ? (
        <span
          role={state.status === 'error' ? 'alert' : 'status'}
          className={
            state.status === 'error'
              ? 'max-w-xs text-xs text-destructive'
              : 'max-w-xs text-xs text-muted-foreground'
          }
        >
          {state.message}
        </span>
      ) : null}
    </form>
  )
}
