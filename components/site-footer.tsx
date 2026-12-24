import Link from 'next/link'
import { Logo } from '@/components/logo'
import { PRODUCT } from '@/lib/product'

const KIT_LINKS = [
  { href: '#rewrite', label: 'The shift' },
  { href: '#preview', label: 'Look inside' },
  { href: '#inside', label: 'What’s inside' },
  { href: '#kit', label: 'The three PDFs' },
  { href: '#get-the-kit', label: 'Get the kit' },
]

export function SiteFooter() {
  return (
    <footer className="site-footer bg-ink text-paper">
      <div className="wrap pb-28 pt-14 md:pb-12 md:pt-16">
        <div className="grid gap-10 md:grid-cols-[1.5fr_1fr_1fr] md:gap-8">
          <div>
            <Logo inverse />
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-sage/80">
              Practical field guides for people who would rather ship good work than sound clever.
              Written and published by Beegoo AI.
            </p>
            <a
              href={`mailto:${PRODUCT.supportEmail}`}
              className="mt-4 inline-block text-sm font-medium text-paper underline underline-offset-4 transition-colors hover:text-sage"
            >
              {PRODUCT.supportEmail}
            </a>
          </div>

          <div>
            <p className="eyebrow text-sage">The kit</p>
            <ul className="mt-4 flex flex-col gap-3">
              {KIT_LINKS.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className="text-sm text-paper/80 transition-colors hover:text-paper"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
              <li>
                <a
                  href="/downloads/ai-hero-sample.pdf"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-paper/80 transition-colors hover:text-paper"
                >
                  Free 10-page sample
                </a>
              </li>
            </ul>
          </div>

          <div>
            <p className="eyebrow text-sage">Small print</p>
            <ul className="mt-4 flex flex-col gap-3">
              <li>
                <Link href="/privacy" className="text-sm text-paper/80 transition-colors hover:text-paper">
                  Privacy policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="text-sm text-paper/80 transition-colors hover:text-paper">
                  Terms of use
                </Link>
              </li>
              <li>
                <Link href="/terms#refunds" className="text-sm text-paper/80 transition-colors hover:text-paper">
                  Refund policy
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-2 border-t border-sage/15 pt-6 text-xs text-sage/65 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Beegoo AI. All rights reserved.</p>
          <p>Payments secured by PayMongo · Prices in PHP</p>
        </div>
      </div>
    </footer>
  )
}
