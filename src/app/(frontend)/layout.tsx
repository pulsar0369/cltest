import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import type { ReactNode } from 'react'

import { Footer } from '@/components/layout/Footer'
import { Header } from '@/components/layout/Header'
import { getSiteSettings } from '@/lib/queries'
import { getServerURL } from '@/lib/serverURL'

import './globals.css'

const inter = Inter({ subsets: ['latin'], display: 'swap', variable: '--font-inter' })

// Pages read live content from the CMS on each request.
export const dynamic = 'force-dynamic'

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings()
  return {
    title: { default: settings.siteName, template: `%s · ${settings.siteName}` },
    description: settings.tagline ?? undefined,
    metadataBase: getServerURL() ? new URL(getServerURL()) : undefined,
  }
}

export default async function FrontendLayout({ children }: { children: ReactNode }) {
  const settings = await getSiteSettings()
  const navigation = settings.navigation ?? []

  return (
    <html lang="en" className={inter.variable}>
      <body className="flex min-h-dvh flex-col font-sans">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-white focus:px-4 focus:py-2 focus:shadow-lg"
        >
          Skip to content
        </a>
        <Header siteName={settings.siteName} navigation={navigation} />
        <main id="main" className="flex-1">
          {children}
        </main>
        <Footer
          siteName={settings.siteName}
          footerText={settings.footerText}
          contactEmail={settings.contactEmail}
          navigation={navigation}
        />
      </body>
    </html>
  )
}
