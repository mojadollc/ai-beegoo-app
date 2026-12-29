import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Instrument_Sans, Instrument_Serif } from 'next/font/google'
import { PRODUCT } from '@/lib/product'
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

const title = 'The AI Hero Kit — From Beginner to AI Power User'
const description =
  'A practical 3-PDF playbook for going from AI beginner to power user: 104 pages, 164 copy-ready prompts, and 12 workflows. ₱499, instant download.'

export const metadata: Metadata = {
  metadataBase: new URL(PRODUCT.siteUrl),
  title: {
    default: `${title} | Beegoo AI`,
    template: '%s | Beegoo AI',
  },
  description,
  applicationName: 'Beegoo AI',
  authors: [{ name: 'Beegoo AI' }],
  creator: 'Beegoo AI',
  keywords: [
    'AI prompts',
    'prompt engineering for beginners',
    'AI workflow',
    'AI e-book',
    'ChatGPT prompts',
    'AI for work',
    'Beegoo AI',
  ],
  alternates: {
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    url: '/',
    siteName: 'Beegoo AI',
    title: `${title} | Beegoo AI`,
    description,
    images: [
      {
        url: '/images/og-cover.png',
        width: 1200,
        height: 630,
        alt: 'The AI Hero Kit — from beginner to AI hero. 3 PDFs, ₱499.',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: `${title} | Beegoo AI`,
    description,
    images: ['/images/og-cover.png'],
  },
  robots: {
    index: true,
    follow: true,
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
      </body>
    </html>
  )
}
