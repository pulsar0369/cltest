import { z } from 'zod'

/**
 * Shared input validation, used by both the frontend forms (server actions)
 * and the Payload field validators, so the rules live in one place.
 */

export const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

/** Converts any text into a URL-safe slug, e.g. "About Us!" -> "about-us". */
export const slugify = (value: string): string =>
  value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s_-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '')

export const isValidSlug = (value: unknown): boolean =>
  typeof value === 'string' && value.length <= 80 && SLUG_PATTERN.test(value)

/**
 * Allows only safe link targets: site-relative paths ("/about", "#section"),
 * http(s) URLs and mailto:/tel: links. Blocks `javascript:`, `data:` and
 * protocol-relative ("//evil.com") URLs that could be used for XSS or phishing.
 */
export const isSafeHref = (value: unknown): boolean => {
  if (typeof value !== 'string') return false
  const href = value.trim()
  if (href.length === 0 || href.length > 2048) return false
  if (href.startsWith('#')) return true
  if (href.startsWith('/')) return !href.startsWith('//') && !href.startsWith('/\\')
  return /^(https?:\/\/[^\s]+|mailto:[^\s]+|tel:[+\d][\d\s()-]*)$/i.test(href)
}

export const contactSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Please enter your name.')
    .max(100, 'Name must be 100 characters or fewer.'),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .max(254, 'Email is too long.')
    .pipe(z.email('Please enter a valid email address.')),
  company: z
    .string()
    .trim()
    .max(120, 'Company must be 120 characters or fewer.')
    .optional()
    .transform((value) => (value ? value : undefined)),
  message: z
    .string()
    .trim()
    .min(10, 'Message must be at least 10 characters.')
    .max(5000, 'Message must be 5000 characters or fewer.'),
})

export type ContactInput = z.infer<typeof contactSchema>

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .max(254)
    .pipe(z.email('Please enter a valid email address.')),
  password: z
    .string()
    .min(1, 'Please enter your password.')
    .max(256, 'Password is too long.'),
})

export type LoginInput = z.infer<typeof loginSchema>

/** Turns a Zod error into `{ field: firstMessage }` for showing next to form inputs. */
export const fieldErrorsOf = (error: z.ZodError): Record<string, string> => {
  const result: Record<string, string> = {}
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? 'form')
    if (!result[key]) result[key] = issue.message
  }
  return result
}
