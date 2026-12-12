import type { Block } from 'payload'

import { linkGroup } from '@/fields/link'

/**
 * Page-builder blocks. Editors stack these in any order on a page; each one is
 * rendered by the matching React component in `src/components/blocks`.
 */

export const FEATURE_ICONS = ['sparkles', 'shield', 'gauge', 'layers', 'users', 'chart'] as const

export const HeroBlock: Block = {
  slug: 'hero',
  interfaceName: 'HeroBlock',
  labels: { singular: 'Hero', plural: 'Heroes' },
  fields: [
    { name: 'eyebrow', type: 'text', maxLength: 60 },
    { name: 'heading', type: 'text', required: true, maxLength: 120 },
    { name: 'subheading', type: 'textarea', maxLength: 400 },
    linkGroup('primaryAction', 'Primary button'),
    linkGroup('secondaryAction', 'Secondary button'),
  ],
}

export const FeaturesBlock: Block = {
  slug: 'features',
  interfaceName: 'FeaturesBlock',
  labels: { singular: 'Features', plural: 'Features' },
  fields: [
    { name: 'heading', type: 'text', required: true, maxLength: 120 },
    { name: 'intro', type: 'textarea', maxLength: 400 },
    {
      name: 'items',
      type: 'array',
      minRows: 1,
      maxRows: 12,
      fields: [
        {
          name: 'icon',
          type: 'select',
          defaultValue: 'sparkles',
          options: FEATURE_ICONS.map((icon) => ({ label: icon, value: icon })),
        },
        { name: 'title', type: 'text', required: true, maxLength: 80 },
        { name: 'description', type: 'textarea', required: true, maxLength: 300 },
      ],
    },
  ],
}

export const StatsBlock: Block = {
  slug: 'stats',
  interfaceName: 'StatsBlock',
  labels: { singular: 'Stats', plural: 'Stats' },
  fields: [
    {
      name: 'items',
      type: 'array',
      minRows: 1,
      maxRows: 6,
      fields: [
        { name: 'value', type: 'text', required: true, maxLength: 20 },
        { name: 'label', type: 'text', required: true, maxLength: 60 },
      ],
    },
  ],
}

export const ContentBlock: Block = {
  slug: 'content',
  interfaceName: 'ContentBlock',
  labels: { singular: 'Text section', plural: 'Text sections' },
  fields: [
    { name: 'heading', type: 'text', maxLength: 120 },
    {
      name: 'body',
      type: 'textarea',
      required: true,
      maxLength: 10000,
      admin: { description: 'Leave a blank line between paragraphs.' },
    },
  ],
}

export const CallToActionBlock: Block = {
  slug: 'cta',
  interfaceName: 'CallToActionBlock',
  labels: { singular: 'Call to action', plural: 'Calls to action' },
  fields: [
    { name: 'heading', type: 'text', required: true, maxLength: 120 },
    { name: 'body', type: 'textarea', maxLength: 400 },
    linkGroup('action', 'Button', true),
  ],
}

export const pageBlocks: Block[] = [
  HeroBlock,
  FeaturesBlock,
  StatsBlock,
  ContentBlock,
  CallToActionBlock,
]
