'use client'

import Image from 'next/image'
import { FiveBars } from '@/components/five-bars'
import { HoverCard, Reveal, ScaleIn, StaggerItem, StaggerReveal } from '@/components/motion'
import { KIT_BOOKS, PRODUCT } from '@/lib/product'

export function BundleSection() {
  return (
    <section id="kit" className="border-b border-ink/10 bg-secondary/25 py-20 md:py-28">
      <div className="wrap">
        <Reveal className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <div className="flex items-center gap-3">
              <FiveBars />
              <p className="eyebrow text-muted-foreground">The complete kit</p>
            </div>
            <h2 className="mt-5 text-balance font-serif text-[clamp(2.35rem,5.6vw,4.4rem)] leading-[0.95] tracking-[-0.025em] text-ink">
              Three PDFs. <em className="italic text-primary">One very unfair advantage.</em>
            </h2>
          </div>
          <p className="max-w-sm text-[0.98rem] leading-relaxed text-muted-foreground">
            The playbook teaches the method. The vault removes the blank page. The deck turns it all
            into repeatable systems. One purchase, all three.
          </p>
        </Reveal>

        <StaggerReveal stagger={0.12} className="mt-12 grid gap-8 md:grid-cols-3 md:gap-5 lg:gap-8">
          {KIT_BOOKS.map((book, index) => (
            <StaggerItem key={book.id}>
              <HoverCard className="grid h-full grid-cols-[6.25rem_1fr] items-start gap-5 border-t border-ink/10 pt-7 first:border-t-0 first:pt-0 sm:grid-cols-[8rem_1fr] md:flex md:flex-col md:gap-0 md:border-t-0 md:pt-0">
                <ScaleIn delay={index * 0.08} className="relative flex items-center justify-center overflow-hidden rounded-[1.25rem] border border-ink/10 bg-card p-2.5 sm:p-4 md:aspect-[4/4.55] md:w-full md:p-6">
                  <div aria-hidden="true" className="dot-grid absolute inset-0 opacity-35" />
                  <Image
                    src={book.cover}
                    alt={`Cover of ${book.title}`}
                    width={900}
                    height={1273}
                    sizes="(min-width: 768px) 220px, 130px"
                    className="relative h-auto w-full rotate-[-3deg] rounded-[2px] shadow-[0_26px_40px_-18px_rgba(16,36,29,0.65)] md:w-[68%] md:max-w-[210px]"
                  />
                </ScaleIn>

                <div className="md:pt-6">
                  <p className="eyebrow text-primary">PDF {book.index} · {book.tag}</p>
                  <h3 className="mt-2.5 font-serif text-[1.85rem] leading-[1.02] tracking-[-0.01em] text-ink md:text-[2rem]">
                    {book.title}
                  </h3>
                  <p className="mt-2 text-[0.78rem] font-medium text-muted-foreground">{book.meta}</p>
                  <p className="mt-3 text-[0.94rem] leading-relaxed text-muted-foreground">{book.description}</p>

                  <ul className="mt-4 flex flex-col gap-2">
                    {book.bullets.map((bullet) => (
                      <li key={bullet} className="flex gap-2.5 text-[0.875rem] leading-relaxed text-ink/85">
                        <span
                          aria-hidden="true"
                          className={`mt-[0.42rem] size-1.5 shrink-0 rounded-full ${index === 1 ? 'bg-coral' : 'bg-primary'}`}
                        />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </HoverCard>
            </StaggerItem>
          ))}
        </StaggerReveal>

        <Reveal delay={0.1} className="mt-10 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-ink/10 pt-6 text-[0.8125rem] font-medium text-muted-foreground">
          <span>{PRODUCT.pages} pages</span>
          <span aria-hidden="true" className="text-ink/25">·</span>
          <span>{PRODUCT.prompts} prompts</span>
          <span aria-hidden="true" className="text-ink/25">·</span>
          <span>{PRODUCT.workflows} workflows</span>
          <span aria-hidden="true" className="text-ink/25">·</span>
          <span>One download</span>
        </Reveal>
      </div>
    </section>
  )
}
