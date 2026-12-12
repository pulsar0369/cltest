import { randomBytes } from 'crypto'
import { getPayload } from 'payload'

import config from '../../src/payload.config.js'

/**
 * Creates two client organisations, each with one project and one login,
 * so the browser tests can check that each client sees only their own work.
 */
export async function createPortalFixtures() {
  const payload = await getPayload({ config })
  const run = `e2e-${Date.now()}`
  const password = randomBytes(12).toString('base64url')

  const [clientA, clientB] = await Promise.all([
    payload.create({ collection: 'clients', data: { name: `Org A ${run}` } }),
    payload.create({ collection: 'clients', data: { name: `Org B ${run}` } }),
  ])

  await payload.create({
    collection: 'projects',
    data: { title: `Alpha Project ${run}`, client: clientA.id, status: 'in-progress', progress: 40 },
  })
  await payload.create({
    collection: 'projects',
    data: { title: `Bravo Project ${run}`, client: clientB.id, status: 'review', progress: 90 },
  })

  const user = {
    email: `client-${run}@test.example`,
    password,
    name: 'E2E Client',
  }
  await payload.create({
    collection: 'users',
    data: { ...user, role: 'client', client: clientA.id },
  })

  return {
    run,
    user,
    ownProject: `Alpha Project ${run}`,
    otherProject: `Bravo Project ${run}`,
    ownOrg: `Org A ${run}`,
    async cleanup() {
      const filter = { contains: run }
      await payload.delete({ collection: 'users', where: { email: filter } })
      await payload.delete({ collection: 'projects', where: { title: filter } })
      await payload.delete({ collection: 'clients', where: { name: filter } })
      await payload.delete({ collection: 'contact-submissions', where: { message: filter } })
    },
  }
}
