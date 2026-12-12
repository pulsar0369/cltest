import type { CollectionConfig } from 'payload'

import { anyone, isAdmin, isStaff, isStaffFieldLevel } from '@/access'

/** Messages sent from the public contact form. Only staff can read them. */
export const ContactSubmissions: CollectionConfig = {
  slug: 'contact-submissions',
  labels: { singular: 'Contact message', plural: 'Contact messages' },
  admin: {
    useAsTitle: 'email',
    defaultColumns: ['name', 'email', 'company', 'status', 'createdAt'],
    group: 'Inbox',
  },
  access: {
    create: anyone,
    read: isStaff,
    update: isStaff,
    delete: isAdmin,
  },
  fields: [
    { name: 'name', type: 'text', required: true, minLength: 2, maxLength: 100 },
    { name: 'email', type: 'email', required: true },
    { name: 'company', type: 'text', maxLength: 120 },
    { name: 'message', type: 'textarea', required: true, minLength: 10, maxLength: 5000 },
    {
      name: 'status',
      type: 'select',
      defaultValue: 'new',
      options: [
        { label: 'New', value: 'new' },
        { label: 'Handled', value: 'handled' },
      ],
      // The public can submit a message but cannot set its status.
      access: {
        create: isStaffFieldLevel,
        update: isStaffFieldLevel,
      },
      admin: { position: 'sidebar' },
    },
  ],
}
