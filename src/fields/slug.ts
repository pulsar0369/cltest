import type { TextField } from 'payload'

import { isValidSlug, slugify } from '@/lib/validation'

/**
 * A URL slug field. If left empty it is generated from `sourceField`,
 * and it is always normalised and validated before saving.
 */
export const slugField = (sourceField: string = 'title'): TextField => ({
  name: 'slug',
  type: 'text',
  required: true,
  unique: true,
  index: true,
  admin: {
    position: 'sidebar',
    description: 'The page URL, e.g. "about" becomes /about. Use "home" for the homepage.',
  },
  hooks: {
    beforeValidate: [
      ({ value, siblingData }) => {
        if (typeof value === 'string' && value.trim().length > 0) return slugify(value)
        const source = siblingData?.[sourceField]
        return typeof source === 'string' ? slugify(source) : value
      },
    ],
  },
  validate: (value: string | null | undefined) =>
    isValidSlug(value) ||
    'Use lowercase letters, numbers and single hyphens only (max 80 characters).',
})
