/**
 * Integration tests: run against a real PostgreSQL test database (TEST_DATABASE_URL)
 * to prove that role-based access control and client data isolation hold when
 * going through Payload's API, not just in the helper functions.
 */
import { getPayload, type Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import config from '@/payload.config'
import type { Client, Project, User } from '@/payload-types'

let payload: Payload

const run = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
const email = (name: string) => `${name}-${run}@test.example`
const password = 'correct-horse-battery-staple'

let clientA: Client
let clientB: Client
let projectA: Project
let projectB: Project
let admin: User
let editor: User
let userA: User
let userB: User
const createdPageIds: number[] = []
const createdSubmissionIds: number[] = []

/** The local API needs the user object, tagged with its auth collection. */
const as = (user: User) => ({ user: { ...user, collection: 'users' as const }, overrideAccess: false })

beforeAll(async () => {
  payload = await getPayload({ config })

  clientA = await payload.create({
    collection: 'clients',
    data: { name: `Client A ${run}`, internalNotes: 'Secret notes about A' },
  })
  clientB = await payload.create({ collection: 'clients', data: { name: `Client B ${run}` } })

  admin = await payload.create({
    collection: 'users',
    data: { email: email('admin'), password, name: 'Admin', role: 'admin' },
  })
  editor = await payload.create({
    collection: 'users',
    data: { email: email('editor'), password, name: 'Editor', role: 'editor' },
  })
  userA = await payload.create({
    collection: 'users',
    data: { email: email('client-a'), password, name: 'Alice', role: 'client', client: clientA.id },
    depth: 0,
  })
  userB = await payload.create({
    collection: 'users',
    data: { email: email('client-b'), password, name: 'Bob', role: 'client', client: clientB.id },
    depth: 0,
  })

  projectA = await payload.create({
    collection: 'projects',
    data: {
      title: `Project A ${run}`,
      client: clientA.id,
      status: 'in-progress',
      progress: 50,
      internalNotes: 'Staff-only note',
    },
  })
  projectB = await payload.create({
    collection: 'projects',
    data: { title: `Project B ${run}`, client: clientB.id, status: 'planning', progress: 0 },
  })
})

afterAll(async () => {
  if (!payload) return
  const runFilter = { contains: run }
  await payload.delete({ collection: 'users', where: { email: runFilter } })
  await payload.delete({ collection: 'projects', where: { title: runFilter } })
  await payload.delete({ collection: 'clients', where: { name: runFilter } })
  if (createdPageIds.length) await payload.delete({ collection: 'pages', where: { id: { in: createdPageIds } } })
  if (createdSubmissionIds.length) {
    await payload.delete({ collection: 'contact-submissions', where: { id: { in: createdSubmissionIds } } })
  }
  await payload.destroy()
})

describe('client data isolation', () => {
  it('a client only sees their own organisation’s projects', async () => {
    const result = await payload.find({ collection: 'projects', limit: 100, depth: 0, ...as(userA) })
    const ids = result.docs.map((doc) => doc.id)

    expect(ids).toContain(projectA.id)
    expect(ids).not.toContain(projectB.id)
    expect(result.docs.every((doc) => doc.client === clientA.id)).toBe(true)
  })

  it('a client cannot open another client’s project by ID', async () => {
    await expect(payload.findByID({ collection: 'projects', id: projectB.id, ...as(userA) })).rejects.toThrow()
  })

  it('a client cannot widen the query to reach other clients’ data', async () => {
    const result = await payload.find({
      collection: 'projects',
      where: { client: { equals: clientB.id } },
      depth: 0,
      ...as(userA),
    })
    expect(result.docs).toHaveLength(0)
  })

  it('a client can read only their own organisation, without staff-only notes', async () => {
    const result = await payload.find({ collection: 'clients', limit: 100, ...as(userA) })
    expect(result.docs.map((doc) => doc.id)).toEqual([clientA.id])
    expect(result.docs[0].internalNotes).toBeUndefined()
  })

  it('hides staff-only project notes from clients but not from staff', async () => {
    const asClient = await payload.findByID({ collection: 'projects', id: projectA.id, ...as(userA) })
    expect(asClient.internalNotes).toBeUndefined()

    const asEditor = await payload.findByID({ collection: 'projects', id: projectA.id, ...as(editor) })
    expect(asEditor.internalNotes).toBe('Staff-only note')
  })

  it('a client can only see their own user account', async () => {
    const result = await payload.find({ collection: 'users', limit: 100, ...as(userA) })
    expect(result.docs.map((doc) => doc.id)).toEqual([userA.id])
  })
})

describe('role-based permissions', () => {
  it('clients cannot create, update or delete projects', async () => {
    await expect(
      payload.create({
        collection: 'projects',
        data: { title: `Sneaky ${run}`, client: clientA.id, status: 'planning', progress: 0 },
        ...as(userA),
      }),
    ).rejects.toThrow()
    await expect(
      payload.update({ collection: 'projects', id: projectA.id, data: { progress: 100 }, ...as(userA) }),
    ).rejects.toThrow()
    await expect(payload.delete({ collection: 'projects', id: projectA.id, ...as(userA) })).rejects.toThrow()
  })

  it('a client cannot promote themselves or move to another organisation', async () => {
    const updated = await payload.update({
      collection: 'users',
      id: userA.id,
      data: { name: 'Alice Updated', role: 'admin', client: clientB.id },
      depth: 0,
      ...as(userA),
    })

    expect(updated.name).toBe('Alice Updated')
    expect(updated.role).toBe('client')
    expect(updated.client).toBe(clientA.id)
  })

  it('a client cannot edit another user', async () => {
    await expect(
      payload.update({ collection: 'users', id: userB.id, data: { name: 'Hacked' }, ...as(userA) }),
    ).rejects.toThrow()
  })

  it('editors manage projects but cannot delete them or create users', async () => {
    const all = await payload.find({ collection: 'projects', limit: 100, depth: 0, ...as(editor) })
    expect(all.docs.map((doc) => doc.id)).toEqual(expect.arrayContaining([projectA.id, projectB.id]))

    const updated = await payload.update({
      collection: 'projects',
      id: projectB.id,
      data: { progress: 42 },
      ...as(editor),
    })
    expect(updated.progress).toBe(42)

    await expect(payload.delete({ collection: 'projects', id: projectB.id, ...as(editor) })).rejects.toThrow()
    await expect(
      payload.create({
        collection: 'users',
        data: { email: email('new'), password, name: 'New', role: 'admin' },
        ...as(editor),
      }),
    ).rejects.toThrow()
  })

  it('admins can create users with any role', async () => {
    const created = await payload.create({
      collection: 'users',
      data: { email: email('new-editor'), password, name: 'New Editor', role: 'editor' },
      ...as(admin),
    })
    expect(created.role).toBe('editor')
  })
})

describe('user validation', () => {
  it('requires client accounts to belong to a client organisation', async () => {
    const error = await payload
      .create({
        collection: 'users',
        data: { email: email('orphan'), password, name: 'Orphan', role: 'client' },
      })
      .catch((caught: { data?: { errors?: { path: string; message: string }[] } }) => caught)

    expect(error).toMatchObject({
      data: { errors: [{ path: 'client', message: expect.stringMatching(/client organisation/i) }] },
    })
  })

  it('removes the client link from staff accounts', async () => {
    const staff = await payload.create({
      collection: 'users',
      data: { email: email('staff-linked'), password, name: 'Staff', role: 'editor', client: clientA.id },
      depth: 0,
    })
    expect(staff.client ?? null).toBeNull()
  })
})

describe('contact form submissions', () => {
  it('anyone can submit, but cannot set the status or read messages', async () => {
    const submission = await payload.create({
      collection: 'contact-submissions',
      data: { name: 'Visitor', email: 'visitor@test.example', message: 'Please call me back.', status: 'handled' },
      overrideAccess: false,
    })
    createdSubmissionIds.push(submission.id)
    expect(submission.status).toBe('new')

    await expect(payload.find({ collection: 'contact-submissions', overrideAccess: false })).rejects.toThrow()
    await expect(payload.find({ collection: 'contact-submissions', ...as(userA) })).rejects.toThrow()

    const asEditor = await payload.find({ collection: 'contact-submissions', ...as(editor) })
    expect(asEditor.docs.map((doc) => doc.id)).toContain(submission.id)
  })

  it('rejects invalid input', async () => {
    await expect(
      payload.create({
        collection: 'contact-submissions',
        data: { name: 'Visitor', email: 'not-an-email', message: 'Hello there, friend.' },
        overrideAccess: false,
      }),
    ).rejects.toThrow()
  })
})

describe('pages', () => {
  it('shows drafts to staff only', async () => {
    const draft = await payload.create({
      collection: 'pages',
      data: {
        title: `Draft Page ${run}`,
        layout: [{ blockType: 'content', body: 'Work in progress' }],
        _status: 'draft',
      },
      draft: true,
    })
    createdPageIds.push(draft.id)

    // The slug is generated from the title and normalised.
    expect(draft.slug).toBe(`draft-page-${run}`)

    const publicResult = await payload.find({
      collection: 'pages',
      where: { id: { equals: draft.id } },
      overrideAccess: false,
    })
    expect(publicResult.docs).toHaveLength(0)

    const staffResult = await payload.find({
      collection: 'pages',
      where: { id: { equals: draft.id } },
      draft: true,
      ...as(editor),
    })
    expect(staffResult.docs).toHaveLength(1)
  })

  it('rejects unsafe links in page blocks', async () => {
    await expect(
      payload.create({
        collection: 'pages',
        data: {
          title: `Bad Link ${run}`,
          slug: `bad-link-${run}`,
          layout: [{ blockType: 'cta', heading: 'Click', action: { label: 'Go', href: 'javascript:alert(1)' } }],
          _status: 'published',
        },
      }),
    ).rejects.toThrow()
  })

  it('clients cannot create pages', async () => {
    await expect(
      payload.create({
        collection: 'pages',
        data: {
          title: `Client Page ${run}`,
          slug: `client-page-${run}`,
          layout: [{ blockType: 'content', body: 'Hi' }],
        },
        ...as(userA),
      }),
    ).rejects.toThrow()
  })
})
