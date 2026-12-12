import { ButtonLink } from '@/components/ui/ButtonLink'
import { Container } from '@/components/ui/Container'
import type { HeroBlock } from '@/payload-types'

export function HeroSection({ block, isFirst }: { block: HeroBlock; isFirst?: boolean }) {
  const { eyebrow, heading, subheading, primaryAction, secondaryAction } = block
  // The first hero on a page holds the page's main <h1>.
  const Heading = isFirst ? 'h1' : 'h2'

  return (
    <section className="relative isolate overflow-hidden">
      <div
        aria-hidden="true"
        className="absolute inset-x-0 -top-40 -z-10 flex justify-center blur-3xl sm:-top-60"
      >
        <div className="aspect-[1.6] w-[60rem] bg-gradient-to-tr from-brand-200 via-fuchsia-200 to-sky-200 opacity-60 [clip-path:polygon(25%_10%,75%_0%,100%_50%,80%_95%,30%_100%,0%_60%)]" />
      </div>
      <Container className="py-24 text-center sm:py-32">
        {eyebrow && (
          <p className="inline-flex rounded-full bg-brand-50 px-3 py-1 text-sm font-medium text-brand-700 ring-1 ring-brand-100 ring-inset">
            {eyebrow}
          </p>
        )}
        <Heading className="mx-auto mt-6 max-w-3xl text-4xl font-bold tracking-tight text-balance text-slate-900 sm:text-6xl">
          {heading}
        </Heading>
        {subheading && (
          <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-pretty text-slate-600">
            {subheading}
          </p>
        )}
        {(primaryAction?.href || secondaryAction?.href) && (
          <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
            {primaryAction?.href && primaryAction.label && (
              <ButtonLink href={primaryAction.href}>{primaryAction.label}</ButtonLink>
            )}
            {secondaryAction?.href && secondaryAction.label && (
              <ButtonLink href={secondaryAction.href} variant="secondary">
                {secondaryAction.label} <span aria-hidden="true">→</span>
              </ButtonLink>
            )}
          </div>
        )}
      </Container>
    </section>
  )
}
