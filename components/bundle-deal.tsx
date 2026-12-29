'use client'

import Image from 'next/image'
import Link from 'next/link'
import { Check, LockKeyhole, Zap } from 'lucide-react'
import { motion, type Transition } from 'framer-motion'
import { FiveBars } from '@/components/five-bars'
import { FloatingParticles, MagneticWrap, PulseGlow, ScaleIn, SlideIn, StaggerItem, StaggerReveal } from '@/components/motion'
import { formatPeso } from '@/lib/storefront-types'
import { CheckoutButton } from '@/components/checkout-button'
import type { StorefrontBundle } from '@/lib/storefront-types'

const EASE: [number, number, number, number] = [0.21, 0.47, 0.32, 0.98]
const PAYMENT_METHODS = ['GCash', 'Maya', 'QR Ph', 'Card']

export function BundleDeal({ bundle, wasCancelled = false }: { bundle: StorefrontBundle; wasCancelled?: boolean }) {
  const saving = bundle.compareAtPrice - bundle.price
  const savingPct = bundle.compareAtPrice > 0 ? Math.round((saving / bundle.compareAtPrice) * 100) : 0

  return (
    <section id="get-the-kit" className="relative overflow-hidden border-b border-paper/10 bg-ink py-20 text-paper md:py-28">
      <PulseGlow className="left-[-8%] top-[5%] h-[560px] w-[560px] bg-primary/12" />
      <PulseGlow className="right-[-6%] bottom-[0%] h-[420px] w-[420px] bg-coral/8" />
      <FloatingParticles count={18} className="text-sage" />

      <div className="wrap relative">
        <div className="grid gap-14 lg:grid-cols-[1fr_0.9fr] lg:items-start xl:gap-20">

          {/* Left */}
          <SlideIn from="left">
            <div>
              <div className="flex items-center gap-3">
                <FiveBars onDark />
                <p className="eyebrow text-sage">Pinakamahusay na halaga</p>
              </div>
              <h2 className="mt-5 text-balance font-serif text-[clamp(2.35rem,5.4vw,4.2rem)] leading-[0.95] tracking-[-0.025em] text-paper">
                {bundle.name}.{' '}
                <em className="italic text-sage">Isang presyo, sa iyo na habang buhay.</em>
              </h2>
              <p className="mt-5 max-w-lg text-[1.0625rem] leading-relaxed text-sage/80">
                {bundle.description}
              </p>

              {/* Book fan */}
              {bundle.products.length > 0 && (
                <div className="mt-10 flex items-end gap-2">
                  {bundle.products.map((book, i) => (
                    <motion.div
                      key={book.id}
                      initial={{ opacity: 0, y: 24 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: 0.08 + i * 0.07, duration: 0.55, ease: EASE } satisfies Transition}
                      className="relative flex-1 max-w-[80px]"
                      style={{ zIndex: i }}
                    >
                      <div className="overflow-hidden rounded-[3px] shadow-[0_16px_32px_-8px_rgba(0,0,0,0.55)]"
                        style={{ transform: `rotate(${(i - Math.floor(bundle.products.length / 2)) * 3.5}deg)` }}>
                        <Image src={book.cover} alt={book.name} width={900} height={1273} sizes="80px" className="h-auto w-full" />
                      </div>
                      <p className="mt-2 text-center font-serif text-[0.58rem] italic text-sage/50">{book.index}</p>
                    </motion.div>
                  ))}
                </div>
              )}

              {/* Included list */}
              <ul className="mt-8 flex flex-col gap-3">
                {bundle.products.map((book, i) => (
                  <motion.li
                    key={book.id}
                    initial={{ opacity: 0, x: -16 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.15 + i * 0.06, duration: 0.45, ease: EASE } satisfies Transition}
                    className="flex items-start gap-3"
                  >
                    <span className="mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-sage/15">
                      <Check className="size-3 text-sage" strokeWidth={2.5} aria-hidden />
                    </span>
                    <span className="text-[0.9rem] leading-snug">
                      <span className="font-semibold text-paper">{book.name}</span>
                      {book.pages > 0 && <span className="text-sage/65"> — {book.pages} pages{book.prompts > 0 ? ` · ${book.prompts} prompts` : ''}</span>}
                    </span>
                  </motion.li>
                ))}
              </ul>

              <div className="mt-6 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-sage/50">
                {bundle.totalPages > 0 && <span>{bundle.totalPages} pages total</span>}
                {bundle.totalPages > 0 && bundle.totalPrompts > 0 && <span aria-hidden>·</span>}
                {bundle.totalPrompts > 0 && <span>{bundle.totalPrompts} prompts total</span>}
                <span aria-hidden>·</span>
                <span>{bundle.products.length} PDFs · instant download</span>
              </div>
            </div>
          </SlideIn>

          {/* Right: pricing card */}
          <SlideIn from="right" delay={0.1}>
            <div>
              {wasCancelled && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  role="status"
                  className="mb-5 rounded-2xl border border-sage/20 bg-white/5 px-4 py-3.5 text-sm leading-relaxed text-sage"
                >
                  Ang checkout ay na-cancel — hindi ka na-charge. Handa na kami kapag handa ka na.
                </motion.div>
              )}

              <ScaleIn>
                <div className="rounded-[2rem] bg-paper p-7 text-ink shadow-[0_48px_96px_-40px_rgba(0,0,0,0.9)] sm:p-8 lg:p-9">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="eyebrow text-muted-foreground">Kumpletong bundle</p>
                    {saving > 0 && (
                      <motion.span
                        initial={{ opacity: 0, scale: 0.8 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.35, type: 'spring', bounce: 0.4 }}
                        className="inline-flex items-center gap-1.5 rounded-full bg-coral/12 px-3 py-1 text-xs font-semibold text-coral"
                      >
                        <Zap className="size-3" aria-hidden />
                        Makatipid ng {savingPct}% · {formatPeso(saving)} off
                      </motion.span>
                    )}
                  </div>

                  <h3 className="mt-4 font-serif text-[1.9rem] leading-[1.05] tracking-[-0.02em] text-ink sm:text-[2.2rem]">
                    {bundle.name}
                  </h3>

                  <div className="mt-5 flex flex-wrap items-end gap-x-3 gap-y-1">
                    <span className="font-serif text-[3.6rem] leading-[0.85] tracking-[-0.03em] text-ink">
                      {formatPeso(bundle.price)}
                    </span>
                    {bundle.compareAtPrice > bundle.price && (
                      <div className="flex flex-col pb-1.5 gap-0.5">
                        <span className="text-sm text-muted-foreground line-through decoration-coral/60 decoration-2">
                          {formatPeso(bundle.compareAtPrice)}
                        </span>
                        <span className="text-[0.7rem] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                          one-time · {bundle.currency}
                        </span>
                      </div>
                    )}
                  </div>

                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                    Isang bayad. Lahat ng PDF. Maihahatid agad pagkatapos kumpirmahin ng PayMongo.
                  </p>

                  <StaggerReveal stagger={0.055} className="mt-6 flex flex-col gap-2 border-t border-ink/10 pt-5">
                    {bundle.products.map((book) => (
                      <StaggerItem key={book.id}>
                        <div className="flex gap-3 text-[0.88rem] leading-snug text-ink">
                          <span className="mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                            <Check className="size-3.5" strokeWidth={2.5} aria-hidden />
                          </span>
                          <span>
                            <span className="font-semibold">{book.name}</span>
                            {book.pages > 0 && <span className="text-muted-foreground"> — {book.pages} pages</span>}
                          </span>
                        </div>
                      </StaggerItem>
                    ))}
                  </StaggerReveal>

                  <div className="mt-6">
                    <MagneticWrap>
                      <CheckoutButton
                        label={`Kunin ang lahat — ${formatPeso(bundle.price)}`}
                        productId={bundle.id}
                        productName={bundle.name}
                        variant="primary"
                        size="lg"
                        className="w-full"
                      />
                    </MagneticWrap>
                  </div>

                  <div className="mt-4 flex items-start gap-2.5 text-sm text-muted-foreground">
                    <LockKeyhole className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
                    <p>Secure checkout via PayMongo. Bayad gamit ang {PAYMENT_METHODS.slice(0, -1).join(', ')}, o {PAYMENT_METHODS.at(-1)}.</p>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-2">
                    {PAYMENT_METHODS.map((m) => (
                      <span key={m} className="rounded-full border border-ink/10 bg-background px-3 py-1.5 text-xs font-medium text-ink">{m}</span>
                    ))}
                  </div>

                  <p className="mt-5 border-t border-ink/10 pt-4 text-xs leading-relaxed text-muted-foreground">
                    Digital download. Lahat ng benta ay pinal kapag na-access na ang mga file. Sa pagbili, sumasang-ayon ka sa aming{' '}
                    <Link href="/terms" className="font-medium text-ink underline underline-offset-2 hover:text-primary">Terms</Link>
                    {' '}at{' '}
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
