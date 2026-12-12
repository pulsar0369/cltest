import type { Access, FieldAccess, Where } from 'payload'

import { getClientId, hasRole, isAdminUser, isStaffUser, type AccessUser } from './roles'

const userOf = (req: { user?: unknown }): AccessUser => req.user as AccessUser

/** Anyone, including anonymous visitors. */
export const anyone: Access = () => true

export const isAdmin: Access = ({ req }) => isAdminUser(userOf(req))

export const isStaff: Access = ({ req }) => isStaffUser(userOf(req))

export const isAdminFieldLevel: FieldAccess = ({ req }) => isAdminUser(userOf(req))

export const isStaffFieldLevel: FieldAccess = ({ req }) => isStaffUser(userOf(req))

/** Admins see every record; any other signed-in user sees only their own user record. */
export const isAdminOrSelf: Access = ({ req }) => {
  const user = userOf(req)
  if (isAdminUser(user)) return true
  if (user) return { id: { equals: user.id } } satisfies Where
  return false
}

/**
 * Client data isolation.
 *
 * Staff can read everything. A client user receives a query constraint that
 * limits results to documents whose `field` matches their own client ID, so
 * they can never see another client's records. Everyone else gets nothing.
 *
 * @param field The field that holds the client reference (`id` for the clients collection itself).
 */
export const staffOrOwnClient =
  (field: string = 'client'): Access =>
  ({ req }) => {
    const user = userOf(req)
    if (isStaffUser(user)) return true

    const clientId = getClientId(user)
    if (hasRole(user, 'client') && clientId !== null) {
      return { [field]: { equals: clientId } } satisfies Where
    }

    return false
  }

/** Staff can read drafts; the public can only read published documents. */
export const publishedOrStaff: Access = ({ req }) => {
  if (isStaffUser(userOf(req))) return true
  return { _status: { equals: 'published' } } satisfies Where
}
