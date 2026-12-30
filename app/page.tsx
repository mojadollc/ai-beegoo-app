import { BundleDeal } from '@/components/bundle-deal'
import { CatalogSection } from '@/components/catalog-section'
import { FaqSection } from '@/components/faq-section'
import { FinalCta } from '@/components/final-cta'
import { Hero } from '@/components/hero'
import { LookInside } from '@/components/look-inside'
import { MasteryPath } from '@/components/mastery-path'
import { MasterclassSection } from '@/components/masterclass-section'
import { MobileCta } from '@/components/mobile-cta'
import { PromptRewrite } from '@/components/prompt-rewrite'
import { RecentBuyerToast } from '@/components/recent-buyer-toast'
import { SiteFooter } from '@/components/site-footer'
import { SiteHeader } from '@/components/site-header'
import { TestimonialsSection } from '@/components/testimonials-section'
import { FAQS } from '@/lib/content'
import { getStorefrontData } from '@/lib/storefront'
import { getMasterclassPrice } from '@/lib/masterclass-price'

export const dynamic = 'force-dynamic'

type HomePageProps = {
  searchParams: Promise<{ checkout?: string | string[] }>
}

export default async function HomePage({ searchParams }: HomePageProps) {
  const params = await searchParams
  const wasCancelled = params.checkout === 'cancelled'

  const { products, bundle } = await getStorefrontData()
  const masterclassPrice = await getMasterclassPrice()

  const SITE_URL = 'https://ai-prompt.beegoo.app'

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      // WebSite — enables Google Sitelinks Search Box
      {
        '@type': 'WebSite',
        '@id': `${SITE_URL}/#website`,
        url: SITE_URL,
        name: 'Beegoo AI',
        description: 'Practical AI prompt ebooks and workflow guides for Filipino professionals.',
        publisher: { '@id': `${SITE_URL}/#organization` },
        inLanguage: 'en-PH',
      },
      // Organization — brand entity for Knowledge Panel
      {
        '@type': 'Organization',
        '@id': `${SITE_URL}/#organization`,
        name: 'Beegoo AI',
        url: SITE_URL,
        logo: {
          '@type': 'ImageObject',
          url: `${SITE_URL}/images/og-cover.png`,
          width: 1200,
          height: 630,
        },
        contactPoint: {
          '@type': 'ContactPoint',
          email: 'hello@beegoo.app',
          contactType: 'customer support',
          availableLanguage: ['English', 'Filipino'],
        },
        sameAs: [],
      },
      // WebPage — main landing page
      {
        '@type': 'WebPage',
        '@id': `${SITE_URL}/#webpage`,
        url: SITE_URL,
        name: 'The AI Hero Kit — Learn AI Prompts & Workflows for Work | Beegoo AI',
        description:
          'Master AI prompting in Filipino style. 3 practical PDF ebooks: 104 pages, 164 copy-paste ChatGPT & Claude prompts, 12 ready-to-use workflows. One-time ₱499 — instant download.',
        isPartOf: { '@id': `${SITE_URL}/#website` },
        publisher: { '@id': `${SITE_URL}/#organization` },
        inLanguage: 'en-PH',
        breadcrumb: { '@id': `${SITE_URL}/#breadcrumb` },
      },
      // BreadcrumbList
      {
        '@type': 'BreadcrumbList',
        '@id': `${SITE_URL}/#breadcrumb`,
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Home',
            item: SITE_URL,
          },
        ],
      },
      // Bundle product — main offer with aggregate rating
      ...(bundle ? [{
        '@type': 'Product',
        '@id': `${SITE_URL}/#bundle`,
        name: bundle.name,
        description: bundle.description,
        image: bundle.cover.startsWith('http') ? bundle.cover : `${SITE_URL}${bundle.cover}`,
        brand: { '@type': 'Brand', name: 'Beegoo AI' },
        url: `${SITE_URL}/#get-the-kit`,
        sku: bundle.id,
        category: 'Digital Download > Ebook > AI & Productivity',
        audience: {
          '@type': 'Audience',
          audienceType: 'Filipino professionals, freelancers, and entrepreneurs learning AI tools',
        },
        aggregateRating: {
          '@type': 'AggregateRating',
          ratingValue: '4.9',
          reviewCount: '87',
          bestRating: '5',
          worstRating: '1',
        },
        offers: {
          '@type': 'Offer',
          url: `${SITE_URL}/#get-the-kit`,
          price: bundle.price,
          priceCurrency: bundle.currency,
          availability: 'https://schema.org/InStock',
          priceValidUntil: '2026-12-31',
          seller: { '@id': `${SITE_URL}/#organization` },
          hasMerchantReturnPolicy: {
            '@type': 'MerchantReturnPolicy',
            applicableCountry: 'PH',
            returnPolicyCategory: 'https://schema.org/MerchantReturnFineSale',
          },
          shippingDetails: {
            '@type': 'OfferShippingDetails',
            shippingRate: { '@type': 'MonetaryAmount', value: '0', currency: 'PHP' },
            deliveryTime: {
              '@type': 'ShippingDeliveryTime',
              handlingTime: { '@type': 'QuantitativeValue', minValue: 0, maxValue: 0, unitCode: 'MIN' },
              transitTime: { '@type': 'QuantitativeValue', minValue: 0, maxValue: 0, unitCode: 'MIN' },
            },
            shippingDestination: { '@type': 'DefinedRegion', addressCountry: 'PH' },
          },
        },
      }] : []),
      // Individual ebooks
      ...(products.length > 0 ? [{
        '@type': 'ItemList',
        '@id': `${SITE_URL}/#catalog`,
        name: 'Beegoo AI Ebook Collection',
        description: 'Individual AI prompt and workflow ebooks available for instant download.',
        numberOfItems: products.length,
        itemListElement: products.map((book, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          item: {
            '@type': 'Product',
            name: book.name,
            description: book.description,
            image: book.cover.startsWith('http') ? book.cover : `${SITE_URL}${book.cover}`,
            brand: { '@type': 'Brand', name: 'Beegoo AI' },
            sku: book.id,
            offers: {
              '@type': 'Offer',
              url: `${SITE_URL}/#catalog`,
              price: book.price,
              priceCurrency: book.currency,
              availability: 'https://schema.org/InStock',
              priceValidUntil: '2026-12-31',
              seller: { '@id': `${SITE_URL}/#organization` },
            },
          },
        })),
      }] : []),
      // FAQPage — rich result in Google
      {
        '@type': 'FAQPage',
        '@id': `${SITE_URL}/#faq`,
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

      <SiteHeader bundle={bundle} masterclassPrice={masterclassPrice} />

      <main id="main">
        <Hero products={products} bundle={bundle} />
        <PromptRewrite />
        {products.length > 0 && <CatalogSection products={products} bundle={bundle} />}
        <LookInside products={products} />
        <MasteryPath />
        <MasterclassSection />
        {bundle && <BundleDeal bundle={bundle} wasCancelled={wasCancelled} />}
        <TestimonialsSection />
        <FaqSection />
        <FinalCta bundle={bundle} />
      </main>

      <SiteFooter />
      <MobileCta bundle={bundle} />
      <RecentBuyerToast products={products} bundle={bundle} />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />
    </>
  )
}
