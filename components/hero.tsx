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
      <PulseGlow className="left-[-10%] top-[-20%] h-[500px] w-[500px] bg-primary/8" />
      <PulseGlow className="right-[-8%] bottom-[-10%] h-[400px] w-[400px] bg-coral/8" />

      <div className="wrap grid gap-12 pb-16 pt-12 md:pb-24 md:pt-20 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:gap-12 xl:gap-16">

        {/* ── Left copy ── */}
        <div>
          <motion.div {...rise(0)} className="flex items-center gap-3">
            <FiveBars />
            <p className="eyebrow text-muted-foreground">Beegoo AI · {EBOOKS.length} ebooks</p>
          </motion.div>

          <motion.h1
            {...rise(0.08)}
            className="mt-5 text-balance font-serif text-[clamp(2.9rem,8.5vw,5.8rem)] font-normal leading-[0.9] tracking-[-0.03em] text-ink"
          >
            The AI skills library for{' '}
            <SplitReveal text="real work." delay={0.45} className="italic text-primary" />
          </motion.h1>

          <motion.p {...rise(0.16)} className="mt-5 max-w-[32rem] text-[1.05rem] leading-relaxed text-muted-foreground sm:text-lg">
            Mula sa basic hanggang advanced techniques, matututunan mo kung paano gumawa ng powerful prompts, makatipid ng oras, mapabilis ang trabaho, at makabuo ng professional-quality outputs gamit ang AI.
          </motion.p>

          {/* Benefit bullets */}
          <motion.ul {...rise(0.21)} className="mt-5 space-y-2">
            {[
              'Matutong gumawa ng effective AI prompts.',
              'Makakuha ng mas accurate at quality na results.',
              'Matutunan ang advanced AI techniques.',
              'Gumawa ng repeatable AI workflows.',
              'Magamit ang AI para sa negosyo, trabaho, at personal projects.',
            ].map((text, i) => (
              <motion.li
                key={text}
                initial={{ opacity: 0, x: -16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.45, delay: 0.28 + i * 0.08, ease: EASE } satisfies Transition}
                className="flex items-start gap-2.5"
              >
                <motion.span
                  initial={{ scale: 0, rotate: -45 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ duration: 0.35, delay: 0.32 + i * 0.08, type: 'spring', bounce: 0.5 } satisfies Transition}
                  className="mt-[0.15rem] flex size-[1.1rem] shrink-0 items-center justify-center rounded-full bg-primary/12 text-[0.6rem] text-primary"
                  aria-hidden
                >
                  ✓
                </motion.span>
                <span className="text-[0.9rem] leading-snug text-muted-foreground">{text}</span>
              </motion.li>
            ))}
          </motion.ul>
          <motion.div {...rise(0.68)} className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2">
            {[
              { value: EBOOKS.length, label: 'ebooks' },
              { value: `${BUNDLE.totalPages}+`, label: 'pages' },
              { value: `${BUNDLE.totalPrompts}+`, label: 'prompts' },
            ].map((s, i) => (
              <div key={s.label} className="flex items-baseline gap-1.5">
                {i > 0 && <span className="text-ink/20 select-none">·</span>}
                <span className="font-serif text-[1.5rem] leading-none tracking-tight text-ink">{s.value}</span>
                <span className="text-sm text-muted-foreground">{s.label}</span>
              </div>
            ))}
          </motion.div>

          {/* Price */}
          <motion.div {...rise(0.28)} className="mt-7 flex flex-wrap items-end gap-x-3 gap-y-1">
            <div>
              <p className="eyebrow text-muted-foreground mb-1">Bundle price</p>
              <span className="font-serif text-[3rem] leading-none tracking-[-0.025em] text-ink">
                {formatPeso(BUNDLE.price)}
              </span>
            </div>
            <span className="pb-1 text-base text-muted-foreground line-through decoration-coral/70 decoration-2">
              {formatPeso(BUNDLE.compareAtPrice)}
            </span>
            <motion.span
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.6, type: 'spring', bounce: 0.4 }}
              className="mb-1 inline-flex rounded-full bg-coral/12 px-3 py-1 text-xs font-semibold text-coral"
            >
              Save {formatPeso(BUNDLE.compareAtPrice - BUNDLE.price)}
            </motion.span>
          </motion.div>

          {/* CTAs */}
          <motion.div {...rise(0.34)} className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
            <MagneticWrap>
              <CheckoutButton
                label="Get the full bundle"
                productId={BUNDLE.id}
                variant="primary"
                size="lg"
                className="w-full sm:w-auto"
              />
            </MagneticWrap>
            <MagneticWrap>
              <a
                href="#catalog"
                className="inline-flex min-h-[3.25rem] items-center justify-center gap-2 rounded-full border border-ink/20 px-6 py-3.5 text-[0.95rem] font-semibold text-ink transition-colors hover:border-ink/40 hover:bg-ink/5"
              >
                <BookOpen aria-hidden="true" className="size-[18px]" />
                Browse ebooks
              </a>
            </MagneticWrap>
          </motion.div>

          <motion.p {...rise(0.4)} className="mt-5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-muted-foreground">
            <ShieldCheck aria-hidden="true" className="size-4 text-primary" />
            <span>GCash · Maya · QR Ph · Card</span>
            <span aria-hidden="true" className="text-ink/20">·</span>
            <span>Instant download · one-time payment</span>
          </motion.p>
        </div>

        {/* ── Right: book list card ── */}
        <motion.div
          initial={{ opacity: 0, y: 28, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.9, delay: 0.18, ease: EASE } satisfies Transition}
          className="mx-auto w-full max-w-[480px] lg:max-w-none"
        >
          <div className="relative overflow-hidden rounded-[2rem] bg-ink shadow-[0_40px_80px_-32px_rgba(16,36,29,0.7)]">
            <FloatingParticles count={12} className="text-sage" />

            {/* Blueprint grid overlay */}
            <div className="blueprint absolute inset-0 opacity-100" aria-hidden />

            <div className="relative z-10 p-6 sm:p-8">
              {/* Header */}
              <div className="flex items-center justify-between mb-5">
                <p className="eyebrow text-sage/70">Complete collection</p>
                <span className="rounded-full border border-sage/20 bg-sage/10 px-3 py-1 text-[0.6rem] font-semibold uppercase tracking-[0.14em] text-sage">
                  {EBOOKS.length} PDFs
                </span>
              </div>

              {/* Book rows */}
              <div className="space-y-2">
                {EBOOKS.map((book, i) => (
                  <motion.div
                    key={book.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.45 + i * 0.07, duration: 0.5, ease: EASE } satisfies Transition}
                    className="group flex items-center gap-3.5 rounded-2xl border border-white/5 bg-white/5 px-4 py-3 transition-colors hover:bg-white/8"
                  >
                    <div className="w-9 shrink-0 overflow-hidden rounded-[3px] shadow-[0_4px_12px_rgba(0,0,0,0.4)]">
                      <Image
                        src={book.cover}
                        alt=""
                        width={900}
                        height={1273}
                        sizes="36px"
                        className="h-auto w-full"
                        aria-hidden
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[0.82rem] font-semibold leading-tight text-paper">{book.name}</p>
                      <p className="mt-0.5 text-[0.65rem] text-sage/60">{book.pages} pages · {book.prompts} prompts</p>
                    </div>
                    <span className="shrink-0 font-serif text-[0.7rem] italic text-sage/40">{book.index}</span>
                  </motion.div>
                ))}
              </div>

              {/* Footer */}
              <div className="mt-5 flex items-center justify-between border-t border-sage/15 pt-4">
                <div>
                  <div className="flex items-baseline gap-2">
                    <span className="font-serif text-[1.6rem] leading-none text-paper">{formatPeso(BUNDLE.price)}</span>
                    <span className="text-sm text-sage/40 line-through">{formatPeso(BUNDLE.compareAtPrice)}</span>
                  </div>
                  <p className="mt-1 text-[0.6rem] uppercase tracking-[0.14em] text-sage/50">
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
