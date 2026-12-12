import { FeatureIcon } from '@/components/icons/FeatureIcon'
import { Container } from '@/components/ui/Container'
import { SectionHeading } from '@/components/ui/SectionHeading'
import type { FeaturesBlock } from '@/payload-types'

export function FeaturesSection({ block }: { block: FeaturesBlock }) {
  return (
    <section className="py-20 sm:py-28">
      <Container>
        <SectionHeading heading={block.heading} intro={block.intro} />
        <ul className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {block.items?.map((item, index) => (
            <li
              key={item.id ?? index}
              className="group rounded-2xl border border-slate-200 bg-white p-6 transition hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-lg hover:shadow-brand-600/5"
            >
              <span className="inline-flex size-11 items-center justify-center rounded-xl bg-brand-50 text-brand-600 ring-1 ring-brand-100 transition group-hover:bg-brand-600 group-hover:text-white">
                <FeatureIcon name={item.icon} className="size-6" />
              </span>
              <h3 className="mt-5 text-lg font-semibold text-slate-900">{item.title}</h3>
              <p className="mt-2 leading-relaxed text-slate-600">{item.description}</p>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  )
}
