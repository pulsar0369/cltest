import 'server-only'

import { cache } from 'react'

import type { Page, SiteSetting } from '@/payload-types'

import { defaultSiteSettings } from './defaultContent'
import { getPayloadClient } from './payload'
import { isValidSlug } from './validation'

/**
 * Frontend data access. Every query runs with `overrideAccess: false`, so the
 * same access-control rules as the API apply: the public only sees published pages.
 */

export const getPageBySlug = cache(async (slug: string): Promise<Page | null> => {
  if (!isValidSlug(slug)) return null

  const payload = await getPayloadClient()
  const result = await payload.find({
    collection: 'pages',
    where: { slug: { equals: slug } },
    limit: 1,
    depth: 1,
    draft: false,
    overrideAccess: false,
  })

  return result.docs[0] ?? null
})

export const getSiteSettings = cache(async (): Promise<typeof defaultSiteSettings> => {
  try {
    const payload = await getPayloadClient()
    const settings: SiteSetting = await payload.findGlobal({
      slug: 'site-settings',
      depth: 0,
      overrideAccess: false,
    })

    return {
      siteName: settings.siteName || defaultSiteSettings.siteName,
      tagline: settings.tagline ?? defaultSiteSettings.tagline,
      navigation: settings.navigation?.length ? settings.navigation : defaultSiteSettings.navigation,
      contactEmail: settings.contactEmail ?? defaultSiteSettings.contactEmail,
      footerText: settings.footerText ?? defaultSiteSettings.footerText,
    }
  } catch (error) {
    console.error('Could not load site settings, using defaults.', error)
    return defaultSiteSettings
  }
})
