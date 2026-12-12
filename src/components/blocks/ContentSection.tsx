import { Container } from '@/components/ui/Container'
import type { ContentBlock } from '@/payload-types'

/** Plain text split into paragraphs on blank lines. Rendered as text, so it is safe from HTML injection. */
export function ContentSection({ block }: { block: ContentBlock }) {
  const paragraphs = block.body
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean)

  return (
    <section className="py-16 sm:py-20">
      <Container className="max-w-3xl">
        {block.heading && (
          <h2 className="text-3xl font-bold tracking-tight text-slate-900">{block.heading}</h2>
        )}
        <div className="mt-6 space-y-5 text-lg leading-relaxed text-slate-600">
          {paragraphs.map((paragraph, index) => (
            <p key={index}>{paragraph}</p>
          ))}
        </div>
      </Container>
    </section>
  )
}
