import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { vercelBlobStorage } from '@payloadcms/storage-vercel-blob'
import path from 'path'
import { buildConfig } from 'payload'
import sharp from 'sharp'
import { fileURLToPath } from 'url'

import { Clients } from './collections/Clients'
import { ContactSubmissions } from './collections/ContactSubmissions'
import { Media } from './collections/Media'
import { Pages } from './collections/Pages'
import { Projects } from './collections/Projects'
import { Users } from './collections/Users'
import { SiteSettings } from './globals/SiteSettings'
import { getServerURL } from './lib/serverURL'
import { migrations } from './migrations'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

const requireEnv = (name: string): string => {
  const value = process.env[name]
  if (!value) {
    throw new Error(`Missing required environment variable ${name}. Copy .env.example to .env and fill it in.`)
  }
  return value
}

export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(dirname),
    },
    meta: {
      titleSuffix: ' · Admin',
    },
  },
  serverURL: getServerURL(),
  // Origins allowed to use the login cookie (CSRF protection). Includes the
  // current Vercel deployment URL so preview deployments work too.
  csrf: [getServerURL(), process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : ''].filter(Boolean),
  collections: [Pages, Media, Clients, Projects, ContactSubmissions, Users],
  globals: [SiteSettings],
  editor: lexicalEditor(),
  secret: requireEnv('PAYLOAD_SECRET'),
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: postgresAdapter({
    pool: {
      connectionString: requireEnv('DATABASE_URL'),
    },
    migrationDir: path.resolve(dirname, 'migrations'),
    // In production the schema is created by migrations, never pushed automatically.
    prodMigrations: migrations,
  }),
  graphQL: {
    disablePlaygroundInProduction: true,
  },
  sharp,
  plugins: [
    // On Vercel, uploads go to Vercel Blob (the server's disk is not permanent).
    // Locally, with no token set, files are stored on disk instead.
    vercelBlobStorage({
      enabled: Boolean(process.env.BLOB_READ_WRITE_TOKEN),
      token: process.env.BLOB_READ_WRITE_TOKEN,
      collections: { media: true },
      // Keep the database schema identical with and without the token, so migrations match.
      alwaysInsertFields: true,
      // Upload straight from the browser, avoiding Vercel's 4.5 MB request size limit.
      clientUploads: true,
    }),
  ],
})
