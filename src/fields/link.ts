import type { GroupField, TextField } from 'payload'

import { isSafeHref } from '@/lib/validation'

export const hrefField = (required = true): TextField => ({
  name: 'href',
  label: 'Link',
  type: 'text',
  required,
  admin: {
    description: 'A page path like /contact, a full https:// URL, or a mailto: link.',
  },
  validate: (value: string | null | undefined) => {
    if (!value) return required ? 'A link is required.' : true
    return isSafeHref(value) || 'Enter a path starting with "/", an https:// URL, or mailto:/tel:.'
  },
})

/** A reusable "button / link" group: a label plus a validated, safe URL. */
export const linkGroup = (name: string, label: string, required = false): GroupField => ({
  name,
  label,
  type: 'group',
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'label', type: 'text', required, maxLength: 40 },
        hrefField(required),
      ],
    },
  ],
})
