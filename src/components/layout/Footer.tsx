import Link from 'next/link'

import { Container } from '@/components/ui/Container'
import { isSafeHref } from '@/lib/validation'

import { Logo } from './Logo'

type Props = {
  siteName: string
  footerText?: string | null
  contactEmail?: string | null
  navigation: { label: string; href: string; id?: string | null }[]
}

export function Footer({ siteName, footerText, contactEmail, navigation }: Props) {
  const year = new Date().getFullYear()
  const links = navigation.filter((item) => isSafeHref(item.href))

  return (
    <footer className="border-t border-slate-200 bg-slate-50">
      <Container className="grid gap-10 py-14 md:grid-cols-[2fr_1fr_1fr]">
        <div className="max-w-sm">
          <Logo siteName={siteName} />
          {footerText && <p className="mt-4 leading-relaxed text-slate-600">{footerText}</p>}
        </div>

        <nav aria-label="Footer">
          <h2 className="text-sm font-semibold text-slate-900">Pages</h2>
          <ul className="mt-4 space-y-3">
            {links.map((item) => (
              <li key={item.id ?? item.href}>
                <Link href={item.href} className="text-slate-600 hover:text-brand-700">
                  {item.label}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/portal" className="text-slate-600 hover:text-brand-700">
                Client portal
              </Link>
            </li>
          </ul>
        </nav>

        {contactEmail && (
          <div>
            <h2 className="text-sm font-semibold text-slate-900">Contact</h2>
            <a href={`mailto:${contactEmail}`} className="mt-4 block text-slate-600 hover:text-brand-700">
              {contactEmail}
            </a>
          </div>
        )}
      </Container>
      <div className="border-t border-slate-200">
        <Container className="py-6 text-sm text-slate-500">
          © {year} {siteName}. All rights reserved.
        </Container>
      </div>
    </footer>
  )
}
