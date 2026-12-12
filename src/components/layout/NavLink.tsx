'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

import { cn } from '@/lib/cn'

/** A navigation link that highlights itself when it matches the current page. */
export function NavLink({ href, label, className }: { href: string; label: string; className?: string }) {
  const pathname = usePathname()
  const isActive = href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`)
  const isInternal = href.startsWith('/')

  const classes = cn(
    'rounded-full px-3 py-2 text-sm font-medium transition',
    isActive ? 'bg-brand-50 text-brand-700' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900',
    className,
  )

  if (!isInternal) {
    return (
      <a href={href} className={classes} target="_blank" rel="noopener noreferrer">
        {label}
      </a>
    )
  }

  return (
    <Link href={href} className={classes} aria-current={isActive ? 'page' : undefined}>
      {label}
    </Link>
  )
}
