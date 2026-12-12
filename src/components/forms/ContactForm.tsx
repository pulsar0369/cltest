'use client'

import { useActionState } from 'react'

import { submitContactForm } from '@/actions/contact'
import { initialFormState } from '@/actions/types'

import { FormField } from './FormField'
import { FormMessage } from './FormMessage'
import { SubmitButton } from './SubmitButton'

export function ContactForm() {
  const [state, formAction] = useActionState(submitContactForm, initialFormState)
  const errors = state.fieldErrors ?? {}
  const values = state.values ?? {}

  if (state.status === 'success') {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-8 text-center">
        <p role="status" className="text-lg font-semibold text-emerald-900">
          {state.message}
        </p>
      </div>
    )
  }

  return (
    // noValidate: the server validates every field and returns friendly messages.
    <form action={formAction} noValidate className="space-y-5">
      <FormMessage state={state} />

      <div className="grid gap-5 sm:grid-cols-2">
        <FormField label="Name" name="name" autoComplete="name" required maxLength={100} defaultValue={values.name} error={errors.name} />
        <FormField
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          required
          maxLength={254}
          defaultValue={values.email}
          error={errors.email}
        />
      </div>

      <FormField
        label="Company"
        name="company"
        autoComplete="organization"
        maxLength={120}
        defaultValue={values.company}
        error={errors.company}
      />

      <FormField
        label="How can we help?"
        name="message"
        multiline
        rows={6}
        required
        maxLength={5000}
        defaultValue={values.message}
        error={errors.message}
        hint="Tell us about your project, timeline and budget."
      />

      {/* Honeypot field for spam bots, hidden from people and screen readers. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label htmlFor="field-website">Website</label>
        <input id="field-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <SubmitButton className="w-full sm:w-auto">Send message</SubmitButton>
    </form>
  )
}
