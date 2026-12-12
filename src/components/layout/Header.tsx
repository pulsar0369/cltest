import Link from 'next/link'

import { ButtonLink } from '@/components/ui/ButtonLink'
import { Container } from '@/components/ui/Container'
import { isSafeHref } from '@/lib/validation'

import { Logo } from './Logo'
import { NavLink } from './NavLink'

type NavItem = { label: string; href: string; id?: string | null }

export function Header({ siteName, navigation }: { siteName: string; navigation: NavItem[] }) {
  const links = navigation.filter((item) => isSafeHref(item.href))

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/80 backdrop-blur-lg">
      <Container className="flex h-16 items-center justify-between gap-6">
        <Link href="/" className="rounded-lg" aria-label={`${siteName} home`}>
          <Logo siteName={siteName} />
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
          {links.map((item) => (
            <NavLink key={item.id ?? item.href} href={item.href} label={item.label} />
          ))}
        </nav>

        <div className="hidden md:block">
          <ButtonLink href="/portal" variant="secondary">
            Client portal
          </ButtonLink>
        </div>

        {/* Mobile menu: a native <details> element, so it works without JavaScript. */}
        <details className="group relative md:hidden">
          <summary className="flex size-10 cursor-pointer list-none items-center justify-center rounded-full text-slate-700 hover:bg-slate-100 [&::-webkit-details-marker]:hidden">
            <span className="sr-only">Open menu</span>
            <svg aria-hidden="true" viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" d="M4 7h16M4 12h16M4 17h16" className="group-open:hidden" />
              <path strokeLinecap="round" d="M6 6l12 12M18 6 6 18" className="hidden group-open:block" />
            </svg>
          </summary>
          <nav
            aria-label="Mobile"
            className="absolute right-0 mt-2 flex w-60 flex-col gap-1 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl"
          >
            {links.map((item) => (
              <NavLink key={item.id ?? item.href} href={item.href} label={item.label} className="rounded-xl" />
            ))}
            <NavLink href="/portal" label="Client portal" className="rounded-xl" />
          </nav>
        </details>
      </Container>
    </header>
  )
}
