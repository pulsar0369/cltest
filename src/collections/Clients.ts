import type { CollectionConfig } from 'payload'

import { isAdmin, isStaff, isStaffFieldLevel, staffOrOwnClient } from '@/access'

/** Client organisations. Each client user and project belongs to exactly one client. */
export const Clients: CollectionConfig = {
  slug: 'clients',
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'contactEmail', 'updatedAt'],
    group: 'Accounts',
  },
  access: {
    // A client user can only ever read their own organisation.
    read: staffOrOwnClient('id'),
    create: isStaff,
    update: isStaff,
    delete: isAdmin,
  },
  fields: [
    { name: 'name', type: 'text', required: true, maxLength: 120 },
    { name: 'contactEmail', type: 'email' },
    {
      name: 'internalNotes',
      type: 'textarea',
      maxLength: 5000,
      // Notes are for staff only, even when the client reads their own record.
      access: { read: isStaffFieldLevel },
      admin: { description: 'Only visible to staff.' },
    },
  ],
}
