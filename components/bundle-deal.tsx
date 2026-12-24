'use client'

import Image from 'next/image'
import Link from 'next/link'
import { Check, LockKeyhole, Zap } from 'lucide-react'
import { motion, type Transition } from 'framer-motion'
import { FiveBars } from '@/components/five-bars'
import { FloatingParticles, MagneticWrap, PulseGlow, Reveal, ScaleIn, SlideIn, StaggerItem, StaggerReveal } from '@/components/motion'
import { BUNDLE, EBOOKS, formatPeso } from '@/lib/catalog'
import { CheckoutButton } from '@/components/checkout-button'

const EASE: [number, number, number, number] = [0.21, 0.47, 0.32, 0.98]
const PAYMENT_METHODS = ['GCash', 'Maya', 'QR Ph', 'Card']
const saving = BUNDLE.compareAtPrice - BUNDLE.price
const savingPct = Math.round((saving / BUNDLE.compareAtPrice) * 100)

export function BundleDeal({ wasCancelled = false }: { wasCancelled?: boolean }) {
  return (
    <section
      id="get-the-kit"
      className="relative overflow-hidden border-b border-paper/10 bg-ink py-20 text-paper md:py-28"
    >
      <PulseGlow className="left-[-5%] top-[10%] h-[600px] w-[600px] bg-primary/15" />
      <PulseGlow className="right-[-5%] bottom-[5%] h-[400px] w-[400px] bg-coral/10" />
      <FloatingParticles count={20} className="text-sage" />

      <div className="wrap relative">
        <div className="grid gap-12 lg:grid-cols-[1fr_0.96fr] lg:items-start lg:gap-14 xl:gap-20">

          {/* Left — pitch */}
          <SlideIn from="left">
            <div>
              <div className="flex items-center gap-3">
                <FiveBars onDark />
                <p className="eyebrow text-sage">Best value</p>
              </div>
              <h2 className="mt-5 text-balance font-serif text-[clamp(2.35rem,5.6vw,4.5rem)] leading-[0.95] tracking-[-0.025em] text-paper">
                Get all five ebooks.{' '}
                <em className="italic text-sage">One price, forever yours.</em>
              </h2>
              <p className="mt-5 max-w-xl text-[1.0625rem] leading-relaxed text-sage/85">
                The complete AI Hero collection — every method, every prompt, every workflow — in one
                instant download. No subscription, no upsell, no 47-module course.
              </p>

              {/* Book stack preview */}
              <div className="mt-10 flex items-end gap-3">
                {EBOOKS.map((book, i) => (
                  <motion.div
                    key={book.id}
                    initial={{ opacity: 0, y: 20, rotate: 0 }}
                    whileInView={{ opacity: 1, y: 0, rotate: (i - 2) * 4 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.1 + i * 0.07, duration: 0.55, ease: EASE } satisfies Transition}
                    className="relative flex-1 max-w-[90px]"
                    style={{ zIndex: i }}
                  >
                    <Image
                      src={book.cover}
                      alt={book.name}
                      width={900}
                      height={1273}
                      sizes="90px"
                      className="h-auto w-full rounded-[3px] shadow-[0_12px_28px_-8px_rgba(0,0,0,0.6)]"
                    />
                    <span className="absolute -bottom-5 left-0 right-0 text-center font-serif text-[0.6rem] italic text-sage/60">
                      {book.index}
                    </span>
                  </motion.div>
                ))}
              </div>

              {/* What's included list */}
              <ul className="mt-10 flex flex-col gap-2.5">
                {EBOOKS.map((book) => (
                  <li key={book.id} className="flex items-center gap-3 text-[0.9rem] text-sage/90">
                    <span className="inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-sage/15 text-sage">
                      <Check className="size-3" strokeWidth={2.5} aria-hidden />
                    </span>
                    <span>
                      <span className="font-semibold text-paper">{book.name}</span>
                      {' '}— {book.pages} pages · {book.prompts} prompts
                    </span>
                  </li>
                ))}
              </ul>

              <div className="mt-6 flex flex-wrap gap-3 text-xs text-sage/60">
                <span>{BUNDLE.totalPages} pages total</span>
                <span aria-hidden>·</span>
                <span>{BUNDLE.totalPrompts} prompts total</span>
                <span aria-hidden>·</span>
                <span>5 PDFs, instant download</span>
              </div>
            </div>
          </SlideIn>

          {/* Right — pricing card */}
          <SlideIn from="right" delay={0.1}>
            <div>
              {wasCancelled && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  role="status"
                  className="mb-5 rounded-2xl border border-sage/25 bg-forest-soft/70 px-4 py-3.5 text-sm leading-relaxed text-sage"
                >
                  Checkout was cancelled — you have not been charged. Ready when you are.
                </motion.div>
              )}

              <ScaleIn>
                <div className="rounded-[2rem] bg-paper p-6 text-ink shadow-[0_40px_90px_-38px_rgba(0,0,0,0.85)] sm:p-8 lg:p-9">
                  {/* Header */}
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="eyebrow text-muted-foreground">Complete bundle</p>
                    <motion.span
                      initial={{ opacity: 0, scale: 0.8 }}
                      whileInView={{ opacity: 1, scale: 1 }}
                      viewport={{ once: true }}
                      transition={{ delay: 0.3, type: 'spring', bounce: 0.4 }}
                      className="inline-flex items-center gap-1.5 rounded-full bg-coral/15 px-3 py-1 text-xs font-semibold text-ink"
                    >
                      <Zap className="size-3" aria-hidden />
                      Save {savingPct}% — {formatPeso(saving)} off
                    </motion.span>
                  </div>

                  <h3 className="mt-4 font-serif text-[2rem] leading-[1.05] tracking-[-0.02em] text-ink sm:text-[2.4rem]">
                    {BUNDLE.name}
                  </h3>

                  {/* Price */}
                  <div className="mt-5 flex flex-wrap items-end gap-x-3 gap-y-2">
                    <span className="font-serif text-[3.8rem] leading-[0.85] tracking-[-0.03em] text-ink">
                      {formatPeso(BUNDLE.price)}
                    </span>
                    <div className="flex flex-col pb-1.5">
                      <span className="text-sm text-muted-foreground line-through decoration-coral decoration-2">
                        {formatPeso(BUNDLE.compareAtPrice)}
                      </span>
                      <span className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                        one-time · PHP
                      </span>
                    </div>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                    One payment. All five PDFs. Delivered the moment PayMongo confirms it.
                  </p>

                  {/* Includes */}
                  <StaggerReveal stagger={0.06} className="mt-6 flex flex-col gap-2.5 border-t border-ink/10 pt-6">
                    {EBOOKS.map((book) => (
                      <StaggerItem key={book.id}>
                        <li className="flex list-none gap-3 text-[0.9rem] leading-snug text-ink">
                          <span className="mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                            <Check className="size-3.5" strokeWidth={2.5} aria-hidden />
                          </span>
                          <span>
                            <span className="font-semibold">{book.name}</span>
                            <span className="text-muted-foreground"> — {book.pages} pages</span>
                          </span>
                        </li>
                      </StaggerItem>
                    ))}
                  </StaggerReveal>

                  {/* CTA */}
                  <div className="mt-7">
                    <MagneticWrap>
                      <CheckoutButton
                        label={`Get all 5 ebooks — ${formatPeso(BUNDLE.price)}`}
                        productId={BUNDLE.id}
                        variant="primary"
                        size="lg"
                        className="w-full"
                      />
                    </MagneticWrap>
                  </div>

                  <div className="mt-5 flex items-start gap-2.5 text-sm text-muted-foreground">
                    <LockKeyhole className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
                    <p>
                      Secure checkout via PayMongo. Pay with {PAYMENT_METHODS.slice(0, -1).join(', ')}, or {PAYMENT_METHODS[PAYMENT_METHODS.length - 1]}.
                    </p>
                  </div>

                  <StaggerReveal stagger={0.06} className="mt-4 flex flex-wrap gap-2">
                    {PAYMENT_METHODS.map((m) => (
                      <StaggerItem key={m}>
                        <span className="rounded-full border border-ink/10 bg-background px-3 py-1.5 text-xs font-medium text-ink">{m}</span>
                      </StaggerItem>
                    ))}
                  </StaggerReveal>

                  <p className="mt-6 border-t border-ink/10 pt-5 text-xs leading-relaxed text-muted-foreground">
                    Digital download. All sales are final once files are accessed. By purchasing you agree to our{' '}
                    <Link href="/terms" className="font-medium text-ink underline underline-offset-2 hover:text-primary">Terms</Link>{' '}
                    and{' '}
                    <Link href="/privacy" className="font-medium text-ink underline underline-offset-2 hover:text-primary">Privacy Policy</Link>.
                  </p>
                </div>
              </ScaleIn>
            </div>
          </SlideIn>
        </div>
      </div>
    </section>
  )
}
