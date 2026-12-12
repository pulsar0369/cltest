'use server'

import { getPayloadClient } from '@/lib/payload'
import { contactSchema, fieldErrorsOf } from '@/lib/validation'

import type { FormState } from './types'

const text = (formData: FormData, key: string): string => {
  const value = formData.get(key)
  return typeof value === 'string' ? value : ''
}

/** Validates and stores a message from the public contact form. */
export async function submitContactForm(_previous: FormState, formData: FormData): Promise<FormState> {
  const values = {
    name: text(formData, 'name'),
    email: text(formData, 'email'),
    company: text(formData, 'company'),
    message: text(formData, 'message'),
  }

  // Honeypot: a hidden field real visitors never fill in. Bots usually do.
  // Pretend it worked so the bot gets no signal.
  if (text(formData, 'website')) {
    return { status: 'success', message: 'Thanks! Your message has been sent.' }
  }

  const parsed = contactSchema.safeParse(values)
  if (!parsed.success) {
    return {
      status: 'error',
      message: 'Please fix the highlighted fields.',
      fieldErrors: fieldErrorsOf(parsed.error),
      values,
    }
  }

  try {
    const payload = await getPayloadClient()
    await payload.create({
      collection: 'contact-submissions',
      data: parsed.data,
      // Run as an anonymous visitor so collection access rules still apply.
      overrideAccess: false,
    })
  } catch (error) {
    console.error('Failed to save contact submission', error)
    return {
      status: 'error',
      message: 'Sorry, something went wrong. Please try again in a moment.',
      values,
    }
  }

  return { status: 'success', message: 'Thanks! Your message has been sent. We’ll be in touch soon.' }
}
