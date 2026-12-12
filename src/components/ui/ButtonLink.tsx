import Link from 'next/link'
import type { ReactNode } from 'react'

import { cn } from '@/lib/cn'
import { isSafeHref } from '@/lib/validation'

export type ButtonVariant = 'primary' | 'secondary' | 'light'

export const buttonClasses = (variant: ButtonVariant = 'primary', className?: string) =>
  cn(
    'inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition',
    'disabled:cursor-not-allowed disabled:opacity-60',
    variant === 'primary' &&
      'bg-brand-600 text-white shadow-sm shadow-brand-600/30 hover:bg-brand-700',
    variant === 'secondary' &&
      'bg-white text-slate-900 ring-1 ring-slate-200 ring-inset hover:bg-slate-50',
    variant === 'light' && 'bg-white text-brand-700 hover:bg-brand-50',
    className,
  )

type Props = {
  href: string
  children: ReactNode
  variant?: ButtonVariant
  className?: string
}

/** A link styled as a button. Internal paths use Next.js client navigation. */
export function ButtonLink({ href, children, variant = 'primary', className }: Props) {
  // Defence in depth: CMS links are validated on save, but never render an unsafe URL.
  if (!isSafeHref(href)) return null

  const classes = buttonClasses(variant, className)

  if (href.startsWith('/') || href.startsWith('#')) {
    return (
      <Link href={href} className={classes}>
        {children}
      </Link>
    )
  }

  const external = href.startsWith('http')
  return (
    <a
      href={href}
      className={classes}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
    >
      {children}
    </a>
  )
}
