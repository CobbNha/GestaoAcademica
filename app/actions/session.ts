'use server'

import { eq } from 'drizzle-orm'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { auth } from '@/lib/auth'
import {
  failureState,
  runAction,
  toActionState,
  type ActionState,
} from '@/lib/action-state'
import { recordAudit } from '@/lib/audit'
import { db } from '@/lib/db'
import {
  account,
  roles,
  session,
  user,
  userRoles,
} from '@/lib/db/schema'
import { DomainError } from '@/lib/errors'
import { countActiveSuperAdmins, SUPER_ADMIN_ROLE_KEY } from '@/lib/rbac'
import { setupSchema, signInSchema } from '@/lib/schemas'
import { hashPassword } from 'better-auth/crypto'

export async function signInAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = signInSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) return toActionState(parsed.error)

  let userId: string
  try {
    const result = await auth.api.signInEmail({
      body: parsed.data,
      headers: await headers(),
    })
    userId = result.user.id
  } catch {
    return failureState('Email ou palavra-passe incorrectos.')
  }

  const [profile] = await db
    .select({ active: user.active })
    .from(user)
    .where(eq(user.id, userId))
    .limit(1)

  if (!profile?.active) {
    await db.delete(session).where(eq(session.userId, userId))
    return failureState(
      'Esta conta está desactivada. Contacte o Administrador Principal.',
    )
  }

  redirect('/')
}

export async function signOutAction() {
  await auth.api.signOut({ headers: await headers() })
  redirect('/sign-in')
}

export async function createFirstAdminAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = setupSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) return toActionState(parsed.error)

  const result = await runAction(async () => {
    if ((await countActiveSuperAdmins()) > 0) {
      throw new DomainError(
        'Já existe um Administrador Principal. Inicie sessão para continuar.',
      )
    }

    const values = parsed.data
    const userId = crypto.randomUUID()
    const passwordHash = await hashPassword(values.password)

    await db.transaction(async (tx) => {
      const [superAdminRole] = await tx
        .select({ id: roles.id })
        .from(roles)
        .where(eq(roles.key, SUPER_ADMIN_ROLE_KEY))
        .limit(1)
      if (!superAdminRole) {
        throw new DomainError(
          'Os perfis do sistema não estão configurados. Contacte o suporte.',
        )
      }

      await tx.insert(user).values({
        id: userId,
        name: values.name,
        email: values.email,
        active: true,
      })
      await tx.insert(account).values({
        id: crypto.randomUUID(),
        accountId: userId,
        providerId: 'credential',
        userId,
        password: passwordHash,
      })
      await tx
        .insert(userRoles)
        .values({ userId, roleId: superAdminRole.id })
      await recordAudit(tx, {
        actor: { id: userId, email: values.email },
        action: 'user.bootstrap_super_admin',
        module: 'users',
        entityType: 'user',
        entityId: userId,
        after: { email: values.email, roles: [SUPER_ADMIN_ROLE_KEY] },
      })
    })

    return 'Administrador Principal criado. Inicie sessão para continuar.'
  })

  if (result.status === 'success') redirect('/sign-in')
  return result
}
