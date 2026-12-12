import { describe, expect, it } from 'vitest'

import { contactSchema, fieldErrorsOf, isSafeHref, isValidSlug, loginSchema, slugify } from '@/lib/validation'

describe('slugify / isValidSlug', () => {
  it('creates URL-safe slugs', () => {
    expect(slugify('About Us!')).toBe('about-us')
    expect(slugify('  Café & Crème  ')).toBe('cafe-creme')
    expect(slugify('multiple   spaces---and_underscores')).toBe('multiple-spaces-and-underscores')
  })

  it('accepts only valid slugs', () => {
    expect(isValidSlug('about')).toBe(true)
    expect(isValidSlug('our-services-2026')).toBe(true)
    expect(isValidSlug('About')).toBe(false)
    expect(isValidSlug('-about')).toBe(false)
    expect(isValidSlug('about--us')).toBe(false)
    expect(isValidSlug('../etc/passwd')).toBe(false)
    expect(isValidSlug('a'.repeat(81))).toBe(false)
    expect(isValidSlug(undefined)).toBe(false)
  })
})

describe('isSafeHref', () => {
  it.each(['/', '/contact', '#features', 'https://example.com', 'http://example.com/a?b=c', 'mailto:hi@example.com', 'tel:+1 555 0100'])(
    'allows %s',
    (href) => expect(isSafeHref(href)).toBe(true),
  )

  it.each([
    'javascript:alert(1)',
    'JavaScript:alert(1)',
    'data:text/html,<script>alert(1)</script>',
    '//evil.example.com',
    '/\\evil.example.com',
    'ftp://example.com',
    '',
    '   ',
  ])('blocks %s', (href) => expect(isSafeHref(href)).toBe(false))

  it('rejects non-strings', () => {
    expect(isSafeHref(null)).toBe(false)
    expect(isSafeHref(42)).toBe(false)
  })
})

describe('contactSchema', () => {
  const valid = { name: 'Ada Lovelace', email: 'ADA@Example.com ', company: '', message: 'Hello, I need a website.' }

  it('accepts and normalises valid input', () => {
    const result = contactSchema.parse(valid)
    expect(result.email).toBe('ada@example.com')
    expect(result.company).toBeUndefined()
  })

  it('reports a friendly error for each invalid field', () => {
    const result = contactSchema.safeParse({ name: 'A', email: 'not-an-email', message: 'short' })
    expect(result.success).toBe(false)
    if (!result.success) {
      const errors = fieldErrorsOf(result.error)
      expect(errors.name).toMatch(/name/i)
      expect(errors.email).toMatch(/valid email/i)
      expect(errors.message).toMatch(/at least 10/i)
    }
  })

  it('rejects overly long messages', () => {
    expect(contactSchema.safeParse({ ...valid, message: 'x'.repeat(5001) }).success).toBe(false)
  })
})

describe('loginSchema', () => {
  it('requires an email and password', () => {
    expect(loginSchema.safeParse({ email: 'a@b.co', password: 'secret' }).success).toBe(true)
    expect(loginSchema.safeParse({ email: 'a@b.co', password: '' }).success).toBe(false)
    expect(loginSchema.safeParse({ email: 'nope', password: 'secret' }).success).toBe(false)
  })
})
