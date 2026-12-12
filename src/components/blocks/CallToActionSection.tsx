import { ButtonLink } from '@/components/ui/ButtonLink'
import { Container } from '@/components/ui/Container'
import type { CallToActionBlock } from '@/payload-types'

export function CallToActionSection({ block }: { block: CallToActionBlock }) {
  return (
    <section className="py-20 sm:py-24">
      <Container>
        <div className="relative isolate overflow-hidden rounded-3xl bg-brand-900 px-6 py-16 text-center shadow-xl sm:px-16">
          <div
            aria-hidden="true"
            className="absolute -top-24 left-1/2 -z-10 size-[40rem] -translate-x-1/2 rounded-full bg-gradient-to-br from-brand-500 to-fuchsia-500 opacity-30 blur-3xl"
          />
          <h2 className="mx-auto max-w-2xl text-3xl font-bold tracking-tight text-balance text-white sm:text-4xl">
            {block.heading}
          </h2>
          {block.body && (
            <p className="mx-auto mt-4 max-w-xl text-lg leading-relaxed text-brand-100">{block.body}</p>
          )}
          <div className="mt-8 flex justify-center">
            <ButtonLink href={block.action.href} variant="light">
              {block.action.label}
            </ButtonLink>
          </div>
        </div>
      </Container>
    </section>
  )
}
