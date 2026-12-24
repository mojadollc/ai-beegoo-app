'use client'

import Image from 'next/image'
import { Check, ShoppingCart } from 'lucide-react'
import { motion, type Transition } from 'framer-motion'
import { FiveBars } from '@/components/five-bars'
import { HoverCard, Reveal, ScaleIn, StaggerItem, StaggerReveal } from '@/components/motion'
import { EBOOKS, formatPeso } from '@/lib/catalog'
import { CheckoutButton } from '@/components/checkout-button'

const EASE: [number, number, number, number] = [0.21, 0.47, 0.32, 0.98]

export function CatalogSection() {
  return (
    <section id="catalog" className="border-b border-ink/10 py-20 md:py-28">
      <div className="wrap">
        <Reveal className="max-w-3xl">
          <div className="flex items-center gap-3">
            <FiveBars />
            <p className="eyebrow text-muted-foreground">The collection</p>
          </div>
          <h2 className="mt-5 text-balance font-serif text-[clamp(2.35rem,5.6vw,4.4rem)] leading-[0.95] tracking-[-0.025em] text-ink">
            Five ebooks. Pick one,{' '}
            <em className="italic text-primary">or grab them all.</em>
          </h2>
          <p className="mt-5 max-w-2xl text-[1.0625rem] leading-relaxed text-muted-foreground">
            Each ebook stands alone and solves a specific problem. Buy the one you need today, or
            save with the complete bundle below.
          </p>
        </Reveal>

        <StaggerReveal stagger={0.09} className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {EBOOKS.map((book, i) => (
            <StaggerItem key={book.id}>
              <HoverCard className="flex h-full flex-col rounded-[1.75rem] border border-ink/10 bg-card overflow-hidden shadow-[0_8px_32px_-16px_rgba(16,36,29,0.18)]">
                {/* Cover */}
                <div className={`relative flex items-center justify-center p-8 ${book.accentBg} border-b border-ink/8`}>
                  <div className="dot-grid absolute inset-0 opacity-30" aria-hidden />
                  <ScaleIn delay={i * 0.06} className="relative z-10 w-[52%] max-w-[160px]">
                    <Image
                      src={book.cover}
                      alt={`Cover of ${book.name}`}
                      width={900}
                      height={1273}
                      sizes="160px"
                      className="h-auto w-full rotate-[-2deg] rounded-[3px] shadow-[0_20px_40px_-12px_rgba(16,36,29,0.55)]"
                    />
                  </ScaleIn>
                  {/* Tag badge */}
                  <motion.span
                    initial={{ opacity: 0, y: -8, scale: 0.85 }}
                    whileInView={{ opacity: 1, y: 0, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.2 + i * 0.06, type: 'spring', bounce: 0.4 } satisfies Transition}
                    className="absolute right-4 top-4 rounded-full bg-ink px-2.5 py-1 text-[0.6rem] font-semibold uppercase tracking-[0.12em] text-paper"
                  >
                    {book.tag}
                  </motion.span>
                  {/* Index */}
                  <span className="absolute left-4 top-4 font-serif text-[0.8rem] italic text-ink/30">
                    {book.index}
                  </span>
                </div>

                {/* Body */}
                <div className="flex flex-1 flex-col p-6">
                  <p className={`eyebrow ${book.accentText}`}>{book.tagline}</p>
                  <h3 className="mt-2 font-serif text-[1.55rem] leading-[1.05] tracking-[-0.01em] text-ink">
                    {book.name}
                  </h3>
                  <p className="mt-2 text-[0.78rem] font-medium text-muted-foreground">
                    {book.pages} pages · {book.prompts} prompts
                  </p>
                  <p className="mt-3 text-[0.9rem] leading-relaxed text-muted-foreground">
                    {book.description}
                  </p>

                  <ul className="mt-4 flex flex-col gap-1.5">
                    {book.bullets.map((b) => (
                      <li key={b} className="flex gap-2 text-[0.82rem] leading-snug text-ink/80">
                        <Check className="mt-[0.15rem] size-3.5 shrink-0 text-primary" strokeWidth={2.5} aria-hidden />
                        {b}
                      </li>
                    ))}
                  </ul>

                  {/* Price + CTA */}
                  <div className="mt-auto pt-6 border-t border-ink/8 mt-6">
                    <div className="flex items-end gap-2 mb-4">
                      <span className="font-serif text-[2rem] leading-none tracking-[-0.02em] text-ink">
                        {formatPeso(book.price)}
                      </span>
                      <span className="pb-0.5 text-sm text-muted-foreground line-through decoration-coral decoration-2">
                        {formatPeso(book.compareAtPrice)}
                      </span>
                    </div>
                    <CheckoutButton
                      label={`Buy this ebook`}
                      productId={book.id}
                      variant="primary"
                      size="md"
                      className="w-full"
                      icon={<ShoppingCart className="size-4" aria-hidden />}
                    />
                  </div>
                </div>
              </HoverCard>
            </StaggerItem>
          ))}
        </StaggerReveal>
      </div>
    </section>
  )
}
