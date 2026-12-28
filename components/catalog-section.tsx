'use client'

import Image from 'next/image'
import { Check, ArrowUpRight } from 'lucide-react'
import { motion, type Transition } from 'framer-motion'
import { FiveBars } from '@/components/five-bars'
import { Reveal, StaggerItem, StaggerReveal } from '@/components/motion'
import { EBOOKS, formatPeso } from '@/lib/catalog'
import { CheckoutButton } from '@/components/checkout-button'

const EASE: [number, number, number, number] = [0.21, 0.47, 0.32, 0.98]

// Accent colours per book — all safe Tailwind classes
const ACCENTS = [
  { ring: 'ring-primary/20',  badge: 'bg-primary/10 text-primary',   dot: 'bg-primary'  },
  { ring: 'ring-coral/20',    badge: 'bg-coral/10 text-coral',       dot: 'bg-coral'    },
  { ring: 'ring-sage/30',     badge: 'bg-sage/20 text-forest',       dot: 'bg-sage'     },
  { ring: 'ring-primary/15',  badge: 'bg-primary/8 text-primary',    dot: 'bg-primary'  },
  { ring: 'ring-ink/10',      badge: 'bg-secondary/60 text-ink',     dot: 'bg-ink'      },
] as const

export function CatalogSection() {
  return (
    <section id="catalog" className="border-b border-ink/10 bg-background py-20 md:py-28">
      <div className="wrap">

        {/* Header */}
        <Reveal className="max-w-3xl">
          <div className="flex items-center gap-3">
            <FiveBars />
            <p className="eyebrow text-muted-foreground">The collection</p>
          </div>
          <h2 className="mt-5 text-balance font-serif text-[clamp(2.35rem,5.6vw,4.2rem)] leading-[0.95] tracking-[-0.025em] text-ink">
            Five ebooks. Pick one,{' '}
            <em className="italic text-primary">or grab them all.</em>
          </h2>
          <p className="mt-4 max-w-2xl text-[1.0625rem] leading-relaxed text-muted-foreground">
            Each ebook stands alone and solves a specific problem. Buy the one you need today, or
            save with the complete bundle below.
          </p>
        </Reveal>

        {/* Grid — 2 large featured + 3 compact */}
        <div className="mt-12 space-y-6">

          {/* Row 1 — 2 featured cards */}
          <StaggerReveal stagger={0.1} className="grid gap-6 sm:grid-cols-2">
            {EBOOKS.slice(0, 2).map((book, i) => {
              const accent = ACCENTS[i]
              return (
                <StaggerItem key={book.id}>
                  <article className={`group relative flex h-full flex-col overflow-hidden rounded-[1.75rem] border border-ink/10 bg-card ring-1 ${accent.ring} shadow-[0_4px_24px_-8px_rgba(16,36,29,0.12)] transition-shadow hover:shadow-[0_16px_48px_-16px_rgba(16,36,29,0.2)]`}>

                    {/* Cover area */}
                    <div className="relative flex items-center justify-center bg-secondary/20 px-10 py-10">
                      <div className="dot-grid absolute inset-0 opacity-25" aria-hidden />
                      <motion.div
                        initial={{ opacity: 0, scale: 0.88, y: 12 }}
                        whileInView={{ opacity: 1, scale: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.1 + i * 0.08, duration: 0.6, ease: EASE } satisfies Transition}
                        className="relative z-10 w-[44%] max-w-[150px]"
                      >
                        <Image
                          src={book.cover}
                          alt={`Cover of ${book.name}`}
                          width={900}
                          height={1273}
                          sizes="150px"
                          className="h-auto w-full rounded-[4px] shadow-[0_24px_48px_-16px_rgba(16,36,29,0.6)] transition-transform duration-500 group-hover:-translate-y-1"
                        />
                      </motion.div>

                      {/* Tag */}
                      <span className={`absolute right-4 top-4 rounded-full px-2.5 py-1 text-[0.6rem] font-semibold uppercase tracking-[0.1em] ${accent.badge}`}>
                        {book.tag}
                      </span>
                      <span className="absolute left-4 top-4 font-serif text-[0.75rem] italic text-ink/25">{book.index}</span>
                    </div>

                    {/* Body */}
                    <div className="flex flex-1 flex-col p-6">
                      <div className="flex items-center gap-2">
                        <span className={`size-1.5 rounded-full ${accent.dot}`} aria-hidden />
                        <p className="eyebrow text-muted-foreground">{book.tagline}</p>
                      </div>
                      <h3 className="mt-2.5 font-serif text-[1.6rem] leading-[1.05] tracking-[-0.01em] text-ink">
                        {book.name}
                      </h3>
                      <p className="mt-1.5 text-[0.75rem] font-medium text-muted-foreground">
                        {book.pages} pages · {book.prompts} prompts
                      </p>
                      <p className="mt-3 text-[0.9rem] leading-relaxed text-muted-foreground">
                        {book.description}
                      </p>

                      <ul className="mt-4 flex flex-col gap-1.5">
                        {book.bullets.map((b) => (
                          <li key={b} className="flex gap-2 text-[0.82rem] leading-snug text-ink/75">
                            <Check className="mt-[0.18rem] size-3.5 shrink-0 text-primary" strokeWidth={2.5} aria-hidden />
                            {b}
                          </li>
                        ))}
                      </ul>

                      {/* Price + CTA */}
                      <div className="mt-auto pt-5 border-t border-ink/8 mt-5">
                        <div className="flex items-baseline gap-2 mb-4">
                          <span className="font-serif text-[2.1rem] leading-none tracking-[-0.02em] text-ink">
                            {formatPeso(book.price)}
                          </span>
                          <span className="text-sm text-muted-foreground line-through decoration-coral/60 decoration-2">
                            {formatPeso(book.compareAtPrice)}
                          </span>
                        </div>
                        <CheckoutButton
                          label="Buy this ebook"
                          productId={book.id}
                          variant="primary"
                          size="md"
                          className="w-full"
                          icon={<ArrowUpRight className="size-4" aria-hidden />}
                        />
                      </div>
                    </div>
                  </article>
                </StaggerItem>
              )
            })}
          </StaggerReveal>

          {/* Row 2 — 3 compact cards */}
          <StaggerReveal stagger={0.08} className="grid gap-6 sm:grid-cols-3">
            {EBOOKS.slice(2).map((book, i) => {
              const accent = ACCENTS[i + 2]
              return (
                <StaggerItem key={book.id}>
                  <article className={`group relative flex h-full flex-col overflow-hidden rounded-[1.75rem] border border-ink/10 bg-card ring-1 ${accent.ring} shadow-[0_4px_24px_-8px_rgba(16,36,29,0.1)] transition-shadow hover:shadow-[0_16px_48px_-16px_rgba(16,36,29,0.18)]`}>

                    {/* Compact cover strip */}
                    <div className="relative flex items-center justify-center bg-secondary/15 px-8 py-8">
                      <div className="dot-grid absolute inset-0 opacity-20" aria-hidden />
                      <motion.div
                        initial={{ opacity: 0, scale: 0.88, y: 10 }}
                        whileInView={{ opacity: 1, scale: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.12 + i * 0.07, duration: 0.55, ease: EASE } satisfies Transition}
                        className="relative z-10 w-[38%] max-w-[110px]"
                      >
                        <Image
                          src={book.cover}
                          alt={`Cover of ${book.name}`}
                          width={900}
                          height={1273}
                          sizes="110px"
                          className="h-auto w-full rounded-[3px] shadow-[0_16px_32px_-12px_rgba(16,36,29,0.55)] transition-transform duration-500 group-hover:-translate-y-1"
                        />
                      </motion.div>
                      <span className={`absolute right-3 top-3 rounded-full px-2 py-0.5 text-[0.55rem] font-semibold uppercase tracking-[0.1em] ${accent.badge}`}>
                        {book.tag}
                      </span>
                      <span className="absolute left-3 top-3 font-serif text-[0.7rem] italic text-ink/20">{book.index}</span>
                    </div>

                    {/* Body */}
                    <div className="flex flex-1 flex-col p-5">
                      <div className="flex items-center gap-2">
                        <span className={`size-1.5 rounded-full ${accent.dot}`} aria-hidden />
                        <p className="eyebrow text-muted-foreground">{book.tagline}</p>
                      </div>
                      <h3 className="mt-2 font-serif text-[1.35rem] leading-[1.08] tracking-[-0.01em] text-ink">
                        {book.name}
                      </h3>
                      <p className="mt-1 text-[0.72rem] font-medium text-muted-foreground">
                        {book.pages} pages · {book.prompts} prompts
                      </p>
                      <p className="mt-2.5 text-[0.85rem] leading-relaxed text-muted-foreground line-clamp-3">
                        {book.description}
                      </p>

                      {/* Price + CTA */}
                      <div className="mt-auto pt-4 border-t border-ink/8 mt-4">
                        <div className="flex items-baseline gap-2 mb-3">
                          <span className="font-serif text-[1.75rem] leading-none tracking-[-0.02em] text-ink">
                            {formatPeso(book.price)}
                          </span>
                          <span className="text-xs text-muted-foreground line-through decoration-coral/60 decoration-2">
                            {formatPeso(book.compareAtPrice)}
                          </span>
                        </div>
                        <CheckoutButton
                          label="Buy this ebook"
                          productId={book.id}
                          variant="outline"
                          size="md"
                          className="w-full"
                          icon={<ArrowUpRight className="size-4" aria-hidden />}
                        />
                      </div>
                    </div>
                  </article>
                </StaggerItem>
              )
            })}
          </StaggerReveal>
        </div>

        {/* Bottom nudge */}
        <Reveal delay={0.1} className="mt-8 flex items-center justify-center gap-2 text-sm text-muted-foreground">
          <span>Want all five?</span>
          <a href="#get-the-kit" className="font-semibold text-primary underline-offset-4 hover:underline inline-flex items-center gap-1">
            See the bundle deal
            <ArrowUpRight className="size-3.5" aria-hidden />
          </a>
        </Reveal>
      </div>
    </section>
  )
}
