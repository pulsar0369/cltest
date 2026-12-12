import type { AccessArgs } from 'payload'
import { describe, expect, it } from 'vitest'

import {
  isAdmin,
  isAdminFieldLevel,
  isAdminOrSelf,
  isStaff,
  publishedOrStaff,
  staffOrOwnClient,
} from '@/access'
import { getClientId, hasRole, type AccessUser } from '@/access/roles'

const admin = { id: 1, role: 'admin' } as const
const editor = { id: 2, role: 'editor' } as const
const clientA = { id: 3, role: 'client', client: 10 } as const
const clientWithPopulatedRelation = { id: 4, role: 'client', client: { id: 20 } } as const
const clientWithoutOrg = { id: 5, role: 'client', client: null } as const

const args = (user: AccessUser) => ({ req: { user } }) as unknown as AccessArgs
// Field-level access takes the same `req` shape.
const fieldArgs = (user: AccessUser) => ({ req: { user } }) as unknown as Parameters<typeof isAdminFieldLevel>[0]

describe('role helpers', () => {
  it('checks roles', () => {
    expect(hasRole(admin, 'admin')).toBe(true)
    expect(hasRole(editor, 'admin')).toBe(false)
    expect(hasRole(editor, 'admin', 'editor')).toBe(true)
    expect(hasRole(null, 'admin')).toBe(false)
  })

  it('reads the client ID from a bare ID or a populated relation', () => {
    expect(getClientId(clientA)).toBe(10)
    expect(getClientId(clientWithPopulatedRelation)).toBe(20)
    expect(getClientId(clientWithoutOrg)).toBeNull()
    expect(getClientId(null)).toBeNull()
  })
})

describe('collection access', () => {
  it('isAdmin only allows admins', () => {
    expect(isAdmin(args(admin))).toBe(true)
    expect(isAdmin(args(editor))).toBe(false)
    expect(isAdmin(args(clientA))).toBe(false)
    expect(isAdmin(args(null))).toBe(false)
  })

  it('isStaff allows admins and editors only', () => {
    expect(isStaff(args(admin))).toBe(true)
    expect(isStaff(args(editor))).toBe(true)
    expect(isStaff(args(clientA))).toBe(false)
    expect(isStaff(args(null))).toBe(false)
  })

  it('isAdminOrSelf limits non-admins to their own record', () => {
    expect(isAdminOrSelf(args(admin))).toBe(true)
    expect(isAdminOrSelf(args(clientA))).toEqual({ id: { equals: 3 } })
    expect(isAdminOrSelf(args(null))).toBe(false)
  })

  it('isAdminFieldLevel blocks everyone but admins', () => {
    expect(isAdminFieldLevel(fieldArgs(admin))).toBe(true)
    expect(isAdminFieldLevel(fieldArgs(editor))).toBe(false)
    expect(isAdminFieldLevel(fieldArgs(clientA))).toBe(false)
  })
})

describe('client data isolation', () => {
  const projectsRead = staffOrOwnClient('client')
  const clientsRead = staffOrOwnClient('id')

  it('lets staff read every client’s data', () => {
    expect(projectsRead(args(admin))).toBe(true)
    expect(projectsRead(args(editor))).toBe(true)
  })

  it('restricts a client user to their own organisation', () => {
    expect(projectsRead(args(clientA))).toEqual({ client: { equals: 10 } })
    expect(projectsRead(args(clientWithPopulatedRelation))).toEqual({ client: { equals: 20 } })
    expect(clientsRead(args(clientA))).toEqual({ id: { equals: 10 } })
  })

  it('denies client users with no organisation and anonymous visitors', () => {
    expect(projectsRead(args(clientWithoutOrg))).toBe(false)
    expect(projectsRead(args(null))).toBe(false)
  })
})

describe('publishedOrStaff', () => {
  it('shows drafts to staff only', () => {
    expect(publishedOrStaff(args(editor))).toBe(true)
    expect(publishedOrStaff(args(clientA))).toEqual({ _status: { equals: 'published' } })
    expect(publishedOrStaff(args(null))).toEqual({ _status: { equals: 'published' } })
  })
})
