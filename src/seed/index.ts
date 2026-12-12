import { randomBytes } from 'crypto'
import type { Payload } from 'payload'

import { defaultAboutLayout, defaultHomeLayout, defaultSiteSettings } from '@/lib/defaultContent'

type SeedAccount = { email: string; password: string; role: 'admin' | 'client'; generated: boolean }

const passwordFrom = (envName: string): { password: string; generated: boolean } => {
  const fromEnv = process.env[envName]
  if (fromEnv) return { password: fromEnv, generated: false }
  return { password: randomBytes(12).toString('base64url'), generated: true }
}

/**
 * Fills an empty database with starter content: site settings, the Home and
 * About pages, a demo client with two projects, an admin and a client login.
 *
 * Passwords come from SEED_ADMIN_PASSWORD / SEED_CLIENT_PASSWORD, or are
 * randomly generated and printed once. Nothing secret is stored in the code.
 * Safe to run more than once: existing records are left alone.
 */
export async function seed(payload: Payload): Promise<SeedAccount[]> {
  const log = (message: string) => payload.logger.info(`[seed] ${message}`)
  const accounts: SeedAccount[] = []

  await payload.updateGlobal({ slug: 'site-settings', data: defaultSiteSettings })
  log('Site settings saved')

  const pages = [
    { title: 'Home', slug: 'home', description: defaultSiteSettings.tagline, layout: defaultHomeLayout },
    {
      title: 'About',
      slug: 'about',
      description: 'Who we are and how we work.',
      layout: defaultAboutLayout,
    },
  ]

  for (const page of pages) {
    const existing = await payload.count({ collection: 'pages', where: { slug: { equals: page.slug } } })
    if (existing.totalDocs > 0) {
      log(`Page "${page.slug}" already exists, skipping`)
      continue
    }
    await payload.create({ collection: 'pages', data: { ...page, _status: 'published' } })
    log(`Page "${page.slug}" created`)
  }

  const existingClient = await payload.find({
    collection: 'clients',
    where: { name: { equals: 'Acme Demo Co.' } },
    limit: 1,
  })
  const client =
    existingClient.docs[0] ??
    (await payload.create({
      collection: 'clients',
      data: { name: 'Acme Demo Co.', contactEmail: 'team@acme.example', internalNotes: 'Demo client.' },
    }))

  const projectCount = await payload.count({ collection: 'projects', where: { client: { equals: client.id } } })
  if (projectCount.totalDocs === 0) {
    const today = new Date()
    const daysFromNow = (days: number) => new Date(today.getTime() + days * 86_400_000).toISOString()

    await payload.create({
      collection: 'projects',
      data: {
        title: 'Website redesign',
        client: client.id,
        status: 'in-progress',
        progress: 60,
        dueDate: daysFromNow(30),
        summary: 'A fresh design and a faster, easier-to-edit website.',
        updates: [
          { date: daysFromNow(-14), note: 'Kick-off workshop complete. Sitemap approved.' },
          { date: daysFromNow(-3), note: 'Homepage and About page designs ready for review.' },
        ],
      },
    })
    await payload.create({
      collection: 'projects',
      data: {
        title: 'Brand guidelines',
        client: client.id,
        status: 'completed',
        progress: 100,
        summary: 'Logo, colours and typography rules for the new brand.',
      },
    })
    log('Demo client and projects created')
  }

  const users = [
    { email: 'admin@example.com', name: 'Site Admin', role: 'admin' as const, env: 'SEED_ADMIN_PASSWORD' },
    { email: 'client@example.com', name: 'Casey Client', role: 'client' as const, env: 'SEED_CLIENT_PASSWORD' },
  ]

  for (const user of users) {
    const existing = await payload.count({ collection: 'users', where: { email: { equals: user.email } } })
    if (existing.totalDocs > 0) {
      log(`User ${user.email} already exists, skipping`)
      continue
    }
    const { password, generated } = passwordFrom(user.env)
    await payload.create({
      collection: 'users',
      data: {
        email: user.email,
        name: user.name,
        password,
        role: user.role,
        client: user.role === 'client' ? client.id : null,
      },
    })
    accounts.push({ email: user.email, password, role: user.role, generated })
  }

  return accounts
}
