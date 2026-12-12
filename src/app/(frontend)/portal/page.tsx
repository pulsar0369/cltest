import type { Metadata } from 'next'
import { redirect } from 'next/navigation'

import { logoutAction } from '@/actions/auth'
import { ProjectCard } from '@/components/portal/ProjectCard'
import { ButtonLink, buttonClasses } from '@/components/ui/ButtonLink'
import { Container } from '@/components/ui/Container'
import { getClientId, isStaffUser } from '@/access/roles'
import { getCurrentUser, getPayloadClient } from '@/lib/payload'

export const metadata: Metadata = {
  title: 'Client portal',
  robots: { index: false },
}

export default async function PortalPage() {
  const user = await getCurrentUser()
  if (!user) redirect('/login')

  const isStaff = isStaffUser(user)
  const payload = await getPayloadClient()

  // Queries run AS the signed-in user (overrideAccess: false), so Payload's
  // access control guarantees a client only ever receives their own data.
  const clientId = getClientId(user)
  const client =
    !isStaff && clientId !== null
      ? await payload
          .findByID({ collection: 'clients', id: clientId, depth: 0, user, overrideAccess: false })
          .catch(() => null)
      : null

  const projects = isStaff
    ? null
    : await payload.find({
        collection: 'projects',
        depth: 0,
        limit: 50,
        sort: '-updatedAt',
        user,
        overrideAccess: false,
      })

  return (
    <Container className="py-16 sm:py-20">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold tracking-wide text-brand-600 uppercase">Client portal</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Welcome back, {user.name}
          </h1>
          {client && <p className="mt-2 text-slate-600">{client.name}</p>}
        </div>
        <form action={logoutAction}>
          <button type="submit" className={buttonClasses('secondary')}>
            Sign out
          </button>
        </form>
      </div>

      {isStaff ? (
        <div className="mt-12 rounded-2xl border border-slate-200 bg-slate-50 p-8">
          <h2 className="text-lg font-semibold text-slate-900">You are signed in as staff</h2>
          <p className="mt-2 max-w-xl text-slate-600">
            Manage pages, clients, projects and messages from the admin panel.
          </p>
          <ButtonLink href="/admin" className="mt-6">
            Open admin panel
          </ButtonLink>
        </div>
      ) : projects && projects.docs.length > 0 ? (
        <section aria-labelledby="projects-heading" className="mt-12">
          <h2 id="projects-heading" className="sr-only">
            Your projects
          </h2>
          <div className="grid gap-6 lg:grid-cols-2">
            {projects.docs.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        </section>
      ) : (
        <div className="mt-12 rounded-2xl border border-dashed border-slate-300 p-12 text-center">
          <h2 className="text-lg font-semibold text-slate-900">No projects yet</h2>
          <p className="mt-2 text-slate-600">When we start working together, your projects will appear here.</p>
        </div>
      )}
    </Container>
  )
}
