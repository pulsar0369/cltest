import type { CollectionConfig } from 'payload'

import { isAdmin, isStaff, isStaffFieldLevel, staffOrOwnClient } from '@/access'

export const PROJECT_STATUSES = ['planning', 'in-progress', 'review', 'completed'] as const

/** Client projects, shown to the matching client in their portal. */
export const Projects: CollectionConfig = {
  slug: 'projects',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'client', 'status', 'progress', 'dueDate'],
    group: 'Client work',
  },
  access: {
    read: staffOrOwnClient('client'),
    create: isStaff,
    update: isStaff,
    delete: isAdmin,
  },
  fields: [
    { name: 'title', type: 'text', required: true, maxLength: 120 },
    {
      name: 'client',
      type: 'relationship',
      relationTo: 'clients',
      required: true,
      index: true,
      admin: { position: 'sidebar' },
    },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'planning',
      options: [
        { label: 'Planning', value: 'planning' },
        { label: 'In progress', value: 'in-progress' },
        { label: 'In review', value: 'review' },
        { label: 'Completed', value: 'completed' },
      ],
      admin: { position: 'sidebar' },
    },
    {
      name: 'progress',
      type: 'number',
      required: true,
      defaultValue: 0,
      min: 0,
      max: 100,
      admin: { position: 'sidebar', description: 'Percent complete (0–100).' },
    },
    { name: 'dueDate', type: 'date', admin: { position: 'sidebar' } },
    { name: 'summary', type: 'textarea', maxLength: 2000 },
    {
      name: 'updates',
      type: 'array',
      maxRows: 50,
      labels: { singular: 'Update', plural: 'Updates' },
      fields: [
        { name: 'date', type: 'date', required: true },
        { name: 'note', type: 'textarea', required: true, maxLength: 1000 },
      ],
    },
    {
      name: 'internalNotes',
      type: 'textarea',
      maxLength: 5000,
      access: { read: isStaffFieldLevel },
      admin: { description: 'Only visible to staff.' },
    },
  ],
}
