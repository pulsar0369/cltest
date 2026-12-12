import { ValidationError, type CollectionConfig } from 'payload'

import { isAdmin, isAdminFieldLevel, isAdminOrSelf } from '@/access'
import { isStaffUser, ROLES, type AccessUser } from '@/access/roles'

const CLIENT_REQUIRED = 'Client accounts must be linked to a client organisation.'

export const Users: CollectionConfig = {
  slug: 'users',
  admin: {
    useAsTitle: 'email',
    defaultColumns: ['name', 'email', 'role', 'client'],
    group: 'Accounts',
  },
  auth: {
    tokenExpiration: 60 * 60 * 2, // 2 hours
    maxLoginAttempts: 5,
    lockTime: 10 * 60 * 1000, // 10 minutes
    cookies: {
      sameSite: 'Lax',
      secure: process.env.NODE_ENV === 'production',
    },
  },
  access: {
    // Only staff can open the admin panel; clients use the /portal pages instead.
    admin: ({ req }) => isStaffUser(req.user as AccessUser),
    create: isAdmin,
    read: isAdminOrSelf,
    update: isAdminOrSelf,
    delete: isAdmin,
  },
  hooks: {
    beforeValidate: [
      async ({ data, operation, originalDoc, req }) => {
        if (!data) return data

        // The very first account created on a fresh install becomes the admin.
        if (operation === 'create') {
          const { totalDocs } = await req.payload.count({ collection: 'users', req })
          if (totalDocs === 0) data.role = 'admin'
        }

        // Only client accounts are linked to a client organisation.
        if (data.role && data.role !== 'client') data.client = null

        // Every client account must belong to a client organisation. Checked here
        // (not only in the field) so it also applies when the field is hidden.
        const role = data.role ?? originalDoc?.role
        const client = 'client' in data ? data.client : originalDoc?.client
        if (role === 'client' && !client) {
          throw new ValidationError({
            collection: 'users',
            errors: [{ path: 'client', message: CLIENT_REQUIRED }],
            req,
          })
        }

        return data
      },
    ],
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
      maxLength: 100,
    },
    {
      name: 'role',
      type: 'select',
      required: true,
      defaultValue: 'client',
      options: ROLES.map((role) => ({ label: role[0].toUpperCase() + role.slice(1), value: role })),
      // Users must never be able to change their own role (privilege escalation).
      access: {
        create: isAdminFieldLevel,
        update: isAdminFieldLevel,
      },
      admin: {
        position: 'sidebar',
        // Hidden on the "create first user" screen: that account always becomes the admin.
        condition: (_data, _siblingData, { user }) => Boolean(user),
      },
    },
    {
      name: 'client',
      type: 'relationship',
      relationTo: 'clients',
      index: true,
      access: {
        create: isAdminFieldLevel,
        update: isAdminFieldLevel,
      },
      admin: {
        position: 'sidebar',
        condition: (data, _siblingData, { user }) => Boolean(user) && data?.role === 'client',
        description: 'The organisation whose projects this person can see.',
      },
      validate: (value: unknown, { siblingData }: { siblingData: Partial<{ role: string }> }) => {
        if (siblingData?.role === 'client' && !value) {
          return CLIENT_REQUIRED
        }
        return true
      },
    },
  ],
}
