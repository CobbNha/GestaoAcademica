'use server'

import { and, eq, inArray } from 'drizzle-orm'
import { hashPassword } from 'better-auth/crypto'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { runAction, type ActionState } from '@/lib/action-state'
import { recordAudit } from '@/lib/audit'
import { db } from '@/lib/db'
import { account, roles, session, user, userRoles } from '@/lib/db/schema'
import { DomainError, PermissionDeniedError } from '@/lib/errors'
import {
  countActiveSuperAdmins,
  requirePermission,
  SUPER_ADMIN_ROLE_KEY,
  type CurrentUser,
} from '@/lib/rbac'
import {
  ASSIGNABLE_ROLE_KEYS,
  passwordSchema,
  userSchema,
} from '@/lib/schemas'

const PATH = '/users'

const roleKeysSchema = z.array(z.enum(ASSIGNABLE_ROLE_KEYS))

async function currentRoleKeys(userId: string): Promise<string[]> {
  const rows = await db
    .select({ key: roles.key })
    .from(userRoles)
    .innerJoin(roles, eq(roles.id, userRoles.roleId))
    .where(eq(userRoles.userId, userId))
  return rows.map((row) => row.key)
}

function assertCanGrantOrRevoke(actor: CurrentUser, roleKeys: string[]) {
  if (roleKeys.includes(SUPER_ADMIN_ROLE_KEY) && !actor.isSuperAdmin) {
    throw new PermissionDeniedError()
  }
}

async function assertCanManageTarget(actor: CurrentUser, targetId: string) {
  if (actor.id === targetId && !actor.isSuperAdmin) return
  const targetRoles = await currentRoleKeys(targetId)
  assertCanGrantOrRevoke(actor, targetRoles)
}

export async function createUserAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  return runAction(async () => {
    const actor = await requirePermission('users:write')
    const values = userSchema.parse(Object.fromEntries(formData))
    const roleKeys = roleKeysSchema.parse(formData.getAll('roles').map(String))
    assertCanGrantOrRevoke(actor, roleKeys)

    const userId = crypto.randomUUID()
    const passwordHash = await hashPassword(values.password)

    await db.transaction(async (tx) => {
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

      if (roleKeys.length > 0) {
        const selectedRoles = await tx
          .select({ id: roles.id })
          .from(roles)
          .where(inArray(roles.key, roleKeys))
        await tx.insert(userRoles).values(
          selectedRoles.map((role) => ({ userId, roleId: role.id })),
        )
      }

      await recordAudit(tx, {
        actor,
        action: 'user.create',
        module: 'users',
        entityType: 'user',
        entityId: userId,
        after: { email: values.email, name: values.name, roles: roleKeys },
      })
    })

    revalidatePath(PATH)
    return 'Utilizador criado.'
  })
}

export async function updateUserRolesAction(
  userId: string,
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  return runAction(async () => {
    const actor = await requirePermission('users:write')
    const nextRoleKeys = roleKeysSchema.parse(
      formData.getAll('roles').map(String),
    )
    const previousRoleKeys = await currentRoleKeys(userId)
    assertCanGrantOrRevoke(actor, [...previousRoleKeys, ...nextRoleKeys])

    const removesSuperAdmin =
      previousRoleKeys.includes(SUPER_ADMIN_ROLE_KEY) &&
      !nextRoleKeys.includes(SUPER_ADMIN_ROLE_KEY)
    if (removesSuperAdmin && (await countActiveSuperAdmins()) <= 1) {
      throw new DomainError(
        'Não é possível remover o último Administrador Principal activo.',
      )
    }

    await db.transaction(async (tx) => {
      const [target] = await tx
        .select({ id: user.id, email: user.email })
        .from(user)
        .where(eq(user.id, userId))
        .limit(1)
      if (!target) throw new DomainError('Utilizador não encontrado.')

      await tx.delete(userRoles).where(eq(userRoles.userId, userId))
      if (nextRoleKeys.length > 0) {
        const selectedRoles = await tx
          .select({ id: roles.id })
          .from(roles)
          .where(inArray(roles.key, nextRoleKeys))
        await tx.insert(userRoles).values(
          selectedRoles.map((role) => ({ userId, roleId: role.id })),
        )
      }

      await recordAudit(tx, {
        actor,
        action: 'user.roles.update',
        module: 'users',
        entityType: 'user',
        entityId: userId,
        before: { email: target.email, roles: previousRoleKeys },
        after: { email: target.email, roles: nextRoleKeys },
      })
    })

    revalidatePath(PATH)
    return 'Funções do utilizador actualizadas.'
  })
}

export async function setUserActiveAction(
  userId: string,
  active: boolean,
  _previous: ActionState,
  _formData: FormData,
): Promise<ActionState> {
  return runAction(async () => {
    const actor = await requirePermission('users:write')
    if (actor.id === userId && !active) {
      throw new DomainError('Não pode desactivar a sua própria conta.')
    }
    await assertCanManageTarget(actor, userId)

    const targetRoles = await currentRoleKeys(userId)
    if (
      !active &&
      targetRoles.includes(SUPER_ADMIN_ROLE_KEY) &&
      (await countActiveSuperAdmins()) <= 1
    ) {
      throw new DomainError(
        'Não é possível desactivar o último Administrador Principal activo.',
      )
    }

    await db.transaction(async (tx) => {
      const [before] = await tx
        .select({ id: user.id, email: user.email, active: user.active })
        .from(user)
        .where(eq(user.id, userId))
        .limit(1)
      if (!before) throw new DomainError('Utilizador não encontrado.')

      await tx
        .update(user)
        .set({ active, updatedAt: new Date() })
        .where(eq(user.id, userId))
      if (!active) {
        await tx.delete(session).where(eq(session.userId, userId))
      }
      await recordAudit(tx, {
        actor,
        action: active ? 'user.activate' : 'user.deactivate',
        module: 'users',
        entityType: 'user',
        entityId: userId,
        before: { email: before.email, active: before.active },
        after: { email: before.email, active },
      })
    })

    revalidatePath(PATH)
    return active ? 'Conta activada.' : 'Conta desactivada.'
  })
}

export async function resetUserPasswordAction(
  userId: string,
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  return runAction(async () => {
    const actor = await requirePermission('users:write')
    const newPassword = passwordSchema.parse(String(formData.get('password') ?? ''))
    await assertCanManageTarget(actor, userId)
    const passwordHash = await hashPassword(newPassword)

    await db.transaction(async (tx) => {
      const [target] = await tx
        .select({ email: user.email })
        .from(user)
        .where(eq(user.id, userId))
        .limit(1)
      if (!target) throw new DomainError('Utilizador não encontrado.')

      const [credential] = await tx
        .select({ id: account.id })
        .from(account)
        .where(and(eq(account.userId, userId), eq(account.providerId, 'credential')))
        .limit(1)

      if (credential) {
        await tx
          .update(account)
          .set({ password: passwordHash, updatedAt: new Date() })
          .where(eq(account.id, credential.id))
      } else {
        await tx.insert(account).values({
          id: crypto.randomUUID(),
          accountId: userId,
          providerId: 'credential',
          userId,
          password: passwordHash,
        })
      }

      await tx.delete(session).where(eq(session.userId, userId))
      await recordAudit(tx, {
        actor,
        action: 'user.password.reset',
        module: 'users',
        entityType: 'user',
        entityId: userId,
        after: { email: target.email, sessionsRevoked: true },
      })
    })

    revalidatePath(PATH)
    return 'Palavra-passe reposta e sessões terminadas.'
  })
}
