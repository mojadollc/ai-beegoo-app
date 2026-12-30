import type { Metadata } from 'next'
import { cookies } from 'next/headers'
import Link from 'next/link'
import { ArrowLeft, ArrowUpRight } from 'lucide-react'
import { Logo } from '@/components/logo'
import { OrderStatus } from '@/components/order-status'
import { CHECKOUT_COOKIE_NAME } from '@/lib/checkout-cookie'
import { PRODUCT } from '@/lib/product'
import { Reveal, ScaleIn, StaggerItem, StaggerReveal } from '@/components/motion'
import { MasterclassThankYouRedirect } from '@/components/masterclass-thankyou-redirect'

export const metadata: Metadata = {
  title: 'Your AI Hero Kit',
  robots: { index: false, follow: false },
}

type ThankYouPageProps = {
  searchParams: Promise<{
    session_id?: string | string[]
    checkout_session_id?: string | string[]
  }>
}

const SESSION_PATTERN = /^cs_[A-Za-z0-9_-]{6,160}$/

function readSessionParam(value: string | string[] | undefined) {
  return typeof value === 'string' && SESSION_PATTERN.test(value) ? value : null
}

export default async function ThankYouPage({ searchParams }: ThankYouPageProps) {
  const [params, cookieStore] = await Promise.all([searchParams, cookies()])
  const cookieSessionId = cookieStore.get(CHECKOUT_COOKIE_NAME)?.value
  const sessionId =
    readSessionParam(params.session_id) ??
    readSessionParam(params.checkout_session_id) ??
    (cookieSessionId && SESSION_PATTERN.test(cookieSessionId) ? cookieSessionId : null)
  const isValidSession = Boolean(sessionId)

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="border-b border-ink/10">
        <div className="wrap flex h-[4.5rem] items-center justify-between gap-4">
          <Logo />
          <Link
            href="/#get-the-kit"
            className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-ink"
          >
            <ArrowLeft aria-hidden="true" className="size-4" />
            Back to the kit
          </Link>
        </div>
      </header>

      <main className="flex-1">
        <div className="wrap py-12 md:py-20">
          {isValidSession && sessionId ? (
            <ScaleIn>
              <MasterclassThankYouRedirect sessionId={sessionId} />
              <OrderStatus sessionId={sessionId} />
            </ScaleIn>
          ) : (
            <Reveal>
              <div className="mx-auto max-w-2xl">
              <p className="eyebrow text-primary">Order lookup</p>
              <h1 className="mt-5 text-balance font-serif text-[clamp(2.6rem,5.8vw,4.2rem)] leading-[0.94] tracking-[-0.025em] text-ink">
                We couldn’t find that checkout.
              </h1>
              <p className="mt-5 text-[1.0625rem] leading-relaxed text-muted-foreground">
                This page needs the checkout session from PayMongo. If you just completed a payment,
                reopen the link from your receipt email, or email us at{' '}
                <a
                  href={`mailto:${PRODUCT.supportEmail}`}
                  className="font-medium text-ink underline underline-offset-2 hover:text-primary"
                >
                  {PRODUCT.supportEmail}
                </a>{' '}
                and we will find your order.
              </p>
              <StaggerReveal stagger={0.08} className="mt-8 flex flex-wrap gap-3">
                <StaggerItem>
                  <Link
                    href="/#get-the-kit"
                    className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
                  >
                    Back to the kit
                    <ArrowUpRight aria-hidden="true" className="size-4" />
                  </Link>
                </StaggerItem>
                <StaggerItem>
                  <a
                    href="/downloads/ai-hero-sample.pdf"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-12 items-center justify-center rounded-full border border-ink/20 px-6 py-3 text-sm font-semibold text-ink transition-colors hover:bg-ink/5"
                  >
                    Read the free sample
                  </a>
                </StaggerItem>
              </StaggerReveal>
            </div>
          </Reveal>
          )}
        </div>
      </main>

      <footer className="border-t border-ink/10 py-6">
        <div className="wrap flex flex-col gap-2 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Beegoo AI. All rights reserved.</p>
          <div className="flex items-center gap-5">
            <Link href="/privacy" className="hover:text-ink">
              Privacy
            </Link>
            <Link href="/terms" className="hover:text-ink">
              Terms
            </Link>
            <a href={`mailto:${PRODUCT.supportEmail}`} className="hover:text-ink">
              {PRODUCT.supportEmail}
            </a>
          </div>
        </div>
      </footer>
    </div>
  )
}
