import Link from 'next/link'
import { Logo } from '@/components/logo'
import { Reveal, StaggerItem, StaggerReveal } from '@/components/motion'
import { BUNDLE } from '@/lib/catalog'

const NAV_LINKS = [
  { href: '#catalog', label: 'Browse ebooks' },
  { href: '#preview', label: 'Look inside' },
  { href: '#inside', label: "What's inside" },
  { href: '#get-the-kit', label: 'Get the bundle' },
  { href: '#faq', label: 'FAQ' },
]

const SUPPORT_EMAIL = 'hello@beegoo.app'

export function SiteFooter() {
  return (
    <footer className="site-footer bg-ink text-paper">
      <div className="wrap pb-28 pt-14 md:pb-12 md:pt-16">
        <Reveal className="grid gap-10 md:grid-cols-[1.5fr_1fr_1fr] md:gap-8">
          <div>
            <Logo inverse />
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-sage/80">
              Practical field guides for people who would rather ship good work than sound clever.
              Written and published by Beegoo AI.
            </p>
            <a
              href={`mailto:${SUPPORT_EMAIL}`}
              className="mt-4 inline-block text-sm font-medium text-paper underline underline-offset-4 transition-colors hover:text-sage"
            >
              {SUPPORT_EMAIL}
            </a>
          </div>

          <div>
            <p className="eyebrow text-sage">The collection</p>
            <StaggerReveal stagger={0.06} className="mt-4 flex flex-col gap-3">
              {NAV_LINKS.map((link) => (
                <StaggerItem key={link.href}>
                  <a href={link.href} className="text-sm text-paper/80 transition-colors hover:text-paper">
                    {link.label}
                  </a>
                </StaggerItem>
              ))}
              <StaggerItem>
                <a href="/downloads/ai-hero-sample.pdf" target="_blank" rel="noopener noreferrer" className="text-sm text-paper/80 transition-colors hover:text-paper">
                  Free 10-page sample
                </a>
              </StaggerItem>
            </StaggerReveal>
          </div>

          <div>
            <p className="eyebrow text-sage">Small print</p>
            <StaggerReveal stagger={0.06} className="mt-4 flex flex-col gap-3">
              {[
                { href: '/privacy', label: 'Privacy policy' },
                { href: '/terms', label: 'Terms of use' },
                { href: '/terms#refunds', label: 'Refund policy' },
              ].map((l) => (
                <StaggerItem key={l.href}>
                  <Link href={l.href} className="text-sm text-paper/80 transition-colors hover:text-paper">{l.label}</Link>
                </StaggerItem>
              ))}
            </StaggerReveal>
          </div>
        </Reveal>

        <div className="mt-12 flex flex-col gap-2 border-t border-sage/15 pt-6 text-xs text-sage/65 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Beegoo AI. All rights reserved.</p>
          <p>Payments secured by PayMongo · Prices in PHP</p>
        </div>
      </div>
    </footer>
  )
}
