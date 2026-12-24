import { BundleSection } from '@/components/bundle-section'
import { FaqSection } from '@/components/faq-section'
import { FinalCta } from '@/components/final-cta'
import { Hero } from '@/components/hero'
import { LookInside } from '@/components/look-inside'
import { MasteryPath } from '@/components/mastery-path'
import { MobileCta } from '@/components/mobile-cta'
import { PricingSection } from '@/components/pricing-section'
import { PromptRewrite } from '@/components/prompt-rewrite'
import { SiteFooter } from '@/components/site-footer'
import { SiteHeader } from '@/components/site-header'
import { FAQS } from '@/lib/content'
import { PRODUCT } from '@/lib/product'

type HomePageProps = {
  searchParams: Promise<{ checkout?: string | string[] }>
}

export default async function HomePage({ searchParams }: HomePageProps) {
  const params = await searchParams
  const wasCancelled = params.checkout === 'cancelled'

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Product',
        name: PRODUCT.name,
        description:
          'A practical 3-PDF kit for going from AI beginner to power user: 104 pages, 164 copy-ready prompts, and 12 workflows.',
        image: `${PRODUCT.siteUrl}/images/og-cover.png`,
        brand: { '@type': 'Brand', name: 'Beegoo AI' },
        offers: {
          '@type': 'Offer',
          url: `${PRODUCT.siteUrl}/#get-the-kit`,
          price: PRODUCT.price,
          priceCurrency: PRODUCT.currency,
          availability: 'https://schema.org/InStock',
        },
      },
      {
        '@type': 'FAQPage',
        mainEntity: FAQS.map((faq) => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: { '@type': 'Answer', text: faq.answer },
        })),
      },
    ],
  }

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-paper"
      >
        Skip to content
      </a>

      <SiteHeader />

      <main id="main">
        <Hero />
        <PromptRewrite />
        <LookInside />
        <MasteryPath />
        <BundleSection />
        <PricingSection wasCancelled={wasCancelled} />
        <FaqSection />
        <FinalCta />
      </main>

      <SiteFooter />
      <MobileCta />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />
    </>
  )
}
