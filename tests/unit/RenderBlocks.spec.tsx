import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'

import { RenderBlocks } from '@/components/blocks/RenderBlocks'
import type { Page } from '@/payload-types'

afterEach(cleanup)

describe('RenderBlocks', () => {
  it('renders each block type in order, with the first hero as the page <h1>', () => {
    const blocks: Page['layout'] = [
      { blockType: 'hero', heading: 'Main heading', primaryAction: { label: 'Start', href: '/contact' } },
      { blockType: 'stats', items: [{ value: '99%', label: 'Uptime' }] },
      { blockType: 'features', heading: 'Features', items: [{ title: 'Fast', description: 'Very fast.' }] },
      { blockType: 'content', heading: 'Story', body: 'First paragraph.\n\nSecond paragraph.' },
      { blockType: 'cta', heading: 'Ready?', action: { label: 'Talk to us', href: '/contact' } },
    ]

    render(<RenderBlocks blocks={blocks} />)

    expect(screen.getByRole('heading', { level: 1, name: 'Main heading' })).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Start' }).getAttribute('href')).toBe('/contact')
    expect(screen.getByText('99%')).toBeTruthy()
    expect(screen.getByRole('heading', { name: 'Fast' })).toBeTruthy()
    expect(screen.getByText('Second paragraph.')).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Talk to us' })).toBeTruthy()
  })

  it('never renders unsafe links, even if one reaches the page', () => {
    render(
      <RenderBlocks
        blocks={[{ blockType: 'cta', heading: 'Bad link', action: { label: 'Click me', href: 'javascript:alert(1)' } }]}
      />,
    )
    expect(screen.queryByRole('link', { name: 'Click me' })).toBeNull()
  })

  it('opens external links in a new tab safely', () => {
    render(
      <RenderBlocks
        blocks={[{ blockType: 'cta', heading: 'External', action: { label: 'Docs', href: 'https://example.com' } }]}
      />,
    )
    const link = screen.getByRole('link', { name: 'Docs' })
    expect(link.getAttribute('target')).toBe('_blank')
    expect(link.getAttribute('rel')).toBe('noopener noreferrer')
  })

  it('skips unknown block types instead of crashing', () => {
    const blocks = [{ blockType: 'removed-block' }] as unknown as Page['layout']
    const { container } = render(<RenderBlocks blocks={blocks} />)
    expect(container.innerHTML).toBe('')
  })
})
