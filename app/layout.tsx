import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Instrument_Sans, Instrument_Serif } from 'next/font/google'
import { PRODUCT } from '@/lib/product'
import { GoogleAnalytics } from '@/components/google-analytics'
import { MetaPixel } from '@/components/meta-pixel'
import { VisitorTracker } from '@/components/visitor-tracker'
import './globals.css'

const instrumentSans = Instrument_Sans({
  subsets: ['latin'],
  variable: '--font-instrument-sans',
  display: 'swap',
})

const instrumentSerif = Instrument_Serif({
  subsets: ['latin'],
  weight: '400',
  style: ['normal', 'italic'],
  variable: '--font-instrument-serif',
  display: 'swap',
})

const SITE_URL = PRODUCT.siteUrl
const SITE_NAME = 'Beegoo AI'
const title = 'The AI Hero Kit — Learn AI Prompts & Workflows for Work'
const description =
  'Master AI prompting in Filipino style. 3 practical PDF ebooks: 104 pages, 164 copy-paste ChatGPT & Claude prompts, 12 ready-to-use workflows. One-time ₱499 — instant download. Works with ChatGPT, Claude, Gemini, Copilot.'

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${title} | ${SITE_NAME}`,
    template: `%s | ${SITE_NAME}`,
  },
  description,
  applicationName: SITE_NAME,
  authors: [{ name: SITE_NAME, url: SITE_URL }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  category: 'Education',
  keywords: [
    // High-intent buyer keywords
    'AI prompt ebook Philippines',
    'ChatGPT prompts for work Philippines',
    'AI prompts PDF download',
    'prompt engineering ebook',
    'AI workflow guide Philippines',
    // Broad discovery keywords
    'how to use ChatGPT effectively',
    'ChatGPT prompts for beginners',
    'Claude AI prompts',
    'AI tools for Filipino professionals',
    'prompt engineering for beginners',
    'AI productivity Philippines',
    'best AI prompts 2025',
    'ChatGPT guide Tagalog',
    'AI for small business Philippines',
    'how to write better AI prompts',
    // Product-specific
    'AI Hero Kit',
    'Beegoo AI',
    'AI ebook instant download',
    'copy paste prompts ChatGPT',
    'AI workflow templates',
    'prompt vault',
    'AI playbook',
    'GCash digital product',
  ],
  alternates: {
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    url: SITE_URL,
    siteName: SITE_NAME,
    locale: 'en_PH',
    title: `${title} | ${SITE_NAME}`,
    description,
    images: [
      {
        url: '/images/og-cover.png',
        width: 1200,
        height: 630,
        alt: 'The AI Hero Kit — 164 prompts, 12 workflows, 3 PDFs. ₱499 instant download.',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    site: '@beegooai',
    creator: '@beegooai',
    title: `${title} | ${SITE_NAME}`,
    description,
    images: ['/images/og-cover.png'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-snippet': -1,
      'max-image-preview': 'large',
      'max-video-preview': -1,
    },
  },
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION ?? '',
  },
}

export const viewport: Viewport = {
  colorScheme: 'light',
  themeColor: '#F4F6F0',
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`${instrumentSans.variable} ${instrumentSerif.variable} bg-background`}>
      <body className="min-h-screen bg-background font-sans text-foreground antialiased">
        {children}
        <VisitorTracker />
        {process.env.NODE_ENV === 'production' && <Analytics />}
        {process.env.NODE_ENV === 'production' && process.env.NEXT_PUBLIC_GA_ID && (
          <GoogleAnalytics id={process.env.NEXT_PUBLIC_GA_ID} />
        )}
        {process.env.NODE_ENV === 'production' && (
          <MetaPixel id="3067939633389947" />
        )}
      </body>
    </html>
  )
}
