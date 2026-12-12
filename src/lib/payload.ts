import 'server-only'

import config from '@payload-config'
import { headers as getHeaders } from 'next/headers'
import { getPayload } from 'payload'

import type { User } from '@/payload-types'

export const getPayloadClient = () => getPayload({ config })

/** Returns the signed-in user for the current request, or null. */
export const getCurrentUser = async (): Promise<User | null> => {
  const payload = await getPayloadClient()
  const { user } = await payload.auth({ headers: await getHeaders() })
  return (user as User | null) ?? null
}
