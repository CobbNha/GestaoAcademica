import { and, count, eq } from 'drizzle-orm'
import { headers } from 'next/headers'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { roles, rolePermissions, user, userRoles } from '@/lib/db/schema'
import { AuthenticationError, PermissionDeniedError } from '@/lib/errors'

export const SUPER_ADMIN_ROLE_KEY = 'super_admin'

export type PermissionKey =
  | 'structure:read'
  | 'structure:write'
  | 'users:read'
  | 'users:write'
  | 'audit:read'
  | 'admissions:read'
  | 'admissions:write'
  | 'students:read'
  | 'enrollments:read'
  | 'enrollments:write'
  | 'finance:read'
  | 'finance:write'
  | 'grades:read'
  | 'grades:write'
  | 'grades:manage'

export type CurrentUser = {
  id: string
  name: string
  email: string
  roleKeys: string[]
  permissions: ReadonlySet<PermissionKey>
  isSuperAdmin: boolean
}

export async function getCurrentUser(): Promise<CurrentUser | null> {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session) return null

  const [account] = await db
    .select({
      id: user.id,
      name: user.name,
      email: user.email,
      active: user.active,
    })
    .from(user)
    .where(eq(user.id, session.user.id))
    .limit(1)
  if (!account?.active) return null

  const assignments = await db
    .select({
      roleKey: roles.key,
      permissionKey: rolePermissions.permissionKey,
    })
    .from(userRoles)
    .innerJoin(roles, eq(roles.id, userRoles.roleId))
    .leftJoin(rolePermissions, eq(rolePermissions.roleId, roles.id))
    .where(eq(userRoles.userId, account.id))

  const roleKeys = [...new Set(assignments.map((row) => row.roleKey))]
  const permissions = new Set<PermissionKey>()
  for (const row of assignments) {
    if (row.permissionKey) permissions.add(row.permissionKey as PermissionKey)
  }

  return {
    id: account.id,
    name: account.name,
    email: account.email,
    roleKeys,
    permissions,
    isSuperAdmin: roleKeys.includes(SUPER_ADMIN_ROLE_KEY),
  }
}

export function hasPermission(current: CurrentUser, permission: PermissionKey) {
  return current.isSuperAdmin || current.permissions.has(permission)
}

export async function requirePermission(
  permission: PermissionKey,
): Promise<CurrentUser> {
  const current = await getCurrentUser()
  if (!current) throw new AuthenticationError()
  if (!hasPermission(current, permission)) throw new PermissionDeniedError()
  return current
}

export async function countActiveSuperAdmins() {
  const [result] = await db
    .select({ total: count() })
    .from(userRoles)
    .innerJoin(roles, eq(roles.id, userRoles.roleId))
    .innerJoin(user, eq(user.id, userRoles.userId))
    .where(and(eq(roles.key, SUPER_ADMIN_ROLE_KEY), eq(user.active, true)))
  return result?.total ?? 0
}
