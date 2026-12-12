import type { Metadata } from 'next'
import { redirect } from 'next/navigation'

import { LoginForm } from '@/components/forms/LoginForm'
import { Container } from '@/components/ui/Container'
import { getCurrentUser } from '@/lib/payload'

export const metadata: Metadata = {
  title: 'Client login',
  robots: { index: false },
}

export default async function LoginPage() {
  if (await getCurrentUser()) redirect('/portal')

  return (
    <Container className="flex justify-center py-20 sm:py-28">
      <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 shadow-sm sm:p-10">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Client login</h1>
        <p className="mt-2 text-slate-600">Sign in to see your projects and latest updates.</p>
        <div className="mt-8">
          <LoginForm />
        </div>
      </div>
    </Container>
  )
}
