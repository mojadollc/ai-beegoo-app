'use client'

import { useState } from 'react'
import { ArrowUpRight, Menu, X, GraduationCap } from 'lucide-react'
import { CheckoutButton } from '@/components/checkout-button'
import { CheckoutModal } from '@/components/checkout-modal'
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

type Props = {
  bundle: StorefrontBundle | null
  masterclassPrice?: number
}

export function SiteHeader({ bundle, masterclassPrice }: Props) {
  const [open, setOpen] = useState(false)
  const [mcModalOpen, setMcModalOpen] = useState(false)
  const bundleLabel = bundle ? `Get the bundle · ${formatPeso(bundle.price)}` : 'Get the bundle'
  const mcPrice = masterclassPrice ?? 699

  return (
    <>
      <header
        className="sticky top-0 z-50 border-b border-ink/10 bg-paper/90 backdrop-blur-md supports-[backdrop-filter]:bg-paper/80"
        onKeyDown={(e) => { if (e.key === 'Escape') setOpen(false) }}
      >
        <div className="wrap flex h-[4.5rem] items-center justify-between gap-4">
          <Logo className="shrink-0" />

          {/* Desktop nav */}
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
            <button
              type="button"
              onClick={() => setMcModalOpen(true)}
              className="flex items-center gap-1.5 text-sm font-medium text-primary transition-colors hover:text-primary/80"
            >
              <GraduationCap className="size-4" aria-hidden />
              Masterclass
            </button>
          </nav>

          {/* Desktop CTAs */}
          <div className="flex items-center gap-2.5">
            {/* Masterclass button — desktop */}
            <button
              type="button"
              onClick={() => setMcModalOpen(true)}
              className="hidden items-center gap-1.5 rounded-full border border-primary/30 bg-primary/8 px-4 py-2 text-[0.8125rem] font-semibold text-primary transition-colors hover:bg-primary/15 lg:inline-flex"
            >
              <GraduationCap className="size-3.5" aria-hidden />
              Enroll · ₱{mcPrice.toLocaleString('en-PH')}
            </button>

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
              onClick={() => setOpen((v) => !v)}
              className="inline-flex size-11 items-center justify-center rounded-full border border-ink/15 text-ink transition-colors hover:bg-ink/5 lg:hidden"
            >
              {open ? <X aria-hidden className="size-5" /> : <Menu aria-hidden className="size-5" />}
            </button>
          </div>
        </div>

        {/* Mobile nav */}
        {open && (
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
                  <ArrowUpRight aria-hidden className="size-5 text-primary" />
                </a>
              ))}

              {/* Masterclass mobile nav entry */}
              <button
                type="button"
                onClick={() => { setOpen(false); setMcModalOpen(true) }}
                className="flex w-full items-center justify-between border-b border-ink/10 py-4 font-serif text-2xl leading-none text-primary last:border-b-0"
              >
                <span className="flex items-center gap-3">
                  <GraduationCap className="size-6" aria-hidden />
                  Masterclass
                </span>
                <span className="text-sm font-sans font-semibold text-primary">
                  ₱{mcPrice.toLocaleString('en-PH')}
                </span>
              </button>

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

              {/* Masterclass enroll button in mobile menu */}
              <div className="pt-3 pb-1">
                <button
                  type="button"
                  onClick={() => { setOpen(false); setMcModalOpen(true) }}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-primary/30 bg-primary/8 px-5 py-3 text-sm font-semibold text-primary transition-colors hover:bg-primary/15"
                >
                  <GraduationCap className="size-4" aria-hidden />
                  Enroll in Masterclass · ₱{mcPrice.toLocaleString('en-PH')}
                </button>
              </div>
            </nav>
          </div>
        )}
      </header>

      {/* Masterclass enrollment modal — pick a class */}
      <MasterclassPickerModal
        open={mcModalOpen}
        onClose={() => setMcModalOpen(false)}
        price={mcPrice}
      />
    </>
  )
}

// ─── Masterclass picker modal ─────────────────────────────────────────────────

import { motion, AnimatePresence, type Transition } from 'framer-motion'
import { MASTERCLASSES } from '@/lib/masterclass-data'

const EASE: [number, number, number, number] = [0.21, 0.47, 0.32, 0.98]

