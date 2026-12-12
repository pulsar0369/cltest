import { Container } from '@/components/ui/Container'
import type { StatsBlock } from '@/payload-types'

export function StatsSection({ block }: { block: StatsBlock }) {
  if (!block.items?.length) return null

  return (
    <section className="py-6">
      <Container>
        <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl bg-slate-200 ring-1 ring-slate-200 lg:grid-cols-4">
          {block.items.map((item, index) => (
            <div key={item.id ?? index} className="flex flex-col-reverse gap-1 bg-white px-6 py-8 text-center">
              <dt className="text-sm text-slate-500">{item.label}</dt>
              <dd className="text-3xl font-bold tracking-tight text-slate-900">{item.value}</dd>
            </div>
          ))}
        </dl>
      </Container>
    </section>
  )
}
