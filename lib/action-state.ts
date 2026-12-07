import { ZodError } from 'zod'
import {
  AuthenticationError,
  DomainError,
  PermissionDeniedError,
} from '@/lib/errors'

export type ActionState = {
  status: 'idle' | 'success' | 'error'
  message: string
  fieldErrors: Record<string, string>
}

export const idleActionState: ActionState = {
  status: 'idle',
  message: '',
  fieldErrors: {},
}

export function successState(message: string): ActionState {
  return { status: 'success', message, fieldErrors: {} }
}

export function failureState(
  message: string,
  fieldErrors: Record<string, string> = {},
): ActionState {
  return { status: 'error', message, fieldErrors }
}

function databaseErrorCode(error: unknown) {
  if (typeof error === 'object' && error !== null && 'code' in error) {
    return String((error as { code: unknown }).code)
  }
  return undefined
}

export function toActionState(error: unknown): ActionState {
  if (error instanceof ZodError) {
    const fieldErrors: Record<string, string> = {}
    for (const issue of error.issues) {
      const field = String(issue.path[0] ?? 'form')
      if (!fieldErrors[field]) fieldErrors[field] = issue.message
    }
    return failureState('Verifique os campos assinalados.', fieldErrors)
  }
  if (error instanceof AuthenticationError) return failureState(error.message)
  if (error instanceof PermissionDeniedError) return failureState(error.message)
  if (error instanceof DomainError) return failureState(error.message)

  switch (databaseErrorCode(error)) {
    case '23505':
      return failureState('Já existe um registo com estes dados.')
    case '23503':
      return failureState(
        'Este registo está associado a outros dados e não pode ser removido. Desactive-o em vez de o apagar.',
      )
    case '23514':
      return failureState('Os dados não cumprem as regras definidas.')
  }

  console.error('[v0] Unexpected action error:', error)
  return failureState('Ocorreu um erro inesperado. Tente novamente.')
}

export async function runAction(task: () => Promise<string>): Promise<ActionState> {
  try {
    return successState(await task())
  } catch (error) {
    return toActionState(error)
  }
}
