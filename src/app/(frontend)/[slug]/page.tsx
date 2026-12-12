import type { Metadata } from 'next'
import { notFound, permanentRedirect } from 'next/navigation'

import { RenderBlocks } from '@/components/blocks/RenderBlocks'
import { defaultAboutLayout } from '@/lib/defaultContent'
import { getPageBySlug } from '@/lib/queries'

type Props = { params: Promise<{ slug: string }> }

/** Built-in pages shown until an editor publishes a CMS page with the same slug. */
const fallbackPages: Record<string, { title: string; layout: typeof defaultAboutLayout }> = {
  about: { title: 'About', layout: defaultAboutLayout },
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const page = await getPageBySlug(slug)
  if (page) return { title: page.title, description: page.description ?? undefined }
  const fallback = fallbackPages[slug]
  return fallback ? { title: fallback.title } : {}
}

export default async function CmsPage({ params }: Props) {
  const { slug } = await params

  // The homepage lives at "/", not "/home".
  if (slug === 'home') permanentRedirect('/')

  const page = await getPageBySlug(slug)
  const layout = page?.layout?.length ? page.layout : fallbackPages[slug]?.layout

  if (!layout) notFound()

  return <RenderBlocks blocks={layout} />
}
