import type { CollectionConfig } from 'payload'

import { anyone, isStaff } from '@/access'

/** Public website images. Do not upload private client files here: everything is publicly readable. */
export const Media: CollectionConfig = {
  slug: 'media',
  admin: { group: 'Website' },
  access: {
    read: anyone,
    create: isStaff,
    update: isStaff,
    delete: isStaff,
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      required: true,
      maxLength: 200,
      admin: { description: 'Describe the image for screen readers.' },
    },
  ],
  upload: {
    mimeTypes: ['image/*'],
  },
}