function MasterclassPickerModal({ open, onClose, price }: { open: boolean; onClose: () => void; price: number }) {
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [enrollOpen, setEnrollOpen] = useState(false)

  function handlePick(id: string) {
    setSelectedId(id)
    onClose()
    setEnrollOpen(true)
  }

  const selected = MASTERCLASSES.find((c) => c.id === selectedId)

  return (
    <>
      <AnimatePresence>
        {open && (
          <>
            <motion.div
              key="mc-backdrop"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="fixed inset-0 z-[60] bg-ink/70 backdrop-blur-md"
              onClick={onClose}
              aria-hidden
            />
            <motion.div
              key="mc-modal"
              initial={{ opacity: 0, y: '100%' }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: '100%' }}
              transition={{ duration: 0.38, ease: EASE } satisfies Transition}
              role="dialog"
              aria-modal="true"
              aria-label="Choose a masterclass"
              className="fixed inset-x-0 bottom-0 z-[61] flex flex-col sm:inset-0 sm:items-center sm:justify-center sm:p-4"
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.97 }}
                transition={{ duration: 0.3, delay: 0.05, ease: EASE } satisfies Transition}
                className="relative w-full sm:max-w-lg flex flex-col bg-paper rounded-t-[2rem] sm:rounded-[2rem] shadow-[0_-24px_80px_-16px_rgba(16,36,29,0.5)] sm:shadow-[0_32px_80px_-24px_rgba(16,36,29,0.5)] max-h-[92dvh] sm:max-h-[85vh]"
              >
                {/* Drag handle */}
                <div className="flex justify-center pt-3 pb-1 sm:hidden" aria-hidden>
                  <div className="w-10 h-1 rounded-full bg-ink/15" />
                </div>

                {/* Header */}
                <div className="flex items-start justify-between gap-3 px-6 pt-4 pb-4 border-b border-ink/8 shrink-0">
                  <div>
                    <p className="text-[0.62rem] font-bold uppercase tracking-[0.14em] text-primary mb-1">
                      🎓 AI Prompt Masterclass
                    </p>
                    <h2 className="font-serif text-[1.25rem] leading-tight text-ink">
                      Choose Your Class
                    </h2>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      One-time enrollment · ₱{price.toLocaleString('en-PH')} per class
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={onClose}
                    className="mt-0.5 inline-flex size-9 shrink-0 items-center justify-center rounded-full border border-ink/15 text-muted-foreground hover:bg-ink/5 hover:text-ink transition-colors"
                    aria-label="Close"
                  >
                    <X className="size-4" aria-hidden />
                  </button>
                </div>

                {/* Class list */}
                <div className="overflow-y-auto overscroll-contain flex-1 px-4 py-4 space-y-2">
                  {MASTERCLASSES.map((cls) => (
                    <button
                      key={cls.id}
                      type="button"
                      onClick={() => handlePick(cls.id)}
                      className="w-full flex items-center gap-4 rounded-2xl border border-ink/10 bg-secondary/30 px-4 py-3.5 text-left transition-all hover:border-primary/30 hover:bg-primary/5 hover:shadow-sm group"
                    >
                      <span className="text-2xl shrink-0">{cls.emoji}</span>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-ink leading-tight">{cls.title}</p>
                        <p className="text-xs text-muted-foreground mt-0.5 truncate">{cls.tagline}</p>
                      </div>
                      <div className="shrink-0 flex items-center gap-1.5">
                        <span className="text-xs font-semibold text-primary">₱{price.toLocaleString('en-PH')}</span>
                        <ArrowUpRight className="size-3.5 text-primary opacity-0 group-hover:opacity-100 transition-opacity" aria-hidden />
                      </div>
                    </button>
                  ))}
                </div>

                <div className="px-6 py-4 border-t border-ink/8 shrink-0">
                  <p className="text-center text-xs text-muted-foreground">
                    Step-by-step lessons · Prompt builder · Copy & use on any AI tool
                  </p>
                </div>
              </motion.div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Checkout modal for the selected class */}
      {selected && (
        <CheckoutModal
          open={enrollOpen}
          onClose={() => setEnrollOpen(false)}
          productId={`mc-${selected.id}`}
          productName={`${selected.title} Masterclass`}
          productPrice={price}
          checkoutEndpoint="/api/masterclass/enroll"
          extraPayload={{ classId: selected.id }}
          successRedirect={`/masterclass/${selected.id}`}
        />
      )}
    </>
  )
}
