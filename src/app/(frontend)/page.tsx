import type { Metadata } from 'next'

import { RenderBlocks } from '@/components/blocks/RenderBlocks'
import { defaultHomeLayout } from '@/lib/defaultContent'
import { getPageBySlug } from '@/lib/queries'

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPageBySlug('home')
  return page?.description ? { description: page.description } : {}
}

export default async function HomePage() {
  const page = await getPageBySlug('home')

  // Until a "home" page is published in the CMS, show the built-in starter content.
  return <RenderBlocks blocks={page?.layout?.length ? page.layout : defaultHomeLayout} />
}
