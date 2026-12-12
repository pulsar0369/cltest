import type { Page } from '@/payload-types'

import { CallToActionSection } from './CallToActionSection'
import { ContentSection } from './ContentSection'
import { FeaturesSection } from './FeaturesSection'
import { HeroSection } from './HeroSection'
import { StatsSection } from './StatsSection'

type Block = NonNullable<Page['layout']>[number]

/** Renders a page's CMS blocks in order, using one component per block type. */
export function RenderBlocks({ blocks }: { blocks: Page['layout'] }) {
  if (!blocks?.length) return null

  const firstHeroIndex = blocks.findIndex((block) => block.blockType === 'hero')

  return (
    <>
      {blocks.map((block: Block, index) => {
        const key = block.id ?? `${block.blockType}-${index}`

        switch (block.blockType) {
          case 'hero':
            return <HeroSection key={key} block={block} isFirst={index === firstHeroIndex} />
          case 'features':
            return <FeaturesSection key={key} block={block} />
          case 'stats':
            return <StatsSection key={key} block={block} />
          case 'content':
            return <ContentSection key={key} block={block} />
          case 'cta':
            return <CallToActionSection key={key} block={block} />
          default:
            // Unknown block types (e.g. from an older schema) are skipped instead of crashing the page.
            return null
        }
      })}
    </>
  )
}
