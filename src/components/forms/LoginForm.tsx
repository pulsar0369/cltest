'use client'

import { useActionState } from 'react'

import { loginAction } from '@/actions/auth'
import { initialFormState } from '@/actions/types'

import { FormField } from './FormField'
import { FormMessage } from './FormMessage'
import { SubmitButton } from './SubmitButton'

export function LoginForm() {
  const [state, formAction] = useActionState(loginAction, initialFormState)
  const errors = state.fieldErrors ?? {}

  return (
    <form action={formAction} noValidate className="space-y-5">
      <FormMessage state={state} />
      <FormField
        label="Email"
        name="email"
        type="email"
        autoComplete="email"
        required
        defaultValue={state.values?.email}
        error={errors.email}
      />
      <FormField
        label="Password"
        name="password"
        type="password"
        autoComplete="current-password"
        required
        error={errors.password}
      />
      <SubmitButton className="w-full" pendingLabel="Signing in…">
        Sign in
      </SubmitButton>
    </form>
  )
}
