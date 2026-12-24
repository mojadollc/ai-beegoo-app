'use client'

import { ArrowUpRight, Plus } from 'lucide-react'
import { motion, AnimatePresence, type Transition } from 'framer-motion'

const EASE: [number, number, number, number] = [0.21, 0.47, 0.32, 0.98]
import { useState } from 'react'
import { FiveBars } from '@/components/five-bars'
import { HoverCard, Reveal, ScaleIn, SlideIn } from '@/components/motion'
import { FAQS } from '@/lib/content'
import { PRODUCT } from '@/lib/product'

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0)

  return (
    <section id="faq" className="border-b border-ink/10 py-20 md:py-28">
      <div className="wrap grid gap-10 lg:grid-cols-[0.72fr_1.28fr] lg:gap-16">
        <SlideIn from="left">
          <div>
            <div className="flex items-center gap-3">
              <FiveBars />
              <p className="eyebrow text-muted-foreground">Questions</p>
            </div>
            <h2 className="mt-5 text-balance font-serif text-[clamp(2.35rem,5.2vw,4rem)] leading-[0.95] tracking-[-0.025em] text-ink">
              Before you <em className="italic text-primary">hit buy.</em>
            </h2>
            <p className="mt-5 max-w-md text-[1rem] leading-relaxed text-muted-foreground">
              The honest answers about what this is, what it is not, and how delivery works.
            </p>

            <ScaleIn delay={0.15}>
              <HoverCard className="mt-8 rounded-[1.5rem] border border-ink/10 bg-secondary/45 p-6">
                <p className="eyebrow text-muted-foreground">Still deciding?</p>
                <p className="mt-2 font-serif text-[1.75rem] leading-[1.05] tracking-[-0.01em] text-ink">
                  Read the first 10 pages for free.
                </p>
                <a
                  href="/downloads/ai-hero-sample.pdf"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-primary underline-offset-4 hover:underline"
                >
                  Open the sample PDF
                  <ArrowUpRight aria-hidden="true" className="size-4" />
                </a>
                <p className="mt-5 border-t border-ink/10 pt-4 text-sm leading-relaxed text-muted-foreground">
                  Another question? Email{' '}
                  <a
                    href={`mailto:${PRODUCT.supportEmail}`}
                    className="font-medium text-ink underline underline-offset-2 hover:text-primary"
                  >
                    {PRODUCT.supportEmail}
                  </a>{' '}
                  and a human will reply.
                </p>
              </HoverCard>
            </ScaleIn>
          </div>
        </SlideIn>

        <Reveal delay={0.1}>
          <div>
            {FAQS.map((faq, index) => (
              <div key={faq.question} className="border-b border-ink/10 first:border-t">
                <button
                  type="button"
                  onClick={() => setOpenIndex(openIndex === index ? null : index)}
                  className="flex w-full items-start justify-between gap-5 py-5 text-left"
                  aria-expanded={openIndex === index}
                >
                  <span className="flex items-start gap-4">
                    <span className="mt-[0.2rem] font-serif text-[0.95rem] italic leading-none text-primary">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <span className="text-[1.04rem] font-semibold leading-snug text-ink">
                      {faq.question}
                    </span>
                  </span>
                  <motion.span
                    animate={{ rotate: openIndex === index ? 45 : 0 }}
                    transition={{ duration: 0.2, ease: 'easeOut' } satisfies Transition}
                    className="mt-0.5 inline-flex size-7 shrink-0 items-center justify-center rounded-full border border-ink/15 text-ink"
                  >
                    <Plus aria-hidden="true" className="size-3.5" />
                  </motion.span>
                </button>

                <AnimatePresence initial={false}>
                  {openIndex === index && (
                    <motion.div
                      key="answer"
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3, ease: EASE } satisfies Transition}
                      className="overflow-hidden"
                    >
                      <p className="pb-6 pl-9 pr-7 text-[0.95rem] leading-relaxed text-muted-foreground">
                        {faq.answer}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  )
}
