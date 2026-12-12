import type { Metadata } from 'next'

import { ContactForm } from '@/components/forms/ContactForm'
import { Container } from '@/components/ui/Container'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { getSiteSettings } from '@/lib/queries'

export const metadata: Metadata = {
  title: 'Contact',
  description: 'Tell us about your project and we will get back to you within one business day.',
}

export default async function ContactPage() {
  const { contactEmail } = await getSiteSettings()

  return (
    <Container className="grid gap-12 py-20 sm:py-24 lg:grid-cols-[1fr_1.4fr]">
      <div>
        <SectionHeading
          as="h1"
          align="left"
          eyebrow="Contact"
          heading="Let’s talk about your project"
          intro="Fill in the form and we will reply within one business day."
        />
        {contactEmail && (
          <p className="mt-8 text-slate-600">
            Prefer email?{' '}
            <a href={`mailto:${contactEmail}`} className="font-semibold text-brand-700 hover:underline">
              {contactEmail}
            </a>
          </p>
        )}
      </div>
      <div className="relative rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
        <ContactForm />
      </div>
    </Container>
  )
}
