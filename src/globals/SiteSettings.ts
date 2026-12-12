import type { GlobalConfig } from 'payload'

import { anyone, isStaff } from '@/access'
import { hrefField } from '@/fields/link'

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: 'Site settings',
  admin: { group: 'Website' },
  access: {
    read: anyone,
    update: isStaff,
  },
  fields: [
    { name: 'siteName', type: 'text', required: true, defaultValue: 'Studio', maxLength: 60 },
    { name: 'tagline', type: 'text', maxLength: 160 },
    {
      name: 'navigation',
      type: 'array',
      maxRows: 8,
      fields: [{ name: 'label', type: 'text', required: true, maxLength: 30 }, hrefField()],
    },
    { name: 'contactEmail', type: 'email' },
    { name: 'footerText', type: 'textarea', maxLength: 300 },
  ],
}
