/**
 * Run with: pnpm seed
 * Adds starter content and demo logins to the database configured in .env.
 */
import config from '@payload-config'
import { getPayload } from 'payload'

import { seed } from './index'

const payload = await getPayload({ config })

try {
  const accounts = await seed(payload)

  if (accounts.length > 0) {
    console.log('\nDemo logins created (shown once; store them somewhere safe):')
    for (const account of accounts) {
      const note = account.generated ? ' (randomly generated)' : ' (from your environment)'
      console.log(`  ${account.role.padEnd(6)} ${account.email}  password: ${account.generated ? account.password : '********'}${note}`)
    }
    console.log('\nAdmin panel: /admin   Client portal: /portal\n')
  }
  console.log('Seed complete.')
  process.exit(0)
} catch (error) {
  console.error('Seed failed:', error)
  process.exit(1)
}
