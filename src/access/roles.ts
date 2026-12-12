/**
 * Role definitions and pure helpers for role-based access control (RBAC).
 *
 * - admin:  full control over everything, including users and roles.
 * - editor: manages website content, clients and projects; cannot manage users' roles.
 * - client: can sign in to the client portal and see ONLY their own organisation's data.
 */
export const ROLES = ['admin', 'editor', 'client'] as const

export type Role = (typeof ROLES)[number]

type RelationValue = number | string | { id: number | string } | null | undefined

/** The minimal shape of an authenticated user that the access helpers rely on. */
export type AccessUser =
  | {
      id: number | string
      role?: Role | null
      client?: RelationValue
    }
  | null
  | undefined

export const hasRole = (user: AccessUser, ...roles: Role[]): boolean =>
  Boolean(user?.role && roles.includes(user.role))

export const isAdminUser = (user: AccessUser): boolean => hasRole(user, 'admin')

/** Staff = people who work on the site (admins and editors). */
export const isStaffUser = (user: AccessUser): boolean => hasRole(user, 'admin', 'editor')

/**
 * Returns the ID of the client organisation a user belongs to, whether the
 * relationship is stored as a bare ID or has been populated into an object.
 */
export const getClientId = (user: AccessUser): number | string | null => {
  const client = user?.client
  if (client === null || client === undefined || client === '') return null
  if (typeof client === 'object') return client.id ?? null
  return client
}
