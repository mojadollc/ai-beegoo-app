'use client'

import { useState } from 'react'
import { ArrowUpRight, Menu, X } from 'lucide-react'
import { CheckoutButton } from '@/components/checkout-button'
import { Logo } from '@/components/logo'
import { formatPeso } from '@/lib/storefront-types'
import type { StorefrontBundle } from '@/lib/storefront-types'

const NAV = [
  { href: '#catalog', label: 'Ebooks' },
  { href: '#preview', label: 'Look inside' },
  { href: '#inside', label: "What's inside" },
  { href: '#get-the-kit', label: 'Bundle' },
  { href: '#faq', label: 'FAQ' },
]

export function SiteHeader({ bundle }: { bundle: StorefrontBundle | null }) {
  const [open, setOpen] = useState(false)
  const bundleLabel = bundle ? `Get the bundle · ${formatPeso(bundle.price)}` : 'Get the bundle'

  return (
    <header
      className="sticky top-0 z-50 border-b border-ink/10 bg-paper/90 backdrop-blur-md supports-[backdrop-filter]:bg-paper/80"
      onKeyDown={(event) => {
        if (event.key === 'Escape') setOpen(false)
      }}
    >
      <div className="wrap flex h-[4.5rem] items-center justify-between gap-4">
        <Logo className="shrink-0" />

        <nav aria-label="Primary" className="hidden items-center gap-7 lg:flex">
          {NAV.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-ink"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2.5">
          <div className="hidden sm:block">
            {bundle && (
              <CheckoutButton
                label={bundleLabel}
                productId={bundle.id}
                variant="header"
                className="w-auto"
              />
            )}
          </div>
          <button
            type="button"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setOpen((value) => !value)}
            className="inline-flex size-11 items-center justify-center rounded-full border border-ink/15 text-ink transition-colors hover:bg-ink/5 lg:hidden"
          >
            {open ? <X aria-hidden="true" className="size-5" /> : <Menu aria-hidden="true" className="size-5" />}
          </button>
        </div>
      </div>

      {open ? (
        <div id="mobile-nav" className="border-t border-ink/10 bg-paper shadow-[0_24px_40px_-24px_rgba(16,36,29,0.35)] lg:hidden">
          <nav aria-label="Mobile" className="wrap py-3">
            {NAV.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="flex items-center justify-between border-b border-ink/10 py-4 font-serif text-2xl leading-none text-ink last:border-b-0"
              >
                {item.label}
                <ArrowUpRight aria-hidden="true" className="size-5 text-primary" />
              </a>
            ))}
            <div className="pt-4 sm:hidden">
              {bundle && (
                <CheckoutButton
                  label={bundleLabel}
                  productId={bundle.id}
                  variant="primary"
                  className="w-full"
                />
              )}
            </div>
          </nav>
        </div>
      ) : null}
    </header>
  )
}
