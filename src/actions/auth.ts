'use server'

import config from '@payload-config'
import { login, logout } from '@payloadcms/next/auth'
import { redirect } from 'next/navigation'

import { fieldErrorsOf, loginSchema } from '@/lib/validation'

import type { FormState } from './types'

/** Signs a user in and sets Payload's secure, HTTP-only auth cookie. */
export async function loginAction(_previous: FormState, formData: FormData): Promise<FormState> {
  const email = formData.get('email')
  const password = formData.get('password')

  const parsed = loginSchema.safeParse({
    email: typeof email === 'string' ? email : '',
    password: typeof password === 'string' ? password : '',
  })

  const values = { email: typeof email === 'string' ? email : '' }

  if (!parsed.success) {
    return { status: 'error', fieldErrors: fieldErrorsOf(parsed.error), values }
  }

  try {
    await login({ collection: 'users', config, ...parsed.data })
  } catch {
    // One generic message, so the form does not reveal which emails have accounts.
    return {
      status: 'error',
      message: 'That email and password combination is not correct, or the account is temporarily locked.',
      values,
    }
  }

  redirect('/portal')
}

export async function logoutAction(): Promise<void> {
  try {
    await logout({ config })
  } catch (error) {
    console.error('Logout failed', error)
  }
  redirect('/login')
}
