import type { CollectionConfig } from 'payload'

import { isAdmin, isStaff, publishedOrStaff } from '@/access'
import { pageBlocks } from '@/blocks'
import { slugField } from '@/fields/slug'

/** Website pages, built from reusable blocks. Drafts are only visible to staff. */
export const Pages: CollectionConfig = {
  slug: 'pages',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'slug', '_status', 'updatedAt'],
    group: 'Website',
  },
  versions: {
    drafts: true,
    maxPerDoc: 25,
  },
  access: {
    read: publishedOrStaff,
    create: isStaff,
    update: isStaff,
    delete: isAdmin,
  },
  fields: [
    { name: 'title', type: 'text', required: true, maxLength: 120 },
    slugField('title'),
    {
      name: 'description',
      type: 'textarea',
      maxLength: 300,
      admin: { description: 'Shown in search results and link previews.' },
    },
    {
      name: 'layout',
      type: 'blocks',
      blocks: pageBlocks,
      minRows: 1,
    },
  ],
}
