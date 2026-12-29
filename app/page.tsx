import { BundleDeal } from '@/components/bundle-deal'
import { CatalogSection } from '@/components/catalog-section'
import { FaqSection } from '@/components/faq-section'
import { FinalCta } from '@/components/final-cta'
import { Hero } from '@/components/hero'
import { LookInside } from '@/components/look-inside'
import { MasteryPath } from '@/components/mastery-path'
import { MobileCta } from '@/components/mobile-cta'
import { PromptRewrite } from '@/components/prompt-rewrite'
import { RecentBuyerToast } from '@/components/recent-buyer-toast'
import { SiteFooter } from '@/components/site-footer'
import { SiteHeader } from '@/components/site-header'
import { TestimonialsSection } from '@/components/testimonials-section'
import { FAQS } from '@/lib/content'
import { BUNDLE, EBOOKS } from '@/lib/catalog'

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
        '@type': 'ItemList',
        name: 'Beegoo AI Ebook Collection',
        itemListElement: EBOOKS.map((book, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          item: {
            '@type': 'Product',
            name: book.name,
            description: book.description,
            image: `https://ai-prompt.beegoo.app${book.cover}`,
            brand: { '@type': 'Brand', name: 'Beegoo AI' },
            offers: {
              '@type': 'Offer',
              url: `https://ai-prompt.beegoo.app/#catalog`,
              price: book.price,
              priceCurrency: book.currency,
              availability: 'https://schema.org/InStock',
            },
          },
        })),
      },
      {
        '@type': 'Product',
        name: BUNDLE.name,
        description: BUNDLE.description,
        brand: { '@type': 'Brand', name: 'Beegoo AI' },
        offers: {
          '@type': 'Offer',
          url: `https://ai-prompt.beegoo.app/#get-the-kit`,
          price: BUNDLE.price,
          priceCurrency: BUNDLE.currency,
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
        <CatalogSection />
        <LookInside />
        <MasteryPath />
        <BundleDeal wasCancelled={wasCancelled} />
        <TestimonialsSection />
        <FaqSection />
        <FinalCta />
      </main>

      <SiteFooter />
      <MobileCta />
      <RecentBuyerToast />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />
    </>
  )
}
