import type { Page, SiteSetting } from '@/payload-types'

/**
 * Starter content. It is shown before anything has been added in the CMS,
 * and the seed script (`pnpm seed`) copies it into the database so editors
 * can change it from the admin panel.
 */

type Layout = NonNullable<Page['layout']>

export const defaultSiteSettings: Pick<
  SiteSetting,
  'siteName' | 'tagline' | 'navigation' | 'contactEmail' | 'footerText'
> = {
  siteName: 'Studio',
  tagline: 'Websites and digital products, built with care.',
  navigation: [
    { label: 'Home', href: '/' },
    { label: 'About', href: '/about' },
    { label: 'Contact', href: '/contact' },
  ],
  contactEmail: 'hello@example.com',
  footerText: 'A small, senior team designing and building fast, accessible websites.',
}

export const defaultHomeLayout: Layout = [
  {
    blockType: 'hero',
    eyebrow: 'Design · Development · Content',
    heading: 'We build modern websites that grow with your business.',
    subheading:
      'From the first sketch to launch day and beyond, we design, build and look after fast, accessible websites, and keep you updated every step of the way.',
    primaryAction: { label: 'Start a project', href: '/contact' },
    secondaryAction: { label: 'Learn more', href: '/about' },
  },
  {
    blockType: 'stats',
    items: [
      { value: '120+', label: 'Projects launched' },
      { value: '98%', label: 'Client satisfaction' },
      { value: '<1s', label: 'Average load time' },
      { value: '24/7', label: 'Project portal access' },
    ],
  },
  {
    blockType: 'features',
    heading: 'Everything you need to launch',
    intro: 'One team for strategy, design, development and content management.',
    items: [
      {
        icon: 'sparkles',
        title: 'Thoughtful design',
        description: 'Clean, modern interfaces designed around your customers and your brand.',
      },
      {
        icon: 'gauge',
        title: 'Built for speed',
        description: 'Server-rendered pages and optimised assets for top Core Web Vitals scores.',
      },
      {
        icon: 'layers',
        title: 'Easy to edit',
        description: 'Update pages yourself with a friendly content editor. No code needed.',
      },
      {
        icon: 'shield',
        title: 'Secure by default',
        description: 'Role-based access, validated inputs and private data kept private.',
      },
      {
        icon: 'users',
        title: 'Client portal',
        description: 'Follow your project’s progress and updates any time in your own portal.',
      },
      {
        icon: 'chart',
        title: 'Grows with you',
        description: 'A solid, maintainable codebase that is ready for whatever comes next.',
      },
    ],
  },
  {
    blockType: 'cta',
    heading: 'Have a project in mind?',
    body: 'Tell us a little about it and we will get back to you within one business day.',
    action: { label: 'Get in touch', href: '/contact' },
  },
]

export const defaultAboutLayout: Layout = [
  {
    blockType: 'hero',
    eyebrow: 'About us',
    heading: 'A small team with big attention to detail.',
    subheading:
      'We partner with companies of every size to plan, design and build websites that are a joy to use and easy to maintain.',
  },
  {
    blockType: 'content',
    heading: 'How we work',
    body:
      'Every project starts with listening. We learn about your goals, your customers and what success looks like for you.\n\n' +
      'Then we design, build and test in short cycles, sharing progress in your client portal so you always know where things stand.\n\n' +
      'After launch we stay close: monitoring performance, fixing issues quickly and helping you keep your content fresh.',
  },
  {
    blockType: 'cta',
    heading: 'Let’s build something great together.',
    action: { label: 'Contact us', href: '/contact' },
  },
]
