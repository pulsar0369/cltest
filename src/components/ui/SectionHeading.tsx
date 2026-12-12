import { cn } from '@/lib/cn'

type Props = {
  eyebrow?: string | null
  heading: string
  intro?: string | null
  align?: 'left' | 'center'
  as?: 'h1' | 'h2'
}

export function SectionHeading({ eyebrow, heading, intro, align = 'center', as = 'h2' }: Props) {
  const Heading = as
  return (
    <div className={cn('max-w-2xl', align === 'center' && 'mx-auto text-center')}>
      {eyebrow && (
        <p className="text-sm font-semibold tracking-wide text-brand-600 uppercase">{eyebrow}</p>
      )}
      <Heading
        className={cn(
          'font-bold tracking-tight text-balance text-slate-900',
          as === 'h1' ? 'mt-3 text-4xl sm:text-5xl' : 'mt-2 text-3xl sm:text-4xl',
        )}
      >
        {heading}
      </Heading>
      {intro && <p className="mt-4 text-lg leading-relaxed text-pretty text-slate-600">{intro}</p>}
    </div>
  )
}
