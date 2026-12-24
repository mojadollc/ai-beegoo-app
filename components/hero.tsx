'use client'

import Image from 'next/image'
import { BookOpen, ShieldCheck } from 'lucide-react'
import { motion, type Transition } from 'framer-motion'
import { CheckoutButton } from '@/components/checkout-button'
import { FiveBars } from '@/components/five-bars'
import { FloatingParticles, MagneticWrap, PulseGlow, SplitReveal } from '@/components/motion'
import { BUNDLE, EBOOKS, formatPeso } from '@/lib/catalog'

const EASE: [number, number, number, number] = [0.21, 0.47, 0.32, 0.98]

function rise(delay: number) {
  return {
    initial: { opacity: 0, y: 22 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.75, delay, ease: EASE } satisfies Transition,
  }
}

export function Hero() {
  return (
    <section className="relative overflow-hidden border-b border-ink/10">
      <PulseGlow className="left-[-10%] top-[-20%] h-[500px] w-[500px] bg-primary/10" />
      <PulseGlow className="right-[-8%] bottom-[-10%] h-[400px] w-[400px] bg-coral/10" />

      <div className="wrap grid gap-12 pb-16 pt-10 md:pb-24 md:pt-16 lg:grid-cols-[1.06fr_0.94fr] lg:items-center lg:gap-10 xl:gap-14">
        <div>
          <motion.div {...rise(0)} className="flex items-center gap-3">
            <FiveBars />
            <p className="eyebrow text-muted-foreground">Beegoo AI · {EBOOKS.length} ebooks available</p>
          </motion.div>

          <motion.h1 {...rise(0.08)} className="mt-6 text-balance font-serif text-[clamp(2.8rem,8.8vw,6rem)] font-normal leading-[0.9] tracking-[-0.03em] text-ink">
            The AI skills library for{' '}
            <SplitReveal text="real work." delay={0.45} className="italic text-primary" />
          </motion.h1>

          <motion.p {...rise(0.16)} className="mt-6 max-w-[34rem] text-[1.0625rem] leading-relaxed text-muted-foreground sm:text-lg">
            Five practical ebooks on using AI — from writing your first great prompt to building
            repeatable workflows. Buy one or get them all in the complete bundle.
          </motion.p>

          {/* Ebook count stats */}
          <motion.div {...rise(0.22)} className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm font-medium text-muted-foreground">
            <span><span className="font-bold text-ink">{EBOOKS.length}</span> ebooks</span>
            <span aria-hidden className="text-ink/20">·</span>
            <span><span className="font-bold text-ink">{BUNDLE.totalPages}+</span> pages</span>
            <span aria-hidden className="text-ink/20">·</span>
            <span><span className="font-bold text-ink">{BUNDLE.totalPrompts}+</span> prompts</span>
            <span aria-hidden className="text-ink/20">·</span>
            <span>Instant PDF download</span>
          </motion.div>

          <motion.div {...rise(0.28)} className="mt-7 flex flex-wrap items-center gap-3">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.12em] text-muted-foreground">Bundle from</p>
              <div className="flex items-end gap-2">
                <span className="font-serif text-[2.8rem] leading-none tracking-[-0.02em] text-ink">
                  {formatPeso(BUNDLE.price)}
                </span>
                <span className="pb-1 text-sm text-muted-foreground line-through decoration-coral decoration-2">
                  {formatPeso(BUNDLE.compareAtPrice)}
                </span>
              </div>
            </div>
            <motion.span
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.55, duration: 0.4, type: 'spring', bounce: 0.4 }}
              className="self-end mb-1 inline-flex rounded-full bg-coral/15 px-2.5 py-1 text-xs font-semibold text-ink"
            >
              Save {formatPeso(BUNDLE.compareAtPrice - BUNDLE.price)}
            </motion.span>
          </motion.div>

          <motion.div {...rise(0.34)} className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-start">
            <MagneticWrap>
              <CheckoutButton
                label={`Get the full bundle`}
                productId={BUNDLE.id}
                variant="primary"
                size="lg"
                className="w-full sm:w-auto"
              />
            </MagneticWrap>
            <MagneticWrap>
              <a
                href="#catalog"
                className="inline-flex min-h-[3.25rem] items-center justify-center gap-2 rounded-full border border-ink/20 px-6 py-3.5 text-[0.95rem] font-semibold text-ink transition-colors hover:border-ink/45 hover:bg-ink/5"
              >
                <BookOpen aria-hidden="true" className="size-[18px]" />
                Browse ebooks
              </a>
            </MagneticWrap>
          </motion.div>

          <motion.p {...rise(0.4)} className="mt-5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-muted-foreground">
            <ShieldCheck aria-hidden="true" className="size-[16px] text-primary" />
            <span>Pay with GCash, Maya, QR Ph, or card</span>
            <span aria-hidden="true" className="text-ink/25">·</span>
            <span>One-time · yours to keep</span>
          </motion.p>
        </div>

        {/* Stacked books visual */}
        <motion.div
          initial={{ opacity: 0, y: 26, scale: 0.975 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.9, delay: 0.16, ease: EASE } satisfies Transition}
          className="relative mx-auto w-full max-w-[500px] lg:max-w-none"
        >
          <div className="blueprint relative overflow-hidden rounded-[2rem] bg-ink p-6 text-paper shadow-[0_36px_80px_-36px_rgba(16,36,29,0.65)] sm:p-8">
            <FloatingParticles count={14} className="text-sage" />
            <div className="relative z-10">
              <div className="flex items-center justify-between gap-4 mb-6">
                <p className="text-[0.625rem] font-semibold uppercase tracking-[0.18em] text-sage/80">
                  The complete collection
                </p>
                <span className="rounded-full border border-sage/25 px-2.5 py-1 text-[0.625rem] font-semibold uppercase tracking-[0.14em] text-sage">
                  {EBOOKS.length} PDFs
                </span>
              </div>

              {/* Book list */}
              <div className="space-y-3">
                {EBOOKS.map((book, i) => (
                  <motion.div
                    key={book.id}
                    initial={{ opacity: 0, x: -16 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.4 + i * 0.08, duration: 0.5, ease: EASE } satisfies Transition}
                    className="flex items-center gap-3 rounded-xl border border-sage/15 bg-paper/5 px-4 py-3"
                  >
                    <div className="w-8 shrink-0">
                      <Image
                        src={book.cover}
                        alt=""
                        width={900}
                        height={1273}
                        sizes="32px"
                        className="h-auto w-full rounded-[2px] shadow-sm"
                        aria-hidden
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[0.8rem] font-semibold text-paper">{book.name}</p>
                      <p className="text-[0.65rem] text-sage/70">{book.pages} pages · {book.prompts} prompts</p>
                    </div>
                    <span className="shrink-0 font-serif text-[0.75rem] italic text-sage/50">{book.index}</span>
                  </motion.div>
                ))}
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-sage/15 pt-4">
                <div>
                  <p className="font-serif text-base leading-none text-paper">
                    {formatPeso(BUNDLE.price)} <span className="text-sage/60 text-sm line-through">{formatPeso(BUNDLE.compareAtPrice)}</span>
                  </p>
                  <p className="mt-1 text-[0.6rem] uppercase tracking-[0.15em] text-sage/60">
                    {BUNDLE.totalPages} pages · {BUNDLE.totalPrompts} prompts
                  </p>
                </div>
                <FiveBars onDark />
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
